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
  // the figure again, clipped to a disc round the hand, drawn OVER the jar: the fingers wrap the glass (the lib draws a figure whole, so the jar would hide the fist)
  // FIX-P1-1 item 5: the firefly's own glow (the lib's screen-blend pool went grey over the veil): a flat #C6D744 pool + #A8C748 core, red only while feed > 0 (mix to #F04E40); r = the room (r.px / r.sz), p = spec screen px, R = pool radius px
  const glowAt = (r, p, R, feed = 0, a = 1) => { const c = r.px(p), k = r.sz(1), M = LK.M, mx = (x, y) => LK.mix(x, y, feed);
    return `<g><ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] + 0.06 * R * k).toFixed(1)}" rx="${(R * k).toFixed(1)}" ry="${(0.78 * R * k).toFixed(1)}" fill="${mx(M.glowMacro, M.feed)}" opacity="${(0.4 * a).toFixed(2)}"/><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(0.58 * R * k).toFixed(1)}" ry="${(0.5 * R * k).toFixed(1)}" fill="${mx(M.glow, M.feed)}" opacity="${(0.7 * a).toFixed(2)}"/></g>`; };
  const handOver = (id, svg, p, rad) => `<clipPath id="${id}"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rad.toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;

  // ================================================================ 1  frame 0: the jar, the face pressed to the glass (FIX-P1-1 items 1-2: no net over the jar; shot 1 = 0-1.6 s, shot 1b = the CLOSE on the pressed face to the end of L01)
  const f0 = (u, x, close) => {
    const tt = x.tt, T = LN("L02").at - 0.2, tc = tt, uu = tc / (T / 3.4), d1 = 1.6;
    const Z = close ? K.push(2.85, 2.85 * 1.06, u, x.d, [540, 905]) : K.push(1.0, 1.05, u, d1, [540, 1110]);
    const pulse = Math.max(...[0, 1, 2, 3, 4].map((i) => tent(tt, i * 0.85, 0.25)));
    const r = K.room("F0", tt, { light: "GLOW", threat: 0.1, glow: { x: 540, y: 892, r: 480 * (1 + 0.1 * pulse) }, pool: false, net: false, bowl: false, coconut: false }, Z);   // the pool breathes with each bell tick; the jar stands OUTSIDE the net, so no veil: only its edge as a thin seam band at the left frame edge
    const jo = r.px([540, 1300]), jk = r.sz(43);
    const tail = L.tr([[0, 1], [0.85, 1.05], [2.05, 0.96], [3.4, 1]], uu), press = uu >= 0.5;
    const mw = press ? lerp(215, 170, seg(uu, 0.85, 1.4)) : 170, sz = mw / (49 / 220) / (press ? 1.16 : 1), fc = lerp(1032, 892, seg(uu, 0, 0.5)), sc = lerp(0.95, 1, seg(uu, 0, 0.5));   // Director: maskW 170 at rest, 215 pressed (0.5-0.85 s), halo 0 (the glow is the saturated disc inside the glass)
    const jar = (part) => AS.prop("jar", jo[0], jo[1], jk, { state: "clear", glow: 1, grass: true, cord: true, part }, tt);
    K.face(r, r.px([540, 953]), 51 / r.base.z);
    const f = K.fly(r, [540, fc - 61 * (sz * sc / 220)], { size: sz * sc, maskW: mw * sc * tail, face: press ? "press" : "watch", wings: 1, halo: 0, pulse, wing: 0.1, drift: [[0, 0, 0, 0], [0.85, 2, -4, 1.2], [1.7, -2, 3, -1.2], [2.55, 2, -3, 1], [3.4, 0, 0, 0]] });
    const gc = r.px([540, fc - 30]), gw = r.sz(1) , M = LK.M;   // the glow inside the glass: ONE saturated #A3BD45 disc + a wider ring, on the glass, behind the mask
    const glowD = `<g style="mix-blend-mode:normal"><circle cx="${gc[0].toFixed(1)}" cy="${gc[1].toFixed(1)}" r="${(300 * gw).toFixed(1)}" fill="${M.glowDisk}" opacity=".28"/><circle cx="${gc[0].toFixed(1)}" cy="${gc[1].toFixed(1)}" r="${(215 * gw).toFixed(1)}" fill="${M.glowDisk}" opacity=".9"/><circle cx="${gc[0].toFixed(1)}" cy="${gc[1].toFixed(1)}" r="${(150 * gw).toFixed(1)}" fill="${M.glow}" opacity=".6"/></g>`;
    // SOL-P1 item 1: the child's hand is NEARER the camera than the jar (u 1.25 x the jar's, lower left, the sleeve runs off the frame edge); the jar + all that is in it is drawn 15 % smaller about its base
    const kch = AP.sister({ light: "GLOW", t: tt }), kpose = P("sister", "lying_asleep", tt), ku = r.sz(54), g0 = K.quiet(() => AP.joints(kch, kpose, { x: 0, y: 0, u: ku, yaw: 10, rot: -90, owner: "sister" }).Jp.gripL), gt = r.px([230, 1760]);
    const kid = AP.drawFigure(kch, kpose, { x: gt[0] - g0[0], y: gt[1] - g0[1], u: ku, yaw: 10, rot: -90, owner: "sister" });
    const sj = (svg) => `<g transform="translate(${jo[0].toFixed(1)},${jo[1].toFixed(1)}) scale(0.85) translate(${(-jo[0]).toFixed(1)},${(-jo[1]).toFixed(1)})">${svg}</g>`;
    // SOL-P1 item 2: the fly (legs, wings, antennae) is clipped to the inner glass: nothing crosses the glass edge
    const gP = [[-6.1, -15.4], [6.1, -15.4], [6.4, -12.5], [6.4, -3], [5.3, -0.9], [-5.3, -0.9], [-6.4, -3], [-6.4, -12.5]].map(([a, b]) => `${(jo[0] + a * jk).toFixed(1)},${(jo[1] + b * jk).toFixed(1)}`).join("L");
    const glass = `<clipPath id="f0glass"><path d="M${gP}Z"/></clipPath>`;
    let seam = ""; if (!close) { const o = 0.1 * (1 + 0.0 * uu), sx = 30 + 4 * Math.sin(Math.PI * clamp(tt / T)); seam = `<path d="M0,0 L${sx.toFixed(1)},0 C${(sx + 6).toFixed(1)},600 ${(sx - 8).toFixed(1)},1300 ${(sx - 2).toFixed(1)},1920 L0,1920Z" fill="${M.net}" opacity="${o}"/><path d="M${sx.toFixed(1)},0 C${(sx + 6).toFixed(1)},600 ${(sx - 8).toFixed(1)},1300 ${(sx - 2).toFixed(1)},1920" fill="none" stroke="${M.netFold}" stroke-width="2" opacity=".2"/>`; }
    let refl = ""; if (close) { const A = (x0, y0, w, h, a) => `<path d="M${x0},${y0} l${w},0 l${-w * 0.35},${h} l${-w},0Z" fill="${M.jarChip}" opacity="${a}"/>`; refl = A(150, 330, 64, 760, 0.34) + A(238, 420, 20, 620, 0.3) + A(860, 560, 44, 540, 0.26); }
    const pc = r.px([540, 1318]), pw = r.sz(1), pool = `<ellipse cx="${pc[0].toFixed(1)}" cy="${pc[1].toFixed(1)}" rx="${(560 * pw * (1 + 0.04 * pulse)).toFixed(1)}" ry="${(150 * pw * (1 + 0.04 * pulse)).toFixed(1)}" fill="${M.glowMacro}" opacity=".62"/><ellipse cx="${pc[0].toFixed(1)}" cy="${pc[1].toFixed(1)}" rx="${(380 * pw).toFixed(1)}" ry="${(100 * pw).toFixed(1)}" fill="${M.glow}" opacity=".35"/>`;   // the flat green-gold pool on the clay round the jar base (the lib's screen-blend pool went grey on the violet floor)
    return r.back + r.wrap(sj(pool + jar("back") + glowD + glass + `<g clip-path="url(#f0glass)">${f}</g>` + jar("front")) + kid) + refl + seam + r.front + r.light;
  };
  add("1", () => 0, (u, x) => f0(u, x, false));
  add("1b", () => 1.6, (u, x) => f0(u, x, true));

  // ================================================================ 2  outside: the light slides into the keyhole
  add("2", () => LN("L02").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 2.4, uu = u / k, c = K.push(1.0, 1.12, u, x.d, [440, 900]);
    const gx = lerp(-60, 300, E01(uu / 0.6)), slide = seg(uu, 0.9, 2.0), kg = uu < 2 ? lerp(0, 0.6, seg(uu, 0.9, 2.0)) : lerp(0.6, 1, seg(uu, 2.0, 2.4));
    const door = AS.doorOutside(c, tt, { view: "close", keyGlow: kg, slide, glow: { x: uu >= 0.9 ? 300 : gx, y: 900, r: 300 } });
    const fx = uu < 0.9 ? gx : lerp(300, 440, slide), fy = uu < 0.9 ? 880 : lerp(880, 900, slide), size = uu < 0.9 ? 220 : lerp(220, 40, slide), al = uu < 0.9 ? 1 : 1 - seg(uu, 1.5, 1.9);
    const f = al > 0.01 ? `<g opacity="${al.toFixed(2)}">` + AC.fly({ x: fx, y: fy }, { size, face: "watch", look: uu >= 0.3 ? [440, 900] : undefined, wing: uu < 0.6 ? 1 : 0, halo: 1 }, tt) + "</g>" : "";
    return door.back + K.wrapC(c, f) + door.front + door.light;
  });

  // ================================================================ 2b  inside: the light gathers into a fly (MISSING 3 keyRibbon fallback: fly + 3 trailing blobs)
  add("2b", () => WD("L02", "it", 1) - 0.15, (u, x) => {
    const tt = x.tt, k = x.d / 1.8, uu = u / k, M = LK.M;
    const dart = E01((uu - 1.2) / 0.6), c = { zoom: 1, dx: lerp(0, 30, dart), dy: 0 };
    const pos = (q) => (q < 0.6 ? px([513, 919], [440, 960], E01(q / 0.6)) : q < 1.2 ? [440, 960] : px([440, 960], [120, 1180], E01((q - 1.2) / 0.6)));
    const fp = pos(uu), size = uu < 0.6 ? lerp(24, 70, E01(uu / 0.6)) : uu < 0.8 ? lerp(70, 90, (uu - 0.6) / 0.2) : 90;
    const r = K.room("D2B", tt, { light: "GLOW", threat: 0.1, glow: { x: fp[0], y: fp[1], r: 90 }, flame: 0.45, net: false, ...(HAVE.keyRibbon && uu < 0.85 ? { keyRibbon: { u: seg(uu, 0, 0.6), to: [440, 960], gather: seg(uu, 0.5, 0.8) } } : {}) }, c);
    let tr = "";
    if (uu < 1.2 && !HAVE.keyRibbon) for (let j = 2; j >= 0; j--) { const q = uu - 0.1 * (j + 1); if (q < 0) continue; const p = r.px(pos(q)); tr += `<g style="mix-blend-mode:screen">${LK.lightBlobs(p[0], p[1], [r.sz(46 - 8 * j), r.sz(28 - 5 * j)], M.glow, [0.22, 0.32], 11 + j, 0.35)}</g>`; }
    const f = HAVE.keyRibbon && uu < 0.5 ? "" : K.fly(r, fp, { size, face: "watch", look: uu >= 0.9 ? [120, 1180] : undefined, wing: uu >= 1.2 ? 1 : 0 });
    return r.back + r.wrap(tr + f) + r.front + r.light;
  });

  // ================================================================ 3  the fly over the sister; the red blink on "drinks"
  const dr = () => WD("L03", "drinks");
  add("3", () => LN("L03").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.6, uu = u / k, Z = K.push(1.0, 1.06, u, x.d, [600, 1200]);
    const feed = tent(tt, dr(), 0.25), red = feed > 0.5, light = red ? "FEED" : "GLOW";
    const fp0 = px([1060, 380], [640, 820], E01(uu)), fp = [fp0[0] + 6 * Math.sin(TAU * tt * 0.9), fp0[1] + 6 * Math.sin(TAU * tt * 1.8)];
    const r = K.room("N3", tt, { light, glow: { x: fp[0], y: fp[1], r: 100 }, pool: false, net: "whole" }, { ...Z, dy: Z.dy - 20 * E01(u / x.d) });
    mood(red ? 1 : 0.1);
    const bo = AP.boy({ light, t: tt }), si = AP.sister({ light, t: tt });
    const bp = P("boy", "lying_asleep", tt); bp.hands = { ...bp.hands, L: { ...bp.hands.L, elbow: 1 } };   // item 9 (same arm): elbow down over the cloth
    const b = K.lie(bo, bp, r, [35, 45, 12], [35, 180, 4]), s = K.lie(si, P("sister", "lying_asleep", tt), r, [84, 52, 10], [84, 152, 4]);   // FIX-P1-1 item 4: side by side, heads at the same end (y ~ 50), 10 u of mat between the bodies, her nearer the hole side (x 122)
    const jp = K.P(r, [45, 60, 0]), jar = AS.prop("jar", jp.x, jp.y, jp.s, { state: "clear", glow: 0, grass: true, cord: true }, tt);
    K.face(r, b.head, 7 * b.at.u); K.face(r, s.head, 7 * s.at.u);
    const f = K.fly(r, fp, { size: 100, face: "watch", feed, wing: 0.2 });
    return r.back + r.wrap(s.svg + b.svg + jar + glowAt(r, fp, 100, feed) + f) + r.front + r.light;
  });

  // ================================================================ 3b  the boy awake, green on his face
  add("3b", () => WD("L03", "while") - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.6, uu = u / k, Z = K.push(1.0, 1.05, u, x.d, [592, 1051]), gx = lerp(900, 300, seg(uu, 0.7, 1.6));
    const r = K.room("B3B", tt, { light: "GLOW", threat: 0.15, glow: { x: gx, y: 700, r: 220 }, net: false }, Z);
    mood(0.15);
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: uu < 0.4 ? { shut: true } : { open: seg(uu, 0.4, 0.7), brow: 0.55, look: lerp(0.5, -0.3, seg(uu, 0.7, 1.6)), part: 0.3 } });
    if (uu >= 0.7) pose.breath = 0.5;
    pose.hands = { ...pose.hands, L: { ...pose.hands.L, elbow: 1 } };   // FIX-P1-1 item 9: armcheck ELBOW_UP: the elbow bends down over the cloth (not up past the shoulder)
    // SOL-P1 item 3: the figure lies rot -90, so the lit edge (lampSide -1) is the screen TOP, the side the glow is on (it sits above him all through the shot); the rim + tint fade in with the glow's nearness (its x against his head x): an unlit twin underneath, the lit one over it at alpha
    const b = K.lie(AP.boy({ light: "NIGHT", lampSide: -1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const lit = AP.drawFigure(AP.boy({ light: "GLOW", lampSide: -1, t: tt }), pose, b.at), near = 1 - clamp(Math.abs(gx - b.head[0]) / 800), la = lerp(0.25, 1, E01(near));
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.wrap(b.svg + `<g opacity="${la.toFixed(3)}">${lit}</g>`) + r.front + r.light;
  }, { capY: 1700 });

  // ================================================================ 4  his view: the fly crosses the room to the bowl
  add("4", () => LN("L04").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, Z = K.push(1.0, 1.08, u, x.d, [334, 1300]);
    // SOL-P1 item 4: one continuous path 4 -> 5 -> 6: here it drifts toward the bowl (334, 1311) and stops ~150 px short (190, 1235), hovering; no settle over the oil
    const fp0 = L.tr([[0, [200, 620], "inOut"], [1.2, [100, 1000], "inOut"], [2.6, [190, 1235], "inOut"]], uu), hv = seg(uu, 2.2, 2.8), fp = [fp0[0] + 7 * Math.sin(TAU * 0.9 * uu) * hv, fp0[1] + 9 * Math.sin(TAU * 0.7 * uu) * hv];
    const bp = Math.max(...[0, 1, 2, 3, 4, 5].map((i) => tent(tt, x.at + i * 0.75, 0.25)));   // calm bell clock: the glow swells with each tick
    const r = K.room("wide", tt, { light: "LAMP", threat: -0.25, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 50 * (1 + 0.3 * bp) }, net: "whole", bowl: 1, coconut: "whole" }, Z);
    const f = K.fly(r, fp, { size: 50, pulse: bp, face: "watch", look: uu >= 1.6 ? [334, 1311] : undefined, wing: uu < 2.6 ? 0.6 : 0.25 });
    return r.back + r.wrap(f) + r.front + r.light;
  });

  // ================================================================ 5  his jar by his hand; the light passes outside the net
  add("5", () => LN("L05").at - 0.25, (u, x) => {
    const tt = x.tt, k = x.d / 3.4, uu = u / k, Z = K.push(1.0, 1.05, u, x.d, [583, 1100]), nv = WD("L05", "never") - (LN("L05").at - 0.25);
    const fp = uu < 1.4 ? px([1120, 760], [560, 940], E01((uu - 0.6) / 0.8)) : px([560, 940], [-80, 700], E01((uu - 1.4) / 1.0));   // FIX-P1-1 item 6: the pass lowered 120 px so the fly crosses OVER the jar (its glow on the glass), the jar and his face stay clear
    const jg = 0.4 * tent(uu, 0.9, 1.0);
    const r = K.room("J5", tt, { light: "LAMP", threat: -0.2, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 220 }, net: "whole" }, Z);
    mood(-0.2);
    const jp = K.P(r, [45, 60, 0]), curl = u >= nv ? 4 : 0, L5 = [250, 1790];
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: 1, brow: 0.55, look: u >= nv ? -0.7 : lerp(0.4, -0.4, seg(uu, 0.6, 2.4)), lookY: u >= nv ? 0.6 : 0, part: 0.3 } });
    pose.blink = tent(uu, 0.3, 0.12); pose.breath = 0.5 + 0.2 * Math.sin(TAU * tt * 0.25);
    pose.hands = { ...pose.hands, L: { px: r.px([L5[0], L5[1]]), pose: "open", elbow: 1 }, R: { px: [jp.x + 9 * jp.s - curl, jp.y - 5 * jp.s], pose: "open" } };   // SOL-P1 item 5: the near arm relaxed along the mat, the hand open inside the frame (lower left of the jar), not the stiff right angle out of frame
    const b = K.lie(AP.boy({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const jar = AS.prop("jar", jp.x - 75, jp.y + 10, jp.s, { state: "clear", glow: jg, grass: true, cord: true }, tt);   // FIX-P1-1 item 6: the jar 75 px left of the plan point so it clears his chin; his open hand stays at the plan point, visible right of it
    K.face(r, b.head, 7 * b.at.u);
    const inFront = `<g>${K.fly(r, fp, { size: 220, face: "watch", wing: 0.4 })}</g>`;
    return r.back + r.wrap(b.svg + jar) + r.front + r.wrap(inFront) + r.light;
  }, { capY: 1700 });

  // ================================================================ 6  HOPE: it drinks the oil
  add("6", () => LN("L06").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.7, uu = u / k, Z = K.push(1.0, 1.04, u, x.d, [300, 1150]);
    const drop = E01(uu / 0.5), oil = lerp(1, 0.85, seg(uu, 0.5, 1.7)), size = 140, dr = 25 * seg(uu, 0.7, 1.0);
    const sip = Math.max(...[0.6, 1.0, 1.4].map((a) => tent(uu, a, 0.4)));
    // SOL-P1 item 6: it lands ON the oil: the tail's lowest point (98/220 of the box below its centre) rests on the oil surface (= the rim ellipse centre - 2 px, sinking with the oil), over the bowl's centre; the bowl's FRONT half is drawn again over it, so the fly stands behind the front rim
    const r0 = K.room("B6", tt, { light: "LAMP", threat: -0.3, flame: 0.45, bowl: oil, coconut: "whole" }, Z), bw = r0.at.bowl;
    const ys = bw.y - 7.3 * bw.k - 2 + (1 - oil) * 0.6 * bw.k, land = [bw.x, ys - 98 * (size / 220) * Math.cos(dr * Math.PI / 180)], fp = px(r0.px([300, 980]), land, drop);
    const r = K.room("B6", tt, { light: "LAMP", threat: -0.3, flame: 0.45, glow: { x: fp[0], y: fp[1], r: 140 }, bowl: oil, coconut: "whole" }, Z);
    const f = K.fly(r, fp, { size, face: "watch", wing: uu < 0.5 ? 0.3 : 0.1, pulse: sip, drift: [[0, 0, 0, 0], [0.7, 0, 0, 0], [1.0, 0, 0, dr], [1.7, 0, 0, dr]] });
    const front = `<clipPath id="b6front"><rect x="${(bw.x - 14 * bw.k).toFixed(1)}" y="${(bw.y - 7.3 * bw.k).toFixed(1)}" width="${(28 * bw.k).toFixed(1)}" height="${(9 * bw.k).toFixed(1)}"/></clipPath><g clip-path="url(#b6front)">${AS.prop("bowl", bw.x, bw.y, bw.k, { oil }, tt)}</g>`;
    return r.back + r.wrap(f + front) + r.front + r.light;
  });

  // ================================================================ 6b  relief
  add("6b", () => WD("L06", "just") - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 1.3, uu = u / k, Z = K.push(1.05, 1.07, u, x.d, [592, 1051]);
    const r = K.room("B3B", tt, { light: "LAMP", threat: -0.3, glow: { x: 980, y: 760, r: 160 }, net: false }, Z);
    mood(-0.3);
    const o = seg(uu, 0, 0.6), pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: lerp(1, 0.6, o), brow: lerp(0.55, 0.25, o), look: 0.5, part: lerp(0.3, 0.5, o) } });
    pose.blink = tent(uu, 0.9, 0.12); pose.breath = uu < 0.6 ? lerp(0.9, 0.1, o) : 0.5 + 0.4 * Math.sin(TAU * (tt - 0.6) * 0.2);
    pose.hands = { ...pose.hands, L: { ...pose.hands.L, elbow: 1 } };
    const b = K.lie(AP.boy({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.wrap(b.svg) + r.front + r.light;
  }, { capY: 1700 });

  // ================================================================ 7  silent: her finger through the hole
  add("7", () => LN("L06").end + 0.3, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.06, u, x.d, [380, 1073]);
    const r = K.room("H7", tt, { light: "LAMP", threat: 0, flame: 0.45, net: "whole", hole: 1 }, Z);
    mood(0);
    // SOL-P1 item 7: she breathes (the chest rises ~1 u at 0.25 Hz: pose.breath 0..5 drives the chest width + neck rise), her finger tip wiggles ONCE in the hole (u 0.35-0.85), the other hand twitches once (u 0.8-1.0); no blink (asleep)
    const h = r.at.hole, wig = tent(u, 0.35, 0.5) * Math.sin(TAU * (u - 0.35) / 0.5), tw = tent(u, 0.8, 0.2);
    const pose = P("sister", "lying_finger", tt, { noBlink: true }); pose.hands = { ...pose.hands, R: { ...pose.hands.R, at: [pose.hands.R.at[0] + 1.5 * tw, pose.hands.R.at[1] + 1.0 * tw, pose.hands.R.at[2]] }, L: { px: [h.x + 4 + 3 * wig, h.y + 1.5 * Math.abs(wig)], pose: "point", elbow: 1 } };
    pose.breath = 2.5 + 2.5 * Math.sin(TAU * 0.25 * tt);
    const s = K.lie(AP.sister({ light: "LAMP", lampSide: 1, t: tt }), pose, r, [100, 108, 10], [98, 212, 4]);
    K.face(r, s.head, 7 * s.at.u);
    return r.back + r.wrap(s.svg) + r.front + r.light;
  });

  // ================================================================ 8  TWIST: the bowl drains, the coconut cracks, the fly doubles
  add("8", () => LN("L07").at - 0.2, (u, x) => {
    const tt = x.tt, all = WD("L07", "all") - x.at, br = WD("L07", "breath") - x.at, brE = WE("L07", "breath") - x.at;
    const g = seg(u, all, all + 1.0), Z = K.push(1.0, 1.12, u - all, 1.0, [270, 1100]), z0 = u < all ? { zoom: 1, dx: 0, dy: 0 } : Z;
    const size = lerp(140, 280, g), oil = lerp(0.85, 0, g), fl = lerp(0.45, 0.35, g), fp = [270, lerp(1090, 1010, g)], turn = seg(u, brE, brE + 0.8);
    // SOL-P1 item 8: the coconut cracks over 0.25 s (a crack line grows on the whole nut), then the halves part 0 -> 6 px and tip 8 deg, eased (0.4 s), then the lib's cracked nut fades in over 0.2 s (no one-frame pop)
    const co = { zoom: 1, dx: 0, dy: 0 }, ro = { light: "GLOW", threat: 0.35, flame: fl, glow: { x: fp[0], y: fp[1], r: lerp(140, 280, g) }, bowl: oil }, cu = u - br;
    const r = K.room("B6", tt, { ...ro, coconut: cu >= 0 ? false : "whole" }, z0);
    let nut = "";
    if (cu >= 0) {
      const cb = K.room("B6", tt, { ...ro, coconut: "whole" }, co).at.coconut, cx = cb.x, k = cb.k, M = LK.M, ap = seg(cu, 0.25, 0.65), cr = seg(cu, 0, 0.25), cf = seg(cu, 0.45, 0.65);
      const whole = AS.prop("coconut", cx, cb.y, k, { state: "whole" }, tt), cracked = AS.prop("coconut", cx, cb.y, k, { state: "cracked" }, tt);
      const half = (sg, id) => `<clipPath id="${id}"><rect x="${(sg < 0 ? cx - 14 * k : cx).toFixed(1)}" y="${(cb.y - 14 * k).toFixed(1)}" width="${(14 * k).toFixed(1)}" height="${(16 * k).toFixed(1)}"/></clipPath><g transform="rotate(${(sg * 8 * ap).toFixed(2)} ${(cx + sg * 5 * k).toFixed(1)} ${cb.y.toFixed(1)}) translate(${(sg * 3 * ap).toFixed(2)},0)"><g clip-path="url(#${id})">${whole}</g></g>`;
      const zig = [[0, -11.2], [-0.8, -8.6], [0.9, -6.4], [-0.7, -4.2], [0.5, -2.2], [0, -0.2]].map(([a, b]) => [cx + a * k, cb.y + b * k]), nz = Math.max(1, Math.ceil(cr * (zig.length - 1)));
      const pts = zig.slice(0, nz + 1).map((q, i) => (i === nz ? [zig[nz - 1][0] + (q[0] - zig[nz - 1][0]) * (cr * (zig.length - 1) - (nz - 1)), zig[nz - 1][1] + (q[1] - zig[nz - 1][1]) * (cr * (zig.length - 1) - (nz - 1))] : q));
      const crack = `<path d="M${pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L")}" fill="none" stroke="${M.huskL}" stroke-width="${Math.max(2, 0.3 * k).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const gap = `<rect x="${(cx - 1.5 * ap * 3).toFixed(1)}" y="${(cb.y - 11 * k).toFixed(1)}" width="${(6 * ap).toFixed(1)}" height="${(11 * k).toFixed(1)}" fill="${M.meatT}"/>`;
      nut = cu < 0.25 ? whole + crack : (cf < 1 ? `<g opacity="${(1 - cf).toFixed(2)}">${gap + half(-1, "cwl") + half(1, "cwr")}</g>` : "") + (cf > 0 ? `<g opacity="${cf.toFixed(2)}">${cracked}</g>` : "");
      const bw = r.at.bowl; nut += AS.prop("bowl", bw.x, bw.y, bw.k, { oil }, tt);   // the bowl stands in front of the nut
    }
    const f = K.fly(r, fp, { size, face: "watch", look: turn > 0.05 ? px([270, 1090], [0, 900], 1) : undefined, wing: u < all ? 0.1 : 0.5, halo: 1 });
    return r.back + r.wrap(nut + f) + r.front + r.light;
  });

  // ================================================================ 9  it finds the hole and squeezes in
  add("9", () => LN("L08").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, Z = K.push(1.0, 1.08, u, x.d, [380, 1073]);
    const o9 = { light: "GLOW", threat: 0.45, net: "whole", hole: 1, vo: { F: 1100 } }, h = K.room("H7", tt, o9, Z).at.hole, hole = [h.x, h.y];   // SOL-P1 item 9: the fly's path ends AT the net's own hole (r.at.hole), not a spec px
    const sch = AP.sister({ light: "GLOW", lampSide: 1, t: tt }), pf = P("sister", "lying_finger", tt, { noBlink: true });
    const s0 = K.lie(sch, pf, K.room("H7", tt, o9, Z), [100, 108, 10], [98, 212, 4], {}), J0 = K.quiet(() => AP.joints(sch, pf, s0.at).Jp), gd = J0.gripL, neck = J0.neck;
    // SOL-P1 item 10: the shot ends with the fly through the hole, 40 px above her neck (shot 10 starts there); item 11: her hand ends in the lying_finger pose's own place, the pose shot 10 keeps
    const sq = seg(uu, 1.4, 2.3), out = seg(uu, 2.3, 3.0), end = [neck[0], neck[1] - 40];
    const fp = uu < 0.6 ? px([1140, 760], [430, 1000], E01(uu / 0.6)) : uu < 1.4 ? [430, 1000] : uu < 2.3 ? px([430, 1000], hole, sq) : px(hole, end, out);
    const size = uu < 1.4 ? 280 : uu < 2.3 ? lerp(280, 70, sq) : lerp(70, 150, out), sx = uu >= 1.4 && uu < 2.3 ? lerp(1, 0.5, Math.sin(Math.PI * sq)) : 1;
    const r = K.room("H7", tt, { ...o9, glow: { x: fp[0], y: fp[1], r: Math.max(90, size * 1.1) } }, Z);
    mood(0.45);
    const sink = seg(u, 0.8 * k, 1.2 * k);
    const pose = P("sister", "lying_finger", tt, { noBlink: true }); pose.hands = { ...pose.hands, L: { px: px([h.x + 4, h.y], gd, sink), pose: "point", elbow: 1 } };
    const sv = AP.drawFigure(sch, pose, s0.at);
    const c = r.px(fp), f = `<g transform="translate(${c[0].toFixed(1)},${c[1].toFixed(1)}) scale(${sx.toFixed(2)},1) translate(${(-c[0]).toFixed(1)},${(-c[1]).toFixed(1)})">${K.fly(r, fp, { size, face: "watch", wing: 0.3 })}</g>`;
    const ring = `<ellipse cx="${r.px(hole)[0].toFixed(1)}" cy="${r.px(hole)[1].toFixed(1)}" rx="${r.sz(34).toFixed(1)}" ry="${r.sz(30).toFixed(1)}" fill="${LK.M.wallBack}" fill-opacity=".35" stroke="${LK.M.netFold}" stroke-width="${r.sz(3).toFixed(1)}" stroke-dasharray="${r.sz(9).toFixed(1)} ${r.sz(4).toFixed(1)}"/>`;   // item 9: the hole as a torn, readable ring on the veil
    return r.back + r.wrap(uu < 1.85 ? sv : sv + f) + r.front + r.wrap(ring) + (uu < 1.85 ? r.wrap(f) : "") + r.light;
  });

  // ================================================================ 10  I3: it lands on her neck and glows red
  add("10", () => LN("L09").at - 0.2, (u, x) => {
    const tt = x.tt, k = x.d / 3.0, uu = u / k, red = WD("L09", "red"), landed = 1.0 * k, Z = K.push(1.0, 1.10, u, x.d, [593, 970]);
    // FIX-P1-1 item 7: skinCool 0 -> .7 over the whole line (L09 30.4-33.2: grey before the shot ends), the ONE round mark from red + .15 s, the mood ramps over the 0.4 s of the red (no 32.83 s pop), the red pool is the flat #F04E40 disc (glowAt)
    const sRed = Math.max(0, tt - red), feed = seg(sRed, 0, 0.4), isRed = sRed > 0.2, sc = 0.7 * seg(tt, LN("L09").at, LN("L09").end), mk = tt >= red + 0.15 ? 1 : 0;
    // SOL-P1 item 12: the GLOW -> FEED light switch (it popped at red + .2 s: wall + floor brighter and bluer in one frame) is a cross-fade over 0.5 s (red + .1 .. red + .6) of the room, the figure and its rim; the floor shadow is in both states, so it stays
    const a12 = seg(tt, red + 0.1, red + 0.6), neck = [593, 970];
    const fp = px([700, 700], [neck[0], neck[1] - 30], E01(u / landed));
    const ro = { glow: { x: fp[0], y: fp[1], r: 220 }, pool: false, net: false };
    const rG = K.room("K10", tt, { light: "GLOW", ...ro }, Z), rF = a12 > 0 ? K.room("K10", tt, { light: "FEED", ...ro }, Z) : null, r = a12 >= 1 ? rF : rG;
    const sfx = (svg) => { const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])); return svg.replace(/ id="([^"]+)"/g, (m, i) => ` id="${i}_F"`).replace(/url\(#([^)]+)\)/g, (m, i) => ids.has(i) ? `url(#${i}_F)` : m); };
    const roomBack = a12 > 0 && a12 < 1 ? rG.back + `<g opacity="${a12.toFixed(3)}">${sfx(rF.back)}</g>` : r.back, roomLight = a12 >= 0.5 ? rF.light : rG.light;
    mood(lerp(0.1, 1, feed));
    const p10 = P("sister", "lying_finger", tt, { noBlink: true });   // SOL-P1 item 11: the same pose as shot 9 (lying_finger: the hand by her forehead), not the lying_cool chest hand
    const light = a12 >= 1 ? "FEED" : "GLOW", s = K.lie(AP.sister({ light, skinCool: sc, mark: mk, t: tt }), p10, r, [100, 108, 10], [98, 212, 4]);
    const sFeed = a12 > 0 && a12 < 1 ? `<g opacity="${a12.toFixed(3)}">${AP.drawFigure(AP.sister({ light: "FEED", skinCool: sc, mark: mk, t: tt }), p10, s.at)}</g>` : "";
    const nk = K.quiet(() => AP.joints(AP.sister({ light, skinCool: sc, mark: mk, t: tt }), p10, s.at).Jp.neck), nkS = [nk[0] * r.base.z + r.base.tx - 15, nk[1] * r.base.z + r.base.ty - 50], fp2 = px([nkS[0], nkS[1] - 40], nkS, E01(u / landed));   // SOL-P1 item 10: it starts 40 px above where it lands (where shot 9 left it)
    const mq = [[5, 90, 1], [125, 90, 1], [125, 220, 1], [5, 220, 1]].map((q) => { const o = r.cam.project([q[0], q[1], 0]); return [o.x, o.y]; }), mat = AS.mat(mq, { far: false, seed: 9 });   // item 11: the same mat under her as in shot 9 (the lib drops it when a corner is behind the lens: only the visible part is drawn)
    K.face(r, s.head, 7 * s.at.u);
    const pl = isRed && sRed > 0.4 ? 0.9 + 0.1 * Math.sin(TAU * 1.2 * tt) : 1;
    const f = K.fly(r, fp2, { size: 220, face: "watch", feed, wing: u < landed ? 0.3 : 0, wings: u < landed ? 1 : 0.35, pulse: pl - 0.9 });
    return roomBack + r.wrap(mat + s.svg + sFeed + glowAt(r, fp2, 190, feed) + f) + r.front + roomLight;
  });

  // ================================================================ 11  frozen (lib pose boy.frozen). FIX-P1-1 item 8: the jar fully in frame under his free R hand (its lid 10 u below the hand), the hand trembles 1 u at 8 Hz (lib), his eyes on the red glow at her neck (screen-left-down)
  add("11", () => LN("L10").at - 0.2, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.04, u, x.d, [755, 1112]), HT = 30;
    const r = K.room("K11", tt, { light: "FEED", threat: 1, net: false, vo: { F: 820, cx: 900 } }, Z);   // the lib pose frozen puts his free R hand ~ 1000 px left of the head: the lens backs off (F 1300 -> 820, cx 860 -> 900) so hand + jar + face are all in frame
    mood(1);
    const jp = K.P(r, [45, 60, 0]), pose = P("boy", HAVE.frozen ? "frozen" : "lying_eyes", tt, { noBlink: true, k: 1, expr: { look: -0.8, lookY: 0.5 } });
    // SOL-P1 items 13 + 14: the head tilt carries side * 0.6 (= -55 deg of the frozen pose's side -92): a tilt of +HT cancels most of it so the neck continues the torso line; fear breathing (chest 1.5 u at ~1.2 Hz: pose.breath 0..7.5), the eyes dart twice (look / lookY jumps at u 0.5 and 1.1), the hand trembles (the lib's 8 Hz, k 1)
    pose.head = { ...pose.head, tilt: HT }; pose.blink = 0; pose.breath = 3.75 + 3.75 * Math.sin(TAU * 1.2 * tt);
    pose.expr = { ...pose.expr, look: u < 0.5 ? -0.8 : u < 0.75 ? -0.2 : u < 1.1 ? -0.8 : 0.3, lookY: u < 0.5 ? 0.5 : u < 0.75 ? -0.2 : u < 1.1 ? 0.5 : 0.1 };
    const bo = AP.boy({ light: "FEED", lampSide: -1, t: tt }), b = K.lie(bo, pose, r, [35, 45, 12], [35, 180, 4]);
    const g0 = K.quiet(() => AP.joints(bo, P("boy", "frozen", 0, { k: 1 }), b.at).Jp.gripR), jk = jp.s, jx = g0[0], jy = g0[1] + 30 * jk;   // the jar stands on the mat under the hand's REST position (not the shaking one): lid top 10 u below the hand
    const jar = AS.prop("jar", jx, jy, jk, { state: "clear", glow: 0, grass: true, cord: true }, tt);
    K.face(r, b.head, 7 * b.at.u);
    return r.back + r.wrap(jar + b.svg) + r.front + r.light;
  });

  // ================================================================ 12  his fingers close on the jar
  add("12", () => LN("L11").at - 0.15, (u, x) => {
    const tt = x.tt, Z = K.push(1.0, 1.0 + 2 / 1000, u, x.d, [742, 1250]), dd = WD("L11", "didn't") - x.at, g = seg(u, dd, dd + 0.4);
    const r = K.room("X12", tt, { light: "FEED", threat: 1, net: false }, Z);
    mood(1);
    const jp = K.P(r, [45, 60, 0]), gp = [jp.x, jp.y - 9 * jp.s]; const h0 = [jp.x - 2 * jp.s, jp.y - 30 * jp.s], hp = px(h0, gp, g);   // SOL-P1 item 15: it starts where shot 11 ends (the hand ~10 u above the lid, as 11 puts it over the jar) and closes onto the jar over 0.4 s
    const pose = P("boy", "lying_eyes", tt, { noBlink: true, expr: { open: 1, brow: 0.8, part: 0.3 } });
    pose.blink = 0; pose.hands = { ...pose.hands, R: { px: hp, pose: g < 0.5 ? "open" : "palm" } };
    const b = K.lie(AP.boy({ light: "FEED", lampSide: -1, t: tt }), pose, r, [35, 45, 12], [35, 180, 4]);
    const jr = `<g transform="rotate(${(-3 * g).toFixed(2)} ${jp.x.toFixed(1)} ${jp.y.toFixed(1)})">${AS.prop("jar", jp.x, jp.y, jp.s, { state: "clear", glow: 0, grass: true, cord: true }, tt)}</g>`;
    return r.back + r.wrap(b.svg + jr + handOver("hov12", b.svg, hp, 7 * jp.s) /* SOL-P1 item 16: the hand is over the jar from frame 1 */) + r.front + r.light;
  });
  return S;
}

// Adze PART 2: story shots 13-24 (33.2-60.8 s at 1x), typed from SHOT-SPEC-P2.md. export shots(K) -> [{ id, at: () => s, draw: (u, x) => svg }]. Pattern = board-p1.mjs.
// Layer order per frame: r.back, [creature behind], people, held props, creature in front, r.front, r.light, (board: grade, vignette, grain). Colours: LK.M only (via the libs).
// Timing: every shot's action times are STORY seconds (the spec's u at its story length d0); v = u * d0 / x.d rescales them to the voice-led length; word-tied times follow the word.
import { surface, plantFeet, stopAt } from "../../../../tools/svg2d/lib/contacts.mjs";
export function shots(K) {
  const { AS, AP, AC, LK, L, HAVE, lerp, clamp, LN, WD, WE } = K;
  const TAU = Math.PI * 2, E01 = (v) => L.ease(clamp(v)), S = [];
  const add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  const tent = (t, t0, len) => (t >= t0 && t <= t0 + len ? Math.sin(Math.PI * (t - t0) / len) : 0);
  const seg = (u, a, b) => E01((u - a) / (b - a));
  const P = (who, name, tt, o = {}) => AP.pose(who, name, tt, o);
  const px = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const M = LK.M, mood = (th) => LK.mood(th);
  // ---------------------------------------------------------------- views (MISSING 1: registered into the kit's table so K.room(name) finds them)
  Object.assign(K.V, {
    K13: { C: [165, 80, 70], yaw: 140, pitch: 22, F: 1100, cx: 460, cy: 1000 }, M14: { C: [175, 215, 95], yaw: -135, pitch: 12, F: 1400, cx: 540, cy: 960 },
    X15: { C: [60, 145, 114], yaw: -90, pitch: 0, F: 1600, cx: 540, cy: 980 }, M17: { C: [150, 100, 30], yaw: 180, pitch: 10, F: 950, cx: 540, cy: 1000 },
    A18: { C: [60, 290, 110], yaw: -63, pitch: 4, F: 950, cx: 580, cy: 900 }, H19: { C: [90, 235, 150], yaw: -45, pitch: -4, F: 1050, cx: 540, cy: 1000 },
    C20: { C: [110, 250, 95], yaw: -58, pitch: 6, F: 900, cx: 540, cy: 1000 }, W21: { C: [50, 175, 70], yaw: 8, pitch: 6, F: 1000, cx: 500, cy: 1000 },
    E23: { C: [335, 282, 40], yaw: -112, pitch: 4, F: 1500, cx: 540, cy: 1000 }, X24: { C: [300, 215, 12], yaw: 45, pitch: 0, F: 1300, cx: 540, cy: 1050 },
  });
  // ---------------------------------------------------------------- helpers
  // Newton on two figure-space axes of pose.hands[S].at so the GRIP lands on the screen px `target` (arms are solved by the lib's IK; this only moves the target point)
  function reach(ch, pose, at, Sd, target, ax = [1, 2], it = 6) {
    const h = pose.hands[Sd], a = h.at.slice(), grip = () => { pose.hands[Sd] = { ...h, at: a.slice() }; return K.quiet(() => AP.joints(ch, pose, at).Jp["grip" + Sd]); };
    for (let i = 0; i < it; i++) {
      const g0 = grip(), ex = target[0] - g0[0], ey = target[1] - g0[1]; if (Math.hypot(ex, ey) < 1.5) break;
      const J = ax.map((q) => { const s0 = a[q]; a[q] = s0 + 2; const g1 = grip(); a[q] = s0; return [(g1[0] - g0[0]) / 2, (g1[1] - g0[1]) / 2]; });
      const det = J[0][0] * J[1][1] - J[1][0] * J[0][1]; if (Math.abs(det) < 1e-6) break;
      a[ax[0]] += cl((ex * J[1][1] - ey * J[1][0]) / det, -12, 12); a[ax[1]] += cl((J[0][0] * ey - J[0][1] * ex) / det, -12, 12);
    }
    grip(); return pose;
  }
  const J_ = (ch, pose, at) => K.quiet(() => AP.joints(ch, pose, at).Jp);
  // the figure again, clipped to a disc round the hand, drawn OVER a held prop: the fingers wrap it
  const handOver = (id, svg, p, rad) => `<clipPath id="${id}"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rad.toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
  // a woven lid seen at a slant: an ochre disc of w u across
  const lid = (cx, cy, k, w) => { const rx = (w / 2 * k).toFixed(1), ry = (w * 0.17 * k).toFixed(1), sw = Math.max(2, 0.25 * k).toFixed(1); return `<ellipse cx="${cx.toFixed(1)}" cy="${(cy + 0.7 * k).toFixed(1)}" rx="${rx}" ry="${ry}" fill="${M.ochreL}" stroke="${LK.INK}" stroke-width="${sw}"/><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${M.ochre}" stroke="${LK.INK}" stroke-width="${sw}"/>`; };
  const sisterAt = (r, light, tt, o = {}) => {
    const ch = AP.sister({ light, skinCool: 0.7, mark: 1, t: tt, ...(o.ch ?? {}) }), pose = P("sister", o.pose ?? "lying_cool", tt, { noBlink: true, ...(o.po ?? {}) });
    if (o.breath != null) pose.breath = o.breath;
    const out = K.lie(ch, pose, r, o.head3 ?? [100, 108, 10], o.soles3 ?? [98, 212, 4]);
    if (o.breathe) {   // SOL-P2 item 1: the torso pitches +-amp deg about the hips at hz (chest rise ~1.5 u), the mouth opens and closes with it; the placement (rot, head px) is solved once from the rest pose
      const w = Math.sin(TAU * o.breathe.hz * tt), p2 = { ...pose, pitch: (pose.pitch ?? 0) + o.breathe.amp * w, breath: 0.5 + 0.5 * w, expr: { ...(pose.expr ?? {}), part: (pose.expr?.part ?? 0) + (o.breathe.part ?? 0) * w } };
      out.svg = AP.drawFigure(ch, p2, out.at);
    }
    return out;
  };
  // SOL-P2 item 6: the lib draws ONE fixed chest pool at plan (185,125) in every TRUE room; cut those three discs out of r.back and draw the pool under the Adze's own floor point instead (call inside r.wrap)
  const noPool = (back) => back.replace(new RegExp(`<g filter="url\\(#asb13\\)"><path d="[^"]*" fill="${M.chest}" opacity="0\\.(?:33|43)" style="mix-blend-mode:screen"/></g>`, "g"), "").replace(new RegExp(`<path d="[^"]*" fill="${M.chest}" opacity="0\\.2" style="mix-blend-mode:screen"/>`, "g"), "");
  const floorPool = (cx, cy, R) => `<defs><filter id="p2pb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>` + [[R, 0.2, 0], [R * 0.62, 0.33, 1], [R * 0.32, 0.43, 1]].map(([rr, a, bl]) => { const e = `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * 0.362).toFixed(1)}" fill="${M.chest}" opacity="${a}" style="mix-blend-mode:screen"/>`; return bl ? `<g filter="url(#p2pb)">${e}</g>` : e; }).join("");
  const faceOf = (r, ch, pose, at, rad) => { const hd = J_(ch, pose, at).head; K.face(r, hd, rad); return hd; };
  // blend two pose tables (numbers, arrays of numbers, nested objects; anything else switches at k = .5)
  const bl = (a, b, k) => {
    if (typeof a === "number" && typeof b === "number") return lerp(a, b, k);
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => bl(v, b[i], k));
    if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = q in a && q in b ? bl(a[q], b[q], k) : q in a ? a[q] : b[q]; return o; }
    return k < 0.5 ? a : b;
  };
  // ---- the Adze: k from the block's floor-to-hump px (spec: floor y minus the ceiling y at its plan point), the head solved when a head px is given
  const H0 = {}, h0 = (pose) => (H0[pose] ??= -AC.measure({ x: 0, y: 0 }, { pose, k: 1 }, 0).hump[1]);
  const adzeK = (floorY, ceilY, pose = "loom") => (floorY - ceilY) / h0(pose);
  const adze = (c, st, tt) => AC.adze({ x: c[0], y: c[1] }, st, tt);
  const dotsOver = (svg) => svg;

  // ================================================================ 13  I4: he slams the jar over the light on her neck and slides the lid under
  add("13", () => LN("L12").at - 0.15, (u, x) => {
    const tt = x.tt, v = u * 1.5 / x.d, d = (a, b) => seg(v, a, b);
    const lidK = d(0.45, 1.1), th = lerp(1, 0.5, lidK), light = lidK < 0.5 ? "FEED" : "GLOW", slam = d(0.25, 0.45);
    const bump = v < 0.25 ? 0 : v < 0.45 ? 8 : 8 * (1 - seg(v, 0.45, 0.65));   // one 8 px frame down on the slam, eased back over 0.2 s
    const r = K.room("K13", tt, { light, threat: th, glow: { x: 592, y: 1300, r: 240 }, net: false }, { zoom: 1, dx: 0, dy: bump });
    mood(th);
    const sis = sisterAt(r, light, tt), neck = K.P(r, [100, 120, 10]), k = neck.s, nk = [neck.x, neck.y];
    const bo = AP.boy({ light, lampSide: -1, t: tt }), pose = P("boy", "kneel_slam", tt, { noBlink: true });
    const q = K.P(r, [72, 112, 0]), at = { x: q.x, y: q.y, u: q.s, yaw: -40, owner: "boy" };
    const up = lerp(40, 0, E01(slam)) * k;   // the jar rides 40 u above the neck until the slam
    reach(bo, pose, at, "R", [nk[0], nk[1] - 17.4 * k - up - 1.5 * k]);   // R hand flat on the base; the mouth (17.4 u below the base) lands on the neck
    const lidPx = [nk[0] + lerp(-12, 0, d(0.45, 1.1)) * k, nk[1] + 0.3 * k];
    reach(bo, pose, at, "L", [lidPx[0] + 7 * k, lidPx[1] - 2 * k]);   // L hand slides the woven lid under
    const fig = AP.drawFigure(bo, pose, at), J = J_(bo, pose, at);
    const jar = K.hold("jar", bo, pose, at, "R", { k, state: "clear", glow: 0.9, lid: false, grass: true, cord: false, rot: 180, grip: [0, 1.5] });
    const fl = K.fly(r, [nk[0], nk[1] - 3 * k], { size: lerp(220, 160, lidK), face: "watch", feed: lerp(1, 0.4, lidK), wing: 0, halo: 1 });
    faceOf(r, bo, pose, at, 7 * q.s);
    return r.back + r.wrap(sis.svg + fig + lid(lidPx[0], lidPx[1], k, 15) + jar + handOver("p2h13r", fig, J.gripR, 6 * k) + handOver("p2h13l", fig, J.gripL, 6 * k) + fl) + r.front + r.light;
  });

  // ================================================================ 14  HOPE with doubt: the jar held up, the light small inside; she breathes, her eyes stay shut
  add("14", () => LN("L13").at - 0.2, (u, x) => {
    const tt = x.tt, tB = WD("L13", "breathing"), tW = WD("L13", "wake"), tE = x.at + x.d;
    const Z = K.push(1.0, 1.05, u, x.d, [600, 900]), GX = 690;   // the jar hangs where jar_up puts it (measured: x 690, eye height 495)
    const r = K.room("M14", tt, { light: "GLOW", threat: 0.3, flame: 0.35, glow: { x: GX, y: 495, r: 120 }, net: false }, Z);
    mood(0.3);
    const sis = sisterAt(r, "GLOW", tt, { breathe: { hz: 0.3, amp: 2.2, part: 0.35 } });   // item 1: visible breathing for the whole 5 s hold
    // eyes: jar -> her @breathing -> jar @wake -> her for the last 0.6 s
    const toHer = Math.max(seg(tt, tB - 0.15, tB + 0.15) * (1 - seg(tt, tW - 0.35, tW - 0.05)), seg(tt, tE - 0.8, tE - 0.4));
    const bo = AP.boy({ light: "GLOW", lampSide: 1, t: tt }), pose = P("boy", "jar_up", tt, { noBlink: true, head: { yaw: 8 * toHer, nod: 16 * toHer }, expr: { brow: lerp(0.3, 0.8, seg(tt, tW - 0.05, tW + 0.4)), part: 0.4, lookY: 0.75 * toHer, look: 0.35 * toHer } });
    pose.blink = tent(tt, tB - 0.9 + 0.2, 0.14); pose.breath = lerp(1, 0.5, seg(tt, x.at, x.at + 2.5));
    const q = K.P(r, [60, 95, 0]), at = { x: q.x, y: q.y, u: q.s, yaw: 30, owner: "boy" }, k = q.s;
    const fig = AP.drawFigure(bo, pose, at), J = J_(bo, pose, at), jar = K.hold("jar", bo, pose, at, "R", { k, state: "clear", glow: 1, grass: true, cord: true });
    const slot = [J.gripR[0], J.gripR[1] - 0.5 * k];
    const fl = K.fly(r, slot, { size: 120 * k / 8.4, face: "watch", wing: 0, halo: 0.8, look: toHer > 0.5 ? [761, 1510] : undefined });
    faceOf(r, bo, pose, at, 9 * k);
    return r.back + r.wrap(sis.svg + fig + jar + fl + handOver("p2h14r", fig, J.gripR, 5 * k) + handOver("p2h14l", fig, J.gripL, 5 * k)) + r.front + r.light;
  }, { capY: 250 });

  // ================================================================ 15  close: inside the glow the tiny face looks at him and smiles
  // ASSUMPTION: the fly is drawn at 395 px (spec 440): from 400 px the lib draws the frame-0 face (nine fixed teeth) and watch / smile / press cannot be told apart.
  // SOL-P2 item 3: both of his hands on the jar in the close-ups (shot 24's trick: the boy stands far off-frame, one figure per hand, only the forearm + hand show; the hand is the figure's "hold" hand on the jar's lower sides)
  const jarHands = (tt, jx, jy, k) => {
    const bo = AP.boy({ light: "GLOW", lampSide: 1, t: tt });
    // delivery thread 4 Dec (phone sheet: the hands read as two big fists, the R arm came down over the jar from above): hands at u 30
    // (was 46), and ONE figure draws the screen-left hand (arm in from the left edge, low); the screen-right hand is its mirror about the jar
    const pose = P("boy", "stand", tt, { noBlink: true });
    pose.hands = { L: { hide: true }, R: { px: [jx - 280, jy - 150], pose: "hold" } };
    const one = AP.drawFigure(bo, pose, { x: jx - 1450 * k / 46, y: jy + (4500 - jy) * k / 46, u: k, yaw: 90, owner: "boy" });
    return one + `<g transform="translate(${(2 * jx).toFixed(1)},0) scale(-1,1)">${one}</g>`;
  };
  const jarX15 = (r, tt, o = {}) => { const jx = 1 * Math.sin(TAU * 8 * tt) + (o.jx ?? 0), jy = 2 * Math.sin(TAU * 0.45 * tt) + (o.jy ?? 0); return [540 + jx, 1620 + jy]; };
  add("15", () => LN("L14").at - 0.2, (u, x) => {
    const tt = x.tt, tL = WD("L14", "looked"), Z = K.push(1.0, 1.10, u, x.d, [540, 1180]);
    const r = K.room("X15", tt, { light: "GLOW", threat: 0.45, glow: { x: 540, y: 1150, r: 440 }, net: false }, Z);
    mood(0.45);
    const jp = jarX15(r, tt), sm = tt >= tL + 0.4, lk = seg(tt, tL - 0.2, tL + 0.1);   // item 2: smile only after the turn (0.4 s on "looked")
    const yaw = 60 * (1 - E01((tt - (tL - 0.1)) / 0.4)), fc = [jp[0], jp[1] - 440];
    const jar = (part) => AS.prop("jar", jp[0], jp[1], 46, { state: "clear", glow: 1, grass: true, cord: true, part }, tt);
    let f = K.fly(r, fc, { size: 395, face: sm ? "smile" : "watch", wing: 0, halo: 0.9, look: lk < 1 ? [200, 900] : undefined, drift: [[x.at, 0, 0, -9], [tL + 0.1, 0, 0, 0]] });
    if (yaw > 0.3) { const c = r.px(fc); f = `<g transform="translate(${c[0].toFixed(1)},${c[1].toFixed(1)}) scale(${Math.cos(yaw * Math.PI / 180).toFixed(3)},1) translate(${(-c[0]).toFixed(1)},${(-c[1]).toFixed(1)})">${f}</g>`; }   // item 2: the head starts turned 60 deg away (squeezed profile), turns to the camera on "looked"
    return r.back + r.wrap(jar("back") + f + jar("front") + jarHands(tt, jp[0], jp[1], 30)) + r.front + r.light;
  }, { capY: 250 });

  // ================================================================ 16  the glass fogs from inside, a root print presses into the fog, then a crack runs up
  const printOK = AS.prop("jar", 0, 0, 10, { state: "fogged", print: 1 }) !== AS.prop("jar", 0, 0, 10, { state: "fogged", print: 0 });   // MISSING 4 landed in the sets lib (HAVE.print is still false): use it when present
  add("16", () => LN("L15").at - 0.2, (u, x) => {
    const tt = x.tt, v = u * 3.0 / x.d, tCr = WD("L15", "cracked"), c = clamp((tt - tCr) / 0.3), sc = tt - tCr;
    const fog = seg(v, 0, 1.2), pr = clamp((tt - (x.at + 0.7)) / 0.5);   // item 4: the print grows in over 0.5 s, from the pad (at the fly) up the three lobes (the lib's print 0..1), starting once the fog is half there
    const shake = sc >= 0 && sc < 0.3 ? 4 * Math.sin(TAU * 11 * sc) : 0;
    const Z = K.push(1.10, 1.16, u, x.d, [540, 1180]); Z.dx += shake; Z.dy += shake * 0.5;
    const grow = seg(tt, tCr, tCr + 0.3);
    const r = K.room("X15", tt, { light: "GLOW", threat: 0.55, glow: { x: 540, y: 1150, r: lerp(440, 520, grow) }, net: false }, Z);
    mood(0.55);
    const sh = sc >= 0 ? 2 * Math.sin(TAU * 10 * tt) : 0, jp = jarX15(r, tt, { jx: sh }), k = 46;
    const jar = (part, st = {}) => AS.prop("jar", jp[0], jp[1], k, { state: "clear", glow: 1, grass: true, cord: true, part, ...st }, tt);
    const fogged = fog > 0.01 ? `<g opacity="${fog.toFixed(2)}">${jar("front", { state: "fogged", print: printOK ? pr : 0 })}</g>` : "";
    // fallback print (AC.hand silhouette .3 clipped to the glass) only if the sets lib has no print
    let print = "";
    if (!printOK && pr > 0.01) print = `<g opacity="${(0.3 * pr).toFixed(2)}">${AC.hand({ x: jp[0] + 18, y: jp[1] - 370 }, { k: 0.8, ang: -90, mode: "open" }, tt)}</g>`;
    // the crack runs from the base to the lip in 0.3 s: a jagged line revealed along its length (colours of the lib's own crack)
    const pts = [[-1.2, -0.5], [-2, -3], [-2.4, -5.8], [-1.7, -8.4], [-3.3, -11.2], [-2.3, -13.8], [-3.2, -16.6]].map(([a, b]) => [jp[0] + a * k, jp[1] + b * k]);
    const nP = Math.max(2, Math.ceil(pts.length * c) + 1), vis = pts.slice(0, Math.min(pts.length, nP)); let crack = "";
    if (c > 0.01) { const d = "M" + vis.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L"); crack = `<path d="${d}" fill="none" stroke="${M.jarL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${M.chestTongue}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><g style="mix-blend-mode:screen">${vis.map((q, i) => LK.lightBlobs(q[0], q[1], [36, 16], M.chest, [0.22, 0.45], 21 + i, 1.2)).join("")}</g>`; }
    const f = K.fly(r, [jp[0], jp[1] - 440], { size: tt >= tCr ? lerp(399, 440, grow) + (tt >= tCr + 0.02 ? 0 : 0) : 395, face: tt >= tCr ? "smile" : "press", wing: 0, halo: 1, look: undefined });
    return r.back + r.wrap(jar("back") + f + jar("front") + fogged + print + crack + jarHands(tt, jp[0], jp[1], 30)) + r.front + r.light;
  }, { capY: 250 });

  // ================================================================ 17  silent: he drops it; the jar bursts on the floor
  const at17 = () => LN("L15").end + 0.3;   // silent 0.8 s
  const SH = { x: 660, y: 1198, k: 12 };
  // shards that keep off her face: the same clip in 17 and 18 (a rect minus the head disc)
  const offHead = (id, svg, hd, rad) => `<clipPath id="${id}"><path clip-rule="evenodd" d="M-3000,-3000H5000V5000H-3000Z M${(hd[0] - rad).toFixed(1)},${hd[1].toFixed(1)}a${rad.toFixed(1)},${rad.toFixed(1)} 0 1,0 ${(2 * rad).toFixed(1)},0a${rad.toFixed(1)},${rad.toFixed(1)} 0 1,0 ${(-2 * rad).toFixed(1)},0Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
  add("17", at17, (u, x) => {
    const tt = x.tt, v = u * 0.8 / x.d, tF = 0.15, tB = 0.40, burst = v >= tB, sb = Math.max(0, v - tB), pool = lerp(300, 420, seg(sb, 0, 0.2)) * (burst ? 1 : 0.7);
    const jolt = v >= tB && v < tB + 0.08 ? 6 * (1 - (v - tB) / 0.08) : 0;
    const r = K.room("M17", tt, { light: "GLOW", threat: 0.6, glow: { x: 660, y: 1150, r: pool }, net: "whole" }, { zoom: 1, dx: 0, dy: jolt });
    mood(0.6);
    const sis = sisterAt(r, "GLOW", tt, { breath: 0.4 });
    const step = seg(v, 0.5, 0.75), bo = AP.boy({ light: "GLOW", lampSide: 1, t: tt }), pose = P("boy", "stand", tt, { noBlink: true });
    const q = K.P(r, [60 - 6 * step, 95 + 3 * step, 0]), at = { x: q.x, y: q.y, u: q.s, yaw: 25, owner: "boy" };
    // item 3: his hands start ON the jar (grip), open over 0.2 s as it goes, then drop back to his sides
    const jy = v < tF ? 760 : lerp(760, SH.y, Math.min(1, ((v - tF) / (tB - tF)) ** 2)), rest = J_(bo, pose, at), rel = seg(v, 0.05, 0.30), back = seg(v, 0.32, 0.70);
    pose.hands = { L: { px: px([SH.x - 80, jy - 120], rest.gripL, back), pose: rel < 0.5 ? "grip" : "open" }, R: { px: px([SH.x + 80, jy - 120], rest.gripR, back), pose: rel < 0.5 ? "grip" : "open" } };
    const fig = AP.drawFigure(bo, pose, at);
    const jarSvg = !burst ? AS.prop("jar", SH.x, jy, SH.k, { state: "cracked", glow: 1, grass: true, cord: true }, tt) : "";
    const shards = burst ? offHead("p2s17", AS.prop("shards", SH.x, SH.y, SH.k, { spread: seg(sb, 0, 0.3) }, tt), sis.head, 17 * sis.at.u) : "";
    let spark = "";
    if (burst) { const rise = 80 * E01(sb / 0.6), a = clamp(1 - sb / 0.7); spark = `<g opacity="${a.toFixed(2)}" style="mix-blend-mode:screen">${LK.lightBlobs(660, 1180 - rise, [34, 18], M.chest, [0.45, 0.8], 5, 1)}</g>`; }
    return r.back + r.wrap(fig + sis.svg + jarSvg + shards + spark) + r.front + r.light;
  });

  // ================================================================ 18  I5 SIGNATURE: the light unfolds into its true shape under the beams
  const A18 = AS.camera(K.V.A18), s18 = A18.project([185, 125, 0]).s, k18 = adzeK(1330, 323, "loom");
  const at18 = () => Math.max(LN("L16").at - 2.0, at17() + 0.8);
  add("18", at18, (u, x) => {
    const tt = x.tt, v = u * 5.0 / x.d, Z = K.push(1.0, 1.15, u, x.d, [300, 900]);   // ASSUMPTION: about (300,900), not (620,900): the spec's push would carry the boy's face (x 91) out of the left edge (FACE_EDGE)
    // item 6: the lit patch (opts.adze) and the floor pool follow the creature from its first frame: the flying spark, then the actual chest
    const flo = [744, 1330], unf = clamp((v - 0.4) / 4.0), base = { pose: "loom", k: k18, ceilingY: 323, light: "TRUE", lightSide: -1, unfold: unf };
    const spk = (sp) => [lerp(197, 744, sp), lerp(1379, 1300, sp) - 120 * Math.sin(Math.PI * sp)];
    const mA = v < 0.4 ? null : AC.measure({ x: flo[0], y: flo[1] }, base, tt), ctr = mA ? mA.chest : spk(E01(v / 0.4));
    const r = K.room("A18", tt, { light: "TRUE", flame: 0.35, net: "torn", adze: { x: ctr[0], y: ctr[1], rx: lerp(60, 1.15 * 60 * s18, unf), ry: lerp(60, 1.15 * 95 * s18, unf) } }, Z);
    mood(0.5);
    const shP = A18.project([100, 120, 0]);
    const sis = sisterAt(r, "TRUE", tt, { breath: 0.4 }), sj = J_(AP.sister({ light: "TRUE", skinCool: 0.7, mark: 1, t: tt }), P("sister", "lying_cool", tt, { noBlink: true }), sis.at);
    const step = seg(v, 2.0, 2.5), bo = AP.boy({ light: "TRUE", lampSide: -1, t: tt }), pose = P("boy", "stand", tt, { noBlink: true, expr: { brow: 0.9, part: 0.8, look: 0.5, lookY: -0.5 } });
    pose.breath = 0.5 + 0.5 * Math.sin(TAU * 1.4 * tt);
    const q = K.P(r, [60 - 7 * step, 95 - 3.6 * step, 0]), at = { x: q.x, y: q.y, u: q.s, yaw: 75, owner: "boy" };
    // the shielding arm sweeps out 1.1-2.2: his L hand from his side to her shoulder
    const rest = J_(bo, pose, at), sh = sj.shoulderL, sw = seg(v, 1.1, 2.2), tgt = [sh[0] - 6, sh[1] - 12];
    pose.hands = { ...pose.hands, L: { px: px([rest.wristL?.[0] ?? q.x, rest.wristL?.[1] ?? q.y - 60 * q.s], tgt, sw), pose: "open", elbow: -1 } };
    const fig = AP.drawFigure(bo, pose, at);
    K.face(r, J_(bo, pose, at).head, 9 * q.s);
    let cr = "", st = "";
    if (v < 0.4) { const sp = E01(v / 0.4); cr = K.fly(r, [lerp(197, 744, sp), lerp(1379, 1300, sp) - 120 * Math.sin(Math.PI * sp)], { glow: 60, size: 60, face: "watch", wing: 1, halo: 1 }); }
    else {
      cr = adze(flo, base, tt);
      const m = AC.measure({ x: flo[0], y: flo[1] }, base, tt), hd = K.quiet(() => J_(bo, pose, at).head), ang = Math.atan2(hd[1] - m.chest[1], hd[0] - m.chest[0]) * 180 / Math.PI;
      st = `<g opacity="${clamp(unf * 1.3).toFixed(2)}">${AC.ribStripes({ x: m.chest[0], y: m.chest[1] }, { k: 1, len: 900, ang, alpha: 0.2 }, tt)}</g>`;
    }
    const pool = unf > 0.02 ? `<g opacity="${clamp(unf * 1.3).toFixed(2)}">${floorPool(ctr[0], flo[1] - 12, lerp(60, 150, unf))}</g>` : "";
    const shards = offHead("p2s18", AS.prop("shards", shP.x, shP.y, SH.k * shP.s / 17.45, { spread: 1 }, tt), sis.head, 17 * sis.at.u);   // item 5: the same shards lie on the floor where the jar burst
    return noPool(r.back) + r.wrap(pool + shards + sis.svg + fig + cr + st) + r.front + r.light;
  }, { capY: 250 });

  // ================================================================ 19  it turns its head to the net, and its mouth splits far too wide
  const k19 = k18 * 7.6 / s18;
  const at19 = () => Math.max(LN("L17").at - 0.3, at18() + 1.5);
  add("19", at19, (u, x) => {
    const tt = x.tt, k0 = x.at, d0 = 3.0, sc = d0 / x.d;
    const Z = K.push(1.0, 1.08, u, x.d, [299, 960]);
    const r = K.room("H19", tt, { light: "TRUE", threat: 0.55, net: false, adze: { x: 520, y: 1000, rx: 600, ry: 700 } }, Z);
    mood(0.55);
    const stAt = (t) => { const vv = (t - k0) * sc; return { pose: "loom", poseTo: "turn", poseU: seg(vv, 0.2, 1.0), mouth: seg(vv, 1.2, 2.2), k: k19, ceilingY: 615, light: "TRUE", lightSide: -1, dust: 36 }; };
    const st = stAt(tt); st.trail = (lag) => stAt(tt - lag);
    // solve the floor point so the head lands on (299, 960)
    let cy = 960 + 1500, cx = 0; for (let i = 0; i < 8; i++) { const m = AC.measure({ x: cx, y: cy }, st, tt); cx += 299 - m.head[0]; cy += 960 - m.head[1]; }
    const mm = AC.measure({ x: cx, y: cy }, st, tt), body = adze([cx, cy], st, tt);
    K.face(r, [mm.head[0], mm.head[1]], 0);
    const sx = AC.ribStripes({ x: mm.chest[0], y: mm.chest[1] }, { k: 1, len: 900, ang: -150, alpha: 0.16 }, tt);
    return noPool(r.back) + r.wrap(body + sx) + r.front + r.light;   // item 6: no stranded chest pool in 19 either
  });

  // ================================================================ 20  the boy drags his sister off the mat to the corner behind the pot; it follows, fingers scraping the wall
  // SOL-P2 items 7+8: (7) he walks BACKWARDS with real steps (contacts plantFeet: each foot planted ~0.3 s, the leg solved so the ankle sits on the foot spot); the Adze stands BEHIND him (screen floor point >= 100 px above the children's feet, smaller, further up the wall) so nobody glides through its smoke;
  // (8) one pose at a time: the drag -> crouch change is ONE blended pose over 0.35 s (no double draw).
  const cam20 = AS.camera(K.V.C20), P20 = (x, y) => cam20.project([x, y, 0]);
  const A20 = [60, 80], B20 = [275, 22], L20 = Math.hypot(B20[0] - A20[0], B20[1] - A20[1]), U20 = [(B20[0] - A20[0]) / L20, (B20[1] - A20[1]) / L20];
  const STRIDE20 = 48, D20 = stopAt(L20, { stride: STRIDE20, d0: 0, duty: 0.6 }), S20 = [B20[0] - U20[0] * D20, B20[1] - U20[1] * D20], SLOPE20 = Math.atan2(U20[1], U20[0]);
  const walk20 = (x) => lerp(x, E01(x), 0.35);   // nearly even pace; both feet are down again at the end (stopAt)
  const legTo = (ch, pose, at, side, tg) => {   // Newton on (hip, knee) of one leg so its ankle joint lands on the px tg
    let h = pose.legs[side].hip, kn = pose.legs[side].knee ?? 20;
    const ank = (hh, kk) => { pose.legs = { ...pose.legs, [side]: { ...pose.legs[side], hip: hh, knee: kk } }; return K.quiet(() => AP.joints(ch, pose, at).Jp["ankle" + side]); };
    for (let i = 0; i < 10; i++) {
      const g0 = ank(h, kn), ex = tg[0] - g0[0], ey = tg[1] - g0[1]; if (Math.hypot(ex, ey) < 0.8) break;
      const a1 = ank(h + 2, kn), a2 = ank(h, kn + 2), J = [[(a1[0] - g0[0]) / 2, (a2[0] - g0[0]) / 2], [(a1[1] - g0[1]) / 2, (a2[1] - g0[1]) / 2]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0]; if (Math.abs(det) < 1e-6) break;
      h += cl((ex * J[1][1] - ey * J[0][1]) / det, -15, 15); kn = cl(kn + cl((J[0][0] * ey - J[1][0] * ex) / det, -15, 15), 3, 140);
    }
    ank(h, kn);
  };
  const PATH20 = [S20, B20];
  const at20 = () => Math.max(LN("L18").at - 0.2, at19() + 1.5);
  add("20", at20, (u, x) => {
    const tt = x.tt, v = u * 3.0 / x.d, mv = walk20(clamp(v / 2.2)), crouch = seg(v, 2.2, 2.55);
    const Z = { zoom: 1, dx: -120 * E01(v / 2.4), dy: 0 };
    const af = E01((v - 0.4) / 2.6), flo = { x: lerp(240, 420, af), y: lerp(1060, 1090, af) };
    // the Adze: screen floor point chosen (not the plan point), k from the floor-to-hump rule at that height, the far hand on the N wall, roots dragging
    const ceilY = lerp(228, 371, af), ka = adzeK(flo.y, ceilY, "scrape");
    const stA = (t) => ({ pose: "scrape", k: ka, ceilingY: ceilY, light: "TRUE", lightSide: -1, drag: [-60, 4], dust: 36 }), st = stA(tt); st.trail = (lag) => stA(tt - lag);
    const m = AC.measure({ x: flo.x, y: flo.y }, st, tt);
    const r = K.room("C20", tt, { light: "TRUE", threat: 0.55, flame: 0.4, net: false, adze: { x: m.chest[0], y: m.chest[1], rx: 700, ry: 800 } }, Z);   // item 6: the lit patch sits on the actual chest every frame
    mood(0.55);
    const body = adze([flo.x, flo.y], st, tt);
    const hand = m.farHand, gl = seg(v, 0.8, 2.6); let lines = "";   // scrape lines grow on the clay 0.8-2.6 behind the far hand
    for (let i = 0; i < 4; i++) { const ln = (60 + 160 * gl) * (0.7 + 0.1 * i), y0 = hand[1] + (i - 1.5) * 9 * ka * 1.1; lines += `<path d="M${(hand[0] - ln).toFixed(1)},${(y0 - 3 + 0.0).toFixed(1)} Q${(hand[0] - ln / 2).toFixed(1)},${(y0 + 4).toFixed(1)} ${hand[0].toFixed(1)},${y0.toFixed(1)}" fill="none" stroke="${M.wallLit}" stroke-width="${(3 + i % 2).toFixed(1)}" stroke-linecap="round" opacity="${(0.75 * gl).toFixed(2)}"/>`; }
    // children: plan path (a straight plan line is a straight screen line), feet from plantFeet in plan cm
    const dd = D20 * mv, pp = [S20[0] + U20[0] * dd, S20[1] + U20[1] * dd], q = P20(pp[0], pp[1]), U = q.s;
    const sis = AP.sister({ light: "TRUE", skinCool: 0.7, mark: 1, t: tt }), bo = AP.boy({ light: "TRUE", lampSide: -1, t: tt });
    const sp = P("sister", "limp", tt, { noBlink: true }), sa = { x: 0, y: q.y, u: U, yaw: -90, owner: "sister" };
    const sj0 = J_(sis, sp, sa), sMid0 = (sj0.shoulderL[0] + sj0.shoulderR[0]) / 2;
    const bPose = P("boy", "drag", tt, { noBlink: true, head: { yaw: -42, nod: 0 }, expr: { brow: 0.9, part: 0.8, look: -0.6 } });
    bPose.root = [0, 52, 0];
    const ba = { x: q.x, y: q.y, u: U, yaw: -90, owner: "boy" };
    const fl20 = surface("floor20", S20, B20), ft = plantFeet({ owner: "boy", on: fl20, d: dd, d0: 0, stride: STRIDE20, lift: 8, duty: 0.6 });
    ft.forEach((f) => {
      const base = [f.at[0] - Math.sin(SLOPE20) * f.lift, f.at[1] + Math.cos(SLOPE20) * f.lift], sc = P20(base[0], base[1]);
      legTo(bo, bPose, ba, f.side, [sc.x, sc.y - (f.lift + 5) * sc.s]);   // ankle = sole + 5 u (the figure's ankle height)
    });
    const bj0 = J_(bo, bPose, ba), bMid = (bj0.shoulderL[0] + bj0.shoulderR[0]) / 2;
    sa.x = bMid - 30 * U - sMid0;
    const sj = J_(sis, sp, sa);
    bPose.hands = { L: { px: [sj.shoulderL[0], sj.shoulderL[1] + 8], pose: "grip" }, R: { px: [sj.shoulderR[0], sj.shoulderR[1] + 8], pose: "grip" } };
    let bP = bPose, bA = ba, sP = sp, sA = sa;
    if (crouch > 0) {   // 2.2-2.55 crouch behind the pot: the boy sits on his heels (sit_hold), her across his lap; ONE pose, eased joint blend
      const sp2 = P("sister", "reach", tt, { noBlink: true, expr: { shut: true, part: 0.8 } }), s0 = { x: 0, y: 0, u: U, owner: "sister" }, w = J_(sis, sp2, s0).pelvis;
      const tgt = [q.x + 3 * U, q.y - 29 * U], sa2 = { x: tgt[0] - w[0], y: tgt[1] - w[1], u: U, yaw: sp2.at?.yaw ?? 0, owner: "sister" };
      const sJ = J_(sis, sp2, sa2);
      const hp = { L: [q.x + 34 * U, q.y - 48 * U], R: [q.x - 16 * U, q.y - 30 * U] }, bp2 = P("boy", "sit_hold", tt, { noBlink: true, L: hp.L, R: hp.R }), ba2 = { x: q.x, y: q.y, u: U, yaw: 35, owner: "boy" };
      bP = bl(bPose, bp2, crouch); bA = bl(ba, ba2, crouch); sP = bl(sp, sp2, crouch); sA = bl(sa, sa2, crouch);
    }
    const figs = AP.drawFigure(sis, sP, sA) + AP.drawFigure(bo, bP, bA);
    { const hd = J_(bo, bP, bA).head, sc = r.scr(hd); if (sc[0] > 8 * U * r.T.z + 12 && sc[0] < 1068 - 8 * U * r.T.z) K.face(r, hd, 8 * U); }   // a head still walking in from off-frame is not registered as a face
    // the pot stands in front of the children (cover + dipper): drawn again over them
    const pt = K.P(r, [305, 40, 0]), pot = AS.prop("pot", pt.x, pt.y, pt.s, { cover: true, dipper: true }, tt);
    const stripes = AC.ribStripes({ x: m.chest[0], y: m.chest[1] }, { k: 1, len: 900, ang: -125, alpha: 0.16 }, tt);
    return noPool(r.back) + r.wrap(floorPool(m.chest[0], flo.y - 14, 0.17 * (flo.y - ceilY)) + lines + body + stripes + figs + pot) + r.front + r.light;   // the creature is drawn BEHIND the children: it stands further back now, its skirt clear of them
  });

  // ================================================================ 21 / 22  root fingers wrap her ankle and drag her; he holds her wrists; both slide past the door, then his foot hooks the S jamb post
  // plan (cm): wrists end (316,232), ankle end (245,282), boy end (322,205); the slide runs S along the E wall by (32,135) cm (boy from (290,70))
  const AX = [-71, 50], AL = Math.hypot(AX[0], AX[1]), AXu = [AX[0] / AL, AX[1] / AL], SLIDE = [32, 135];
  const kA21 = adzeK(1275, -2, "dragAnkle");
  function slide(r, tt, f, o = {}) {   // f 0 = start of the drag, 1 = end; returns the figures + the px the Adze and the checks need
    const off = [-SLIDE[0] * (1 - f), -SLIDE[1] * (1 - f)], sh = (p, h) => [p[0] + off[0], p[1] + off[1], h];
    const head3 = sh([316 + AXu[0] * 10, 232 + AXu[1] * 10], 2), soles3 = sh([245 - AXu[0] * 8, 282 - AXu[1] * 8], 2), sisCh = AP.sister({ light: "TRUE", skinCool: 0.7, mark: 1, t: tt });
    const sp = o.sp ?? P("sister", "lying_back", tt, { noBlink: true }), lie = K.lie(sisCh, sp, r, head3, soles3), sj = J_(sisCh, sp, lie.at);
    if (o.lolls) lie.at.rot += o.lolls;
    const bo = AP.boy({ light: "TRUE", lampSide: -1, t: tt }), bq = K.P(r, [322 + off[0], 205 + off[1], 0]);
    return { lie, sj, bo, bq, sisCh, sp, plan: { ankle: [245 + off[0], 282 + off[1]] } };
  }
  const cam21 = AS.camera(K.V.W21), rc21 = { cam: cam21 };   // K.P / K.lie only read r.cam: the creature's chest is known before the room (and its lit patch) is built
  const braceB = (tt, o = {}) => { const p = P("boy", "brace", tt, { noBlink: true, expr: { brow: 0.85, part: 0.8, look: o.look ?? 0.3, lookY: 0.3 } }); p.breath = 0.9; return p; };
  const adze2122 = (g, tt, wave, qj = 0) => {
    const ankle = g.sj.ankleL ?? g.sj.ankleR, fl = K.P(rc21, [g.plan.ankle[0] - 30, g.plan.ankle[1] + 3, 0]), tgt = [(ankle[0] - fl.x) / kA21 + 405 + qj, (ankle[1] - fl.y) / kA21 + 912];
    const mk = (t) => ({ pose: "dragAnkle", k: kA21, ceilingY: -2, target: tgt, drag: [60, -10], light: "TRUE", lightSide: -1, wave, dust: 36 }), st = mk(tt); st.trail = (lag) => mk(tt - lag);
    return { fl, ankle, st, m: AC.measure({ x: fl.x, y: fl.y }, st, tt) };
  };
  // item 9: 21 opens with the root fingers closing on her ankle (0.5 s) while she is still curled by the pot; only then is she dragged out and her body stretches (reach -> lying_back)
  const at21 = () => Math.max(LN("L19").at - 0.3, at20() + 1.5);
  add("21", at21, (u, x) => {
    const tt = x.tt, v = u * 2.5 / x.d, f = E01((v - 0.5) / 2.0), stretch = seg(v, 0.5, 1.5);
    const Z = { zoom: 1, dx: lerp(200, 60, E01(v / 2.5)), dy: 0 };   // item 11: he is in frame (whole body) from the first frame
    const sp = bl(P("sister", "reach", tt, { noBlink: true, expr: { shut: true, part: 0.8 } }), P("sister", "lying_back", tt, { noBlink: true }), stretch);
    const g = slide(rc21, tt, f, { sp }), A = g.sisCh;
    const ad = adze2122(g, tt, v < 0.5 ? seg(v, 0, 0.5) : 1 - 0.7 * seg(v, 0.5, 1.1));
    const r = K.room("W21", tt, { light: "TRUE", threat: 0.6, flame: 0.45, net: false, adze: { x: ad.m.chest[0], y: ad.m.chest[1], rx: 600, ry: 700 } }, Z);
    mood(0.6);
    const wr = [g.sj.gripL, g.sj.gripR], body = adze([ad.fl.x, ad.fl.y], ad.st, tt);
    // item 11: his whole body, legs braced and heels dug in (the same brace as 22), his hands on her wrists; drawn AFTER the creature so no limb crosses him
    const bPose = braceB(tt, { look: v < 1.4 ? 0.2 : 0.7 });
    bPose.hands = { L: { px: wr[0], pose: "grip" }, R: { px: wr[1], pose: "grip" } };
    const ba = { x: g.bq.x, y: g.bq.y, u: g.bq.s, yaw: 90, owner: "boy" };
    const hj = J_(g.bo, bPose, ba), dust = (p, sd) => `<g opacity="${(0.5 * seg(v, 0.6, 0.9)).toFixed(2)}">${LK.dabs([p[0] - 36, p[1] - 8, p[0] + 10, p[1] + 6], 4, sd, [M.floorL, M.floorT], 18, 4, 0.55)}</g>`;
    { const sc = r.scr(hj.head); if (sc[0] > 20 && sc[0] < 1060) K.face(r, hj.head, 7 * g.bq.s); }
    // item 10: the creature (arms, smoke tails) stays BEHIND her; only the root fingers (a small disc round the ankle) are drawn over her
    const pool = floorPool(ad.m.chest[0], ad.fl.y - 8, 150);
    return noPool(r.back) + r.wrap(pool + body + AP.drawFigure(A, sp, g.lie.at) + dust(hj.ankleL ?? [g.bq.x, g.bq.y], 5) + dust(hj.ankleR ?? [g.bq.x, g.bq.y], 9) + handOver("p2h21", body, ad.ankle, 70) + AP.drawFigure(g.bo, bPose, ba)) + r.front + r.light;
  });
  const at22 = () => LN("L20").at - 1.0;
  add("22", () => Math.max(at22(), at21() + 1.0), (u, x) => {
    const tt = x.tt, v = u, Z = K.push(1.15, 1.15, u, x.d, [522, 1132]);
    const sl = 1.6 * (1 - seg(v, 0, 0.2)) - 0.5 * tent(v, 0.2, 0.2), g = slide(rc21, tt, 1 - sl / SLIDE[1], { sp: P("sister", "lying_back", tt, { noBlink: true }) }), A = g.sisCh;
    const qj = 2 * Math.sin(TAU * 6 * tt) * seg(v, 0.2, 0.3), ad = adze2122(g, tt, 0.3, qj);
    const r = K.room("W21", tt, { light: "TRUE", threat: 0.6, flame: 0.45, net: false, adze: { x: ad.m.chest[0], y: ad.m.chest[1], rx: 600, ry: 700 } }, Z);
    mood(0.6);
    const wr = [g.sj.gripL, g.sj.gripR], bPose = braceB(tt);
    bPose.hands = { L: { px: wr[0], pose: "grip" }, R: { px: wr[1], pose: "grip" } };
    const post = K.P(r, [338, 222, 4]);
    let ba = { x: g.bq.x, y: g.bq.y, u: g.bq.s, yaw: 90, owner: "boy" };
    const ft = J_(g.bo, bPose, ba).ankleL, hk = E01((v - 0.2) / 0.25); if (ft && hk > 0) { ba = { ...ba, x: ba.x + (post.x - ft[0]) * hk, y: ba.y + (post.y - ft[1]) * hk }; }   // the foot hooks the jamb post with an eased slide, no snap
    const body = adze([ad.fl.x, ad.fl.y], ad.st, tt);
    K.face(r, J_(g.bo, bPose, ba).head, 7 * g.bq.s);
    return noPool(r.back) + r.wrap(floorPool(ad.m.chest[0], ad.fl.y - 8, 150) + body + AP.drawFigure(A, g.sp, g.lie.at) + handOver("p2h22", body, ad.ankle, 70) + AP.drawFigure(g.bo, bPose, ba)) + r.front + r.light;
  });

  // ================================================================ 23  HOPE: his eyes find the palm-oil lamp burning right by his hand
  const lookLampOK = !!AP.pose("boy", "brace", 0, { lookAt: [0, 0] }).lookAt;   // MISSING 6 landed in the people lib (HAVE.lookLamp is still false): head pitch to the flame when present, the eased yaw turn is the spec's fallback
  const at23 = () => Math.max(LN("L20").at - 0.2, at22() + 0.8);
  add("23", at23, (u, x) => {
    const tt = x.tt, v = u * 2.0 / x.d, tL = WD("L20", "lamp"), Z = K.push(1.0, 1.06, u, x.d, [780, 800]);
    const r = K.room("E23", tt, { light: "LAMP", threat: 0.2, flame: 0.45, lamp: "none", net: false }, Z);
    mood(0.2);
    const turn = E01((tt - (tL - 0.15)) / 0.4), jerk = 4 * tent(v, 1.2, 0.25);   // item 13: the look at the lamp eases over 0.4 s, around the word, gaze on the lamp (never the camera)
    const bo = AP.boy({ light: "LAMP", lampSide: -1, t: tt });
    const wrist = K.P(r, [316, 232, 0]);
    const pose = P("boy", "brace", tt, { noBlink: true, turn: 10 * turn, ...(lookLampOK ? { lookAt: px([760, 1000], [680, 1720], turn) } : {}), expr: { open: lerp(0.8, 1, turn), brow: lerp(0.8, 0.6, turn), part: 0.5, look: lerp(0.5, -0.3, turn), lookY: lerp(0, 0.6, turn) } });
    pose.breath = 0.9; pose.twist = 5 * turn;   // the torso follows the head by 5 deg
    pose.hands = { L: { px: [wrist.x, wrist.y], pose: "grip" }, R: { px: [570 + 0, 1864 + jerk], pose: "grip" } };
    // scale 20 px/u at his head (the floor point is 45 cm from the lens: 33 px/u would make him a giant); origin chosen so the head lands on (878, 451)
    const at = { x: 0, y: 0, u: 20, yaw: -35, owner: "boy" }, h0 = J_(bo, pose, at).head; at.x = 878 - h0[0]; at.y = 540 - h0[1];   // item 12: still low and braced (head 90 px lower than before, the same brace pose as 22), the lamp by his hand on the floor
    const fig = AP.drawFigure(bo, pose, at), J = J_(bo, pose, at);
    K.face(r, J.head, 160);
    // ASSUMPTION: the spec's flame px (680, 1720) is where the plan point projects; the prop's wick sits 11.3 u right of its origin, so the origin is moved left to put the flame there
    const lamp = AS.prop("lamp", 680 - 11.3 * 31, 2139, 31, { flame: 0.45, close: true }, tt);
    // a faint #A8C748 edge on his right cheek: the Adze's light from off-frame right
    const edge = `<g opacity="0.5" style="mix-blend-mode:screen">${LK.lightBlobs(J.head[0] + 120, J.head[1] + 20, [120, 70], M.chest, [0.08, 0.14], 31, 1.6)}</g>`;
    return r.back + r.wrap(fig + lamp + edge) + r.front + r.light;
  }, { capY: 1000 });

  // ================================================================ 24  close: the flame on the shining oil; a root tip enters at the right edge; his fingers close on the rim
  add("24", () => LN("L21").at - 0.2, (u, x) => {
    const tt = x.tt, v = u * 1.5 / x.d, Z = K.push(1.0, 1.06, u, x.d, [569, 1100]);
    const fl = lerp(0.45, 0.8, seg(v, 0, 0.6));
    const r = K.room("X24", tt, { light: "LAMP", threat: 0.1, flame: fl, lamp: "none", net: false }, Z);
    mood(0.1);
    const k = 41, lamp = AS.prop("lamp", 569 - 11.3 * k, 1540, k, { flame: fl, close: true }, tt), rim = [569 - 11.3 * k - 7 * k, 1540 - 8 * k];
    // his R hand enters from the bottom-left 1.0-1.5 and closes on the bowl rim (hold point (-7,-8)): the boy is placed far off-frame so only the forearm and hand show
    const e = seg(v, 1.0, 1.5), bo = AP.boy({ light: "LAMP", lampSide: -1, t: tt }), pose = P("boy", "brace", tt, { noBlink: true });
    const target = px([rim[0] - 420, rim[1] + 820], rim, e);
    pose.hands = { L: { hide: true }, R: { px: target, pose: e > 0.9 ? "hold" : "open" } };
    const at = { x: -700, y: 3300, u: 41, yaw: 90, owner: "boy" };
    const hand = e > 0.01 ? AP.drawFigure(bo, pose, at) : "";
    // a root tendril tip enters the right edge at 0.8 (the pull goes on)
    const tp = seg(v, 0.8, 1.1), tip = [lerp(1130, 1000, tp), 1180 + 30 * Math.sin(TAU * tt * 0.8)], pts = [[1130, tip[1] + 130], [(1130 + tip[0]) / 2 + 20, tip[1] + 60], tip];
    const tendril = tp > 0.01 ? `<path d="${LK.taper(pts, 30, 5, 0, 7)}" fill="${M.arm}" stroke="${M.armL}" stroke-width="3"/>` : "";
    return r.back + r.wrap(lamp + hand + tendril) + r.front + r.light;
  });
  return S;
}

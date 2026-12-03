// Erlking PART 3: story shots 36-58 in 25 framings (50b, 54b), 63.90-105.89 s at 1x. Typed from SHOT-SPEC-P3.md (director's spec, DIRECTOR DECISIONS binding); no staging choices made here.
// export function shots(K) -> [{ id, at: () => s, draw: (u, x) => svg, capY? }]; x = { tt (1x clock), d (shot length), id, ln, lu }, u = s since the shot start.
// Layer order (header): set.back, king.back, horse under / tail / back / mid, king.ribbons, father, Lukas, horse.front, king.arm, set.front, fog-over band; the board adds defs, grade, vignette, caption.
// HAVE3 = part 3's own switches for MISSING items (true = the lib API, false = the spec's fallback); K.HAVE (the board's) still covers 1-7 (giftClose = 4, gaitBlend = 5, kingForm = 7).
// SCALE NOTE: where a block gives BOTH a horse k and a "px/head" for the riders (36, 38) the horse k and the head POINT are kept, the riders take the horse's scale (the spec's px/head would
// make the rider 3 x the horse); rig-only shots take the px/head literally. See the report.
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

export const HAVE3 = { crush: true, dismount: true, horseEye: true, recoil: true, flowerMist: true };

export function shots(K) {
  const { E, EH, EP, ED, EKP, LK, L, HAVE, lerp, clamp } = K;
  const TAU = Math.PI * 2, E01 = (v) => L.ease(clamp(v)), tr = L.tr, hash = L.hash;
  const sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const Mc = () => LK.M, S = [];
  const add = (id, at, draw, o = {}) => S.push({ id, at, draw, ...o });
  const bump = (v, a, b, c, d) => sm((v - a) / (b - a)) * (1 - sm((v - c) / (d - c)));
  const bobPx = (tt, ku = 3) => 6 * Math.min(ku, 3.5) * Math.sin(TAU * 2.5 * tt);
  const coldAt = (tt) => lerp(0.55, 0.95, clamp((tt - 63.9) / 33.9)), hfrostAt = (tt) => lerp(0.5, 1, clamp((tt - 63.9) / 12));
  const fOpt = (tt, o = {}) => ({ light: "dark", hat: tt < 80.54, wind: 1, ...o });
  const lOpt = (tt, o = {}) => ({ light: "dark", cold: coldAt(tt), hoodFrost: hfrostAt(tt), ...o });
  const fistFx = (fr = 0) => ({ fx: { fist: 1, glow: 1, frost: fr } });
  const rigDK = (tt, th, o = {}) => { const r = E.rig(E.CAM.rig, tt, { plate: "P-DARK", speed: 8.8, bob: 0, props: 0, threat: th, ph: 0, ...o }); LK.mood(th); return r; };
  const dkL = (th) => E.light("DK", th);
  const kfun = (o) => K.king(o);

  // the king's puppet placed so its face centre lands on headT and (optionally) its reach arm's tip points at tipT (arm length fixed): as part 1
  const aim = (base, headT, tipT, arm = true) => {
    const m0 = K.quiet(() => EKP.king({ ...base, x: 0, y: 0, armRot: 0, t: K.tt }).m), x = headT[0] - m0.head[0], y = headT[1] - m0.head[1];
    if (!arm || !tipT || !m0.shoulder) return { ...base, x, y };
    const sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
    return { ...base, x, y, armRot: Math.round((Math.atan2(tipT[1] - sh[1], tipT[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) * 18000 / Math.PI) / 100 };
  };
  // the whole king with its HEM ORIGIN fixed (o.x, o.y) and the reach arm turned so the tip lands on tipT (hand inserts: body off frame)
  const aimOrigin = (base, tipT) => {
    const m0 = K.quiet(() => EKP.king({ ...base, armRot: 0, t: K.tt }).m), sh = m0.shoulder, tp = m0.tip;
    return { ...base, armRot: Math.round((Math.atan2(tipT[1] - sh[1], tipT[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) * 18000 / Math.PI) / 100 };
  };
  // body off frame (40, 58): the king's svg with an ellipse round his head clipped out (the hand and forearm stay; LIFE / tint / grain / rim are inside the svg)
  let HID = 0;
  const hideHead = (svg, m, k) => { const id = `erlhh${HID++}`, cx = m.head[0], cy = m.head[1] - 40 * k, rx = 260 * k, ry = 330 * k; return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-3000,-3000 H4000 V4000 H-3000 Z M${(cx - rx).toFixed(0)},${cy.toFixed(0)} a${rx.toFixed(0)},${ry.toFixed(0)} 0 1,0 ${(2 * rx).toFixed(0)},0 a${rx.toFixed(0)},${ry.toFixed(0)} 0 1,0 ${(-2 * rx).toFixed(0)},0 Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
  // a fog band hiding everything under y0 (the king's rise, MISSING 7 fallback): clipped to [x0, x1], dense, ragged top
  const riseFog = (y0, x0, x1, th, seed, a = 1) => {
    const id = `erlrf${seed}`, Lp = dkL(th); LK.mood(th);
    return `<clipPath id="${id}"><rect x="${x0}" y="${y0 - 160}" width="${x1 - x0}" height="${2200}"/></clipPath><g clip-path="url(#${id})">${E.fogBank(Lp, y0, y0 + 500, seed, { a })}${E.fogBand(Lp, y0 + 40, 120, seed + 3, { count: 3, a: 0.95, tones: [Mc().fogL, Mc().fog] })}</g>`;
  };
  // the board's fog tongue crossing a face for the head swaps (MISSING 1 fallback; a 0.85, 3 tones)
  const swapTongue = (p, y, len, h, seed, x0 = 100, x1 = 1000) => (p >= 0 && p <= 1 ? E.tongue(lerp(x0, x1, p), y, len, h, seed, [Mc().fogL, Mc().fog], { a: 0.85 }) : "");
  // painterly cloak folds (board shape): big leaf folds in cloak / cloakS with dabs and a swelling ink line
  const cloakFold = (x0, y0, x1, y1, seed) => {
    const M = Mc(), w = x1 - x0, h = y1 - y0; let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${M.cloakS}"/>`;
    for (let i = 0; i < 5; i++) { const cx = x0 + w * (i + 0.5) / 5 + (hash(seed + i) - 0.5) * 60, d = `M${cx - w * 0.17},${y1} Q${cx - w * 0.25},${y0 + h * 0.5} ${cx},${y0 + h * (0.05 + 0.1 * hash(seed + i * 3))} Q${cx + w * 0.22},${y0 + h * 0.5} ${cx + w * 0.17},${y1} Z`;
      s += `<path d="${d}" fill="${i % 2 ? M.cloak : L.mix ? L.mix(M.cloak, M.cloakS, 0.5) : M.cloak}"/><path d="${LK.ink(d, 5, seed + i, 1)}" fill="none"/>`; }
    return s + LK.patches([x0, y0, x1, y1], [M.cloak, M.cloakS, Mc().fogS], seed + 9, 6, 0.3) + LK.dabs([x0, y0, x1, y1], 60, seed + 11, [M.cloak, M.fogS], 40, 5, 0.45);
  };
  // Lukas's red hood edge (39): a big hood blob with a shade crescent, wool dabs and ink
  const hoodEdge = (cx, cy, r, seed) => {
    const M = Mc(); let s = E.blob(cx, cy, r, r * 1.05, seed, M.hood, "", 14, 0.05) + E.blob(cx + r * 0.25, cy + r * 0.2, r * 0.8, r * 0.85, seed + 2, M.hoodS, `opacity="0.7"`, 12, 0.06);
    s += E.blob(cx - r * 0.2, cy - r * 0.15, r * 0.7, r * 0.7, seed + 4, M.hood, "", 12, 0.05) + LK.dabs([cx - r, cy - r, cx + r, cy + r], 70, seed + 6, [M.hoodS, M.blanket, M.hood], 38, 5, 0.5);
    return s + `<path d="${LK.ink(`M${cx - r},${cy} A${r},${r * 1.05} 0 1 1 ${cx + r},${cy}`, 6, seed, 1)}" fill="none"/>`;
  };
  // a standing figure placed so a joint lands on a px target (one measure pass): which = "head" | "gripR"
  const placeFig = (ch, pose, a0, which, target) => { const J = K.quiet(() => EP.joints(ch, pose, a0).Jp)[which]; return { ...a0, x: a0.x + target[0] - J[0], y: a0.y + target[1] - J[1] }; };
  // horse + riders: o { tt, hk (px/u), view|yaw, ryaw, gait, gt, carry, head: { who, at } | g: [x, y], horse: {extra}, poseF, poseL, ro: K.riders o }
  const mount = (o) => {
    const hst = (x, y) => ({ x, y, k: o.hk, ...(o.view ? { view: o.view } : { yaw: o.yaw }), gait: o.gait, light: "dark", lantern: "out", wet: 0.6, steam: 0.4, ph0: 0.5, ...(o.horse ?? {}) });
    const seatAt = (s) => ({ x: s.x, y: s.y, k: 27 * o.hk, yaw: o.ryaw, rot: s.rot * 0.5 }), RO = (m) => ({ ...(o.ro ?? {}), ...(m ? { measure: true } : {}) });
    let gx = 0, gy = 0;
    if (o.g) { gx = o.g[0]; gy = o.g[1]; } else {
      const h0 = K.quiet(() => EH.horse(hst(0, 0), o.gt)), r0 = K.quiet(() => K.riders(seatAt(h0.seat), o.carry, o.poseF, o.poseL, RO(true))), hd = o.head.who === "lukas" ? r0.AL.head : r0.A.head;
      gx = o.head.at[0] - hd[0]; gy = o.head.at[1] - hd[1];
    }
    const h = EH.horse(hst(gx, gy), o.gt), rd = K.riders(seatAt(h.seat), o.carry, o.poseF, o.poseL, RO(false));
    return { h, rd, g: [gx, gy], horse: (kg) => h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + (kg?.ribbons ?? ""), front: `${h.layers.front}<g>${h.reins(rd.A.gripL, { by: "father.L" })}</g>` };
  };
  const fg = (x, y, ku, p) => E.fistGlow(x, y, Math.min(ku, 14), p);
  // Lukas's head pushed onto a px target through the carry offset (rideAt dp, u of the father's seat space): two finite-difference probes, then the real call
  const ridersDp = (atF, carry, pF, pL, o, target) => {
    const probe = (dp) => K.quiet(() => K.riders(atF, carry, pF, pL, { ...o, measure: true, at: { ...(o.at ?? {}), dp } })).AL.head;
    const h0 = probe([0, 0, 0]), hx = probe([4, 0, 0]), hy = probe([0, 4, 0]), J = [[(hx[0] - h0[0]) / 4, (hy[0] - h0[0]) / 4], [(hx[1] - h0[1]) / 4, (hy[1] - h0[1]) / 4]], e = [target[0] - h0[0], target[1] - h0[1]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const dp = Math.abs(det) < 1e-6 ? [0, 0, 0] : [(e[0] * J[1][1] - J[0][1] * e[1]) / det, (J[0][0] * e[1] - J[1][0] * e[0]) / det, 0];
    return K.riders(atF, carry, pF, pL, { ...o, at: { ...(o.at ?? {}), dp } });
  };
  const LIE_TILT = 100;   // FIX 3: the boy's head rolled back upright in the cradle (body rot -74): the face ends ~30 deg off upright, forehead up-right
  // FIX 1: the close fist dressed as a knitted mitten on the board: short V rows (a 0.35, M.mitten), 2 fold shades, a moon rim, the glow leaking between the fingers (petals peek from the lib's fist).
  // c = the fist's grip px, w = the wrist px (axis), L = px per hand length (F.hand u x ku), seed
  const fistDress = (c, w, L, seed, glow = 1) => {
    const M = Mc(), ax = Math.atan2(c[1] - w[1], c[0] - w[0]) * 180 / Math.PI, id = `erlfd${seed}${HID++}`, rx = 0.32 * L, ry = 0.38 * L;
    let rows = "";
    for (let r = -5; r <= 5; r++) for (let q = -4; q <= 4; q++) { const x = q * rx * 0.24 + (r % 2 ? rx * 0.12 : 0), y = r * ry * 0.18; rows += `M${(x - rx * 0.1).toFixed(1)},${(y - ry * 0.07).toFixed(1)} l${(rx * 0.1).toFixed(1)},${(ry * 0.14).toFixed(1)} l${(rx * 0.1).toFixed(1)},${(-ry * 0.14).toFixed(1)} `; }
    const gaps = [-0.13, 0.02, 0.17].map((q) => [q * L, -0.36 * L]), lk = gaps.map(([x, y], i) => `<path d="M${x.toFixed(1)},${(y + 0.1 * L).toFixed(1)} l${(0.01 * L * (i - 1)).toFixed(1)},${(-0.2 * L).toFixed(1)}" stroke="${M.flowerL}" stroke-width="${(0.035 * L).toFixed(1)}" stroke-linecap="round" opacity="${(0.8 * glow).toFixed(2)}"/>`).join("");
    return `<clipPath id="${id}"><ellipse cx="0" cy="${(-0.02 * L).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/></clipPath><g transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${(ax + 90).toFixed(1)})">`
      + `<g clip-path="url(#${id})"><path d="${rows}" fill="none" stroke="${M.mitten}" stroke-width="${(0.028 * L).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>`
      + `<path d="M${(-rx).toFixed(1)},${(ry * 0.1).toFixed(1)} Q${(-rx * 0.2).toFixed(1)},${(ry * 0.35).toFixed(1)} ${rx.toFixed(1)},${(ry * 0.05).toFixed(1)} L${rx.toFixed(1)},${ry.toFixed(1)} L${(-rx).toFixed(1)},${ry.toFixed(1)} Z" fill="${M.hoodS}" opacity="0.32"/>`
      + `<path d="M${(rx * 0.35).toFixed(1)},${(-ry).toFixed(1)} Q${(rx * 0.1).toFixed(1)},${(-ry * 0.2).toFixed(1)} ${(rx * 0.45).toFixed(1)},${(ry * 0.7).toFixed(1)} L${rx.toFixed(1)},${(ry * 0.7).toFixed(1)} L${rx.toFixed(1)},${(-ry).toFixed(1)} Z" fill="${M.mitten}" opacity="0.28"/></g>`
      + `<path d="M${(-rx * 0.95).toFixed(1)},${(-ry * 0.45).toFixed(1)} Q${(-rx * 0.8).toFixed(1)},${(-ry * 0.95).toFixed(1)} ${(-rx * 0.1).toFixed(1)},${(-ry * 1.0).toFixed(1)}" stroke="${M.moon}" stroke-width="${(0.04 * L).toFixed(1)}" fill="none" stroke-linecap="round" opacity="0.85"/>${lk}</g>`;
  };
  // FIX 1 (40): the king's body is on screen at the smaller scale: keep only a band round the arm (shoulder -> tip, 190 px wide, round hand end); the root hides in a fog tongue
  const armOnly = (svg, sh, tp, seed) => { const id = `erlao${seed}`, a = Math.atan2(tp[1] - sh[1], tp[0] - sh[0]), nx = -Math.sin(a) * 190, ny = Math.cos(a) * 190, ex = Math.cos(a) * 120, ey = Math.sin(a) * 120;
    return `<clipPath id="${id}"><path d="M${(sh[0] + nx).toFixed(0)},${(sh[1] + ny).toFixed(0)} L${(tp[0] + nx + ex).toFixed(0)},${(tp[1] + ny + ey).toFixed(0)} L${(tp[0] - nx + ex).toFixed(0)},${(tp[1] - ny + ey).toFixed(0)} L${(sh[0] - nx).toFixed(0)},${(sh[1] - ny).toFixed(0)} Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
  // Sol P3 18 (LOCAL helper, should move into the puppet lib): the king's reach arm ALONE (EKP.arm) with its far end exactly on tipT, pointing deg (screen angle of shoulder->tip); the shoulder falls where the fixed arm length puts it (a fog tongue hides the root)
  const armReach = (o, tipT, deg) => {
    const m0 = K.quiet(() => EKP.arm({ ...o, x: 0, y: 0, armRot: 0, t: K.tt })), a0 = Math.atan2(m0.tip[1], m0.tip[0]), Ln = Math.hypot(m0.tip[0], m0.tip[1]), th = deg * Math.PI / 180;
    const sh = [tipT[0] - Ln * Math.cos(th), tipT[1] - Ln * Math.sin(th)], r = EKP.arm({ ...o, x: sh[0], y: sh[1], armRot: (th - a0) * 180 / Math.PI, t: K.tt, moonDir: [-0.5, -0.87] });
    return { svg: r.svg, sh, tip: r.tip, root: E.tongue(sh[0] - 420, sh[1] + 40, 560, 170, 52, [Mc().fogL, Mc().fog], { a: 0.95 }) + E.tongue(sh[0] - 300, sh[1] - 90, 460, 140, 53, [Mc().fogL, Mc().fog], { a: 0.9 }) };
  };
  const fistK = (rd) => rd.atL.k / 22.7;
  const pulse = (tt, f = 1, lo = 0.55) => lo + (1 - lo) * (0.5 + 0.5 * Math.cos(TAU * f * tt));

  // ================================================================ 36 (the far bank, FOG LEASH)
  add("36", () => K.LN("L19").at - 0.1, (u, x) => {
    const tt = x.tt, th = 0.85;
    return K.push(lerp(1.0, 1.12, E01(u / x.d)), 560, 1340, () => {
      LK.mood(th);
      const scr = u < 1.4;   // MISSING 5 fallback: scramble (1.4 s) -> heave at 65.30
      const m = mount({ tt, hk: 2.8, view: "3qf", yaw: 55, ryaw: 55, gait: scr ? "gallop" : "heave", gt: scr ? tt : u - 1.4, carry: "C", head: { who: "lukas", at: [600, 1150] },
        horse: { steam: 0.4 },
        poseF: { lean: 12, expr: { open: 1.1, brow: 0.6, look: 0.5 }, head: { yaw: tr([[64.0, 0], [64.6, 0], [64.9, -10]], tt) } },
        poseL: { head: { yaw: -10, nod: 0 }, expr: { open: 1.1, brow: 0.5, look: tr([[63.9, -0.8], [64.5, -0.8], [64.6, 0.3]], tt), lookY: tr([[63.9, -0.9], [64.5, -0.9], [64.6, 0.8]], tt) }, hands: { R: fistFx(E01((tt - 64.95) / 0.5)) } },
        ro: { father: fOpt(tt), lukas: lOpt(tt) } });
      const fist = m.rd.AL.gripR ?? [640, 1330], ku = fistK(m.rd), pr = E01((tt - 64.95) / 0.5);
      const r = E.ford(E.CAM.farBank, tt, { view: "farBank", threat: th, ph: 0, drops: Math.max(0.01, u), leash: { slack: 1, pulse: 0.55 + 0.3 * Math.sin(TAU * 1.2 * tt), from: [fist[0], fist[1]] } });
      LK.mood(th);
      const kg = kfun({ view: "34", head: "head-lure", arm: "hang", hand: "hand-rest", k: 0.32, x: 300, y: 1340, moonDir: [-0.5, -0.87] });
      K.face(m.rd.AL.head[0], m.rd.AL.head[1], 70); K.face(m.rd.A.head[0], m.rd.A.head[1], 70);
      return r.layers.back + kg.back + m.horse(kg) + m.rd.svg + m.front + kg.arm + fg(fist[0], fist[1], ku, 0.85) + E.frost(fist[0], fist[1] - 10, 90, pr, 36) + r.layers.front + K.fogOver(1280, 1420, 36, 0.6, { speed: 60 });
    });
  }, { capY: 420 });

  // ================================================================ 37 (the fist, the pull)
  add("37", () => K.WD("L19", "i") - 0.25, (u, x) => {
    const tt = x.tt, th = 0.9;
    return K.push(lerp(1.0, 1.03, E01(u / x.d)), 600, 1250, () => {
      const rg = rigDK(tt, th, { speed: 5 }), M = Mc();
      const pull = bump(tt, 65.87, 65.97, 66.07, 66.17) * 2 + (tt >= 66.22 && tt < 66.62 ? 1 + Math.sin(TAU * 12 * tt) : 0) * 0.5, slip = tt >= 66.62 && tt < 66.92 ? 3 * 4 * sm((tt - 66.62) / 0.3) * (1 - sm((tt - 66.62) / 0.3)) : 0, taut = tt >= 66.62;
      const SC = 0.55, KK = 1500 * SC, dx = -(pull + (tt >= 66.62 ? 4 * sm((tt - 66.62) / 0.13) : 0)) * 66 * SC, ku = KK / 22.7;   // FIX 1: fist at 55 % of the old scale, centre y 1250
      const lu = EP.lukas({ light: "dark", cold: coldAt(tt), hoodFrost: 1, t: tt }), fr = 0.5;
      const pose0 = (px) => ({ ...EP.stand(0), only: "arms", hands: { R: { at: [-6, 124, 14], pose: "grip", fx: { fist: 1, glow: 1, frost: fr } }, L: { px, pose: "grip" } }, expr: {} });
      const a0 = { x: 0, y: 0, k: KK, yaw: 20, owner: "lukas37" }, g = K.quiet(() => EP.joints(lu, pose0([0, 0]), a0).Jp.gripR), fist = [560 + dx, 1250];
      const pose = pose0([fist[0] + 40 * SC + slip * 66 * SC, Math.max(fist[1] - 70 * SC, fist[1] - 70 * SC + slip * 40 * SC)]), at = { ...a0, x: fist[0] - g[0], y: fist[1] - g[1] };
      const fig = EP.drawFigure(lu, pose, at), J = K.quiet(() => EP.joints(lu, pose, at).Jp);
      const slack = taut ? clamp(1 - (tt - 66.62) / (4 / 30)) : 1;
      const leash = E.leash({ x: fist[0] + 140 * SC, y: fist[1] + 40 * SC }, { x: -60, y: 1750 }, { t: tt, slack: taut ? slack : 0.5 + 0.5 * Math.sin(TAU * 1.5 * tt), pulse: 0.8 });
      const fp37 = E01((tt - 65.45) / 1.2), ff = [[-0.1, 0.22], [0.0, 0.3], [0.12, 0.2]].map(([a, b], i) => E.frost(fist[0] + a * KK * 0.62, fist[1] + b * KK * 0.62, 110, fp37, 37 + i, { arms: 3, a0: 1.6 - i * 0.5, span: 1.4 })).join("");
      return rg.svg + cloakFold(-100, 1420, 1180, 2000, 37) + fig + fistDress(fist, J.wristR ?? [fist[0], fist[1] + 120], 14.5 * ku, 37, pulse(tt, 1, 0.55)) + fg(fist[0], fist[1], ku, pulse(tt, 1, 0.55)) + ff + leash;
    });
  }, { capY: 420 });

  // ================================================================ 38 (the king rises along the thread, "I love you")
  add("38", () => K.LN("L20").at - 0.5, (u, x) => {
    const tt = x.tt, th = 0.75;
    return K.push(lerp(1.0, 1.05, E01(u / x.d)), 520, 1000, () => {
      const rg = rigDK(tt, th);
      const shake = tt >= 68.53 && tt < 69.0 ? 15 * Math.sin(TAU * 2 * (tt - 68.53) / 0.47) : 0, turn = 70 * E01((tt - 69.0) / 0.4);
      const m = mount({ tt, hk: 2.2, view: "side", yaw: 90, ryaw: 90, gait: "gallop", gt: tt, carry: "C", head: { who: "lukas", at: [700, 1080] },
        poseF: { lean: 18, expr: { open: 1, brow: 0.5 } },
        poseL: { head: { yaw: -10 + shake + (-turn) }, expr: { open: 1, brow: 0.6, look: tt < 68.53 ? -0.8 : 0 }, hands: { R: fistFx(1) } }, ro: { father: fOpt(tt), lukas: lOpt(tt) } });
      const e1 = E01((tt - 67.77) / 0.6), e2 = E01((tt - 68.37) / 0.96), e3 = E01((tt - 68.37) / 0.2);
      const face = tt < 67.77 ? [180, 1750] : [lerp(180, 330, e1) + 50 * e2, lerp(tt < 67.77 + 0.25 ? lerp(1750, 1500, E01((tt - 67.77) / 0.25)) : 1500, 900, e1) + 20 * e2];
      const kk = lerp(0.55, 0.80, e1), hr = tt < 68.37 ? lerp(35, 0, e1) : lerp(0, 20, e3) + 10 * e2 * 0.9;
      const kg = tt >= 67.77 ? kfun(aim({ view: "34", head: "head-lure", arm: "hang", hand: "hand-rest", k: kk, headRot: hr }, face, null, false)) : null;
      const fist = m.rd.AL.gripR ?? [690, 1250], ku = fistK(m.rd);
      // E.leash fist -> (40,1900); from 67.77 the end rides his hem, reeled in by 68.57
      const hem = kg ? kg.m.hem ?? [face[0], face[1] + 400] : [40, 1900], reel = E01((tt - 68.37) / 0.2), endp = tt < 67.77 ? [40, 1900] : [lerp(40, hem[0], E01((tt - 67.77) / 0.2)), lerp(1900, hem[1], E01((tt - 67.77) / 0.2))];
      const leash = E.leash({ x: fist[0], y: fist[1] }, { x: endp[0], y: endp[1] }, { t: tt, slack: lerp(1, 0.35, reel), pulse: 0.6 });
      const kn = tt >= 67.37 && tt < 67.77 ? E01((tt - 67.37) / 0.4) : 0, kp = [lerp(fist[0], 220, kn), lerp(fist[1], 1560, kn)];
      const knot = kn > 0 ? E.tongue(kp[0] - 45, kp[1], 90, 40, 38, [Mc().fogL, Mc().fog], { a: 0.9 }) : "";
      const rf = kg && tt < 68.8 ? riseFog(lerp(face[1] + 150, face[1] + 150, 1) + 560 * E01((tt - 68.37) / 0.4), -200, 760, th, 38) : "";
      K.face(m.rd.AL.head[0], m.rd.AL.head[1], 60);
      return rg.svg + (kg ? kg.back : "") + rf + m.horse(kg) + m.rd.svg + m.front + (kg ? kg.arm : "") + fg(fist[0], fist[1], ku, 0.85) + leash + knot + K.fogOver(1500, 1800, 38, 0.5);
    });
  }, { capY: 420 });

  // ================================================================ 39 (the smile slides off)
  add("39", () => K.WD("L20", "and") - 0.1, (u, x) => {
    const tt = x.tt, th = lerp(0.75, 0.9, E01((tt - 69.93) / 0.2));
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 540, 1000, () => {
      const rg = rigDK(tt, th), cold = tt >= 70.03, tick = tt >= 70.20 ? 3 * (tt < 70.30 ? E01((tt - 70.20) / 0.1) : 1 - E01((tt - 70.30) / 0.3)) : 0;
      const kg = kfun(aim({ view: "34", head: cold ? "head-cold" : "head-lure", arm: "hang", hand: "hand-rest", k: 2.0, headRot: 20 + tick, neckLen: 0.45, neckBend: 0.22, neckUnder: true, tint: lerp(0.25, 0.55, E01((tt - 70.0) / 0.5)) }, [540, 1000], null, false));
      const tp = (tt - (70.03 - 2 / 30)) / (4 / 30), tg = tp >= 0 && tp <= 1 ? E.tongue(lerp(240, 400, tp), 1000, 620, 260, 39, [Mc().fogL, Mc().fog], { a: 0.85 * Math.min(1, 3 * Math.sin(Math.PI * tp)) }) : "";
      K.face(540, 1000, 190);
      return rg.svg + kg.back + tg + hoodEdge(1010, 1650, 230, 39) + kg.arm + K.fogOver(1650, 1920, 39, 0.6);
    });
  }, { capY: 420 });

  // ================================================================ 40 (THE TURN: the hand closes round the arm)
  add("40", () => K.WD("L20", "i'll") - 0.05, (u, x) => {
    const tt = x.tt, th = 0.95;
    return K.push(lerp(1.0, 1.20, E01(u / x.d)), 600, 1250, () => {
      const SC = 0.55, rg = rigDK(tt, th, { speed: 5 }), KK = 1300 * SC, ku = KK / 22.7, M = Mc();   // FIX 1: fist at 55 % of the old scale, fist centre y 1250
      const jerk = (tt >= 71.0 && tt < 71.1 ? 8 * Math.sin(Math.PI * (tt - 71.0) / 0.1) : 0) * SC, tug = (tt > 71.09 ? 3 * Math.sin(TAU * 6 * (tt - 71.09)) * Math.exp(-(tt - 71.09) * 4) : 0) * SC;
      const lu = EP.lukas({ light: "dark", cold: coldAt(tt), hoodFrost: 1, t: tt }), F0 = [420, 1250], d0 = [F0[0] - 420, F0[1] - 930];   // the old picture moved by d0, then scaled 0.55 about the fist
      const sc = (x0, y0) => [F0[0] + (x0 - 420) * SC, F0[1] + (y0 - 930) * SC];
      const pose = { ...EP.stand(0), only: "arms", hands: { R: { px: [F0[0] - jerk, F0[1]], pose: "grip", elbow: 1, fx: { fist: 1, glow: 1, frost: 0 } }, L: { hide: true } }, expr: {} };   // FIX 8: no lib star-snowflake on the fist (the 4 fern bunches from the lobe tips are the frost)
      const at = placeFig(lu, pose, { x: F0[0] + 740 * SC, y: F0[1] + 970 * SC, k: KK, yaw: 20, owner: "lukas40" }, "gripR", [F0[0] - jerk, F0[1]]);
      const fig = EP.drawFigure(lu, pose, at), J = K.quiet(() => EP.joints(lu, pose, at).Jp);
      const slide = lerp(-120, 60 * SC, E01((tt - 70.80) / 0.25)), hu = E01((tt - 70.96) / 0.13);
      const wr = J.wristR ?? [F0[0], F0[1] - 70], el = J.elbowR ?? [F0[0], F0[1] - 700], ed = [el[0] - wr[0], el[1] - wr[1]], en = Math.hypot(ed[0], ed[1]) || 1, t0 = [wr[0] + ed[0] / en * 60, wr[1] + ed[1] / en * 60], tipT = [t0[0] + slide + tug, t0[1] + slide * 0.2], o0 = sc(-700, 2300);
      const kg = kfun(aimOrigin({ view: "34", head: "head-cold", arm: "reach", hand: "hand-reach", handTo: "grip", handU: hu, k: 2.6 * SC, x: o0[0], y: o0[1], headRot: 20, moonDir: [-0.5, -0.87] }, tipT));
      const tips = [[-34, -50], [-12, -22], [14, 8], [36, 34]].map(([a, b]) => [tipT[0] + 30 * SC + a * 0.6 * SC, tipT[1] + b * SC]);
      const fp = E01((tt - 70.90) / 1.0), frost = tips.map((p, i) => E.frost(p[0], p[1], 300 * 0.8, fp, 40 + i, { arms: 4 })).join("");   // 4 fern bunches from the lobe tips over the knit
      return rg.svg + cloakFold(-100, 1450, 1180, 2000, 40) + fig + fistDress([F0[0] - jerk, F0[1]], J.wristR ?? [F0[0] + 80, F0[1] + 60], 14.5 * ku, 40, 1) + armOnly(kg.arm, kg.m.shoulder, kg.m.tip, 40)+ E.tongue(-260, kg.m.shoulder[1] + 10, 520, 260, 40, [Mc().fogL, Mc().fog], { a: 0.95 }) + (hu > 0.5 ? frost : "") + fg(F0[0] - jerk, F0[1], ku, 0.85);
    });
  }, { capY: 420 });

  // ================================================================ 41 (Father! He's got me!)
  add("41", () => K.LN("L21").at - 0.1, (u, x) => {
    const tt = x.tt, th = 0.9;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 480, 1100, () => {
      const rg = rigDK(tt, th);
      const tug = [72.45, 73.15].reduce((a, t0) => Math.max(a, bump(tt, t0, t0 + 0.15, t0 + 0.15, t0 + 0.40)), 0), tw = 12 * Math.sin(TAU * 1.3 * (tt - 72.0)) * E01((tt - 72.0) / 0.3);
      const rec = HAVE3.recoil ? EP.recoilMotion(Math.max(0, tt - 72.04), { carry: "C", hold: 0, deg: 12, open: [0.15, 1.3] }) : { lukas: {} };
      const rpx = [240 - 20 * tug, 1200];
      const kg0 = kfun(aim({ view: "34", head: "head-cold", arm: "reach", hand: "hand-grip", k: 0.9, headRot: 20 }, [180, 880], rpx));
      const rd = ridersDp({ x: 560, y: 1500, k: 330, yaw: 60, rot: 0 }, "C", { lean: 10, expr: { open: 1.0, brow: 0.8, look: tt < 73.8 ? -0.2 : 0.4, lookY: tt < 73.8 ? 0 : 0.8 }, head: { yaw: tt < 73.8 ? -20 : 10 } },
        { ...rec.lukas, twist: tw, head: { yaw: -10, nod: 0, ...(rec.lukas.head ?? {}) }, expr: { ...(rec.lukas.expr ?? {}), open: 1.2, brow: 1, scream: tr([[72.04, 0], [72.15, 1], [72.65, 1], [72.75, 0]], tt), talk: tt >= 73.13 && tt < 73.77 ? K.talk("L21", tt) : 0, look: -0.4, lookY: 0 },
          hands: { L: { on: "fChest", pose: "grip" }, R: { px: rpx, pose: "grip", ...fistFx(1) } } },
        { fit: { who: "father", at: [700, 930], k: 330, yaw: 60 }, kL: 300, father: fOpt(tt), lukas: lOpt(tt) }, [560, 1150]);
      K.face(rd.A.head[0], rd.A.head[1], 130); K.face(rd.AL.head[0], rd.AL.head[1], 120);
      return rg.svg + kg0.back + rd.svg + kg0.arm + K.fogOver(1350, 1600, 41, 0.6);
    });
  }, { capY: 420 });

  // ================================================================ 42 (the father's own view)
  // FIX 2 (FIX-P3-2): FINAL screen targets mapped back through the POV wrapper (roll -25, z 1.25, shift) so Lukas lands at head (520,1200) 340 px/head;
  // the father's R forearm is drawn alone at 1.3 x the boy's scale (nearer the lens), shoulder below the bottom-right edge, hand reaching to the jaw 75.20-75.55.
  add("42", () => K.LN("L22").at - 0.15, (u, x) => {
    const tt = x.tt, th = 0.85, pz = lerp(1.0, 1.05, E01(u / x.d)), WS = 1.25, WT = [-130, -190], WA = 25 * Math.PI / 180;
    const toC = (fx, fy) => { const dx = fx - 540, dy = fy - 960, qx = dx * Math.cos(WA) - dy * Math.sin(WA), qy = dx * Math.sin(WA) + dy * Math.cos(WA); return [540 - WT[0] + qx / WS, 960 - WT[1] + (qy + 80) / WS]; };
    LK.mood(th);
    const hc = toC(520, 1200), kL = 340 / WS;
    const inner = K.push(pz, hc[0], hc[1], () => {
      const rg = rigDK(tt, th), M = Mc();
      const h = EH.horse({ x: toC(560, 2150)[0], y: toC(560, 2150)[1], k: 3.2, view: "3qb", gait: "gallop", light: "dark", lantern: "out", wet: 0.6, steam: 0.4, ph0: 0.5 }, tt);
      const jerk = (tt >= 74.50 && tt < 74.70 ? 20 * Math.sin(Math.PI * (tt - 74.50) / 0.2) : 0) + (tt >= 74.95 && tt < 75.15 ? 20 * Math.sin(Math.PI * (tt - 74.95) / 0.2) : 0), tw = 12 * Math.sin(TAU * 1.6 * tt);
      const fist = toC(120 + jerk, 1250);
      const poseL = { twist: tw, head: { yaw: 0, nod: -30 }, expr: { open: 1.2, brow: 1, scream: 1, look: 0, lookY: -0.5 }, hands: { R: { px: fist, pose: "grip", elbow: 1, ...fistFx(1) }, L: { at: [6, 4, 14], pose: "open" } } };
      const rd = K.riders({ x: 560, y: 1500, k: kL * 27 / 22.7, yaw: 20, rot: 0 }, "B", { lean: 10 }, poseL, { fit: { who: "lukas", at: hc, k: kL }, at: { drot: 84 }, only: "lukas", father: fOpt(tt), lukas: lOpt(tt) });
      const rr = E01((tt - 75.20) / 0.35), ra = rd.atL.rot * Math.PI / 180, jaw = [rd.AL.head[0] - Math.sin(ra) * 0.45 * kL, rd.AL.head[1] + Math.cos(ra) * 0.45 * kL];   // chin side of the head: down in the head's own frame
      // the father's arm alone: shoulder below-right of the frame, pulled to the reach distance of the hand
      const kF = kL * 27 / 22.7 * 1.3, fa = EP.father({ light: "dark", hat: false, t: tt, wind: 1 });
      const hs0 = toC(1000, 2150), hand = [lerp(hs0[0], jaw[0], rr), lerp(hs0[1], jaw[1], rr)];
      const base = { ...EP.stand(tt), only: "arms", hands: { R: { px: hand, pose: "palm", ang: 30, touch: "lukas", elbow: -1 }, L: { hide: true } }, expr: {} };
      const sh0 = K.quiet(() => EP.joints(fa, base, { x: 0, y: 0, k: kF, yaw: 90, rot: 0, owner: "father42" }).Jp.shoulderR), shT = toC(1000, 2200);
      const atF = { x: shT[0] - sh0[0], y: shT[1] - sh0[1], k: kF, yaw: 90, rot: 0, owner: "father42" };
      const fa2 = tt >= 75.10 ? EP.drawFigure(fa, base, atF) : "";
      const fog = E.fogBand(dkL(th), 1200, 600, 42, { count: 5, a: 0.8, off: tt * 40 }); LK.mood(th);
      K.face(rd.AL.head[0], rd.AL.head[1], 150);
      return rg.svg + fog + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front + rd.lsvg + fa2 + fg(fist[0], fist[1], fistK(rd), 0.85);
    });
    return `<g transform="translate(540 960) rotate(-25) translate(0 -80) scale(1.25) translate(-540 -960)"><g transform="translate(-130 -190)">${inner}</g></g>`;
  }, { capY: 420 });

  // ================================================================ 43 (frost on his fingers; the crush)
  add("43", () => K.WD("L22", "go") - 0.1, (u, x) => {
    const tt = x.tt, th = 0.95;
    return K.cam(1.0, 540, 1000, 280, 0, () => {
      const rg = rigDK(tt, th), mc = HAVE3.crush ? EP.crushMotion(Math.max(0, tt - 76.55)) : null, ph = E01((tt - 76.55) / 0.4);
      const drag = 40 * ph, brow = tt >= 76.05 ? 1 : 0, open = tt >= 76.05 ? lerp(1, 1.2, E01((tt - 76.05) / (4 / 30))) : 1;
      const fHands = { R: { on: "jaw", pose: "palm", ang: 30, touch: "lukas" } };
      const rpx = [60 + drag, 1300];
      const rd = K.riders({ x: 600, y: 1500, k: 380, yaw: 30, rot: 0 }, "B", { ...(mc?.father ?? { lean: 26 }), hands: fHands, expr: { open, brow: 1 * brow, look: 0.3, lookY: 0.9 }, head: { nod: 30, ...(mc?.father?.head ?? {}) } },
        { ...(mc?.lukas ?? {}), hands: { R: { px: rpx, pose: "grip", ...fistFx(1) } }, expr: { ...(mc?.lukas?.expr ?? {}), open: 0.7, cold: 1 } },
        { fit: { who: "father", at: [700, 900], k: 380, yaw: 30 }, at: mc?.at, father: fOpt(tt), lukas: lOpt(tt, { crush: mc?.crush ?? 0 }) });
      const kg = kfun(aimOrigin({ view: "34", head: "head-cold", arm: "reach", hand: "hand-grip", k: 1.4, x: -600 + drag, y: 2100, headRot: 20 }, rpx));
      const cheek = [rd.AL.head[0] - 0.55 * rd.atL.k * 0.5, rd.AL.head[1] + 0.2 * rd.atL.k], fp = E01((tt - 75.95) / 0.6);
      const fr = tt >= 75.95 && ph < 1 ? [0, 1, 2, 3].map((i) => E.frost(cheek[0] + (i - 1.5) * 30, cheek[1] + (i % 2) * 14, 40, fp, 43 + i, { arms: 5 })).join("") : "";
      K.face(rd.A.head[0], rd.A.head[1], 150); K.face(rd.AL.head[0], rd.AL.head[1], 130);
      return rg.svg + kg.back + rd.svg + kg.arm + fr + K.fogOver(1200, 1500, 43, 0.6);
    });
  }, { capY: 420 });

  // ================================================================ 44 (the horse bursts past the lens, the king at the flank)
  add("44", () => K.LN("L23").at, (u, x) => {
    const tt = x.tt, th = 0.8;
    LK.mood(th);
    const r = E.forest(E.CAM.lowfront, tt, { view: "lowfront", light: "DK", threat: th, ph: 0, lantern: 0 }); LK.mood(th);
    const hk = Math.min(5.5, 0.9 * 12 / Math.max(1.44, 12 - 8.8 * u)), e = E01(u / x.d), G = [lerp(560, 640, e), lerp(1180, 2300, e * e)];
    const m = mount({ tt, hk, view: "front", yaw: 0, ryaw: 5, gait: "gallop", gt: tt, carry: "B", g: G, poseF: { lean: 35, expr: { open: 1, brow: 0.5 } }, poseL: { faceVisible: false, head: { yaw: 150 }, expr: { open: 0.3 } }, ro: { father: fOpt(tt), lukas: lOpt(tt) } });
    const hw = 60 * hk, kg = kfun({ view: "front", head: "head-front", arm: "hang", hand: "hand-rest", k: 0.28 * hk * (1 + 0.02 * Math.sin(TAU * 0.9 * tt)), headRot: 5 * Math.sin(TAU * 1.3 * tt + 0.6), x: G[0] - 0.75 * hw, y: G[1] - 88 * hk, moonDir: [-0.5, -0.87] });
    K.face(m.rd.A.head[0], m.rd.A.head[1], 20 * hk);
    return r.layers.back + kg.back + m.horse(kg) + m.rd.svg + m.front + kg.arm + r.layers.front + K.fogOver(lerp(1500, 1900, e), lerp(1700, 2100, e), 44, 0.6, { speed: 120 });
  }, { capY: 420 });

  // ================================================================ 45 (puddle, frost trail)
  const S45 = {};
  add("45", () => K.WD("L23", "never") - 0.2, (u, x) => {
    const tt = x.tt, th = 0.8;
    LK.mood(th);
    const r = E.forest(E.CAM.hooves, tt, { view: "hooves", light: "DK", threat: th, ph: 0, speed: 0 }); LK.mood(th);
    const h = EH.horse({ x: 640, y: 1500, k: 6.5, view: "side", gait: "gallop", light: "dark", lantern: "out", wet: 0.6, steam: 0.4, ph0: 0.5, saddle: 0 }, tt), Mm = Mc(), Lp = dkL(th); LK.mood(th);
    const v = 1800, px = (x0, t0) => x0 - v * (tt - t0), fore = h.feet.find((f) => f.name === "FR")?.at ?? [860, 1500], hind = h.feet.find((f) => f.name === "HR")?.at ?? [380, 1500];
    // the puddle scrolls in and is under the fore hoof at 78.95
    const pud = E.puddle(px(fore[0], 78.95) + 0, 1560, 190, 30, 45, { warm: 0 });
    const stones = [[560, 78.95 - 0.1, 1610, 22], [940, 79.10, 1640, 26], [1250, 79.30, 1600, 20]].map(([x0, t0, y, rr], i) => [px(x0, t0 + (x0 - 560) / v * 0 ), y, rr, i]);
    const st = [[1500, 1600, 22], [1850, 1650, 28], [2200, 1590, 20]].map(([x0, y, rr], i) => { const sx = x0 - v * (tt - 78.70); return E.stone(sx, y, rr, Mc().fogS, 450 + i) + E.frost(sx, y - 6, 40 + 15 * i, clamp((1000 - sx) / (v * 0.6)), 45 + i, { arms: 6 }); }).join("");   // Sol P3 12: frost forms on the stones over 0.6 s
    const rimF = (tt > 79.0) ? E.frost(px(fore[0], 78.95) + 160, 1560, 70, clamp((300 - px(fore[0], 78.95) - 160) / (v * 0.3)) , 455, { arms: 6 }) : "";
    const trainX = 300, train = [0, 1, 2, 3].map((i) => E.tongue(trainX - (600 + 100 * i), 1450 + i * 60, 600 + 100 * i, 120, 460 + i, [Mm.fogL, Mm.fog], { a: 0.85, curl: 0.8 })).join("");
    const hz = `<clipPath id="erl45c"><rect x="-50" y="1190" width="1200" height="800"/></clipPath><g clip-path="url(#erl45c)">${h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front}</g>`;
    const fogTop = E.fogBand(Lp, 1190, 110, 466, { count: 4, a: 0.95, off: tt * 80 }); LK.mood(th);
    // Sol P3 12: a splash AT every hoof strike (planted false -> true in the horse's own feet log), carried on with the ground scroll
    if (!S45.strikes) { S45.strikes = []; const prev = {}; for (let q = 78.20; q < 79.80; q += 1 / 60) { const hh = K.quiet(() => EH.horse({ x: 640, y: 1500, k: 6.5, view: "side", gait: "gallop", light: "dark", lantern: "out", wet: 0.6, steam: 0.4, ph0: 0.5, saddle: 0 }, q)); for (const ft of hh.feet) { if (ft.planted && prev[ft.name] === false) S45.strikes.push({ t: q, x: ft.at[0], y: ft.at[1], n: S45.strikes.length }); prev[ft.name] = ft.planted; } } }
    const dr = S45.strikes.filter((q) => tt >= q.t && tt - q.t < 0.6).map((q) => E.droplets(q.x - v * (tt - q.t), q.y, (tt - q.t) * 1.2)).join("");
    return r.layers.back + pud + st + hz + fogTop + train + rimF + dr + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 46 (montage 1/3: branches)
  add("46", () => K.LN("L23").end + 0.3, (u, x) => {
    const tt = x.tt, th = 0.8;
    const rg = rigDK(tt, th), Lp = dkL(th); LK.mood(th);
    const cut = clamp((tt - 80.19) / 0.5), snap = tt >= 80.19 ? 12 * bump(tt, 80.19, 80.26, 80.26, 80.36) : 0;
    const rd = K.riders({ x: 600, y: 1500, k: 480, yaw: 70, rot: 0 }, "B", { lean: 35, head: { nod: 10 + snap }, expr: { open: 0.6, brow: -0.2, cut: clamp(cut * 1.5), look: 0 } }, { faceVisible: false, head: { yaw: 150 } },
      { fit: { who: "father", at: [640, 1050], k: 480, yaw: 70 }, father: fOpt(tt, { hat: true }), lukas: lOpt(tt) });   // Sol P3 13: the hat stays on the head all shot (the fake lift-off blob is gone)
    const kg = kfun(aim({ view: "side", head: "head-profile", arm: null, k: 1.2, moonDir: [-0.5, -0.87] }, [220, 860], null, false));
    const ts = [79.80, 80.00, 80.09, 80.30, 80.50, 80.65], br = ts.map((t0, i) => { const sx = 1500 + 200 * hash(i) - 174 * 30 * (tt - t0) + 0; if (sx < -700 || sx > 2100) return ""; return `<g transform="translate(${sx.toFixed(1)} ${(-60 + 330 * hash(i * 3 + 1)).toFixed(0)}) rotate(${(-95 + 25 * hash(i + 4)).toFixed(0)})">${E.alder(Lp, 0, 0, 1000, 46, 600 + i, { lvl: 2, shade: Mc().bark })}</g>`; }).join("");
    K.face(640, 1050, 190);
    return rg.svg + kg.back + rd.svg + br + K.fogOver(1250, 1500, 46, 0.6, { speed: 160 });
  }, { capY: 420 });

  // ================================================================ 47 (montage 2/3: the eye)
  add("47", () => K.LN("L23").end + 1.35, (u, x) => {
    const tt = x.tt, th = 0.8;
    return K.push(lerp(1.0, 1.03, E01(u / x.d)), 560, 1010, () => {
      const rg = rigDK(tt, th), ew = tr([[80.79, 0.6], [81.10, 0.6], [81.30, 0.9]], tt);
      const hst = (px, py) => ({ x: px, y: py, k: 10.5, view: "side", gait: "gallop", light: "dark", lantern: "out", wet: 0.6, steam: 0.4, ph0: 0.5, headYaw: 10, ears: 60, ph: 0.125 * (1 - Math.cos(TAU * tt / 0.4)), ...(HAVE3.horseEye ? { eyeWhite: ew, foam: 0.8 } : {}) });
      const h0 = K.quiet(() => EH.horse(hst(0, 0), tt)), eye0 = [lerp(h0.poll.x, h0.nose.x, 0.3), lerp(h0.poll.y, h0.nose.y, 0.3) + 6], h = EH.horse(hst(560 - eye0[0], 1010 - eye0[1]), tt);
      const eye = [560, 1010];
      let fb = ""; if (!HAVE3.horseEye) { const M = Mc(); fb = `<path d="M${eye[0] - 34},${eye[1] + 4} Q${eye[0]},${eye[1] - 36 * ew} ${eye[0] + 34},${eye[1] + 4} Q${eye[0]},${eye[1] + 12} ${eye[0] - 34},${eye[1] + 4} Z" fill="#e8f2ff" opacity="${(0.9 * ew).toFixed(2)}"/>`; for (let i = 0; i < 6; i++) { const a = (((tt * 2.5 + i / 6) % 1)); fb += `<circle cx="${(h.bit.R.x + 20 - a * 60).toFixed(0)}" cy="${(h.bit.R.y + 10 + a * 40).toFixed(0)}" r="${(10 - a * 6).toFixed(1)}" fill="#f4fbff" opacity="${(0.8 * (1 - a)).toFixed(2)}"/>`; } }
      const kg = kfun(aim({ view: "side", head: "head-profile", arm: null, k: 0.7, moonDir: [-0.5, -0.87] }, [180, 880], null, false));
      return rg.svg + kg.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + h.layers.front + fb + K.fogOver(1100, 1350, 47, 0.6, { speed: 160 });
    });
  }, { capY: 420 });

  // ================================================================ 48 (montage 3/3: fog hands)
  add("48", () => K.LN("L23").end + 2.40, (u, x) => {
    const tt = x.tt, th = 0.85;
    return K.push(lerp(1.0, 1.10, E01(u / x.d)), 560, 1500, () => {
      LK.mood(th);
      const r = E.forest(E.CAM.legs, tt, { view: "legs", light: "DK", threat: th, ph: 0, speed: 8.8 }); LK.mood(th);
      // Sol P3 15 (BLOCKING): both riders aboard (carry B) in the profile gallop; 16: the drag = gait rate x0.7 under the fog, x1.3 as the bands fall (gait time integrated, no phase jump)
      const rate = (q) => 0.7 + 0.6 * E01((q - 82.14) / 0.15); let gt = 0; for (let q = tt - u; q < tt - 1e-9;) { const dq = Math.min(1 / 120, tt - q); gt += rate(q + dq / 2) * dq; q += dq; }
      const m = mount({ tt, hk: 3.4, view: "side", yaw: 90, ryaw: 90, gait: "gallop", gt, carry: "B", g: [560, 1700], poseF: { lean: 30, expr: { open: 0.8, brow: 0.3 } }, poseL: { faceVisible: false, head: { yaw: 150 } }, ro: { father: fOpt(tt), lukas: lOpt(tt) } }), h = m.h, Lp = dkL(th); LK.mood(th);
      const ft = (nm) => { const f = h.feet.find((q) => q.name === nm); return f ? { x: f.at[0], y: f.at[1] - 50 } : { x: 400, y: 1600 }; };
      const hands = u < 1.0 ? E.fogHands([ft("HR"), ft("HL"), ft("FL")], E01((tt - 82.14) / 0.15), 48, { fog: [Mc().fogL, Mc().fog] }) : "";
      const thr = u < 0.3 ? E.tongue(300, 1640, 260 * (1 - u / 0.3), 60, 49, [Mc().fogL, Mc().fog], { a: 0.8 }) : "";
      return r.layers.back + m.horse(null) + m.rd.svg + m.front + hands + thr + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 49 (stay awake; the cover hand)
  add("49", () => K.LN("L24").at - 0.25, (u, x) => {
    const tt = x.tt, th = 0.85;
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 560, 1100, () => {
      const rg = rigDK(tt, th), bob = bobPx(tt, 3), bobL = 15 * Math.sin(TAU * 2.1 * tt + 1.7) + 4 * Math.sin(TAU * 0.8 * tt + 0.4), br2 = (f, ph) => Math.sin(TAU * f * tt + ph);   // Sol P3 17: father and Lukas each bob / breathe on their own phase
      const rd = ridersDp({ x: 600, y: 1500, k: 520, yaw: 30, rot: 0 }, "B", { lean: 20 + 1.5 * br2(0.9, 0), head: { nod: 30 + 3 * br2(1.1, 0.5) }, hands: { R: { on: "jaw", pose: "palm", ang: 30 } }, expr: { open: 1, brow: 1.5, talk: 0.9 * K.talk("L24", tt) + 0.1, look: 0.2, lookY: 0.9 } },
        { head: { nod: -35 + 3 * br2(1.3, 2.2), tilt: LIE_TILT + 4 * br2(0.7, 1.1) }, expr: { open: lerp(0.2, 0.7, E01((tt - 84.49) / 0.2)), lash: 5, look: -0.1, lookY: -0.6 }, hands: { R: fistFx(1) } },
        { fit: { who: "father", at: [640, 900 + bob], k: 520, yaw: 30 }, kL: 470, father: fOpt(tt, { hat: false }), lukas: lOpt(tt) }, [500, 1300 + bobL]);
      const lh = rd.AL.head, p = E01((tt - 84.39) / 0.98), tipT = [lerp(-80, lh[0] - 150, p), lerp(lh[1] - 140, lh[1] - 60, p)];   // Sol P3 17: the hand comes in from the left edge to the boy's eyes
      const kg = kfun(aim({ view: "34", head: "head-lure", arm: null, k: 1.8, headRot: 20 }, [-260, 420], null, false)), ar = armReach({ arm: "reach", hand: "cover", k: 1.8 }, tipT, 10);
      const patch = E.rings(lh[0] - 20, lh[1] + 30, 260, "#cfe6ff", 0.42, { sq: 1.1, seed: 49 });
      K.face(rd.A.head[0], rd.A.head[1], 170); K.face(lh[0], lh[1], 150);
      return rg.svg + kg.back + rd.svg + patch + ar.svg + K.fogOver(820, 1000, 49, 0.6, { clip: [-200, 330] });
    });
  }, { capY: 420 });

  // ================================================================ 50 (the hand stops, smiles, slides to the fist)
  add("50", () => K.LN("L25").at - 0.3, (u, x) => {
    const tt = x.tt, th = 0.9, bob = bobPx(tt, 3);
    return K.push(lerp(1.0, 1.03, E01(u / x.d)), 600, 1200, () => {
      const rg = rigDK(tt, th);
      const rd = K.riders({ x: 600, y: 1500, k: 520, yaw: 30, rot: 0 }, "B", { lean: 20, head: { nod: 30 } }, { head: { nod: -35, tilt: LIE_TILT }, expr: { open: 1.3, lookY: -0.7, look: 0, lash: 5 }, hands: { R: fistFx(1) } },
        { fit: { who: "lukas", at: [600, 1000 + bob], k: 520 }, father: fOpt(tt, { hat: false }), lukas: lOpt(tt, { kL: 520 }) });
      const ku = rd.atL.k / 22.7, lh = rd.AL.head, fist = rd.AL.gripR ?? [640, 1560 + bob], eyeY = lh[1] - 0.05 * rd.atL.k;
      const tip = tr([[85.37, [150, eyeY - 300]], [85.90, [190, eyeY - 16 * ku]], [86.40, [200, eyeY - 4 * ku]], [86.75, [200, eyeY - 4 * ku]], [87.35, [fist[0] - 10, fist[1] - 10]]], tt);
      const tip2 = tt > 86.75 && tt < 87.35 ? [tip[0] - 60 * Math.sin(Math.PI * (tt - 86.75) / 0.6) * 0, tip[1]] : tip;
      const hu = E01((tt - 87.10) / 0.3), sw = tt >= 86.75 ? (tt - 86.75) / (8 / 30) : -1, lure = sw >= 0.5;
      const kg = kfun(aim({ view: "34", head: lure ? "head-lure" : "head-cold", arm: null, k: 1.6, headRot: 20 }, [40, 820], null, false)), ar = armReach({ arm: "reach", hand: "cover", handTo: "rest", handU: hu, k: 1.6 }, tip2, -25);   // Sol P3 18: the arm alone, its tip exactly on the target
      const tg = swapTongue(sw, 840, 560, 220, 50, -200, 500);
      K.face(lh[0], lh[1], 170);
      return rg.svg + kg.back + tg + rd.svg + ar.svg + ar.root + fg(fist[0], fist[1], ku, 0.85) + K.fogOver(1000, 1150, 50, 0.6, { clip: [-200, 330] });
    });
  }, { capY: 420 });

  // ================================================================ 50b (the hand rests on the fist)
  add("50b", () => K.LN("L25").end - 1.28, (u, x) => {
    const tt = x.tt, th = 0.9, bob = bobPx(tt, 3);
    return K.push(lerp(1.0, 1.04, E01(u / x.d)), 590, 1300, () => {
      const rg = rigDK(tt, th);
      const rd = K.riders({ x: 600, y: 1500, k: 600, yaw: 30, rot: 0 }, "B", { lean: 20, head: { nod: 30 } }, { head: { nod: -35, tilt: LIE_TILT }, talk: tt >= 88.85 && tt < 89.48 ? 0.4 + 0.4 * K.talk("L25", tt) : 0, expr: { open: 1.3, lookY: -0.7, look: 0, lash: 5 }, hands: { R: fistFx(1) } },
        { fit: { who: "lukas", at: [560, 960 + bob], k: 600 }, father: fOpt(tt, { hat: false }), lukas: lOpt(tt, { kL: 600 }) });
      const ku = rd.atL.k / 22.7, fist = rd.AL.gripR ?? [620, 1640 + bob];
      const ar = armReach({ arm: "reach", hand: "rest", k: 2.0 }, [fist[0] - 10, fist[1] - 20], -25);   // Sol P3 18: lands ON the fist and rests there to the cut
      K.face(rd.AL.head[0], rd.AL.head[1], 190);
      return rg.svg + rd.svg + ar.svg + ar.root + fg(fist[0], fist[1], ku, 0.9) + K.fogOver(1150, 1400, 51, 0.6, { clip: [-200, 330] });
    });
  }, { capY: 420 });

  // ================================================================ 51 (the farm window, the gate, the mother)
  const fogFront = (tt, x0, n, seed) => Array.from({ length: n }, (_, i) => E.tongue(x0 - 500 + 120 * i + 90 * (tt % 3), 1800 - 40 * i, 420, 90, seed + i, [Mc().fogL, Mc().fog], { a: 0.8 })).join("");
  const motherAt = (tt, hp, k, hand) => {   // the mother standing at ground point hp, k px per head, R hand holding the lamp ring at px `hand`
    const mo = EP.mother({ light: "farm", t: tt }), pose = { ...EP.stand(tt), hands: { R: { px: hand, pose: "hold" }, L: { hide: true } }, expr: {} };
    return { mo, pose, at: { x: hp[0], y: hp[1], k, yaw: 20, owner: "mother" } };
  };
  add("51", () => K.LN("L26").at - 0.1, (u, x) => {
    const tt = x.tt, th = -0.6, push = E01((tt - 90.08) / 1.1);
    return K.push(lerp(1.0, 1.15, E01(u / 1.12)), 300, 1050, () => {
      LK.mood(th);
      const r = E.farm(E.CAM.shoulder, tt, { view: "shoulder", light: "FL", threat: th, ph: 0, push }); LK.mood(th);
      // FIX 19 (local helper, no lib API): the gate swings on its hinges. Both leaves are the shut gate's own leaves (E.gate open 0), clipped to the leaf rectangles and
      // foreshortened about the hinge post (scaleX = cos angle, angle eased 0 -> 82 deg over 0.55 s, a little perspective skew on the free edge); the posts / fence / latch are the open gate with the leaf rectangles cut out.
      const ang = 82 * E01((tt - 90.08) / 0.55), cs = Math.cos(ang * Math.PI / 180), gx = 540, gy0 = 1900, gk = 4.4, lx0 = gx - 134 * gk, lx1 = gx - 4 * gk, rx0 = gx + 4 * gk, rx1 = gx + 134 * gk, ly0 = gy0 - 130 * gk, ly1 = gy0 + 12;
      const rect = (x0, x1) => `M${x0},${ly0} H${x1} V${ly1} H${x0} Z`, cid = `erlg51`;
      const sw = (hx, dir) => `translate(${hx} ${gy0}) skewY(${(dir * (ang / 82) * 6).toFixed(2)}) scale(${cs.toFixed(3)} 1) translate(${-hx} ${-gy0})`;
      const G0 = E.gate(gx, gy0, gk, { open: 0 }), G1 = E.gate(gx, gy0, gk, { open: 1 });
      const fogT = E.tongue(-100, 1760, 1200, 170, 81, E.light("FL", th).fog, { a: 0.9 });
      const frontL = `<clipPath id="${cid}a"><path clip-rule="evenodd" d="M-2000,0 H4000 V4000 H-2000 Z ${rect(lx0, lx1)} ${rect(rx0, rx1)}"/></clipPath><clipPath id="${cid}l"><path d="${rect(lx0, lx1)}"/></clipPath><clipPath id="${cid}r"><path d="${rect(rx0, rx1)}"/></clipPath>` +
        `<g clip-path="url(#${cid}a)">${G1}</g><g transform="${sw(lx0, -1)}"><g clip-path="url(#${cid}l)">${G0}</g></g><g transform="${sw(rx1, 1)}"><g clip-path="url(#${cid}r)">${G0}</g></g>` +
        `<g opacity="${(1 - E01((tt - 90.4) / 0.5)).toFixed(2)}">${fogT}</g>`;
      const stand = tt >= 90.40 ? (tt < 91.20 ? "walk" : "heave") : "gallop";
      const hg = (gy) => ({ x: 700, y: gy, k: 6, view: "3qb", gait: stand, light: "farm", lantern: "out", wet: 0.6, steam: stand === "heave" ? 1 : 0.4, ph0: 0.5 }), htt = stand === "gallop" ? tt : stand === "walk" ? tt - 90.40 : tt - 91.20;
      const hp0 = K.quiet(() => EH.horse(hg(0), htt)).poll, h = EH.horse(hg(1620 - hp0.y), htt);   // ears / neck at y 1500-1920
      const rd = K.riders({ x: 140, y: 2300, k: 400, yaw: 160, rot: 0 }, "C", { lean: 18 - 15 * E01((tt - 90.4) / 0.8) }, { head: { yaw: 150 }, faceVisible: false }, { fit: { who: "father", at: [130, 1250], k: 400, yaw: 160 },   // FIX 4: hat + shoulder <= 30 % of the width at the left edge (was 1100 px/head)
         father: fOpt(tt, { light: "farm", hat: true }), lukas: lOpt(tt, { light: "farm" }) });
      const up = E01((tt - 90.60) / 0.4), ringX = 800, hand = [lerp(740, 700, up), lerp(1560, 1330, up)];
      const mm = motherAt(tt, [710, 1680], 340 * 25.6 / 151.7, hand), mfig = EP.drawFigure(mm.mo, mm.pose, mm.at), lh = EP.lampHeld(mm.mo, mm.pose, mm.at, { k: 4.2 });
      const t2 = tt >= 90.70 ? [0, 1].map((i) => E.tongue(-300 + 560 * E01((tt - 90.70) / 0.77) + i * 140, 1760 + i * 70, 460, 90, 51 + i, [Mc().fogL, Mc().fog], { a: 0.85 })).join("") : "";
      K.face(rd.A.head[0], rd.A.head[1], 120); K.face(mm.at.x, 1680 - 340 * 0.92, 40);
      return r.layers.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + mfig + lh.glow + lh.body + frontL + t2;
    });
  }, { capY: 420 });

  // ================================================================ 52 (down from the saddle, the fog crown)
  // FIX 5 (FIX-P3-2): the cradle carry on foot. Lukas lies back diagonally (rot 32 instead of holdAt's 74 plank), his head centre at father-head + want * (father head heights) on the chest / shoulder,
  // body sagging (head tilted toward the chest); the father's hands stay the lib's solved ones (R under the shoulders, L under the knees). Returns the `at` for Lukas.
  const cradleAt = (fa, fp, atF, lu, lp, o = {}) => {
    const ku = atF.k / 27, rot = o.rot ?? 32, atL0 = { x: atF.x, y: atF.y - 120 * ku, k: 22.7 * ku, yaw: -50, rot, owner: atF.lukasOwner ?? "lukas", carry: "B" };
    const fh = K.quiet(() => EP.joints(fa, fp, atF).Jp.head), lh = K.quiet(() => EP.joints(lu, lp, atL0).Jp.head), hh = 27 * ku, w = o.want ?? [0.40, 1.15];
    return { ...atL0, x: atL0.x + fh[0] + w[0] * hh - lh[0], y: atL0.y + fh[1] + w[1] * hh - lh[1] };
  };
  const SAG = { head: { nod: -20, tilt: -24 } };   // dead weight: the head rolls toward the father's chest
  const holdGroup = (tt, th, atF, mt, o = {}) => {   // the standing father (landing pose) with the boy across both forearms; returns svg + anchors
    const fa = EP.father({ light: "farm", hat: false, t: tt, wind: 0 }), lu = EP.lukas({ light: "farm", cold: 1, hoodFrost: 1, t: tt, ...(o.lukas ?? {}) });
    const m = HAVE3.dismount ? EP.dismountMotion(mt) : EP.dismountMotion(1.3), fp = { ...m.father, ...(o.fp ?? {}) }, lp = { ...m.lukas, ...SAG, ...(o.lp ?? {}) };
    const atL = cradleAt(fa, fp, atF, lu, lp, { want: o.want });
    return { svg: EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL), fa, lu, fp, lp, atL, atF };
  };
  add("52", () => K.WD("L26", "and") - 0.1, (u, x) => {
    const tt = x.tt, th = -0.5;
    return K.push(lerp(1.25, 1.30, E01(u / x.d)), 500, 1260, () => {   // FIX 4: z 1.60 -> 1.25
      LK.mood(th);
      const r = E.farm(E.CAM.yard, tt, { view: "yard", light: "FL", threat: th, ph: 0 }); LK.mood(th);
      // FIX 20: the shot opens on the slide's last 0.4 s (dismountMotion t 0.55 -> 0.95), then the landing settle 0.95 -> 1.3; the horse is scaled / placed so its saddle (156 u) sits under the sliding father
      const mt = u < 0.4 ? 0.55 + u : 0.95 + clamp((u - 0.4) / 0.35) * 0.35, k = 481 * 27 / 166.5 / 1;
      const hs0 = K.quiet(() => EH.horse({ x: 700, y: 1440, k: 2.4, view: "side", gait: "heave", light: "farm", lantern: "out", wet: 0.6, steam: 0.8, ph0: 0.5 }, tt)).seat, hk = 2.4 * (156 * k / 27) / (1440 - hs0.y);
      const hs1 = K.quiet(() => EH.horse({ x: 700, y: 1440, k: hk, view: "side", gait: "heave", light: "farm", lantern: "out", wet: 0.6, steam: 0.8, ph0: 0.5 }, tt)).seat;
      const hz = EH.horse({ x: 700 + 395 - hs1.x, y: 1468, k: hk, view: "side", gait: "heave", light: "farm", lantern: "out", wet: 0.6, steam: 0.8, ph0: 0.5 }, tt);
      const g = holdGroup(tt, th, { x: 380, y: 1468, k, yaw: 60, owner: "father52" }, mt, { lukas: {}, lp: { expr: { open: 0.85, look: 0.4, lookY: -0.3 }, hands: { R: { at: [-2, 34, 9], pose: "grip", ...fistFx(0.8) }, L: { hide: true } } } });
      const mm = motherAt(tt, [800, 1480], 76, [r.slots.lamp.x, r.slots.lamp.y + 70 - 24 * 4.4]), mfig = EP.drawFigure(mm.mo, mm.pose, mm.at);
      const crown = E.fogCrown(330, 1500, 520 * E01(0.1 + (tt - 91.90) / 0.36 * 0.9 + (tt < 91.90 ? -0.1 : 0)) * (tt < 91.90 ? 0.2 : 1), 0, 52, { fog: [Mc().fogL, Mc().fog] });
      K.face(g.atF.x, g.atF.y - 0.9 * 481, 80);
      return r.layers.back + crown + hz.layers.under + hz.layers.tail + hz.layers.back + hz.layers.mid + hz.layers.front + mfig + g.svg + r.layers.front;
    });
  }, { capY: 420 });

  // ================================================================ 53 (laughing with relief)
  const mirrorG = (inner) => `<g transform="translate(1080 0) scale(-1 1)">${inner}</g>`;
  add("53", () => K.LN("L26").end + 0.35, (u, x) => {
    const tt = x.tt, th = -0.4;
    LK.mood(th);
    const r = E.farm(E.CAM.close, tt, { view: "close", light: "FL", threat: th, ph: 0 }); LK.mood(th);
    const sh = (tt >= 93.55 && tt < 93.85) || (tt >= 94.00 && tt < 94.30) ? 1.5 * Math.sin(TAU * 5 * tt) : 0, rot = 5 * Math.sin(TAU * (tt - 93.46) / 1.4);
    const k = 250, fa = EP.father({ light: "farm", hat: false, t: tt, wind: 0 }), lu = EP.lukas({ light: "farm", cold: 1, hoodFrost: 1, t: tt });
    const m = EP.dismountMotion(1.3), fp = { ...m.father, expr: { open: 0.1, shut: 1, laugh: tr([[93.5, 0], [93.7, 1]], tt), tear: 1, brow: 0.6 }, head: { nod: 20 + 6 * E01((tt - 93.5) / 0.5) + 1.5 * Math.sin(TAU * 0.45 * tt), yaw: -10 + 4 * Math.sin(TAU * 0.6 * (tt - 93.46)), tilt: 2 * Math.sin(TAU * 0.35 * tt) }, breath: 0.6 + 0.4 * Math.sin(TAU * 0.55 * tt), root: [m.father.root[0], m.father.root[1] + sh * 0.3, m.father.root[2]] };   // FIX 21: the father's head moves on its own (relief: drops 6 deg, breath)
    const lp = { ...m.lukas, ...SAG, head: { nod: -20, tilt: -24 + 6 * Math.sin(TAU * (tt - 93.46) / 1.3) + 2 * Math.sin(TAU * 0.4 * tt) }, expr: { open: 0.85, look: -0.2, lookY: -0.6 }, breath: 1 };   // FIX 21: Lukas's head rolls a little
    const a0 = { x: 0, y: 0, k, yaw: 60, rot, owner: "father53" }, hd = K.quiet(() => EP.joints(fa, fp, a0).Jp.head), atF = { ...a0, x: 600 - hd[0], y: 880 - hd[1] };
    const atL = cradleAt(fa, fp, atF, lu, lp, { want: [(560 - 600) / 250, (1050 - 880) / 250] });
    const crown = E.fogCrown(120, 1650, 520, E01((tt - 93.46) / 0.74), 52, { fog: [Mc().fogL, Mc().fog] }), curl = E.tongue(lerp(-100, 420, E01((tt - 93.46) / 1.05)) - 300, 1850, 360, 80, 53, [Mc().fogL, Mc().fog], { a: 0.9 });
    const pool = E.rings(640, 1180, lerp(220, 280, E01(u / 1.05)), Mc().lamp, 0.3, { sq: 0.9, seed: 53 });
    K.face(600, 880, 120);
    return r.layers.back + crown + pool + EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL) + curl + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 54 / 54b / 55 (the boy's smile, the flare, the frost) and 56
  // father + boy, mirrored (the father stands at screen-right): unmirrored space has the father at left facing right, the boy to his right; targets are given in screen space
  const closeGroup = (tt, o) => {
    const k = o.k, fa = EP.father({ light: o.light ?? "farm", hat: false, t: tt, wind: 0 }), lu = EP.lukas({ light: o.light ?? "farm", cold: 1, hoodFrost: 1, t: tt, ...(o.lukas ?? {}) });
    const m = EP.dismountMotion(1.3), fp = { ...m.father, ...(o.fp ?? {}) }, lp = { ...m.lukas, ...SAG, ...(o.lp ?? {}) };
    const a0 = { x: 0, y: 0, k, yaw: o.yaw ?? 60, rot: o.rot ?? 0, owner: "fatherG" }, atL0 = cradleAt(fa, fp, a0, lu, lp, { want: o.want ?? [0.6, 0.55], rot: o.lrot }), lh = K.quiet(() => EP.joints(lu, lp, atL0).Jp.head);
    const tx = 1080 - o.boy[0], dx = tx - lh[0], dy = o.boy[1] - lh[1], atF = { ...a0, x: dx, y: dy }, atL = { ...atL0, x: atL0.x + dx, y: atL0.y + dy };
    const fh = K.quiet(() => EP.joints(fa, fp, atF).Jp.head), fist = K.quiet(() => EP.joints(lu, lp, atL).Jp.gripR ?? [0, 0]);
    return { svg: mirrorG(EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL)), boy: [1080 - lh[0] - dx + 0, lh[1] + dy], boyS: [o.boy[0], o.boy[1]], fatherS: [1080 - fh[0], fh[1]], fist: [1080 - fist[0], fist[1]], atF, atL, fa, lu, fp, lp };
  };
  const smileLook = { open: 0.85, look: -0.3, lookY: -0.4, cold: 1 };
  // FIX 22: Lukas talks on the line (mouth from the voice env, smile 0.3); when the voice ends the mouth closes, the smile eases to 0 (0.2 s), the eyes stay open and fixed
  // FIX 23 (local helper): the boy's fist drawn on top at the flare's source (the lib's own fist hand is hidden under the father's arm here): arm-only figure, grip hand placed on target
  const fistOn = (tt, g, target, glow) => {
    const pose = { ...EP.stand(0), only: "arms", hands: { R: { at: [-6, 124, 14], pose: "grip", fx: { fist: 1, glow, frost: 0.5 } }, L: { hide: true } }, expr: {} };
    const a0 = { x: 0, y: 0, k: g.atL.k, yaw: 20, owner: "fist54b" }, at = (() => { const J = K.quiet(() => EP.joints(g.lu, pose, a0).Jp.gripR); return { ...a0, x: target[0] - J[0], y: target[1] - J[1] }; })();
    return EP.drawFigure(g.lu, pose, at);
  };
  const l27 = () => K.LN("L27").end, smile27 = (tt) => 0.3 * (1 - E01((tt - l27()) / 0.2)), talk27 = (tt) => (tt < l27() ? K.talk("L27", tt) : 0);
  add("54", () => K.LN("L27").at - 0.1, (u, x) => {
    const tt = x.tt, th = -0.3;
    return K.push(lerp(1.0, 1.06, E01(u / x.d)), 600, 1150, () => {
      LK.mood(th);
      const r = E.farm(E.CAM.close, tt, { view: "close", light: "FL", threat: th, ph: 0 }); LK.mood(th);
      const bl = 1 - clamp(Math.abs(tt - 94.91 - 0.06) / 0.06);
      const g = closeGroup(tt, { k: 476, boy: [560, 1000], lp: { blink: Math.max(0, bl), expr: { ...smileLook, smile: smile27(tt) * E01((tt - 94.51) / 0.9) + 0, talk: talk27(tt) }, hands: { R: { px: [1080 - 680, 1480], pose: "grip", ...fistFx(0.5) }, L: { hide: true } }, breath: 0.6 } });
      K.face(560, 1000, 150);
      return r.layers.back + E.rings(640, 1180, 240, Mc().lamp, 0.3, { sq: 0.9, seed: 54 }) + g.svg + fistOn(tt, g, g.fist, 0.5) + r.layers.front;
    });
  }, { capY: 420 });
  add("54b", () => K.WD("L27", "we're") - 0.1, (u, x) => {
    const tt = x.tt, th = tr([[95.54, -0.3], [96.56, -0.3], [97.80, 0.3]], tt), flare = tt - K.WD("L27", "home");
    return K.push(lerp(1.45, 1.55, E01(u / x.d)), 620, 1240, () => {
      LK.mood(th);
      const r = E.farm(E.CAM.close, tt, { view: "close", light: "FL", threat: th, ph: 0, flare }); LK.mood(th);
      const H = K.WD("L27", "home"), breath = tt < H ? 0.6 : clamp(1 - (tt - H) / 0.8) * 0.6, dead = clamp((tt - 96.21) / 0.3) * 0.5;
      const g = closeGroup(tt, { k: 476, boy: [560, 1000], lp: { blink: 0, expr: { open: 0.85, look: -0.3, lookY: -0.4, cold: 1, smile: smile27(tt), talk: talk27(tt), glint: tt < 96.21 ? 1 : 0, dead }, hands: { R: { px: [1080 - 680, 1480], pose: "grip", ...fistFx(0.5) }, L: { hide: true } }, breath } });
      K.face(560, 1000, 150);
      return r.layers.back + E.rings(640, 1180, 240, Mc().lamp, 0.3, { sq: 0.9, seed: 54 }) + g.svg + fistOn(tt, g, g.fist, 0.5) + r.layers.front;
    });
  }, { capY: 420 });
  add("55", () => K.LN("L28").at - 0.1, (u, x) => {
    const tt = x.tt, th = 0.95;
    return K.push(lerp(1.60, 1.75, E01(u / x.d)), 560, 1000, () => {
      LK.mood(th);
      const r = E.farm(E.CAM.close, tt, { view: "close", light: "FC", threat: th, ph: 0, flameBend: 0 }); LK.mood(th);
      const rk = 3 * Math.sin(TAU * (tt - 0.15 - 97.8) / 1.4), g = closeGroup(tt, { k: 400 * 27 / 22.7, boy: [560, 1000], rot: rk, lukas: { cold: 1 }, lp: { expr: { open: 1, look: -0.3, lookY: -0.4, dead: 1, cold: 1, lash: 9 }, hands: { R: { px: [1080 - 680, 1480], pose: "grip", ...fistFx(0.5) }, L: { hide: true } }, breath: 0 } });
      // FIX 6: no star on the face: fern lines along the hood edge + the cheek (180 px / 1.4 s, DESIGN-SETS); lips pale through people `cold` 1 (no lip hook; cold 1 already pales them)
      const fp55 = E01((tt - 97.95) / 1.4), hb = g.boyS, fr = [[-215, -40, 0.9], [-205, 110, 0.6], [150, -150, -0.75]].map(([dx, dy, a], i) => E.frost(hb[0] + dx, hb[1] + dy, 180 * (i === 2 ? 0.6 : 1), fp55, 55 + i, { arms: 3, a0: a, span: 1.3 })).join("");
      K.face(560, 1000, 150);
      // FIX 24: the farm's warm yard light stays on the faces after the cut (M.warm a 0.5, easing to 0.35): a warm radial wash over the group, not an all-blue close-up
      const wm = "#ffb060", wa = lerp(0.5, 0.35, E01(u / x.d));   // LK.M.warm is not a colour in this lib: the literal warm of the look table ("#ffb060")
      const warm = `<defs><radialGradient id="erlw55"><stop offset="0" stop-color="${wm}" stop-opacity="${wa.toFixed(2)}"/><stop offset="0.6" stop-color="${wm}" stop-opacity="${(wa * 0.45).toFixed(2)}"/><stop offset="1" stop-color="${wm}" stop-opacity="0"/></radialGradient></defs><ellipse cx="620" cy="1080" rx="700" ry="760" fill="url(#erlw55)"/>`;
      return r.layers.back + E.rings(640, 1180, 180, Mc().lamp, 0.25, { sq: 0.9, seed: 55 }) + g.svg + warm + fr + r.layers.front;
    });
  }, { capY: 420 });
  add("56", () => K.WD("L28", "child") - 0.35, (u, x) => {
    const tt = x.tt, th = 0.95, bend = 20 * E01((tt - 100.30) / 0.6);
    LK.mood(th);
    const r = E.farm(E.CAM.close, tt, { view: "close", light: "FC", threat: th, ph: 0, flameBend: bend }); LK.mood(th);
    const rock = lerp(3, 0, E01((tt - 100.01) / 0.4)), bl = 1 - clamp(Math.abs(tt - 100.60 - 0.06) / 0.06);
    const g = closeGroup(tt, { k: 330, boy: [300, 1500], rot: rock, fp: { blink: Math.max(0, bl), expr: { open: lerp(0.6, 1, E01((tt - 100.0) / 0.5)), brow: 1, look: 0.5, lookY: 0.9 }, head: { nod: 25, yaw: -10 } }, lp: { expr: { open: 1, dead: 1, cold: 1, lash: 9 }, breath: 0, hands: { R: { at: [-2, 34, 9], pose: "grip" }, L: { hide: true } } } });
    const k = 300, mo = EP.mother({ light: "farm", t: tt }), lampRing = [r.slots.lamp.x, r.slots.lamp.y + 70 - 24 * 7], mp = { ...EP.stand(tt), head: { yaw: -20, nod: 20 }, hands: { R: { px: lampRing, pose: "hold" }, L: { px: [900 - 25, lerp(900 + 1.7 * k, 900 + 0.42 * k, E01((tt - 100.32) / 0.35))], pose: "palm", ang: 90 } }, expr: { open: tt >= 100.4 ? 1.2 : 1, brow: tt >= 100.4 ? 1 : 0.4, look: 0.6, lookY: 0.6 } };
    const a0 = { x: 0, y: 0, k, yaw: -60, owner: "mother56" }, hd = K.quiet(() => EP.joints(mo, mp, a0).Jp.head), at = { ...a0, x: 900 - hd[0], y: 900 - hd[1] };
    const lp2 = { ...mp, hands: { ...mp.hands, L: { px: [900 - 30, lerp(900 + 1.7 * k, 900 + 0.45 * k, E01((tt - 100.32) / 0.35))], pose: "palm", ang: 90 } } };   // FIX 26: the arm rises to her mouth over 0.35 s, eased (no hide / pop)
    const pool = E.rings(900, 1100, lerp(220, 180, E01((tt - 100.0) / 1.0)), Mc().lamp, 0.25, { sq: 0.9, seed: 56 });
    const tg = E.tongue(lerp(-100, 500, E01(u / x.d)) - 300, 1800, 380, 80, 56, [Mc().fogL, Mc().fog], { a: 0.9 });
    K.face(520, 960, 130); K.face(900, 900, 120);
    // FIX 25: the same frost as 55 (same three clusters, prog 1, offsets and size scaled by the head scale 330 / 476) on the hood / cheek
    const fs56 = 330 / (400 * 27 / 22.7), hb56 = g.boyS, fr56 = [[-215, -40, 0.9], [-205, 110, 0.6], [150, -150, -0.75]].map(([dx, dy, a], i) => E.frost(hb56[0] + dx * fs56, hb56[1] + dy * fs56, 180 * (i === 2 ? 0.6 : 1) * fs56, 1, 55 + i, { arms: 3, a0: a, span: 1.3 })).join("");
    return r.layers.back + pool + g.svg + fr56 + EP.drawFigure(mo, lp2, at) + tg + r.layers.front;
  }, { capY: 420 });

  // ================================================================ 57 (the fist falls open: the flower)
  add("57", () => K.LN("L28").end + 0.6, (u, x) => {
    const tt = x.tt, th = 1.0;
    return K.push(lerp(1.0, 1.08, E01(u / x.d)), 560, 1100, () => {
      LK.mood(th); const M = Mc();
      // FIX 27: no fog swipe, no pose swap: one gift hand all shot; close 1 -> 0 over 0.5 s from 102.34 (the fist opens, the flower is shown as it opens)
      const M0 = `<rect width="1080" height="1920" fill="${M.sky1}"/>`, op = E01((tt - 102.34) / 0.5), closeV = 1 - op, glow = tr([[101.86, 0.6], [102.30, 0.4]], tt) * (1 - op);
      const gl = op * 0.5, rotd = -8 * (1 - op);
      const gh = EP.giftHand(540, 1120, 32.2, { cloak: true, t: tt, id: "g57", ...(HAVE.giftClose ? { close: closeV } : {}), bloom: (px, py, kk) => (op < 0.05 ? "" : E.flowerHalo(px, py, kk / 12 * op) + ED.flower(px, py, kk * 0.9 * (0.4 + 0.6 * op), { open: op, glow: gl, frost: 1, rimeOf: 1, floating: 0, t: tt }).svg) });
      const pic = `<g transform="rotate(${rotd.toFixed(2)} 540 1120)">${E.moonPatch(Array.from({ length: 10 }, (_, i) => [540 + 380 * Math.cos(i * TAU / 10), 1120 + 340 * Math.sin(i * TAU / 10)]), { seed: 57 })}${gh.svg}</g>` + (glow > 0.01 ? fg(540, 1120, 1400 / 22.7, glow) : "");
      const tg = "";
      return M0 + pic + tg + K.fogOver(1700, 1900, 57, 0.4);
    });
  }, { capY: 420 });

  // ================================================================ 58 (the flower turns to mist; the king's hand closes; the end)
  add("58", () => K.LN("L29").end + 0.1, (u, x) => {
    const tt = x.tt, th = 1.0, fz = E01((tt - 103.99) / 1.61);
    return K.push(lerp(1.0, 1.45, E01((tt - 103.99) / 1.61)), 560, 1170, () => {
      LK.mood(th);
      const r = E.farm(E.CAM.gate, tt, { view: "gate", light: "FC", threat: th, ph: 0, crown: 0 }); LK.mood(th);
      const gh = EP.giftHand(260, 1640, 9, { cloak: false, t: tt, id: "g58", bloom: () => "" });
      const e = E01((tt - 104.50) / 0.95), lift = 60 * E01((tt - 103.99) / 0.51), p0 = [300, 1560], p1 = [560, 1170];
      const fp = tt < 104.50 ? [p0[0], p0[1] - lift] : [lerp(p0[0], p1[0], e), lerp(p0[1] - 60, p1[1], e) - 60 * Math.sin(Math.PI * e)];
      const mist = HAVE3.flowerMist ? E01((tt - 103.99) / 0.5) : 0;
      const fl = HAVE3.flowerMist ? ED.flower(fp[0], fp[1], 12, { open: 1, glow: 0.5, frost: 1, floating: 0, mist, mistDir: 1, t: tt }) : ED.flower(fp[0], fp[1], 12, { open: lerp(1, 0, mist), glow: lerp(0.5, 0.3, mist), floating: 0, t: tt });
      const trail = tt >= 104.50 ? [0, 1].map((i) => E.tongue(fp[0] - 260 + 20 * i, fp[1] + 30 + 40 * i, 240, 40, 58 + i, [Mc().fogL, Mc().fog], { a: 0.8 * (1 - e * 0.3) })).join("") : "";
      const close = E01((tt - 105.00) / 0.40), hr = tt < 104.5 ? 0 : 1, rise = E01((tt - 104.60) / 0.45);   // FIX 28: the pale hand in frame from 104.6, rising to the flower, fingers closed by 105.4, held to the last frame
      const tip = [560 + 4 * Math.sin(TAU * 0.8 * tt) * (1 - close), lerp(1700, 1170, rise) + 6 * Math.sin(TAU * 1.1 * tt) * (1 - close)];
      const kg = kfun(aimOrigin({ view: "34", head: "head-lure", arm: "reach", hand: "hand-reach", handTo: "grip", handU: close, k: 1.6, x: -380, y: 1900, moon: [880, 330], headRot: 20 }, tip));   // origin x -640 -> -380: the 960 px arm reaches the flower; body clipped left of x 140 (off frame in the story)
      const shade = E.blob(560, tip[1] + 10, 640, 100, 58, Mc().fogS, `opacity="0.5"`, 12, 0.08) + E.blob(420, tip[1] + 30, 420, 90, 59, Mc().fogS, `opacity="0.4"`, 12, 0.08);   // FIX 7: a dark fog-shadow band 200 px tall behind the hand's path   // the gateway shadow behind the pale hand (contrast on the fog)
      return r.layers.back + gh.svg + shade + trail + E.flowerHalo(fp[0], fp[1], 1.4 * (1 - close * 0.8)) + fl.svg + r.layers.front + (tt >= 104.60 ? `<clipPath id="erlk58"><rect x="140" y="0" width="1000" height="1920"/></clipPath><g clip-path="url(#erlk58)">${kg.arm}</g>` : "") + K.fogOver(1600, 1800, 58, 0.3);
    });
  }, { capY: 420 });

  return S;
}

// shot starts typed in the spec's block headers (1x s): the board stops if an anchor expression lands > 0.05 s off
export const SPEC_STARTS_P3 = { "36": 63.90, "37": 65.72, "38": 67.37, "39": 69.33, "40": 70.76, "41": 71.94, "42": 74.33, "43": 75.93, "44": 77.21, "45": 78.70, "46": 79.74, "47": 80.79, "48": 81.84, "49": 82.89, "50": 85.37, "50b": 88.20, "51": 90.08, "52": 91.47, "53": 93.46, "54": 94.51, "54b": 95.54, "55": 97.80, "56": 100.01, "57": 101.86, "58": 103.99 };

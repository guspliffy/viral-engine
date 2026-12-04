const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const legCols = (R) => { const S = R.S, L = R.Lt, ft = R.ch.name === "girl" ? mix(M.girlFoot, M.girlSkinWarm, L.warm ? 0.5 : 0) : S.sk; return { thigh: S.sk, thighS: S.skS, shin: S.sk, shinS: S.skS, foot: ft, footS: R.ch.name === "girl" ? M.girlFootT : S.skS, thighTo: 0.02 }; };

// ---- THE GIRL: an old cream cotton nightdress to the knee, short sleeves; the neck binding and ONE patch pocket are cut from gogo's indigo dot print, the pocket sewn on with 7 big red stitches
const girlCols = () => ({ sleeve: M.girlDress, sleeveS: M.girlDressT, sleeveEnd: 0.5, dabs: 3 });
function girlBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, E = R.pose.expr ?? {}, sk = skirtPts(R, "K", 1.5, lv[3].w + 5.5), hemY = Math.max(sk[2][1], sk[5][1]), hl = sk[2], hr = sk[5];
  let s = paint(sk, M.girlDress, M.girlDressT, Lt, { seed: 181, dabs: 12, dabCols: [M.girlDressT, mix(M.girlDress, M.girlDressT, 0.4)], dabLen: 6, dabW: 0.8, inkW: 1, per: 9 });
  [0.3, 0.62].forEach((u) => { s += qline(add(lv[3].c, [lerp(-lv[3].w, lv[3].w, u), 3]), [lerp(hl[0], hr[0], u), (lv[3].c[1] + hemY) / 2], [lerp(hl[0], hr[0], u), hemY - 6], 0.7, M.girlDressT, 0.7); });
  s += paint(torsoPts(R, 0, 3, 0.5).pts, M.girlDress, M.girlDressT, Lt, { seed: 183, dabs: 6, dabCols: [M.girlDressT], inkW: 1 });
  const nb = R.neckB;
  if (R.back) s += paint([add(nb, [-5.4, -1]), add(nb, [-4.6, 1.6]), add(nb, [0, 2.6]), add(nb, [4.6, 1.6]), add(nb, [5.4, -1]), add(nb, [0, 0.6])], M.girlPocket, M.girlPocketT, Lt, { seed: 186, tones: false, inkW: 0.8, rim: false });
  else {   // the neck binding, an indigo ring with white dot rings
    s += paint([add(nb, [-6.4, 0]), add(nb, [-5, 3.2]), add(nb, [0, 4.6]), add(nb, [5, 3.2]), add(nb, [6.4, 0]), add(nb, [4.4, -1.4]), add(nb, [0, 1.4]), add(nb, [-4.4, -1.4])], M.girlPocket, M.girlPocketT, Lt, { seed: 186, tones: false, inkW: 0.9, rim: false });
    s += dotRing(nb[0] - 4.2, nb[1] + 2.2, 0.85, 0.24, 0.4) + dotRing(nb[0] + 4.2, nb[1] + 2.2, 0.85, 0.24, 1.1) + dotRing(nb[0], nb[1] + 3.6, 0.85, 0.24, 2);
    const pc = add(lerp2(lv[3].c, [lv[3].c[0], hemY], 0.3), [-fs * 5.2, 0]), q = (dx, dy) => add(pc, [dx, dy]);   // the patch pocket: 7.6 x 8.4 u, 7 red stitches on the edge, 2 dot rings
    s += paint([q(-3.8, -3.8), q(3.8, -3.8), q(4, 2.6), q(0, 4.6), q(-4, 2.6)], M.girlPocket, M.girlPocketT, Lt, { seed: 185, amp: 0.12, tones: false, inkW: 0.8, rim: false });
    s += dotRing(pc[0] - 1.4, pc[1] - 0.6, 1.25, 0.3, 0.3) + dotRing(pc[0] + 1.5, pc[1] + 1.4, 1.25, 0.3, 1.5);
    [[-1.8, -3.5, 1, 0], [1.9, -3.5, 1, 0], [3.7, -1.3, 0, 1], [3.6, 1.5, 0, 1], [-3.7, -1.2, 0, 1], [-3.7, 1.5, 0, 1], [0, 4.1, 1, 0]].forEach(([dx, dy, hx, hy]) => { s += line(q(dx - hx * 0.8, dy - hy * 0.8), q(dx + hx * 0.8, dy + hy * 0.8), 0.65, M.girlStitch, 1); });
  }
  if (E.wet) s += [[-3.4, 3], [3.4, 3.4]].map((c) => `<ellipse cx="${f(nb[0] + c[0])}" cy="${f(nb[1] + c[1] - 4.4)}" rx="1.1" ry="0.5" fill="${M.moonCut}" opacity="0.75"/>`).join("");   // wet glints on the collarbone
  return s;
}

// ---- GOGO: a long faded-rose nightdress to the shin, sleeves to mid-forearm, one small safety pin at the collar; morning (o.waist): the ochre cloth tied round the waist
const gogoCols = () => ({ sleeve: M.gogoGown, sleeveS: M.gogoGownT, sleeveEnd: 1.5, dabs: 3 });
function gogoBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, o = R.ch.o ?? {}, wa = lv[2], hp = lv[3], nb = R.neckB, sk = skirtPts(R, "A", -9, hp.w + 8), hemY = Math.max(sk[2][1], sk[5][1]);
  const tones = [mix(M.gogoGown, M.gogoGownLit, 0.6), mix(M.gogoGown, M.gogoGownT, 0.5), mix(M.gogoGown, M.wallMoon, 0.12)];
  let s = paint(sk, M.gogoGown, M.gogoGownT, Lt, { seed: 191, dabs: 12, dabCols: [M.gogoGownT, mix(M.gogoGown, M.gogoGownLit, 0.5)], dabLen: 8, dabW: 0.9, inkW: 1, per: 10, tones, pa: 0.3 });
  [0.28, 0.7].forEach((u) => { s += qline(lp(add(hp.c, [-hp.w, 4]), add(hp.c, [hp.w, 4]), u), [lerp(sk[2][0], sk[5][0], u) + 1, (hp.c[1] + hemY) / 2], [lerp(sk[2][0], sk[5][0], u), hemY - 2], 1, M.gogoGownT, 0.7); });
  s += paint(torsoPts(R, 0, 3, 0.6).pts, M.gogoGown, M.gogoGownT, Lt, { seed: 192, dabs: 5, dabCols: [M.gogoGownT], inkW: 1, tones });
  if (o.waist) {   // morning: a plain ochre cloth tied round the waist over the gown, the knot with one tail hanging at the side
    s += paint([add(wa.c, [-wa.w - 1.4, -3]), add(wa.c, [wa.w + 1.4, -3]), add(hp.c, [hp.w + 1.8, 2]), add(hp.c, [-hp.w - 1.8, 2])], M.gogoWaist, M.gogoWaistT, Lt, { seed: 193, tones: false, inkW: 1, dabs: 6, dabCols: [M.gogoWaistT], dabLen: 5 });
    if (R.face) s += paint([add(wa.c, [fs * wa.w * 0.6 - 2, 1]), add(wa.c, [fs * wa.w * 0.6 + 4, 0]), add(wa.c, [fs * wa.w * 0.6 + 6, 14]), add(wa.c, [fs * wa.w * 0.6, 16])], M.gogoWaist, M.gogoWaistT, Lt, { seed: 194, tones: false, inkW: 0.9, rim: false });
  }
  if (R.back) return s + qline(add(lv[0].c, [0, 3]), add(lv[1].c, [0, 2]), add(wa.c, [0, -2]), 0.6, M.gogoGownT, 0.6);
  s += paint([add(nb, [-4.6, -1]), add(nb, [-4, 2]), add(nb, [0, 4.2]), add(nb, [4, 2]), add(nb, [4.6, -1]), add(nb, [0, 1.2])], M.gogoGownT, M.gogoGownT, Lt, { seed: 195, tones: false, inkW: 0.8, rim: false });
  s += `<path d="M${f(nb[0] + fs * 3.2)},${f(nb[1] + 2.4)} l${f(fs * 1.6)},0.4" stroke="${M.gogoPin}" stroke-width="0.55" stroke-linecap="round"/><circle cx="${f(nb[0] + fs * 3.2)}" cy="${f(nb[1] + 2.4)}" r="0.45" fill="${M.gogoPin}"/>`;   // the safety pin: 2 u, one glint
  s += qline(add(lv[1].c, [-fs * 4, 2]), add(lv[1].c, [-fs * 3, 8]), add(wa.c, [-fs * 4, -3]), 0.6, M.gogoGownT, 0.55);
  return s;
}

// the plan's own numbers, as they are
export default ({ IZ, IP, IU, IL, IM, IH, HG, CR, HI, HA, HE, II, SN, V, all, wrap, blue, flame }) => ({
  KISS() { IZ.mood("blue"); const t = 0.2, U = IU.under("KISS", t, {}), [x, y, k, yaw] = V.KISS.him, B = { kind: "blue" };
    const h = HI.him("kiss", { x, y, k, t, light: B, eyes: "blind", head: { yaw, expr: "bliss", blink: 0, tears: .8 } }), g = HG.hag("KISS", { t, light: B });
    return wrap(blue(U, [[x, y, k * .6], [735, 800, 310]], t, g.back + h.back + h.front + g.front + g.hands + h.hands)); },
  WAVE() { IZ.mood("blue"); const t = 5.4, U = IU.under("WAVE", t, {}), B = { kind: "blue" }, [x, y, k, yaw] = V.WAVE.hag, [hx, hy, hk, hyaw] = V.WAVE.him;
    const g = HG.hag("LOOM", { x, y, k, t, light: B, head: { yaw, expr: "held" }, armR: { to: V.WAVE.nails, hand: "wave" } }), h = HI.him("bust", { x: hx, y: hy, k: hk, t, light: B, head: { yaw: hyaw, expr: "neutral", blink: 0 }, armR: null, armL: null });
    return wrap(blue(U, [[x, y, k * .6], [hx, hy, hk * .6]], t, g.back + g.front + h.back + h.front + g.hands + h.hands)); },
  SCREAM() { IZ.mood("flame"); const t = 30.5, U = IU.under("SCREAM", t, {}), F = { kind: "flame", from: V.SCREAM.flame, a: 1 }, [x, y, k, yaw] = V.SCREAM.hag, [hx, hy, hk, hyaw] = V.SCREAM.him;
    const g = HG.hag("GAPE", { x, y, k, t, light: F, head: { yaw, expr: "scream" } }), h = HI.him("bust", { x: hx, y: hy, k: hk, t, light: F, eyes: "see", head: { yaw: hyaw, expr: "recoil", blink: 0 } }), [fx, fy] = V.SCREAM.flame, to = HE.tooth({ x: fx, y: fy + 80, size: 130, len: .8, glow: 1 }), fl = HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1], size: 130, t });
    return wrap(flame(U, IP.poolAt("SCREAM"), t, all(g) + all(h) + to.svg + fl.svg)); },
  HANDSA() { IZ.mood("flame"); const t = 38.3, U = IU.under("HANDS.A", t, {}), F = { kind: "flame", from: V.HANDS.A.meet, a: 1 }, A = V.HANDS.A, [x, y, k, yaw] = A.izanami, [hx, hy, hk, hyaw] = A.him;
    const z = II.izanami("turnedAway", { x, y, k, t, light: F, armR: { grip: A.meet, hand: "clasp" }, head: { expr: "smile" } }), h = HI.him("take", { x: hx, y: hy, k: hk, t, light: F, eyes: "see", head: { yaw: hyaw, expr: "wonder", blink: 0 }, armR: { grip: A.meet, hand: "clasp" } });
    return wrap(flame(U, IP.poolAt("HANDS"), t, all(z) + all(h))); },
  SHELL() { IZ.mood("flame"); const t = 46.9, U = IU.under("SHELL", t, {}), F = { kind: "flame", from: V.SHELL.flame, a: 1 }, [x, y, k, yaw] = V.SHELL.izanami;
    const z = II.izanami("bust", { x, y, k, t, light: F, head: { yaw, expr: "smile", blink: 0, snake: { wake: 1, out: 1 } } }); return wrap(flame(U, IP.poolAt("SHELL"), t, all(z))); },
  ASLEEP() { IZ.mood("flame"); const t = 46, U = IU.under("SHELL", t, {}), F = { kind: "flame", from: V.SHELL.flame, a: 1 }, [x, y, k, yaw] = V.SHELL.izanami;
    const z = II.izanami("bust", { x, y, k, t, light: F, head: { yaw, expr: "smile", blink: 0 } }); return wrap(flame(U, IP.poolAt("SHELL"), t, all(z))); },
  TURN() { IZ.mood("flame"); const t = 43.6, U = IU.under("TURN", t, {}), F = { kind: "flame", from: V.TURN.flame, a: 1 }, [x, y, k, yaw] = V.TURN.izanami;
    const z = II.izanami("sleeve", { x, y, k, t, sink: .45, light: F, head: { yaw, expr: "plead", blink: 0, tear: .4 } }); return wrap(flame(U, IP.poolAt("TURN"), t, all(z))); },
  TALL() { IZ.mood("flame"); const t = 53, U = IU.under("TALL", t, {}), F = { kind: "flame", from: V.TALL.flame, a: 1 }, [hx, hy, hk, hyaw] = V.TALL.him;
    const z = II.izanami("tall", { x: 560, y: 1690, k: 172, t, stand: 1, snakes: 1, look: [240, 1560], light: F, head: { blink: 0, look: [-.4, .7] } }), h = HI.him("stand", { headAt: [hx, hy], k: hk, t, light: F, eyes: "see", head: { yaw: hyaw }, armR: { grip: V.TALL.flame, hand: "pinch" } }), fl = HE.toothFlame({ x: 350, y: 1545, size: 60, t });
    return wrap(flame(U, IP.poolAt("TALL"), t, all(z) + all(h) + fl.svg)); },
  FACEGAP() { IZ.mood("day"); const t = 68.6, P = IM.mouth("FACEGAP", t, {}), D = { kind: "day" }, [x, y, k, yaw] = V.FACEGAP.izanami, [hx, hy, hk, hyaw] = V.FACEGAP.him;
    const z = II.izanami("inGap", { x, y, k, t, light: D, head: { yaw, expr: "tender", blink: 0 } }), h = HI.him("lookDown", { x: hx, y: hy, k: hk, t, light: D, eyes: "see", vine: false, comb: { teeth: 8 }, head: { yaw: hyaw, pitch: 20, expr: "down", tears: .4, blink: 0 } }), id = IZ.uid("gx");
    return wrap(P.back + P.gap.svg + `<clipPath id="${id}"><path d="${P.gap.clip}"/></clipPath><g clip-path="url(#${id})">${all(z)}</g>` + P.gap.shade + P.rock + all(h) + P.front + P.light); },
  OPENHAND() { IZ.mood("day"); const t = 71.8, P = IM.mouth("OPENHAND", t, {}), D = { kind: "day" }, [x, y, k, yaw] = V.OPENHAND.izanami, [hx, hy, hk, hyaw] = V.OPENHAND.him;
    const z = II.izanami("reachOut", { x, y, k, t, out: 1, light: D, armR: { to: [470, 1150], hand: "offer" }, head: { yaw, expr: "ask", blink: 0 } }), h = HI.him("lookDown", { x: hx, y: hy, k: hk, t, light: D, eyes: "see", vine: false, comb: { teeth: 8 }, head: { yaw: hyaw, pitch: 22, expr: "shame", tears: .6, blink: 0 } }), id = IZ.uid("gx");
    return wrap(P.back + P.gap.svg + `<clipPath id="${id}"><path d="${P.gap.clip}"/></clipPath><g clip-path="url(#${id})">${z.back + z.front}</g>` + P.gap.shade + P.rock + all(h) + z.hands + P.front + P.light); },
  COMES() { IZ.mood("hflame"); const t = 95.4, P = IH.home("COMES", t, {}), PL = IP.poolAt("COMES"), F = { kind: "flame", from: V.COMES.flame, a: 1 }, [mx, my] = V.COMES.hands, L = IL.pool({ ...PL, t });
    const a = HA.limb("offer", { from: [-120, 900], grip: [mx, my], bend: 1, k: 460, size: "man", sleeve: "tunic", cord: true, light: F }), g = HG.hag("REACH", { root: [1180, 760], k: 460, t, light: F, armR: { to: [mx, my - 10], hand: "laid" } }), to = HE.tooth({ x: 300, y: 1500, size: 150, len: .3, glow: 1 }), fl = HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1], size: 150, t });
    return wrap(P.back + L.floor + a.under + a.sleeve + all(g) + a.over + to.svg + fl.svg + P.front + L.dark + L.screen + P.light); },
});

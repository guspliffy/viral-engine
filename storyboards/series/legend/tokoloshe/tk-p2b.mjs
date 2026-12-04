// The Tokoloshe board, PART 2b: shots 19-24 (51.30-65.30 at 1x; posted 47.50-60.46). Typed from SHOT-SPEC.md lines 648-815 (+ header 589-645); D1-D7 win.
// Shot object contract + the kit K: header of tk.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// Own helpers only (nothing staged here that the spec did not decide). Builder-resolved details, listed in the delivery report:
//   - the pair is drawn flip:true (gogo's bed is the RIGHT bed: she faces screen-left, toward the gap / the girl); pair k (girl bend) maps to bend = 95 k (k .4 = the lib default 38);
//   - the girl's leap pose (yaw +80, no flip) is cross-faded into the flipped "caught" pair over 0.08 s at u 0.95; the leap path is solved from the pelvis (TP.joints), not from girlAt;
//   - the creature aims its eyes at a px with aim(): look [dx,dy] deg from the measured eye centre, 35 deg per full eye-to-target offset, clamped to +-35.
export const shots = [];
const push = (s) => shots.push(s);
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
const PI = Math.PI;
const eo = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 2;   // ease-out
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// camera between two crop boxes [x0,y0,x1,y1] (the specs give crops; the board's cam is z + centre): w in 0..1 already eased
const camBox = (a, b, w) => { const c = a.map((v, i) => v + (b[i] - v) * w); return { z: 1080 / (c[2] - c[0]), cx: (c[0] + c[2]) / 2, cy: (c[1] + c[3]) / 2 }; };
// the creature's look [dx,dy] (deg) toward a page px, from the measured eye centre of the same pose / options (look 0)
const aim = (K, pose, o, tgt, t) => { const m = K.TC.measure(pose, { ...o, look: [0, 0] }, t), e = m.eyes.reduce((a, q) => [a[0] + q[0] / m.eyes.length, a[1] + q[1] / m.eyes.length], [0, 0]), d = Math.hypot(tgt[0] - e[0], tgt[1] - e[1]) || 1;
  return [cl((tgt[0] - e[0]) / d * 35, -35, 35), cl((tgt[1] - e[1]) / d * 35, -35, 35)]; };
// place a figure so its pelvis lands on a px (D3's method: from the pose's own joints)
const byPelvis = (K, ch, p, a0, P) => { const j = K.TP.joints(ch, p, { ...a0, x: 0, y: 0 }).Jp.pelvis; return { ...a0, x: P[0] - j[0], y: P[1] - j[1] }; };
// the pair + the girl's stone in her R fist (the pair does not draw it): the girl's pose rebuilt exactly as pairInfo builds it (bend = o.bend ?? lib default)
const pairStone = (K, kind, o) => {
  const i = K.TP.pairInfo(kind, o), ch = K.TP.girl({ light: o.light, lampSide: o.lampSide, t: K.T });
  const p = K.TP.pose("girl", kind === "catch" ? "caught" : "held", K.T, { at: { yaw: kind === "catch" ? -75 : 70 }, bend: o.bend ?? (kind === "hold" ? 38 : 22) });
  return { ...i, stone: K.TP.held(ch, p, i.girlAt, { kind: "stone", hand: "R" }), ch, p };
};
// gogo's mouth: 1 while a word of line `id` is being said (smooth edges 0.05 s)
const talkAt = (K, id, t) => Math.max(0, ...K.LINE[id].words.map(([, a, b]) => K.clamp(Math.min((t - a + 0.05) / 0.05, (b + 0.05 - t) / 0.05))));
// camera offset (px, +down) of the jolts: [[u0, amp, dur]] ease-out down, and shakes [[u0, amp, dur]] (14 Hz, fading)
const jolt = (u, js = [], ss = []) => { let d = 0; for (const [u0, a, w] of js) if (u >= u0 && u < u0 + w) d += a * (1 - eo((u - u0) / w)); for (const [u0, a, w] of ss) if (u >= u0 && u < u0 + w) d += a * Math.sin(2 * PI * 14 * (u - u0)) * (1 - (u - u0) / w); return d; };
// ====================================================================== SHOT 19   51.30-54.30  (L18 at 51.45; the leap across the gap, the catch, the creature climbs her empty bed, drops)
const GX19 = 880;   // gogo's seat x: the spec's 788 puts her thigh over the void (the bed's inner edge is at x ~803); +92 puts the lap on the mattress (builder call, see NOTES)
const G19 = { x: 292, y: 1521, u: 6.2 }, CR19 = { x: 114, y: 1847, k: 9.5 };
const s19 = (u, x) => {
  const { K } = x, E = K.E, lin = K.lin, TP = K.TP, TC = K.TC, T = x.t, th = K.lerp(0.3, 0.4, lin(u / 3));
  const r = K.lay(K.TG, "GAP", { state: "LAMP", threat: th, bricksOut: 0, shutter: "open", wet: true });
  K.LK.mood(th);
  const po = { light: "LAMP", lampSide: -1, t: T }, gOpt = { x: GX19, y: 1521, u: 6.2, light: "LAMP", lampSide: -1, bedY: 96, slip: 1, t: T, flip: true };
  const gch = TP.girl(po), gogoCh = TP.gogo({ ...po, slip: 1 });
  const nLog = globalThis.__PROPLOG?.length, info = pairStone(K, "catch", gOpt);   // the catch anchors (lap = the girl's pelvis in gogo's arms)
  if (nLog != null) globalThis.__PROPLOG.length = nLog;   // item 3: this anchor-only stone is not drawn: drop its contact log (it paired with the flying stone in popJudge)
  const base = { u: 6.2, owner: "girl-leap" }, crouch = TP.pose("girl", "leap_crouch", T, { ground: 84 }), leapP = TP.pose("girl", "leap", T, {});
  const aCr = { ...G19, ...base }, P0 = TP.joints(gch, crouch, aCr).Jp.pelvis, P1 = info.lap;
  let girl = "", fist = [0, 0], pairOn = u >= 0.95;
  const s = lin((u - 0.30) / 0.65);                                   // leap progress 0.30-0.95
  if (u < 0.30) { girl = TP.drawFigure(gch, crouch, aCr) + TP.held(gch, crouch, aCr, { kind: "stone", hand: "R" }); fist = TP.joints(gch, crouch, aCr).Jp.gripR; }
  else {
    const pe = [K.lerp(P0[0], P1[0], E(s)), K.lerp(P0[1], P1[1], E(s)) - 120 * 4 * s * (1 - s)], p = K.mixPose(crouch, leapP, E(s / 0.35));
    const a = byPelvis(K, gch, p, { ...base, rot: p.at?.rot ?? 0 }, pe), fade = pairOn ? 0 : u > 0.87 ? 1 - (u - 0.87) / 0.08 : 1;
    fist = TP.joints(gch, p, a).Jp.gripR;
    if (fade > 0) { const st = TP.held(gch, p, a, { kind: "stone", hand: "R" }), lg = globalThis.__PROPLOG;
      if (lg?.length) lg[lg.length - 1].free = "thrown: the stone flies with the girl's leap (~960 px/s)";   // item 3: contactcheck PROP_POP exempts a flying prop
      girl = `<g opacity="${fade.toFixed(2)}">` + TP.drawFigure(gch, p, a) + st + `</g>`; }
  }
  let people;
  if (pairOn) { const q = pairStone(K, "catch", gOpt); fist = q.fist; people = q.svg + q.stone; }
  else {
    const gp = TP.pose("gogo", "catch", T, { seatY: 99 }), gogoSvg = TP.drawFigure(gogoCh, gp, { ...info.gogoAt, owner: "gogo" });
    people = gogoSvg + girl;
    if (u > 0.87) { const n2 = globalThis.__PROPLOG?.length, q = pairStone(K, "catch", gOpt), w = (u - 0.87) / 0.08; if (n2 != null) globalThis.__PROPLOG.length = n2; people += `<g opacity="${w.toFixed(2)}">` + q.svg + q.stone + `</g>`; }
  }
  // the creature: climbs her bed u 0-1.6, rakes u 1.6-1.9, drops u 1.9-2.05, then "stareup" (cross-faded in u 2.05-2.35)
  const cb = { view: "back", facing: -1, wet: 1, rim: "lamp", lamp: 0.6, light: -1, owner: "tok" }, ob = { x: CR19.x, y: CR19.y, k: CR19.k, ...cb };
  let cre;
  if (u < 1.90) {
    const lift = 14 * E(u / 1.6), rake = u > 1.6 ? 0.5 + 0.5 * Math.sin((u - 1.6) / 0.3 * PI * 2) : 0.2, mo = u >= 0.10 && u < 0.70 ? 1 : 0.3;
    const oo = { ...ob, lift, mouth: mo, hands: { n: { spread: 0.3 + 0.5 * rake, curl: 0.4 + 0.5 * (1 - rake) } } };
    cre = TC.body("climb", { ...oo, look: aim(K, "climb", oo, fist, T) }, T);
  } else {
    const oq = { x: 170, y: 1847, k: 9.5, view: "q3", facing: 1, wet: 1, rim: "lamp", lamp: 0.6, light: -1, shadow: true, owner: "tok", mouth: 0.3 };
    const w = E((u - 2.05) / 0.3), oc = { ...oq, look: aim(K, "crouch", oq, fist, T) }, os = { ...oq, mouth: 0, look: aim(K, "stareup", oq, fist, T) };
    cre = (w < 1 ? `<g opacity="${(1 - w).toFixed(2)}">` + TC.body("crouch", oc, T) + "</g>" : "") + (w > 0 ? `<g opacity="${w.toFixed(2)}">` + TC.body("stareup", os, T) + "</g>" : "");
  }
  { const gj = TP.joints(gogoCh, TP.pose("gogo", "catch", T, { seatY: 99 }), info.gogoAt).Jp; K.face(gj.head[0], gj.head[1], 80); }
  return K.page(K.compose(r, people + cre, ""));
};
push({ id: "19", at: 51.30, end: 54.30, fn: s19, cap: cap(690, "She jumped to gogo's bed.|The one it couldn't climb."),
  cam: (u, x) => camBox([0, 0, 1080, 1920], [120, 200, 1020, 1800], x.K.E(u / 3)) });

// ====================================================================== SHOTS 20-22, 24: GOGO-LOW (floor level, bed side, k 7): the pair "hold" seated mid-bed, the creature in front
const HOLD = { x: 640, y: 1800, u: 7, light: "LAMP", lampSide: 1, bedY: 96, slip: 1, flip: true };   // flip: both faces toward screen-left (spec: "if the pair draws them facing away, set flip:true")
const CRE = { x: 560, y: 1880, k: 9 };
// the "jump" lift whose lowest hand lands at y 1300 (spec 20: peak claw tip y 1300 +-10): bisected once from TC.measure, deterministic
let LPK = null;
const lpk = (K) => { if (LPK != null) return LPK; let lo = 0, hi = 15;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, h = K.TC.measure("jump", { ...CRE, view: "q3", facing: 1, lift: m }, 0).hands; (Math.min(...h.map((q) => q[1])) > 1300 ? lo = m : hi = m); }
  return (LPK = (lo + hi) / 2); };
const gogoLow = (K, o, T) => { const th = o.threat; return K.lay(K.TG, "GOGO-LOW", { state: o.state ?? "LAMP", threat: th, bricksOut: o.bricksOut ?? 0, window: true, wet: true }); };

// ====================================================================== SHOT 20   54.30-57.90  (L19 gogo; the creature jumps three times, a hand short of the hem)
const J20 = [0.20, 1.30, 2.40];
const s20 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC;
  const r = gogoLow(K, { threat: 0.4 }, T), pi = pairStone(K, "hold", { ...HOLD, t: T, talk: talkAt(K, "L19", T) });
  // jump envelope: lift 0 -> peak (E, 0.35 s) -> 0 (gravity, 0.40 s); the near hand is slapped at the peak (the "jump" pose); crouch between jumps
  let air = null; for (const t0 of J20) if (u >= t0 && u < t0 + 0.75) air = u - t0;
  const base = { ...CRE, view: "q3", facing: 1, wet: 1, rim: "lamp", lamp: 0.5, light: 1, owner: "tok" };
  let cre;
  if (air != null) { const L = lpk(K), lift = air < 0.35 ? L * E(air / 0.35) : L * (1 - ((air - 0.35) / 0.40) ** 2), o = { ...base, lift: Math.max(0, lift), mouth: Math.abs(air - 0.35) < 0.08 ? 0.3 : 0 };
    cre = TC.body("jump", { ...o, look: aim(K, "jump", o, pi.fist, T) }, T); }
  else { const o = { ...base, shadow: true, mouth: 0 }; cre = TC.body("crouch", { ...o, look: aim(K, "crouch", o, pi.fist, T) }, T); }
  const gj = K.TP.joints(K.TP.gogo({ light: "LAMP", lampSide: 1, slip: 1, t: T }), K.TP.pose("gogo", "hold", T, { seatY: 99 }), pi.gogoAt).Jp; K.face(gj.head[0], gj.head[1], 90);
  K.face(pi.girlAt.x, pi.girlAt.y - 300, 80);
  return K.page(K.compose(r, pi.svg + pi.stone + cre, ""));
};
push({ id: "20", at: 54.30, end: 57.90, fn: s20, cap: cap(420, "Hold that stone, child.|It will do anything|to get it back."),
  cam: (u) => ({ z: 1.012, cx: 540, cy: 960 - jolt(u, [[0.55, 6, 0.12], [2.75, 6, 0.12]]) }) });

// ====================================================================== SHOT 21   57.90-59.50  (L20; it stops, stares up; the head turns to the foot leg at the end)
const s21 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC, bend = 95 * K.lerp(0.4, 0.55, K.lin(u / 1.6));
  const r = gogoLow(K, { threat: 0.5 }, T), pi = pairStone(K, "hold", { ...HOLD, t: T, bend });
  const o = { ...CRE, view: "q3", facing: 1, wet: 1, rim: "lamp", lamp: 0.5, light: 1, mouth: 0, shadow: true, owner: "tok" }, tc = T + 0.25;   // tc: +0.25 s puts the lib's 3.5 s blink at u 0.7
  const a0 = aim(K, "stareup", o, pi.fist, tc), w = E((u - 1.2) / 0.4), look = [K.lerp(a0[0], -25, w), K.lerp(a0[1], 18, w)];
  const cre = TC.body("stareup", { ...o, look }, tc);
  const gj = K.TP.joints(K.TP.gogo({ light: "LAMP", lampSide: 1, slip: 1, t: T }), K.TP.pose("gogo", "hold", T, { seatY: 99 }), pi.gogoAt).Jp; K.face(gj.head[0], gj.head[1], 90);
  return K.page(K.compose(r, pi.svg + pi.stone + cre, ""));
};
push({ id: "21", at: 57.90, end: 59.50, fn: s21, cap: cap(240, "Then it stopped|jumping."),
  cam: (u, x) => camBox([0, 0, 1080, 1920], [80, 280, 1000, 1916], x.K.lin(u / 1.6)) });

// ====================================================================== SHOT 22   59.50-61.90  (L21; the creature drags a brick out from under gogo's bed; the corner sinks)
// bricksOut 1 = the bed rotates by -atan(10.5 u / 195 u) about (X0 + 195 k, 1800 - 21 k) = (1535, 1653); the pair + the held things rotate with it (the lurch)
const BED_PIV = [1535, 1653], bedAng = (n) => -Math.atan2(n * 10.5, 195) * 180 / PI;
const lurch = (u, u0, w = 0.25) => { const q = Math.max(0, (u - u0) / w); return q >= 1 ? 1 : 1 - (1 - q) * (1 - q); };   // 0 -> 1 ease-out, a drop (no overshoot)
const s22 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC, TS = K.TS, lin = K.lin, down = u >= 1.60;
  const r = gogoLow(K, { threat: 0.85, state: "DARK", bricksOut: down ? 1 : 0 }, T);
  // the pair, thrown sideways at the lurch: rotated with the bed (3 deg) + a 14 px shove away from the foot corner that settles over 0.4 s
  const pi = pairStone(K, "hold", { ...HOLD, t: T, drop: 31, talk: talkAt(K, "L21", T) }), lw = down ? lurch(u, 1.60) : 0, shove = down ? 14 * (1 - E((u - 1.60) / 0.4)) : 0;
  const pair = `<g transform="translate(${(shove).toFixed(1)} 0) rotate(${(bedAng(1) * lw).toFixed(2)} ${BED_PIV[0]} ${BED_PIV[1]})">${pi.svg + pi.stone}</g>`;
  // the creature: grip 0-0.6, drag 0.6-2.4 (origin backs 100 px to the right 0.6-1.6: the hands drag the brick out), stumbles 15 u back 1.6-1.9
  const stick = u < 1.0 ? lin((u - 0.6) / 0.4) * 0.40 : u < 1.08 ? 0.40 : 0.40 + 0.60 * lin((u - 1.08) / 0.52), back = down ? 100 + 15 * 9 * E((u - 1.6) / 0.3) : 100 * stick;
  const pose = u < 0.6 ? "grip" : "drag", ob = { x: 370 + back, y: 1880, k: 9, view: "side", facing: -1, wet: 1, rim: "lamp", lamp: 0.4, light: 1, owner: "tok", shadow: true };
  const mh = TC.measure(pose, ob, T).hands, hm = [(mh[1][0] + mh[2][0]) / 2, (mh[1][1] + mh[2][1]) / 2];
  // brick: starts exactly on the painted top course of the foot leg (k 7, base (162, 1742): a patch hides the painted one), then follows the hooked near hands
  // (computed from measure().hands; k grows 7 -> 8.5 as it comes toward the lens), is released at u 1.3 and lands flat where the view paints its loose brick (520, 1800) at u 1.6
  const w = pose === "grip" ? lin(u / 0.6) : 1, rel = E((u - 1.3) / 0.3), kk = K.lerp(7, 8.5, E(w)) * (1 - rel) + 7 * rel;
  const bx = K.lerp(K.lerp(170, hm[0], E(w)), 520, rel), by = K.lerp(K.lerp(1726.5, hm[1] + 6, E(w)), 1800, rel);
  // before the lurch the view's painted top brick under the foot leg is cut out of r.back (clip hole) and filled with the same plain wall/earth taken 190 px to the right (no patch)
  const HX = 170, HY = 1800 - 21 * 7, holeD = `M${HX - 100} ${HY - 4}H${HX + 100}V${HY + 76}H${HX - 100}Z`, rb = r.back;
  if (!down) r.back = `<defs><clipPath id="hole22o"><path clip-rule="evenodd" d="M-3000 -3000H5000V5000H-3000Z ${holeD}"/></clipPath><clipPath id="hole22i"><path d="${holeD}"/></clipPath></defs><g clip-path="url(#hole22o)">${rb}</g><g clip-path="url(#hole22i)"><g transform="translate(-190 0)">${rb}</g></g>`;
  const brick = TS.prop("brick", down ? 520 : bx, down ? 1800 : by, down ? 7 : kk, { pose: down ? "flat" : "edge" });
  const fist = pi.fist, look = u < 1.7 ? aim(K, pose, ob, [bx, by - 40], T) : aim(K, pose, ob, [fist[0], fist[1]], T);
  const cre = TC.body(pose, { ...ob, mouth: 0, look }, T);
  const gj = K.TP.joints(K.TP.gogo({ light: "LAMP", lampSide: 1, slip: 1, t: T }), K.TP.pose("gogo", "hold", T, { seatY: 99 }), pi.gogoAt).Jp; K.face(gj.head[0], gj.head[1], 90);
  return K.page(`` + K.compose(r, pair + brick + cre, ""));
};
push({ id: "22", at: 59.50, end: 61.90, fn: s22, cap: cap(420, "And started pulling|out the bricks."),
  cam: (u, x) => { const b = camBox([0, 0, 1080, 1920], [60, 107, 1020, 1813], x.K.E((u - 1.9) / 0.5)), z = Math.max(1.02, b.z);
    return { z, cx: b.cx, cy: b.cy - jolt(u, [[1.60, 10, 0.15]], [[1.75, 4, 0.25]]) }; } });

// ====================================================================== SHOT 23   61.90-63.10  (silent; GOGO-X macro: the girl's eyes go from the stone to the window; the claw still hooked on the blanket)
// girl "eyes_stone" {k}: 0 eyes on the fist .. 1 on the window; placed (yaw -40, u 20) so her head centre (mean of faceAt top + chin, k 0) = (830, 1000); the R fist then lands where the pose puts it
// (printed by SHOT23=1 against the spec's (620, 1380)); one placement for the whole shot (k only moves the head and eyes)
const FACE23 = [830, 1000];
const place23 = (K, T) => {
  const ch = K.TP.girl({ light: "LAMP", lampSide: 1, t: T }), a0 = { x: 0, y: 0, u: 20, yaw: -40, owner: "girl" }, p0 = K.TP.pose("girl", "eyes_stone", T, { k: 0 }), f = K.TP.faceAt(ch, p0, a0);
  const c = [(f.top[0] + f.chin[0]) / 2, (f.top[1] + f.chin[1]) / 2], at = { ...a0, x: FACE23[0] - c[0], y: FACE23[1] - c[1] };
  return { ch, at, fist: K.TP.joints(ch, p0, at).Jp.gripR };
};
const s23 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TP = K.TP, TC = K.TC, k = E((u - 0.5) / 0.3);
  const r = K.lay(K.TG, "GOGO-X", { state: "DARK", threat: 0.9 });
  const { ch, at, fist } = place23(K, T);
  if (process.env.SHOT23) console.log("shot23 fist", fist.map(Math.round), "target 620,1380; at", at.x.toFixed(1), at.y.toFixed(1));
  const pose = { ...TP.pose("girl", "eyes_stone", T, { k }), breath: 0.5 + 0.5 * Math.sin(2 * PI * 2.5 * u) };   // breath fast, 2.5 Hz
  const g = TP.joints(ch, pose, at).Jp.gripR, tight = 1 - 0.03 * K.clamp((u - 0.1) / 0.1);                         // the fist tightens at u 0.1 (0.97, 0.1 s)
  const stone = `<g transform="translate(${g[0].toFixed(1)} ${g[1].toFixed(1)}) scale(${tight.toFixed(3)}) translate(${(-g[0]).toFixed(1)} ${(-g[1]).toFixed(1)})">${TP.held(ch, pose, at, { kind: "stone", hand: "R" })}</g>`;
  const girl = TP.drawFigure(ch, pose, at) + stone;
  const fc = TP.faceAt(ch, pose, at); K.face((fc.top[0] + fc.chin[0]) / 2, (fc.top[1] + fc.chin[1]) / 2, 120);
  // the claw hooked on the blanket edge at the lower left: curl .8 -> 1 at u 0.6 (the next brick coming)
  const claw = TC.hand({ x: 120, y: 1500 }, { k: 20, rot: -80, spread: 0.3, curl: K.lerp(0.8, 1, E((u - 0.6) / 0.15)), vis: 1, glint: 1, wet: 1, lamp: 0.4, light: 1, owner: "tok" }, T);
  return K.page(K.compose(r, girl + claw, ""));
};
push({ id: "23", at: 61.90, end: 63.10, fn: s23, cap: null,
  cam: (u, x) => ({ z: x.K.lerp(1, 1.03, x.K.lin(u / 1.2)), cx: 540, cy: 960 - 28 * x.K.lin(u / 1.2) }) });

// ====================================================================== SHOT 24   63.10-65.30  (L22; the second brick, the corner drops to 6 deg, gogo's hand slips over the edge, the claw reaches for it)
// view bricksOut 1 -> 2 at u 1.30; the pair "hold" (rotated with the bed, 3 deg) u 0-1.30, then gogo hand_edge + the girl "held" (bed 6 deg); creature "drag" 0-1.40 at (370, 1880), "reach" 1.40-2.2 at (470, 1880)
// creature near hand = measure().hands[2]. OPEN: the spec's reach path (520,1500) -> (330,1330) from origin (470,1880) is 61 u up; the "reach" pose's near arm tops out near y 1600 at k 9
// (probed: w [-22,40,5] -> tip (250,1601)), so the near-arm wrist target w goes from the pose default [-22,3,5] to [-22,40,5] (E, u 1.40-2.20): the highest the rig reaches.
const climb24 = (K, u) => { const e = K.E((u - 1.40) / 0.80), ky = K.lerp(40, 66, e);
  return { x: K.lerp(470, 646, e), y: 1880, k: K.lerp(9, 8.5, e), view: "side", facing: -1, wet: 1, rim: "lamp", lamp: 0.4, light: 1, owner: "tok", shadow: true, mouth: 0, hands: { n: { w: [-8.8, ky, 4] }, f: { w: [-8.8, ky - 1, -5] } } }; };
const s24 = (u, x) => {
  const { K } = x, E = K.E, T = x.t, TC = K.TC, TS = K.TS, TP = K.TP, lin = K.lin, two = u >= 1.30;
  const r = gogoLow(K, { threat: 0.95, state: "DARK", bricksOut: two ? 2 : 1 }, T);
  // before the drop the view's last painted course under the foot leg is cut out (clip hole, plain wall/earth from 170 px right): brick 2 is the creature's prop
  const HX = 170, HY = 1800 - 10.5 * 7, holeD = `M${HX - 90} ${HY - 4}H${HX + 90}V1804H${HX - 90}Z`, rb = r.back;
  if (!two) r.back = `<defs><clipPath id="hole24o"><path clip-rule="evenodd" d="M-3000 -3000H5000V5000H-3000Z ${holeD}"/></clipPath><clipPath id="hole24i"><path d="${holeD}"/></clipPath></defs><g clip-path="url(#hole24o)">${rb}</g><g clip-path="url(#hole24i)"><g transform="translate(-170 0)">${rb}</g></g>`;
  // the people, rotated with the bed: 3 deg (bricksOut 1) -> 6 deg at the drop (ease-out 0.25 s)
  const pi = pairStone(K, "hold", { ...HOLD, t: T, drop: 31 }), lw = lurch(u, 1.30), ang = bedAng(1) + (bedAng(2) - bedAng(1)) * lw;
  const gj = TP.joints(TP.gogo({ light: "LAMP", lampSide: 1, slip: 1, t: T }), TP.pose("gogo", "hand_edge", T, { seatY: 99 }), pi.gogoAt).Jp;
  // gogo's hand px (rotated with the bed by the angle at the end of the lurch)
  const rr = (p, a) => { const c = Math.cos(a * PI / 180), s = Math.sin(a * PI / 180), dx = p[0] - BED_PIV[0], dy = p[1] - BED_PIV[1]; return [BED_PIV[0] + dx * c - dy * s, BED_PIV[1] + dx * s + dy * c]; };
  const gHand = rr(gj.gripR, ang);
  const creTip = u >= 1.40 ? K.TC.measure("climb", climb24(K, u), T).hands[1] : null;   // the creature's near claw tip (page px)
  let people;
  if (!two) people = pi.svg + pi.stone;
  else {
    const gch = TP.gogo({ light: "LAMP", lampSide: 1, slip: 1, t: T }), w = E((u - 1.30) / 0.25), hold = TP.pose("gogo", "hold", T, { seatY: 99 }), edge = TP.pose("gogo", "hand_edge", T, { seatY: 99 });
    const gp = K.mixPose(hold, edge, w); gp.expr = { ...(gp.expr ?? {}), open: 1.1, brow: 1 };
    // item 2: from u 1.40 the girl's head + eyes follow the creature's claw tip (the group is drawn rotated by ang, so the target is rotated back by -ang)
    let gl = pi.p;
    if (creTip) { const t0 = rr(creTip, -ang), hd = [pi.girlAt.x, pi.girlAt.y - 250]; gl = { ...pi.p, lookAt: t0, expr: { ...(pi.p.expr ?? {}), look: K.clamp((t0[0] - hd[0]) / 400, -1, 1) * -1, lookY: K.clamp((t0[1] - hd[1]) / 400, -1, 1) } }; }
    people = TP.drawFigure(gch, gp, { ...pi.gogoAt, only: ["far", "core"] }) + TP.drawFigure(pi.ch, gl, pi.girlAt) + pi.stone + TP.drawFigure(gch, gp, { ...pi.gogoAt, only: ["near"] });
  }
  const pair = `<g transform="rotate(${ang.toFixed(2)} ${BED_PIV[0]} ${BED_PIV[1]})">${people}</g>`;
  // creature
  let cre, bxy = [170, 1800], kk = 7, brick = "";
  const stick = u < 0.10 ? 0 : u < 0.36 ? 0.40 * lin((u - 0.10) / 0.26) : u < 0.44 ? 0.40 : 0.40 + 0.60 * lin((u - 0.44) / 0.86), back = 100 * Math.min(1, stick);
  if (u < 1.40) {
    const pose = u < 0.10 ? "grip" : "drag", ob = { x: 370 + back, y: 1880, k: 9, view: "side", facing: -1, wet: 1, rim: "lamp", lamp: 0.4, light: 1, owner: "tok", shadow: true };
    const mh = TC.measure(pose, ob, T).hands, hm = [(mh[1][0] + mh[2][0]) / 2, (mh[1][1] + mh[2][1]) / 2], w = pose === "grip" ? lin(u / 0.10) : 1, rel = E((u - 1.10) / 0.2);
    kk = K.lerp(7, 8.5, E(w)) * (1 - rel) + 7 * rel; bxy = [K.lerp(K.lerp(170, hm[0], E(w)), 688, rel), K.lerp(K.lerp(1800, hm[1] + 6, E(w)), 1800, rel)];
    cre = TC.body(pose, { ...ob, mouth: 0, look: aim(K, pose, ob, [bxy[0], bxy[1] - 40], T) }, T);
    brick = u < 1.30 ? TS.prop("brick", bxy[0], bxy[1], kk, { pose: rel >= 1 ? "flat" : "edge" }) : TS.prop("brick", 688, 1800, 7, { pose: "flat" });
  } else {
    // FIX-ROUND-3 item 1 (director): the "reach" pose tops out ~300 px short, so from u 1.40 the creature is the "climb" pose (both hands hooked high, view side, facing -1) at k 8.5,
    // origin x 470 -> 646 (E) so its near claw tip ends at (513, 1281) = within 6 px of gogo's hand_edge fingertip (514, 1287); the hook rises w y 40 -> 66 (tip ~1500 -> 1281, the spec's start height).
    // The drag pose is cross-faded into it over u 1.40-1.55.
    const cf = E((u - 1.40) / 0.15), o2 = climb24(K, u), oc = { ...o2, hands: undefined };
    const od = { ...oc, x: 470, k: 9 };
    cre = (cf < 1 ? `<g opacity="${(1 - cf).toFixed(2)}">` + TC.body("drag", { ...od, look: aim(K, "drag", od, gHand, T) }, T) + "</g>" : "") + `<g opacity="${cf.toFixed(2)}">` + TC.body("climb", { ...o2, look: aim(K, "climb", o2, gHand, T) }, T) + "</g>";
    brick = TS.prop("brick", 688, 1800, 7, { pose: "flat" });
    if (process.env.SHOT24 && u > 2.15) console.log("shot24 tip", creTip.map(Math.round), "gogo hand", gHand.map(Math.round));
  }
  K.face(gj.head[0], gj.head[1], 90);
  return K.page(K.compose(r, pair + brick + cre, ""));
};
push({ id: "24", at: 63.10, end: 65.30, fn: s24, cap: cap(350, "One... then|another."),
  cam: (u, x) => { const b = camBox([6.4, 11.2, 1073.6, 1908.8], [100, 180, 1000, 1780], x.K.E((u - 1.5) / 0.7));
    return { z: b.z, cx: b.cx, cy: b.cy - jolt(u, [[1.30, 16, 0.18]], [[1.48, 5, 0.30]]) }; } });

// Teke Teke: THE FILM, part B: shots 16-32 (composer SB, Opus 5.6, 22 Dec 2026). Truth: SHOT-SPEC.md part B + briefs/S0-notes.md. Used by CLIP/s2.mjs; proof + gate board: CLIP/proof/scene-b.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-tt-scene-b.mjs";     B.draw(shot 16..32, t, x) -> the whole frame body (x = the kit of CLIP/board.mjs)
//   One function per framing, each takes a plain STATE (numbers, good defaults) and returns svg in the right layer order:
//     HALL GRAN MIKA2 DOOR BOLTA BOLTB (hall) | ROOM TWO SHADOW ALONEM ALONEH CLIMBA WALL (room) | UNDER (under the table)
//   state: { t, cam: [z, [px, py], [dx, dy]], mika / hana / gran: head options (yaw, pitch, roll, expr, look, talk, blink, tear ...), + what the framing's own header line names }
//   SHOT[n](q, x) = the motion of shot n: q = seconds after x.t0; times of words come from x, never typed. Pure functions of (t, x).
import * as TT from "./legend-tt-look.mjs"; import * as TP from "./legend-tt-plan.mjs"; import * as TH from "./legend-tt-home.mjs";
import * as H from "./folklore/cast/tt-half.mjs"; import { mikaHead, hanaHead, blinkAt, girlBody, neckAt, feet } from "./folklore/cast/tt-girls.mjs"; import { granHead, granBody } from "./folklore/cast/tt-gran.mjs"; import { scarf, cloth } from "./folklore/cast/tt-scarf.mjs";
import { quilt } from "./legend-tt-home-kit.mjs";
const { M, E, lerp, clamp, mix, hash } = TT, V = TP.VIEWS, D = Math.PI / 180;
// ---------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, t) => sm((t - a) / (b - a)), F = 1 / 30;
// keyed value: [[time, value], ...], eased between; with over > 0 a small overshoot that settles
const ky = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], sm((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const kick = (t, t0, dur = .5, hz = 3) => t < t0 || t > t0 + dur ? 0 : Math.sin((t - t0) * hz * 6.283) * (1 - (t - t0) / dur) ** 2;   // a push that dies
const ex = (from, to, u) => u <= 0 ? from : u >= 1 ? to : { from, to, u: sm(u) };
const mv = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const g = (tr, s) => `<g transform="${tr}">${s}</g>`, wrap = (s, body) => g(TP.cam(...(s.cam ?? [1])), body);
const rot = (a, x, y) => `rotate(${Math.round(a * 100) / 100} ${Math.round(x)} ${Math.round(y)})`;
const path = (P) => "M" + P.map((p) => p.map((v) => Math.round(v)).join(" ")).join("L") + "Z", soft = (P, f, op = 1, mul = 0) => `<path d="${TT.smoothPath(P, true, .5)}" fill="${f}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${mul ? ' style="mix-blend-mode:multiply"' : ""}/>`;
const HURT = { name: "uneasy", wet: 1, ms: -1.15, mo: .034, mw: .86, low: .16, open: .9, bi: .066, bo: -.036, bl: .6 };   // crying but never angry in three-quarter view
// ---------- people. pose + head in one call; the caller lays the layers
const NONE = { none: true };
function girl(pose, st, h = {}) { const b = girlBody("mika", pose, st), hd = mikaHead({ ...b.at.headAt, t: st.t, rim: st.rim, ...h, x: b.at.headAt.x + (h.dx ?? 0) * st.k, y: b.at.headAt.y + (h.dy ?? 0) * st.k, roll: b.at.headAt.roll + (h.roll ?? 0) }); return { b, h: hd, neck: b.at.neck }; }
function half(pose, st, h = {}) { const b = H.halfBody("hana", pose, st), a = b.at.headAt, s = st.stage, hd = hanaHead({ ...a, t: st.t, stage: s, rim: st.rim, ...h, x: (h.x ?? a.x) + (h.dx ?? 0) * st.k, y: (h.y ?? a.y) + (h.dy ?? 0) * st.k, roll: (h.x === undefined ? a.roll : 0) + (h.roll ?? 0) }), nk = H.neckOf(b.at.neckRoot, hd.at.neckTop, st.k, { who: "hana", stage: s, talk: h.talk, t: st.t }); return { b, h: hd, nk, neck: b.at.neck, C: (x) => H.above(x, b.at.clipY) }; }

// ============================== WALL (31 b, 32): the last picture
// st: push 1..0 (Mika still slides back) | arrive 0..1 (Hana drags herself in) | arm 0..1 (her far arm comes round) | sc { state, u } | reach 0..1 (her hand on its way to the ankle) + shut 0..1 | shade 0..1 (Grandma's shadow on the mats)
export function WALL(s) {
  const t = s.t, W = V.WALL, k = W.heads.mika.k, a = s.arrive ?? 1, S = TH.home("WALL", t, { paper: s.paper }), rimM = TH.rimFrom("WALL", 300), rimH = TH.rimFrom("WALL", 800), ax = (1 - a) * 560, px = ky(s.push ?? 0, [[0, 0], [1, 60]]);
  const m = girl("wall", { x: W.heads.mika.x + px, y: W.heads.mika.y + (s.push ?? 0) * 34, k, t, ankle: [W.ankle.x + px * .6, W.ankle.y], push: s.push ?? 0, shake: s.shake ?? .5, rim: rimM, breath: s.breath ?? 1, lean: s.leanM ?? 0 }, { yaw: 22, expr: "uneasy", blink: blinkAt(t, 1), ...s.mika });
  const B = { x: W.belt.x + ax, y: W.belt.y }, r = s.reach ?? 1, an = W.ankle, w1 = [an.x + 96, an.y - 46], w0 = [B.x - 160 - 60 * a, B.y + 160], w = s.reach === undefined ? w1 : [lerp(w0[0], w1[0], sm(r)), lerp(w0[1], w1[1], sm(r)) - Math.sin(Math.PI * clamp(r)) * 70], hh = (p) => [(p[0] - B.x) / k, (p[1] - B.y) / k];
  const arm = s.arm ?? 1, fw = mv([-1.05, -.5], [-1.72, -1.62], sm(arm)), fe = mv([-.5, -.95], [-.62, -1.42], sm(arm));
  const h = half("side", { x: B.x, y: B.y, k, t, stage: 3, rim: rimH, near: { hand: r > .985 ? false : "gripOpen", ang: 112 + 30 * (1 - r), wr: hh(w), sh: [-.62, -1.78], ...(s.near ?? {}) }, far: { el: fe, wr: fw }, sheet: { to: [1240 + ax, 1560], floor: 1500 }, lean: s.leanH ?? 0 }, { x: W.heads.hana.x + ax, y: W.heads.hana.y + (1 - a) * 90, yaw: -30, expr: "calmKind", ...s.hana });
  const gr = r > .985 ? H.grip({ ...an, k }, { who: "hana", stage: 3, wrist: h.b.at.wristL, open: 1 - (s.shut ?? 1) }) : { under: "", over: "" };
  const o = s.sc ?? { state: "two" }, own = o.state === "through" ? scarf("one", { neck: m.neck, t, seed: 3, end: { len: .7, lean: .1, side: 1 } }) : null, sc = scarf(o.state, { a: o.state === "two" ? m.neck : h.neck, b: o.state === "two" ? h.neck : m.neck, t, seed: 1, frost: .3, u: o.u, sag: o.sag, hand: o.hand, endA: o.endA, endB: o.endB, past: s.past });
  let sh = ""; if (s.shade) { const u = sm(s.shade), q = (d, v) => [lerp(-60, 700, d * u), 1350 + 330 * d * u + v * (150 + 90 * d * u)]; sh = soft([q(0, -.5), q(.5, -.42), q(.68, -.62), q(.78, -.3), q(.9, -.34), q(1, 0), q(.92, .36), q(.79, .3), q(.7, .66), q(.5, .5), q(0, .6)], S.at.paper.tint, .78 * Math.min(1, s.shade * 3), 1); }
  return wrap(s, S.back + sh + h.b.back + sc.back + m.h.back + h.h.back + gr.under + m.b.back + m.b.front + h.b.front + h.nk + (own ? own.back + own.front : "") + sc.front + h.h.front + m.h.front + m.b.hands + H.frostHand({ ...an, x: an.x + px * .6, k, r: .13 }) + h.b.hands + gr.over + S.front + (s.extra ?? "") + S.light);
}

// ============================== CLIMB a (31): over Mika's shoulder, Hana comes over the table at us
// st: u 0..1 (climb: .24 elbow, .38 elbow, .45 chest, .7 belt, 1 sheet) | fwd (hh nearer) | drag 0..1 (how far the sheet has come over the wood) | roll [px, px, px] + fall (the tangerines) | tip 0..1 (cup) | m (Mika's back, shrinks away)
export function CLIMBA(s) {
  const t = s.t, k = 366, T0 = { x0: 150, x1: 930, y: 1190 }, u = s.u ?? 1, fwd = sm((u - .4) / .6) * (s.fwd ?? .42), X = 372 - 52 * sm((u - .5) / .5), Y0 = 1268, Y = Y0 + fwd * k, rim = TH.rimFrom("CLIMB", 420), S = TH.home("CLIMB", t, { frame: "a", bulge: s.bulge ?? 0, bulgeX: X + 40, things: true, bowl: false, loose: false, cupU: .84 });
  const spine = [[0, -1.2], [.28, -1.36], [.6, -1.28], [.86, -.98], [1.0, -.58]], bx = X + 1.0 * k, by = Y - .58 * k, dg = s.drag ?? 1, low = 420 * (1 - sm((u - .42) / .26));
  const h = half("climb", { x: X, y: Y0, k, t, stage: 3, u, rise: s.rise ?? .3, edge: T0.y, forward: s.fwd ?? .42, rim, spine, w: [.46, .5, .44, .34, .33], tap: s.tap, tapArm: s.tapArm, lean: s.lean, near: { el: [-.86, 0], wr: [-.44, -.04] }, far: { el: [.78, -.02], wr: [.44, -.05] }, sheet: { to: [bx + 330, lerp(T0.y + 40, Y - 66, dg) + low], floor: lerp(T0.y + 60, Y - 40, dg) + low, wide: 96, wide2: 122 } }, { yaw: 0, expr: "calmKind", ...s.hana });
  const sc = scarf("one", { neck: h.neck, t, seed: 2, frost: .8, end: NONE });
  const cup = S.at.cup, mid = S.mid; let tg = ""; (s.roll ?? [0, 0, 0]).forEach((d, i) => { const p0 = [[250, 1330], [640, 1400], [330, 1462]][i], f = s.fall?.[i] ?? 0, z = 84 + d * .07 + f * 20; tg += TH.tangerine({ x: p0[0] + d * [-.5, .42, -.18][i], y: p0[1] + d * [.86, .9, .98][i] + f * f * 700, k: z, ang: TH.rollAng(d, z) * [-1, 1, -1][i], shadow: f <= 0, seed: 3 + i, leaf: i === 1 }); });
  let band = ""; const mk = s.back === false ? "" : (() => { const q = s.mk ?? 0, b = girlBody("mika", "door", { x: 960 + q * 190, y: 1560 + q * 60, k: 560, t, turn: 0, near: { hide: true }, far: { hide: true }, lean: 4 + q * 6, rim: { side: -1, col: E.rimWarm, a: .8 } }), hd = mikaHead({ ...b.at.headAt, yaw: -152, t, shake: 0, rim: { side: -1, col: E.rimWarm, a: .9 } }), z = scarf("one", { neck: b.at.neck, t, seed: 1, end: NONE }), n = b.at.neck; band = cloth([[h.neck.x + 10, Math.min(h.neck.y + 80, T0.y + 4)], [h.neck.x + 70, Math.max(h.neck.y + 210, 1330)], [h.neck.x + 190, 1540 + 40 * u], [n.x - 300, 1610 + 30 * u], [n.x - 170, n.y + 40], [n.x - 60, n.y + 60]], { k }); return b.back + b.front + z.back + z.front + hd.back + hd.front; })();
  const body = h.b.back + h.C(h.h.back) + h.b.front + band + h.C(h.nk + sc.back + sc.front + h.h.front) + h.b.hands;
  return wrap(s, S.back + mid + body + tg + S.front + (s.dim === false ? "" : "") + mk + S.light);
}

// ============================== CLIMB a, second picture (31, last 1.1 s of a): what Mika sees when Hana's face is already past us: her back, the belt, and behind the belt only the flat blue sheet, straight back over the wood
// p = seconds since the cut inside the shot. The table is a plane in perspective: depth z = 1 at the far edge, smaller = nearer; everything on the sheet is typed in z, so it slides with her
export function CLIMBB({ t, p, hit = 0 }) {
  const yb = ky(p, [[0, 1300], [.2, 1372], [.32, 1376], [.56, 1545], [.68, 1552], [.98, 1716]]), Z = (y) => 1 / (1 + .72 * (y - 1190) / 450), Yz = (z) => 1190 + 450 * (1 / z - 1) / .72, z0 = Z(yb), ze = z0 + .345 + .03 * (1 - ss(.7, 1, p)), cx = 560, hw = 118, q = (v, z) => [cx + (v * hw + 16 * (z - .7)) / z, Yz(z)], zf = Math.min(1, ze), end = ze < 1, S = TH.home("CLIMB", t, { frame: "a", bulge: 0, things: false, bowl: false, loose: false });
  const L = (P, w, c, op = 1) => `<path d="${path(P).slice(0, -1)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`, tear = end ? [-1, -.72, -.5, -.2, .05, .4, .62, 1].map((v, i) => q(v, ze + [0, -.02, .012, -.026, .01, -.014, .014, -.01][i])) : [q(-1, 1), q(1, 1)], edge = [...tear, q(1, z0 - .03), q(-1, z0 - .03)], id = TT.uid("cb");
  let g2 = soft([q(-.6, z0), q(-.55, Math.min(1, z0 + .13)), q(-.3, Math.min(1, z0 + .13)), q(-.25, z0)], mix(M.sheetL, "#ffffff", .3), .5) + `<path d="${path([q(.42, zf), q(1, zf), q(1, z0 - .03), q(.7, z0 - .03)])}" fill="${M.sheetD}" opacity=".5"/>`;
  for (let i = 0; i < 9; i++) { const z = ze - .035 - i * .052; if (z > 1 || z < z0 - .03) continue; const w = 5 / z; g2 += L([q(-1, z), q(1, z)], w, M.sheetDD, .8) + L([q(-1, z + .006), q(1, z + .006)], w * .7, M.sheetL); }
  for (const v of [-.34, .34]) g2 += L([q(v, zf), q(v, z0)], 6.5, M.sheetDD, .8) + L([q(v - .03, zf), q(v - .03, z0)], 4.5, M.sheetL);
  for (const v of [-1, 1]) g2 += L([q(v * .84, zf), q(v * .84, z0)], 3.5, M.sheetDD);
  let ey = ""; for (let i = 0; i < 9; i++) { const z = ze - .061 - i * .052; if (z > .99 || z < z0 + .01) continue; for (const v of [-.92, .92]) { const a = q(v, z); ey += H.eyelet(a[0], a[1], 6.5 / z, .6); } }
  const strip = `<path d="${path(edge.map(([a, b]) => [a + 9, b + 13]))}" fill="${E.ink}" opacity=".38"/><clipPath id="${id}"><path d="${path(edge)}"/></clipPath><path d="${path(edge)}" fill="${M.sheet}"/><g clip-path="url(#${id})">${g2}</g><path d="${path(edge)}" fill="none" stroke="${E.ink}" stroke-width="7.5" stroke-linejoin="round"/>${ey}`;
  // she comes over the lens: her face low in the picture and out of it, her back behind it, the belt on top of the sheet's root. No legs, no skirt: the coat ends at the belt
  const s = 1 / z0, u = s * 100, c = (a, b) => [cx + a * u, yb + b * u + 4], coat = [c(-1.22, -.1), c(-1.2, .5), c(-1.34, 1.2), c(-1.62, 1.75), c(-1.5, 3.4), c(1.5, 3.4), c(1.62, 1.75), c(1.34, 1.2), c(1.2, .5), c(1.22, -.1)], d = TT.smoothPath(coat, true, .5), i2 = TT.uid("cc"), hs = { x: cx - .12 * u, y: yb + 3.05 * u, k: 2.35 * u };
  const arm = (m) => { const P = [c(m * 1.02, 1.2), c(m * 1.5, 1.02), c(m * 2.0, 1.3), c(m * 2.42, 2.5), c(m * 2.6, 4.2), c(m * 2.7, 6), c(m * 1.95, 6), c(m * 1.85, 4.2), c(m * 1.62, 2.9), c(m * 1.1, 2.2)]; return `<path d="${TT.smoothPath(P, true, .7)}" fill="${m > 0 ? mix(M.coat, M.coatD, .55) : M.coat}" stroke="${E.ink}" stroke-width="8.5"/>` + L([c(m * 1.45, 1.2), c(m * 1.9, 1.5), c(m * 2.25, 2.6), c(m * 2.4, 4.2)], 7, m > 0 ? E.rimWarm : E.rimIce, .8) + L([c(m * 1.3, 1.75), c(m * 1.6, 2.1), c(m * 1.75, 2.7)], 6, M.coatD); };
  const back = `<clipPath id="${i2}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.coat}"/><g clip-path="url(#${i2})">` + soft([c(.42, -.3), c(.5, 1.2), c(.6, 3.5), c(3, 3.5), c(3, -.3)], M.coatD, .95) + L([c(0, .2), c(.03, 1), c(0, 3.4)], 7, M.coatD) + L([c(-.8, .5), c(-.62, .95), c(-.86, 1.5)], 6, M.coatD) + L([c(-1.1, .4), c(-1.2, 1.2), c(-1.45, 1.8)], 8, E.rimIce, .7) + `</g><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="8.5"/>` + arm(1) + arm(-1);
  const bt = [c(-1.32, -.2), c(0, -.13), c(1.32, -.2), c(1.32, .22), c(0, .29), c(-1.32, .22)], belt = `<path d="${path(bt)}" fill="${M.belt}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"/><path d="${path([c(-1.29, .06), c(0, .13), c(1.29, .06), c(1.29, .19), c(0, .26), c(-1.29, .19)])}" fill="${M.beltD}"/>`;
  const hd = hanaHead({ ...hs, yaw: -6, pitch: 8, roll: 5 * Math.sin((p + 1.3) * 1.3) - 5, stage: 3, expr: "calmKind", look: [0, .1], t, rim: TH.rimFrom("CLIMB", 420) }), sc = scarf("one", { neck: { x: hs.x, y: hs.y + .62 * hs.k, k: hs.k, ang: 0, yaw: 0 }, t, seed: 2, frost: .8, end: NONE });
  const r = ss(.34, .95, p), z = 104, tg = TH.tangerine({ x: 235 - 120 * r, y: 1385 + 60 * r, k: z, ang: -TH.rollAng(120 * r, z), seed: 4, leaf: true });
  return wrap({ cam: [1.5 + .04 * p, [540, 1190], [-20, -400 + hit * 7]] }, S.back + S.mid + strip + back + belt + hd.back + sc.back + sc.front + hd.front + tg + S.front + S.light);
}

// ============================== UNDER (21, 25, 28), key I5
// one foot: feet() draws a pair, so a single one is taken with the other outside the picture; it leans round its toes
function foot(i, x, y, a, o) { const k = o.k ?? 640, f = feet({ k, t: o.t, press: o.press, twitch: [o.tw, o.tw], rim: o.rim, x: i ? -3000 : x, y, right: i ? [x, y] : [4000, y] }), A = i ? f.at.ankleR : f.at.ankleL, c = [x, y + .6 * k]; return { svg: (z) => g(rot(a, ...c), (z?.under ?? "") + f.svg + (z?.on ?? "")), at: A, turn: ([px, py]) => { const C = Math.cos(a * D), S = Math.sin(a * D), dx = px - c[0], dy = py - c[1]; return [c[0] + dx * C - dy * S, c[1] + dx * S + dy * C]; } }; }
// st: feet { l: [x, y, ang], r: [x, y, ang], tw, press } | hana false or { x, y, k, ...head } | eyes { u, grin, look } | teke false or { jaw, talk, look, roll, dx, dy } | hold 0..1 (her claw on the frost) + open [4] | out 0..1 (the sheet slips away) | flicker, lamp
export function UNDER(s) {
  const t = s.t, S = TH.home("UNDER", t, { flicker: s.flicker, lamp: s.lamp, lift: s.lift }), rim = TH.rimFrom("UNDER", 300), f = s.feet ?? {}, L = f.l ?? [150, 1330, -9], R = f.r ?? [430, 1262, -11];
  const fl = foot(0, L[0], L[1], L[2], { t, tw: f.tw ?? 0, press: f.press }), fr = foot(1, R[0], R[1], R[2], { t: t + .7, tw: f.tw2 ?? f.tw ?? 0, press: f.press }), A = fr.at;
  let far = "", mid = "", over = "";
  if (s.eyes) far += H.eyesInDark({ x: 866, y: 590, k: 300, t, ...s.eyes });
  if (s.hana) {
    const o = s.hana, k = o.k ?? 490, x = o.x ?? 690, y = o.y ?? 915, gy = y + 1.0 * k, h = half("sill", { x, y: gy, k, t, stage: 2, headK: 1.32, rim: TH.rimFrom("UNDER", 700), lean: o.lean ?? 0 }, { yaw: -14, expr: "watch", dy: .2, ...o, x: undefined, y: undefined, k: undefined }), sc = scarf("one", { neck: h.neck, t, seed: 2, frost: .5, end: NONE });
    // she lies on her belly: her back runs away behind her, then the belt, then only the sheet
    const c = (u, v) => [x + (.2 + u) * k, gy + v * k], back = `<path d="${TT.smoothPath([c(-.2, -.75), c(.18, -.86), c(.5, -.82), c(.72, -.62), c(.74, -.36), c(.4, -.12), c(-.1, -.1)], true, .5)}" fill="${M.coatD}" stroke="${E.ink}" stroke-width="8"/>`, sh = H.sheet("flat", { from: c(.66, -.5), k, w: .22, to: c(1.6, -.42), floor: gy - .3 * k, wide: 62, wide2: 82, t }).svg, belt = `<path d="${path([c(.56, -.76), c(.67, -.73), c(.78, -.32), c(.66, -.27)])}" fill="${M.belt}" stroke="${E.ink}" stroke-width="7"/>`;
    mid += soft([[x - 330, gy + 20], [x, gy - 30], [x + 380, gy + 10], [x + 300, gy + 60], [x, gy + 80], [x - 290, gy + 62]], E.ink, .42) + sh + back + belt + h.b.back + h.h.back + H.above(h.b.front, gy + 4) + h.nk + sc.back + sc.front + h.h.front + h.b.hands;
  }
  let grU = "", grO = ""; const fz = H.frostHand({ x: A.x, y: A.y - .02 * 640, k: 640, r: .15, u: 1 });
  if (s.teke) {
    const o = s.teke, k = o.k ?? 430, x = o.x ?? 545, y = o.y ?? 800, gw = fr.turn(H.grip({ x: A.x, y: A.y, k: 640 }, { who: "teke", k: 520, wrist: [A.x + 230, A.y - 40], open: 1, log: { cover: "measured only" } }).at.wrist), T = H.teke("front", { x, y: y + 1.22 * k, k, t, far: { hand: false, el: [.9, -.24], wr: [(gw[0] - x) / k, (gw[1] - y) / k - 1.22] }, near: { big: 1.1, ...(o.near ?? {}) }, tap: o.tap, sheet: false, frost: false, shadow: false }, { yaw: -4, roll: o.roll ?? -5, look: o.look ?? [0, .3], jaw: o.jaw, talk: o.talk, hairLen: .8, dy: o.dy ?? 0, dx: o.dx ?? 0 });
    const veil = o.veil ?? .42; mid += T.back + T.front + `<path d="${path([[-60, 430], [1140, 430], [1140, 1290], [-60, 1290]])}" fill="#1a0a14" opacity="${veil}"/>` + T.head.back + T.neck + T.head.front; over += T.hands;
  }
  if (s.hold !== undefined && s.hold > 0) { const w = [A.x + 230, A.y - 40], q = H.grip({ x: A.x, y: A.y, k: 640 }, { who: "teke", k: 520, wrist: w, open: s.open ?? 1 - s.hold, log: { cover: "her arm runs out of the picture" } }), arm = s.teke ? "" : H.neckOf([A.x + 520, A.y - 130], q.at.wrist, 420, { who: "teke", w: .12 }); grU = arm + q.under; grO = q.over; if (s.slip) { const m = `translate(${Math.round(s.slip * 300)} ${Math.round(-s.slip * 260)}) `; grU = g(m, grU); grO = g(m, grO); } }
  return wrap(s, S.back + (s.behind ?? "") + far + mid + (s.over ?? "") + over + fr.svg({ under: grU, on: fz + grO }) + fl.svg() + (s.front ?? "") + S.front + S.light);
}

// ============================== HALL (16): Grandma kneels left, Mika's bare foot in her hands, the blue shape in the glass
// st: near 0..1 + dy (the shape) | rub, flinch | gran, mika (heads)
export const GL = { HALL: 1158, HALL2: 1374, DOOR: 1355, BOLT: 2080 };   // where the glass ends below, screen px
export function HALL(s) {
  const t = s.t, W = V.HALL, G = W.heads.gran, m = W.heads.mika, ft = [W.foot.x - 58, W.foot.y + 6], n = s.near ?? 0, S = TH.home("HALL", t, { lamp: s.lamp ?? .75, glass: H.glassShape("teke", { x: 556, y: GL.HALL + 34 + 10 * n, k: 196 * (1 + .12 * n), t, near: .5 + .25 * n }) });
  const a = girl("sitStep", { x: m.x + 26, y: m.y, k: m.k, flip: true, foot: ft, t, sock: false, flinch: s.flinch, breath: s.breath ?? 1, rim: TH.rimFrom("HALL", 850) }, { yaw: -34, expr: "uneasy", blink: blinkAt(t, 1), ...s.mika }), k = a.b.at.ankle;
  const g1 = granBody("kneel", { x: G.x, y: G.y, k: G.k, foot: ft, far: { grip: [ft[0] - 58 + 14 * Math.sin(Math.PI * (s.rub ?? 0)), ft[1] - 92], pose: "lay", side: 1, bend: 1, ang: 40, elbow: [G.x - 26, G.y + 430] }, t, rim: TH.rimFrom("HALL", 280) }), gh = granHead({ ...g1.at.headAt, yaw: 32, expr: "grave", t, blink: blinkAt(t, 5), rim: TH.rimFrom("HALL", 280), ...s.gran, roll: g1.at.headAt.roll + (s.gran?.roll ?? 0) });
  return wrap(s, S.back + gh.back + g1.back + g1.front + gh.front + a.h.back + a.b.back + a.b.front + a.h.front + a.b.hands + H.frostHand({ x: k.x - 6, y: k.y + 8, k: m.k * 1.25, ang: k.ang - 90, r: .105 }) + g1.hands + S.front + S.light);
}
// lamp light on a big face in the dark hall: one warm flat plane beside it, never over it
const glowWall = (x, y, rx, ry, a) => soft([[x - rx, y], [x - rx * .7, y - ry * .8], [x, y - ry], [x + rx * .74, y - ry * .72], [x + rx, y + ry * .1], [x + rx * .7, y + ry * .8], [x, y + ry], [x - rx * .76, y + ry * .7]], "#c98a78", a);
// ============================== GRAN (17 a): her face big; clasp 0..1. MIKA2 (17 b): a liar's calm face; st near, tip (deg the shape's head goes over)
export function GRAN(s) {
  const t = s.t, h = V.HALL2.heads.gran, S = TH.home("HALL2", t, { frame: "a", lamp: 1 }), rim = { side: 1, col: E.rimSnow, a: .9 }, b = granBody("bust", { x: h.x, y: h.y, k: h.k, clasp: s.clasp ?? 0, t, rim }), hd = granHead({ ...b.at.headAt, yaw: 26, expr: "grave", t, blink: blinkAt(t, 5), rim, ...s.gran, roll: b.at.headAt.roll + (s.gran?.roll ?? 0) });
  const m = girlBody("mika", "door", { x: 1120, y: 1090, k: 560, t, turn: 0, near: { hide: true }, far: { hide: true } }), mh = mikaHead({ x: 1175, y: 1000, k: 560, yaw: -150, t });
  return wrap(s, S.back + glowWall(330, 760, 520, 560, .16) + hd.back + b.back + b.front + hd.front + b.hands + m.back + m.front + mh.back + mh.front + S.front + S.light);
}
export function MIKA2(s) {
  const t = s.t, h = V.HALL2.heads.mika, n = s.near ?? .6, S = TH.home("HALL2", t, { frame: "b", lamp: 1, glass: H.glassShape("teke", { x: 214, y: GL.HALL2 + 20, k: 268, t: 0, near: n, lean: s.tip ?? 0 }) }), rim = { side: -1, col: E.rimSnow, a: .9 };
  const b = girl("bust", { x: h.x, y: h.y, k: h.k, t, wear: "knit", breath: s.breath ?? 1, rim }, { yaw: -22, expr: "blank", ...s.mika });
  return wrap(s, S.back + b.h.back + b.b.back + b.b.front + b.h.front + b.b.hands + S.front + S.light);
}
// ============================== DOOR (18): st go { x, up, phase } | two 0..1 (the second one rises) | tip1, tip2 deg | near1, near2 | mika head, slide
export function DOOR(s) {
  const t = s.t, a = { x: 308, k: 214 }, b = { x: 746, k: 222 }, y = GL.DOOR + 26, S = TH.home("DOOR", t, { lamp: s.lamp ?? .7, bolt: 0, glass: H.glassShape("teke", { x: a.x, y, k: a.k, t: s.t, near: s.near1 ?? .6, lean: s.tip1 ?? 0 }) + H.glassShape("hana", { x: b.x, y, k: b.k, t: 0, u: s.two ?? 0, near: s.near2 ?? .3, lean: s.tip2 ?? 0 }) });
  const m = V.DOOR.heads.mika, rim = { side: -1, col: E.rimSnow, a: .9 }, q = girl("door", { x: 905, y: 1555, k: m.k, turn: 1, slide: s.slide ?? 0, t, breath: s.breath ?? 1, rim }, { yaw: 12, expr: "relief", ...s.mika });
  let go = ""; if (s.go) { const o = s.go, bd = granBody("go", { x: o.x, y: o.y ?? 470, k: 300, up: o.up, phase: o.phase, t }), gh = granHead({ ...bd.at.headAt, yaw: 150, t }); go = gh.back + bd.back + bd.front + gh.front + (bd.hands ?? ""); }
  return wrap(s, S.back + go + q.h.back + q.b.back + q.b.front + q.h.front + q.b.hands + S.front + S.light);
}
// ============================== BOLTA (19 a): st turn 0..1 (she turns round), bolt 0..1, shake, pull (her hand), slide, u1 u2 (the shapes in the glass). BOLTB (19 b): st u 0..1 (the sheet comes in), tw
export function BOLTA(s) {
  const t = s.t, h = V.BOLT.heads.mika, tn = s.turn ?? 0, front = tn >= .5, S = TH.home("BOLT", t, { frame: "a", bolt: s.bolt ?? 0, shake: s.shake ?? 0, lamp: .8, glass: H.glassShape("teke", { x: 300, y: 1960, k: 455, t, u: s.u1 ?? 0, near: .7 }) + H.glassShape("hana", { x: 1010, y: 1960, k: 400, t: 0, u: s.u2 ?? 0, near: .6 }) }), yw = lerp(168, 10, sm(tn)), px = front ? 0 : 0;
  const o = girl("door", { x: h.x - 96 * (1 - sm(tn)) - 20, y: h.y, k: h.k, turn: front ? 1 : 0, slide: s.slide ?? 0, bolt: [V.BOLT.bolt.x + 6 - 44 * (s.pull ?? 0), V.BOLT.bolt.y], t, breath: s.breath ?? 1, sh: s.sh, rim: { side: 1, col: E.rimSnow, a: .9 } }, { yaw: yw, expr: "stare", blink: 0, ...s.mika });
  return wrap(s, S.back + (front ? o.h.back + o.b.back + o.b.front + o.h.front + o.b.hands : o.b.back + o.b.front + o.h.back + o.h.front + o.b.hands) + S.front + S.light);
}
export function BOLTB(s) {
  const t = s.t, S = TH.home("BOLT", t, { frame: "b", gap: 1, lamp: .8 }), k = 640, y0 = V.BOLT.gap.y, L = foot(0, 262, 905 + (s.dy ?? 0), 0, { t, tw: s.tw ?? 0 }), R = foot(1, 530, 890 + (s.dy ?? 0), 0, { t: t + .7, tw: -(s.tw ?? 0) }), A = R.at, sh = H.sheet("slide", { from: [716, y0 - 4], k: 640, u: s.u ?? 0, len: 1.5, gap: 330, side: -1 }).svg;
  return wrap(s, S.back + sh + soft([[90, 1290], [360, 1240], [720, 1250], [800, 1340], [520, 1400], [200, 1410]], E.ink, .35) + R.svg({ on: H.frostHand({ x: A.x, y: A.y - 12, k: 640, r: .15 }) }) + L.svg() + S.front + S.light);
}
// ============================== ROOM (20, 22)
const K0 = { s: 1, t: 0 };
// st: mika false | { x, y, act, actU, near, far, lift 0..1 (the quilt she pulls up), ...head } | hana false | { up 0..1, tap, ...head } | dots 0..1 | tail 0..1 (the last blue corner slips under the hem) | bulge | swing (lamp string)
export function ROOM(s) {
  const t = s.t, W = V.ROOM, k = 330, S = TH.home("ROOM", t, { bulge: s.bulge ?? 0, cupU: .52, looseU: .66, heat: s.heat ?? 1 }); let bk = "", top = "", low = "", ppl = "";
  if (s.dots) { const P = [[372, 1886], [560, 1850], [452, 1770], [630, 1722], [534, 1652], [682, 1606], [612, 1548], [716, 1512]]; low += H.dots({ path: P, u: s.dots, k: 560, k2: 380, kind: "wet", dry: 0 }); }
  if (s.tail > 0) bk += `<path d="${TT.smoothPath([[600, 1470], [640, 1500], [760, 1508], [880, 1500], [930, 1470]], true, .5)}" fill="${E.ink}" opacity=".5"/>` + H.sheet("slide", { from: [752, 1452], k: 420, u: s.tail, len: 1.0, gap: 150, side: -1 }).svg;
  if (s.mika) { const o = s.mika, x = o.x ?? W.heads.mika.x, y = o.y ?? W.heads.mika.y, a = girl("table", { x, y, k, t, act: o.act, actU: o.actU, near: o.near, far: o.far, lean: o.lean, breath: o.breath ?? 1, sh: o.sh, rim: TH.rimFrom("ROOM", 200) }, { yaw: 42, expr: "uneasy", blink: blinkAt(t, 1), ...o, x: undefined, y: undefined, lean: undefined }), c = (u, v) => [x + u * k, y + v * k];
    bk += a.h.back + a.b.back + a.b.front + `<path d="${TT.smoothPath([c(-.4, 1.86), c(-.62, 2.06), c(-.82, 2.36), c(-.6, 2.5), c(.1, 2.52), c(.72, 2.46), c(.74, 2.2), c(.42, 1.88)], true, .45)}" fill="#4b3757" stroke="${E.ink}" stroke-width="6"/><path d="${path([c(-.3, 2), c(-.5, 2.4)]).slice(0, -1)}M${c(0, 2).map(Math.round).join(" ")}L${c(-.05, 2.44).map(Math.round).join(" ")}M${c(.3, 2).map(Math.round).join(" ")}L${c(.4, 2.4).map(Math.round).join(" ")}" stroke="${E.ink}" stroke-width="3" fill="none"/>`;
    const lf = o.lift ?? 0, qf = lf > .01 ? flap(x, y, k, lf) : ""; top += qf + a.h.front + a.b.hands; }
  if (s.hana) { const o = s.hana, up = o.up ?? 1, dy = (1 - up) * 330, x = W.heads.hana.x - 22, y = W.heads.hana.y + .98 * k + dy, h = half("table", { x, y, k, t, stage: 2, tap: o.tap, tapArm: "near", lean: o.lean, rim: TH.rimFrom("ROOM", 800) }, { yaw: -42, expr: "smile", ...o }), sc = scarf("one", { neck: h.neck, t, seed: 2, frost: .5, end: { len: .5, lean: .3, side: 1 }, past: o.past }), cy = up < .999 ? 1100 : null; bk += h.b.back + h.h.back + H.above(h.b.front, 1120); top += H.above(h.nk + sc.back + sc.front + h.h.front + h.b.hands, cy); }
  return wrap(s, S.back + bk + S.mid + low + top + (s.extra ?? "") + S.front + S.light);
}
// the quilt she pulls up over her lap: from the table's left edge to her chest
function flap(x, y, k, u) { const e = sm(u), T0 = [[x - .56 * k, y + lerp(2.1, 1.2, e) * k], [x - .1 * k, y + lerp(1.75, 1.02, e) * k], [x + .55 * k, y + lerp(1.42, 1.12, e) * k]], B = [[x - .72 * k, y + 2.36 * k], [x - .1 * k, y + 2.2 * k], [x + .62 * k, y + 1.62 * k]], q = (P, a) => a < .5 ? mv(P[0], P[1], a * 2) : mv(P[1], P[2], a * 2 - 1); return quilt(K0, (a, b) => { const p = mv(q(T0, a), q(B, a), b); return [p[0] + 7 * Math.sin(b * 6 + a * 5), p[1] - 26 * Math.sin(Math.PI * a) * (1 - b) + 5 * Math.sin(a * 19)]; }, 3, 2, { seed: 6, cells: [3, 6, 2, 13, 5, 3], shade: [[.3, .05, .4], [.75, .05, .4]], lit: [[.5, .06, .25]], w: 5.5 }); }
// ============================== TWO (23, 24): over the table top. st: u, hand [x, y], sag (the scarf, state across) | give 0..1 (Hana's hand is on its end) | take 0..1 (Mika's hand is on it) | wipe
export function TWO(s) {
  const t = s.t, k = 450, W = V.TWO.heads, S = TH.home("TWO", t, { bowlU: .5, cupU: .2, looseU: .66, lamp: 1, cup: false }), rm = TH.rimFrom("TWO", 200), rh = TH.rimFrom("TWO", 800), u = s.u ?? 0, sm0 = { x: W.mika.x, y: W.mika.y, k, t, breath: s.breath ?? 1, sh: s.sh, lean: s.leanM }, nk = neckAt("mika", "table", sm0);
  const hx = W.hana.x, hy = W.hana.y + .98 * k, gv = s.give ?? 0, tk = s.take ?? 0, h0 = s.hand ?? [640, 1330];
  const h1 = half("table", { x: hx, y: hy, k, t, stage: s.stage ?? 2, rim: rh, lean: s.leanH, near: gv > 0 ? { el: mv([-.66, 0], [-.6, 0], gv), wr: mv([-.27, -.3], [(h0[0] + 58 - hx) / k, (h0[1] - 6 - hy) / k], gv).map((v, i) => v + (i ? .13 * Math.sin(Math.PI * gv) : 0)), hand: "fist", pawTo: "flat", pawU: gv, ang: lerp(-34, -178, gv), side: gv > .5 ? -1 : 1 } : undefined }, { yaw: -40, expr: "open", ...s.hana });
  const sc = scarf("across", { a: h1.neck, b: nk, u, hand: h0, sag: s.sag ?? .42, t, seed: 3, frost: .3, endA: { len: .5, side: 1 }, endB: { len: .5 } }), rest = { grip: [398, 1344], pose: "lay", side: -1, bend: -1, ang: 174, top: "fore", elbow: [572, 1392] };
  const m = girl("table", { ...sm0, rim: rm, act: s.wipe ? "wipe" : "rest", actU: s.wipe ?? 0, near: s.wipe ? undefined : { grip: [206, 1348], pose: "lay", bend: -1, ang: -6, top: "fore", elbow: [34, 1376] }, far: tk > .01 ? { grip: mv(rest.grip, [350, 1176], tk), pose: "lay", to2: "holdFront", u: tk, side: -1, bend: -1, top: "fore", elbow: mv(rest.elbow, [486, 1392], tk), ang: lerp(176, 250, tk), flexMax: 80 } : rest }, { yaw: 40, expr: "uneasy", blink: blinkAt(t, 1), ...s.mika });
  const warm = s.warm ? `<rect x="-100" y="-100" width="1280" height="2120" fill="#ffb24e" opacity="${Math.round(s.warm * 100) / 100}" style="mix-blend-mode:soft-light"/>` : "";
  return wrap(s, S.back + sc.back + m.h.back + h1.b.back + h1.h.back + m.b.back + m.b.front + H.above(h1.b.front, 1300) + S.mid + h1.nk + sc.front + h1.h.front + m.h.front + m.b.hands + h1.b.hands + warm + S.front + S.light);
}
// ============================== SHADOW (26, 27): st gran { x, raise, near } | mika, hana (heads) | tears (flying drops) 0..1
export function SHADOW(s) {
  const t = s.t, W = V.SHADOW, k = W.heads.mika.k, kh = W.heads.hana.k, gr = s.gran ?? {}, S = TH.home("SHADOW", t, { paper: granBody("shadow", { x: gr.x ?? 250, y: 1330, k: 168, raise: gr.raise ?? 0, near: gr.near ?? .6, t: gr.t ?? t, a: 1 }).front, paperA: .78, bowlU: .72, cupU: .16 }), rm = TH.rimFrom("SHADOW", 500), hx = W.heads.hana.x, hy = W.heads.hana.y + .98 * kh;
  const m0 = { x: W.heads.mika.x, y: W.heads.mika.y, k, t, breath: s.breath ?? 1, sh: s.sh, lean: s.lean }, m = girl("table", { ...m0, rim: rm, near: { grip: [330, 1512], pose: "lay", to2: "fist", u: s.fist ?? 0, bend: -1, ang: -4, top: "fore", elbow: [128, 1540] }, far: { grip: [622, 1506], pose: "lay", to2: "fist", u: s.fist ?? 0, side: -1, bend: -1, ang: 178, top: "fore", elbow: [838, 1532] } }, { yaw: 10, expr: "stare", ...s.mika });
  const h = half("table", { x: hx, y: hy, k: kh, t, stage: s.stage ?? 2.3, rim: rm }, { yaw: -48, expr: "watch", ...s.hana }), sc = scarf("across", { a: h.neck, b: m.neck, u: 1, sag: .34, t, seed: 3, frost: .4, endA: NONE, endB: { len: .8 } });
  return wrap(s, S.back + sc.back + m.h.back + h.b.back + h.h.back + m.b.back + m.b.front + H.above(h.b.front, 1440) + S.mid + h.nk + sc.front + h.h.front + m.h.front + h.b.hands + m.b.hands + (s.drops ?? "") + S.front + S.light);
}
// ============================== ALONEM (29): Mika alone; st ball { x, y, ang } | wipe 0..1 | ALONEH (29 b, 30): Hana, chin on her hands; st tap [t ...] | rise 0..1 (her shoulders go up past her chin)
export function ALONEM(s) {
  const t = s.t, W = V.ALONE, k = W.heads.mika.k, S = TH.home("ALONE", t, { frame: "mika", bowlU: .84, cupU: .27 }), w = s.wipe ?? 0, m = girl("table", { x: W.heads.mika.x, y: W.heads.mika.y, k, t, act: "rest", sh: s.sh, lean: s.lean, rim: TH.rimFrom("ALONE", 300), near: { touch: { id: "mika" }, grip: mv([330, 1418], [416, 990], sm(w)), pose: "lay", to2: "fist", u: w, bend: -1, ang: lerp(-4, -62, sm(w)), top: "fore", elbow: mv([140, 1446], [262, 1452], sm(w)), flexMax: 80 }, far: { grip: s.far ?? [596, 1424], pose: "lay", side: -1, bend: -1, ang: 178, top: "fore", elbow: [796, 1450] } }, { yaw: 18, expr: "joycry", blink: blinkAt(t, 1), ...s.mika });
  const sc = scarf("across", { a: { x: 1420, y: 1180, k }, b: m.neck, u: 1, sag: .3, t, seed: 3, endA: NONE, endB: { len: .72 } }), b = s.ball;
  return wrap(s, S.back + sc.back + m.h.back + m.b.back + m.b.front + S.mid + sc.front + m.h.front + (b ? TH.tangerine({ x: b.x, y: b.y, k: 104, ang: b.ang, seed: 4, leaf: true }) : "") + m.b.hands + S.front + S.light);
}
export function ALONEH(s) {
  const t = s.t, W = V.ALONE.heads.hana, k = W.k, r = s.rise ?? 0, S = TH.home("ALONE", t, { frame: "hana", bowlU: .2, looseU: s.looseU ?? .84 }), y = W.y + .98 * k, d = r * .3;
  const h = half("table", { x: W.x, y, k, t, stage: 3, tap: s.tap, tapArm: s.tapArm, lean: s.lean, rim: TH.rimFrom("ALONE", 800), near: { sh: [-.42 - .05 * r, -.42 - d] }, far: { sh: [.42 + .05 * r, -.44 - d] } }, { yaw: -10, expr: "wait", ...s.hana });
  const sc = scarf("across", { a: h.neck, b: { x: -420, y: 1300, k }, u: 1, sag: .3, t, seed: 3, frost: .8, endA: { len: .55, side: 1 }, endB: NONE });
  return wrap(s, S.back + sc.back + h.b.back + h.h.back + H.above(h.b.front, 1400) + S.mid + h.nk + sc.front + h.h.front + h.b.hands + S.front + S.light);
}
// ============================== THE SHOTS (q = seconds after the shot's start)
const SHOT = {}, at = (x, L, w) => (w === undefined ? x.LINE[L].at : x.word(L, w)) - x.t0, end = (x, L) => x.LINE[L].voEnd - x.t0;
const run = (t0, t1, dt) => Array.from({ length: Math.round((t1 - t0) / dt) + 1 }, (_, i) => Math.round((t0 + i * dt) * 1000) / 1000);
SHOT[16] = (q, x, t) => {
  const up = at(x, "L14", "give"), e = end(x, "L14"), pl = e + .2, n = ss(pl - .06, pl, q), bulb = ss(1.5, 1.55, q) - ss(1.62, 1.72, q);
  return HALL({ t, cam: [1 + .04 * x.u, [560, 1000]], near: n, lamp: .8 - .35 * bulb, rub: ss(.5, 1.5, q), flinch: ss(.3, .45, q) - ss(.6, 1.0, q),
    gran: { pitch: ky(q, [[up - .1, 13], [up + .2, -2]]), look: [ky(q, [[0, .5], [up - .16, .5], [up, .9]]), ky(q, [[0, .8], [up - .16, .8], [up, -.1]])], expr: ex("grave", "heavy", (q - up) / .3), talk: x.talk("L14", t) },
    mika: { pitch: ky(q, [[e, 11], [e + .25, 6]]), look: [ky(q, [[0, -.5], [up + .25, -.5], [up + .4, -.8]]), ky(q, [[0, .8], [up + .25, .8], [up + .4, .1]])], expr: ex("uneasy", "stare", (q - up - .3) / .3) } });
};
SHOT[17] = (q, x, t) => {
  const c = end(x, "L15") + .25, did = at(x, "L15", "Did"), no = at(x, "L16"), ne = end(x, "L16");
  if (q < c) return GRAN({ t, cam: [1 + .04 * q / c, [470, 900]], clasp: ss(did - .15, did + .55, q), gran: { talk: x.talk("L15", t), pitch: ky(q, [[0, 2], [did - .2, 2], [did + .1, -2]]), yaw: ky(q, [[0, 22], [did, 28]]), look: [ky(q, [[0, .6], [did - .3, .1], [did - .1, .9]]), ky(q, [[0, 0], [did - .5, .3], [did - .1, -.1]])], expr: ex("grave", "dread", (q - did + .2) / .35) } });
  const p = q - c, bl = ss(ne - c + .06, ne - c + .11, p) - ss(ne - c + .14, ne - c + .2, p);
  return MIKA2({ t, near: .75, tip: 10 * ss(no - .02, no + .3, q), breath: .35, mika: { pitch: ky(p, [[0, 6], [.12, 12], [.38, 0]]), yaw: ky(p, [[.1, -26], [.42, -14]]), look: [ky(p, [[0, -.4], [.3, -.35], [.38, -.12]]), ky(p, [[0, .95], [.3, .9], [.38, .02]])], blink: bl, expr: ex("shame", "blank", (p - .3) / .14), talk: x.talk("L16", t) } });
};
SHOT[18] = (q, x, t) => {
  const two = at(x, "L17", "two."), r = ss(two, two + .5, q), P = TP.PLANTS[18] ?? [], up = ss(0, .42, q), w = clamp((q - .22) / 1.0), hit = P.reduce((v, p) => v + (q >= p && q < p + .2 ? (1 - (q - p) / .2) : 0), 0);
  return DOOR({ t, cam: [1 + .035 * x.u, [540, 960]], go: q < 1.3 ? { x: 700 + 640 * w ** 1.25, up, phase: 2.9 * w, y: 470 } : null, two: r, tip1: 9 * ss(two + .75, two + 1.0, q) + hit * .8, tip2: 9 * ss(two + .82, two + 1.12, q), near1: .8 + .1 * hit, near2: .6, breath: 1.3, mika: { pitch: ky(q, [[.2, 0], [1.0, 5]]), yaw: ky(q, [[0, 34], [1.0, 34], [1.4, 12]]), look: [ky(q, [[0, .8], [1.0, .8], [1.25, 0]]), 0], blink: blinkAt(t, 3), expr: ex("blank", "relief", (q - 1.25) / .4) } });
};
SHOT[19] = (q, x, t) => {
  const c = 1.5; if (q < c) {
    const tn = ss(.66, .92, q), sink = 1 - ss(.5, .8, q), B = TH.boltAt(q, .3);
    return BOLTA({ t, cam: [1 + .03 * q / c, [540, 960]], ...B, pull: B.bolt, turn: tn, slide: .42 * ss(.92, 1.4, q), u1: sink, u2: 1 - ss(.58, .86, q), sh: .7 * (1 - ss(.9, 1.3, q)), breath: q < .9 ? .3 : 1.6, mika: { pitch: ky(q, [[.6, 0], [1.0, -7], [1.45, -3]]), look: [0, ky(q, [[0, 0], [1, -.4], [1.4, 0]])], expr: ex("stare", q < 1.15 ? "relief" : "relief", (q - .95) / .25) } });
  }
  const p = q - c, u = ky(p, [[.05, 0], [.5, .4], [.7, .4], [1.22, .86]]);
  return BOLTB({ t, cam: [1 + .03 * p, [520, 1100]], u, tw: .14 * Math.sin(p * 5) });
};
SHOT[20] = (q, x, t) => {
  const inn = ky(q, [[.62, 0], [.86, .36], [.92, .38], [1.14, .8], [1.3, 1]]), bob = Math.sin(clamp((q - .62) / .68) * Math.PI * 3) * 14 * (1 - ss(1.2, 1.4, q)), lf = ky(q, [[1.28, 0], [1.6, 1], [1.95, 1], [2.3, .55]]), sv = q > 1.4 && q < 2.05 ? Math.sin(q * 52) * 3.2 * (1 - ss(1.85, 2.05, q)) : 0;
  const M0 = V.ROOM.heads.mika, mx = lerp(-230, M0.x, inn) + sv, my = M0.y + 40 * (1 - inn) + bob * -1;
  return ROOM({ t, cam: [1 + .04 * x.u, [480, 1150]], dots: ky(q, [[0, .76], [.12, .88], [.36, .88], [.44, 1]]), tail: .8 * (1 - ss(.02, .42, q)), mika: q > .6 && { x: mx, y: my, act: "quilt", actU: lf, lift: lf, sh: .6 * ss(1.3, 1.5, q) * (1 - ss(1.95, 2.3, q)), lean: lerp(12, 3, inn), yaw: 42, pitch: ky(q, [[.6, 4], [1.2, 14], [1.95, 8], [2.4, 0]]), look: [.7, ky(q, [[.6, 0], [1.1, .7], [1.9, .3]])], expr: ex("uneasy", "relief", (q - 1.95) / .35), blink: q > 1.9 ? 0 : blinkAt(t, 1) } });
};
SHOT[21] = (q, x, t) => {
  const inn = ss(0, .3, q), set = kick(q, .3, .4, 3), wr = q > .4 && q < 1.2 ? Math.sin((q - .4) * 15) * ss(.4, .55, q) * (1 - ss(1, 1.2, q)) : 0, up = ss(.72, 1.0, q), hy = ss(.82, 1.12, q), fk = ss(1.2, 1.25, q) - ss(1.3, 1.38, q);
  return UNDER({ t, cam: [1 + .035 * x.u, [620, 860]], flicker: fk, feet: { l: [138 - 150 * (1 - inn), 1330 + 330 * (1 - inn) + set * 8, -9 + set], r: [416 - 190 * (1 - inn), 1262 + 350 * (1 - inn) + set * 6, -12 + set], tw: wr, tw2: -wr * .8 },
    hana: { yaw: lerp(-26, -8, hy), pitch: lerp(12, 0, hy), roll: lerp(-12, -7, hy), look: [lerp(-.75, 0, up), lerp(.8, .04, up)], expr: ex("watch", "kindSmile", (q - 1.05) / .3) }, eyes: { u: .5 * ss(1.3, 1.46, q) + .5 * ss(1.46, 1.7, q), grin: ss(1.8, 2.0, q), look: [-.3, .2] } });
};
SHOT[22] = (q, x, t) => {
  const r = ky(q, [[.12, 0], [.3, .34], [.36, .36], [.58, 1]]), b = ky(q, [[.08, 0], [.26, 1], [.5, .8], [.95, .1]]), st = ss(.42, .6, q), Kn = TP.KNOCKS[22];
  return ROOM({ t, cam: [1.15 + .03 * x.u, [400, 940], [30, 0]], bulge: b, hana: r > .02 && { up: r, tap: Kn, yaw: -42, look: [-.7, 0], expr: ex("smile", "cheerful", (q - at(x, "L18") + .1) / .2), talk: x.talk("L18", t), roll: -4 + 4 * ss(.6, .9, q), blink: 0 },
    mika: { lean: lerp(3, -7, st), act: "quilt", actU: st, sh: st, blink: 0, pitch: lerp(4, -5, st), look: [ky(q, [[.3, 0], [.42, .8]]), 0], expr: ex("relief", "terror", (q - .38) / .07), yaw: 42 } });
};
SHOT[23] = (q, x, t) => {
  const e = end(x, "L20"), a = at(x, "L20"), scr = end(x, "L19"), gv = ss(e - .12, e + .26, q), tk = ss(e + .8, e + 1.06, q), u = ky(q, [[e + .36, 0], [e + .5, .3], [e + .98, 1]]), h0 = [ky(q, [[e - .12, 650], [e + .3, 462]]), ky(q, [[e - .12, 1180], [e + .08, 1084], [e + .3, 1124]])], back = ss(e + .56, e + .86, q);   // she lays the end on Mika's shoulder with one arm, the elbow stays on the table; only then Mika's hand comes up and holds it at her throat (and stays there into 24)
  return TWO({ t, warm: .3 * ss(1.4, 3.2, q), cam: [1 + .06 * x.u, [540, 980]], u, hand: h0, give: gv * (1 - back), take: tk, sag: .4, sh: .4 * ss(.1, .4, q) * (1 - ss(e, e + .5, q)),
    mika: { talk: x.talk("L19", t), tear: ss(.5, 2.4, q) * .95, pitch: ky(q, [[0, 0], [.35, 9], [scr, 9], [a + .2, 0]]), yaw: 38, look: [ky(q, [[0, .6], [.4, .3], [scr, .2], [a, .8]]), ky(q, [[0, 0], [.3, .7], [scr, .8], [a, .05], [e - .05, .05], [e + .1, .45], [e + .5, .1]])], expr: q < e + .3 ? ex("uneasy", HURT, (q - .1) / .35) : ex(HURT, "joycry", (q - e - .75) / .4) },
    hana: { talk: x.talk("L20", t), yaw: ky(q, [[0, -40], [2.5, -34]]), look: [ky(q, [[0, -.8], [scr + .1, -.8], [scr + .3, -.3], [a - .1, -.8]]), ky(q, [[0, .05], [scr + .1, .05], [scr + .3, .7], [a - .1, .05]])], roll: ky(q, [[0, 0], [a, -4], [e, -4], [e + .4, 2]]), expr: q < e ? ex("open", "hurt", (q - scr - .1) / .35) : ex("hurt", "kindSmile", (q - e) / .3) } });
};
SHOT[24] = (q, x, t) => {
  const my = at(x, "L21"), feet_ = at(x, "L21", "feet?"), you = at(x, "L21", "You"), cut = at(x, "L21", "gave"), e = end(x, "L21"), big = q >= cut, cold = ss(.12, .3, q), jolt = kick(q, .34, .35, 6);
  return TWO({ t, warm: .3 * (1 - ss(.15, .6, q)), cam: big ? [1.5 + .05 * (q - cut), [250, 800], [170, 60]] : [1.06 + .02 * q / cut, [540, 980]], u: 1, take: 1 - ss(.16, .4, q), sag: .4, breath: 1 - .8 * cold, sh: .6 * cold,
    mika: { yaw: ky(q, [[0, 38], [.5, 34], [1, 40]]), pitch: ky(q, [[.3, 0], [.6, 12], [.95, 12], [1.15, 0]]), dy: jolt * .02, look: [ky(q, [[.2, .8], [.45, .3], [.8, .3], [.95, .85]]), ky(q, [[.2, 0], [.45, .9], [.8, .9], [.95, .05], [e + .1, .05], [e + .4, .6]])], blink: q > .1 && q < 1.3 ? 0 : big ? 0 : blinkAt(t, 1), tear: big ? ss(cut + .3, cut + 1.3, q) : 0, expr: big ? ex("stare", HURT, (q - you - .45) / .6) : ex("hopeful", "stare", (q - .1) / .25) },
    hana: { talk: x.talk("L21", t), yaw: -40, pitch: ky(q, [[my - .3, 0], [my, 12], [feet_ + .3, 12], [you - .05, 0]]), look: [ky(q, [[my - .45, -.75], [my - .25, -.2], [you - .3, -.2], [you - .12, -.8]]), ky(q, [[my - .45, 0], [my - .25, .95], [you - .3, .95], [you - .12, 0]])], roll: ky(q, [[my, 0], [you, 5]]), expr: ex("open", "calmKind", (q - you + .2) / .3) } });
};
SHOT[25] = (q, x, t) => {
  const e = end(x, "L22"), shut = ky(q, [[e + .02, 0], [e + .28, 1]]), jaw = ss(e + .35, e + .35 + 8 * F, q), jolt = kick(q, e + .35 + 8 * F, .3, 9) * 3;
  return UNDER({ t, cam: [1 + .05 * x.u + .03 * jaw, [545, 860], [jolt, 0]], feet: { l: [112, 1350, -13], r: [778, 1300, 13], tw: kick(q, e + .24, .35, 8) * .5 },
    teke: { x: 500, talk: x.talk("L22", t), jaw, roll: -6 + H.click(t, 3, 1.6) - 3 * jaw, look: [0, ky(q, [[.2, .7], [.4, .1]])], dy: -.05 * jaw, tap: TP.PLANTS[25] }, hold: Math.max(.001, shut), open: [1 - clamp(shut * 1.6 - .6), 1 - clamp(shut * 1.6), 1 - clamp(shut * 1.6 - .25), 1 - clamp(shut * 1.6 - .45)] });
};
SHOT[26] = (q, x, t) => {
  const e = end(x, "L23"), s0 = e + .05, u = ss(s0, s0 + .5, q), fo = ss(s0 + .22, s0 + .5, q), bk = ss(s0 + .82, s0 + 1.05, q), a = at(x, "L24"), sd = -1;
  return SHADOW({ t, cam: [1 + .05 * x.u, [470, 920]], breath: .25, sh: .7, gran: { x: lerp(60, 262, ss(0, .5, q)), raise: ss(.55, .9, q), near: .55 + .15 * ss(1.4, 2.2, q), t: 0 },
    mika: { yaw: 10, look: [sd * u, .1 * u], blink: 0, tear: .5, expr: q < a - .12 ? ex("stare", "idea", (q - s0) / .5) : ex("idea", { name: "blurt", mo: .075 }, (q - a + .12) / .15), talk: x.talk("L24", t) },
    hana: { yaw: -48, look: [ky(q, [[0, -.7], [s0 + .2, -.7], [s0 + .42, -1], [s0 + .85, -1], [s0 + 1.05, -.6]]), ky(q, [[0, 0], [s0 + .2, 0], [s0 + .42, -.35], [s0 + .85, -.35], [s0 + 1.05, .02]])], expr: ex("watch", "talkless", (q - s0 - .9) / .3) } });
};
SHOT[27] = (q, x, t) => {
  const last = x.LINE.L25.abs[4][1] - x.t0, sc = ss(last - .08, last + .1, q), e = end(x, "L25"), off = 1 - ss(e, e + .25, q), sk = 4 * sc * off, amp = (.25 + .75 * sc) * off, shake = (p) => Math.sin((p - .1) * 13) * 7 * (.25 + .75 * ss(last - .08, last + .1, p)) * (1 - ss(e, e + .25, p)) * ss(.1, .3, p);
  let dr = ""; for (let i = 0; i < 9; i++) { const t0 = last + .05 + i * .075, u = (q - t0) / .42; if (u <= 0 || u >= 1) continue; const sd = i % 2 ? 1 : -1, x0 = 575 + sd * 215, y0 = 985, a = 150 + 170 * hash(i * 3.1), px = x0 + sd * a * u, py = y0 - (30 + 60 * hash(i * 5.7)) * u + 330 * u * u, r = 13 - 5 * u, an = Math.atan2(-60 + 660 * u, sd * a); dr += `<path transform="translate(${Math.round(px)} ${Math.round(py)}) rotate(${Math.round(an / D)})" d="M${-r * 1.9} 0Q${-r * .2} ${-r} ${r} 0Q${-r * .2} ${r} ${-r * 1.9} 0Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="3"/>`; }
  return SHADOW({ t, cam: [1.5 + .06 * x.u, [500, 800], [Math.sin(q * 71) * sk + 40, 190 + Math.cos(q * 83) * sk]], fist: ss(.05, .3, q), sh: .5 + .5 * amp, lean: 3 + 5 * sc * off, gran: { x: 262, raise: 1 - .25 * ss(last, last + .3, q), near: .7, t: 0 }, drops: dr,
    mika: { yaw: 10 + shake(q), roll: shake(q - .05) * .4, pitch: lerp(9, -7, sc) + 9 * (1 - off), blink: 0, tear: .5 + .5 * ss(.3, 1.4, q), past: (p) => ({ x: 500, y: 910, yaw: 10 + shake(p - x.t0), roll: 0 }), expr: q < last - .08 ? ex({ name: "broken", open: 0, arc: .4 }, { name: "scream", mo: .055 }, (q - .1) / .25) : q < e ? ex({ name: "scream", mo: .055 }, "scream", (q - last + .08) / .15) : ex("scream", { name: "broken", open: 0, arc: .4 }, (q - e) / .3), talk: x.talk("L25", t) },
    hana: { yaw: -48, look: [-.7, 0], expr: "talkless" } });
};
// the blue sheet flat on the mats, going away from us (28): d1(depth) -> [x, y, scale]; the torn end last
function strip28(d1, d0, d2) {
  const w = 205, e = (d, v) => { const p = d1(d); return [p[0] + v * w * p[2], p[1]]; }, P = (L, f, op = 1, st = 0) => `<path d="${path(L)}" fill="${f}"${op < 1 ? ` opacity="${op}"` : ""}${st ? ` stroke="${E.ink}" stroke-width="${st}" stroke-linejoin="round"` : ""}/>`, at_ = (u) => lerp(d0, d2, u), torn = [-1, -.6, -.45, -.1, .1, .5, .7, 1].map((v, i) => { const p = e(d0, v); return [p[0], p[1] + [0, -26, 10, -14, 22, -8, 14, -4][i]]; });
  let s = P([...torn.map(([a, b]) => [a + 6, b + 14]), e(d2, 1), e(d2, -1)], E.ink, .4) + P([...torn, e(d2, 1), e(d2, -1)], M.sheet, 1, 8) + P([e(at_(.42), -1), e(at_(.48), 1), e(d2, 1), e(d2, -1)], M.sheetD, .55) + P([e(at_(.16), -.95), e(at_(.3), -.2), e(at_(.4), -.95)], M.sheetL, .5);
  let l = ""; for (const v of [-.33, .33]) l += `M${e(at_(.05), v).map(Math.round).join(" ")}L${e(d2, v).map(Math.round).join(" ")}`; for (const u of [.22, .44, .66, .86]) l += `M${e(at_(u), -1).map(Math.round).join(" ")}L${e(at_(u + .02), 1).map(Math.round).join(" ")}`;
  s += `<path d="${l}" fill="none" stroke="${M.sheetL}" stroke-width="3.5" opacity=".75"/>`; for (const u of [.12, .34, .56, .78]) for (const v of [-.9, .9]) { const p = e(at_(u), v); s += H.eyelet(p[0], p[1], 9 * d1(at_(u))[2] + 2, .5); } return s;
}
// the quilt's far edge (28): cloth down to the mats all along; open 0..1 lifts one corner of it over the floor line, the light of the room falls in under it
function hem28(open) {
  const Y = 782, up = (x) => Y - 118 * Math.max(0, open) * (x < 300 || x > 700 ? 0 : x < 560 ? sm((x - 300) / 260) ** .8 : sm((700 - x) / 140)), X = Array.from({ length: 41 }, (_, i) => 60 + i * 24.5), id = TT.uid("hm"), gp = X.filter((x) => x > 290 && x < 712), gap = "M" + gp.map((x) => `${Math.round(x)} ${Math.round(up(x))}`).join("L") + `L712 ${Y + 1}L290 ${Y + 1}Z`;
  const cl = quilt(K0, (u, v) => { const x = 60 + u * 980, h = up(x); return [x + 7 * Math.sin(v * 5 + u * 23), lerp(560, h, v) + 4 * Math.sin(u * 40) * v * (1 - Math.max(0, open) * .6)]; }, 8, 2, { seed: 5, cells: [3, 13, 6, 2, 8, 3, 7, 13, 6, 5], w: 5 });
  const lit = `M${X.map((x) => `${x} ${Math.round(up(x) - 13)}`).join("L")}`, fold = open > .02 ? `M560 ${Math.round(up(560))}L548 ${Math.round(up(560) - 60)}L566 600M600 ${Math.round(up(600))}L640 ${Math.round(up(600) - 34)}L672 660M500 ${Math.round(up(500))}L470 ${Math.round(up(500) - 40)}L440 640` : "";
  const cloth = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170b18" stop-opacity="1"/><stop offset=".5" stop-color="#1c0c18" stop-opacity=".84"/><stop offset="1" stop-color="#2a0f18" stop-opacity=".46"/></linearGradient></defs>${cl}<path d="M20 540H1080V${Y + 3}H1040L${X.slice().reverse().map((x) => `${x} ${Math.round(up(x) + 3)}`).join("L")}H20Z" fill="url(#${id})"/><path d="${lit}" fill="none" stroke="#ff9a48" stroke-width="5" opacity=".55"/><path d="${fold}" fill="none" stroke="${E.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
  const light = open > .01 ? `<path d="${gap}" fill="#fff0b4"/><path d="M${Math.round(560 - 262 * .5)} ${Y - 30 * open}L660 ${Y - 30 * open}L692 ${Y + 1}L330 ${Y + 1}Z" fill="#e8a45c" opacity="${open > .5 ? 1 : 0}"/><path d="M300 ${Y}L700 ${Y}L800 1010L220 1010Z" fill="#ffb860" opacity="${Math.round(26 * open) / 100}"/>` : "";
  return { gap, light, cloth };
}
SHOT[28] = (q, x, t) => {
  const O = [.25, .4, .55, .7].map((a) => ss(a, a + .13, q)), sl = ss(.8, 1.1, q), g1 = clamp((q - .72) / .76), d1 = (d) => { const v = clamp(d, -.3, 1.2); return [lerp(420, 520, v), lerp(1440, 772, v > 1 ? 1 + (v - 1) * .2 : 1 - (1 - v) ** 1.6), lerp(1, .26, clamp(v))]; }, open = ss(.76, .92, q) - ss(1.4, 1.5, q) - .07 * kick(q, 1.5, .3, 5), HW = hem28(open);
  let away = "";
  if (q > .72 && g1 < 1) { const a = d1(g1 * 1.38 - .05), b = d1(g1 * 1.38 + .4), n = d1(g1 * 1.38 - .36), id = TT.uid("aw"); away = `<clipPath id="${id}"><path d="M-200 782H1300V2050H-200Z${HW.gap}"/></clipPath><g clip-path="url(#${id})">` + strip28(d1, g1 * 1.38 - .05, g1 * 1.38 + .4) + H.shoes({ from: [n[0] + 20, n[1] + 40 * n[2]], to: [a[0], a[1]], k: 250 * n[2], k2: 210 * a[2], n: 4, hana: true, t, jolt: 5, dark: .3 }) + "</g>"; }
  const curl = 1 - ss(1.5, 1.95, q);
  return UNDER({ t, cam: [1.08 - .04 * x.u, [545, 900]], feet: { l: [210, 1350, -11], r: [742, 1300, 11], tw: .5 * curl + .12 * Math.sin(q * 9) * ss(1.7, 2, q), tw2: -.5 * curl - .12 * Math.sin(q * 9 + 1) * ss(1.7, 2, q) }, behind: HW.light + away + HW.cloth, hold: q < 1.12 ? 1 : 0, open: O, slip: sl });
};
SHOT[29] = (q, x, t) => {
  const c = 1.9; if (q < c) {
    const r = clamp((q - .58) / .62), d = 1 - (1 - r) ** 1.7, bx = lerp(1190, 716, d), by = 1440 + 12 * d, see = ss(1.12, 1.26, q), up = ss(1.52, 1.68, q), w = ky(q, [[0, 1], [.12, .9], [.26, 1], [.46, 1], [.98, 0]]);
    return ALONEM({ t, cam: [1 + .03 * q / c, [500, 960]], wipe: w > .001 ? w : 0, sh: .35 * Math.abs(Math.sin(q * 9)) * (1 - ss(.9, 1.1, q)), ball: r > 0 && { x: bx, y: by, ang: TH.rollAng(bx - 716, 104) + 12 }, mika: { tear: [.9, .7], yaw: ky(q, [[1.1, 14], [1.4, 26], [1.56, 26], [1.8, 20]]), pitch: ky(q, [[0, 2], [.3, 7], [1.15, 5], [1.4, 15], [1.56, 15], [1.8, 0]]), look: [lerp(.1, .8, see) - .3 * up, lerp(.1, .95, see) * (1 - up)], expr: q < 1.5 ? ex("joycry", "wonder", (q - 1.14) / .25) : ex("wonder", "stare", (q - 1.6) / .2), blink: q > 1.1 ? 0 : blinkAt(t, 1) } });
  }
  return ALONEH({ t, cam: [1, [560, 940]], hana: { roll: 17, yaw: -10, look: [-.35, .02], expr: "wait" } });
};
SHOT[30] = (q, x, t) => {
  const e = end(x, "L26"), a = at(x, "L26"), Kn = TP.KNOCKS[30], r = ss(a - .3, a + .6, q) * .55 + ss(e + .1, e + .8, q) * .45;
  return ALONEH({ t, cam: [1 + .08 * x.u, [560, 900]], tap: Kn, rise: r, hana: { roll: ky(q, [[0, 17], [a - .15, 17], [a + .25, 4], [e, 4], [e + .5, -5]]), yaw: -10, look: [ky(q, [[0, -.35], [a - .1, -.05]]), .02], expr: ex("wait", "playful", (q - a + .15) / .25), talk: x.talk("L26", t), dy: -.05 * r } });
};
SHOT[31] = (q, x, t) => {
  const c = 2.4, cb = 1.3, P = TP.PLANTS[31]; if (q >= cb && q < c) return CLIMBB({ t, p: q - cb, hit: kick(q, P[2], .22, 7) }); if (q < c) {
    const u = ky(q, [[0, .1], [.35, .24], [.62, .26], [.92, .38], [1.12, .4], [1.62, .72], [1.82, .73], [2.2, 1]]), r = [.42, .5, 1.0].map((a) => 330 * ss(a, a + .75, q) ** .8), hit = P.reduce((v, p) => v + kick(q, p, .22, 7), 0);
    return CLIMBA({ t, cam: [1 + .05 * q / c, [430, 960], [0, hit * 5]], u, bulge: ky(q, [[0, .75], [.9, .55], [1.5, 0]]), drag: ss(1.5, 2.3, q), roll: r, fall: [.9, 1.02, 1.55].map((a) => clamp((q - a) / .5)), mk: ss(.9, 2.3, q), hana: { look: [.45, .15], expr: ex("playful", "calmKind", (q - .2) / .4), roll: 5 * Math.sin(q * 1.3) } });
  }
  const p = q - c, a = ky(p, [[0, .3], [.55, .62], [.72, .63], [1.05, 1]]), push = 1 - ss(0, .5, p);
  // her hand is planted on the mat and she pulls herself up to it, twice; it never hangs in the air (G1)
  const hop = ss(.52, .68, p), bx = V.WALL.belt.x + (1 - a) * 560, kw = V.WALL.heads.mika.k, wr = [(lerp(760, 622, hop) - bx) / kw, (1496 - 80 * Math.sin(Math.PI * hop) - V.WALL.belt.y) / kw], near = { hand: "plant", ang: 156, side: -1, wr, el: [(wr[0] - .62) / 2 - .3, (wr[1] - 1.78) / 2] };
  return WALL({ t, cam: [1 + .34 * ss(.3, 2.05, p), [520, 640]], push, arrive: a, arm: ss(.75, 1.35, p), reach: 0, near, sc: p < .95 ? { state: "across", u: 1, sag: lerp(.5, .1, a), endA: { side: 1 } } : { state: "through", u: ss(.95, 1.75, p) }, shake: 1, mika: { yaw: lerp(34, 22, ss(1.2, 1.7, p)), expr: "stare", look: [.9, .1], pitch: 0, blink: 0 }, hana: { yaw: -30, expr: "calmKind", look: [-.7, .1], roll: -6 + 6 * (1 - a) } });
};
SHOT[32] = (q, x, t) => {
  const e = end(x, "L27"), wd = at(x, "L27", "more"), blk = [].concat(x.cues.black)[0] - x.t0, r = ss(.12, .5, q), mo = ss(e + .2, blk - .1, q);
  return WALL({ t, cam: [1 + .05 * clamp(q / blk), [540, 780]], reach: r, shut: ss(.48, .7, q), shade: clamp((q - blk + .62) / .6), breath: 1 + mo, mika: { yaw: 22, roll: 9, tear: .85, expr: q < 1.3 ? ex({ name: "terror", wet: 1, mo: .03 }, HURT, (q - .95) / .3) : ex(HURT, { ...HURT, mo: .1, ms: -.45, mr: .55, open: 1.1, low: 0 }, mo), look: [ky(q, [[.1, .2], [.3, -.1], [.75, -.1], [1.0, .85]]), ky(q, [[.1, .3], [.3, .95], [.75, .95], [1.0, .05]])], pitch: ky(q, [[.2, 4], [.45, 10], [.8, 10], [1.1, 0]]), blink: q < 1.4 ? 0 : blinkAt(t, 1) * (1 - mo) }, hana: { yaw: -30, roll: -12, look: [-.75, ky(q, [[0, .5], [.6, .5], [.8, 0]])], talk: x.talk("L27", t), expr: ex("calmKind", "sad", (q - wd) / .3) } });
};
export function draw(n, t, x) { const f = SHOT[n]; if (!f) throw new Error("tt scene b: no shot " + n); return f(t - x.t0, x, t); }
export const HAVE = Object.keys(SHOT).map(Number);

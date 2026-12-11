// Folklore stock: people on the ground (K2, 11 Dec 2026, Jorogumo; DESIGN.md section 4). USAGE HEADER: written last, see the end of the work.
import { solve, add, sub, mul, len, unit, project, unproject, clamp, smooth, D2R, lerp } from "../../kit/skeleton.mjs";
import { stand } from "../../kit/moves.mjs";
import { INK, n, smoothD, pathD, mix, shadeOf, uid, inkW } from "./draw.mjs";
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";

const ease = smooth;
const val = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d);       // a number or a function of t (s)
const sdOf = (S) => (S === "L" ? 1 : -1);
const other = (S) => (S === "L" ? "R" : "L");
// a foot target given by its ANKLE (the stock foot is placed by its ball): heel up `pitch` deg about the ball
const ballFor = (ankle, pitch, P) => { const F = P.foot, c = Math.cos(pitch * D2R), s = Math.sin(pitch * D2R), a = -0.47 * F, b = P.ankle; return [ankle[0], ankle[1] - (-a * s + b * c), ankle[2] - (a * c + b * s)]; };
// a screen point -> the figure point at depth cz, undoing the whole-body roll at.rot (about the pelvis, which is `pivot`)
function toFig(sp, at, Y, pivot, cz = 0) {
  const un = (q) => { const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), z = -q[0] * s + q[2] * c; return [at.x + (q[0] * c + q[2] * s) * at.k, at.y - q[1] * at.k + z * at.k * (at.dz ?? 0)]; };
  let u = sp;
  if (at.rot) { const o = un(pivot), a = -at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = sp[0] - o[0], dy = sp[1] - o[1]; u = [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca]; }
  return unproject(u, at, Y, cz);
}
// half thickness (hh) of the body round each joint, for "lowest point of the body" (the contact with the surface is computed, never placed)
const RAD = { head: 0.52, shoulderL: 0.28, shoulderR: 0.28, chest: 0.3, waist: 0.3, pelvis: 0.3, hipL: 0.3, hipR: 0.3, kneeL: 0.24, kneeR: 0.24, ankleL: 0.17, ankleR: 0.17, toeL: 0.12, toeR: 0.12, elbowL: 0.2, elbowR: 0.2, wristL: 0.14, wristR: 0.14 };
// lowest screen y of the body (px) over the joints in `names`, each plus its radius
const lowest = (R, k, names) => Math.max(...names.map((nm) => R.P[nm][1] + (RAD[nm] ?? 0.2) * k));
const JN = Object.keys(RAD);

// ================================================================== lieSide
export function lieSide(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view ?? "side", x0 = o.x ?? 540, surf = o.y ?? 1000;
  const edge = o.edge ?? 1e9, water = o.water ?? surf + 0.5 * k, S0 = o.slide ?? {}, sl = S0.d ? S0.d * ease((t - (S0.t0 ?? 0)) / (S0.dur ?? 2)) : 0;
  const footIn = clamp(val(o.footIn, t)), sink = clamp(val(o.sink, t)), wake = clamp(val(o.wake, t)), curl = o.curl ?? 0.45;
  const rot = -90 * dir, Y = (o.yaw ?? (view === "above" ? -38 : -12)) * dir, B = dir > 0 ? "R" : "L", T = other(B);   // B = the bottom side, T = the top side
  const x = x0 + dir * sl * k;
  const lids = o.lids ?? "fakeSleep", pulse = (o.pulse ?? []).some((tp) => t >= tp && t < tp + 4 / 30);
  const build = (atY) => {
    const at = { x, y: atY, k, yaw: Y, rot, on: o.on }, p = stand(t, { contra: dir, blinks: [] }, P);
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = -dir * 34 * wake; p.bend = 14 + 10 * wake; p.roll = 0; p.legPole = [0, 0, 1];
    p.head = { yaw: 0, nod: 8 - 6 * wake, tilt: -dir * 14 * (1 - wake) };
    p.expr = wake > 0.25 ? "shout" : lids === "open" ? "calm" : lids === "slit" || pulse ? { state: "slit", slit: 1 } : "fakeSleep";
    p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const pivot = [0, P.hip, 0], th = P.thigh + P.shin;
    const leg = (S, over) => {
      const sd = sdOf(S), D = th * (0.97 - 0.3 * curl), ph = (10 + 22 * curl) * D2R, up = S === T ? 1 : 0;
      let an = [sd * (S === B ? 0.14 : 0.3), P.hip - D * Math.cos(ph), D * Math.sin(ph) + 0.2 * up];
      if (over) { const rest = project(an, at, Y, pivot), hang = [edge + 0.22 * k + (o.footDx ?? 0) * k + sl * k * 0.4, lerp(surf - 0.1 * k, water + 0.55 * k * sink, 1)];
        const tg = [lerp(rest[0], hang[0], footIn), lerp(rest[1], hang[1], footIn)]; an = toFig(tg, at, Y, pivot, 0.1 + 0.2 * up); an[2] = Math.max(an[2], 0.1); }
      p.feet[S] = { ball: ballFor(an, 66, P), pitch: 66, planted: false, yaw: 0 };
    };
    p.feet = {}; leg(B, false); leg(T, footIn > 0 || sink > 0);
    // arms: the bottom arm reaches up past the head and folds back under the cheek (the head lies on it); the top arm lies forward over the waist
    const T0 = solve({ ...p, hands: {} }, P).T, shB = B === "L" ? T0.sL : T0.sR, shT = T === "L" ? T0.sL : T0.sR, sB = sdOf(B), sT = sdOf(T);
    const hB = { at: add(shB, [sB * 0.05, 0.97 * (P.ua + P.fa), 0.1]), elbow: add(shB, [sB * 0.1, P.ua, 0.05]), pose: "open" };   // straight on under the head: the arm is her pillow
    const wrT = [sT * 0.5, P.hip - 0.45, 0.75], hT = { at: wrT, elbow: add(shT, [sT * 0.7, -0.4, 0.3]), pose: "open" };
    if (wake > 0 && o.grabAt) { const g = toFig(o.grabAt, at, Y, pivot, 0.3); hT.at = add(wrT, mul(sub(g, wrT), wake)); hT.elbow = add(hT.elbow, mul(sub(add(shT, [sT * 0.5, 0.1, 0.6]), hT.elbow), wake)); }
    p.hands = { [B]: hB, [T]: hT };
    return { at, p };
  };
  let atY = surf - 0.6 * k, F = build(atY), R;
  const names = JN.filter((nm) => !(footIn > 0 || sink > 0) || !(nm.endsWith(T) && /knee|ankle|toe/.test(nm)));   // the hanging leg is in the water: not part of the contact
  for (let i = 0; i < 4; i++) {
    R = person.fig.solve(F.p, F.at);
    const keep = names.filter((nm) => R.P[nm][0] < edge);
    atY += surf - lowest(R, k, keep); F = build(atY);
  }
  R = person.fig.solve(F.p, F.at);
  const pt = (nm) => [R.P[nm][0], R.P[nm][1]];
  return { kind: "lieSide", pose: F.p, at: F.at, dir, view, surf, edge, water, x,
    ankle: { L: pt("ankleL"), R: pt("ankleR") }, foot: pt("ankle" + T), toe: pt("toe" + T), headAt: pt("head"), wrist: pt("wrist" + T), hip: pt("pelvis"),
    cut: footIn > 0 || sink > 0 ? { y: water, x: edge, keep: "above" } : null, state: { pose: F.p } };
}

// the figure, with the water cut when the legs are in the pool: everything right of `edge` and under `water` is hidden (clip the whole figure)
export function drawLie(person, s, o = {}) {
  const ds = person.layers?.length ? drawLayered : drawStock, svg = ds(person, s.pose, s.at);
  if (!(s.cut && o.cut !== false)) return svg;
  const id = uid("lc"), W = 4000;
  return `<clipPath id="${id}"><path d="M-${W},-${W} H${W} V${n(s.cut.y)} H${n(s.cut.x)} V${W} H-${W} Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

// ================================================================== futonLie
const QUILT = { indigo: "#4f5f8c", rust: "#a65a3a", pink: "#dba9a6" };
const rotv = (d, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; };
const bisect = (f, lo, hi) => { let a = lo, b = hi; const fa = f(a) > 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((f(m) > 0) === fa) a = m; else b = m; } return (a + b) / 2; };
const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// the foot pitch (deg, heel up about the ball) that makes the foot's heel -> toe axis point `target` deg on SCREEN (0 = right, 90 = down) after the body is rolled by `rot` (a foot faces the figure's forward, which at yaw Y points screen right when sin Y > 0)
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
function footPitchFor(Y, rot, target) {
  const f = Math.sin(Y * D2R) >= 0 ? 1 : -1; let best = 0, be = 1e9;
  for (let p = -85; p <= 85; p += 1) { const a = Math.atan2(Math.sin(p * D2R), f * Math.cos(p * D2R)) / D2R + rot, e = Math.abs(wrap(a - target)); if (e < be) { be = e; best = p; } }
  return best;
}

export function futonLie(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view ?? "side", Y = (view === "above34" ? 50 : 90) * dir;
  const pillow = o.pillow ?? [300, 800], pillowH = o.pillowH ?? 0.35, mat = o.mat ?? pillow[1] + (pillowH + 0.5) * k, rb = P.pelvisBack, nearS = dir > 0 ? "R" : "L", th = P.thigh + P.shin;
  // ---- the lying fit: the pelvis rests on the mattress, the head centre lands on the pillow point (the torso rises over the mattress by whatever that takes)
  const p0 = stand(0, { contra: dir, blinks: [] }, P); p0.root = [0, P.hip, 0]; p0.head = { yaw: 0, nod: -6, tilt: 0 };
  const J0 = solve(p0, P).J, at0 = { x: 0, y: 0, k, yaw: Y }, hs = project(J0.head, at0, Y, J0.pelvis), ps = project(J0.pelvis, at0, Y, J0.pelvis), d0 = [hs[0] - ps[0], hs[1] - ps[1]];
  const pelY = mat - rb * k, angLie = bisect((a) => pillow[1] - rotv(d0, dir * a)[1] - pelY, -89.9, -20);
  const pel = [pillow[0] - rotv(d0, dir * angLie)[0], pelY];                      // the pelvis on screen: fixed for the whole move
  // ---- phases
  const uS = o.sitUp == null ? 0 : ease((t - o.sitUp) / (o.sitDur ?? 14 / 30)), kn = clamp(val(o.knees, t, o.wallSit != null ? ease((t - o.wallSit) / 0.8) : 0));
  const angSit = o.sitAng ?? (o.wallSit != null ? -8 : -4), pel0 = [...pel];
  // o.wall (px x of the wall behind the head end): he scoots back until the back of his pelvis touches it, over o.scootDur (0.7 s) from the end of the sit-up; backX = that wall point
  const scT = o.wall == null ? 0 : ease((t - ((o.sitUp ?? 0) + (o.sitDur ?? 14 / 30) * 0.6)) / (o.scootDur ?? 0.7)), scD = o.wall == null ? 0 : pel0[0] - (o.wall + dir * (rb + 0.12) * k);
  pel[0] = pel0[0] - scD * scT;
  const atPel = (rot) => ({ x: pel[0], y: pel[1] + P.hip * k, k, yaw: Y, rot, on: o.on }), pivot = [0, P.hip, 0];
  const hipLie = (S) => { const q = project([sdOf(S) * P.hw, P.hip, 0], atPel(dir * angLie), Y, pivot); return q; };
  const pf = (rot) => footPitchFor(Y, rot, dir > 0 ? -75 : -105);   // the foot keeps its lying look on screen (toes up, 15 deg toward the feet end) while the body turns
  const make = (angN, dozeN, hands) => {
    const rot = dir * angN, at = atPel(rot), p = stand(t, { contra: dir, blinks: [] }, P);
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = 0; p.bend = 0; p.roll = 0; p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const eyes = o.eyes ?? "shut", look = o.lookAt ? clamp((o.lookAt[0] - pillow[0]) / (3 * k), -1, 1) : 0;
    p.expr = eyes === "shut" ? { state: "calm", blink: 1 } : eyes === "look" ? { state: "calm", look } : (o.expr ?? "calm");
    p.head = { yaw: 0, nod: lerp(-6, 6, uS) + 30 * dozeN, tilt: dir * 25 * dozeN };
    p.feet = {}; p.legPoles = {};
    for (const S of ["L", "R"]) {
      const hl = hipLie(S), hp = project([sdOf(S) * P.hw, P.hip, 0], at, Y, pivot), D = lerp(0.97 * th, 0.82 * P.thigh, kn) * k, an = [hl[0] + dir * D, mat - (P.ankle + 0.08) * k];
      const tg = toFig(an, at, Y, pivot, hp[2]), q = pf(rot);
      p.feet[S] = { ball: ballFor(tg, q, P), pitch: q, planted: false, yaw: 0 };
      p.legPoles[S] = toFig([(hp[0] + an[0]) / 2, (hp[1] + an[1]) / 2 - k], at, Y, pivot, hp[2]);
    }
    p.hands = {};
    const T1 = solve({ ...p, hands: {} }, P).T, sdn = sdOf(nearS), shN = nearS === "L" ? T1.sL : T1.sR;
    if ((o.arm ?? "under") === "out" && uS < 0.5) p.hands[nearS] = { at: [sdn * 0.42, P.hip - 0.2, 0.5], elbow: add(shN, [sdn * 0.5, -0.4, 0.4]), pose: "open" };
    if (uS > 0 && !hands) for (const S of ["L", "R"]) {   // sitting up: the hands rest in the lap, on the quilt
      const sh = S === "L" ? T1.sL : T1.sR, hang = add(sh, [sdOf(S) * 0.05, -0.985 * (P.ua + P.fa), 0]), lap = toFig([pel[0] + dir * (0.55 + 0.35 * (S === nearS ? 0 : 1)) * k, pel[1] - 0.3 * k], at, Y, pivot, project([sdOf(S) * P.sw, P.shoulder, 0], at, Y, pivot)[2]);
      p.hands[S] = { at: add(hang, mul(sub(lap, hang), uS)), elbow: add(sh, [sdOf(S) * 0.4, -0.9, 0.2 + 0.4 * uS]), pose: "open" };
    }
    if (hands) for (const S of ["L", "R"]) p.hands[S] = { at: toFig(hands[S], at, Y, pivot, project([sdOf(S) * P.sw, P.shoulder, 0], at, Y, pivot)[2]), elbow: add(solve({ ...p, hands: {} }, P).T[S === "L" ? "sL" : "sR"], [sdOf(S) * 0.5, -0.8, 0.3]), pose: o.axe ? "hold" : "open" };
    return { p, at, R: person.fig.solve(p, at) };
  };
  const wantHands = o.axe && (kn > 0.5);
  let F = make(lerp(angLie, angSit, uS), 0, null);
  const kneeTop = () => [(F.R.P.kneeL[0] + F.R.P.kneeR[0]) / 2, Math.min(F.R.P.kneeL[1], F.R.P.kneeR[1])];
  let k0 = kneeTop(), ang = lerp(angLie, angSit, uS), dozeU = 0;
  const handsAt = (kt) => ({ R: [kt[0] - dir * 0.1 * k, kt[1] - 0.1 * k], L: [kt[0] + dir * 0.28 * k, kt[1] - 0.08 * k] });
  if (wantHands) { F = make(ang, 0, handsAt(k0)); k0 = kneeTop(); }
  if (o.doze != null && uS >= 1) {
    const aim = [k0[0] - dir * 0.05 * k, k0[1] - 0.42 * k], v = [aim[0] - pel[0], aim[1] - pel[1]], angD = dir * ((Math.atan2(v[1], v[0]) - Math.atan2(d0[1], d0[0])) / D2R);
    dozeU = ease((t - o.doze) / (o.dozeDur ?? 1.0)); ang = lerp(angSit, angD, dozeU);
    F = make(ang, dozeU, wantHands ? handsAt(k0) : null);
  }
  const R = F.R, pt = (nm) => [R.P[nm][0], R.P[nm][1]], mdp = (a, b) => mid2(pt(a), pt(b));
  // ---- the quilt stations (screen): start (chest -> lap), pelvis, knees, ankles, toes; [centre, half thickness hh, half width hh]
  const hd = unit([hs[0] - ps[0], hs[1] - ps[1], 0]), hdir = rotv([hd[0], hd[1]], dir * angLie), dq = (P.waistH - P.hip + 0.55 * P.upper) * k;
  const s0 = [lerp(pel[0] + hdir[0] * dq, pel[0] + dir * 0.25 * k, uS), lerp(pel[1] + hdir[1] * dq, pel[1] - 0.05 * k, uS)];
  const st = [{ c: s0, th: lerp(0.3, 0.42, uS), w: 0.6 }, { c: [pel[0], pel[1] + 0.02 * k], th: lerp(0.36, 0.48, uS), w: 0.55 }, { c: mdp("kneeL", "kneeR"), th: 0.26, w: 0.45 }, { c: mdp("ankleL", "ankleR"), th: 0.2, w: 0.4 }, { c: mdp("toeL", "toeR"), th: 0.16, w: 0.3 }];
  return { kind: "futonLie", pose: F.p, at: F.at, dir, view, mat, pel, ang, uS, knees: kn, dozeU, quilt: o.quilt ?? "indigo", head: pt("head"), pillow, knee: k0, backX: pel[0] - dir * (rb + 0.12) * k, scoot: scT,
    wrist: { L: pt("wristL"), R: pt("wristR") }, near: nearS, stations: st, Y, mat0: mat, state: { pose: F.p } };
}

// the quilt over the body from the chest (or the lap) to the toes: a draped hull round the stations, a turned cuff at the top, 3 quilting lines
function quiltSvg(s, k, colour) {
  const base = QUILT[colour] ?? colour, shade = shadeOf(base), lite = mix(base, "#ffffff", 0.22), sY = Math.abs(Math.sin(s.Y * D2R)), cY = Math.abs(Math.cos(s.Y * D2R)), dir = s.dir;
  const sm = (u) => u * u * (3 - 2 * u), top = [], bot = [], N = 6, st = s.stations;
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < N; j++) {
    const u = j / N, e = sm(u), a = st[i], b = st[i + 1], c = [lerp(a.c[0], b.c[0], u), lerp(a.c[1], b.c[1], u)], th = lerp(a.th, b.th, e), w = lerp(a.w, b.w, e), h = (th * sY + w * cY + 0.1) * k;
    top.push([c[0], c[1] - h]); bot.push([c[0], Math.max(c[1] + (th * sY + w * cY * 0.9) * k * 0.9, s.mat0 + 0.02 * k)]);
  }
  const e = st[st.length - 1], e0 = e.c, hE = (e.th * sY + e.w * cY + 0.1) * k;
  top.push([e0[0], e0[1] - hE]); bot.push([e0[0], Math.max(e0[1] + (e.th * sY) * k, s.mat0 + 0.02 * k)]);
  const tip = [e0[0] + dir * 0.18 * k, (top.at(-1)[1] + bot.at(-1)[1]) / 2], hd = [top[0][0] - dir * 0.0, top[0][1]], tl = [bot[0][0], bot[0][1]];
  const pts = [...top, tip, ...bot.slice().reverse()], d = smoothD(pts, true, 0.25), id = uid("qc");
  let g = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${d}" fill="${base}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  // a soft shade low on the body side, a lighter band along the top, the turned cuff at the start, quilting lines across
  const lowEdge = bot.map((q, i) => [q[0], lerp(q[1], top[i][1], 0.0)]);
  g += `<path d="${pathD([...top.map((q, i) => [q[0], lerp(q[1], bot[i][1], 0.55)]), ...bot.slice().reverse()])}" fill="${shade}" opacity="0.45"/>`;
  g += `<path d="${pathD([...top, ...top.map((q) => [q[0], q[1] + 0.13 * k]).reverse()])}" fill="${lite}" opacity="0.7"/>`;
  void lowEdge;
  const cu = Math.min(top.length - 1, 3);   // cuff = the first 0.25 hh of the quilt
  g += `<path d="${pathD([top[0], top[cu], bot[cu], bot[0]])}" fill="${lite}"/><path d="${pathD([top[cu], bot[cu]], false)}" stroke="${shade}" stroke-width="${n(Math.max(1.5, 0.025 * k))}" fill="none"/>`;
  for (const f of [0.3, 0.55, 0.8]) { const i = Math.round(f * (top.length - 1)); g += `<path d="M${n(top[i][0])},${n(top[i][1] + 0.1 * k)} Q${n(top[i][0] + dir * 0.06 * k)},${n((top[i][1] + bot[i][1]) / 2)} ${n(bot[i][0])},${n(bot[i][1])}" stroke="${shade}" stroke-width="${n(Math.max(1.2, 0.02 * k))}" fill="none" opacity="0.55"/>`; }
  void hd; void tl;
  return g + `</g>`;
}

// the person lying + the quilt over the body, in the right order; the arm that is out is drawn again over the quilt (clipped round its wrist)
export function drawFuton(person, s, o = {}) {
  const ds = person.layers?.length ? drawLayered : drawStock, k = s.at.k;
  let svg = ds(person, s.pose, s.at);
  if (o.quilt !== false) svg += quiltSvg(s, k, s.quilt);
  if (s.pose.hands?.[s.near] && s.uS < 0.5 && o.quilt !== false) {   // the arm that lies out is on top of the quilt: redraw it through a mask of its own outline
    const R = person.fig.solve(s.pose, s.at), id = uid("fa"), pa = R.parts.find((p) => p.name === "arm" + s.near), ph = R.parts.find((p) => p.name === "hand" + s.near);
    const dd = [pa, ph].map((p) => pathD(p.outline)).join(" ");
    svg += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><path d="${dd}" fill="#fff" stroke="#fff" stroke-width="${n(0.06 * k)}" stroke-linejoin="round"/></mask><g mask="url(#${id})">${quiet(() => ds(person, s.pose, s.at))}</g>`;
  }
  return svg;
}
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function quiet(fn) { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } }

// ================================================================== dragFeetFirst
// the girl on her front, dragged by the ankles: head and arms trail toward the head side, the feet lead
export function dragFeetFirst(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, view = o.view ?? "side", rev = !!o.reverse, speed = o.speed ?? 1.2, T = o.period ?? 16 / 30;
  const h = o.heading ?? (o.dir < 0 ? 180 : 0), fd = [Math.cos(h * D2R), Math.sin(h * D2R)], hd = [-fd[0], -fd[1]], dir = fd[0] >= 0 ? 1 : -1;   // fd = the screen direction the feet lead; hd = toward her head
  const rot = h - 90, Y = view === "above" ? (dir > 0 ? 150 : -150) : -90 * dir, floor = o.y ?? 1000, th = P.thigh + P.shin;
  const tt = t - (o.t0 ?? 0), trav = (rev ? -1 : 1) * speed * Math.max(0, tt), x0 = o.x ?? 540, y0 = o.pelY ?? (floor - 0.4 * k);
  const pelX = x0 + fd[0] * trav * k, pelY0 = (view === "above" ? y0 : floor) + (view === "above" ? fd[1] * trav * k : 0);
  const pivot = [0, P.hip, 0], ankY = floor - (P.ankle + (rev ? 0.06 : 0.28)) * k;
  const claw = (u) => { u = ((u % 1) + 1) % 1; const R0 = 0.94 * (P.ua + P.fa), drift = 0.6 * speed * T * 0.5; return u < 0.5 ? { rel: R0 - drift * (u / 0.5), lift: 0, grip: true } : { rel: R0 - drift + drift * ease((u - 0.5) / 0.5), lift: 0.12 * Math.sin(Math.PI * (u - 0.5) / 0.5), grip: false }; };
  const build = (atY) => {
    const at = { x: pelX, y: atY, k, yaw: Y, rot, on: o.on }, p = stand(tt, { contra: dir, blinks: [] }, P), pel = [pelX, atY - P.hip * k];
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = 0; p.bend = 0; p.roll = 0; p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    p.expr = o.expr ?? "fear";
    p.head = { yaw: 0, nod: -12, tilt: view === "above" ? 0 : dir * 55 };
    p.feet = {}; p.legPoles = {};
    const q = footPitchFor(Y, rot, dir > 0 ? 12 : 168);   // toes trail along the floor, pointing away from the head
    for (const S of ["L", "R"]) {
      const hp = project([sdOf(S) * P.hw, P.hip, 0], at, Y, pivot), an = [hp[0] + fd[0] * 1.02 * th * k, view === "above" ? hp[1] + fd[1] * 1.02 * th * k : ankY];
      p.feet[S] = { ball: ballFor(toFig(an, at, Y, pivot, hp[2]), q, P), pitch: q, planted: false, yaw: 0 };
      p.legPoles[S] = [0, 0, 0.3];   // knees only bend forward (down on a prone body): the legs are drawn straight
    }
    p.hands = {};
    const T0 = solve({ ...p, hands: {} }, P).T;
    for (const S of ["L", "R"]) {
      const shS = project(S === "L" ? T0.sL : T0.sR, at, Y, pivot), cz = shS[2], sh3 = S === "L" ? T0.sL : T0.sR;
      let w, pose = "open";
      if (rev && o.handsTo) { w = [o.handsTo[0] + (S === "L" ? 1 : -1) * 0.1 * k * Math.abs(fd[1] ? 1 : 0), o.handsTo[1] + (S === "L" ? 1 : -1) * 0.1 * k * (fd[1] ? 0 : 1)]; pose = "hold"; }
      else { const c = claw(tt / T + (S === "L" ? 0 : 0.5)); w = [shS[0] + hd[0] * c.rel * k, (view === "above" ? shS[1] + hd[1] * c.rel * k : floor - 0.14 * k) - c.lift * k]; pose = c.grip ? "hold" : "open"; }
      p.hands[S] = { at: toFig(w, at, Y, pivot, cz), elbow: add(sh3, [sdOf(S) * 0.5, 0.2, 0.9]), pose };
    }
    return { p, at };
  };
  let atY = (view === "above" ? y0 : floor - 0.4 * k) + P.hip * k, F = build(atY), R;
  if (view !== "above") {
    const names = JN.filter((nm) => !/^head|toe|wrist|elbow/.test(nm));   // the wrists are pinned to the floor on screen: the body settles on its own parts
    for (let i = 0; i < 4; i++) { R = person.fig.solve(F.p, F.at); atY += floor - lowest(R, k, names); F = build(atY); }
  }
  R = person.fig.solve(F.p, F.at);
  const pt = (nm) => [R.P[nm][0], R.P[nm][1]];
  const cut = o.cut ? { c: o.cut.c ?? o.cut, n: o.cut.n ?? fd } : null;   // the dark corner: keep what is behind the line (points p with (p - c) . n < 0)
  return { kind: "dragFeetFirst", pose: F.p, at: F.at, view, heading: h, dir, floor, x: pelX, ankle: { L: pt("ankleL"), R: pt("ankleR") }, ankleMid: mid2(pt("ankleL"), pt("ankleR")), headAt: pt("head"), wrist: { L: pt("wristL"), R: pt("wristR") }, hip: pt("pelvis"), cut, state: { pose: F.p } };
}
// the drag drawn, the legs swallowed by the dark corner: a half-plane cut (o.cut = { c: [x, y], n: [nx, ny] }), the figure kept where (p - c) . n < 0
export function drawDrag(person, s) {
  const ds = person.layers?.length ? drawLayered : drawStock, svg = ds(person, s.pose, s.at);
  if (!s.cut) return svg;
  const id = uid("dc"), c = s.cut.c, nn = unit([s.cut.n[0], s.cut.n[1], 0]), tg = [-nn[1], nn[0]], W = 5000;
  const a = [c[0] + tg[0] * W, c[1] + tg[1] * W], b = [c[0] - tg[0] * W, c[1] - tg[1] * W];
  return `<clipPath id="${id}"><path d="${pathD([a, b, [b[0] - nn[0] * W, b[1] - nn[1] * W], [a[0] - nn[0] * W, a[1] - nn[1] * W]])}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

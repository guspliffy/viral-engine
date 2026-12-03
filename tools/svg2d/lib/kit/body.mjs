// Character kit: drawFigure(ch, pose, at) -> svg. Solves the pose, projects every joint, draws the body from the joints in the look and skin of
// `ch`, and logs arms, hands, the head and the planted feet, so armcheck / handcheck / headcheck / contactcheck judge a kit figure with no extra code.
//   ch = { name, prop: "adult" | { ... }, skin, look: "legend" | "oldcel" }     at = { x, y, k, yaw, rot, dz, floor, owner }   (SPEC.md)
import { propOf, solve, project, n, clamp, D2R, mv, add } from "./skeleton.mjs";
import { LOOKS } from "./looks.mjs";
import { MANNEQUIN } from "./skins.mjs";
import { mittHand, attachedNeck, logArm } from "../limbs.mjs";
import { logFoot } from "../contacts.mjs";
import { smooth as ocSmooth } from "../oldcel.mjs";

const ang = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R;   // screen angle of a -> b (0 = up, + clockwise)
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
const mixHex = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// the shoulder fix (Sol r1 #15, #21): every sleeve starts INSIDE the torso outline; SHOULDERS logs, per drawFigure call, each arm's start point and the torso polygon it must lie in (kit-selftest point-in-polygon)
export const SHOULDERS = [];
// the joint log (Sol r2, kit-selftest "2d joints"): per drawFigure call, hips = every thigh root (dome centre / radius, half width of the tube's first edge, the cover polygon it hides under), elbows = every elbow disc (radius, half width of the tube there, the bend between the bones, the distance of the tight axis points)
export const JOINTS = { hips: [], elbows: [] };
export const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

// Mary's side-view shoe profile (legend-mary.mjs SIDEF): ball at 0,0, x forward, y up = negative, units of the foot length
const SIDEF = [[-0.6, 0], [-0.7, -0.04], [-0.74, -0.13], [-0.71, -0.25], [-0.63, -0.36], [-0.61, -0.56], [-0.35, -0.56], [-0.31, -0.37], [-0.13, -0.26], [0.09, -0.18], [0.23, -0.13], [0.3, -0.06], [0.27, 0], [0, 0]];

// the joints of a figure in px (rolled by at.rot about the pelvis): Jp[name] = [sx, sy, depth]
export function joints(ch, pose, at) {
  const { J, short, T } = solve(pose, ch.prop ?? "adult"), Y = (at.yaw ?? 0) + (pose.yaw ?? 0), Jp = {};
  for (const key of Object.keys(J)) Jp[key] = project(J[key], at, Y, J.pelvis);
  return { J, Jp, short, T, Y, P: T.P };
}

// the hand a figure draws, as limbs.mjs sees it (for heldProp / gripTarget): { wrist: {x, y}, ang, scale, pose }
export function handOf(ch, pose, at, S) {
  const { Jp, P } = joints(ch, pose, at), h = pose.hands?.[S] ?? {}, el = Jp["elbow" + S], wr = Jp["wrist" + S];
  return { wrist: { x: wr[0], y: wr[1] }, ang: h.ang ?? ang(el, wr), scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}

export function drawFigure(ch, pose, at) {
  SHOULDERS.length = 0; JOINTS.hips.length = 0; JOINTS.elbows.length = 0;
  const { J, Jp, T, Y, P } = joints(ch, pose, at), sk = ch.skin ?? MANNEQUIN, look = LOOKS[ch.look ?? "legend"], k = at.k, rot = at.rot ?? 0;
  const owner = at.owner ?? ch.name ?? "fig", sd0 = 100 + hashStr(owner), skin = sk.skinCol ?? "#c48a5e", skinS = mixHex(skin, "#3a1a10", 0.38);
  const top = sk.top ?? { col: "#8a2e3a", sleeve: 1 }, bot = sk.bottom ?? { kind: "trousers", col: "#4a4a6a" }, shoeS = sk.shoe ?? { col: "#2a2020", kind: "shoe" };
  const sY = Math.sin(Y * D2R), cY = Math.cos(Y * D2R), xy = (p) => [p[0], p[1]], parts = []; let order = 0;
  const put = (depth, svg) => { if (svg) parts.push({ d: depth, o: order++, s: svg }); };
  const rotv = (dx, dy) => { const r = rot * D2R; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
  const HD = (P.headK ?? 1) * k;   // the drawn head height in px (headK set field: big HK heads; 1 = the kit's own one head height)
  const hookCtx = { J: Jp, k, HD, yaw: Y, owner, look, P, depth: Jp.pelvis[2] };
  const hook = (name, c, depth) => { const r = sk[name]?.(c); if (!r) return; if (typeof r === "string") put(depth, r); else put(r.depth ?? depth, r.svg); };

  // ---- the spine in px: the perpendicular of each segment is the screen "across" direction at that level
  const pel = xy(Jp.pelvis), wai = xy(Jp.waist), che = xy(Jp.chest), upv = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
  const u1 = upv(pel, wai), u2 = upv(wai, che), rightOf = (u) => [-u[1], u[0]], R1 = rightOf(u1), R2 = rightOf(u2);
  const ex = (a, b) => Math.sqrt((a * cY) ** 2 + (b * sY) ** 2), nearLeft = sY > 0, asym = 1 + 0.15 * Math.abs(Math.sin(2 * Y * D2R));
  const half = (a) => { const e = ex(a, P.torsoDepth / 2) * k; return nearLeft ? [e * asym, e] : [e, e * asym]; };   // [screen-left, screen-right]; the near half is wider in 3/4
  const sSh = half(P.sw + 0.12), sW = half(P.hw * 0.95), sH = half(P.hw + 0.08), at2 = (c, d, a) => [c[0] + d[0] * a, c[1] + d[1] * a];
  const lvl = (c, R, e) => [at2(c, R, -e[0]), at2(c, R, e[1])];   // [left point, right point] in screen

  // ---- skin hook: back (long hair, a cape), drawn first
  hook("back", hookCtx, -1e3);

  // ---- the torso outline (computed before the legs: the hip cover below uses it)
  // the chest level is never narrower than its own shoulder joints (+ 0.08 hh): a twisted, pitched or rolled chest (a turn, a crawl) keeps its joints inside the outline (Sol r1 #15, #21)
  // Sol r2 #38 #40: the chest outline is cut to the PROJECTED shoulder joints plus a margin that follows the yaw ellipse (0.12 hh in front view, half the torso depth in side view), so the outline's shoulder points sit on the sleeve roots at every yaw / twist (the ellipse alone left a wide shoulder outline while the sleeves had already turned)
  const shP = ["L", "R"].map((S) => xy(Jp["shoulder" + S])), shOff = shP.map((q) => (q[0] - che[0]) * R2[0] + (q[1] - che[1]) * R2[1]), shM = ex(0.12, P.torsoDepth / 2) * k, [jl, jr] = shOff[0] <= shOff[1] ? shP : [shP[1], shP[0]];
  const sl = at2(jl, R2, -shM * (nearLeft ? asym : 1)), sr = at2(jr, R2, shM * (nearLeft ? 1 : asym));   // the outline's two shoulder points ARE the projected joints pushed out along the chest line by a margin that follows the yaw ellipse (0.12 hh in front view, half the torso depth in side view)
  // Sol r2 #42: the waist level sits on the BISECTOR of the lower and upper spine segments (mitred, factor <= 1.5): the outline of the pelvis-waist and waist-chest segments bends as one line, so a chest folded forward (kneel-over, crawl) opens no diagonal seam and no step at the rear waist
  const bv = [u1[0] + u2[0], u1[1] + u2[1]], bm = Math.hypot(bv[0], bv[1]), ub = bm > 1e-6 ? [bv[0] / bm, bv[1] / bm] : u1, Rb = rightOf(ub), mit = Math.min(1.5, 1 / Math.max(0.01, ub[0] * u1[0] + ub[1] * u1[1]));
  const [wl, wr] = lvl(wai, Rb, [sW[0] * mit, sW[1] * mit]), [hl, hr] = lvl(pel, R1, sH);
  const torsoPts = [at2(sl, u2, 0.02 * k), at2(mid(sl, sr, 0.28), u2, 0.14 * k), at2(mid(sl, sr, 0.72), u2, 0.14 * k), at2(sr, u2, 0.02 * k), wr, hr, at2(mid(hr, hl, 0.15), u1, -0.14 * k), at2(mid(hr, hl, 0.85), u1, -0.14 * k), hl, wl];
  // what the waist turn of this outline would be with a straight spine (kit-selftest 2d: the bend adds only the spine's own bend to it): [right, left] from the offsets of the shoulder / waist / hip points along their own level lines
  const straight0 = [[sr, che, R2, wr, wai, Rb, hr, pel, R1], [sl, che, R2, wl, wai, Rb, hl, pel, R1]].map(([a_, ca, Ra, b_, cb, Rb_, c_, cc, Rc]) => { const ea = (a_[0] - ca[0]) * Ra[0] + (a_[1] - ca[1]) * Ra[1], eb = ((b_[0] - cb[0]) * Rb_[0] + (b_[1] - cb[1]) * Rb_[1]) / mit, ec = (c_[0] - cc[0]) * Rc[0] + (c_[1] - cc[1]) * Rc[1], L2_ = d2(wai, che), L1_ = d2(pel, wai); return Math.abs(Math.atan2(ec - eb, L1_) - Math.atan2(eb - ea, L2_)) / D2R; });
  // the hip cover: the torso outline grown 1.5 px, as a path (the legs are clipped by it near the hip)
  let coverPts = null;
  const hipCover = (() => { const cx = torsoPts.reduce((a_, q) => a_ + q[0], 0) / torsoPts.length, cy = torsoPts.reduce((a_, q) => a_ + q[1], 0) / torsoPts.length, g = torsoPts.map((q) => { const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; return [q[0] + dx / m * 1.5, q[1] + dy / m * 1.5]; }); coverPts = ocSmooth(g, true, 10); return "M" + coverPts.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z"; })();
  // ---- legs
  const legCol = bot.kind === "trousers" ? bot.col : (bot.legCol ?? skin), under = bot.kind !== "trousers";
  const frontish = Math.abs(sY) < 0.5;
  for (const S of ["R", "L"]) {
    const hip = xy(Jp["hip" + S]), kn = xy(Jp["knee" + S]), an = xy(Jp["ankle" + S]), ft = pose.feet?.[S] ?? {}, pitch = ft.pitch ?? 0, planted = ft.planted !== false, keepFlat = planted || ft.flat;
    // Sol r2 #35-#48: the thigh root is a DOME of radius legW/2 about the hip joint (never a square top), and the part of the leg that lies inside the torso outline (grown 1.5 px) within one thigh length of the hip is clipped away: the thigh comes out from under the hem at any leg angle, yaw or lean
    const rr = P.legW * k / 2, disc = (r_) => Array.from({ length: 16 }, (_, i) => [hip[0] + r_ * Math.cos(i * Math.PI / 8), hip[1] + r_ * Math.sin(i * Math.PI / 8)]);
    // circle (outlined) under the tube, then the tube, then a fill-only disc over the tube's flat top edge: the root reads as a round hip
    let s = look.shape(disc(rr), legCol, { seed: sd0 + (S === "L" ? 3 : 4) }) + look.tube([hip, kn, an], [P.legW * 0.88 * k, P.legW * 0.8 * k, P.legW * 0.55 * k], legCol, { seed: sd0 + (S === "L" ? 1 : 2) }) + look.shape(disc(rr * 0.97), legCol, { seed: sd0 + (S === "L" ? 3 : 4), line: false });
    JOINTS.hips.push({ owner: `${owner}.${S}`, hip, r: rr, startHalf: P.legW * 0.88 * k / 2, R: P.thigh * k * 0.95, cover: coverPts, pelvis: pel, k });
    const cid = `kj-${String(owner).replace(/[^A-Za-z0-9]/g, "_")}-${S}`, R_ = P.thigh * k * 0.95, BIG = "M-9999,-9999H9999V9999H-9999Z";
    s = `<clipPath id="${cid}"><path clip-rule="evenodd" d="${BIG}${hipCover}"/><path clip-rule="evenodd" d="${BIG}M${n(hip[0] + R_)},${n(hip[1])}A${n(R_)},${n(R_)} 0 1 0 ${n(hip[0] - R_)},${n(hip[1])}A${n(R_)},${n(R_)} 0 1 0 ${n(hip[0] + R_)},${n(hip[1])}Z"/></clipPath><g clip-path="url(#${cid})">${s}</g>`;
    if (shoeS.kind === "boot") s += look.tube([an, mid(an, kn, 0.4)], [P.legW * 0.62 * k, P.legW * 0.7 * k], shoeS.col, { seed: sd0 + 5 });
    const ball = xy(Jp["ball" + S]), heel = xy(Jp["heel" + S]), toe = xy(Jp["toe" + S]), vy = Y + (ft.yaw ?? 0), sv = Math.sin(vy * D2R), cv = Math.cos(vy * D2R);
    const col = shoeS.kind === "bare" ? skin : shoeS.col, F = P.foot * k;
    if (Math.abs(sv) > 0.75) {   // side view: Mary's profile, heel up about the ball (a planted foot keeps its forefoot flat)
      const sg = (toe[0] - heel[0]) >= 0 ? 1 : -1, p = pitch * D2R, c = Math.cos(p), sn = Math.sin(p);
      const pts = SIDEF.map(([x, y]) => { const keep = keepFlat && x > 0, r = keep ? [x, y] : [x * c - y * sn, x * sn + y * c], o = rotv(sg * r[0] * F, r[1] * F); return [ball[0] + o[0], ball[1] + o[1]]; });
      s += look.shape(pts, col, { seed: sd0 + 7 });
    } else if (cv > 0) {   // front: a rounded wedge from the ankle down to the toes
      const lo = [ball[0], Math.max(ball[1], toe[1])], w1 = 0.17 * k, w2 = 0.22 * k, a = an;
      const o = (dx, dy) => { const r = rotv(dx, dy); return [r[0], r[1]]; };
      const p = (c, dx, dy) => { const r = o(dx, dy); return [c[0] + r[0], c[1] + r[1]]; };
      s += look.shape([p(a, -w1, -0.04 * k), p(a, w1, -0.04 * k), p(lo, w2, -0.05 * k), p(lo, w2 * 0.6, 0.06 * k), p(lo, -w2 * 0.6, 0.06 * k), p(lo, -w2, -0.05 * k)], col, { seed: sd0 + 8 });
    } else {   // back: a heel cup
      const a = an, hb = [heel[0], Math.max(heel[1], an[1] + 0.12 * k)], w1 = 0.15 * k, p = (c, dx, dy) => { const r = rotv(dx, dy); return [c[0] + r[0], c[1] + r[1]]; };
      s += look.shape([p(a, -w1, -0.03 * k), p(a, w1, -0.03 * k), p(hb, w1 * 1.1, 0), p(hb, 0, 0.05 * k), p(hb, -w1 * 1.1, 0)], col, { seed: sd0 + 9 });
    }
    if (ft.kind && sk.foot) { const c = sk.foot({ S, kind: ft.kind, ball, heel, toe, ankle: an, k, pitch, planted, view: sv, owner, look, shoe: shoeS }); if (c) s += typeof c === "string" ? c : c.svg; }   // a creature's own foot (feet.X.kind = "goose"); a skin with no hook gets the normal shoe
    // the leg is drawn before the torso when it is a front / back view of trousers or a skirt (a hip tube must not cross the body)
    const dep = under || frontish ? Jp.pelvis[2] - 0.5 : Jp["knee" + S][2];
    put(dep, s);
    if (at.floor) logFoot({ owner: `${owner}.${S}`, at: [Jp["ball" + S][0], Jp["ball" + S][1] - Jp["ball" + S][2] * k * (at.dz ?? 0)], planted, on: ft.on ?? at.floor.id });
  }
  // knees and palms that touch the floor (or a ledge): pose.contacts.{kneeL, kneeR, handL, handR} = { p: [x, y, z] the contact point, planted, on }
  if (at.floor) for (const [key, c] of Object.entries(pose.contacts ?? {})) { const q = project(c.p, at, Y, J.pelvis); logFoot({ owner: `${owner}.${key}`, at: [q[0], q[1] - q[2] * k * (at.dz ?? 0)], planted: !!c.planted, on: c.on ?? at.floor.id }); }

  if (bot.kind === "skirt" || bot.kind === "robe") {   // hem points follow the knees so the legs move under it
    const hemY = bot.kind === "robe" ? P.ankle : bot.hem ?? 1.2, h3 = project([J.pelvis[0], hemY, J.pelvis[2]], at, Y, J.pelvis), kx = [Jp.kneeL[0], Jp.kneeR[0]];
    const x0 = Math.min(hl[0], hr[0], ...kx) - 0.3 * k, x1 = Math.max(hl[0], hr[0], ...kx) + 0.3 * k, hy = h3[1];
    const hem = [0, 0.25, 0.5, 0.75, 1].map((u) => [x0 + (x1 - x0) * u, hy + Math.sin(u * Math.PI) * 0.05 * k]);
    put(Jp.pelvis[2] - 0.2, look.shape([hl, hr, ...hem.slice().reverse()], bot.col, { seed: sd0 + 20 }));
  } else if (bot.kind === "coat") {   // a man's coat below the hip (Bodom 3 Dec, KIT NEEDS 6): two tails, each hung on its own hip -> knee (-> ankle) line, so the tails part in a stride,
    // follow the thighs in a sit and show the trouser legs (bot.legCol) below the hem; bot.hem = the hem height at rest (hh, default 0.1 thigh above the knee); a front opening
    // line (bot.opening, default true) runs from the waist to the hem when the front is seen; the far tail is drawn first, both under the torso
    const hemY = bot.hem ?? P.knee + 0.1 * P.thigh, c0 = mid(hl, hr), tails = [];
    for (const S of ["L", "R"]) {
      const hp = xy(Jp["hip" + S]), kn = xy(Jp["knee" + S]), an = xy(Jp["ankle" + S]), f = (P.hip - hemY) / (P.thigh || 1);
      const hc = f <= 1 ? mid(hp, kn, f) : mid(kn, an, Math.min(1, (f - 1) * P.thigh / (P.shin || 1))), dir = upv(hp, f <= 1 ? kn : an), pp = rightOf(dir);
      const toC = Math.sign((c0[0] - hp[0]) * pp[0] + (c0[1] - hp[1]) * pp[1]) || 1, wl = P.legW * k * 0.5;
      const outer = d2(hl, hp) <= d2(hr, hp) ? hl : hr, hemIn = at2(hc, pp, toC * (wl + 0.12 * k)), hemOut = at2(hc, pp, -toC * (wl + 0.22 * k));
      tails.push({ z: Jp["knee" + S][2], pts: [at2(outer, u1, 0.15 * k), at2(c0, u1, 0.15 * k), hemIn, hemOut], hemIn });
    }
    tails.sort((a, b) => a.z - b.z);
    let cs = tails.map((t, i) => look.shape(t.pts, bot.col, { seed: sd0 + 23 + i })).join("");
    if (bot.opening !== false && cY > 0.3) cs += look.line([c0, mid(tails[0].hemIn, tails[1].hemIn)], look.lw * 0.9, look.ink);
    put(Jp.pelvis[2] - 0.2, cs);
  } else put(Jp.pelvis[2] - 0.1, look.shape([at2(hl, u1, -0.05 * k), at2(hr, u1, -0.05 * k), at2(mid(hr, hl, 0.5), u1, -0.3 * k)], bot.col, { seed: sd0 + 21, line: false }));
  put(Jp.waist[2], look.shape(torsoPts, top.col, { seed: sd0 + 22 }));
  hook("over", hookCtx, Jp.waist[2] + 0.001);

  // ---- arms: ONE continuous sleeve tube shoulder -> elbow -> wrist, the hand under it
  const sleeve = top.sleeve ?? 1, ctxHeadH = k, handScale = P.hand * k / 280;
  for (const S of ["L", "R"]) {
    const sh = xy(Jp["shoulder" + S]), el = xy(Jp["elbow" + S]), wr_ = xy(Jp["wrist" + S]), h = pose.hands?.[S] ?? {}, own = `${owner}.${S}`;
    const aw = P.armW * k, l1 = d2(sh, el), l2 = d2(el, wr_), tot = l1 + l2 || 1, fa = ang(el, wr_), hang = h.ang ?? (h.dir ? ang(Jp["wrist" + S], project(add(J["wrist" + S], h.dir), at, Y, J.pelvis)) : fa), handSkin = h.glove ?? (typeof sk.glove === "object" ? sk.glove?.[S] : sk.glove) ?? skin;   // glove colour: pose.hands.X.glove, else skin.glove ("#hex" or { L, R }); the kit mitten is drawn in it
    let s = "";
    if (sk.hand) s += sk.hand({ ...hookCtx, x: wr_[0], y: wr_[1], ang: hang, scale: handScale, pose: h.pose ?? "open", owner: own, hand: h, glove: handSkin === skin ? null : handSkin });
    else s += mittHand({ hand: { x: wr_[0], y: wr_[1] }, ang: hang, scale: handScale, skin: handSkin, pose: h.pose ?? "open", owner: own, headH: k, holds: h.holds, reach: h.reach, touch: h.touch, bar: h.bar });
    const widthAt = (len) => { const u = len / tot, e = l1 / tot; return u <= e ? aw * (1 + (0.85 - 1) * (u / e)) : aw * (0.85 + (0.7 - 0.85) * ((u - e) / (1 - e))); };
    // the sleeve starts 0.15 hh inside the torso toward the neck (marched toward the torso's centre until it is inside the outline), and a cap of radius 0.6 armW sits on the joint: no yaw, twist or roll can open a gap
    const nk = xy(Jp.neck), dn = upv(sh, nk), chestEdge = (q) => (d2(q, sl) <= d2(q, sr) ? sl : sr), cen = [torsoPts.reduce((a, q) => a + q[0], 0) / torsoPts.length, torsoPts.reduce((a, q) => a + q[1], 0) / torsoPts.length];
    let s0 = at2(sh, dn, 0.15 * k); for (let i = 0; i < 12 && !inPoly(s0, torsoPts); i++) s0 = mid(s0, cen, 0.25);
    SHOULDERS.push({ owner: own, p: s0, joint: sh, poly: torsoPts, edge: chestEdge(sh), across: R2, spine: [u1, u2], straight: straight0, k });
    const capR = aw * 0.6, cap = (col, sd_) => look.shape(Array.from({ length: 12 }, (_, i) => [sh[0] + capR * Math.cos(i * Math.PI / 6), sh[1] + capR * Math.sin(i * Math.PI / 6)]), col, { seed: sd_ });
    // Sol r2 #38 #40: the sleeve tube starts ON the shoulder joint (inside the cap, no flat end hooks into the chest) and a fill-only disc over its start hides the tube's end edge; s0 stays the logged point inside the torso
    const capFill = (col, sd_) => look.shape(Array.from({ length: 12 }, (_, i) => [sh[0] + capR * 0.97 * Math.cos(i * Math.PI / 6), sh[1] + capR * 0.97 * Math.sin(i * Math.PI / 6)]), col, { seed: sd_, line: false });
    // Sol r2 #45 #47: the elbow is a real hinge: the axis turns TIGHT around the elbow (a point 0.22 of a bone either side of it, so a shallow bend reads as an angle, not a bow) and a round elbow disc (outlined under the tube, fill-only over it) keeps the outer contour round at any bend, even a forearm doubled back along the upper arm
    const el0 = Math.min(0.22, 0.5), elbowPts = (e) => { const a1 = mid(el, sh, el0), a2 = mid(el, e, el0); return { ax: [sh, a1, el, a2, e], w: [aw, widthAt(l1 * (1 - el0)), widthAt(l1), widthAt(l1 + el0 * d2(el, e)), widthAt(l1 + d2(el, e))] }; };
    const armPart = (f, col, sdA, sdB) => {   // the sleeve / skin tube from the shoulder to the share f of the arm: { svg, end }
      const L = f * tot;
      if (L <= l1 * 1.02) { const e = mid(sh, el, L / (l1 || 1)); return { svg: cap(col, sdA) + look.tube([sh, mid(sh, e, 0.5), e], [aw, widthAt(L / 2), widthAt(L)], col, { seed: sdB }) + capFill(col, sdA), end: e }; }
      const e = mid(el, wr_, (L - l1) / (l2 || 1)), q = elbowPts(e), er = widthAt(l1) / 2, disc = (r_) => Array.from({ length: 12 }, (_, i) => [el[0] + r_ * Math.cos(i * Math.PI / 6), el[1] + r_ * Math.sin(i * Math.PI / 6)]);
      if (f >= 0.999) { const u1_ = upv(el, sh), u2_ = upv(el, wr_); JOINTS.elbows.push({ owner: own, el, r: er, hw: widthAt(l1) / 2, bend: Math.acos(Math.max(-1, Math.min(1, u1_[0] * u2_[0] + u1_[1] * u2_[1]))) / D2R, tight: Math.max(d2(q.ax[1], el) / (l1 || 1), d2(q.ax[3], el) / (l2 || 1)), k }); }
      return { svg: cap(col, sdA) + look.shape(disc(er), col, { seed: sdA + 5 }) + look.tube(q.ax, q.w, col, { seed: sdB }) + capFill(col, sdA) + look.shape(disc(er * 0.97), col, { seed: sdA + 5, line: false }), end: e };
    };
    let cuff = wr_, glove = wr_;
    const sdS = S === "L" ? 1 : 2;
    if (sleeve < 0.999) {
      s += armPart(1, skin, sd0 + 40 + sdS, sd0 + 30 + sdS).svg;
      if (sleeve > 0.01) { const q = armPart(sleeve, top.col, sd0 + 42 + sdS, sd0 + 32 + sdS); s += q.svg; cuff = q.end; }
      glove = null;
    } else s += armPart(1, top.col, sd0 + 40 + sdS, sd0 + 30 + sdS).svg;
    const dep = h.top ? 900 : h.under ? Jp.waist[2] - 0.05 : (Jp["shoulder" + S][2] + Jp["elbow" + S][2] + Jp["wrist" + S][2]) / 3 + 0.35;   // h.under: the arm goes under the torso and any `over` hook (an arm inside a sleeping bag); h.top: over every body part and hook (< 900), under the head (a forearm lying ON the bag)
    put(dep, s);
    const trueLen = (P.ua + P.fa) * k, fore = Math.min(1, (l1 + l2) / trueLen);
    logArm({ owner: own, shoulder: sh, elbow: el, wrist: wr_, k: 1, headH: ctxHeadH, headW: 0.8 * k, handLen: P.hand * k, sleeveW: aw, cuff, glove, midX: che[0], side: Math.abs(sY) > 0.85, fore: Math.round(fore * 1e3) / 1e3, holding: h.pose === "hold" || (h.holds != null), under: dep < Jp.waist[2] });
  }

  parts.sort((a, b) => a.d - b.d || a.o - b.o);
  let svg = parts.map((p) => p.s).join("");

  // ---- neck + head (always last): attachedNeck logs the head
  const hx = xy(Jp.head), nb = xy(Jp.neck), hj = T.Rh ? project(add(J.head, mv(T.Rh, [0, 1, 0])), at, Y, J.pelvis) : null;
  const rotH = hj ? ang(hx, hj) : 0, hd = pose.head ?? {}, yawH = Y + (pose.twist ?? 0) + clamp(hd.yaw ?? 0, -80, 80), cH = Math.cos(yawH * D2R);
  const view = cH > 0.5 ? "front" : cH < -0.5 ? "back" : "side";
  // headK: the head joint is the DRAWN head's centre, the jaw sits headK / 2 below it, the head is logged at its drawn size (headcheck) and the skin draws it at ctx.k = HD
  svg += attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hx[0], y: hx[1] }, rot: rotH, scale: 1, jaw: 0.5 * HD, owner, headH: HD, headW: 0.78 * HD, k: 1, view, hidden: !!P.neckHidden, wTop: P.neckW * k / 2, wBot: P.neckW * k / 2 * 1.1, skin, skinS, lw: look.lw * 0.8 });
  const ctx = { x: hx[0], y: hx[1], k: HD, u: k, headK: P.headK ?? 1, yaw: yawH, tilt: rotH, nod: hd.nod ?? 0, expr: pose.expr ?? "calm", blink: pose.blink ?? 0, talk: pose.talk ?? 0, owner, look };
  const hh = sk.head?.(ctx);
  svg += typeof hh === "string" ? hh : hh?.svg ?? "";
  return `<g class="kit-${owner}">${svg}</g>`;
}

// Character kit: drawFigure(ch, pose, at) -> svg. Solves the pose, projects every joint, draws the body from the joints in the look and skin of
// `ch`, and logs arms, hands, the head and the planted feet, so armcheck / handcheck / headcheck / contactcheck judge a kit figure with no extra code.
//   ch = { name, prop: "adult" | { ... }, skin, look: "legend" | "oldcel" }     at = { x, y, k, yaw, rot, dz, floor, owner }   (SPEC.md)
import { propOf, solve, project, n, clamp, D2R, mv, add } from "./skeleton.mjs";
import { LOOKS } from "./looks.mjs";
import { MANNEQUIN } from "./skins.mjs";
import { mittHand, attachedNeck, logArm } from "../limbs.mjs";
import { logFoot } from "../contacts.mjs";

const ang = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R;   // screen angle of a -> b (0 = up, + clockwise)
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
const mixHex = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// the shoulder fix (Sol r1 #15, #21): every sleeve starts INSIDE the torso outline; SHOULDERS logs, per drawFigure call, each arm's start point and the torso polygon it must lie in (kit-selftest point-in-polygon)
export const SHOULDERS = [];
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
  SHOULDERS.length = 0;
  const { J, Jp, T, Y, P } = joints(ch, pose, at), sk = ch.skin ?? MANNEQUIN, look = LOOKS[ch.look ?? "legend"], k = at.k, rot = at.rot ?? 0;
  const owner = at.owner ?? ch.name ?? "fig", sd0 = 100 + hashStr(owner), skin = sk.skinCol ?? "#c48a5e", skinS = mixHex(skin, "#3a1a10", 0.38);
  const top = sk.top ?? { col: "#8a2e3a", sleeve: 1 }, bot = sk.bottom ?? { kind: "trousers", col: "#4a4a6a" }, shoeS = sk.shoe ?? { col: "#2a2020", kind: "shoe" };
  const sY = Math.sin(Y * D2R), cY = Math.cos(Y * D2R), xy = (p) => [p[0], p[1]], parts = []; let order = 0;
  const put = (depth, svg) => { if (svg) parts.push({ d: depth, o: order++, s: svg }); };
  const rotv = (dx, dy) => { const r = rot * D2R; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
  const hookCtx = { J: Jp, k, yaw: Y, owner, look, P, depth: Jp.pelvis[2] };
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

  // ---- legs
  const legCol = bot.kind === "trousers" ? bot.col : (bot.legCol ?? skin), under = bot.kind !== "trousers";
  const frontish = Math.abs(sY) < 0.5;
  for (const S of ["R", "L"]) {
    const hip = xy(Jp["hip" + S]), kn = xy(Jp["knee" + S]), an = xy(Jp["ankle" + S]), ft = pose.feet?.[S] ?? {}, pitch = ft.pitch ?? 0, planted = ft.planted !== false, keepFlat = planted || ft.flat;
    let s = look.tube([hip, kn, an], [P.legW * k, P.legW * 0.8 * k, P.legW * 0.55 * k], legCol, { seed: sd0 + (S === "L" ? 1 : 2) });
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

  // ---- torso (one closed shape) and the bottom garment
  // the chest level is never narrower than its own shoulder joints (+ 0.08 hh): a twisted, pitched or rolled chest (a turn, a crawl) keeps its joints inside the outline (Sol r1 #15, #21)
  { const off = ["L", "R"].map((S) => { const q = xy(Jp["shoulder" + S]); return (q[0] - che[0]) * R2[0] + (q[1] - che[1]) * R2[1]; }); sSh[0] = Math.max(sSh[0], -Math.min(...off) + 0.08 * k); sSh[1] = Math.max(sSh[1], Math.max(...off) + 0.08 * k); }
  const [sl, sr] = lvl(che, R2, sSh), [wl, wr] = lvl(wai, R1, sW), [hl, hr] = lvl(pel, R1, sH);
  const torsoPts = [at2(sl, u2, 0.02 * k), at2(mid(sl, sr, 0.28), u2, 0.14 * k), at2(mid(sl, sr, 0.72), u2, 0.14 * k), at2(sr, u2, 0.02 * k), wr, hr, at2(mid(hr, hl, 0.15), u1, -0.14 * k), at2(mid(hr, hl, 0.85), u1, -0.14 * k), hl, wl];
  if (bot.kind === "skirt" || bot.kind === "robe") {   // hem points follow the knees so the legs move under it
    const hemY = bot.kind === "robe" ? P.ankle : bot.hem ?? 1.2, h3 = project([J.pelvis[0], hemY, J.pelvis[2]], at, Y, J.pelvis), kx = [Jp.kneeL[0], Jp.kneeR[0]];
    const x0 = Math.min(hl[0], hr[0], ...kx) - 0.3 * k, x1 = Math.max(hl[0], hr[0], ...kx) + 0.3 * k, hy = h3[1];
    const hem = [0, 0.25, 0.5, 0.75, 1].map((u) => [x0 + (x1 - x0) * u, hy + Math.sin(u * Math.PI) * 0.05 * k]);
    put(Jp.pelvis[2] - 0.2, look.shape([hl, hr, ...hem.slice().reverse()], bot.col, { seed: sd0 + 20 }));
  } else put(Jp.pelvis[2] - 0.1, look.shape([at2(hl, u1, -0.05 * k), at2(hr, u1, -0.05 * k), at2(mid(hr, hl, 0.5), u1, -0.3 * k)], bot.col, { seed: sd0 + 21, line: false }));
  put(Jp.waist[2], look.shape(torsoPts, top.col, { seed: sd0 + 22 }));
  hook("over", hookCtx, Jp.waist[2] + 0.001);

  // ---- arms: ONE continuous sleeve tube shoulder -> elbow -> wrist, the hand under it
  const sleeve = top.sleeve ?? 1, ctxHeadH = k, handScale = P.hand * k / 280;
  for (const S of ["L", "R"]) {
    const sh = xy(Jp["shoulder" + S]), el = xy(Jp["elbow" + S]), wr_ = xy(Jp["wrist" + S]), h = pose.hands?.[S] ?? {}, own = `${owner}.${S}`;
    const aw = P.armW * k, l1 = d2(sh, el), l2 = d2(el, wr_), tot = l1 + l2 || 1, fa = ang(el, wr_), hang = h.ang ?? (h.dir ? ang(Jp["wrist" + S], project(add(J["wrist" + S], h.dir), at, Y, J.pelvis)) : fa), handSkin = skin;
    let s = "";
    if (sk.hand) s += sk.hand({ ...hookCtx, x: wr_[0], y: wr_[1], ang: hang, scale: handScale, pose: h.pose ?? "open", owner: own, hand: h });
    else s += mittHand({ hand: { x: wr_[0], y: wr_[1] }, ang: hang, scale: handScale, skin: handSkin, pose: h.pose ?? "open", owner: own, headH: k, holds: h.holds, reach: h.reach, touch: h.touch, bar: h.bar });
    const widthAt = (len) => { const u = len / tot, e = l1 / tot; return u <= e ? aw * (1 + (0.85 - 1) * (u / e)) : aw * (0.85 + (0.7 - 0.85) * ((u - e) / (1 - e))); };
    // the sleeve starts 0.15 hh inside the torso toward the neck (marched toward the torso's centre until it is inside the outline), and a cap of radius 0.6 armW sits on the joint: no yaw, twist or roll can open a gap
    const nk = xy(Jp.neck), dn = upv(sh, nk), cen = [torsoPts.reduce((a, q) => a + q[0], 0) / torsoPts.length, torsoPts.reduce((a, q) => a + q[1], 0) / torsoPts.length];
    let s0 = at2(sh, dn, 0.15 * k); for (let i = 0; i < 12 && !inPoly(s0, torsoPts); i++) s0 = mid(s0, cen, 0.25);
    SHOULDERS.push({ owner: own, p: s0, joint: sh, poly: torsoPts });
    const capR = aw * 0.6, cap = (col, sd_) => look.shape(Array.from({ length: 12 }, (_, i) => [sh[0] + capR * Math.cos(i * Math.PI / 6), sh[1] + capR * Math.sin(i * Math.PI / 6)]), col, { seed: sd_ });
    const sub = (f) => {   // the sleeve axis from the shoulder to the share f of the arm
      const L = f * tot;
      if (L <= l1) { const e = mid(sh, el, L / (l1 || 1)); return { ax: [s0, sh, mid(sh, e, 0.5), e], w: [aw, aw, widthAt(L / 2), widthAt(L)] }; }
      const e = mid(el, wr_, (L - l1) / (l2 || 1)); return { ax: [s0, sh, el, e], w: [aw, aw, widthAt(l1), widthAt(L)] };
    };
    let cuff = wr_, glove = wr_;
    if (sleeve < 0.999) {
      s += cap(skin, sd0 + 40 + (S === "L" ? 1 : 2)) + look.tube([s0, sh, el, wr_], [aw, aw, widthAt(l1), widthAt(tot)], skin, { seed: sd0 + 30 + (S === "L" ? 1 : 2) });
      if (sleeve > 0.01) { const q = sub(sleeve); s += cap(top.col, sd0 + 42 + (S === "L" ? 1 : 2)) + look.tube(q.ax, q.w, top.col, { seed: sd0 + 32 + (S === "L" ? 1 : 2) }); cuff = q.ax[q.ax.length - 1]; }
      glove = null;
    } else s += cap(top.col, sd0 + 40 + (S === "L" ? 1 : 2)) + look.tube([s0, sh, el, wr_], [aw, aw, widthAt(l1), widthAt(tot)], top.col, { seed: sd0 + 30 + (S === "L" ? 1 : 2) });
    const dep = (Jp["shoulder" + S][2] + Jp["elbow" + S][2] + Jp["wrist" + S][2]) / 3 + 0.35;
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
  svg += attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hx[0], y: hx[1] }, rot: rotH, scale: 1, jaw: 0.5 * k, owner, headH: k, headW: 0.78 * k, k: 1, view, wTop: P.neckW * k / 2, wBot: P.neckW * k / 2 * 1.1, skin, skinS, lw: look.lw * 0.8 });
  const ctx = { x: hx[0], y: hx[1], k, yaw: yawH, tilt: rotH, nod: hd.nod ?? 0, expr: pose.expr ?? "calm", blink: pose.blink ?? 0, talk: pose.talk ?? 0, owner, look };
  const hh = sk.head?.(ctx);
  svg += typeof hh === "string" ? hh : hh?.svg ?? "";
  return `<g class="kit-${owner}">${svg}</g>`;
}

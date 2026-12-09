// Character kit: drawFigure(ch, pose, at) -> svg. Solves the pose, projects every joint, draws the body from the joints in the look and skin of
// `ch`, and logs arms, hands, the head and the planted feet, so armcheck / handcheck / headcheck / contactcheck judge a kit figure with no extra code.
//   ch = { name, prop: "adult" | { ... }, skin, look: "legend" | "oldcel" }     at = { x, y, k, yaw, rot, dz, floor, owner }   (SPEC.md)
import { propOf, solve, project, n, clamp, smooth as smoothstep, D2R, mv, add } from "./skeleton.mjs";
import { LOOKS, cleanLook } from "./looks.mjs";
import { MANNEQUIN } from "./skins.mjs";
import { mittHand, attachedNeck, logArm, logLeg } from "../limbs.mjs";
import { logFoot } from "../contacts.mjs";
import { smooth as ocSmooth } from "../oldcel.mjs";

const ang = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R;   // screen angle of a -> b (0 = up, + clockwise)
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
const mixHex = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// the shoulder fix (Sol r1 #15, #21): every sleeve starts INSIDE the torso outline; SHOULDERS logs, per drawFigure call, each arm's start point and the torso polygon it must lie in (kit-selftest point-in-polygon)
export const SHOULDERS = [];
// the joint log (Sol r2, kit-selftest "2d joints"): per drawFigure call, hips = every thigh root (the two corners of the tube's first edge, the pelvis polygon they hide in, the cover polygon), pelvis = every pelvis bean (polygon, forward axis on screen, torso hem points), elbows = every elbow disc (radius, half width of the tube there, the bend between the bones, the distance of the tight axis points)
export const JOINTS = { hips: [], elbows: [], pelvis: [] };
// the pelvis (Fable 5.2 design, 3 Dec 2026, Jonny on the Lake Bodom draft: "the hips of the characters look weird"): ONE rounded bean in the bottom garment colour,
// rigid with the pelvis (not the thighs), that covers both thigh roots: half width hipX + legW * 0.44 + 0.03, front pelvisFront 0.28, seat pelvisBack 0.31 (slim 0.27) behind the joint,
// top 0.12 above the joint, 0.85 wide (under the torso: Fable's 0.22 poked out beside the waist taper), bottom 0.32 below at the centre and 0.26 at the sides (fuller than Fable's 0.30 / 0.20, so the bean holds
// the thigh root at any leg angle); a thigh lifted past 35-55 deg (sitting) flattens the bottom to 0.26.
// Built in figure space (superellipse rings, exponent 3.2 in front, 2.2 at the rear; the rear top slopes from 0.55 of the depth into the back, Fable check: no square seat block / shelf), projected, convex hull -> screen polygon. Replaces the hip discs and the crotch triangle.
const PELVIS_N = 3.2, PELVIS_N_REAR = 2.2, sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm3 = (v) => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hull2 = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
export function pelvisShape(J, P, at, Y) {
  const ax = nrm3(sub3(J.hipL, J.hipR)), u0 = sub3(J.waist, J.pelvis), up = nrm3(sub3(u0, ax.map((x) => x * dot3(u0, ax)))), fw = cross3(ax, up);
  const lift = Math.max(...["L", "R"].map((S) => Math.acos(clamp(-dot3(nrm3(sub3(J["knee" + S], J["hip" + S])), up), -1, 1)) / D2R)), sit = smoothstep((lift - 35) / 20);
  const a = P.hipX + P.legW * 0.44 + 0.03, zf = P.pelvisFront, zb = -P.pelvisBack, zc = (zf + zb) / 2, d = (zf - zb) / 2, top = 0.12, botS = 0.26, botC = 0.32 + (0.26 - 0.32) * sit, pw = (c, n_) => Math.sign(c) * Math.abs(c) ** (2 / n_), pts = [];
  for (let i = 0; i <= 12; i++) { const v = i / 12, s = v <= 0.6 ? 0.85 + 0.15 * Math.min(1, v / 0.2) : (1 - ((v - 0.6) / 0.4) ** PELVIS_N) ** (1 / PELVIS_N);   // the top edge 0.85 wide (it tucks under the torso hem), the bottom rounded
    for (let j = 0; j < 32; j++) { const th = (j / 32) * 2 * Math.PI, rear = Math.sin(th) < 0, n_ = rear ? PELVIS_N_REAR : PELVIS_N, sr = rear && v < 0.45 ? s * (0.55 + 0.45 * smoothstep(v / 0.45)) : s, x = a * pw(Math.cos(th), n_) * s, z = zc + d * pw(Math.sin(th), n_) * sr, yb = -(botS + (botC - botS) * (1 - (x / a) ** 2)), y = top - v * (top - yb);
      const q = [J.pelvis[0] + ax[0] * x + up[0] * y + fw[0] * z, J.pelvis[1] + ax[1] * x + up[1] * y + fw[1] * z, J.pelvis[2] + ax[2] * x + up[2] * y + fw[2] * z], r = project(q, at, Y, J.pelvis); pts.push([r[0], r[1]]); } }
  // plus a round disc on each drawn thigh root (radius legW * 0.44 + 0.02): the hull then holds both thigh roots at any leg angle and yaw (a 3/4 far thigh, a lifted thigh) and stays ONE convex bean, never a knob
  for (const S of ["L", "R"]) { const c = project(add(J.pelvis, sub3(J["hip" + S], J.pelvis).map((v) => v * P.hipX / P.hw)), at, Y, J.pelvis), r = (P.legW * 0.44 + 0.02) * at.k; for (let j = 0; j < 16; j++) pts.push([c[0] + r * Math.cos(j * Math.PI / 8), c[1] + r * Math.sin(j * Math.PI / 8)]); }
  const h = hull2(pts), cx = h.reduce((t, q) => t + q[0], 0) / h.length, cy = h.reduce((t, q) => t + q[1], 0) / h.length, out = [];
  for (let j = 0; j < 20; j++) { const A = (j / 20) * 2 * Math.PI, dx = Math.cos(A), dy = Math.sin(A); let best = null, bd = -1e9; for (const q of h) { const dd = (q[0] - cx) * dx + (q[1] - cy) * dy; if (dd > bd) { bd = dd; best = q; } } if (!out.length || out[out.length - 1] !== best) out.push(best); }
  if (out[0] === out[out.length - 1]) out.pop();
  return { poly: h, pts: out, half: a, sit, fw: (() => { const p0 = project(J.pelvis, at, Y, J.pelvis), p1 = project(add(J.pelvis, fw), at, Y, J.pelvis); return [(p1[0] - p0[0]) / at.k, (p1[1] - p0[1]) / at.k]; })() };
}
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

// 4 Dec (Mike): skin.line = ink colour, skin.lineW = outer line width in hh (e.g. 6 / 164); a call that names its own col / w keeps it. Inner lines are 0.5 of it, never under 2 px.
// 9 Dec (DESIGN-TALKER 2.6, A3): skin.lineCap [min, max] px clamps the outer width (lineW * k) instead of the 2 px floor; skin.innerW (a share of k, with skin.innerCap [min, max], default [2, 4.5] px) sets the inner / default line width (look.lw) instead of 0.5 of the outer. All default off.
function inked(look, sk, k) {
  if (!sk.line && !sk.lineW && !sk.innerW) return look;
  const lc = sk.lineCap, ic = sk.innerCap ?? [2, 4.5], w = sk.lineW ? (lc ? clamp(sk.lineW * k, lc[0], lc[1]) : Math.max(2, sk.lineW * k)) : null, col = sk.line, lwIn = sk.innerW ? clamp(sk.innerW * k, ic[0], ic[1]) : null;
  const o = (q = {}, f = 1) => ({ ...(col ? { col } : {}), ...(w ? { w: Math.max(2, w * f) } : {}), ...q });
  return { ...look, ink: col ?? look.ink, lw: lwIn ?? (w ? w * 0.5 : look.lw), tube: (a, ws, f, q) => look.tube(a, ws, f, o(q)), shape: (p, f, q) => look.shape(p, f, o(q)), line: (p, lw, c, q) => look.line(p, lw, c ?? col, q) };
}
export function drawFigure(ch, pose, at) {
  SHOULDERS.length = 0; JOINTS.hips.length = 0; JOINTS.elbows.length = 0; JOINTS.pelvis.length = 0;
  const { J, Jp, T, Y, P } = joints(ch, pose, at), sk = ch.skin ?? MANNEQUIN, k = at.k, rot = at.rot ?? 0, look = inked(sk.cleanInk && ch.look === "oldcel" ? cleanLook(LOOKS.oldcel) : LOOKS[ch.look ?? "legend"], sk, k);   // skin.cleanInk (A2): even outlines, no wobble / pressure, 0.10 end taper on every kit-drawn part (oldcel only)
  const owner = at.owner ?? ch.name ?? "fig", sd0 = 100 + hashStr(owner), skin = sk.skinCol ?? "#c48a5e", skinS = mixHex(skin, "#3a1a10", 0.38);
  const top = sk.top ?? { col: "#8a2e3a", sleeve: 1 }, bot = sk.bottom ?? { kind: "trousers", col: "#4a4a6a" }, shoeS = sk.shoe ?? { col: "#2a2020", kind: "shoe" };
  const sY = Math.sin(Y * D2R), cY = Math.cos(Y * D2R), xy = (p) => [p[0], p[1]], parts = []; let order = 0;
  const put = (depth, svg) => { if (svg) parts.push({ d: depth, o: order++, s: svg }); };
  const rotv = (dx, dy) => { const r = rot * D2R; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
  // 4 Dec: hookCtx also carries at, pose and proj(p) (a figure-space point -> [sx, sy, depth]) so a skin can hang a prop (crutch, sling) on figure-space points
  const hookCtx = { J: Jp, k, yaw: Y, owner, look, P, depth: Jp.pelvis[2], at, pose, proj: (p) => project(p, at, Y, J.pelvis), ...(sk.cleanInk ? { clean: true } : {}) };   // clean: true reaches skin.hand -> mitten({ ...c }) (A2)
  // a hook returns a string, { svg, depth } or (4 Dec) an array of them: a skin puts a cuff AFTER the arm and a patch before it from one hook
  const hook = (name, c, depth) => { const r = sk[name]?.(c); if (!r) return; if (typeof r === "string") put(depth, r); else if (Array.isArray(r)) for (const q of r) { if (typeof q === "string") put(depth, q); else if (q) put(q.depth ?? depth, q.svg); } else put(r.depth ?? depth, r.svg); };

  // ---- the spine in px: the perpendicular of each segment is the screen "across" direction at that level
  const pel = xy(Jp.pelvis), wai = xy(Jp.waist), che = xy(Jp.chest), upv = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
  const u1 = upv(pel, wai), u2 = upv(wai, che), rightOf = (u) => [-u[1], u[0]], R1 = rightOf(u1), R2 = rightOf(u2);
  const ex = (a, b) => Math.sqrt((a * cY) ** 2 + (b * sY) ** 2), nearLeft = sY > 0, asym = 1 + 0.15 * Math.abs(Math.sin(2 * Y * D2R));
  const half = (a) => { const e = ex(a, P.torsoDepth / 2) * k; return nearLeft ? [e * asym, e] : [e, e * asym]; };   // [screen-left, screen-right]; the near half is wider in 3/4
  const sSh = half(P.sw + 0.12), sW = half(P.hw * 0.95), sH = half(P.hipX + P.legW * 0.44 + 0.03), at2 = (c, d, a) => [c[0] + d[0] * a, c[1] + d[1] * a];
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
  const torsoPts = [at2(sl, u2, 0.02 * k), at2(mid(sl, sr, 0.28), u2, 0.14 * k), at2(mid(sl, sr, 0.72), u2, 0.14 * k), at2(sr, u2, 0.02 * k), wr, hr, at2(mid(hr, hl, 0.15), u1, -0.06 * k), at2(mid(hr, hl, 0.85), u1, -0.06 * k), hl, wl];   // the hem 0.06 hh below the joint (was 0.14): the pelvis below it carries the hip
  // what the waist turn of this outline would be with a straight spine (kit-selftest 2d: the bend adds only the spine's own bend to it): [right, left] from the offsets of the shoulder / waist / hip points along their own level lines
  const straight0 = [[sr, che, R2, wr, wai, Rb, hr, pel, R1], [sl, che, R2, wl, wai, Rb, hl, pel, R1]].map(([a_, ca, Ra, b_, cb, Rb_, c_, cc, Rc]) => { const ea = (a_[0] - ca[0]) * Ra[0] + (a_[1] - ca[1]) * Ra[1], eb = ((b_[0] - cb[0]) * Rb_[0] + (b_[1] - cb[1]) * Rb_[1]) / mit, ec = (c_[0] - cc[0]) * Rc[0] + (c_[1] - cc[1]) * Rc[1], L2_ = d2(wai, che), L1_ = d2(pel, wai); return Math.abs(Math.atan2(ec - eb, L1_) - Math.atan2(eb - ea, L2_)) / D2R; });
  // the hip cover: the torso outline grown 1.5 px, as a path (the legs are clipped by it near the hip)
  let coverPts = null;
  const hipCover = (() => { const cx = torsoPts.reduce((a_, q) => a_ + q[0], 0) / torsoPts.length, cy = torsoPts.reduce((a_, q) => a_ + q[1], 0) / torsoPts.length, g = torsoPts.map((q) => { const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; return [q[0] + dx / m * 1.5, q[1] + dy / m * 1.5]; }); coverPts = ocSmooth(g, true, 10); return "M" + coverPts.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z"; })();
  // ---- legs
  const legCol = bot.kind === "trousers" ? bot.col : (bot.legCol ?? skin), under = bot.kind !== "trousers";
  // ---- the pelvis bean (pelvisShape above): bottom garment colour (the hem colour under a skirt / robe), outlined under both legs, fill-only over each thigh root, under the torso
  const pelv = pelvisShape(J, P, at, Y), pelCol = under ? bot.col : legCol, pcx = pelv.pts.reduce((t, q) => t + q[0], 0) / pelv.pts.length, pcy = pelv.pts.reduce((t, q) => t + q[1], 0) / pelv.pts.length;
  const pelInset = pelv.pts.map((q) => { const dx = q[0] - pcx, dy = q[1] - pcy, m = Math.hypot(dx, dy) || 1; return [q[0] - dx / m * 2, q[1] - dy / m * 2]; });
  JOINTS.pelvis.push({ owner, poly: pelv.poly, pelvis: pel, fw: pelv.fw, half: pelv.half, sit: pelv.sit, hem: [hl, hr], waist: [wl, wr], k });
  const frontish = Math.abs(sY) < 0.5;
  const lt = bot.kind === "trousers" && bot.taper ? bot.taper : [0.88, 0.8, 0.55];   // A1: bottom.taper [hip, knee, ankle] leg widths as shares of legW (trousers only; default 0.88, 0.8, 0.55)
  // a body held up by a seat, knees or hands is not judged as standing over its feet (legcheck FOOT_OFF)
  const supported = pelv.sit > 0.5 || Object.values(pose.contacts ?? {}).some((c) => c && c.planted !== false);
  for (const S of ["R", "L"]) {
    const hip = xy(project(add(J.pelvis, sub3(J["hip" + S], J.pelvis).map((v) => v * P.hipX / P.hw)), at, Y, J.pelvis)), kn = xy(Jp["knee" + S]), an = xy(Jp["ankle" + S]), ft = pose.feet?.[S] ?? {}, pitch = ft.pitch ?? 0, planted = ft.planted !== false, keepFlat = planted || ft.flat;
    // Sol r2 #35-#48 (dome replaced by the pelvis bean, 3 Dec): the thigh root never shows a square top, and the part of the leg that lies inside the torso outline (grown 1.5 px) within one thigh length of the hip is clipped away: the thigh comes out from under the hem at any leg angle, yaw or lean
    // the thigh is DRAWN from hipX (inside the hip joint, so the hips stay as narrow as the waist + 0.03 hh; the joint and every move stay as they are) so the pelvis bean stays narrow; the hip discs are gone (they bulged past the hem as two knobs): the leg tube, then the pelvis bean fill-only (inset 2 px) over its root, so pelvis + near thigh read as one silhouette
    const tdir = upv(hip, kn), sh = P.legW * lt[0] * k / 2, corners = [[hip[0] - tdir[1] * sh, hip[1] + tdir[0] * sh], [hip[0] + tdir[1] * sh, hip[1] - tdir[0] * sh]];
    let s = look.tube([hip, kn, an], [P.legW * lt[0] * k, P.legW * lt[1] * k, P.legW * lt[2] * k], legCol, { seed: sd0 + (S === "L" ? 1 : 2) }) + look.shape(pelInset, pelCol, { seed: sd0 + 23, line: false });
    JOINTS.hips.push({ owner: `${owner}.${S}`, hip, corners, startHalf: sh, R: P.thigh * k * 0.95, cover: coverPts, pelvis: pel, pelvisPoly: pelv.poly, k });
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
    // legcheck / limb gate (crime base, 4 Dec 2026): every kit leg is logged in px. fwd = the screen direction the figure faces (figure +z
    // through the yaw projection, rolled by at.rot), as long as the leg's bend plane faces the camera (|sin yaw|); [0, 0] seen front or back.
    { const fr = rotv(sv, 0), side = Math.abs(sv), fl = Math.hypot(fr[0], fr[1]) || 1;
      logLeg({ owner: `${owner}.${S}`, fig: String(owner), hip, knee: kn, ankle: an, heel, toe, k: 1, headH: k, fwd: [+(fr[0] / fl * side).toFixed(3), +(fr[1] / fl * side).toFixed(3)], fore: 1, H: P.H, rest: +(P.thigh / P.shin).toFixed(4), l3: [+(P.thigh * k).toFixed(2), +(P.shin * k).toFixed(2)], planted, ...(supported ? {} : { pelvis: xy(Jp.pelvis) }) }); }
    if (at.floor) logFoot({ owner: `${owner}.${S}`, at: [Jp["ball" + S][0], Jp["ball" + S][1] - Jp["ball" + S][2] * k * (at.dz ?? 0)], planted, on: ft.on ?? at.floor.id });
  }
  // knees and palms that touch the floor (or a ledge): pose.contacts.{kneeL, kneeR, handL, handR} = { p: [x, y, z] the contact point, planted, on }
  if (at.floor) for (const [key, c] of Object.entries(pose.contacts ?? {})) { const q = project(c.p, at, Y, J.pelvis); logFoot({ owner: `${owner}.${key}`, at: [q[0], q[1] - q[2] * k * (at.dz ?? 0)], planted: !!c.planted, on: c.on ?? at.floor.id }); }

  if (bot.kind === "skirt" || bot.kind === "robe") {   // hem points follow the knees so the legs move under it
    const hemY = bot.kind === "robe" ? P.ankle : bot.hem ?? 1.2, h3 = project([J.pelvis[0], hemY, J.pelvis[2]], at, Y, J.pelvis), kx = [Jp.kneeL[0], Jp.kneeR[0]];
    const x0 = Math.min(hl[0], hr[0], ...kx) - 0.3 * k, x1 = Math.max(hl[0], hr[0], ...kx) + 0.3 * k, hy = h3[1];
    const hem = [0, 0.25, 0.5, 0.75, 1].map((u) => [x0 + (x1 - x0) * u, hy + Math.sin(u * Math.PI) * 0.05 * k]);
    hookCtx.skirt = [hl, hr, ...hem.slice().reverse()];   // 4 Dec: the skirt outline for a skin's shade patch (over hook)
    put(Jp.pelvis[2] - 0.2, look.shape([hl, hr, ...hem.slice().reverse()], bot.col, { seed: sd0 + 20 }));
  }
  put(Math.min(Jp.pelvis[2] - 0.5, Jp.kneeL[2], Jp.kneeR[2]) - 0.01, look.shape(pelv.pts, pelCol, { seed: sd0 + 21 }));   // UNDER both legs: each leg group lays the bean fill-only (inset) over its own root, so only the outer contour of pelvis + thighs is inked (no line across the thighs)
  put(Jp.waist[2], look.shape(torsoPts, top.col, { seed: sd0 + 22 }));
  hookCtx.torso = torsoPts;   // 4 Dec: the torso outline for a skin's shade patch / clip (over hook)
  hook("over", hookCtx, Jp.waist[2] + 0.001);

  // ---- arms: ONE continuous sleeve tube shoulder -> elbow -> wrist, the hand under it
  const sleeve = top.sleeve ?? 1, ctxHeadH = k, handScale = P.hand * k / 280;
  for (const S of ["L", "R"]) {
    const sh = xy(Jp["shoulder" + S]), el = xy(Jp["elbow" + S]), wr_ = xy(Jp["wrist" + S]), h = pose.hands?.[S] ?? {}, own = `${owner}.${S}`;
    const aw = P.armW * k, l1 = d2(sh, el), l2 = d2(el, wr_), tot = l1 + l2 || 1, fa = ang(el, wr_), hang = h.ang ?? (h.dir ? ang(Jp["wrist" + S], project(add(J["wrist" + S], h.dir), at, Y, J.pelvis)) : fa), handSkin = skin;
    let s = "";
    if (sk.hand) s += sk.hand({ ...hookCtx, x: wr_[0], y: wr_[1], ang: hang, scale: handScale, pose: h.pose ?? "open", owner: own, hand: h });
    else s += mittHand({ hand: { x: wr_[0], y: wr_[1] }, ang: hang, scale: handScale, skin: handSkin, pose: h.pose ?? "open", owner: own, headH: k, holds: h.holds, reach: h.reach, touch: h.touch, bar: h.bar });
    const tp = top.taper ?? [1, 0.85, 0.7];   // 4 Dec (Mike r2): a skin may name the sleeve width at the shoulder / elbow / cuff as shares of armW (default 1, 0.85, 0.7) and the shoulder cap radius as a share of armW (top.cap, default 0.6)
    const widthAt = (len) => { const u = len / tot, e = l1 / tot; return u <= e ? aw * (tp[0] + (tp[1] - tp[0]) * (u / e)) : aw * (tp[1] + (tp[2] - tp[1]) * ((u - e) / (1 - e))); };
    // the sleeve starts 0.15 hh inside the torso toward the neck (marched toward the torso's centre until it is inside the outline), and a cap of radius 0.6 armW sits on the joint: no yaw, twist or roll can open a gap
    const nk = xy(Jp.neck), dn = upv(sh, nk), chestEdge = (q) => (d2(q, sl) <= d2(q, sr) ? sl : sr), cen = [torsoPts.reduce((a, q) => a + q[0], 0) / torsoPts.length, torsoPts.reduce((a, q) => a + q[1], 0) / torsoPts.length];
    let s0 = at2(sh, dn, 0.15 * k); for (let i = 0; i < 12 && !inPoly(s0, torsoPts); i++) s0 = mid(s0, cen, 0.25);
    SHOULDERS.push({ owner: own, p: s0, joint: sh, poly: torsoPts, edge: chestEdge(sh), across: R2, spine: [u1, u2], straight: straight0, k });
    const capR = aw * (top.cap ?? 0.6), cap = (col, sd_) => look.shape(Array.from({ length: 12 }, (_, i) => [sh[0] + capR * Math.cos(i * Math.PI / 6), sh[1] + capR * Math.sin(i * Math.PI / 6)]), col, { seed: sd_ });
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
    const dep = (Jp["shoulder" + S][2] + Jp["elbow" + S][2] + Jp["wrist" + S][2]) / 3 + 0.35;
    put(dep, s);
    const trueLen = (P.ua + P.fa) * k, fore = Math.min(1, (l1 + l2) / trueLen);
    logArm({ owner: own, shoulder: sh, elbow: el, wrist: wr_, k: 1, headH: ctxHeadH, headW: 0.8 * k, handLen: P.hand * k, sleeveW: aw, cuff, glove, midX: che[0], side: Math.abs(sY) > 0.85, fore: Math.round(fore * 1e3) / 1e3, H: P.H, rest: +(P.ua / P.fa).toFixed(4), l3: [+(P.ua * k).toFixed(2), +(P.fa * k).toFixed(2)], holding: h.pose === "hold" || (h.holds != null), under: dep < Jp.waist[2] });
  }

  parts.sort((a, b) => a.d - b.d || a.o - b.o);
  let svg = parts.map((p) => p.s).join("");

  // ---- neck + head (always last): attachedNeck logs the head
  const hx = xy(Jp.head), nb = xy(Jp.neck), hj = T.Rh ? project(add(J.head, mv(T.Rh, [0, 1, 0])), at, Y, J.pelvis) : null;
  const rotH = hj ? ang(hx, hj) : 0, hd = pose.head ?? {}, yawH = Y + (pose.twist ?? 0) + clamp(hd.yaw ?? 0, -80, 80), cH = Math.cos(yawH * D2R);
  const view = cH > 0.5 ? "front" : cH < -0.5 ? "back" : "side";
  let neck = attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hx[0], y: hx[1] }, rot: rotH, scale: 1, jaw: 0.5 * k, owner, headH: k, headW: 0.78 * k, k: 1, view, wTop: P.neckW * k / 2, wBot: P.neckW * k / 2 * 1.1, skin, skinS: sk.neckInk && sk.skinShade ? sk.skinShade : skinS, lw: look.lw * 0.8 });
  if (sk.neckInk) {   // A4: the neck takes skin.line (default: the neck's own dark ink) and skin.skinShade; skin.neckShade = the shade patch opacity (default 0.55, 0 = none)
    if (sk.line) neck = neck.replace('stroke="#14100c"', `stroke="${sk.line}"`);
    if (sk.neckShade != null) neck = sk.neckShade <= 0 ? neck.replace(/<path d="[^"]*" fill="[^"]*" opacity="0\.55"\/>/, "") : neck.replace('opacity="0.55"', `opacity="${sk.neckShade}"`);
  }
  svg += neck;
  const ctx = { x: hx[0], y: hx[1], k, yaw: yawH, tilt: rotH, nod: hd.nod ?? 0, expr: pose.expr ?? "calm", blink: pose.blink ?? 0, talk: pose.talk ?? 0, owner, look };
  const hh = sk.head?.(ctx);
  svg += typeof hh === "string" ? hh : hh?.svg ?? "";
  return `<g class="kit-${owner}">${svg}</g>`;
}

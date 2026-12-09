// Sheet rig (SHEET-RIG-PLAN, step 2a, 9 Dec 2026): a figure whose SHAPES are measured from Jonny's model sheet (tools/svg2d/sheetmeasure.py ->
// lib/<series>/cast/sheets/<name>.json) and whose MOVES come from the kit skeleton. FRONT view only (yaw 0) in this step.
//   import { loadSheet, restPose, drawSheetFigure } from "./sheetrig.mjs";
//   const sheet = loadSheet("tools/svg2d/lib/crime/cast/sheets/lean.json");       // sheet.prop = the kit proportion set fitted to the sheet
//   const pose = restPose(sheet)  |  stand(t, o, sheet.prop) | walk(t, o, sheet.prop) | reach(t, o, sheet.prop)          // any kit pose for that prop
//   drawSheetFigure(sheet, pose, { x, y, k, owner, rot, floor, silhouette })      // x, y = the floor point under the crotch; k = px per head height -> svg string
//   at.silhouette: true = fills only in one colour, no strokes (for the overlay error measure).  at.owner names the logs (armcheck / legcheck / handcheck).
//   pose.hands[S].rot = extra turn of the hand on the wrist (deg, + = clockwise on screen).
// How each part moves (all from the sheet's rest pose, every shape is bound once):
//   head, neck, shirt, jacket   bound outlines: linear blend of the measured points between the bones (they deform little).
//   sleeves, trouser legs       SWEEPS: every outline point is stored as (distance along the limb's bones, offset across them) measured at rest. Posed, each point
//                               rides the frame of its bone (upper or lower) at that distance and offset, so the WIDTH never changes under foreshortening; where the two
//                               frames part at the elbow / knee the outer side is a mitre cut square (small radius) and the inner side a round crease (bigger radius).
//                               A bone short on screen (reach at the camera, thigh coming forward) or a sharp fold turns the part into two LOBES (round-ended tubes, hem end an
//                               ellipse, the lobe nearer the camera by 3D z drawn last: the crease is an overlap). Every swept outline passes a guard (flatten, cut self-crossings).
//                               The trouser tops (above the crotch) stay on the pelvis; the leg starts there. A sleeve is drawn under the jacket (its shoulder end
//                               tucked under the armhole) until the arm swings forward in front of the chest, then over it.
//   hands, cuffs                rigid shapes turned about the wrist with the forearm's screen angle (+ pose.hands[S].rot): never stretched.
//   shoes                       follow the foot bone fully (turn + stretch, clamped); z: the near leg (3D) over the far one.
// Sheet repairs at load (loadSheet): trouser spikes behind a hand, pocket flaps drawn as the sheet draws them, ears 12 % bigger.
// Shading: soft shapes measured from the sheet's luminance (blurred, clipped to their part, bound like the part). ONE outline stroke (the sheet's measured width x k,
// the sheet's line colour, round joins, no wobble); inner lines (lapels, flap, belt, creases, finger lines) bound like their part. Deterministic: no random, no clock.
// Limits (step 2a): front view only; the torso does not twist; the jacket skirt follows the pelvis only.
import { readFileSync } from "node:fs";
import { solve, propOf, project } from "./skeleton.mjs";
import { logArm, logLeg, logHand } from "../limbs.mjs";
import { logFoot } from "../contacts.mjs";

// loadSheet reads the measured sheet and repairs what the measure could not see (idempotent, so a later fixed measure passes through unchanged):
//   trouser outlines hidden behind a hand (a spike / step beside the hip) -> straight between the visible points; pocket flaps (a 4-point box) -> the sheet's flap
//   (a slightly curved top, short sides, a rounded lower edge); ears -> a touch bigger (the sheet's ears reach 0.52 hh tall).
export function loadSheet(path) {
  const sh = JSON.parse(readFileSync(path, "utf8"));
  for (const V of Object.values(sh.views)) { repairTrousers(V); repairFlaps(V); }
  return sh;
}
const inPoly = (q, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function repairTrousers(V) {
  for (const S of ["L", "R"]) {
    const T = V.parts["trouser" + S], H = V.parts["hand" + S]; if (!T || !H) continue;
    const cx = H.pts.reduce((a, q) => a + q[0], 0) / H.pts.length, cy = H.pts.reduce((a, q) => a + q[1], 0) / H.pts.length, big = H.pts.map((q) => [cx + (q[0] - cx) * 1.1, cy + (q[1] - cy) * 1.1]);
    const hid = T.pts.map((q) => q[1] > 2.6 && inPoly(q, big)), n = T.pts.length;
    for (let i = 0; i < n; i++) {
      if (!hid[i]) continue;
      let a = i, b = i; while (hid[(a + n - 1) % n] && a !== (i + 1) % n) a = (a + n - 1) % n; while (hid[(b + 1) % n]) b = (b + 1) % n;
      const A = T.pts[(a + n - 1) % n], B = T.pts[(b + 1) % n], len = ((b - a + n) % n) + 2, t = (((i - a + n) % n) + 1) / len;
      const mx = Math.max(Math.abs(A[0]), Math.abs(B[0])), x = T.pts[i][0];
      if (Math.abs(x) > mx + 0.03) T._fix = (T._fix ?? []).concat([[i, [Math.sign(x) * mx, T.pts[i][1]]]]);   // only a spike that sticks OUT past both visible neighbours (the hand's contour caught on the trouser): pulled back level with them
    }
    for (const [i, q] of T._fix ?? []) { T.pts[i] = q; if (T.corners) T.corners[i] = false; }
    delete T._fix;
  }
}
function flapPts(x0, x1, y0, y1) {   // the sheet's pocket flap: a slightly curved top edge, short straight sides, a rounded lower edge (outer side x1 rounder than the jacket-front side x0)
  const w = x1 - x0, h = y1 - y0, rb = Math.min(0.075, 0.3 * w), rt = 0.025, o = [];
  const arc = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 3; i++) { const a = a0 + (a1 - a0) * i / 3; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  o.push([x0, y0 + 0.012]); o.push([(x0 + x1) / 2, y0 - 0.006]);   // top edge curves up a little in the middle
  arc(x1 - rt, y0 + rt, rt, -Math.PI / 2, 0); o.push([x1, y0 + h * 0.5]);
  arc(x1 - rb, y1 - rb, rb, 0, Math.PI / 2); o.push([(x0 + x1) / 2, y1 + 0.012]);   // the lower edge sags a little
  arc(x0 + rb * 0.6, y1 - rb * 0.6, rb * 0.6, Math.PI / 2, Math.PI);
  return o;
}
function repairFlaps(V) {   // the measure has the flap box as 4-point lines (once or twice per side): one flap per side, drawn as the sheet draws it
  const done = new Set();
  V.lines = V.lines.filter((l) => {
    if (l.pts.length !== 4 || !/^jacket/.test(l.part) || l.pts.some((q) => q[1] > 5)) return true;
    const xs = l.pts.map((q) => q[0]), ys = l.pts.map((q) => q[1]), side = Math.sign(xs[0] + xs[1]) || 1;
    if (done.has(side)) return false;
    done.add(side);
    let pts = flapPts(Math.min(...xs.map(Math.abs)), Math.max(...xs.map(Math.abs)), Math.min(...ys), Math.max(...ys));
    if (side < 0) pts = pts.map(([x, y]) => [-x, y]).reverse();
    l.pts = pts; l.closed = true; l.corners = pts.map(() => false);
    return true;
  });
}
function repairEars(V) {   // both ears 12 % bigger about their roots (skipped when a later measure already has ears 0.5 hh tall)
  const Es = ["L", "R"].map((S) => [S, V.parts["ear" + S]]).filter(([, E]) => E), hs = Es.map(([, E]) => { const ys = E.pts.map((q) => q[1]); return Math.max(...ys) - Math.min(...ys); });
  if (!Es.length || Math.max(...hs) >= 0.5) return;
  for (const [S, E] of Es) {
    const ys = E.pts.map((q) => q[1]), sg = S === "L" ? 1 : -1, xin = sg * Math.min(...E.pts.map((q) => sg * q[0])), ya = (Math.max(...ys) + Math.min(...ys)) / 2;
    E.pts = E.pts.map((q) => [xin + (q[0] - xin) * 1.12, ya + (q[1] - ya) * 1.12]);
  }
}
const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const f1 = (v) => Math.round(v * 10) / 10;
const clampv = (v, a, b) => Math.min(b, Math.max(a, v));

// the pose that stands the kit skeleton on the sheet's neutral: wrists, ankles from the sheet's own measure
export function restPose(sheet, view = "front") {
  const P = propOf(sheet.prop), R = sheet.views.front.rest, xa = (R.ankleX.L - R.ankleX.R) / 2, fz = 0.47 * P.foot;
  const ry = P.ankle + Math.sqrt((0.985 * (P.hip - P.ankle)) ** 2 - Math.max(0, P.hw - xa) ** 2);
  return { root: [0, ry, 0], roll: 0, side: 0, pitch: 0, bend: 0, feet: { L: { ball: [R.ankleX.L, 0, fz], pitch: 0, planted: true }, R: { ball: [R.ankleX.R, 0, fz], pitch: 0, planted: true } },
    hands: { L: { at: R.hands.L.at, pose: "relax" }, R: { at: R.hands.R.at, pose: "relax" } } };
}

const BONES = (J) => {
  const b = { pelvis: [J.pelvis, J.waist], spine: [J.waist, J.chest], neck: [J.chest, J.neck], head: [J.neck, J.head] };
  for (const S of ["L", "R"]) { b["uarm" + S] = [J["shoulder" + S], J["elbow" + S]]; b["farm" + S] = [J["elbow" + S], J["wrist" + S]]; b["thigh" + S] = [J["hip" + S], J["knee" + S]]; b["shin" + S] = [J["knee" + S], J["ankle" + S]]; b["foot" + S] = [J["ankle" + S], J["ball" + S]]; }
  return b;
};
const baseOf = (nm) => nm.replace(/[LR]$/, "");
const KIND = { head: "lbs", ear: "lbs", neck: "lbs", shirt: "lbs", jacket: "lbs", sleeve: "limb", trouser: "limb", hand: "rigid", cuff: "rigid", shoe: "lbs" };
// the chain of bones of each bound part and the blend zones (heights in the rest pose, hh): [bones, [[y centre, half width], ...]]
const CHAINS = (J, nm) => {
  const S = nm.slice(-1), y = (q) => q[1];
  switch (baseOf(nm)) {
    case "head": case "ear": return [["head"], []];
    case "neck": return [["neck", "head"], [[y(J.neck), 0.14]]];
    case "shirt": case "jacket": return [["pelvis", "spine"], [[y(J.waist), 0.45]]];
    case "shoe": return [["foot" + S], []];   // the whole shoe follows the foot bone (the trouser hem covers the ankle; a shin turned past the foot used to drag the shoe top into a tangle in a kneel)
    default: throw new Error("sheetrig: no chain for part " + nm);
  }
};
const weightsAt = (yv, zones, n) => {   // bone weights of a point at rest height yv: g_j = 0 above joint j zone, 1 below it; weights = g[i] - g[i+1] (g[0] = 1, g[n] = 0)
  const g = [1]; for (const [yj, w] of zones) g.push(sm((yj + w - yv) / (2 * w))); g.push(0);
  return Array.from({ length: n }, (_, i) => g[i] - g[i + 1]);
};

// ---- limbs: rest frames of a two-bone chain (hh, y up)
const frame = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-9, u = [dx / l, dy / l]; return { a, u, v: [-u[1], u[0]], l }; };
const ELBOW_ZONE = 0.3, Y_CUT = 0.04;   // blend half width of lines / shade over the bend (hh); the trouser top stays on the pelvis above crotch + Y_CUT
function limbOf(J0, nm, crotch) {
  const S = nm.slice(-1), arm = baseOf(nm) === "sleeve", c = arm ? ["shoulder", "elbow", "wrist"] : ["hip", "knee", "ankle"], A = J0[c[0] + S], E = J0[c[1] + S], W = J0[c[2] + S];
  const f1_ = frame(A, E), f2_ = frame(E, W), tb = (() => { const t = [f1_.u[0] + f2_.u[0], f1_.u[1] + f2_.u[1]], l = Math.hypot(...t) || 1; return [t[0] / l, t[1] / l]; })();
  const yCut = arm ? -1e9 : crotch + Y_CUT;
  const loc = (q) => { const ax = q[0] - A[0], ay = q[1] - A[1], ex = q[0] - E[0], ey = q[1] - E[1]; return { d1: ax * f1_.u[0] + ay * f1_.u[1], p1: ax * f1_.v[0] + ay * f1_.v[1], d2: ex * f2_.u[0] + ey * f2_.u[1], p2: ex * f2_.v[0] + ey * f2_.v[1], sg: ex * tb[0] + ey * tb[1], pel: !arm && q[1] >= yCut }; };
  return { arm, S, c, f1: f1_, f2: f2_, loc, yCut, W };
}

// ---- yaw nodes. The four measured views are nodes at their yaw (front 0, threeQuarter 40.2, profile 90, back 180). The rest of the circle is built from them by the RULE:
//   a figure turned to -Y is the mirror image of the figure at Y (x flipped, L and R swapped): 270 = profile mirrored, 319.8 = threeQuarter mirrored, 360 = front.
//   seen from the far side the silhouette is the mirror image too (x flipped, same part names): 220 = the threeQuarter's contours x-flipped (point i is the same body place in every view), with the
//   back view's fills, shading and inner lines (the back is what is seen); 140 = the same contours with L / R names swapped (an opposite viewpoint keeps the silhouette, x flipped; 140 and 220 are opposite to 320 and 40). Hidden parts collapse to their placeholder (inside the torso) and fade by z.
// A mirrored part is resampled to its partner's anchor counts (matching.anchors) so equal point counts hold for every pair of nodes.
const SW = (nm) => (/[LR]$/.test(nm) ? nm.slice(0, -1) + (nm.endsWith("L") ? "R" : "L") : nm);
function resampleSegs(pts, src, dst) {   // closed polygon (start = its top point) with segment point counts src -> segment counts dst, by arc length inside each segment
  const n = pts.length, sa = [0]; if (src.length !== dst.length) { src = [n]; dst = [n]; }   // different anchor sets (a cuff with and without its side anchor): the whole loop by arc length
  src.forEach((c) => sa.push(sa[sa.length - 1] + c));
  const out = [];
  dst.forEach((cnt, j) => {
    const seg = []; for (let i = sa[j]; i <= sa[j + 1]; i++) seg.push(pts[i % n]);
    if (seg.length < 2) seg.push(seg[0]);
    const L = [0]; for (let i = 1; i < seg.length; i++) L.push(L[i - 1] + Math.hypot(seg[i][0] - seg[i - 1][0], seg[i][1] - seg[i - 1][1]));
    const tot = L[L.length - 1];
    for (let m = 0; m < cnt; m++) {
      const d = (tot * m) / cnt; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
      const u = L[i] - L[i - 1] > 1e-9 ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0;
      out.push([seg[i - 1][0] + (seg[i][0] - seg[i - 1][0]) * u, seg[i - 1][1] + (seg[i][1] - seg[i - 1][1]) * u]);
    }
  });
  return out;
}
function mirrorPart(p, nm, dst, anchors) {
  const n = p.pts.length, idx = [0]; for (let i = n - 1; i >= 1; i--) idx.push(i);
  const fl = idx.map((i) => [-p.pts[i][0], p.pts[i][1]]), cor = idx.map((i) => !!p.corners?.[i]);
  const sc = Object.values(anchors[nm]).reverse(), dc = Object.values(anchors[dst]), same = sc.length === dc.length && sc.every((c, i) => c === dc[i]);
  const out = { ...p, pts: same ? fl : resampleSegs(fl, sc, dc), corners: same ? cor : fl.map(() => false) };
  out.shade = (p.shade ?? []).map((s) => ({ ...s, pts: s.pts.map((q) => [-q[0], q[1]]) }));
  return out;
}
function mirrorNode(N, yaw, anchors, name) {
  const parts = {}; for (const [nm, p] of Object.entries(N.parts)) parts[SW(nm)] = mirrorPart(p, nm, SW(nm), anchors);
  const lines = N.lines.map((l) => ({ ...l, part: SW(l.part), pts: l.pts.map((q) => [-q[0], q[1]]) }));
  const joints = {}; for (const [k, v] of Object.entries(N.rest.joints ?? {})) joints[SW(k)] = [-v[0], v[1]];
  return { ...N, name, yaw, parts, lines, rest: { ...N.rest, joints }, look: N.look ? mirrorNode(N.look, N.look.yaw, anchors, name + "-look") : null };
}
function swapNode(N, yaw, anchors, back, name) {   // the far side seen from the other quarter: same contours, L / R names swapped (resampled to the partner's anchors), the back's look
  const parts = {};
  for (const [nm, p] of Object.entries(N.parts)) {
    const dst = SW(nm), sc = Object.values(anchors[nm]), dc = Object.values(anchors[dst]), same = sc.length === dc.length && sc.every((c, i) => c === dc[i]);
    const n = p.pts.length, rv = [0]; for (let i = n - 1; i >= 1; i--) rv.push(i);   // the partner's places run the other way round the contour
    const rp = rv.map((i) => p.pts[i]), scr = sc.slice().reverse(), same2 = scr.length === dc.length && scr.every((c, i) => c === dc[i]);
    parts[dst] = { ...p, pts: same2 ? rp : resampleSegs(rp, scr, dc.length === scr.length ? dc : [n]), corners: p.pts.map(() => false), fill: back.parts[dst].fill, shade: back.parts[dst].shade };
  }
  const joints = {}; for (const [k, v] of Object.entries(N.rest.joints ?? {})) joints[SW(k)] = v;
  return { ...N, name, yaw, parts, lines: back.lines, rest: { ...N.rest, joints }, look: back };
}
function flipNode(N, yaw, back, name) {   // far-side view: contours of N x-flipped (same names), the back's fills / shading / lines
  const parts = {};
  for (const [nm, p] of Object.entries(N.parts)) parts[nm] = { ...p, pts: p.pts.map((q) => [-q[0], q[1]]), fill: back.parts[nm].fill, shade: back.parts[nm].shade, corners: p.corners };
  const joints = {}; for (const [k, v] of Object.entries(N.rest.joints ?? {})) joints[k] = [-v[0], v[1]];
  return { ...N, name, yaw, parts, lines: back.lines, rest: { ...N.rest, joints }, look: back };
}
export function nodesOf(sheet) {
  if (sheet._nodes) return sheet._nodes;
  const A = sheet.matching.anchors, V = sheet.views, mk = (name, v, yaw) => Object.assign(v, { name, yaw: yaw ?? v.rest?.yaw ?? 0 });
  const front = mk("front", V.front, 0), q3 = mk("threeQuarter", V.threeQuarter), prof = mk("profile", V.profile), back = mk("back", V.back);
  const n220 = flipNode(q3, 220, back, "far3q"), n140 = swapNode(q3, 140, A, back, "far3q-s");
  const nodes = [front, q3, prof, ...[n140], back, ...[n220], mirrorNode(prof, 270, A, "profile-m"), mirrorNode(q3, 360 - q3.yaw, A, "threeQuarter-m"), Object.assign({}, front, { yaw: 360 })];
  nodes.forEach((N, i) => { if (!N.look) N.look = N; });
  return (sheet._nodes = nodes);
}
// ---- bind (per node). Rest joints of a node on the screen (hh, y up) = the kit's neutral skeleton projected at the node's yaw + dl = the sheet's own joint positions minus that projection
// (the sheet's stance: shoulders back, head forward in profile, ...). Posed, a joint is the projection of the posed skeleton at the figure's yaw + dl blended by yaw, so the neutral pose at a
// node's yaw reproduces the sheet exactly and every pose keeps the sheet's stance. (Measured joints exist for the sides visible; the hidden side copies its partner's dl.)
const JOINTS3 = ["pelvis", "waist", "chest", "neck", "head", "shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR", "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR", "heelL", "heelR", "ballL", "ballR", "toeL", "toeR"];
function deltaOf(N, J3) {
  const meas = N.rest?.joints ?? {}, pr = (q) => { const r = project(q, { x: 0, y: 0, k: 1 }, N.yaw); return [r[0], -r[1]]; }, d = {};
  for (const b of ["shoulder", "wrist", "hip", "knee", "ankle"]) for (const S of ["L", "R"]) {
    const key = b + S, par = b + (S === "L" ? "R" : "L"), m = meas[key] ?? null;
    if (m) { const p = pr(J3[key]); d[key] = [m[0] - p[0], m[1] - p[1]]; }
  }
  for (const b of ["shoulder", "wrist", "hip", "knee", "ankle"]) for (const S of ["L", "R"]) { const key = b + S; if (!d[key]) d[key] = d[b + (S === "L" ? "R" : "L")] ?? [0, 0]; }
  const z = [0, 0], avg = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], neck = meas.neck ? (() => { const p = pr(J3.neck); return [meas.neck[0] - p[0], meas.neck[1] - p[1]]; })() : z, out = { pelvis: z, neck, head: neck };
  out.chest = avg(d.shoulderL, d.shoulderR); out.waist = [out.chest[0] / 2, out.chest[1] / 2];
  for (const S of ["L", "R"]) { out["shoulder" + S] = d["shoulder" + S]; out["wrist" + S] = d["wrist" + S]; out["hip" + S] = d["hip" + S]; out["knee" + S] = d["knee" + S]; out["ankle" + S] = d["ankle" + S]; out["elbow" + S] = avg(d["shoulder" + S], d["wrist" + S]); for (const f of ["heel", "ball", "toe"]) out[f + S] = d["ankle" + S]; }
  return out;
}
const CACHE = new WeakMap();
function bind(sheet, N) {
  if (CACHE.has(N)) return CACHE.get(N);
  const { J: J3 } = solve(restPose(sheet), sheet.prop), dl = deltaOf(N, J3), R = {};
  for (const nm of JOINTS3) { const r = project(J3[nm], { x: 0, y: 0, k: 1 }, N.yaw); R[nm] = [r[0] + dl[nm][0], -r[1] + dl[nm][1]]; }
  const B = BONES(R), out = { R, dl, B0: B, parts: {}, lines: [], limbs: {}, shade: {} };
  const crotch = sheet.views.front.landmarks.crotch;
  const mk = (nm, pts) => {
    const kind = KIND[baseOf(nm)];
    if (kind === "lbs") { const [bones, zones] = CHAINS(R, nm); return { kind, bones, w: pts.map((p) => weightsAt(p[1], zones, bones.length)) }; }
    if (kind === "limb") { const L = (out.limbs[nm] ??= limbOf(R, nm, crotch)); return { kind, loc: pts.map(L.loc) }; }
    return { kind };   // rigid: moved by the wrist
  };
  for (const [nm, p] of Object.entries(N.parts)) out.parts[nm] = { ...mk(nm, p.pts), shade: p.shade.map((s) => mk(nm, s.pts)) };
  N.lines.forEach((l) => out.lines.push(mk(l.part, l.pts)));
  CACHE.set(N, out); return out;
}
const lerp = (a, b, u) => a + (b - a) * u, lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function lerpBind(A, B, u) {   // the binding of the blended contour: rest joints, bones, limb frames, weights and sweep stations blended
  const mix = (o1, o2) => Object.fromEntries(Object.keys(o1).map((k) => [k, lerpP(o1[k], o2[k], u)]));
  const out = { R: mix(A.R, B.R), dl: mix(A.dl, B.dl), B0: {}, parts: {}, lines: [], limbs: {}, shade: {} };
  for (const k of Object.keys(A.B0)) out.B0[k] = [lerpP(A.B0[k][0], B.B0[k][0], u), lerpP(A.B0[k][1], B.B0[k][1], u)];
  for (const k of Object.keys(A.limbs)) { const a = A.limbs[k], b = B.limbs[k]; out.limbs[k] = { ...a, f1: { l: lerp(a.f1.l, b.f1.l, u) }, f2: { l: lerp(a.f2.l, b.f2.l, u) } }; }
  for (const [nm, a] of Object.entries(A.parts)) {
    const b = B.parts[nm];
    if (a.kind === "lbs") out.parts[nm] = { ...a, w: a.w.map((w, i) => w.map((x, j) => lerp(x, b.w[i][j], u))), shade: [] };
    else if (a.kind === "limb") out.parts[nm] = { kind: "limb", loc: a.loc.map((l, i) => { const m = b.loc[i]; return { d1: lerp(l.d1, m.d1, u), p1: lerp(l.p1, m.p1, u), d2: lerp(l.d2, m.d2, u), p2: lerp(l.p2, m.p2, u), sg: lerp(l.sg, m.sg, u), pel: u < 0.5 ? l.pel : m.pel }; }), shade: [] };
    else out.parts[nm] = { kind: "rigid", shade: [] };
  }
  return out;
}
function blendView(A, B, u) {   // the contours of the blended view: matched points interpolated
  const parts = {};
  for (const [nm, a] of Object.entries(A.parts)) {
    const b = B.parts[nm], pts = a.pts.map((q, i) => lerpP(q, b.pts[i], u));
    parts[nm] = { pts, corners: u < 0.5 ? a.corners : b.corners, fill: lerpHex(a.fill, b.fill, u), z: lerp(a.z, b.z, u), shade: [] };
  }
  return { parts, lines: [], line: A.line };
}
const lerpHex = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], u)).toString(16).padStart(2, "0")).join(""); };
// the two nodes around a yaw (deg) and the blend 0..1 between them
function nodePair(sheet, Y) {
  const nodes = nodesOf(sheet); let y = Y % 360; if (y < 0) y += 360; y = Math.round(y * 1e6) / 1e6;
  let i = 0; while (i < nodes.length - 2 && nodes[i + 1].yaw <= y) i++;
  const A = nodes[i], B = nodes[i + 1], u = (y - A.yaw) / (B.yaw - A.yaw);
  return u < 1e-6 ? { A, B: A, u: 0 } : u > 1 - 1e-6 ? { A: B, B, u: 0 } : { A, B, u };
}

// bone transform in screen space: rest (a0 -> b0) to posed (a1 -> b1): rotate about the start, scale along the bone by its foreshortening (clamped)
function boneT(a0, b0, a1, b1, lim = [0.35, 1.15]) {
  const d0 = [b0[0] - a0[0], b0[1] - a0[1]], d1 = [b1[0] - a1[0], b1[1] - a1[1]], l0 = Math.hypot(...d0), l1 = Math.hypot(...d1);
  if (l0 < 1e-6 || l1 < 1e-6) return (p) => [a1[0] + p[0] - a0[0], a1[1] + p[1] - a0[1]];
  const th = Math.atan2(d1[1], d1[0]) - Math.atan2(d0[1], d0[0]), c = Math.cos(th), s = Math.sin(th), u = [d0[0] / l0, d0[1] / l0], v = [-u[1], u[0]], sc = clampv(l1 / l0, lim[0], lim[1]);
  return (p) => { const dx = p[0] - a0[0], dy = p[1] - a0[1], along = (dx * u[0] + dy * u[1]) * sc, side = dx * v[0] + dy * v[1], qx = along * u[0] + side * v[0], qy = along * u[1] + side * v[1]; return [a1[0] + qx * c - qy * s, a1[1] + qx * s + qy * c]; };
}

// ---- path: nodes { x, y, corner?, T? } -> closed / open smooth path. Catmull-Rom tangents (T = (next - prev) / 2) unless a node names its tangent or is a corner.
function pathOfNodes(nd, closed) {
  const n = nd.length, g = (i) => (closed ? nd[(i + n) % n] : nd[Math.min(n - 1, Math.max(0, i))]);
  const tan = (i) => { const q = g(i); if (q.T) return q.T; if (q.corner) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b.x - a.x) / 2, (b.y - a.y) / 2]; };
  let d = `M${f1(nd[0].x)},${f1(nd[0].y)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = g(i), p2 = g(i + 1), t1 = tan(i), t2 = tan(i + 1);
    d += `C${f1(p1.x + t1[0] / 3)},${f1(p1.y + t1[1] / 3)} ${f1(p2.x - t2[0] / 3)},${f1(p2.y - t2[1] / 3)} ${f1(p2.x)},${f1(p2.y)}`;
  }
  return d + (closed ? "Z" : "");
}
const toNodes = (pts, corners) => pts.map((p, i) => ({ x: p[0], y: p[1], corner: !!corners?.[i] }));

// ---- simple outlines: every swept outline is flattened (the same Catmull-Rom curve pathOfNodes draws), tested for self-intersection and, if it crosses itself, cut back to its
// main loop (the loop with the bigger area survives). Exported for the sphere test (sheetrig-lean-front.mjs --sphere).
export function flattenNodes(nd, closed = true, m = 6) {
  const n = nd.length, g = (i) => (closed ? nd[(i + n) % n] : nd[Math.min(n - 1, Math.max(0, i))]), out = [];
  const tan = (i) => { const q = g(i); if (q.T) return q.T; if (q.corner) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b.x - a.x) / 2, (b.y - a.y) / 2]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = g(i), p2 = g(i + 1), t1 = tan(i), t2 = tan(i + 1), c1 = [p1.x + t1[0] / 3, p1.y + t1[1] / 3], c2 = [p2.x - t2[0] / 3, p2.y - t2[1] / 3];
    for (let j = 0; j < m; j++) { const u = j / m, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; out.push([a * p1.x + b * c1[0] + c * c2[0] + d * p2.x, a * p1.y + b * c1[1] + c * c2[1] + d * p2.y, j === 0 && p1.corner ? 1 : 0]); }
  }
  return out;
}
const segX = (p, q, r, s) => {   // proper intersection of segments pq and rs -> [t, u] or null
  const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-12) return null;
  const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
  return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9 ? [t, u] : null;
};
export function firstCrossing(poly) {   // [i, j, point] of the first pair of non-adjacent edges that cross, or null (bounding boxes first: the test runs this thousands of times)
  const n = poly.length, x0 = new Float64Array(n), x1 = new Float64Array(n), y0 = new Float64Array(n), y1 = new Float64Array(n);
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; x0[i] = Math.min(p[0], q[0]); x1[i] = Math.max(p[0], q[0]); y0[i] = Math.min(p[1], q[1]); y1[i] = Math.max(p[1], q[1]); }
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    if (x1[i] < x0[j] || x1[j] < x0[i] || y1[i] < y0[j] || y1[j] < y0[i]) continue;
    const x = segX(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n]);
    if (x) return [i, j, [poly[i][0] + (poly[(i + 1) % n][0] - poly[i][0]) * x[0], poly[i][1] + (poly[(i + 1) % n][1] - poly[i][1]) * x[0]]];
  }
  return null;
}
const area = (poly) => { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
export function simplePoly(poly) {
  let cur = poly, fixed = 0;
  for (let it = 0; it < 40; it++) {
    const c = firstCrossing(cur); if (!c) break;
    const [i, j, X] = c, loop = [[X[0], X[1], 1], ...cur.slice(i + 1, j + 1)], rest = [...cur.slice(0, i + 1), [X[0], X[1], 1], ...cur.slice(j + 1)];
    cur = area(loop) > area(rest) ? loop : rest; fixed++;
  }
  return { poly: cur, fixed };
}
export const STATS = { guarded: 0 };
const guard = (nodes) => {   // nodes in, simple nodes out (unchanged when the outline is already simple)
  const fl = flattenNodes(nodes, true, 12), fc = firstCrossing(fl); if (!fc) return nodes;
  STATS.guarded++; if (STATS.debug) STATS.debug.push(fc[2].map((v) => Math.round(v)));
  return simplePoly(fl).poly.map((q) => ({ x: q[0], y: q[1], corner: true }));   // a dense straight-edged polygon: drawn exactly as tested, no curve overshoot
};
const arcPts = (A, B, hint, m = 6, bulge = 1) => {   // m points on a half ellipse from A to B (excluded), bulging towards hint; semi axis across = |AB|/2, along = bulge x that
  const C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], a = [(A[0] - B[0]) / 2, (A[1] - B[1]) / 2], r = Math.hypot(a[0], a[1]) || 1e-6;
  let n = [-a[1] / r, a[0] / r]; if (n[0] * hint[0] + n[1] * hint[1] < 0) n = [-n[0], -n[1]];
  const o = []; for (let i = 1; i <= m; i++) { const t = (Math.PI * i) / (m + 1), c = Math.cos(t), s = Math.sin(t); o.push([C[0] + a[0] * c + n[0] * r * bulge * s, C[1] + a[1] * c + n[1] * r * bulge * s]); }
  return o;
};
// a node that is a round corner of radius r at M (between prev and next): replaced by the two nodes at its ends with tangents that make a quadratic-like bend
function roundNodes(M, prev, next, r) {
  const a = [M[0] - prev[0], M[1] - prev[1]], b = [next[0] - M[0], next[1] - M[1]], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, rr = Math.min(r, 0.45 * la, 0.45 * lb), ua = [a[0] / la, a[1] / la], ub = [b[0] / lb, b[1] / lb];
  return [{ x: M[0] - ua[0] * rr, y: M[1] - ua[1] * rr, T: [2 * rr * ua[0], 2 * rr * ua[1]] }, { x: M[0] + ub[0] * rr, y: M[1] + ub[1] * rr, T: [2 * rr * ub[0], 2 * rr * ub[1]] }];
}

// ---- the posed figure. kitOf(bd, ctx) = the moves of one binding on the posed skeleton (bones, limb frames, rigid hands, sweeps); poseSheet blends two nodes' contours (one binding) and takes the
// shading and inner lines from each node's own look (their own bindings), faded by the blend.
function kitOf(bd, ctx) {
  const { at, J, Y, pj, k } = ctx, Rpx = {}, Ppx = {}, piv = [0, bd.R.pelvis[1], 0];
  const rest = (q) => { const r = project([q[0], q[1], 0], at, 0, piv); return [r[0], r[1]]; };
  for (const nm of Object.keys(bd.R)) { Rpx[nm] = rest(bd.R[nm]); const p = pj(J[nm]), d = bd.dl[nm]; Ppx[nm] = [p[0] + d[0] * k, p[1] - d[1] * k]; }
  const sc = (nm) => Ppx[nm], B0 = BONES(Rpx), B1 = BONES(Ppx), tf = {};
  for (const nm of Object.keys(B1)) { const [a0, b0] = B0[nm], [a1, b1] = B1[nm]; tf[nm] = boneT(a0, b0, a1, b1, nm.startsWith("foot") ? [0.6, 1.8] : [0.35, 1.15]); }
  const LF = {};
  for (const [nm, L] of Object.entries(bd.limbs)) {
    const S = L.S, [a, e, w] = L.c.map((c) => Ppx[c + S]), [a0, e0, w0] = L.c.map((c) => Rpx[c + S]);
    const mkF = (p, q, f0) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), u = l > 1e-3 ? [dx / l, dy / l] : (f0.u0), v = [u[1], -u[0]]; return { p, u, v, s: clampv(l / (f0.l * k), 0.12, 1.25), s0: clampv(l / (f0.l * k), 0.25, 1.25) }; };
    const r1 = { l: L.f1.l, u0: unit2([e0[0] - a0[0], e0[1] - a0[1]]) }, r2 = { l: L.f2.l, u0: unit2([w0[0] - e0[0], w0[1] - e0[1]]) };
    LF[nm] = { F1: mkF(a, e, r1), F2: mkF(e, w, r2), a, e, w, a0, e0, w0 };
  }
  const at1 = (F, d, p, s = F.s) => [F.p[0] + F.u[0] * d * k * s + F.v[0] * p * k, F.p[1] + F.u[1] * d * k * s + F.v[1] * p * k];
  const wpos = (nm, b, i) => {   // smooth position of the i-th bound point of a limb part (shade, lines): the two frames blended over the bend, the pelvis blended in above the crotch
    const F = LF[nm], l = b.loc[i], w = sm(l.sg / (2 * ELBOW_ZONE) + 0.5), q1 = at1(F.F1, l.d1, l.p1), q2 = at1(F.F2, l.d2, l.p2);
    return [q1[0] + (q2[0] - q1[0]) * w, q1[1] + (q2[1] - q1[1]) * w];
  };
  const wposC = (nm, b, i, q) => { const p = wpos(nm, b, i), L = bd.limbs[nm]; return L.arm ? capped(L, q, b.loc[i], p) : p; };
  const pelT = (p) => tf.pelvis(rest(p));
  const capW = (l) => sm((l.d1 + 0.1) / 0.5);   // a sleeve's shoulder cap is the jacket's shoulder: it stays with the spine and gives the arm its way over the first 0.5 hh below the shoulder joint
  const capped = (L, q, l, q1) => { if (!L.arm) return q1; const w = capW(l), t = tf.spine(rest(q)); return [t[0] + (q1[0] - t[0]) * w, t[1] + (q1[1] - t[1]) * w]; };
  const rig = {};   // rigid (hand, cuff): turned about the wrist with the forearm's screen angle
  for (const S of ["L", "R"]) {
    const w1 = Ppx["wrist" + S], e1 = Ppx["elbow" + S], w0 = Rpx["wrist" + S], e0 = Rpx["elbow" + S], h = ctx.pose.hands?.[S] ?? {};
    const al = Math.atan2(w1[1] - e1[1], w1[0] - e1[0]) - Math.atan2(w0[1] - e0[1], w0[0] - e0[0]) + (h.rot ?? 0) * Math.PI / 180, c = Math.cos(al), s = Math.sin(al);
    rig[S] = (q) => { const r = rest(q), dx = r[0] - w0[0], dy = r[1] - w0[1]; return [w1[0] + dx * c - dy * s, w1[1] + dx * s + dy * c]; };
  }
  const moveOne = (nm, b, i, q) => {
    if (b.kind === "lbs") { const r0 = rest(q); let x = 0, y = 0; b.bones.forEach((bn, j) => { const w = b.w[i][j]; if (w < 1e-6) return; const p = tf[bn](r0); x += w * p[0]; y += w * p[1]; }); return [x, y]; }
    if (b.kind === "rigid") return rig[nm.slice(-1)](q);
    const L = bd.limbs[nm], p = wposC(nm, b, i, q);
    if (L.arm) return p;
    const wp = sm((q[1] - (L.yCut - 0.35)) / 0.7);   // trouser: the pelvis takes over above the crotch (smooth for lines and shade)
    const pe = pelT(q); return [p[0] + (pe[0] - p[0]) * wp, p[1] + (pe[1] - p[1]) * wp];
  };
  const move = (pts, b, nm) => pts.map((q, i) => moveOne(nm, b, i, q));
  const dep = (nm) => pj(J[nm])[2];
  // ---- the swept outline of a limb part
  const sweepMitre = (nm, p, b) => {
    const L = bd.limbs[nm], F = LF[nm], pts = p.pts, n = pts.length, nodes = [], ev = [];
    const fr = pts.map((q, i) => (b.loc[i].pel ? 0 : b.loc[i].sg < 0 ? 1 : 2));
    for (let i = 0; i < n; i++) {   // elbow / knee crossings between consecutive points
      const j = (i + 1) % n, a = b.loc[i], c = b.loc[j];
      if (((fr[i] === 1 && fr[j] === 2) || (fr[i] === 2 && fr[j] === 1)) && F.F1.s > 0.45 && F.F2.s > 0.45) {   // a bone seen end-on (foreshortened) has no readable bend: its frames just meet
        const u = a.sg / (a.sg - c.sg), pe1 = a.p1 + (c.p1 - a.p1) * u, pe2 = a.p2 + (c.p2 - a.p2) * u, ps1 = pe1 * k, ps2 = pe2 * k, F1 = F.F1, F2 = F.F2, E = F.e;
        const rx = F2.v[0] * ps2 - F1.v[0] * ps1, ry = F2.v[1] * ps2 - F1.v[1] * ps1, det = -F1.u[0] * F2.u[1] + F2.u[0] * F1.u[1];
        let t = 0; if (Math.abs(det) > 0.05) t = (rx * -F2.u[1] + F2.u[0] * ry) / det;
        const lim = 1.9 * Math.max(Math.abs(ps1), 0.05 * k), inner = t < 0, tc = clampv(t, -lim, lim);
        const M1 = [E[0] + F1.v[0] * ps1 + F1.u[0] * tc, E[1] + F1.v[1] * ps1 + F1.u[1] * tc], M2 = [E[0] + F2.v[0] * ps2 - F2.u[0] * tc, E[1] + F2.v[1] * ps2 - F2.u[1] * tc];
        ev.push({ i, M1, M2, same: tc === t, inner, r: inner ? 0.5 * Math.abs(ps1) + 0.02 * k : 0.14 * Math.abs(ps1), drop: inner ? Math.abs(t / k) + 0.03 : 0.0 });
      }
    }
    const dropped = new Set();
    for (const e of ev) for (let o = -3; o <= 4; o++) { const i = (e.i + o + n) % n; if (fr[i] > 0 && Math.abs(b.loc[i].sg) < e.drop) dropped.add(i); }
    const evAt = new Map(ev.map((e) => [e.i, e]));
    for (let i = 0; i < n; i++) {
      if (!dropped.has(i)) {
        const l = b.loc[i], q = fr[i] === 0 ? pelT(pts[i]) : fr[i] === 1 ? capped(L, pts[i], l, at1(F.F1, l.d1, l.p1)) : at1(F.F2, l.d2, l.p2);
        nodes.push({ x: q[0], y: q[1], corner: !!p.corners?.[i] });
      }
      const e = evAt.get(i);
      if (e) nodes.push(e.same ? { x: e.M1[0], y: e.M1[1], mark: e } : { x: e.M1[0], y: e.M1[1], corner: true }, ...(e.same ? [] : [{ x: e.M2[0], y: e.M2[1], corner: true }]));
    }
    // round the marked corners
    const res = [];
    nodes.forEach((nd, i) => { if (nd.mark) { const pv = nodes[(i - 1 + nodes.length) % nodes.length], nx = nodes[(i + 1) % nodes.length]; res.push(...roundNodes([nd.x, nd.y], [pv.x, pv.y], [nx.x, nx.y], nd.mark.r)); } else res.push(nd); });
    return res;
  };

  // LOBES: when a bone is short on screen (reaching at the camera, a thigh coming forward) or the joint folds sharply, the sleeve / trouser is two round-ended tubes: the upper lobe
  // and the lower lobe, each a sweep along its own bone (width kept, length foreshortened) closed at the joint by a round cap (the tube seen end-on), the hem end an ellipse
  // (the opening seen end-on). The lobe nearer the camera (z of the 3D joints) is drawn last: the elbow / knee crease is the overlap, never a crossing outline.
  const sweepLobes = (nm, p, b) => {
    const L = bd.limbs[nm], F = LF[nm], pts = p.pts, n = pts.length, fr = pts.map((q, i) => (b.loc[i].pel ? 0 : b.loc[i].sg < 0 ? 1 : 2)), s1 = F.F1.s0, s2 = F.F2.s0;
    const pos = (i, lower) => { const l = b.loc[i]; return fr[i] === 0 ? pelT(pts[i]) : lower ? at1(F.F2, l.d2, l.p2, s2) : capped(L, pts[i], l, at1(F.F1, l.d1, l.p1, s1)); };
    let best = null;   // the longest cyclic run of lower-frame points
    for (let st = 0; st < n; st++) { if (fr[st] !== 2 || fr[(st + n - 1) % n] === 2) continue; let len = 0; while (fr[(st + len) % n] === 2 && len < n) len++; if (!best || len > best.len) best = { st, len }; }
    if (!best || best.len >= n) return null;
    const lowI = Array.from({ length: best.len }, (_, j) => (best.st + j) % n), upI = Array.from({ length: n - best.len }, (_, j) => (best.st + best.len + j) % n);
    const low = lowI.map((i) => ({ q: pos(i, true), i, c: !!p.corners?.[i] })), up = upI.map((i) => ({ q: pos(i, false), i, c: !!p.corners?.[i] }));
    // the hem end of the lower lobe: the points at the far end across the limb become half an ellipse (flat when the bone is square to the camera, a full round end when it points at us)
    const dmax = Math.max(...lowI.map((i) => b.loc[i].d2)), hem = low.map((o, j) => (b.loc[o.i].d2 >= dmax - 0.05 ? j : -1)).filter((j) => j >= 0);
    let lowPts = low;
    if (hem.length >= 2) {
      const a = low[hem[0]], c = low[hem[hem.length - 1]], r = Math.hypot(a.q[0] - c.q[0], a.q[1] - c.q[1]) / 2, bu = r * Math.sqrt(Math.max(0, 1 - Math.min(1, s2) ** 2));
      if (bu > 0.02 * k) lowPts = [...low.slice(0, hem[0] + 1), ...arcPts(a.q, c.q, F.F2.u, 5, bu / (r || 1)).map((q) => ({ q, i: -1, c: false })), ...low.slice(hem[hem.length - 1])];
    }
    const mk = (list, hint) => {
      const A = list[list.length - 1].q, B = list[0].q, cap = arcPts(A, B, hint, 7).map((q) => ({ q, c: false }));
      return [...list, ...cap].map((o) => ({ x: o.q[0], y: o.q[1], corner: o.c }));
    };
    const upper = mk(up, F.F1.u), lower = mk(lowPts, [-F.F2.u[0], -F.F2.u[1]]);
    return { upper: guard(upper), lower: guard(lower) };
  };
  const sweep = (nm, p, b) => {
    const F = LF[nm], u1 = F.F1.u, u2 = F.F2.u, bend = u1[0] * u2[0] + u1[1] * u2[1];
    if (F.F1.s0 < 0.6 || F.F2.s0 < 0.6 || bend < 0.45) {
      const lb = sweepLobes(nm, p, b);
      if (lb) { const Jn = nm.startsWith("sleeve") ? ["shoulder", "elbow", "wrist"] : ["hip", "knee", "ankle"], S = nm.slice(-1), z = Jn.map((c) => dep(c + S)); return { lobes: z[1] >= (z[0] + z[2]) / 2 - 0.05 ? [lb.lower, lb.upper] : [lb.upper, lb.lower] }; }
    }
    return { nodes: guard(sweepMitre(nm, p, b)) };
  };
  return { move, sweep, LF, Ppx, dep };
}
function outlineSheet(kit, N, bd, ctx) {   // the posed outline nodes of every part of a (blended) view
  const { J, at } = ctx, parts = {}, dep = kit.dep;
  const armZ = {};
  for (const S of ["L", "R"]) {   // z of a sleeve from the camera depth of its joints: over the jacket when the arm is the near one or swings in front of the chest, under it when far / behind
    const zrel = (dep("elbow" + S) + dep("wrist" + S)) / 2 - dep("shoulder" + S), csh = dep("shoulder" + S) - dep("pelvis");
    const ov = Math.max(sm((zrel - 0.2) / 0.5), sm((csh - 0.2) / 0.4)), un = sm((-zrel - 0.15) / 0.4);
    armZ[S] = 5.5 + 1.5 * ov - 4.7 * un * (1 - ov);
  }
  const legM = (T) => (dep("knee" + T) + dep("ankle" + T) + dep("ball" + T)) / 3;
  for (const [nm, p] of Object.entries(N.parts)) {
    if (at.only && !at.only.test(nm)) continue;
    const b = bd.parts[nm]; let z = p.z, nodes, lobes;
    if (b.kind === "limb") { const r = kit.sweep(nm, p, b); nodes = r.nodes ?? r.lobes.flat(); lobes = r.lobes; } else nodes = toNodes(kit.move(p.pts, b, nm), p.corners);
    const bn = baseOf(nm), S = nm.slice(-1), O = S === "L" ? "R" : "L";
    if (bn === "sleeve") z = armZ[S];
    else if (bn === "hand" || bn === "cuff") { const bh = sm((-dep("wrist" + S) + dep("pelvis") - 0.5) / 0.45), zh = armZ[S] > 5.5 ? armZ[S] + 2 : armZ[S] + 3.5; z = (zh - (bn === "cuff" ? 1 : 0)) * (1 - bh) + 1.3 * bh; }
    else if (bn === "trouser" || bn === "shoe") { const w = sm((legM(S) - legM(O)) / 0.5 + 0.5); z = (bn === "trouser" ? 1 : 0) + w * (bn === "trouser" ? 0.6 : 1.1); }
    parts[nm] = { z, fill: p.fill, nodes, lobes, shade: [] };
  }
  return parts;
}
function extrasSheet(kit, L, bd, ctx) {   // shading and inner lines of one look node, bound as it is bound
  const { at } = ctx, shade = {}, lines = [];
  for (const [nm, p] of Object.entries(L.parts)) { if (at.only && !at.only.test(nm)) continue; if (p.shade.length) shade[nm] = p.shade.map((s, i) => ({ col: s.col, nodes: toNodes(kit.move(s.pts, bd.parts[nm].shade[i], nm), s.corners) })); }
  L.lines.forEach((l, i) => { if (!(at.only && !at.only.test(l.part))) lines.push({ part: l.part, closed: !!l.closed, nodes: toNodes(kit.move(l.pts, bd.lines[i], l.part), l.corners) }); });
  return { shade, lines };
}
// poseSheet(sheet, pose, at, view): view = a node name ("front", "threeQuarter", "profile", "back") or omitted: the view at the figure's yaw Y = at.yaw + pose.yaw (deg, 0 = facing the camera, 90 = facing screen right)
export function poseSheet(sheet, pose, at, view) {
  const P = propOf(sheet.prop), k = at.k, nodes = nodesOf(sheet), Y = at.J ? 0 : (at.yaw ?? 0) + (pose.yaw ?? 0), J = at.J ?? solve(pose, sheet.prop).J;
  const pj = (q) => project(q, at, Y, J.pelvis), ctx = { at, J, Y, pj, k, pose };
  let A, B, u; if (typeof view === "string") { A = B = nodes.find((n) => n.name === view); u = 0; } else ({ A, B, u } = nodePair(sheet, Y));
  const bA = bind(sheet, A), bB = bind(sheet, B), blend = u > 1e-9 && u < 1 - 1e-9 && A !== B, bd = blend ? lerpBind(bA, bB, u) : bA, Nv = blend ? blendView(A, B, u) : A;
  const kit = kitOf(bd, ctx), parts = outlineSheet(kit, Nv, bd, ctx);
  // shading + lines: from each node's look (own binding), cross-faded around the middle of the blend
  const sets = [], a1 = blend ? sm((u - 0.25) / 0.5) : 0, looks = [[A.look, 1 - a1], [B.look, a1]].filter(([, a]) => a > 1e-3);
  const merged = looks.length === 2 && looks[0][0] === looks[1][0] ? [[looks[0][0], 1]] : looks;
  for (const [L, a] of merged) { const lb = bind(sheet, L), kk = L === A && !blend ? kit : kitOf(lb, ctx); sets.push({ ...extrasSheet(kk, L, lb, ctx), a }); }
  for (const s of sets) for (const [nm, sh] of Object.entries(s.shade)) if (parts[nm]) parts[nm].shade.push(...sh.map((x) => ({ ...x, a: s.a })));
  const lines = sets.flatMap((s) => s.lines.map((l) => ({ ...l, a: s.a })));
  return { parts, lines, J, P, line: A.line, pj, sc: (q) => { const r = pj(q); return [r[0], r[1]]; } };
}
const unit2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

export function drawSheetFigure(sheet, pose, at, view) {
  const R = poseSheet(sheet, pose, at, view), { parts, lines, J, P, pj } = R, k = at.k, owner = at.owner ?? sheet.name ?? "fig", sil = !!at.silhouette;
  const V = R.line, lw = Math.max(1.2, V.outer * k), liw = lw * 0.75, ink = V.col, sig = Math.max(0.6, 0.029 * k), fid = `sb-${owner}`;
  const order = Object.entries(parts).sort((a, b) => a[1].z - b[1].z);
  let svg = sil ? "" : `<defs><filter id="${fid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f1(sig * 10) / 10}"/></filter></defs>`;
  const op = (a) => (a < 0.999 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
  for (const [nm, p] of order) {
    const ds = (p.lobes ?? [p.nodes]).map((nd) => pathOfNodes(nd, true)), xs = p.nodes.map((q) => q.x), ys = p.nodes.map((q) => q.y);
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 3 * lw) continue;   // a collapsed (hidden) part: nothing to draw, not a dot
    if (sil) { svg += ds.map((x) => `<path d="${x}" fill="#000"/>`).join(""); continue; }
    svg += ds.map((x) => `<path d="${x}" fill="${p.fill}" stroke="${ink}" stroke-width="${f1(lw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`).join("");
    if (p.shade.length) { const cid = `cp-${owner}-${nm}`; svg += `<clipPath id="${cid}">${ds.map((x) => `<path d="${x}"/>`).join("")}</clipPath><g clip-path="url(#${cid})" filter="url(#${fid})">` + p.shade.map((s) => `<path d="${pathOfNodes(s.nodes, true)}" fill="${s.col}"${op(s.a)}/>`).join("") + `</g>`; }
    for (const l of lines) if (l.part === nm) svg += `<path d="${pathOfNodes(l.nodes, l.closed)}" fill="none" stroke="${ink}" stroke-width="${f1(liw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"${op(l.a)}/>`;
  }
  // ---- logs (armcheck / legcheck / handcheck / contactcheck see the figure through the same helpers body.mjs uses)
  const Jp = {}; for (const key of Object.keys(J)) Jp[key] = pj(J[key]);
  const xy = (q) => [q[0], q[1]], che = xy(Jp.chest);
  for (const S of ["L", "R"]) {
    const ft = pose.feet?.[S] ?? {}, planted = ft.planted !== false, supported = Object.values(pose.contacts ?? {}).some((c) => c && c.planted !== false);
    logLeg({ owner: `${owner}.${S}`, fig: String(owner), hip: xy(Jp["hip" + S]), knee: xy(Jp["knee" + S]), ankle: xy(Jp["ankle" + S]), heel: xy(Jp["heel" + S]), toe: xy(Jp["toe" + S]), k: 1, headH: k, fwd: [0, 0], fore: 1, planted, ...(supported ? {} : { pelvis: xy(Jp.pelvis) }) });
    if (at.floor) logFoot({ owner: `${owner}.${S}`, at: [Jp["ball" + S][0], Jp["ball" + S][1]], planted, on: ft.on ?? at.floor.id });
    const sh = xy(Jp["shoulder" + S]), el = xy(Jp["elbow" + S]), wr = xy(Jp["wrist" + S]), h = pose.hands?.[S] ?? {}, l1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), l2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]), dir = [(wr[0] - el[0]) / (l2 || 1), (wr[1] - el[1]) / (l2 || 1)];
    const tip = [wr[0] + dir[0] * P.hand * k, wr[1] + dir[1] * P.hand * k], fore = Math.min(1, (l1 + l2) / ((P.ua + P.fa) * k));
    logArm({ owner: `${owner}.${S}`, shoulder: sh, elbow: el, wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: P.hand * k, sleeveW: P.armW * k, cuff: wr, glove: wr, midX: che[0], side: false, fore: Math.round(fore * 1e3) / 1e3, holding: h.pose === "hold" || h.holds != null, under: false });
    logHand({ owner: `${owner}.${S}`, wrist: wr, tip, grip: [wr[0] + dir[0] * P.hand * k * 0.5, wr[1] + dir[1] * P.hand * k * 0.5], pose: h.pose ?? "open", k: 1, headH: k, arm: true });
  }
  return `<g class="sheetrig-${owner}">${svg}</g>`;
}

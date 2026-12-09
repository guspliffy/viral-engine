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
  for (const [vn, V] of Object.entries(sh.views)) { repairTrousers(V); repairFlaps(V); repairShoes(V); if (vn === "profile" || vn === "threeQuarter") repairHeadCut(V); if (vn === "threeQuarter") repairHiddenLeg(V, sh.prop); }
  repairCuffs(sh);
  const fv = sh.views.front?.parts?.vest;   // the compact's profile vest was measured with the shirt's colour (the arm covers it): the vest is the front view's colour in every view
  if (fv) for (const V of Object.values(sh.views)) if (V.parts.vest) V.parts.vest.fill = fv.fill;
  return sh;
}
// refitSheet(sheet, over): the same measured sheet with its kit proportions overridden (e.g. { hip, knee }): a copy (the measured json is never changed). The nodes' rest joints that only repeat the old
// prop (hip / knee heights of the 3/4, profile and back nodes) move with the override, so the bound legs hang from the NEW hip and knee (compact rig: the sheet's trousers hide the crotch gap).
export function refitSheet(sheet, over) {
  const sh = structuredClone({ ...sheet, _nodes: undefined }); delete sh._nodes; Object.assign(sh.prop, over);
  for (const V of Object.values(sh.views)) for (const [key, y] of [["hip", over.hip], ["knee", over.knee]]) {
    if (y == null) continue; const J = V.rest?.joints; if (!J) continue;
    for (const S of ["L", "R"]) if (J[key + S]) J[key + S][1] = y;
  }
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
// the measured head outline closes under the jaw with a CUT line across the neck (nape to the neck's front edge) that the sheet does not draw: in the profile and the 3/4 the cut is not stroked
// (part.hide[i] = the edge i -> i+1 of the closed outline has no stroke), so the neck reads as long as the sheet's: jaw to collar, one skin shape. Edges with both ends inside the neck outline.
function repairHeadCut(V) {
  const H = V.parts.head, N = V.parts.neck; if (!H || !N || H.hide) return;
  const ins = H.pts.map((q) => inPoly(q, N.pts)), n = H.pts.length; H.hide = H.pts.map((q, i) => ins[i] && ins[(i + 1) % n]);
}
// the sleeve cuff: ONE shape in every view and pose, the band the sheet shows at the sleeve end (the shirt cuff): a short band across the forearm as wide as the arm, centred on the wrist joint's x, its top edge a little
// above the wrist (over the sleeve's end), rounded at its lower corners, its lower edge the shirt cuff's edge. The measured cuffs were small ovals (pointed ends) and, in the profile / back views, hidden pieces with
// the jacket's colour; the band replaces all of them (fill = the front view's cuff colour of that side). The cuff follows the forearm only (poseSheet), never the hand's turn.
function cuffBand(cx, yTop, w, h, rb) {   // 16 points (y up), top edge flat on yTop, lower corners round (radius rb)
  const x0 = cx - w / 2, x1 = cx + w / 2, y1 = yTop - h, rt = 0.025, o = [], arc = (ax, ay, r, a0, a1) => { for (let i = 0; i <= 3; i++) { const a = a0 + (a1 - a0) * i / 3; o.push([ax + r * Math.cos(a), ay + r * Math.sin(a)]); } };
  o.push([x0 + rt, yTop], [cx, yTop + 0.004], [x1 - rt, yTop], [x1, yTop - rt], [x1, yTop - h * 0.5]);
  arc(x1 - rb, y1 + rb, rb, 0, -Math.PI / 2); o.push([cx, y1 - 0.004]); arc(x0 + rb, y1 + rb, rb, -Math.PI / 2, -Math.PI);
  o.push([x0, yTop - h * 0.5], [x0, yTop - rt]);
  return o;
}
const CUFF = { lean: [0.16, 0.07], compact: [0.22, 0.1] };   // sheet name -> [band height, band top above the wrist joint] (hh): the lean's thin shirt cuff, the compact's buttoned cuff
function repairCuffs(sh) {
  const F = sh.views.front, fill = {}, P = sh.prop, [ch, up] = CUFF[sh.name] ?? CUFF.lean, wy = P.shoulder - P.ua - P.fa;
  for (const S of ["L", "R"]) { const c = F.parts["cuff" + S]; if (c) fill[S] = c.fill; }
  for (const V of Object.values(sh.views)) {
    for (const S of ["L", "R"]) {
      const c = V.parts["cuff" + S]; if (!c || c.hidden || !fill[S]) continue;
      const sl = V.parts["sleeve" + S], y0 = sl && !sl.hidden ? Math.min(...sl.pts.map((q) => q[1])) : 0, hs = sl && !sl.hidden ? sl.pts.filter((q) => q[1] < y0 + 0.15) : [], xl = Math.min(...hs.map((q) => q[0])), xh = Math.max(...hs.map((q) => q[0]));   // the cuff sits at the sleeve's hem (the centre of its last 0.15 hh), else on the wrist joint
      const wx = hs.length && xh - xl > 0.2 ? (xl + xh) / 2 : (V.rest.joints?.["wrist" + S] ?? V.rest.hands?.[S]?.at)?.[0]; if (wx == null) continue;
      c.pts = cuffBand(wx, wy + up, 1.08 * P.armW, ch, 0.05); c.corners = c.pts.map(() => false); c.fill = fill[S]; c.shade = [];
    }
    V.lines = V.lines.filter((l) => !/^cuff/.test(l.part));
  }
}
// In the 3/4 sheet the compact's far leg is measured as it is VISIBLE beside the near leg: 1.07 hh wide against the near leg's 0.65 (its baggy trouser seen at the sheet's angle, and the part of it behind the near leg
// not counted). Posed in a walk that width is a balloon. The far leg is brought to at most 1.6x the near leg's width profile about its INNER edge (the legs keep touching at rest; the outer edge gives up to 0.3 hh,
// 3-4 % of the height, against the sheet at the knee), its crease / fold lines and shade scale the same way, and its rest hip / knee / ankle sit on the new centre line. (Applied when one leg is more than 1.3x the other over the lower leg.)
function scanEdges(pts, y) {
  const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
  return xs.length ? [Math.min(...xs), Math.max(...xs)] : null;
}
const LEG_WIDER = 1.7;   // the repaired far leg is at most 1.6x the near leg wide, scaled about its INNER edge (the legs keep touching at rest: a gap between them costs ~10 % in the overlay measure)
function repairHiddenLeg(V, P) {
  const A = V.parts.trouserL, B = V.parts.trouserR; if (!A || !B || A.hidden || B.hidden || V._legFixed) return;
  const wd = (T) => { const e = [0.5, 0.8, 1.1, 1.4, 1.7].map((y) => scanEdges(T.pts, y)).filter(Boolean); return e.reduce((a, q) => a + q[1] - q[0], 0) / (e.length || 1); };
  const wa = wd(A), wb = wd(B); if (Math.max(wa, wb) < 1.3 * Math.min(wa, wb)) return;
  V._legFixed = true;
  const wide = wa > wb ? A : B, narrow = wa > wb ? B : A, S = wa > wb ? "L" : "R", cw = (T) => { const e = scanEdges(T.pts, 1.5); return (e[0] + e[1]) / 2; }, out = Math.sign(cw(wide) - cw(narrow)) || 1;
  // a spur along the hem: where the outline crosses the scan line four times (the hem of the far leg has a sliver beside the near leg), the points left of the main piece are pulled onto its inner edge
  const xsAt = (pts, y) => { const xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } return xs.sort((p, q) => p - q); };
  wide.pts = wide.pts.map((q) => { if (q[1] > 1.4) return q; const xs = xsAt(wide.pts, q[1] + 1e-4); return xs.length >= 4 && ((out > 0 && q[0] < xs[xs.length - 2] - 0.01) || (out < 0 && q[0] > xs[1] + 0.01)) ? [out > 0 ? xs[xs.length - 2] : xs[1], q[1]] : q; });
  const ymin = Math.min(...wide.pts.map((q) => q[1])) + 1e-6, ymax = Math.max(...wide.pts.map((q) => q[1])) - 1e-6, cl = (y) => Math.min(ymax - 0.25, Math.max(ymin + 0.15, y));   // the hem / waist rows take the factor of the row 0.15 above / 0.25 below them: a row of points at one y must not scan an edge that has no width
  const fx = (y) => { const yy = cl(y), ew = scanEdges(wide.pts, yy), en = scanEdges(narrow.pts, Math.min(Math.max(yy, Math.min(...narrow.pts.map((q) => q[1])) + 0.15), Math.max(...narrow.pts.map((q) => q[1])) - 0.25)); if (!ew || !en) return null; const edge = out > 0 ? ew[0] : ew[1], w = ew[1] - ew[0], k = Math.min(1, LEG_WIDER * (en[1] - en[0]) / w); return { edge, k }; };
  const mv = (q) => { const f = fx(q[1]); return f ? [f.edge + (q[0] - f.edge) * f.k, q[1]] : q; };
  wide.pts = wide.pts.map(mv);
  for (let it = 0; it < 4; it++) { const o = wide.pts.map((q) => q.slice()), n = o.length; wide.pts = o.map((q, i) => (q[1] > 2.3 && q[1] < 4.3 ? [(o[(i + n - 1) % n][0] + 2 * q[0] + o[(i + 1) % n][0]) / 4, q[1]] : q)); }   // the hand beside the hip left bumps in the top of the outline: smoothed wide.shade = (wide.shade ?? []).map((sh) => ({ ...sh, pts: sh.pts.map(mv) }));
  for (const l of V.lines) if (l.part === "trouser" + S) l.pts = l.pts.map(mv);
  const J = V.rest?.joints; if (J) for (const key of ["hip", "knee", "ankle"]) if (J[key + S]) { const e = scanEdges(wide.pts, J[key + S][1]); if (e) J[key + S][0] = (e[0] + e[1]) / 2; }
}
function repairShoes(V) {   // the shoe's ankle opening reaches 0.06 hh up under the trouser hem (the hem overlaps the shoe in every pose, never a gap)
  if (V._shoesLifted) return; V._shoesLifted = true;
  for (const S of ["L", "R"]) {
    const P = V.parts["shoe" + S]; if (!P) continue;
    const top = Math.max(...P.pts.map((q) => q[1])), lift = (q) => [q[0], q[1] + 0.06 * sm((q[1] - (top - 0.14)) / 0.05)];
    P.pts = P.pts.map(lift);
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
const KIND = { head: "lbs", ear: "lbs", neck: "lbs", shirt: "lbs", jacket: "lbs", vest: "lbs", waistband: "lbs", sleeve: "limb", trouser: "limb", hand: "rigid", cuff: "rigid", shoe: "lbs" };
// the chain of bones of each bound part and the blend zones (heights in the rest pose, hh): [bones, [[y centre, half width], ...]]
const CHAINS = (J, nm) => {
  const S = nm.slice(-1), y = (q) => q[1];
  switch (baseOf(nm)) {
    case "head": case "ear": return [["head"], []];
    case "neck": return [["head", "neck"], [[y(J.neck), 0.14]]];   // bones are listed UPPER first: weightsAt gives bone 0 to the points above the zone
    case "shirt": case "jacket": case "vest": case "waistband": return [["spine", "pelvis"], [[y(J.waist), 0.45]]];   // upper jacket / shirt on the chest, the skirt on the pelvis, one blend across the waist band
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
const SKIRT_SIT = 0.55, ELBOW_ZONE = 0.3, Y_CUT = 0.04, FAR_UP = 0.6;   // blend half width of lines / shade over the bend (hh); the trouser top stays on the pelvis above crotch + Y_CUT
function limbOf(J0, nm, crotch, far = false) {
  const S = nm.slice(-1), arm = baseOf(nm) === "sleeve", c = arm ? ["shoulder", "elbow", "wrist"] : ["hip", "knee", "ankle"], A = J0[c[0] + S], E = J0[c[1] + S], W = J0[c[2] + S];
  const f1_ = frame(A, E), f2_ = frame(E, W), tb = (() => { const t = [f1_.u[0] + f2_.u[0], f1_.u[1] + f2_.u[1]], l = Math.hypot(...t) || 1; return [t[0] / l, t[1] / l]; })();
  const yCut = arm ? -1e9 : crotch + Y_CUT + (far ? FAR_UP : 0);   // a FAR leg's thigh frame reaches up under the jacket hem before the pelvis takes over: its front edge is one straight line from the hem to the knee, no step where the thigh swings
  const loc = (q) => { const ax = q[0] - A[0], ay = q[1] - A[1], ex = q[0] - E[0], ey = q[1] - E[1]; return { d1: ax * f1_.u[0] + ay * f1_.u[1], p1: ax * f1_.v[0] + ay * f1_.v[1], d2: ex * f2_.u[0] + ey * f2_.u[1], p2: ex * f2_.v[0] + ey * f2_.v[1], sg: ex * tb[0] + ey * tb[1], pel: !arm && q[1] >= yCut }; };
  return { arm, S, c, f1: f1_, f2: f2_, loc, yCut, W };
}

// ---- discrete views (SHEET-RIG-PLAN, decision after step 2c). The measured views are NODES: front 0, threeQuarter (40.2), profile 90, back 180, and the mirrors of the 3/4 and the profile
// for a negative yaw (x flipped, L and R names swapped: profile-m 270, threeQuarter-m 319.8). The figure's yaw picks ONE node (nearest, a small hysteresis so it never flips back and forth at
// a boundary); there is NO blending of outlines. A turn swaps nodes (turnView: on twos). Every limb exists in every node: in the 3/4 and the profile the FAR sleeve / trouser / hand / cuff / shoe
// is the NEAR one's measured shape moved to the far joints (same width profile, same stroke, fill = the part's shade colour), drawn by 3D depth, so a walking far leg or a reaching far arm
// is always there and attached. Front and back keep both measured limbs. The posed joints are projected at the NODE's yaw (the drawing IS the model sheet's view), so a node's neutral = the sheet.
const SW = (nm) => (/[LR]$/.test(nm) ? nm.slice(0, -1) + (nm.endsWith("L") ? "R" : "L") : nm);
function mirrorPart(p) {   // x flipped; the contour keeps its orientation (point 0 stays, the rest runs the other way)
  const n = p.pts.length, idx = [0]; for (let i = n - 1; i >= 1; i--) idx.push(i);
  const hide = p.hide ? p.pts.map((_, j) => p.hide[(n - j - 1 + n) % n]) : undefined;   // new edge j (new point j -> j+1) is the old edge between the same two points: old i = n - j - 1
  return { ...p, hide, pts: idx.map((i) => [-p.pts[i][0], p.pts[i][1]]), corners: idx.map((i) => !!p.corners?.[i]), shade: (p.shade ?? []).map((s) => ({ ...s, pts: s.pts.map((q) => [-q[0], q[1]]) })) };
}
function mirrorNode(N, yaw, name) {
  const parts = {}; for (const [nm, p] of Object.entries(N.parts)) parts[SW(nm)] = mirrorPart(p);
  const lines = N.lines.map((l) => ({ ...l, part: SW(l.part), pts: l.pts.map((q) => [-q[0], q[1]]) }));
  const joints = {}; for (const [k, v] of Object.entries(N.rest.joints ?? {})) joints[SW(k)] = [-v[0], v[1]];
  return { ...N, name, yaw, parts, lines, rest: { ...N.rest, joints } };
}
const FAR_ANCHOR = { sleeve: "shoulder", cuff: "wrist", hand: "wrist", trouser: "hip", shoe: "ankle" };   // the far copy of a part moves by the far joint minus the near joint
const SHEAR = { sleeve: "wrist", trouser: "ankle" };
const FAR_SHADE = { sleeve: 0.9, cuff: 0.92, hand: 0.93, trouser: 0.9, shoe: 0.86 };   // the far part's fill: the part's colour in shade
const TMPL = (name) => (name === "threeQuarter-m" ? { shoe: "R" } : TEMPLATE[name] ?? {});
const darken = (h, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
const OWN = { compact: { threeQuarter: ["trouser"], "threeQuarter-m": ["trouser"] } };   // sheet name -> node -> parts whose BOTH sides are measured in that node (no template)
const TEMPLATE = { threeQuarter: { shoe: "L" } };   // the 3/4 sheet's near (R) shoe is cut by the far shoe's heel: the complete L shoe is the template of both
function withFarLimbs(N, R, near, tmpl = {}, own = []) {   // R = the node's rest joints (hh), near = "L" | "R"; every limb part = the template side's measured shape moved to each side's joint
  const far = near === "R" ? "L" : "R", parts = { ...N.parts }, lines = N.lines.filter((l) => !FAR_ANCHOR[baseOf(l.part)]);
  for (const [b, a] of Object.entries(FAR_ANCHOR)) {
    const T0 = tmpl[b] ?? near, s0 = N.parts[b + T0];
    for (const S of [near, far]) {
      const T = own.includes(b) ? S : T0, s = N.parts[b + T];   // own: this node's sheet shows BOTH measured limbs (compact 3/4 trousers: the far leg's inner edge runs under the near one's baggy leg), each keeps its own shape
      const d = [R[a + S][0] - R[a + T][0], R[a + S][1] - R[a + T][1]], persp = S === far && Math.abs(d[0]) > 0.05, hx = R[a + S][0], ax = R["wrist" + S], sh = R["shoulder" + S];
      // a sleeve / trouser is moved by the top joint's offset (far - template) at its top and by the bottom joint's offset at its bottom (a shear along the limb): the far arm / leg leans differently from the near one on the sheet, so a plain shift left the far hem off its wrist / ankle
      const bot = SHEAR[b], dB = bot ? [R[bot + S][0] - R[bot + T][0], R[bot + S][1] - R[bot + T][1]] : d, yT = R[a + T][1], yB = bot ? R[bot + T][1] : yT - 1;
      const mv0 = (q) => { const u = bot ? sm((yT - q[1]) / (yT - yB)) : 0; return [q[0] + d[0] + (dB[0] - d[0]) * u, q[1] + d[1] + (dB[1] - d[1]) * u]; };
      const mv = !persp ? mv0 : b === "trouser" ? (q) => { const p = mv0(q), w = sm((q[1] - 2.6) / 0.4); return [hx + (p[0] - hx) * (1 - 0.45 * w), p[1]]; }   // the far hip is behind the near one: its top is narrower on screen and stays inside the jacket
        : b === "sleeve" ? (q) => { const p = mv0(q), t = sm((sh[1] - p[1]) / (sh[1] - ax[1])), cx = sh[0] + (ax[0] - sh[0]) * t; return [cx + (p[0] - cx) * 0.8 - Math.sign(sh[0]) * 0.16 * (1 - t) ** 2, p[1]]; }   // the far arm is seen foreshortened and behind the chest: 0.8 of the near arm's width, its shoulder tucked 0.16 hh inside the jacket's outline
        : mv0;
      parts[b + S] = S === T ? { ...s, far: S === far } : { ...s, pts: s.pts.map(mv), corners: s.corners, fill: S === near ? N.parts[b + near].fill : darken(s.fill, FAR_SHADE[b]), shade: S === near ? s.shade.map((x) => ({ ...x, pts: x.pts.map(mv) })) : [], far: S === far };
      if (S === far) parts[b + S].fill = darken(S === T ? s.fill : N.parts[b + near].fill, FAR_SHADE[b]);
      for (const l of N.lines) if (l.part === b + T) lines.push({ ...l, part: b + S, pts: l.pts.map(S === T ? (q) => q : mv) });
    }
  }
  return { ...N, parts, lines };
}
export function nodesOf(sheet) {
  if (sheet._nodes) return sheet._nodes;
  const V = sheet.views, mk = (name, v, yaw) => Object.assign(v, { name, yaw: yaw ?? v.rest?.yaw ?? 0 });
  const front = mk("front", V.front, 0), q3 = mk("threeQuarter", V.threeQuarter), prof = mk("profile", V.profile), back = mk("back", V.back);
  const raw = [front, q3, prof, back, mirrorNode(prof, 270, "profile-m"), mirrorNode(q3, 360 - q3.yaw, "threeQuarter-m")];
  const out = raw.map((N) => (N.name === "front" || N.name === "back" ? N : withFarLimbs(N, restJoints(sheet, N).R, Math.sin(N.yaw * Math.PI / 180) > 0 ? "R" : "L", TMPL(N.name), OWN[sheet.name]?.[N.name] ?? [])));
  return (sheet._nodes = out);
}
const angDist = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return d > 180 ? 360 - d : d; };
// the node drawn for a figure yaw (deg). prev = the node (or its name) drawn the frame before: it is kept until another node is nearer by more than `hyst` deg, so a yaw hovering at a boundary never flips.
export function viewAt(sheet, Y, prev = null, hyst = 6) {
  const nodes = nodesOf(sheet); let best = null, bd = 1e9;
  for (const N of nodes) { const d = angDist(Y, N.yaw); if (d < bd - 1e-9) { best = N; bd = d; } }
  const P = prev && nodes.find((n) => n === prev || n.name === prev);
  return P && P !== best && angDist(Y, P.yaw) <= bd + hyst ? P : best;
}
// a turn from yawFrom to yawTo (deg, the direction given by the sign: 0 -> 360 is a full turn the long way): u 0..1 -> { view: node name, yaw: the figure yaw at u }.
// A turn on twos: the caller quantises u to every second frame (u = 2 * floor(frame / 2) / frames); the view only ever changes forward (no hysteresis needed on a monotone path).
// turnNodes lists the node names the turn passes through, in order.
export function turnView(yawFrom, yawTo, u, sheet = null) {
  const yaw = yawFrom + (yawTo - yawFrom) * Math.min(1, Math.max(0, u)), nodes = sheet ? nodesOf(sheet) : DEFAULT_NODES;
  let best = nodes[0], bd = 1e9; for (const N of nodes) { const d = angDist(yaw, N.yaw); if (d < bd - 1e-9) { best = N; bd = d; } }
  return { view: best.name, yaw };
}
export function turnNodes(yawFrom, yawTo, sheet = null, steps = 720) {
  const seq = []; for (let i = 0; i <= steps; i++) { const v = turnView(yawFrom, yawTo, i / steps, sheet).view; if (seq[seq.length - 1] !== v) seq.push(v); }
  return seq;
}
const DEFAULT_NODES = [{ name: "front", yaw: 0 }, { name: "threeQuarter", yaw: 40.2 }, { name: "profile", yaw: 90 }, { name: "back", yaw: 180 }, { name: "profile-m", yaw: 270 }, { name: "threeQuarter-m", yaw: 319.8 }];
// ---- bind (per node). Rest joints of a node on the screen (hh, y up) = the kit's neutral skeleton projected at the node's yaw + dl = the sheet's own joint positions minus that projection
// (the sheet's stance: shoulders back, head forward in profile, ...). Posed, a joint is the projection of the posed skeleton at the node's yaw + dl, so the neutral pose reproduces the sheet exactly and
// every pose keeps the sheet's stance. (Measured joints exist for the sides visible; the hidden side copies its partner's dl.)
const JOINTS3 = ["pelvis", "waist", "chest", "neck", "head", "shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR", "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR", "heelL", "heelR", "ballL", "ballR", "toeL", "toeR"];
function deltaOf(N, J3) {
  const meas = N.rest?.joints ?? {}, pr = (q) => { const r = project(q, { x: 0, y: 0, k: 1 }, N.yaw); return [r[0], -r[1]]; }, d = {};
  for (const b of ["shoulder", "wrist", "hip", "knee", "ankle"]) for (const S of ["L", "R"]) {
    const key = b + S, m = meas[key] ?? null;
    if (m) { const p = pr(J3[key]); d[key] = [m[0] - p[0], m[1] - p[1]]; }
  }
  for (const b of ["shoulder", "wrist", "hip", "knee", "ankle"]) for (const S of ["L", "R"]) { const key = b + S; if (!d[key]) d[key] = d[b + (S === "L" ? "R" : "L")] ?? [0, 0]; }
  const z = [0, 0], avg = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], neck = meas.neck ? (() => { const p = pr(J3.neck); return [meas.neck[0] - p[0], meas.neck[1] - p[1]]; })() : z, out = { pelvis: z, neck, head: neck };
  out.chest = avg(d.shoulderL, d.shoulderR); out.waist = [out.chest[0] / 2, out.chest[1] / 2];
  for (const S of ["L", "R"]) { out["shoulder" + S] = d["shoulder" + S]; out["wrist" + S] = d["wrist" + S]; out["hip" + S] = d["hip" + S]; out["knee" + S] = d["knee" + S]; out["ankle" + S] = d["ankle" + S]; out["elbow" + S] = avg(d["shoulder" + S], d["wrist" + S]); for (const f of ["heel", "ball", "toe"]) out[f + S] = d["ankle" + S]; }
  return out;
}
function restJoints(sheet, N) {   // the node's rest joints on the screen (hh) and the offsets from the kit's projection
  const { J: J3 } = solve(restPose(sheet), sheet.prop), dl = deltaOf(N, J3), R = {};
  for (const nm of JOINTS3) { const r = project(J3[nm], { x: 0, y: 0, k: 1 }, N.yaw); R[nm] = [r[0] + dl[nm][0], -r[1] + dl[nm][1]]; }
  return { R, dl };
}
const CACHE = new WeakMap();
function bind(sheet, N) {
  if (CACHE.has(N)) return CACHE.get(N);
  const { R, dl } = restJoints(sheet, N);
  const B = BONES(R), out = { R, dl, B0: B, parts: {}, lines: [], limbs: {}, shade: {} };
  const crotch = sheet.views.front.landmarks.crotch;
  const mk = (nm, pts) => {
    const kind = KIND[baseOf(nm)];
    if (kind === "lbs") { const [bones, zones] = CHAINS(R, nm); return { kind, bones, w: pts.map((p) => weightsAt(p[1], zones, bones.length)) }; }
    if (kind === "limb") { const L = (out.limbs[nm] ??= limbOf(R, nm, crotch, !!N.parts[nm].far)); return { kind, loc: pts.map(L.loc) }; }
    return { kind };   // rigid: moved by the wrist
  };
  for (const [nm, p] of Object.entries(N.parts)) out.parts[nm] = { ...mk(nm, p.pts), shade: p.shade.map((s) => mk(nm, s.pts)) };
  N.lines.forEach((l) => out.lines.push(mk(l.part, l.pts)));
  CACHE.set(N, out); return out;
}

// bone transform in screen space: rest (a0 -> b0) to posed (a1 -> b1): rotate about the start, scale along the bone by its foreshortening (clamped)
function boneT(a0, b0, a1, b1, lim = [0.35, 1.15]) {
  const d0 = [b0[0] - a0[0], b0[1] - a0[1]], d1 = [b1[0] - a1[0], b1[1] - a1[1]], l0 = Math.hypot(...d0), l1 = Math.hypot(...d1);
  if (l0 < 1e-6 || l1 < 1e-6) return (p) => [a1[0] + p[0] - a0[0], a1[1] + p[1] - a0[1]];
  const th = Math.atan2(d1[1], d1[0]) - Math.atan2(d0[1], d0[0]), c = Math.cos(th), s = Math.sin(th), u = [d0[0] / l0, d0[1] / l0], v = [-u[1], u[0]], sc = clampv(l1 / l0, lim[0], lim[1]);
  return (p) => { const dx = p[0] - a0[0], dy = p[1] - a0[1], along = (dx * u[0] + dy * u[1]) * sc, side = dx * v[0] + dy * v[1], qx = along * u[0] + side * v[0], qy = along * u[1] + side * v[1]; return [a1[0] + qx * c - qy * s, a1[1] + qx * s + qy * c]; };
}

// ---- path: nodes { x, y, corner?, T? } -> closed / open smooth path. Catmull-Rom tangents (T = (next - prev) / 2) unless a node names its tangent or is a corner.
export function pathOfNodes(nd, closed) {
  const n = nd.length, g = (i) => (closed ? nd[(i + n) % n] : nd[Math.min(n - 1, Math.max(0, i))]);
  const tan = (i) => { const q = g(i); if (q.T) return q.T; if (q.corner) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b.x - a.x) / 2, (b.y - a.y) / 2]; };
  let d = `M${f1(nd[0].x)},${f1(nd[0].y)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = g(i), p2 = g(i + 1), t1 = tan(i), t2 = tan(i + 1);
    d += `C${f1(p1.x + t1[0] / 3)},${f1(p1.y + t1[1] / 3)} ${f1(p2.x - t2[0] / 3)},${f1(p2.y - t2[1] / 3)} ${f1(p2.x)},${f1(p2.y)}`;
  }
  return d + (closed ? "Z" : "");
}
export const toNodes = (pts, corners) => pts.map((p, i) => ({ x: p[0], y: p[1], corner: !!corners?.[i] }));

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
export const STATS = { guarded: 0, lobed: 0 };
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

// ---- the posed figure. kitOf(bd, ctx) = the moves of one node's binding on the posed skeleton (bones, limb frames, rigid hands, sweeps); poseSheet draws that node.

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
  const pelMix = (L, q, p) => { if (L.arm) return p; const wp = sm((q[1] - (L.yCut - 0.35)) / 0.7), pe = pelT(q); return [p[0] + (pe[0] - p[0]) * wp, p[1] + (pe[1] - p[1]) * wp]; };   // a trouser point: the pelvis takes over above the crotch, SMOOTHLY (the same blend the shade and lines use: no step where the thigh frame and the pelvis part)
  const capW = (l) => sm((l.d1 + 0.1) / 0.5);   // a sleeve's shoulder cap is the jacket's shoulder: it stays with the spine and gives the arm its way over the first 0.5 hh below the shoulder joint
  const capped = (L, q, l, q1) => { if (!L.arm) return q1; const w = capW(l), t = tf.spine(rest(q)); return [t[0] + (q1[0] - t[0]) * w, t[1] + (q1[1] - t[1]) * w]; };
  const rig = {};   // rigid (hand, cuff): turned about the wrist with the forearm's screen angle
  for (const S of ["L", "R"]) {
    const w1 = Ppx["wrist" + S], e1 = Ppx["elbow" + S], w0 = Rpx["wrist" + S], e0 = Rpx["elbow" + S], h = ctx.pose.hands?.[S] ?? {};
    const al = Math.atan2(w1[1] - e1[1], w1[0] - e1[0]) - Math.atan2(w0[1] - e0[1], w0[0] - e0[0]) + (h.rot ?? 0) * Math.PI / 180, c = Math.cos(al), s = Math.sin(al);
    rig[S] = (q) => { const r = rest(q), dx = r[0] - w0[0], dy = r[1] - w0[1]; return [w1[0] + dx * c - dy * s, w1[1] + dx * s + dy * c]; };
  }
  // seated / kneeling (a thigh raised towards the horizontal): the jacket / vest / shirt skirt rides up with the lap instead of hanging over the thighs; the hem ends level with the top of the thigh (SKIRT_SIT)
  const thAng = (S) => { const a = ctx.J["hip" + S], c = ctx.J["knee" + S], d = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) || 1; return Math.acos(Math.min(1, Math.max(-1, -(c[1] - a[1]) / d))) * 180 / Math.PI; };
  const sit = sm((Math.max(thAng("L"), thAng("R")) - 40) / 40), yW = bd.R.waist[1];
  const tuck = (nm, q) => (sit > 0 && /^(jacket|vest|shirt|waistband)/.test(nm) && q[1] < yW ? [q[0], q[1] + (yW - q[1]) * sit * SKIRT_SIT * sm((yW - q[1]) / 0.3)] : q);
  const moveOne = (nm, b, i, q) => {
    if (b.kind === "lbs") { const r0 = rest(tuck(nm, q)); let x = 0, y = 0; b.bones.forEach((bn, j) => { const w = b.w[i][j]; if (w < 1e-6) return; const p = tf[bn](r0); x += w * p[0]; y += w * p[1]; }); return [x, y]; }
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
        const l = b.loc[i], q = pelMix(L, pts[i], fr[i] === 2 ? at1(F.F2, l.d2, l.p2) : capped(L, pts[i], l, at1(F.F1, l.d1, l.p1)));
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
    const pos = (i, lower) => { const l = b.loc[i]; return pelMix(L, pts[i], lower ? at1(F.F2, l.d2, l.p2, s2) : capped(L, pts[i], l, at1(F.F1, l.d1, l.p1, s1))); };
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
  const lobesOf = (nm, p, b) => {   // the two round-ended tubes of a limb part, the nearer one (3D z) last, or null when the outline has no lower run
    const lb = sweepLobes(nm, p, b); if (!lb) return null;
    const Jn = nm.startsWith("sleeve") ? ["shoulder", "elbow", "wrist"] : ["hip", "knee", "ankle"], S = nm.slice(-1), z = Jn.map((c) => dep(c + S));
    return { lobes: z[1] >= (z[0] + z[2]) / 2 - 0.05 ? [lb.lower, lb.upper] : [lb.upper, lb.lower] };
  };
  const sweep = (nm, p, b) => {
    const F = LF[nm], u1 = F.F1.u, u2 = F.F2.u, bend = u1[0] * u2[0] + u1[1] * u2[1];
    if (F.F1.s0 < 0.6 || F.F2.s0 < 0.6 || bend < 0.45) { const r = lobesOf(nm, p, b); if (r) return r; }
    const nodes = sweepMitre(nm, p, b);
    if (!firstCrossing(flattenNodes(nodes, true, 12))) return { nodes };
    // the mitred outline crosses itself (a sharp fold the mitre cannot take): the smooth answer is the two-lobe form (round caps, curves only); the straight-edged cut polygon is only the last resort
    const r = lobesOf(nm, p, b); if (r) { STATS.lobed++; return r; }
    return { nodes: guard(nodes) };
  };
  return { move, sweep, LF, Ppx, dep, tf, rest };
}
function outlineSheet(kit, N, bd, ctx) {   // the posed outline nodes of every part of a (blended) view
  const { J, at } = ctx, parts = {}, dep = kit.dep;
  const armZ = {};
  for (const S of ["L", "R"]) {   // z of a sleeve from the camera depth of its joints: over the jacket when the arm is the near one or swings in front of the chest, under it when far / behind
    const zrel = (dep("elbow" + S) + dep("wrist" + S)) / 2 - dep("shoulder" + S), csh = dep("shoulder" + S) - dep("pelvis");
    const far = !!N.parts["sleeve" + S]?.far, ov = far ? 0 : Math.max(sm((zrel - 0.2) / 0.5), sm((csh - 0.2) / 0.4)), un = far ? 0 : sm((-zrel - 0.15) / 0.4);   // the FAR arm of a 3/4 / profile node always starts under the jacket (its shoulder is the far jacket shoulder); the hand stays on top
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
    parts[nm] = { z, fill: p.fill, nodes, lobes, shade: [], hide: p.hide };
  }
  return parts;
}
// An inner line of a sleeve / trouser (crease, fold) that the pose has bent into a loop, a long curve or a stray stroke is DROPPED, never drawn: it must stay a short line inside its part. Tests on the posed line
// against the same line at rest: its length grows more than 1.5x (or 0.4 hh), it turns more than 100 deg more than at rest, it crosses itself, or more than 15 % of it lies outside the part's outline.
const turning = (q) => { let t = 0; for (let i = 2; i < q.length; i++) { const a = [q[i - 1][0] - q[i - 2][0], q[i - 1][1] - q[i - 2][1]], b = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]]; t += Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])); } return t * 180 / Math.PI; };
const plen = (q) => { let l = 0; for (let i = 1; i < q.length; i++) l += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return l; };
function openCrosses(q) { for (let i = 0; i < q.length - 1; i++) for (let j = i + 2; j < q.length - 1; j++) if (segX(q[i], q[i + 1], q[j], q[j + 1])) return true; return false; }
function lineOk(kit, l, nodes, part, k) {
  if (!/^(sleeve|trouser)/.test(l.part) || l.closed || !part) return true;
  const q = nodes.map((n) => [n.x, n.y]), r = l.pts.map((p) => kit.rest(p)), L1 = plen(q), L0 = plen(r);
  if (L1 > 1.5 * L0 + 0.1 * k || L1 > L0 + 0.4 * k || turning(q) > turning(r) + 100 || openCrosses(q)) return false;
  const polys = (part.lobes ?? [part.nodes]).map((nd) => flattenNodes(nd, true, 4).map((o) => [o[0], o[1]])), out = q.filter((p) => !polys.some((pg) => inPoly(p, pg))).length;
  return out <= 0.15 * q.length;
}
function extrasSheet(kit, L, bd, ctx, parts) {   // shading and inner lines of a node, bound as it is bound
  const { at } = ctx, shade = {}, lines = [];
  for (const [nm, p] of Object.entries(L.parts)) { if (at.only && !at.only.test(nm)) continue; if (p.shade.length) shade[nm] = p.shade.map((s, i) => ({ col: s.col, nodes: toNodes(kit.move(s.pts, bd.parts[nm].shade[i], nm), s.corners) })); }
  L.lines.forEach((l, i) => { if (at.only && !at.only.test(l.part)) return; const nodes = toNodes(kit.move(l.pts, bd.lines[i], l.part), l.corners); if (lineOk(kit, l, nodes, parts?.[l.part], at.k)) lines.push({ part: l.part, closed: !!l.closed, nodes }); });
  return { shade, lines };
}
// ---- the measured hand library (lib/crime/cast/sheets/hands.json: ten hands from the sheets' close-ups, hand length 1 = 0.492 hh, wrist at the origin, +y along the hand, x right, y up).
//   pose.hands[S] = { hand: "relaxed" | "flatRest" | "railGrip" | "shaftGrip" | "pinchPalm" | "pinchGive" | "pinchTake" | "boxSupport" | "boxSupportFar" | "openPalm", shaft?: [x, y, z], rot?: deg }
//   (no `hand`: "relaxed" in every node but the back one (that keeps the sheet's own measured hand): the sheets' walk panels show relaxed, slightly curled open hands, the measured 3/4 / profile hands of the base sheets are loose fists).
//   Mirror: the library hand whose anatomical side differs from S has every x negated (point order reversed), never rotated 180 deg.
//   Placement: the wrist origin on the wrist joint; the hand turned about it so the hand's wrist bend to the forearm is the measured one (no prop), or, with `shaft` (the held prop's axis, figure space),
//   so the grip axis lies along the prop's screen axis (the nearer of the two turns to the forearm turn). The grip point then lies where the prop's axis must pass: R.hands[S].contact (px).
//   Detail: "close" (every finger line) when the hand is longer than 120 px on screen, else "full" = the SAME outline with inner lines dropped to the thumb line and at most one finger line.
//   Layers: `behind` parts are drawn first, then the held prop (at.held = [{ svg, sides: ["R"] }]), then the `front` parts; the cuff is drawn over the wrist end (the outline's cuff edge runs 0.16 hand lengths under it).
const HLIB = {};
const handLib = () => (HLIB.lib ??= JSON.parse(readFileSync(new URL("../crime/cast/sheets/hands.json", import.meta.url), "utf8")).hands);
export const HAND_HH = 0.492, HAND_CLOSE_PX = 120, HAND_STUB = 0.16;
const GRIPPING = new Set(["railGrip", "shaftGrip", "pinchPalm", "pinchGive", "pinchTake", "boxSupport", "boxSupportFar"]);
const LOGPOSE = { relaxed: "open", openPalm: "palm", flatRest: "palm", railGrip: "hold", shaftGrip: "hold", boxSupport: "hold", boxSupportFar: "hold", pinchPalm: "pinch", pinchGive: "pinch", pinchTake: "pinch" };
function handShape(name, S, detail) {
  const key = `${name}|${S}|${detail}`; if (HLIB[key]) return HLIB[key];
  const H = handLib()[name]; if (!H) throw new Error("sheetrig: no hand " + name);
  const mir = H.side !== S, mx = (q) => (mir ? [-q[0], q[1]] : [q[0], q[1]]), D = H.close;
  let lines = D.lines;
  if (detail === "full") { const th = lines.filter((l) => l.kind === "thumb"), rest = lines.filter((l) => l.kind !== "thumb").sort((a, b) => b.length - a.length); lines = [...th, ...rest.slice(0, 1)]; }   // full = close with inner lines dropped only
  const fa = mx(H.forearm);
  const parts = Object.values(D.parts).map((p) => {
    let pts = p.pts.map(mx), corners = p.corners.slice(), edge = p.edge.slice();
    if (mir) { pts.reverse(); corners.reverse(); edge.reverse(); }
    pts = pts.map((q, i) => (edge[i] === "cuff" ? [q[0] - fa[0] * HAND_STUB, q[1] - fa[1] * HAND_STUB] : q));
    return { layer: p.layer, z: p.z, pts, corners };
  });
  const pn = Object.keys(D.parts);
  const g = H.grip?.pt ? { pt: mx(H.grip.pt), axis: mx(H.grip.axis), corner: H.grip.corner ? mx(H.grip.corner) : null } : null;
  return (HLIB[key] = { name, S, parts, lines: lines.map((l) => ({ layer: D.parts[l.part].layer, pts: l.pts.map(mx) })), fa, grip: g, gripping: GRIPPING.has(name), pn });
}
const wrapA = (a) => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
// turn (rad, y up) of the hand about the wrist: forearm = elbow -> wrist (y up); axis = the prop's axis (y up) or null
function handTurn(sh, fore, axis, rotDeg = 0) {
  let th = Math.atan2(fore[1], fore[0]) - Math.atan2(sh.fa[1], sh.fa[0]);
  if (axis && sh.grip) {
    const t1 = Math.atan2(axis[1], axis[0]) - Math.atan2(sh.grip.axis[1], sh.grip.axis[0]);
    th = Math.abs(wrapA(t1 - th)) <= Math.abs(wrapA(t1 + Math.PI - th)) ? t1 : t1 + Math.PI;
  }
  return th - rotDeg * Math.PI / 180;
}
// handAnchor(name, S, k, fore, axis): the grip point's offset from the wrist (y up, units of k) and the turn -> { off, th }: lets a pose put the wrist where the grip must land (sheetrig-lean-poses-lib).
export function handAnchor(name, S, k, fore, axis = null) {
  const sh = handShape(name, S, "full"), th = handTurn(sh, fore, axis), c = Math.cos(th), s = Math.sin(th), g = sh.grip?.pt ?? [0, 1], u = HAND_HH * k;
  return { off: [(g[0] * c - g[1] * s) * u, (g[0] * s + g[1] * c) * u], th };
}
// the posed hand: wrist w, elbow e (px, y down); returns the parts / lines (px) and the contact
function placeHand(name, S, at, w, e, h, pj) {
  const k = at.k, s = HAND_HH * k, detail = s > HAND_CLOSE_PX ? "close" : "full", sh = handShape(name, S, detail);
  let axis = null;
  if (h.shaft) { const a = pj([0, 0, 0]), b = pj(h.shaft), d = unit2([b[0] - a[0], b[1] - a[1]]); axis = [d[0], -d[1]]; }
  else if (h.axis2) axis = [h.axis2[0], -h.axis2[1]];
  const th = handTurn(sh, [w[0] - e[0], -(w[1] - e[1])], axis, h.rot ?? 0), c = Math.cos(th), sn = Math.sin(th);
  const map = (q) => [w[0] + (q[0] * c - q[1] * sn) * s, w[1] - (q[0] * sn + q[1] * c) * s];
  const out = { name, detail, th, w, s, parts: sh.parts.map((p) => ({ layer: p.layer, z: p.z, nodes: p.pts.map((q, i) => { const m = map(q); return { x: m[0], y: m[1], corner: !!p.corners[i] }; }) })), lines: sh.lines.map((l) => ({ layer: l.layer, nodes: l.pts.map((q) => { const m = map(q); return { x: m[0], y: m[1], corner: false }; }) })) };
  if (sh.grip) { out.contact = map(sh.grip.pt); const a = Math.atan2(sh.grip.axis[1], sh.grip.axis[0]) + th; out.axis = [Math.cos(a), -Math.sin(a)]; if (sh.grip.corner) out.corner = map(sh.grip.corner); }
  let tip = w, td = 0; for (const p of sh.parts) for (const q of p.pts) { const m = map(q), d = Math.hypot(m[0] - w[0], m[1] - w[1]); if (d > td) { td = d; tip = m; } }
  out.tip = tip; out.gripping = sh.gripping; out.fa = sh.fa;
  return out;
}
// poseSheet(sheet, pose, at, view): view = a node name ("front", "threeQuarter", "profile", "back", "profile-m", "threeQuarter-m") or omitted: the node for the figure's yaw Y = at.yaw + pose.yaw
// (deg, 0 = facing the camera, 90 = facing screen right, negative / > 180 = turned the other way), with at.prevView (node or name drawn the frame before) as the hysteresis. The skeleton is projected at the NODE's yaw.
export function poseSheet(sheet, pose, at, view) {
  const P = propOf(sheet.prop), k = at.k, nodes = nodesOf(sheet), Y0 = at.J ? 0 : (at.yaw ?? 0) + (pose.yaw ?? 0), J = at.J ?? solve(pose, sheet.prop).J;
  const N = typeof view === "string" ? nodes.find((n) => n.name === view) : viewAt(sheet, Y0, at.prevView), Y = N.yaw;
  const pj = (q) => project(q, at, Y, J.pelvis), ctx = { at, J, Y, pj, k, pose };
  const bd = bind(sheet, N), kit = kitOf(bd, ctx); const parts = outlineSheet(kit, N, bd, ctx), ex = extrasSheet(kit, N, bd, ctx, parts);
  for (const [nm, sh] of Object.entries(ex.shade)) if (parts[nm]) parts[nm].shade.push(...sh);
  const lines = ex.lines.slice();
  const hands = {};
  for (const S of ["L", "R"]) {   // the measured hand library replaces the node's own hand shape (front node: relaxed by default)
    const h = pose.hands?.[S] ?? {}, name = h.hand ?? (N.name === "back" ? null : "relaxed"), base = parts["hand" + S]; if (!name || name === "sheet" || !base) continue;   // hand: "sheet" = the node's own measured hand (the overlay proofs)
    const H = placeHand(name, S, at, kit.Ppx["wrist" + S], kit.Ppx["elbow" + S], h, pj); hands[S] = H;
    const z0 = base.z, by = { behind: "handB" + S, front: "hand" + S };
    delete parts["hand" + S]; for (let i = lines.length - 1; i >= 0; i--) if (lines[i].part === "hand" + S) lines.splice(i, 1);
    for (const p of H.parts) { const nm = by[p.layer]; parts[nm] = { z: p.layer === "behind" ? z0 - 0.4 : z0, fill: base.fill, nodes: p.nodes, shade: [] }; }
    for (const l of H.lines) lines.push({ part: by[l.layer], closed: false, nodes: l.nodes });
    if (parts["cuff" + S]) {   // the cuff overlaps the wrist end: over the hand, turned half way from the forearm's turn to the hand's (a bent wrist: the cuff sits across both)
      const cf = parts["cuff" + S], w = kit.Ppx["wrist" + S], e = kit.Ppx["elbow" + S], d = -(h.rot ?? 0) * Math.PI / 180, c = Math.cos(d), sn = Math.sin(d);   // the cuff sits on the forearm: only the extra turn of the hand (pose.hands[S].rot) is taken back out
      const rot = (nd) => nd.map((q) => ({ ...q, x: w[0] + (q.x - w[0]) * c - (q.y - w[1]) * sn, y: w[1] + (q.x - w[0]) * sn + (q.y - w[1]) * c }));
      cf.nodes = rot(cf.nodes); if (cf.lobes) cf.lobes = cf.lobes.map(rot); cf.z = z0 + 0.3;
      for (const l of lines) if (l.part === "cuff" + S) l.nodes = rot(l.nodes);
    }
    H.z = z0;
  }
  const headT = (pts) => pts.map((q) => kit.tf.head(kit.rest(q)));   // points in the node's head frame (hh, y up) -> screen px, turned with the head bone (identity layers: hair, face, accessories)
  const lbsT = (pts, nm = "shirt") => { const [bones, zones] = CHAINS(bd.R, nm), b = { kind: "lbs", bones, w: pts.map((q) => weightsAt(q[1], zones, bones.length)) }; return kit.move(pts, b, nm); };   // points at rest (hh) -> screen px with the torso (spine / pelvis blend)
  return { parts, lines, hands, J, P, node: N.name, line: N.line, pj, headT, lbsT, N, kit, sc: (q) => { const r = pj(q); return [r[0], r[1]]; } };
}
const unit2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

export function drawSheetFigure(sheet, pose, at, view) {
  const R = poseSheet(sheet, pose, at, view), { parts, lines, J, P, pj } = R, k = at.k, owner = at.owner ?? sheet.name ?? "fig", sil = !!at.silhouette;
  const V = R.line, lw = Math.max(1.2, V.outer * k), liw = lw * 0.75, ink = V.col, sig = Math.max(0.6, 0.029 * k), fid = `sb-${owner}`;
  const order = Object.entries(parts).sort((a, b) => a[1].z - b[1].z);
  let svg = sil ? "" : `<defs><filter id="${fid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${f1(sig * 10) / 10}"/></filter></defs>`;
  const segs = [];   // [z, svg]: the parts, and the identity layers (at.layers(R) -> [{ z, svg }]: hair, face, accessories) merged by z
  for (const [nm, p] of order) {
    const ds = (p.lobes ?? [p.nodes]).map((nd) => pathOfNodes(nd, true)), xs = p.nodes.map((q) => q.x), ys = p.nodes.map((q) => q.y);
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 3 * lw) continue;   // a collapsed (hidden) part: nothing to draw, not a dot
    let sv = "";
    if (sil) { segs.push([p.z, ds.map((x) => `<path d="${x}" fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="round"/>`).join("")]); continue; }   // 2 px stroke: the hairline gaps between parts (a sleeve beside the jacket) are covered by the outline stroke of the real drawing
    if (p.hide && !p.lobes && p.hide.some(Boolean) && p.hide.length === p.nodes.length) {   // an outline with an unstroked stretch (the head's cut across the neck): the fill, then the stroked runs as open paths
      const n = p.nodes.length, st = p.hide.findIndex((h, i) => h && !p.hide[(i + 1) % n]), runs = []; let cur = null;   // st: last hidden edge before a visible run
      for (let m = 1; m <= n; m++) { const i = (st + m) % n; if (p.hide[i]) { cur = null; continue; } if (!cur) { cur = [p.nodes[i]]; runs.push(cur); } cur.push(p.nodes[(i + 1) % n]); }
      sv += `<path d="${ds[0]}" fill="${p.fill}"/>` + runs.map((r) => `<path d="${pathOfNodes(r, false)}" fill="none" stroke="${ink}" stroke-width="${f1(lw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`).join("");
    } else if (p.lobes && /^trouser/.test(nm)) {   // a trouser leg in two lobes (a thigh coming at the camera): ONE outline round the union, no cap arc across the leg (a wide trouser's cap reads as a loop): both lobes stroked twice as wide, then both filled over the inner halves
      sv += ds.map((x) => `<path d="${x}" fill="${p.fill}" stroke="${ink}" stroke-width="${f1(lw * 20) / 10}" stroke-linejoin="round"/>`).join("") + ds.map((x) => `<path d="${x}" fill="${p.fill}"/>`).join("");
    } else sv += ds.map((x) => `<path d="${x}" fill="${p.fill}" stroke="${ink}" stroke-width="${f1(lw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`).join("");
    if (p.shade.length) { const cid = `cp-${owner}-${nm}`; sv += `<clipPath id="${cid}">${ds.map((x) => `<path d="${x}"/>`).join("")}</clipPath><g clip-path="url(#${cid})" filter="url(#${fid})">` + p.shade.map((s) => `<path d="${pathOfNodes(s.nodes, true)}" fill="${s.col}"/>`).join("") + `</g>`; }
    for (const l of lines) if (l.part === nm) sv += `<path d="${pathOfNodes(l.nodes, l.closed)}" fill="none" stroke="${ink}" stroke-width="${f1(liw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`;
    segs.push([p.z, sv]);
  }
  for (const hp of at.held ?? []) { const zs = (hp.sides ?? ["L", "R"]).map((S) => R.hands[S]?.z).filter((z) => z != null); if (zs.length && !sil) segs.push([Math.min(...zs) - 0.2, hp.svg]); }   // the held prop between the hand's behind and front layers
  if (at.layers) for (const l of at.layers(R, { lw, liw, ink, sil, k, owner })) segs.push([l.z, l.svg]);   // sil: the layer returns fills in black only
  segs.sort((a, b) => a[0] - b[0]); for (const [, sv] of segs) svg += sv;
  // ---- logs (armcheck / legcheck / handcheck / contactcheck see the figure through the same helpers body.mjs uses)
  if (at.nolog) return `<g class="sheetrig-${owner}">${svg}</g>`;   // a second pass that only repaints parts (hands over a prop) logs nothing
  const Jp = {}; for (const key of Object.keys(J)) Jp[key] = pj(J[key]);
  const xy = (q) => [q[0], q[1]], che = xy(Jp.chest);
  for (const S of ["L", "R"]) {
    const ft = pose.feet?.[S] ?? {}, planted = ft.planted !== false, supported = Object.values(pose.contacts ?? {}).some((c) => c && c.planted !== false);
    logLeg({ owner: `${owner}.${S}`, fig: String(owner), hip: xy(Jp["hip" + S]), knee: xy(Jp["knee" + S]), ankle: xy(Jp["ankle" + S]), heel: xy(Jp["heel" + S]), toe: xy(Jp["toe" + S]), k: 1, headH: k, fwd: [0, 0], fore: 1, planted, ...(supported ? {} : { pelvis: xy(Jp.pelvis) }) });
    if (at.floor) logFoot({ owner: `${owner}.${S}`, at: [Jp["ball" + S][0], Jp["ball" + S][1]], planted, on: ft.on ?? at.floor.id });
    const sh = xy(Jp["shoulder" + S]), el = xy(Jp["elbow" + S]), wr = xy(Jp["wrist" + S]), h = pose.hands?.[S] ?? {}, l1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), l2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]), dir = [(wr[0] - el[0]) / (l2 || 1), (wr[1] - el[1]) / (l2 || 1)];
    const H = R.hands[S], tip = H ? (H.gripping ? H.contact : H.tip) : [wr[0] + dir[0] * P.hand * k, wr[1] + dir[1] * P.hand * k], fore = Math.min(1, (l1 + l2) / ((P.ua + P.fa) * k));
    logArm({ owner: `${owner}.${S}`, shoulder: sh, elbow: el, wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: P.hand * k, sleeveW: P.armW * k, cuff: wr, glove: wr, midX: che[0], side: false, fore: Math.round(fore * 1e3) / 1e3, holding: h.pose === "hold" || !!H?.gripping || h.holds != null, under: false });
    logHand({ owner: `${owner}.${S}`, wrist: wr, tip, grip: H?.contact ?? [wr[0] + dir[0] * P.hand * k * 0.5, wr[1] + dir[1] * P.hand * k * 0.5], pose: H ? LOGPOSE[H.name] : (h.pose === "relax" ? "open" : h.pose) ?? "open", k: 1, headH: k, arm: true });
  }
  return `<g class="sheetrig-${owner}">${svg}</g>`;
}

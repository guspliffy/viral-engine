// Sheet rig (SHEET-RIG-PLAN step 1, 9 Dec 2026): a figure whose SHAPES are measured from Jonny's model sheet (tools/svg2d/sheetmeasure.py ->
// lib/<series>/cast/sheets/<name>.json) and whose MOVES come from the kit skeleton. FRONT view only (yaw 0) in this step.
//   import { loadSheet, restPose, drawSheetFigure } from "./sheetrig.mjs";
//   const sheet = loadSheet("tools/svg2d/lib/crime/cast/sheets/lean.json");       // sheet.prop = the kit proportion set fitted to the sheet
//   const pose = restPose(sheet)  |  stand(t, o, sheet.prop) | walk(t, o, sheet.prop) | reach(t, o, sheet.prop)          // any kit pose for that prop
//   drawSheetFigure(sheet, pose, { x, y, k, owner, rot, floor, silhouette })      // x, y = the floor point under the crotch; k = px per head height -> svg string
//   at.silhouette: true = fills only in one colour, no strokes (for the overlay error measure).  at.owner names the logs (armcheck / legcheck / handcheck).
// How: every contour point is bound ONCE, at the sheet's rest pose, to the bones of its part (a chain of kit bones; weights blend smoothly over a zone around each
//   joint, measured in rest height). Per frame the kit solves the pose; each bone gives a 2D transform (rotation about its start joint, scaled along the bone by its
//   foreshortening); a point moves with the weighted sum of its bones' transforms (linear blend skinning). Fills, then ONE outline stroke (the sheet's measured width x k,
//   the sheet's line colour, round joins, no wobble); inner lines (lapel, flaps, creases) are bound like their part. Deterministic: no random, no clock.
// Bones: pelvis, spine (waist-chest), neck, head, uarmS, farmS, thighS, shinS, footS (S = L | R). Hands and cuffs follow the forearm; shoes follow shin + foot (foot turn damped to 0.4).
// Parts keep the sheet's draw order (z). Limits (step 1): front view only; the torso does not twist; the hand does not turn on the wrist except by pose.hands[S].ang.
import { readFileSync } from "node:fs";
import { solve, propOf, project, D2R } from "./skeleton.mjs";
import { logArm, logLeg, logHand } from "../limbs.mjs";
import { logFoot } from "../contacts.mjs";

export const loadSheet = (path) => JSON.parse(readFileSync(path, "utf8"));
const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const f1 = (v) => Math.round(v * 10) / 10;

// the pose that stands the kit skeleton on the sheet's neutral: wrists, ankles from the sheet's own measure
export function restPose(sheet, view = "front") {
  const P = propOf(sheet.prop), R = sheet.views[view].rest, xa = (R.ankleX.L - R.ankleX.R) / 2, fz = 0.47 * P.foot;
  const ry = P.ankle + Math.sqrt((0.985 * (P.hip - P.ankle)) ** 2 - Math.max(0, P.hw - xa) ** 2);
  return { root: [0, ry, 0], roll: 0, side: 0, pitch: 0, bend: 0, feet: { L: { ball: [R.ankleX.L, 0, fz], pitch: 0, planted: true }, R: { ball: [R.ankleX.R, 0, fz], pitch: 0, planted: true } },
    hands: { L: { at: R.hands.L.at, pose: "relax" }, R: { at: R.hands.R.at, pose: "relax" } } };
}

const BONES = (J) => {
  const b = { pelvis: [J.pelvis, J.waist], spine: [J.waist, J.chest], neck: [J.chest, J.neck], head: [J.neck, J.head] };
  for (const S of ["L", "R"]) { b["uarm" + S] = [J["shoulder" + S], J["elbow" + S]]; b["farm" + S] = [J["elbow" + S], J["wrist" + S]]; b["thigh" + S] = [J["hip" + S], J["knee" + S]]; b["shin" + S] = [J["knee" + S], J["ankle" + S]]; b["foot" + S] = [J["ankle" + S], J["ball" + S]]; }
  return b;
};
// the chain of bones of each part and the blend zones (heights in the rest pose, hh): [bones, [[y centre, half width], ...]]
const CHAINS = (J, nm) => {
  const S = nm.slice(-1), base = nm.replace(/[LR]$/, ""), y = (q) => q[1];
  switch (base) {
    case "head": return [["head"], []];
    case "neck": return [["neck", "head"], [[y(J.neck), 0.14]]];
    case "shirt": case "jacket": return [["pelvis", "spine"], [[y(J.waist), 0.45]]];
    case "sleeve": return [["spine", "uarm" + S, "farm" + S], [[y(J["shoulder" + S]) - 0.12, 0.3], [y(J["elbow" + S]), 0.3]]];
    case "cuff": case "hand": return [["farm" + S], []];
    case "trouser": return [["pelvis", "thigh" + S, "shin" + S], [[y(J["hip" + S]) - 0.05, 0.3], [y(J["knee" + S]), 0.3]]];
    case "shoe": return [["shin" + S, "foot" + S], [[y(J["ankle" + S]) + 0.02, 0.12]]];
    default: throw new Error("sheetrig: no chain for part " + nm);
  }
};
const weightsAt = (yv, zones, n) => {   // bone weights of a point at rest height yv: g_j = 0 above joint j zone, 1 below it; weights = g[i] - g[i+1] (g[0] = 1, g[n] = 0)
  const g = [1]; for (const [yj, w] of zones) g.push(sm((yj + w - yv) / (2 * w))); g.push(0);
  return Array.from({ length: n }, (_, i) => g[i] - g[i + 1]);
};

const CACHE = new WeakMap();
function bind(sheet, view) {
  const key = sheet.views[view]; if (CACHE.has(key)) return CACHE.get(key);
  const pose0 = restPose(sheet, view), { J } = solve(pose0, sheet.prop), B = BONES(J), V = sheet.views[view], out = { J0: J, parts: {}, lines: [] };
  const mk = (nm, pts) => { const [bones, zones] = CHAINS(J, nm); return { bones, w: pts.map((p) => weightsAt(p[1], zones, bones.length)) }; };
  for (const [nm, p] of Object.entries(V.parts)) out.parts[nm] = { ...mk(nm, p.pts), shade: p.shade.map((s) => mk(nm, s.pts)) };
  V.lines.forEach((l) => out.lines.push(mk(l.part, l.pts)));
  out.B0 = B; CACHE.set(key, out); return out;
}

// bone transform in screen space: rest (a0 -> b0) to posed (a1 -> b1): rotate about the start, scale along the bone by its foreshortening
function boneT(a0, b0, a1, b1, damp = 1, scale = true) {
  const d0 = [b0[0] - a0[0], b0[1] - a0[1]], d1 = [b1[0] - a1[0], b1[1] - a1[1]], l0 = Math.hypot(...d0), l1 = Math.hypot(...d1);
  if (l0 < 1e-6 || l1 < 1e-6) return (p) => [a1[0] + p[0] - a0[0], a1[1] + p[1] - a0[1]];
  const th = (Math.atan2(d1[1], d1[0]) - Math.atan2(d0[1], d0[0])) * damp, c = Math.cos(th), s = Math.sin(th), u = [d0[0] / l0, d0[1] / l0], v = [-u[1], u[0]], sc = scale ? Math.min(1.15, Math.max(0.35, l1 / l0)) : 1;
  return (p) => { const dx = p[0] - a0[0], dy = p[1] - a0[1], along = (dx * u[0] + dy * u[1]) * sc, side = dx * v[0] + dy * v[1], qx = along * u[0] + side * v[0], qy = along * u[1] + side * v[1]; return [a1[0] + qx * c - qy * s, a1[1] + qx * s + qy * c]; };
}

// closed / open Catmull-Rom through the points (corners flagged: zero tangent) as an svg path
function pathOf(p, corners, closed) {
  const n = p.length, g = (i) => (closed ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]), cn = (i) => (closed ? corners?.[(i + n) % n] : false);
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), t1 = cn(i) ? [0, 0] : [(p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6], t2 = cn(i + 1) ? [0, 0] : [(p3[0] - p1[0]) / 6, (p3[1] - p1[1]) / 6];
    d += `C${f1(p1[0] + t1[0])},${f1(p1[1] + t1[1])} ${f1(p2[0] - t2[0])},${f1(p2[1] - t2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}

// the posed outlines (screen px) of every part: { name: { pts, corners, fill, z, shade: [...] } }, lines: [{ part, pts }]; also the joints
export function poseSheet(sheet, pose, at, view = "front") {
  const V = sheet.views[view], bd = bind(sheet, view), { J, T, short } = solve(pose, sheet.prop), P = T.P, k = at.k, scr = (q) => project([q[0], q[1], 0], at, 0, J.pelvis);
  const sc = (q) => { const r = project(q, at, 0, J.pelvis); return [r[0], r[1]]; };
  const B1 = BONES(J), tf = {};
  for (const nm of Object.keys(B1)) { const [a0, b0] = bd.B0[nm], [a1, b1] = B1[nm], foot = nm.startsWith("foot"); tf[nm] = boneT(sc(a0), sc(b0), sc(a1), sc(b1), foot ? 0.4 : 1, !foot); }
  for (const S of ["L", "R"]) {   // a hand turns on the wrist only when the pose names its screen angle (deg, 0 = down the forearm's rest)
    const h = pose.hands?.[S]; if (h?.ang != null) { const w = sc(J["wrist" + S]), el = sc(J["elbow" + S]), a = (h.ang * D2R) - Math.atan2(w[0] - el[0], -(w[1] - el[1])), c = Math.cos(a), s = Math.sin(a), f = tf["farm" + S]; tf["handrot" + S] = (p) => { const q = f(p); return [w[0] + (q[0] - w[0]) * c - (q[1] - w[1]) * s, w[1] + (q[0] - w[0]) * s + (q[1] - w[1]) * c]; }; }
  }
  const move = (pts, b, nm) => pts.map((p, i) => { const r0 = project([p[0], p[1], 0], at, 0, bd.J0.pelvis); let x = 0, y = 0; b.bones.forEach((bn, j) => { const w = b.w[i][j]; if (w < 1e-6) return; const t = (nm.startsWith("hand") && tf["handrot" + nm.slice(-1)] && bn.startsWith("farm")) ? tf["handrot" + nm.slice(-1)] : tf[bn], q = t([r0[0], r0[1]]); x += w * q[0]; y += w * q[1]; }); return [x, y]; });
  const parts = {};
  for (const [nm, p] of Object.entries(V.parts)) {
    const b = bd.parts[nm]; parts[nm] = { z: p.z, fill: p.fill, corners: p.corners, pts: move(p.pts, b, nm), shade: p.shade.map((s, i) => ({ col: s.col, corners: s.corners, pts: move(s.pts, b.shade[i], nm) })) };
  }
  const lines = V.lines.map((l, i) => ({ part: l.part, pts: move(l.pts, bd.lines[i], l.part) }));
  return { parts, lines, J, P, short, sc };
}

export function drawSheetFigure(sheet, pose, at, view = "front") {
  const V = sheet.views[view], { parts, lines, J, P, sc } = poseSheet(sheet, pose, at, view), k = at.k, owner = at.owner ?? sheet.name ?? "fig", sil = !!at.silhouette;
  const lw = Math.max(1.2, V.line.outer * k), liw = lw * 0.75, ink = V.line.col;
  const order = Object.entries(parts).sort((a, b) => a[1].z - b[1].z);
  let svg = "";
  for (const [nm, p] of order) {
    if (sil) { svg += `<path d="${pathOf(p.pts, p.corners, true)}" fill="#000"/>`; continue; }
    svg += `<path d="${pathOf(p.pts, p.corners, true)}" fill="${p.fill}" stroke="${ink}" stroke-width="${f1(lw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const s of p.shade) svg += `<path d="${pathOf(s.pts, s.corners, true)}" fill="${s.col}"/>`;
    for (const l of lines) if (l.part === nm) svg += `<path d="${pathOf(l.pts, null, false)}" fill="none" stroke="${ink}" stroke-width="${f1(liw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  // ---- logs (armcheck / legcheck / handcheck / contactcheck see the figure through the same helpers body.mjs uses)
  const Jp = {}; for (const key of Object.keys(J)) Jp[key] = project(J[key], at, 0, J.pelvis);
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

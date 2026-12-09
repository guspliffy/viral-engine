// Crime actors on the SHEET RIG (SHEET-RIG-PLAN step 3): the two measured bases plus the two identities, drawn by lib/kit/sheetrig.mjs.
//   import { TALKER, TELLER, LEAN, COMPACT, drawActor } from "./actors.mjs";
//   TALKER = { name, sheet, identity, prop }   sheet = the lean base (measured shapes), identity = sheets/talker.json (hair, face, expressions) or null (the bald base)
//   TELLER = the compact base (hip 3.19 / knee 1.74 refit from the lean's leg ratio, the sheet's pleated trousers hide the crotch gap; compact.json is untouched) + sheets/teller.json
//   drawActor(actor, pose, at, { expr, blink, gaze, speak }, view?) -> svg. `pose` = any kit pose for actor.prop (restPose(actor.sheet), walk(t, o, actor.prop), poseOf(...)),
//   `at` = { x, y, k, yaw, owner, floor } like drawSheetFigure (x, y = the floor point under the crotch; k = px per head height; yaw 0 = facing the camera, 90 = facing screen right).
//   expr    "neutral" | "amused" | "concerned" | "speaking" | { amused: 0.6, concerned: 0.2 } (weights on the measured close-ups; deltas of every feature)   default neutral
//   speak   0..1 mouth: 0 = rest (the expression's own mouth), ~0.5 = small open, 1 = the round vowel of the "speaking" close-up (its open mouth, its brows)
//   blink   0..1 upper lids: 1 = closed (the eye shapes, irises and catch lights squash onto the lower lid; the lid line goes with them)   default 0
//   gaze    [x, y] a SCREEN point (px) the eyes look at: both irises move in their eyes (clipped inside), the head does not turn   default = the sheet's neutral look
// The identity is drawn per view NODE in the node's head frame (hh, the base head's own coordinates) and turns as one unit with the head bone (R.headT): hair mass (z 11) with its swept front
// lock (z 12), strands, shade; the face (z 10.5): jaw / cheek shade, cheek line (the Teller's dimple), nose, mouth, brows, eyes (white, iris clipped inside the eye, catch light, upper lid); the Talker's
// tie (z 5.5, between the shirt and the jacket that covers its lower end); the Teller's brass ear stud (anatomical RIGHT ear only: visible in the front view and the facing-right 3/4 / profile,
// hidden in the mirrored nodes where that ear is the far one). Mirrored nodes draw the mirrored identity (x flipped). The base's collar leaves (shirt part) are the collar of both.
// Defaults: skin = identity colours.skin on head, ears, neck, hands; stroke = the base's line colour at its measured width; eye white #F7EFE4.
import { loadSheet, refitSheet, drawSheetFigure, pathOfNodes, toNodes, nodesOf } from "../../kit/sheetrig.mjs";
import { readFileSync } from "node:fs";
import { propOf } from "../../kit/skeleton.mjs";

const SH = (n) => new URL(`./sheets/${n}.json`, import.meta.url);
const readJ = (n) => JSON.parse(readFileSync(SH(n), "utf8"));
const loadBase = (n) => loadSheet(SH(n).pathname);
const COMPACT_FIT = { hip: 3.19, knee: 1.74 };   // lean's hip / height 3.233 / 7.486 and knee 1.765 / 7.486 scaled by the compact's 7.399 (SHEET-RIG-PLAN, open item)
const SKIN_PARTS = /^(head|ear[LR]|neck|hand[LR])$/;
function skinned(base, skin) {   // a copy of the base sheet with the identity's skin on the skin parts (the base keeps the sheet's colour)
  const sh = structuredClone({ ...base, _nodes: undefined }); delete sh._nodes;
  for (const V of Object.values(sh.views)) for (const [n, p] of Object.entries(V.parts)) if (SKIN_PARTS.test(n)) p.fill = skin;
  return sh;
}
export const LEAN = { name: "lean", sheet: loadBase("lean"), identity: null }; LEAN.prop = LEAN.sheet.prop;
export const COMPACT = { name: "compact", sheet: refitSheet(loadBase("compact"), COMPACT_FIT), identity: null }; COMPACT.prop = COMPACT.sheet.prop;
const mk = (name, base, id) => { const identity = readJ(id); const a = { name, sheet: skinned(base.sheet, identity.colours.skin), identity }; a.prop = a.sheet.prop; return a; };
export const TALKER = mk("talker", LEAN, "talker");
export const TELLER = mk("teller", COMPACT, "teller");

// ---- tie: per view the axis (hh, in the node's frame: knot, mid, tip) and the half widths there; the tie lies over the shirt and under the jacket
const TIE = {   // [knot, mid, tip] x,y ; half widths [knot, blade, tip]
  front: { ax: [[0.0, 5.9], [0.0, 5.45], [0.01, 4.9]], hw: [0.055, 0.1, 0.045] },
  threeQuarter: { ax: [[0.2, 6.06], [0.3, 5.5], [0.4, 4.95]], hw: [0.05, 0.085, 0.04] },
  profile: { ax: [[0.2, 6.05], [0.37, 5.5], [0.5, 5.0]], hw: [0.035, 0.05, 0.025] },
};
const lerp = (a, b, t) => a + (b - a) * t;
const pth = (pts, closed = true, corners = null) => pathOfNodes(toNodes(pts, corners), closed);
const f1 = (v) => Math.round(v * 10) / 10;
const darken = (h, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
const mirX = (pts) => pts.map((q) => [-q[0], ...q.slice(1)]);
const bbox = (pts) => { const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const cen = (pts) => [pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length];

// the node's feature set after the expression: neutral features of THIS node + the 3/4 close-up's deltas (x deltas scaled by how much narrower the feature is in this node than in the 3/4)
const FEAT_LINES = ["browN", "browF", "eyeN", "eyeF", "lidN", "lidF", "nose", "mouth", "cheekLine"], FEAT_DOTS = ["irisN", "irisF", "catchN", "catchF"];
function featuresFor(id, vname, expr, speak, head) {
  let F0 = id.views[vname].parts.features; if (!F0 || F0.none) return null;
  if (!F0.irisF && F0.irisN && F0.eyeF) {   // the Teller's measure has the near iris only: the far one sits in its eye like the near one in its own (same radius, same catch light)
    const cn = cen(F0.eyeN), cf = cen(F0.eyeF), sx = (bbox(F0.eyeF).x1 - bbox(F0.eyeF).x0) / (bbox(F0.eyeN).x1 - bbox(F0.eyeN).x0 || 1);
    F0 = { ...F0, irisF: [cf[0] + (F0.irisN[0] - cn[0]) * sx, cf[1] + F0.irisN[1] - cn[1], F0.irisN[2]], catchF: [cf[0] + (F0.catchN[0] - cn[0]) * sx, cf[1] + F0.catchN[1] - cn[1], F0.catchN[2]] };
  }
  if (vname === "front" && head) {   // the derived front face sits 0.1-0.2 hh off the head's axis (the cylinder's axis was the 3/4 ear): centred on the head part's middle, eyes level
    const cx = (bbox(head).x0 + bbox(head).x1) / 2, dx = cx - (F0.irisN[0] + F0.irisF[0]) / 2, sh = (v) => (Array.isArray(v[0]) ? v.map(sh) : v.length === 3 ? [v[0] + dx, v[1], v[2]] : [v[0] + dx, v[1]]);
    F0 = Object.fromEntries(Object.entries(F0).map(([k, v]) => [k, Array.isArray(v) && v.length && typeof v[0] !== "string" ? sh(v) : v]));
  }
  if (vname === "profile") { F0 = { ...F0 }; for (const key of ["browF", "eyeF", "lidF", "irisF", "catchF"]) delete F0[key]; }   // the far eye is behind the nose in profile
  const Q = id.views.threeQuarter.parts.features, E = id.expressions, w = {};
  if (typeof expr === "string") w[expr] = 1; else Object.assign(w, expr ?? {});
  if (speak > 0) w.speaking = Math.max(w.speaking ?? 0, speak);
  const names = Object.keys(w).filter((n) => E[n] && w[n] > 0 && n !== "neutral");
  const out = {};
  for (const key of FEAT_LINES) {
    const base = F0[key]; if (!base) continue;
    const bw = Math.max(1e-3, bbox(base).x1 - bbox(base).x0), qw = Math.max(1e-3, bbox(Q[key] ?? base).x1 - bbox(Q[key] ?? base).x0), sx = Math.min(1.6, bw / qw);
    out[key] = base.map((p, i) => { let dx = 0, dy = 0; for (const n of names) { const d = E[n][key]?.[i]; if (d) { dx += w[n] * d[0]; dy += w[n] * d[1]; } } return [p[0] + dx * sx, p[1] + dy]; });
  }
  for (const key of FEAT_DOTS) {
    const base = F0[key]; if (!base) continue;
    const qw = Math.max(1e-3, bbox(Q["eyeN"]).x1 - bbox(Q["eyeN"]).x0), sx = Math.min(1.6, (bbox(F0.eyeN).x1 - bbox(F0.eyeN).x0) / qw);
    let dx = 0, dy = 0, dr = 0; for (const n of names) { const d = E[n][key]; if (d) { dx += w[n] * d[0]; dy += w[n] * d[1]; dr += w[n] * (d[2] ?? 0); } }
    out[key] = [base[0] + dx * sx, base[1] + dy, Math.max(0.004, base[2] + dr)];
  }
  // open mouth: the dominant expression's (3/4 frame, absolute) moved onto this node's mouth, its height scaled by the weight; a neutral open mouth of the node (Teller) stays when no expression opens it
  let best = null; for (const n of names) if (E[n].mouthOpen?.present && (!best || w[n] > w[best])) best = n;
  const mo = best ? E[best].mouthOpen.pts : F0.mouthOpen?.length ? F0.mouthOpen : null;
  if (mo) {
    const q = Q.mouth, m = F0.mouth, qb = bbox(q), mb = bbox(m), sx = Math.max(0.05, (mb.x1 - mb.x0) / (qb.x1 - qb.x0)), op = best ? Math.min(1, w[best] * (best === "speaking" ? 1 : 1.2)) : 1;
    const pts = best ? mo.map((p) => [mb.x0 + (p[0] - qb.x0) * sx, p[1] + (cen(m)[1] - cen(q)[1])]) : mo, c = cen(pts);
    out.mouthOpen = op > 0.12 ? pts.map((p) => [c[0] + (p[0] - c[0]) * (0.55 + 0.45 * op), c[1] + (p[1] - c[1]) * op]) : null;
    if (best === "speaking" && speak > 0) out.mouthOpen = out.mouthOpen?.map((p) => [p[0], c[1] + (p[1] - c[1]) * Math.max(0.3, speak) / Math.max(0.3, op)]);
  }
  out.shade = F0.shade; out.colours = id.colours; out.hidden = F0.hiddenKeys;
  return out;
}

// ---- the layers of one node
function identityLayers(actor, R, o, ex) {
  const id = actor.identity; if (!id) return [];
  const node = R.N.name, mir = /-m$/.test(node), vname = node.replace(/-m$/, ""), V = id.views[vname]; if (!V) return [];
  const P = V.parts, C = id.colours, ink = o.ink, k = o.k, lw = o.liw, T = (pts) => R.headT(mir ? mirX(pts) : pts), out = [];
  const headNodes = R.parts.head.nodes, headD = pathOfNodes(headNodes, true), L = (z, svg) => out.push({ z, svg });
  const pxr = (r) => r * k;
  if (o.sil) {   // silhouette (overlay error): the hair is part of the outline, nothing else
    if (P.hair && !P.hair.hidden) L(11, `<path d="${pth(T(P.hair.pts), true, P.hair.corners)}" fill="#000"/>`);
    if (P.hairFront && !P.hairFront.hidden && P.hairFront.pts) L(12, `<path d="${pth(T(P.hairFront.pts))}" fill="#000"/>`);
    return out;
  }
  // hair
  const hairD = (pts, cs) => pth(T(pts), true, cs);
  const clip = (cid, d, inner) => `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">${inner}</g>`;
  const N0 = R.N;
  const own = `${o.owner}-${node}`.replace(/[^\w-]/g, "_");
  // face (z 10.5)
  const F = featuresFor(id, vname, ex.expr, ex.speak ?? 0, N0.parts.head.pts);
  if (F) {
    let s = "";
    const stroke = (d, w, extra = "") => `<path d="${d}" fill="none" stroke="${darken(C.hairDark, 0.9)}" stroke-width="${f1(w * 10) / 10}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
    if (F.shade) s += clip(`fs-${own}`, headD, F.shade.map((pp) => `<path d="${pth(T(pp))}" fill="${C.skinShade}" opacity="0.55"/>`).join(""));
    if (F.cheekLine) s += stroke(pth(T(F.cheekLine), false), lw * 0.8, `opacity="0.7"`);
    if (F.nose) s += stroke(pth(T(F.nose), false), lw * 0.95);
    const blink = Math.min(1, Math.max(0, ex.blink ?? 0));
    for (const S of ["N", "F"]) {
      const eye = F["eye" + S]; if (!eye) continue;
      let ep = T(eye), lid = F["lid" + S] ? T(F["lid" + S]) : null, ir = F["iris" + S], ct = F["catch" + S];
      let ic = T([[ir[0], ir[1]]])[0], ir_px = pxr(ir[2]), cc = T([[ct[0], ct[1]]])[0];
      if (ex.gaze) {   // both irises: from the eye centre towards the target, within the eye (clipped by the eye shape anyway)
        const b = bbox(ep), c = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], hx = (b.x1 - b.x0) / 2, hy = (b.y1 - b.y0) / 2, d = [ex.gaze[0] - c[0], ex.gaze[1] - c[1]], dl = Math.hypot(...d) || 1, u = Math.min(1, dl / (0.9 * k));
        const nx = c[0] + (d[0] / dl) * Math.max(0, hx - ir_px * 0.55) * u, ny = c[1] + (d[1] / dl) * Math.max(0, hy - ir_px * 0.6) * 0.5 * u; cc = [cc[0] + nx - ic[0], cc[1] + ny - ic[1]]; ic = [nx, ny];
      }
      if (blink > 0) {   // squash onto the lower lid
        const b = bbox(ep), sq = (p) => [p[0], b.y1 - (b.y1 - p[1]) * (1 - 0.94 * blink)];
        ep = ep.map(sq); lid = lid?.map(sq); ic = sq(ic); cc = sq(cc);
      }
      const eD = pth(ep), cid = `ey-${own}-${S}`;
      s += `<path d="${eD}" fill="#F7EFE4" stroke="${darken(C.hairDark, 0.9)}" stroke-width="${f1(lw * 0.55 * 10) / 10}" stroke-linejoin="round"/>`;
      s += clip(cid, eD, `<circle cx="${f1(ic[0])}" cy="${f1(ic[1])}" r="${f1(ir_px * 10) / 10}" fill="${id.views.threeQuarter.parts.features.iris ?? C.hairDark}"/><circle cx="${f1(cc[0])}" cy="${f1(cc[1])}" r="${f1(Math.max(0.5, pxr(ct[2])) * 10) / 10}" fill="#fff"/>`);
      if (lid) s += stroke(pth(lid, false), lw * 1.7);
    }
    for (const S of ["N", "F"]) if (F["brow" + S]) s += `<path d="${pth(T(F["brow" + S]))}" fill="${C.hairDark}" stroke="${C.hairDark}" stroke-width="${f1(lw * 0.5 * 10) / 10}" stroke-linejoin="round"/>`;
    if (F.mouthOpen) s += `<path d="${pth(T(F.mouthOpen))}" fill="#6A2E2A" stroke="${darken(C.lip, 0.55)}" stroke-width="${f1(lw * 10) / 10}" stroke-linejoin="round"/>`;
    if (F.mouth) s += stroke(pth(T(F.mouth), false), lw * 1.15, F.mouthOpen ? `opacity="0.85"` : "");
    L(10.5, clip(`fc-${own}`, headD, s));
  }
  // hair
  if (P.hair && !P.hair.hidden) {
    let s = `<path d="${hairD(P.hair.pts, P.hair.corners)}" fill="${P.hair.fill}" stroke="${ink}" stroke-width="${f1(o.lw * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const hd = hairD(P.hair.pts, P.hair.corners);
    for (const sh of P.hairShade ?? []) { const pts = sh.pts ?? sh; s += clip(`hs-${own}-${out.length}`, hd, `<path d="${pth(T(pts))}" fill="${sh.col ?? P.hair.dark}" opacity="0.6"/>`); }
    L(11, s);
  }
  if (P.hairFront && !P.hairFront.hidden && P.hairFront.pts) {   // the swept front lock: filled; its outline only where it borders skin (not where it lies on the hair mass)
    const hp = P.hair.pts, hf = P.hairFront.pts, n = hf.length, inP = (q) => { let c = false; for (let i = 0, j = hp.length - 1; i < hp.length; j = i++) { const a = hp[i], b = hp[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    let s = `<path d="${pth(T(hf))}" fill="${P.hairFront.fill ?? P.hair.fill}"/>`, run = [];
    const flush = () => { if (run.length > 1) s += `<path d="${pth(T(run), false)}" fill="none" stroke="${ink}" stroke-width="${f1(o.lw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round"/>`; run = []; };
    for (let i = 0; i <= n; i++) { const a = hf[i % n], b = hf[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!inP(m)) { if (!run.length) run.push(a); run.push(b); } else flush(); }
    flush(); L(12, s);
  }
  if (P.hairLines?.length) L(12.1, P.hairLines.map((ln) => `<path d="${pth(T(ln), false)}" fill="none" stroke="${P.hair.dark}" stroke-width="${f1(lw * 0.9 * 10) / 10}" stroke-linecap="round" opacity="0.85"/>`).join(""));
  // the base ear is the head part's line: it stays above the hair of the 3/4 and profile (the sheet's ears are visible)
  // accessories (measured per view in the identity json: tieKnot / tieBlade / tieShade / tieColour, studs); mirrored nodes draw the mirrored entries (sides swap with the flip)
  const A = P.accessories;
  if (A && A.tieBlade && !A.tieBlade.hidden && A.tieBlade.pts) {   // the tie: bound to the torso, over the shirt, under the jacket that covers its lower end
    const tc = A.tieColour ?? {}, M = (pts) => R.lbsT(mir ? mirX(pts) : pts, "shirt"), sw = f1(o.liw * 10) / 10;
    let s = `<path d="${pth(M(A.tieBlade.pts))}" fill="${tc.fill ?? "#8E5839"}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    if (A.tieShade && !A.tieShade.hidden) s += `<path d="${pth(M(A.tieShade.pts))}" fill="${tc.shade ?? "#6F4025"}" opacity="0.5"/>`;
    s += `<path d="${pth(M(A.tieKnot.pts))}" fill="${tc.fill ?? "#8E5839"}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    L(5.5, s);
  }
  if (A?.studs) for (const st of A.studs) {   // the Teller's brass ear studs (on the head, above the hair)
    if (st.hidden || !(st.r > 0)) continue;
    const sp = T([st.at])[0], r = Math.max(0.026, st.r * 1.4) * k;
    L(12.5, `<circle cx="${f1(sp[0])}" cy="${f1(sp[1])}" r="${f1(r * 10) / 10}" fill="#C9962F" stroke="${ink}" stroke-width="${f1(o.liw * 0.7 * 10) / 10}"/><circle cx="${f1(sp[0] - r * 0.3)}" cy="${f1(sp[1] - r * 0.3)}" r="${f1(r * 0.3 * 10) / 10}" fill="#F6DD8E"/>`);
  }
  return out;
}

// layersOf(actor, ex) = the `at.layers` hook that puts the actor's identity on any drawSheetFigure call (the pose scenes of the lean base use it)
export const layersOf = (actor, ex = {}) => (R, o) => identityLayers(actor, R, o, ex);
export function drawActor(actor, pose, at, ex = {}, view) {
  return drawSheetFigure(actor.sheet, pose, { ...at, layers: layersOf(actor, ex) }, view);
}
export { nodesOf, propOf };

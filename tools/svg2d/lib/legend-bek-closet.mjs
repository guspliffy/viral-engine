// The Black-Eyed Children: THE INSIDE OF THE COAT CLOSET (design S3, 21 Dec 2026): coats, slatted door, moon stripes that fall on people, fingers through the slats.
// ============================== USAGE ==============================
//   import * as BC from "./legend-bek-closet.mjs";      LB.mood("dark") (or any mood) before the call; LB.resetIds() + stock resetIds() once per frame.
//   view = a name of BW.VIEWS ("CLOSET-IN" | "CLOSET-FACE" | "CLOSET-HAND" | "CLOSET-SLIT") or a BW.view() object (lerpView ok).
//   ORDER in a frame:  hall (others, cut "closet" / "closetSlit")  ->  K.back  ->  F.behind  ->  K.slats  ->  F.front  ->  K.coats  ->  BC.dark()  ->  people (drawStock, then BC.stripes(...) of each)  ->  K.coatsFront  ->  breath ...  ->  LB.grade() vignette grain
//   closet(view, t = 0, o = {}) -> { back, slats, coats, coatsFront, at }          (coats is one more key than the brief: the coats must be drawn AFTER the slats, so they cannot live in back)
//     back        ceiling, plank walls, plank floor, braided rug, boots, shelf (two hat boxes, knits, a hat), the rod, o.shadow. The door area is left open: the hall shows through it.
//     slats       the door: 23 near-black boards (pitch PLAN.CLOSET.slatPitch = 9 cm) with ONE lit upper edge and a real 3.4 cm gap under each; stiles, rails, brass latch. The gap at eye height (107.5 cm) is clear.
//                 The night in the gaps (nightPane, last thing in `back`): #3c56c8, #6f9bff where the moon hits, the hall behind it as glimpses.
//                 cut "closetSlit" (30, 35): two boards as straight bands across the frame, 6 grain lines, a 10 px moon edge on the gap; no pane, no coats: the opening is clear (about 800 px at C [717, 84, 109.4], F 3300).
//     coats       4 coats on the south rod, 25-30 cm apart on the picture (wine toggle coat with a fur collar beside the door, ochre fair-isle, green quilt, blue fair-isle), each with a patterned yoke and embroidered sprigs, BEHIND the people.
//     coatsFront  3 near coats (a fair-isle coat mid right, a short quilted jacket at the right edge, a long toggle coat left; none in the slit view); only sleeves and hems enter the frame. Draw AFTER the people.
//     o.press 0..1 (0)   June pushed back into the coats: coatsFront slides in from outside the frame (0) to hang over June's left shoulder and the girl's right (1). Screen-anchored (FRONT), so every view gets the same picture.
//     o.shake 0..1 (0)   rattles the slats: every board jitters up to .55 cm and twists; the gaps stay open (32).
//     o.shadow { x, w, top? }   (30) the small dark shape that stops outside, seen through the gaps: x = centre px, w = shoulder width px, top = head top px (default the clear gap's top + 10 %). Lives in `back` (behind the slats).
//     o.moon 0..1 (.5)   strength of the moon stripes on the set (walls, coats).   o.pitch px (default .6 head heights of June at her spot)   o.seed (3)
//     at = { gap: [x0, y0, x1, y1] px of the clear band between two slats (SLIT: the frame's middle), door(y, h) -> {x, y, s} screen of a door-plane point (x = 700), pitchPx, k (head px of June at her spot), slatH: [23 centres, cm] }
//   stripes(maskFn, view, t = 0, o = {}) -> svg    AFTER the drawn figure: clean blue moon stripes (#5a86ff, screen, 12 deg up to the right) on the silhouette of maskFn: a function () => svg, or the svg string you just drew (cheaper).
//     A stock person, drawBek, the blanket ...: the mask is a plain outline made from it (rig outline()), 5-25 KB, never a second copy of the body. The near-black marks of a face (eyes, lids, mouth, chin line) stay black.
//     o: at {x, y, k} (the drawStock `at`) or box [x0, y0, x1, y1] px (a blanket needs the box), a = .5 on the body, faceA = .3 on the face, bend = .12 (stripes curve over the body),
//        faces = {x, y, rx, ry} | [..] (faceBoxes() entries; the FIRST one gets a stripe through its eyes). Default: an upright person's head at `at`. PASS IT when the head bends, turns away or lies low.
//        pitch = .6 (head heights k), width = .36 (light share of a pitch), tilt = 12, drift = .035 (pitches of slow sway over t), phase (px, own height of a stripe), k, seed.
//   fingers(view, t, o) -> { behind, front, at }   (32, 33) four small finger tips curl over ONE slat's upper edge (all else is outside, behind the slats); then a big pale hand, seen in the gaps, hooks its fingers through the same gap over them and takes them away.
//     o.x, o.y px where (else o.face {x,y,rx,ry} + o.off face half widths right of it), o.gap (index) overrides the row; o.push 0..1 the tips come over the edge (they tremble by themselves), o.feel (pitches) along the slat;
//     o.cover 0..1 the big hand comes from screen right (to .6) and closes (from .5), o.pull 0..1 all fingers back through the gap (to .42), then away to the right behind the slats: at 1 nothing is left; o.shake as closet().
//     Order: F.behind before K.slats, F.front after it. at = { anchor: [y, h] door point, px: {x, y, s}, U (one slat pitch, px; the group is 1.5 U wide), tips: [[x, y] ..], hand: [x, y] | null }.
//   dark(o) -> svg   the closet's base light (a flat cool wash, screen blend, o.a = .08, o.col default mix(M.sky2, E.snowGlow, .35)). After K.coats, before the people. proof: mean luminance of the 4 empty views printed by the proof.
// Finish (PR #523): the whole frame goes through dressSet(svg, LB.M, { map: { closetWood: "wood", slat: "wood", ceil: "wood", floor: "wood", coat1: "weave", coat2: "weave", coat3: "weave", coat4: "weave", coat5: "weave" } }) by the board.
// Colours: only LB.M / LB.E. New hex (reported): skin of Sam's fingers #f3cdb0, the white hand #d3dbe6 / #97a5bd (all three from the brief); night #3c56c8, moon #6f9bff, stripes #5a86ff (fix batch 1); trims = the look table's lamp-column cream, ochre, red and fur, tinted half (function trim). Units: world cm (BW.PLAN), screen px 1080 x 1920. Deterministic (hash, no random, no clock).
import * as BW from "./legend-bek-world.mjs";
import * as LB from "./legend-bek-look.mjs";
import { uid as suid } from "./folklore/stock/draw.mjs";
import { outline } from "./folklore/cast/black-eyed-rig.mjs";
const { M, E, n, hash, mix, lerp, clamp, INK } = LB;
const PL = BW.PLAN, CL = PL.CLOSET, XD = CL.x, XB = CL.x + CL.depth, Y0 = CL.y0, Y1 = CL.y1, HT = CL.h, PITCH = CL.slatPitch, D2R = Math.PI / 180;
const SKIN = "#f3cdb0", WHITE = "#d3dbe6", WHITES = "#97a5bd", NIGHT = "#3c56c8", BLUE = "#6f9bff", MOONB = "#5a86ff", STILE = 5, RISE = 2.2, GAPC = 107.5;        // slat centres 4 + 9 j: a clear gap centred at 107.5 (the CLOSET-SLIT eye height)
const SLAT_H = Array.from({ length: 23 }, (_, j) => 4 + PITCH * j);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const pd = (pts) => "M" + pts.map((p) => n(p[0]) + "," + n(p[1])).join("L") + "Z";
const poly = (pts, fill, extra = "") => (pts.length > 2 ? `<path d="${pd(pts)}" fill="${fill}"${extra}/>` : "");
const line = (pts, col, w, extra = "") => `<path d="M${pts.map((p) => n(p[0]) + "," + n(p[1])).join("L")}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const sm = (pts, closed = true, t = 0.5) => LB.smoothPath(pts, closed, t);
const outl = (w, j = 1) => ` stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round"`;

// ---------------------------------------------------------------- camera context
function ctx(view) {
  const v = typeof view === "string" ? BW.view(view) : view, cam = BW.camera(v), th = v.yaw * D2R, pi = (v.pitch || 0) * D2R;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  let up = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]; if (up[2] < 0) up = up.map((q) => -q);
  const cl = (q) => Math.max(-9000, Math.min(9000, q)), pr = (p) => { const q = cam.project(p); return { x: cl(q.x), y: cl(q.y), s: q.s, z: q.z }; };
  const unproj = (sx, sy, z) => { const a = (sx - v.cx) * z / v.F, b = -(sy - v.cy) * z / v.F; return [0, 1, 2].map((i) => v.C[i] + f[i] * z + r[i] * a + up[i] * b); };
  return { v, cam, f, r, up, pr, xy: (p) => { const q = pr(p); return [q.x, q.y]; }, poly: (P3) => cam.poly(P3, 14), unproj, depth: cam.depth, slit: v.name === "CLOSET-SLIT" || (v.cut || []).some((q) => /closetSlit/.test(q)) };
}
const seeOK = (C, ps, z = 22) => ps.every((p) => C.depth(p) > z);

// ---------------------------------------------------------------- moon bands (screen space, shared by the set and the people)
function bandsSvg(box, o) {
  const cx0 = (box[0] + box[2]) / 2, x0 = Math.max(-40, box[0]), y0 = Math.max(-40, box[1]), x1 = Math.min(1120, box[2]), y1 = Math.min(1960, box[3]); if (x1 <= x0 || y1 <= y0) return "";      // only what the frame shows
  const P = o.P, tan = Math.tan((o.tilt ?? 12) * D2R), cx = o.cx ?? cx0, bend = o.bend ?? 0.12, hw = P * (o.width ?? 0.36) / 2, ph = o.ph ?? 0, seed = o.seed ?? 3;
  const yl = (i, x) => ph + i * P - (x - cx) * tan + bend * (x - cx) ** 2 / P, col = o.col ?? MOONB;
  const nx = Math.max(2, Math.min(5, Math.ceil((x1 - x0) / (P * 0.8)))), xs = Array.from({ length: nx + 1 }, (_, j) => lerp(x0, x1, j / nx));
  const ext = (Math.abs(x0 - cx) + Math.abs(x1 - cx)) * tan + bend * Math.max((x0 - cx) ** 2, (x1 - cx) ** 2) / P, iMin = Math.floor((y0 - ph - ext) / P) - 1, iMax = Math.ceil((y1 - ph + ext) / P) + 1;
  let s = "";
  for (let i = iMin; i <= iMax; i++) {
    const lo = Math.min(...xs.map((x) => yl(i, x))), hi = Math.max(...xs.map((x) => yl(i, x))); if (hi + hw < y0 || lo - hw > y1) continue;
    const al = o.a ?? 0.5, top = xs.map((x, j) => [x, yl(i, x) - hw + (hash(seed * 31 + i * 7 + j) - 0.5) * hw * 0.14]), bot = xs.map((x, j) => [x, yl(i, x) + hw + (hash(seed * 37 + i * 5 + j) - 0.5) * hw * 0.14]).reverse();
    s += `<path d="${sm(top.concat(bot), true, 0.4).replace(/-?\d*\.\d+/g, (q) => Math.round(+q))}" fill-opacity="${n(Math.min(0.95, 1.3 * al) * 100) / 100}" stroke-opacity="${n(0.4 * al * 100) / 100}"/>`;      // the halo is the same path's stroke
  }
  return `<g fill="${col}" stroke="${col}" stroke-width="${n(hw * 0.3)}" stroke-linejoin="round">${s}</g>`;
}
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
export function stripes(maskFn, view, t = 0, o = {}) {
  const at = o.at, k = o.k ?? at?.k ?? 140, P = (o.pitch ?? 0.6) * k, box = o.box ?? (at ? [at.x - 4 * k, at.y - 10 * k, at.x + 4 * k, at.y + 1.2 * k] : null);
  if (!box) throw new Error("closet stripes: pass o.at {x,y,k} or o.box");
  const faces = o.faces ? [].concat(o.faces) : at ? [{ x: at.x - 0.12 * k, y: at.y - 4.45 * k, rx: 0.56 * k, ry: 0.56 * k }] : [], F0 = faces[0], bend = o.bend ?? 0.12, cx = F0 ? F0.x : (box[0] + box[2]) / 2, a = o.a ?? 0.5, dimF = clamp(1 - (o.faceA ?? 0.3) / a);
  let ph = o.phase ?? 0; if (F0 && o.phase == null) ph = F0.y - 0.1 * F0.ry;
  ph += P * (o.drift ?? 0.035) * Math.sin(t * 0.8);
  const keep = LOGS.map((l) => (Array.isArray(globalThis[l]) ? globalThis[l].length : -1)), body = typeof maskFn === "function" ? maskFn() : maskFn;
  LOGS.forEach((l, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[l])) globalThis[l].length = keep[i]; });
  const q = outline(body, { face: faces.length ? faces : null }), bands = bandsSvg(box, { P, tilt: o.tilt ?? 12, width: o.width ?? 0.36, bend, cx, ph, a, seed: o.seed ?? 3 }); if (!bands || !(q.ds.length || q.lines.length)) return "";
  const mid = suid("sm"), gid = suid("sg");
  return `<defs><radialGradient id="${gid}"><stop offset=".78" stop-opacity="${n(dimF * 100) / 100}"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><g fill="#fff">${q.ds.map((d) => `<path d="${d}"/>`).join("")}</g>${q.lines.map(([d, w]) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}`
    + (dimF > 0.02 ? faces.map((f) => `<ellipse cx="${n(f.x)}" cy="${n(f.y)}" rx="${n(f.rx * 1.12)}" ry="${n(f.ry * 1.12)}" fill="url(#${gid})"/>`).join("") : "")
    + q.inks.map(([d, f, w]) => `<path d="${d}" fill="${f ? "#000" : "none"}"${w ? ` stroke="#000" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`).join("") + `</mask></defs><g style="mix-blend-mode:screen" mask="url(#${mid})">${bands}</g>`;
}

// ---------------------------------------------------------------- planes (planks)
function plane(C, P0, U, V, nu, base, seed, o = {}) {
  const at = (u, v) => [0, 1, 2].map((i) => P0[i] + U[i] * u + V[i] * v); let s = "";
  const lite = mix(base, E.moon, 0.1), dk = mix(base, INK, 0.3);
  for (let i = 0; i < nu; i++) {
    const u0 = i / nu, u1 = (i + 1) / nu, q = C.poly([at(u0, 0), at(u1, 0), at(u1, 1), at(u0, 1)]); if (q.length < 3) continue;
    s += poly(q, [dk, base, mix(base, dk, 0.5), lite][Math.floor(hash(seed + i * 3) * 4)]);
    if (seeOK(C, [at(u0, 0.5), at(u1, 0.5), at(u0, 0.05), at(u0, 0.95)], 30)) {
      const w = u1 - u0;
      for (const g of [0.28, 0.62]) { const uu = u0 + w * (g + (hash(seed + i * 5 + g) - 0.5) * 0.2); s += line([0, 0.3, 0.62, 1].map((v, j) => C.xy(at(uu + (hash(seed + i + j * 9) - 0.5) * w * 0.06, v))), M.closetWoodL, 1.6, ` opacity=".45"`); }
      s += line([0, 0.25, 0.5, 0.75, 1].map((v) => C.xy(at(u1, v))), M.closetWoodL, o.lw ?? 2.4);
    }
  }
  return s;
}
const rod = (C, x0, x1, y, h, w = 2.4) => poly(C.poly([[x0, y, h + w / 2], [x1, y, h + w / 2], [x1, y, h - w / 2], [x0, y, h - w / 2]]), M.brass, outl(1.6)) + poly(C.poly([[x0, y, h + w / 2], [x1, y, h + w / 2], [x1, y, h + w / 2 - 0.7], [x0, y, h + w / 2 - 0.7]]), mix(M.brass, E.moon, 0.25));

// ---------------------------------------------------------------- billboards (coats, boots, boxes): origin (x, y) world, top at height h, front faces `face` deg; u = to the right of a viewer looking at the front, d = down
function bb(C, x, y, h, face) {
  const a = face * D2R, nx = Math.cos(a), ny = Math.sin(a), tx = ny, ty = -nx;
  const W = (u, d, out = 0) => [x + tx * u + nx * out, y + ty * u + ny * out, h - d];
  return { W, S: (u, d, out = 0) => C.xy(W(u, d, out)), s0: C.pr(W(0, 0)), ok: C.depth(W(0, 30)) > 20 && C.depth(W(0, 0)) > 20 };
}
// trims keep some of their own colour in the dark (the table's blanket colours go violet): cream, ochre, red, fur
const trim = () => ({ cr: LB.tint("#ecd0a0", 0.5), oc: LB.tint("#cf8d30", 0.45), ro: LB.tint("#bb2f2c", 0.45), fur: LB.tint("#e2caa4", 0.55), furT: LB.tint("#a98f78", 0.7) });
// an embroidered sprig up the cloth: one path (stem, leaf pairs, berries)
const sprig = (B, u, d0, d1, w, N, col, out = 0) => { let d = ""; const S = (a, b) => B.S(a, b, out).map(n), leaf = (a, b, m) => `M${S(...a)}Q${S(...m[0])} ${S(...b)}Q${S(...m[1])} ${S(...a)}Z`;
  for (let i = 0; i < N; i++) { const y = lerp(d1, d0 + 3, i / N), L = w * (1 - 0.45 * i / N), H = (d1 - d0) / N * 0.62; for (const g of [-1, 1]) d += leaf([u, y], [u + g * L, y - H], [[u + g * L * 0.2, y - H * 0.9], [u + g * L * 0.85, y - H * 0.1]]); }
  return `<path d="${d}${leaf([u, d0 + 4], [u, d0 - 1], [[u - w * 0.35, d0 + 1.5], [u + w * 0.35, d0 + 1.5]])}M${S(u - 0.22, d1 + 2)}L${S(u, d0 + 2)}L${S(u + 0.22, d1 + 2)}Z" fill="${col}"/>`; };
const motifRow = (B, u0, u1, d0, d1, step, c1, c2, c3) => {   // a fair-isle row: ribbon, diamonds with centres, border lines
  let s = poly([B.S(u0, d0), B.S(u1, d0), B.S(u1, d1), B.S(u0, d1)], c1);
  const dm = (d1 - d0) * 0.4, cy = (d0 + d1) / 2, e = (d1 - d0) * 0.12;
  for (let u = u0 + step / 2; u < u1; u += step) s += poly([B.S(u, cy - dm), B.S(u + step * 0.42, cy), B.S(u, cy + dm), B.S(u - step * 0.42, cy)], c2) + poly([B.S(u, cy - dm * 0.38), B.S(u + step * 0.16, cy), B.S(u, cy + dm * 0.38), B.S(u - step * 0.16, cy)], c3);
  return s + poly([B.S(u0, d0), B.S(u1, d0), B.S(u1, d0 + e), B.S(u0, d0 + e)], c3) + poly([B.S(u0, d1 - e), B.S(u1, d1 - e), B.S(u1, d1), B.S(u0, d1)], c3);
};
const furCollar = (B, w, seed, col, shade, iw) => {
  const N = 15, pts = [], inner = [];
  for (let i = 0; i <= N; i++) { const u = lerp(-0.33 * w, 0.33 * w, i / N), dd = 6 + 8 * (1 - (2 * i / N - 1) ** 2) * 0.5; pts.push(B.S(u, -3 + (i % 2 ? dd + 2.5 : dd)));
    inner.push(B.S(lerp(0.2 * w, -0.2 * w, i / N), -1.5)); }
  const strip = (sg) => { const q = []; for (let i = 0; i <= 6; i++) q.push(B.S(sg * (0.2 * w + 1.5 * hash(seed + i)), 6 + i * 7 + (i % 2) * 1.5)); for (let i = 6; i >= 0; i--) q.push(B.S(sg * (0.2 * w - 4.5 - (i % 2) * 1.2), 8 + i * 7)); return q; };
  const d = sm(pts.concat(inner), true, 0.55);
  return `<path d="${d}" fill="${shade}"/>` + [-1, 1].map((sg) => `<path d="${sm(strip(sg), true, 0.5)}" fill="${col}"${outl(iw)}/>`).join("") + `<path d="${sm(pts.map((p) => [p[0], p[1] - 3]).concat(inner), true, 0.55)}" fill="${col}"/>` + LB.ink(d, iw, seed, 0.4);
};
const dot = (B, u, d, r, fill, iw) => { const p = B.S(u, d); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="${fill}"${outl(iw)}/>`; };

function coatSvg(C, c, t) {
  const w = c.w, L = c.len, h0 = c.h ?? CL.rodH - 9, face = c.face + (c.sway ?? 0.8) * Math.sin(t * 0.8 + c.seed * 1.7);
  const B = bb(C, c.x, c.y, h0, face); if (!B.ok) return { svg: "", clip: "" };
  const sp = B.s0.s, iw = clamp(sp * 0.3, 2.2, 5), col = M[c.col], colT = M[c.col + "T"], colL = M[c.col + "L"], seed = c.seed, sg = (k, a = 1) => (hash(seed * 13 + k) - 0.5) * a;
  const { cr, oc, ro, fur, furT } = trim(), st = M.bStitch, lw = clamp(sp * 0.4, 1.3, 3);
  const body = [[-0.17 * w, -2], [-0.3 * w, 0], [-0.43 * w, 6], [-0.46 * w, 24], [-0.47 * w, L * 0.6], [-0.52 * w, L - 5], [-0.48 * w, L + 1], [-0.2 * w, L + 2 + sg(1, 2)], [0.2 * w, L + sg(2, 2)], [0.48 * w, L + 1], [0.52 * w, L - 5], [0.47 * w, L * 0.6], [0.46 * w, 24], [0.43 * w, 6], [0.3 * w, 0], [0.17 * w, -2]];
  const bodyS = body.map(([u, d]) => B.S(u, d, 3 * Math.cos(u / w * 2.6)));
  { const xs = bodyS.map((p) => p[0]); if (Math.min(...xs) > 1100 || Math.max(...xs) < -20) return { svg: "", clip: "" }; }      // wholly outside the frame: not drawn
  let s = line([B.S(-0.42 * w, 6), B.S(-0.2 * w, -3), B.S(0, -6), B.S(0.2 * w, -3), B.S(0.42 * w, 6)], M.sledRunner, clamp(sp * 1.6, 3, 9)) + line([B.S(0, -6), B.S(0, -8), B.S(0.9, -11), B.S(0.2, -14), B.S(-0.8, -12.5)], M.brass, clamp(sp * 0.7, 2, 4));
  const centre = line([B.S(0, 2), B.S(0, L)], colL, iw * 0.9, ` opacity=".8"`);
  const pat = {
    toggle: () => { let q = ""; for (let r = 0; r < 4; r++) { const d = 20 + r * 12; q += poly([B.S(-0.07 * w, d - 2.2), B.S(0.07 * w, d - 2.2), B.S(0.07 * w, d + 2.2), B.S(-0.07 * w, d + 2.2)], M.closetWood, outl(iw * 0.7)) + line([B.S(-0.07 * w, d), B.S(-0.14 * w, d + 1), B.S(-0.2 * w, d)], M.sledRunner, iw * 0.8); }
      for (const sd of [-1, 1]) q += poly([B.S(sd * 0.2 * w, 46), B.S(sd * 0.4 * w, 46), B.S(sd * 0.4 * w, 58), B.S(sd * 0.2 * w, 56)], colT, ` stroke="${colL}" stroke-width="${n(iw * 0.7)}"`);
      return q + centre + motifRow(B, -0.56 * w, 0.56 * w, L - 15, L - 2, w * 0.16, colT, cr, ro); },
    plaid: () => { let q = ""; for (let u = -0.55 * w; u < 0.55 * w; u += w * 0.21) q += poly([B.S(u, -2), B.S(u + w * 0.07, -2), B.S(u + w * 0.07, L + 2), B.S(u, L + 2)], mix(col, cr, 0.3), ` opacity=".7"`) + poly([B.S(u + w * 0.1, -2), B.S(u + w * 0.12, -2), B.S(u + w * 0.12, L + 2), B.S(u + w * 0.1, L + 2)], ro, ` opacity=".6"`);
      for (let d = 8; d < L; d += 14) q += poly([B.S(-0.6 * w, d), B.S(0.6 * w, d), B.S(0.6 * w, d + 4), B.S(-0.6 * w, d + 4)], mix(col, oc, 0.38), ` opacity=".55"`) + poly([B.S(-0.6 * w, d + 7), B.S(0.6 * w, d + 7), B.S(0.6 * w, d + 8), B.S(-0.6 * w, d + 8)], cr, ` opacity=".5"`);
      for (let r = 0; r < 3; r++) q += dot(B, 0.04 * w, 16 + r * 20, sp * 2.2, M.closetWood, iw * 0.6); return q + centre; },
    quilt: () => { let q = "", d = ""; for (let k = -12; k <= 12; k++) { const u = k * w * 0.16; d += `M${B.S(u, -2).map(n)}L${B.S(u + (L + 4) * 0.6, L + 2).map(n)}M${B.S(u, -2).map(n)}L${B.S(u - (L + 4) * 0.6, L + 2).map(n)}`; }
      q += `<path d="${d}" fill="none" stroke="${st}" stroke-width="${n(lw * 1.1)}" opacity=".6"/>`;
      for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) { const p = B.S(k * w * 0.2 + (r % 2) * w * 0.1, 18 + r * 34); q += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(sp * 3)}" fill="${mix(col, cr, 0.18)}" opacity=".45"/>`; }
      return q + centre; },
    fair: () => motifRow(B, -0.56 * w, 0.56 * w, L - 22, L - 2, w * 0.14, colT, cr, ro) + motifRow(B, -0.5 * w, 0.5 * w, 10, 20, w * 0.11, colT, oc, cr) + centre + [0, 1, 2].map((r) => dot(B, 0, 30 + r * 14, sp * 1.5, oc, iw * 0.5)).join(""),
    wool: () => { let d = ""; for (let r = 0; r < 9; r++) for (let u = -0.5 * w; u < 0.5 * w; u += w * 0.1) { const dd = 8 + r * (L - 14) / 9 + (r % 2) * 2; d += `M${B.S(u, dd).map(n)}L${B.S(u + w * 0.03, dd + 3).map(n)}L${B.S(u + w * 0.06, dd).map(n)}`; }
      return `<path d="${d}" fill="none" stroke="${colT}" stroke-width="${n(lw)}" opacity=".8"/>` + centre + poly([B.S(-0.3 * w, 0), B.S(-0.02 * w, 18), B.S(-0.14 * w, 24), B.S(-0.34 * w, 4)], colT) + poly([B.S(0.3 * w, 0), B.S(0.02 * w, 18), B.S(0.14 * w, 24), B.S(0.34 * w, 4)], colT) + [0, 1].map((r) => dot(B, 0.06 * w, 30 + r * 26, sp * 2.4, M.closetWood, iw * 0.6)).join(""); },
  };
  // what shows above the heads: a patterned yoke and embroidered sprigs down the front
  const sc = c.sprig === "cream" ? cr : c.sprig === "red" ? mix(ro, cr, 0.35) : oc, yk = c.yoke ?? 15;
  const deco = motifRow(B, -0.5 * w, 0.5 * w, yk, yk + 8, w * 0.13, colT, c.sprig === "ochre" || !c.sprig ? cr : oc, ro) + [-0.24, 0.24].map((u) => sprig(B, u * w, yk + 12, yk + 46, w * 0.095, 5, sc)).join("");
  const extra = pat[c.kind]() + deco; let clip = sm(bodyS, true, 0.5);
  s += LB.paint(bodyS, { id: LB.uid("cb"), fill: col, shade: colT, off: sp * 2.4, cols: [colT, mix(col, E.moon, 0.14)], np: 2, pa: 0.28, seed, ink: iw, extra });
  for (const sd of [-1, 1]) {                                               // sleeves hang in front, slightly out
    const bs = (u, d) => B.S(u, d, 5 + (d / L) * 2), sl = [[0.33, 6], [0.38, 4], [0.45, 7], [0.52, 17], [0.56, L * 0.4], [0.56, L * 0.76], [0.36, L * 0.8], [0.32, L * 0.44]].map(([u, d]) => bs(sd * u * w, d));
    const cuff = c.kind === "quilt" || c.kind === "plaid" ? poly([bs(sd * 0.56 * w, L * 0.66), bs(sd * 0.36 * w, L * 0.68), bs(sd * 0.36 * w, L * 0.8), bs(sd * 0.56 * w, L * 0.78)], colT) : motifRow({ S: bs }, Math.min(sd * 0.56 * w, sd * 0.36 * w), Math.max(sd * 0.56 * w, sd * 0.36 * w), L * 0.66, L * 0.79, w * 0.06, colT, cr, ro);
    clip += sm(sl, true, 0.5); s += LB.paint(sl, { id: LB.uid("cs"), fill: mix(col, colT, 0.12), shade: colT, off: sp * 1.5, side: sd, seed: seed + sd, ink: iw, extra: cuff + sprig(B, sd * 0.455 * w, yk + 6, yk + 40, w * 0.055, 5, sc, 6) });
  }
  if (c.kind === "toggle" || c.kind === "quilt") s += furCollar(B, w, seed, fur, furT, iw);
  else if (c.kind === "fair") s += poly([B.S(-0.2 * w, -4), B.S(0.2 * w, -4), B.S(0.22 * w, 5), B.S(-0.22 * w, 5)], oc, outl(iw)) + line([B.S(-0.2 * w, 0), B.S(0.2 * w, 0)], ro, iw * 1.2) + line([B.S(-0.2 * w, 2.8), B.S(0.2 * w, 2.8)], cr, iw * 0.8);
  return { svg: s, clip };
}
const bandsOver = (C, clips, seed) => (clips.length && C.moonA > 0 ? (() => { const id = LB.uid("cm"); return `<clipPath id="${id}">${clips.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})" style="mix-blend-mode:screen">${bandsSvg([-50, -50, 1130, 1970], { P: C.bandP, tilt: 12, ph: C.bandPh, cx: 540, a: C.moonA, bend: 0.03, seed })}</g>`; })() : "");
// four coats, 25-30 cm apart on the picture, so each one shows its collar, yoke and one sleeve. Far (beside the door) to near.
const SROW = [
  { kind: "toggle", col: "coat2", x: 717, y: 126, w: 50, len: 100, face: -50, seed: 3, sprig: "ochre" }, { kind: "fair", col: "coat5", x: 748, y: 132, w: 50, len: 98, face: -54, seed: 6, sprig: "cream" },
  { kind: "quilt", col: "coat4", x: 770, y: 134, w: 48, len: 102, face: -56, seed: 9, sprig: "ochre" }, { kind: "fair", col: "coat1", x: 788, y: 134, w: 48, len: 104, face: -58, seed: 1, sprig: "cream" },
];
// the near coats, screen-anchored (designed at CLOSET-IN): centre screen x at press 0 / 1, shoulder-line screen y, depth cm at F 930 (scaled with F so every view shows the same picture)
const FRONT = [{ kind: "fair", col: "coat4", sprig: "ochre", w: 50, len: 100, sx: [1480, 1330], sy: 225, z: 62, seed: 23 }, { kind: "quilt", col: "coat1", w: 52, len: 72, sx: [2150, 1900], sy: -330, z: 36, seed: 21 }, { kind: "toggle", col: "coat2", w: 54, len: 96, sx: [-980, -740], sy: -420, z: 34, seed: 22 }];

// ---------------------------------------------------------------- the door
function slatGeom(t, o, j) {
  const sh = clamp(o.shake ?? 0), h = SLAT_H[j];
  return { hc: h + sh * 0.55 * Math.sin(t * 41 + j * 2.3) * (0.6 + 0.4 * hash(j + 3)), tw: sh * 0.5 * Math.sin(t * 53 + j * 1.7 + 1), dx: sh * 0.25 * Math.sin(t * 37 + j * 3.1) };
}
// 30, 35: the eye is 17 cm from the slats: two boards seen flat, each a straight band right across the frame
function slitBoards(C, t, o) {
  let s = ""; const fill = mix(M.slat, INK, 0.45), low = mix(M.slat, INK, 0.7), Cy = C.v.C[1];
  SLAT_H.forEach((_, j) => {
    const g = slatGeom(t, o, j), row = (h) => { const a = C.pr([XD, Cy - 8, h + g.tw * 0.1]), b = C.pr([XD, Cy + 8, h - g.tw * 0.1]), m = (b.y - a.y) / ((b.x - a.x) || 1), at = (x) => a.y + (x - a.x) * m; return at; };
    const T = row(g.hc + RISE), B = row(g.hc - RISE), S = row(g.hc - RISE * 0.45), y0 = Math.min(T(0), T(1080)), y1 = Math.max(B(0), B(1080)); if (y1 < -20 || y0 > 1940 || y1 <= y0) return;
    const band = (f0, f1) => [[-20, f0(-20)], [1100, f0(1100)], [1100, f1(1100)], [-20, f1(-20)]], up = (f, d) => (x) => f(x) + d;
    s += poly(band(T, B), fill) + poly(band(S, B), low, ` opacity=".6"`);
    for (let i = 0; i < 6; i++) { const u = (i + 0.7 + (hash(j * 7 + i) - 0.5) * 0.4) / 6.4, y = (x) => lerp(T(x), B(x), u), x0 = -20 + 260 * hash(j * 5 + i * 3) * (i % 2), x1 = 1100 - 300 * hash(j * 3 + i * 11) * ((i + 1) % 2); s += line(Array.from({ length: 6 }, (_, q) => { const x = lerp(x0, x1, q / 5); return [x, y(x) + (hash(j * 13 + i * 5 + q) - 0.5) * 16]; }), mix(M.closetWood, BLUE, 0.15), 2, ` opacity=".45"`); }
    s += poly(band(T, up(T, 10)), BLUE, ` opacity=".75"`) + poly(band(up(B, -8), B), BLUE, ` opacity=".5"`) + line([[-20, B(-20)], [1100, B(1100)]], INK, 4) + line([[-20, T(-20)], [1100, T(1100)]], INK, 3);
  });
  return s;
}
// the slats from inside: near-black boards, ONE lit upper edge each, and real gaps (3.4 cm) in which the blue night of nightPane stands
function door(C, t, o) {
  if (C.slit) return slitBoards(C, t, o);
  let s = ""; const y0 = Y0 + STILE, y1 = Y1 - STILE, ink = clamp(C.pr([XD, 80, 100]).s * 0.22, 1.6, 4.5), rise = 2.8, dkS = mix(M.slat, INK, 0.62), edge = mix(BLUE, M.slat, 0.22);
  SLAT_H.forEach((_, j) => {
    const g = slatGeom(t, o, j), hi = (y) => g.hc + rise + g.tw * (y - 80) / 56, lo = (y) => g.hc - rise + g.tw * (y - 80) / 56, ys = [y0, (y0 + y1) / 2, y1];
    const face = C.poly([...ys.map((y) => [XD + 2 + g.dx, y, lo(y)]), ...[...ys].reverse().map((y) => [XD - 2 + g.dx, y, hi(y)])]); if (face.length < 3) return;
    s += poly(face, dkS) + poly(C.poly([[XD - 2 + g.dx, y0, hi(y0)], [XD - 2 + g.dx, y1, hi(y1)], [XD - 2 + g.dx, y1, hi(y1) - 0.6], [XD - 2 + g.dx, y0, hi(y0) - 0.6]]), edge, ` opacity=".85"`);
    if (seeOK(C, [[XD, 80, g.hc]], 25)) s += line([y0 + 4, y0 + 20 + hash(j) * 20, (y0 + y1) / 2 + hash(j + 1) * 15, y1 - 22 - hash(j + 2) * 15, y1 - 4].map((yy) => C.xy([XD + 0.5 + g.dx, yy, lo(yy) + (hi(yy) - lo(yy)) * (0.42 + (hash(j + yy) - 0.5) * 0.12)])), M.slat, 2);
  });
  const box = (x0, x1, ya, yb, ha, hb, col) => poly(C.poly([[x1, ya, ha], [x1, yb, ha], [x1, yb, hb], [x1, ya, hb]]), col, outl(ink)) + poly(C.poly([[x0, ya, ha], [x1, ya, ha], [x1, ya, hb], [x0, ya, hb]]), mix(col, M.closetWoodT, 0.5), outl(ink)) + poly(C.poly([[x0, yb, ha], [x1, yb, ha], [x1, yb, hb], [x0, yb, hb]]), mix(col, E.moon, 0.1), outl(ink));
  const wd = mix(M.closetWood, INK, 0.3);
  s += box(XD - 3, XD + 4, Y1 - STILE, Y1, 0, HT, wd) + box(XD - 3, XD + 4, Y0, Y0 + STILE, 0, HT, wd) + box(XD - 3, XD + 4, Y0, Y1, HT - 8, HT, wd) + box(XD - 3, XD + 4, Y0, Y1, 0, 9, wd);
  s += poly(C.poly([[XD + 4.2, Y1 - STILE - 5, 96], [XD + 4.2, Y1 - STILE + 0.5, 96], [XD + 4.2, Y1 - STILE + 0.5, 100], [XD + 4.2, Y1 - STILE - 5, 100]]), M.brassT, outl(ink * 0.7)) + poly(C.poly([[XD + 4.2, Y1 - STILE + 0.5, 96.5], [XD + 4.2, Y1 - STILE + 6, 96.5], [XD + 4.2, Y1 - STILE + 6, 99.5], [XD + 4.2, Y1 - STILE + 0.5, 99.5]]), M.brass, outl(ink * 0.7));
  for (const hh of [30, 170]) { const q = C.pr([XD + 4.2, Y1 - STILE / 2, hh]); s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(clamp(q.s * 0.45, 1.5, 6))}" fill="${M.brass}" stroke="${INK}" stroke-width="1.4"/>`; }
  return s;
}
// the night in the door: a cold blue film over whatever stands behind the slats (the hall shows through as glimpses), brightest where the moon hits. Not in the slit view.
function nightPane(C) {
  const q = C.poly([[XD - 2, Y0 + STILE, 6], [XD - 2, Y1 - STILE, 6], [XD - 2, Y1 - STILE, HT - 6], [XD - 2, Y0 + STILE, HT - 6]]); if (q.length < 3) return "";
  const m = C.pr([XD - 2, 62, 142]), id = LB.uid("np"), r = clamp(m.s * 70, 260, 1100);
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(m.x)}" cy="${n(m.y)}" r="${n(r)}"><stop offset="0" stop-color="${BLUE}" stop-opacity=".62"/><stop offset=".4" stop-color="${NIGHT}" stop-opacity=".62"/><stop offset="1" stop-color="${mix(NIGHT, INK, 0.45)}" stop-opacity=".6"/></radialGradient>` + poly(q, `url(#${id})`);
}
function gapOf(C) {
  const hl = SLAT_H.findIndex((h) => h > GAPC), lo = SLAT_H[hl - 1] + RISE, hi = SLAT_H[hl] - RISE;
  const q = [[Y0 + STILE, lo], [Y1 - STILE, lo], [Y1 - STILE, hi], [Y0 + STILE, hi]].map(([y, h]) => C.xy([XD, y, h]));
  return [clamp(Math.min(...q.map((p) => p[0])), 0, 1080), Math.min(...q.map((p) => p[1])), clamp(Math.max(...q.map((p) => p[0])), 0, 1080), Math.max(...q.map((p) => p[1]))];
}

// ---------------------------------------------------------------- shelf things, boots, rug
function shelf(C) {
  let s = ""; const hs = 192, ink = clamp(C.pr([740, 130, hs]).s * 0.2, 1.6, 4);
  s += poly(C.poly([[XD, 116, hs], [XB, 116, hs], [XB, Y1, hs], [XD, Y1, hs]]), mix(M.closetWood, E.moon, 0.12), outl(ink)) + poly(C.poly([[XD, 116, hs], [XB, 116, hs], [XB, 116, hs - 3], [XD, 116, hs - 3]]), M.closetWoodT, outl(ink));
  const item = (x, kind, w, h) => {
    const B = bb(C, x, 125, hs + h, -45); if (!B.ok) return ""; const sp = B.s0.s, iw = clamp(sp * 0.3, 1.8, 4); let q = "";
    if (kind === "box") q += `<ellipse cx="${n(B.S(0, 0)[0])}" cy="${n(B.S(0, 0)[1])}" rx="${n(w / 2 * sp)}" ry="${n(w * 0.12 * sp)}" fill="${mix(M.rug1, E.moon, 0.06)}"${outl(iw)}/>`
      + poly([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.32], [-w / 2, h * 0.32]].map(([u, d]) => B.S(u, d)), M.rug1, outl(iw)) + poly([[-w / 2 + 0.6, h * 0.32], [w / 2 - 0.6, h * 0.32], [w / 2 - 0.6, h], [-w / 2 + 0.6, h]].map(([u, d]) => B.S(u, d)), M.rug2, outl(iw)) + motifRow(B, -w / 2 + 1, w / 2 - 1, h * 0.5, h * 0.85, w * 0.2, M.rug3, M.rug1, M.rug2);
    else if (kind === "knits") [[M.coat3, M.bCream], [M.rug1, M.bOchre], [M.coat4, M.bCream]].forEach(([c1, c2], i) => { const d0 = h - (i + 1) * h / 3; q += poly([B.S(-w / 2, d0), B.S(w / 2, d0), B.S(w / 2 + 0.5, d0 + h / 3), B.S(-w / 2 - 0.5, d0 + h / 3)], c1, outl(iw)) + [0.2, 0.5, 0.8].map((f2) => line([B.S(-w / 2 + 1, d0 + h / 3 * f2), B.S(w / 2 - 1, d0 + h / 3 * f2)], c2, clamp(sp * 0.7, 1.5, 3.5))).join(""); });
    else q += poly([[-w / 2, h], [-w / 2 + 0.5, h * 0.4], [-w * 0.25, 0.5], [0, -1], [w * 0.25, 0.5], [w / 2 - 0.5, h * 0.4], [w / 2, h]].map(([u, d]) => B.S(u, d)), M.rug1, outl(iw)) + motifRow(B, -w / 2 + 0.3, w / 2 - 0.3, h * 0.55, h * 0.9, w * 0.2, M.rug1T, M.bCream, M.bOchre) + dot(B, 0, -2.5, sp * 2.6, M.bCream, iw);
    return q;
  };
  return s + item(708, "box", 24, 15) + item(724, "knits", 24, 12) + item(740, "hat", 16, 12) + item(754, "box", 30, 13) + item(772, "knits", 22, 11) + item(786, "hat", 15, 11);
}
function boots(C) {
  let s = ""; [[715, 128, -55, 22, M.boot], [724, 128, -50, 20, M.bootFur], [738, 128, -42, 24, M.boot], [754, 127, -36, 18, M.boot], [770, 128, -30, 21, M.bootFur]].forEach(([x, y, face, h, col]) => {
    const B = bb(C, x, y, h, face); if (!B.ok) return; const iw = clamp(B.s0.s * 0.3, 1.8, 4);
    s += poly([[-5.4, 0], [5.4, 0], [6, h * 0.55], [5.4, h], [-5.4, h], [-6, h * 0.55]].map(([u, d]) => B.S(u, d)), col, outl(iw)) + poly([[-6, h - 7], [6, h - 7], [7.5, h - 1], [-7.5, h - 1]].map(([u, d]) => B.S(u, d)), M.bootT, outl(iw)) + [4, 8].map((d) => line([B.S(-4.2, d), B.S(4.2, d)], M.bStitch, iw * 0.5, ` opacity=".7"`)).join("");
  });
  return s;
}
function rug(C) {
  let s = ""; const cx = 740, cy = 74;
  for (const [f, col] of [[1, M.rug1], [0.82, M.rug2], [0.66, M.rug3], [0.5, M.rug4], [0.34, M.rug1], [0.18, M.rug2]]) s += poly(C.poly(Array.from({ length: 28 }, (_, i) => [cx + Math.cos(i / 28 * 6.2832) * 52 * f, cy + Math.sin(i / 28 * 6.2832) * 42 * f, 0.2])), col, f === 1 ? outl(3) : "");
  return s;
}

// weight: a path (absolute M L C Q data) that lies wholly outside the frame is not written
const crop = (svg) => svg.replace(/<path d="([^"]*)"[^>]*\/>/g, (m, d) => { if (/[a-zAHVST]/.test(d)) return m; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; (d.match(/-?\d*\.?\d+/g) ?? []).forEach((v, i) => { v = +v; if (i % 2) { if (v < y0) y0 = v; if (v > y1) y1 = v; } else { if (v < x0) x0 = v; if (v > x1) x1 = v; } }); return x1 < -30 || x0 > 1110 || y1 < -30 || y0 > 1950 ? "" : m; });

// ---------------------------------------------------------------- the closet
export function closet(view, t = 0, o = {}) {
  const C = ctx(view), seed = o.seed ?? 3, press = clamp(o.press ?? 0), k = BW.place(C.v, "june29").k, bandP = o.pitch ?? 0.6 * k, moonA = (o.moon ?? 0.5) * 0.5;
  C.moonA = moonA; C.bandP = bandP; C.bandPh = C.v.cy - bandP * 2.4;
  let back = "";
  back += plane(C, [XD, Y0, HT], [0, Y1 - Y0, 0], [XB - XD, 0, 0], 10, M.ceil, seed + 1);
  back += plane(C, [XB, Y0, 0], [0, Y1 - Y0, 0], [0, 0, HT], 10, M.closetWood, seed + 2) + plane(C, [XD, Y0, 0], [XB - XD, 0, 0], [0, 0, HT], 9, M.closetWood, seed + 3) + plane(C, [XD, Y1, 0], [XB - XD, 0, 0], [0, 0, HT], 9, M.closetWood, seed + 4);
  back += plane(C, [XD, Y0, 0], [0, Y1 - Y0, 0], [XB - XD, 0, 0], 10, M.floor, seed + 5, { lw: 1.6 }) + rug(C) + boots(C) + shelf(C) + rod(C, XD + 2, XB - 2, 124, CL.rodH);
  if (moonA > 0) {                                                          // moon stripes on the south wall and the floor
    for (const [P0, U, V] of [[[XD, Y1, 0], [XB - XD, 0, 0], [0, 0, HT]], [[XD, Y0, 0], [0, Y1 - Y0, 0], [XB - XD, 0, 0]]]) {
      const q = C.poly([P0, [0, 1, 2].map((i) => P0[i] + U[i]), [0, 1, 2].map((i) => P0[i] + U[i] + V[i]), [0, 1, 2].map((i) => P0[i] + V[i])]);
      if (q.length > 2) { const id = LB.uid("cq"); back += `<clipPath id="${id}"><path d="${pd(q)}"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:screen">${bandsSvg([0, 0, 1080, 1920], { P: bandP, tilt: 12, ph: C.bandPh, cx: 540, a: moonA, bend: 0.03, seed })}</g>`; }
    }
  }
  if (!C.slit) back += nightPane(C);
  const gap = gapOf(C);
  if (o.shadow) {
    const sw = o.shadow, w = sw.w, top = sw.top ?? gap[1] + (gap[3] - gap[1]) * 0.1, cxs = sw.x, c0 = mix(M.tree, E.black, 0.55);
    const body = [[cxs - w * 0.3, top + w * 0.62], [cxs - w * 0.5, top + w * 0.82], [cxs - w * 0.55, top + w * 3], [cxs + w * 0.55, top + w * 3], [cxs + w * 0.5, top + w * 0.82], [cxs + w * 0.3, top + w * 0.62]], hd = Array.from({ length: 12 }, (_, i) => [cxs + Math.cos(i / 12 * 6.2832) * w * 0.27, top + w * 0.3 + Math.sin(i / 12 * 6.2832) * w * 0.32]);
    back += `<path d="${sm(body, true, 0.45)}" fill="${c0}"/><path d="${sm(hd, true, 0.5)}" fill="${c0}"/>`;
  }
  let coats = "", coatsFront = "", cl = [], clF = [];
  for (const c of SROW.map((c) => ({ c, z: C.depth([c.x, c.y, 100]) })).sort((a, b) => b.z - a.z)) { const r = coatSvg(C, { ...c.c, sway: 0.6 }, t); coats += r.svg; if (r.clip) cl.push(r.clip); }
  coats += bandsOver(C, cl, seed);
  if (!C.slit) for (const f of FRONT) {
    const sx = lerp(f.sx[0], f.sx[1], ease(press)), half = 0.66 * f.w * 930 / f.z; if (sx - half > 1090 || sx + half < -10) continue;
    const P = C.unproj(sx, f.sy, f.z * C.v.F / 930), face = Math.atan2(-C.f[1], -C.f[0]) / D2R;
    const r = coatSvg(C, { ...f, x: P[0], y: P[1], h: P[2], face, sway: 1.2 }, t); coatsFront += r.svg; if (r.clip) clF.push(r.clip);
  }
  coatsFront += bandsOver(C, clF, seed + 5);
  const cp = (x, id) => LB.compact(crop(x), { id: "cl" + id });
  return { back: cp(back, "b"), slats: cp(door(C, t, o), "s"), coats: cp(coats, "c"), coatsFront: cp(coatsFront, "f"), at: { gap, door: (y, h) => C.pr([XD, y, h]), pitchPx: bandP, k, slatH: SLAT_H } };
}

// ---------------------------------------------------------------- Sam's fingers + the white hand
export function fingers(view, t = 0, o = {}) {
  const C = ctx(view), push = ease(o.push ?? 0), cover = clamp(o.cover ?? 0), pull = clamp(o.pull ?? 0), Cc = C.v.C, F0 = o.face;
  const rowH = (g) => (SLAT_H[g - 1] + SLAT_H[g]) / 2, tx = o.x ?? (F0 ? F0.x + (o.off ?? 1.25) * F0.rx : 640), ty = o.y ?? (F0 ? F0.y : C.v.cy);
  let gi = o.gap ?? 1, ay = 80;
  const seek = (h) => { let y = clamp(Cc[1] + 30, Y0 + 16, Y1 - 16); for (let it = 0; it < 14; it++) { const x = C.pr([XD, y, h]).x, dx = C.pr([XD, y + 1, h]).x - x; y = clamp(y + clamp((tx - x) / (dx || -1), -25, 25), Y0 + 8, Y1 - 8); } return y; };   // Newton: perspective is not linear
  if (o.gap == null) { let best = 1e9; for (let g = 1; g < SLAT_H.length; g++) { const d = Math.abs(C.pr([XD, seek(rowH(g)), rowH(g)]).y - ty); if (d < best) { best = d; gi = g; } } }
  const hg = rowH(gi); ay = seek(hg);
  const sh = o.shake ? slatGeom(t, o, gi - 1).hc - SLAT_H[gi - 1] : 0, top = C.pr([XD, ay, SLAT_H[gi - 1] + 2.8 + sh]), up = C.pr([XD, ay, SLAT_H[gi] - 2.8]), U = Math.abs(C.pr([XD, ay, hg + PITCH / 2]).y - C.pr([XD, ay, hg - PITCH / 2]).y);   // U = one slat pitch, px
  const e0 = C.pr([XD, ay + 3, hg]), e1 = C.pr([XD, ay - 3, hg]), sg = e1.x > e0.x ? 1 : -1, L = Math.hypot(e1.x - e0.x, e1.y - e0.y) || 1, ux = (e1.x - e0.x) / L * sg, uy = (e1.y - e0.y) / L * sg, gapY = top.y - up.y;
  const Q = (a, b) => [top.x + a * U * ux, top.y + a * U * uy + b * U];      // a along the slat (screen right +), b down; unit = one pitch; (0, 0) = the slat's upper edge
  const iw = clamp(U * 0.045, 3, 7), skin = LB.tint(SKIN, 0.35), skinS = mix(skin, "#8a5a7a", 0.4), nail = mix(skin, E.glint, 0.45), pale = WHITE, paleS = WHITES;
  const cap = (q, w, col) => { const d = "M" + q.map((p) => n(p[0]) + "," + n(p[1])).join("L"), l = (c, x) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(x)}" stroke-linecap="round" stroke-linejoin="round"/>`; return l(INK, w * U + 2 * iw) + l(col, w * U); };
  const g0 = -gapY / U, tips = [];                                            // g0 = the upper slat's lower edge
  // one finger over the edge: it comes out from under the upper slat, bends over the lit edge and hangs down on the slat's face by len
  const finger = (a, len, w, col, colS, colN) => {
    if (len < 0.04) return ""; const p = [Q(a, g0 - 0.3), Q(a, -0.04), Q(a - 0.02, Math.max(0, len - w / 2))], T = p[2]; tips.push(T);
    return cap(p, w, col) + `<ellipse cx="${n(T[0])}" cy="${n(T[1] + w * U * 0.1)}" rx="${n(w * U * 0.27)}" ry="${n(w * U * 0.25)}" fill="${colN}" stroke="${colS}" stroke-width="${n(iw * 0.4)}"/>` + line([Q(a - w * 0.28, 0.03), Q(a + w * 0.28, 0.03)], colS, iw * 0.7);
  };
  const back = ease(pull / 0.42), away = ease((pull - 0.34) / 0.66), dx = 3.4 * away, dy = 0.5 * away;      // first out of the gap, then off to the right behind the slats
  const n4 = [-1.5, -0.5, 0.5, 1.5], Ls = [0.5, 0.6, 0.57, 0.44], out1 = push * (1 - back), feel = o.feel ?? 0;
  let small = "", big = "", behind = "", hand = null;
  if (out1 > 0.02) n4.forEach((q, i) => { const tr = (1 - cover) * push * (0.022 * Math.sin(t * 52 + i * 2.1) + 0.012 * Math.sin(t * 31 + i)); small += finger(q * 0.375 + feel, Ls[i] * out1 + tr, 0.33, skin, skinS, nail); });
  if (cover > 0 && away < 1) {
    // the big hand: outside the slats, seen only in the gaps; it comes from the right (behind the coat), its long fingers hook through the same gap over the small ones
    const ar = ease(cover / 0.6), hook = ease((cover - 0.5) / 0.5) * (1 - back), sx = 3.2 * (1 - ar) + dx, B = (a, b) => Q(a + sx, b + dy);
    const palm = [[-0.95, -0.95], [-0.2, -1.2], [0.9, -1.12], [1.5, -0.7], [1.62, 0.3], [1.3, 1.15], [0.35, 1.5], [-0.6, 1.3], [-1.05, 0.5]].map(([a, b]) => B(a + 0.25, b));
    behind += cap([B(1.3, 0.2), B(3.2, 0.75), B(6, 1.5)], 1.15, "#2b2f5c") + cap([B(1.2, 0.15), B(2.3, 0.45)], 0.95, paleS) + `<path d="${sm(palm, true, 0.5)}" fill="${pale}"${outl(iw)}/>` + [-0.55, 0.05, 0.65].map((a) => line([B(a + 0.25, -0.9), B(a + 0.25, 1.1)], paleS, iw * 0.8)).join("");
    if (hook > 0.02) [-0.95, -0.36, 0.23, 0.8].forEach((a, i) => { big += finger(a + 0.3, [0.68, 0.8, 0.76, 0.62][i] * hook, 0.5, pale, paleS, mix(pale, E.glint, 0.5)); });
    hand = B(0, 0);
  }
  // what stands in the gap goes behind the slats, what hangs over the edge in front of them: the same drawing, cut at the upper slat's lower edge
  const id = LB.uid("fg"), cut = [Q(-9, g0), Q(9, g0), Q(9, 4), Q(-9, 4)], fr = small + big;
  return { behind, front: fr ? `<clipPath id="${id}"><path d="${pd(cut)}"/></clipPath><g clip-path="url(#${id})">${fr}</g>` : "", at: { anchor: [ay, hg], px: { x: top.x, y: top.y, s: top.s }, U, tips, hand } };
}

// ---------------------------------------------------------------- base light
export function dark(o = {}) {
  return `<rect width="1080" height="1920" fill="${o.col ?? mix(M.sky2, E.snowGlow, 0.35)}" opacity="${n((o.a ?? 0.08) * 100) / 100}" style="mix-blend-mode:screen"/>`;
}

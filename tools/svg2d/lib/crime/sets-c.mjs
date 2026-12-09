// Crime sets in look C (Jonny's pose sheets "Movement and grips" + "Interior poses"): records-hall, rain-street.
// Built from DESIGN-SET-B.md parts 1-3 and CHECK-SETS.md (CHECK wins); drawing language in look-c.mjs. One bank entry each (BANK-BRIEF.md).
// USAGE
//   import { SETS, camOf } from "./sets-c.mjs";
//   const K = camOf("records-hall", "desk");        // mkCam object + d0 (metres to the action) + insert flag
//   svg = SETS["records-hall"].draw(K, t, { light: { day: 1, sconce: 1, desk: 1, globe: 1 }, actors: [{ at: [x,0,z], sort, bias, draw(ctx) }] });
//   ctx = { K, pos, S, k, scale: k, t, night (0..1), tint ("#rrggbb" half-strength night multiply for people) }
//   Every svg is 1080 x 1920 user units. World: metres, y up, +x screen right looking +z (never flip K.r). Actors are depth-sorted into the set.
// records-hall   world: hall x -6..6, z 0..9 (floor runs on to z -14 for the camera), ceiling 4.2. Left to right: stair (x -6..-4.7, rising along +z from 4.5,
//   8 treads 0.17 x 0.3, landing y 1.36 to the back wall, door at the landing), desk + chair + map (back wall, x -1.2 / z 8), counter (x -0.3..3, z 2.2) with
//   pendant globe, side table with lamp + lidded box (1.5, 8.55), two shelf runs (x 3.35-3.8 and 5.2-5.65, z 3.2-8, six shelves) with the aisle on window 3.
//   Back wall: three arched windows x -1.5, 1.5, 4.5; left wall: arched window z 6; plaster beams + cornice on the ceiling, a pilaster on the stair wall. Carry box, envelope, umbrella are ACTOR props (not drawn here).
//   lights (o.light, 0..1, default 1): day (window light; 1 = day, 0.35 = evening: cool multiply #b3b9c6, practicals stronger), sconce, desk (the three
//   banker's lamps), globe. opts: none. cams: wide stair aisle desk carry counter + hand-stair hand-reach hand-desk hand-carry hand-counter.
// rain-street    world (round 2, matches the umbrella-walk panel): walk line z = 0 along +x on wet flagstones 0.8 x 0.5; warm grey ashlar facade on the plane x = -4.1 (it faces +x, the walk
//   line) running along +z: rusticated plinth to 1.0, 5 bays of 2.95 m with tall arched amber windows (sill 1.18, 1.18 wide), cornice + parapet to 4.45, ending at a corner z = 15.2 onto a square;
//   cast iron lamp 2.35 m at (0.7, 8.1), trees at 15-19 m, a lit row at 62 m and pale towers at 48 m in the mist. The camera looks along +z turned 9.5 deg toward -x so the facade recedes to the
//   right. Rain is on. lights: lamp (street lamp glow), windows (warm panes + reflections), day (< 1 = dusk). opts: rain 0..1 (default 1); actors get a soft dark reflection smudge.
//   cams: street, hand-umbrella (insert: the backdrop is blurred like the sheet's close-up, two trees + far lit windows + rain, no near lamp). anchors: facade.x, facade.z (window 1), facade.corner, lamp, tree1, tree2.
// anchors: world points (metres); functions where a parameter is named. propAnchors: contact points in the PROP's own frame (origin = base centre).
import { mkCam, toCam, proj, vadd, P3 } from "../oldcel3d.mjs";
import { aimAt, placeAt } from "./cam.mjs";
import { kit, PAL, LN, h1, mulc, AIR_IN, DUSK_SKY, DUSK_FACADE, NIGHT_MUL } from "./look-c.mjs";
import { bin, resetIds, mix, clamp, lerp3, circ3, uid } from "./util.mjs";

const mk = (C, P, px, f3, extra = {}) => { const K = aimAt(C, P, px, f3); return { C, T: vadd(K.C, K.f, 10).map((v) => Math.round(v * 1e4) / 1e4), f3, px, ...extra }; };
const ARCH = (cu, w, v0, vs, k = 14) => [[cu - w / 2, v0], [cu + w / 2, v0], [cu + w / 2, vs], ...Array.from({ length: k - 1 }, (_, i) => { const a = (i + 1) / k * Math.PI; return [cu + Math.cos(a) * w / 2, vs + Math.sin(a) * w / 2]; }), [cu - w / 2, vs]];
const finish = (K, t, o, L, B, extra = "") => {
  const night = L.night, tint = mulc("#ffffff", NIGHT_MUL, night * 0.5);
  for (const a of o.actors || []) { const S = proj(K, a.at); if (!S) continue; const k = K.f3 / toCam(K, a.at)[2]; B.add(a.sort || a.at, a.draw({ K, pos: a.at, S, k, scale: k, t, night, tint }), a.bias || 0); }
  return `<defs>${L.defs}</defs>${B.out()}${extra}`;
};
const lights = (o) => ({ day: 1, sconce: 1, desk: 1, globe: 1, lamp: 1, windows: 1, ...(o.light && typeof o.light === "object" ? o.light : {}) });

// ------------------------------------------------------------------------------------------------------------------ HALL
// ALIGNED TO THE KEYS (base proof, 9 Dec 2026; cast/traced/teller.mjs stair key, head 0.27 m): the front shoe stands on tread 2 (top 1.175 H over the rear shoe's floor = 0.317 m = 2 risers of 0.159),
// the rear shoe on the floor, the far hand's grip is 4.587 H = 1.238 m up, 0.688 m over the nosing line. Run 0.25 (the sole is 0.265): 9 treads, landing at 1.431.
const STAIR = { x0: -6.0, x1: -4.7, z0: 4.5, n: 9, rise: 0.159, run: 0.25 };
STAIR.top = STAIR.n * STAIR.rise; STAIR.zL = STAIR.z0 + STAIR.n * STAIR.run;   // landing level and where it starts
const RAIL_OVER = 0.6555;   // rail tube axis over the nosing line (the rail TOP, tube radius 0.0325, is 0.688 over it: where the key's far hand grips)
const zA = STAIR.zL - STAIR.run + 0.15, zB = zA + 0.15;   // the rail climbs to the top nosing + 0.15, then dips to its landing height
const railY = (z) => (z <= zA ? STAIR.rise + (z - STAIR.z0) * STAIR.rise / STAIR.run + RAIL_OVER : z <= zB ? STAIR.rise + (zA - STAIR.z0) * STAIR.rise / STAIR.run + RAIL_OVER - (z - zA) * ((STAIR.rise * 0.15 / STAIR.run) / 0.15) : STAIR.top + RAIL_OVER);
const railPts = [[-4.7, railY(4.5), 4.5], [-4.7, railY(zA), zA], [-4.7, railY(zB), zB], [-4.7, railY(zB), 8.6]];
const railAt = (s) => { const L = [0, 1, 2].map((i) => railPts.slice(1).reduce((a, p, j) => a + Math.hypot(...[0, 1, 2].map((q) => p[q] - railPts[j][q])), 0)), tot = L[0]; let d = clamp(s, 0, 1) * tot;
  for (let j = 1; j < railPts.length; j++) { const a = railPts[j - 1], b = railPts[j], ln = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d <= ln || j === railPts.length - 1) return lerp3(a, b, clamp(d / ln, 0, 1)); d -= ln; } };

// a window on a wall plane m(u, v): grey-green frame, 3 x 3 panes + transom, fanlight with 3 radial bars, outside = pale sky + facade with faint line detail
function windowOn(L, B, m, cu, w, sill, spr, key, depthKey, o = {}) {
  const night = L.night, day = o.day ?? 1, shp = ARCH(cu, w, sill, spr), outer = ARCH(cu, w + 0.2, sill - 0.1, spr), g = PAL.wainscot, mat = "green";
  let s = L.shape(m, outer, g.base, { mat, w: "room", back: "back" });
  const glass = shp.map(([u, v]) => m(u, v)), cid = L.clipOf(glass);
  if (cid) {
    const sky = mix(PAL.skyIn, DUSK_SKY, night), fac = mix(PAL.facadeIn, DUSK_FACADE, night), op = mix("#cdd3d6", "#8d96a2", night);
    let out = L.shape(m, [[cu - w, sill - 0.3], [cu + w, sill - 0.3], [cu + w, spr + w], [cu - w, spr + w]], L.grad(sky, mix(sky, "#fff6e6", 0.35 * (1 - night)), m(cu, spr + w / 2), m(cu, sill)), { back: "out", w: 0, emit: false });
    const off = (h1(key, 2) - 0.5) * 0.5, fx0 = cu - w - off, v1 = sill + 1.75;
    out += L.shape(m, [[cu - w, sill - 0.3], [cu + w, sill - 0.3], [cu + w, v1], [cu - w, v1]], fac, { mat: "facade", back: "out", w: 1 });
    out += L.shape(m, [[cu - w, v1], [cu + w, v1], [cu + w, v1 + 0.12], [cu - w, v1 + 0.12]], mix(fac, "#fff6e6", 0.25), { mat: "facade", back: "out", w: 1 });   // cornice
    for (const r of [0, 1]) for (let i = -1; i <= 1; i++) {   // 3 arched openings a storey
      const ou = cu + i * 0.62 + off * 0.3, ov = sill + 0.12 + r * 0.82, lit = night > 0.3 && h1(key, i + 3, r) > 0.45;
      out += L.shape(m, ARCH(ou, 0.34, ov, ov + 0.36, 8), lit ? PAL.amber : op, { mat: "facade", back: "out", w: 1, emit: lit });
    }
    for (const i of [-1.5, -0.31, 0.31, 1.5]) out += L.seg(m(cu + i * 0.62 + off * 0.3, sill - 0.3), m(cu + i * 0.62 + off * 0.3, v1), "facade", 1, { back: "out" });   // pilasters
    out += L.seg(m(cu - w, sill + 0.88), m(cu + w, sill + 0.88), "facade", 1, { back: "out" });
    s += `<g clip-path="url(#${cid})">${out}</g>`;
  }
  const bar = (a, b) => L.tube(m(...a), m(...b), 0.03, g.base, mat, { w: "room", cap: "butt", back: "back" });
  for (const i of [-1, 1]) s += bar([cu + i * w / 6 * 1, sill], [cu + i * w / 6 * 1, spr]);
  s += bar([cu, sill], [cu, spr + w / 2]);
  for (let r = 1; r <= 2; r++) s += bar([cu - w / 2, sill + r * 0.5], [cu + w / 2, sill + r * 0.5]);
  s += bar([cu - w / 2, spr], [cu + w / 2, spr]);
  for (const a of [45, 90, 135]) { const A = a * Math.PI / 180; s += bar([cu, spr], [cu + Math.cos(A) * w / 2, spr + Math.sin(A) * w / 2]); }
  s += L.shape(m, ARCH(cu, 0.6, spr, spr, 8).slice(2).concat([]), null, { mat, w: "room", back: "back" });
  const sl = m(cu - w / 2 - 0.15, sill - 0.1), sr = m(cu + w / 2 + 0.15, sill - 0.1);
  s += L.poly([sl, sr, [sr[0], sr[1] - 0.05, sr[2]], [sl[0], sl[1] - 0.05, sl[2]]], g.light, { mat, w: "room", back: "back" });
  B.put(depthKey, s);
  // window light on the floor: feathered, stretched toward the camera, never a hard cool rectangle (CHECK 7); the window is the brightest area
  if (o.wash) B.put(9995, L.wash([[cu - 0.9, 0.003, 8.8], [cu + 0.9, 0.003, 8.8], [cu + 1.6, 0.003, 2.6], [cu - 0.4, 0.003, 2.6]], "#fff6e6", 0.2 * day, 0.3));
}

// one archive box (CHECK 5): lid 25 % down with 0.01 overhang, cream blank label, finger hole on 1 in 3; face plane x = xf, box goes +dir into the shelf
function archBox(L, B, xf, dir, y, z, wd, idx, ledger) {
  const dx = 0.2, x0 = dir > 0 ? xf : xf - dx, x1 = dir > 0 ? xf + dx : xf, h = 0.3, P = PAL.box, c = [(x0 + x1) / 2, y + h / 2, z + wd / 2];
  const q = L.pj(c); if (!q || q[0] < -300 || q[0] > 1380 || q[1] < -300 || q[1] > 2220) return;
  let s = "";
  if (ledger) {   // a bay of ledgers: upright spines in muted covers
    const cols = [PAL.wood.shade, PAL.wainscot.base, PAL.box.shade, PAL.steel.base, "#8a593a"];
    for (let i = 0; i < 5; i++) { const u0 = z + i * wd / 5; s += L.rect((u, v) => [xf, v, u], u0, y, u0 + wd / 5 - 0.004, y + 0.26 + h1(idx, i) * 0.03, cols[(idx + i) % 5], { mat: "box", w: 1.2 }); }
    B.put(L.depth(c), s); return;
  }
  s += L.box([x0, y, z], [x1, y + h * 0.75, z + wd], { base: P.base, shade: P.shade, light: P.light, mat: "box" });
  s += L.box([x0 - (dir > 0 ? 0.0 : 0.01), y + h * 0.75, z - 0.01], [x1 + (dir > 0 ? 0.01 : 0.0), y + h + 0.0, z + wd + 0.01], { base: P.lid, shade: mix(P.lid, P.shade, 0.5), light: mix(P.lid, "#fff6e6", 0.25), mat: "box" });
  const m = (u, v) => [dir > 0 ? x0 - 0.002 : x1 + 0.002, v, u], cx = z + wd / 2;
  if (L.K.C[0] * dir > xf * dir) s += L.rect(m, cx - 0.08, y + 0.1, cx + 0.08, y + 0.16, P.label, { mat: "box", w: 1.2 });
  if (idx % 3 === 0 && L.K.C[0] * dir > xf * dir) s += L.ell([m(0, 0)[0], y + 0.045, cx], 0.015, 0.011, P.hole, "box", { w: 1 });
  B.put(L.depth(c), s);
}
function shelving(L, B, lv) {
  const runs = [[3.35, 3.8], [5.2, 5.65]], tops = [0.12, 0.54, 0.96, 1.38, 1.8, 2.22], Z0 = 3.2, Z1 = 8.0, bays = 4, bw = (Z1 - Z0) / bays;
  runs.forEach(([xa, xb], ri) => {
    const xm = (xa + xb) / 2;
    for (let b = 0; b < bays; b++) {
      const za = Z0 + b * bw, zb = za + bw, zc = (za + zb) / 2;
      const D = L.depth([xm, 1.3, zc]);
      if (D < 0.3) continue;
      // bay back panel (behind the boxes) and the boards with their shadow bands
      let s = L.poly([[xm, 0.1, za], [xm, 2.3, za], [xm, 2.3, zb], [xm, 0.1, zb]], PAL.steel.bay, { w: 0 });
      B.put(D + 0.22, s);
      tops.forEach((ty, si) => {
        const bd = L.box([xa, ty - 0.03, za], [xb, ty, zb], { base: PAL.steel.base, shade: PAL.steel.shade, light: PAL.steel.light, mat: "steel" });
        const shd = L.poly([[xa, ty - 0.03, za], [xb, ty - 0.03, za], [xb, ty - 0.08, za], [xa, ty - 0.08, za]], PAL.shadow, { w: 0, op: 0 });
        void shd;
        let sh = "";
        for (const [xf, dir] of [[xa, -1], [xb, 1]]) if (L.K.C[0] * dir > xf * dir) {   // a 0.05 shadow band under each board on the face the camera sees
          sh += L.poly([[xf, ty - 0.03, za], [xf, ty - 0.08, za], [xf, ty - 0.08, zb], [xf, ty - 0.03, zb]], PAL.shadow, { w: 0, op: 0.25 });
          sh += L.poly([[xf, ty - 0.03, za], [xf, ty - 0.012, za], [xf, ty - 0.012, zb], [xf, ty - 0.03, zb]], PAL.steel.light, { w: 0 });   // light streak: shelf front edge
        }
        B.put(D, bd + sh);
        if (si >= 5) return;
        if (ri === 0 && b === 2 && si === 1) return;   // the reach bay (shelf 2 at z 6.3) stays an open dark bay: the folders are pulled from it
        const upper = ty, id = ri * 100 + b * 10 + si, ledger = (ri * 24 + b * 6 + si) % 6 === 1, folders = (ri * 24 + b * 6 + si) % 6 === 4;
        for (const [xf, dir] of [[xa, -1], [xb, 1]]) {
          if (!(L.K.C[0] * dir > xf * dir)) continue;
          if (ledger) { archBox(L, B, xf, dir, upper, za + 0.05, bw - 0.1, id, true); continue; }
          if (folders) { for (let f = 0; f < 5; f++) B.put(D - 0.1, L.box([xf + (dir > 0 ? 0 : -0.25), upper + f * 0.02, za + 0.3], [xf + (dir > 0 ? 0.25 : 0), upper + (f + 1) * 0.02, za + 0.65], { base: PAL.folder, shade: mix(PAL.folder, PAL.box.shade, 0.4), light: mix(PAL.folder, "#fff6e6", 0.3), mat: "box", w: 1.2 })); continue; }
          let z = za + 0.04, j = 0;
          while (z < zb - 0.3) {
            const wd = [0.3, 0.34, 0.38][Math.floor(h1(id, j, ri) * 3)];
            if (z + wd > zb - 0.02) break;
            if (h1(id, j, 9) > 0.15) archBox(L, B, xf, dir, upper, z, wd, id + j, false);
            z += wd + 0.03; j++;
          }
        }
      });
      // steel uprights at the bay edges
      for (const zz of [za, zb]) B.put(L.depth([xm, 1.3, zz]) - 0.05, L.box([xa, 0, zz - 0.025], [xb, 2.3, zz + 0.025], { base: PAL.steel.base, shade: PAL.steel.shade, light: PAL.steel.light, mat: "steel" }));
    }
  });
}

function stairs(L, B, lv) {
  const S = STAIR, st = PAL.step;
  for (let i = 0; i < S.n; i++) {
    const z0 = S.z0 + i * S.run, z1 = z0 + S.run, top = S.rise * (i + 1), xr = i === 0 ? S.x1 + 0.25 : S.x1;
    const D = L.depth([-5.4, top / 2, (z0 + z1) / 2]) + 0.4;
    let s = L.box([S.x0, 0, z0], [xr, top, z1], { base: st.tread, shade: st.riser, light: st.tread, mat: "stone", w: "room", faces: (nm) => (nm[1] > 0 ? st.tread : nm[2] < 0 ? st.riser : st.side) });
    s += L.poly([[S.x0, top + 0.001, z0 - 0.02], [xr, top + 0.001, z0 - 0.02], [xr, top + 0.001, z0 + 0.05], [S.x0, top + 0.001, z0 + 0.05]], mix(st.tread, "#fff6e6", 0.3), { w: 0 });   // 0.02 nosing, lit
    s += L.seg([S.x0, top - 0.02, z0 - 0.02], [xr, top - 0.02, z0 - 0.02], "stone", "room");   // the line under the nosing
    B.put(D, s);
  }
  B.put(L.depth([-5.4, 1.2, 7.5]) + 0.4, L.box([S.x0, 0, S.zL], [S.x1, S.top, 9], { base: st.tread, shade: st.riser, light: st.tread, mat: "stone", faces: (nm) => (nm[1] > 0 ? st.tread : nm[2] < 0 ? st.riser : st.side) }) + L.ashlar((u, v) => [S.x1 + 0.002, v, u], S.zL, 9, 0.0, S.top, 0.34, 0.8, 11, "stone", { op: 0.55 }) + L.ashlar((u, v) => [u, v, S.zL - 0.002], S.x0, S.x1, 0.0, S.top, 0.34, 0.65, 12, "stone", { op: 0.55 }));
  // rail: wood tube 0.065 on turned brass balusters (one per tread), a light streak 15 % of the rail width
  const D = (p) => L.depth(p), rp = railPts.map((p) => [p[0], p[1], p[2]]);
  for (let i = 0; i < S.n + 5; i++) {
    const z = i < S.n ? S.z0 + i * S.run + 0.15 : S.zL + 0.3 + (i - S.n) * 0.3, y0 = i < S.n ? S.rise * (i + 1) : S.top, y1 = railY(z) - 0.0325, p = [-4.7, 0, z];
    let s = L.tube([-4.7, y0, z], [-4.7, y1, z], 0.017, PAL.brass.base, "brass", { cap: "butt", streak: PAL.brass.light });
    for (const f of [0.28, 0.62]) s += L.ell([-4.7, y0 + (y1 - y0) * f, z], 0.03, 0.026, PAL.brass.base, "brass", { w: "prop" });
    s += L.ell([-4.7, y0 + 0.02, z], 0.03, 0.014, PAL.brass.shade, "brass");
    B.put(D(p) - 0.05, s);
  }
  for (let j = 1; j < rp.length; j++) {   // rail in pieces so actors sort into it
    const a = rp[j - 1], b = rp[j], n = Math.max(1, Math.round(Math.hypot(b[2] - a[2]) / 0.6));
    for (let q = 0; q < n; q++) { const p0 = lerp3(a, b, q / n), p1 = lerp3(a, b, (q + 1) / n); B.put(D(lerp3(p0, p1, 0.5)) - 0.1, L.tube(p0, p1, 0.0325, PAL.wood.shade, "wood", { streak: PAL.wood.light, w: "prop" })); }
  }
  for (const p of [[-4.7, 0, 4.5], [-4.7, S.top, 8.6]]) { const y1 = p[1] === 0 ? railY(4.5) + 0.12 : S.top + 0.84; B.put(D(p) - 0.1, L.tube([p[0], p[1], p[2]], [p[0], y1, p[2]], 0.04, PAL.wood.base, "wood", { streak: PAL.wood.light, cap: "butt" }) + L.ell([p[0], y1 + 0.02, p[2]], 0.05, 0.04, PAL.wood.base, "wood")); }
  // sconce (-5.95, 2.05, 4.15): brass plate, arm and cup under a glass globe r 0.10; halo r 3x, wall wash r 7x (CHECK 6)
  const g = [-5.82, 2.14, 4.15], lit = lv.sconce, rg = 0.1;
  let sc = L.ell([-5.97, 2.0, 4.15], 0.018, 0.05, PAL.brass.base, "brass") + L.tube([-5.97, 2.0, 4.15], [-5.84, 2.0, 4.15], 0.012, PAL.brass.base, "brass", { streak: PAL.brass.light });
  sc += L.tube([-5.84, 2.0, 4.15], [-5.82, 2.04, 4.15], 0.016, PAL.brass.shade, "brass") + L.ell([-5.82, 2.04, 4.15], 0.045, 0.02, PAL.brass.base, "brass");
  sc += L.ball(g, rg, mix(PAL.glass.core, PAL.shadow, 0.35 * (1 - lit)), mix(PAL.glass.rim, "#f8dc9c", 0.3), PAL.glass.ln, { emit: true });
  B.put(D(g), sc);
  if (lit > 0.01) { const k = 1 + L.night * 0.5; B.put(D(g) - 0.02, L.halo([-5.9, 2.14, 4.15], 0.7, "#f3d9a6", 0.25 * lit * (1 + L.night * 0.3), 1) + L.halo(g, rg * 3, "#fff1cc", 0.55 * lit * (1 + L.night * 0.3), k)); }
}

function deskCorner(L, B, lv) {
  const W = PAL.wood, wd = { base: W.base, shade: W.shade, light: W.light, mat: "wood", w: "prop" }, Dd = (p) => L.depth(p);
  // ALIGNED TO THE KEYS (Teller desk key, head 0.27 m, heights over the key's floor line): desk top 2.888 H = 0.78 m at her resting hand, seat 1.659 H = 0.448 m, seat depth 1.363 H = 0.368 m, the desk's near end 0.178 m ahead of her origin (x -2.108).
  const DT = 0.78, CS = 0.448;
  // desk (-1.2, 8.0): 1.4 x 0.75, top DT, long side along x, front panel
  const x0 = -1.9, x1 = -0.5, z0 = 7.625, z1 = 8.375;
  let s = L.box([x0, 0, z0], [x1, DT - 0.03, z1], { ...wd, light: W.base });
  s += L.rect((u, v) => [u, v, z0 - 0.002], x0 + 0.1, 0.1, x1 - 0.1, 0.62, W.shade, { mat: "wood", w: "room" }) + L.rect((u, v) => [u, v, z0 - 0.004], x0 + 0.16, 0.16, x1 - 0.16, 0.56, W.base, { mat: "wood", w: 1.2 });
  s += L.box([x0 - 0.03, DT - 0.03, z0 - 0.03], [x1 + 0.03, DT, z1 + 0.03], { ...wd, light: W.top });
  s += L.poly([[x0 - 0.03, DT + 0.0005, z0 - 0.02], [x1 + 0.03, DT + 0.0005, z0 - 0.02], [x1 + 0.03, DT + 0.0005, z0 + 0.1], [x0 - 0.03, DT + 0.0005, z0 + 0.1]], W.top, { w: 0 });   // hard light streak on the top
  for (let i = 0; i < 3; i++) s += L.seg([x0 + 0.1, DT + 0.0008, z0 + 0.12 + i * 0.2], [x1 - 0.2 - i * 0.1, DT + 0.0008, z0 + 0.12 + i * 0.2], W.light, 1.2, { op: 0.8 });   // grain
  B.put(Dd([-1.2, 0.4, 8.0]), s);
  // ink well + files on the desk
  B.put(Dd([-1.2, 0.8, 8.0]) - 0.2, L.box([-0.95, DT, 7.9], [-0.75, DT + 0.02, 8.1], { base: PAL.folder, shade: PAL.box.shade, light: PAL.folder, mat: "box", w: 1.2 }) + L.ell([-0.62, DT + 0.035, 8.2], 0.03, 0.03, PAL.steel.shade, "steel"));
  // chair (-2.139, 0, 8.0) facing +x: seat CS, 0.368 deep (x) x 0.46 wide, slat back to CS + 0.52 on the -x side
  const cx = -2.139, cw = { base: PAL.chair, shade: W.shade, light: W.light, mat: "wood", w: "prop" };
  let c = "";
  for (const [dx, dz] of [[-0.15, -0.2], [-0.15, 0.2], [0.15, -0.2], [0.15, 0.2]]) c += L.box([cx + dx - 0.022, 0, 8 + dz - 0.022], [cx + dx + 0.022, CS - 0.04, 8 + dz + 0.022], cw);
  c += L.box([cx - 0.184, CS - 0.04, 7.77], [cx + 0.184, CS, 8.23], cw);
  for (const dz of [-0.2, 0.2]) c += L.box([cx - 0.184, CS, 8 + dz - 0.022], [cx - 0.144, CS + 0.52, 8 + dz + 0.022], cw);
  for (let i = 0; i < 4; i++) c += L.box([cx - 0.184, CS + 0.1 + i * 0.1, 7.8], [cx - 0.154, CS + 0.16 + i * 0.1, 8.2], cw);
  B.put(Dd([cx, 0.5, 8.0]), c);
  // banker's lamp (-0.7, 0.76, 8.25): brass base + stem, dull green dome; day level 0.3 = pool r 0.35 on the top, no halo
  const lampAt = (p, key) => {
    let l = L.ell([p[0], p[1] + 0.012, p[2]], 0.07, 0.018, PAL.brass.base, "brass") + L.tube([p[0], p[1] + 0.02, p[2]], [p[0], p[1] + 0.2, p[2]], 0.012, PAL.brass.base, "brass", { streak: PAL.brass.light });
    l += L.shape((u, v) => [p[0] + u, p[1] + 0.2 + v, p[2]], [[-0.13, 0], [-0.1, 0.07], [-0.04, 0.11], [0.04, 0.11], [0.1, 0.07], [0.13, 0]], PAL.lampshade.base, { mat: "green", w: "prop" });
    l += L.shape((u, v) => [p[0] + u, p[1] + 0.2 + v, p[2]], [[-0.12, 0.004], [-0.08, 0.06], [-0.03, 0.095], [-0.03, 0.04], [-0.1, 0.0]], PAL.lampshade.light, { w: 0, op: 0.7 });
    B.put(Dd(p) - 0.1, l);
    const lit = lv.desk * (0.3 + 0.7 * L.night);
    if (lit > 0.01) B.put(Dd(p) - 0.12, L.wash(circ3([p[0], p[1] + 0.004, p[2]], [1, 0, 0], [0, 0, 1], 0.35, 14), "#f3d9a6", 0.5 * lit, 0.2) + (L.night > 0.1 ? L.halo([p[0], p[1] + 0.22, p[2]], 0.3, "#fff1cc", 0.5 * lit * L.night, 1.5) : ""));
  };
  lampAt([-0.7, DT, 8.25], 1);
  // framed map on the back wall (-3.0, 1.85), 0.45 x 0.60; side table (1.5, 8.55) 1.1 x 0.5 top 0.74, lamp left, lidded box right
  const mw = (u, v) => [u, v, 8.995];
  B.put(9990, L.rect(mw, -3.225, 1.55, -2.775, 2.15, W.base, { mat: "wood", w: "prop" }) + L.rect(mw, -3.19, 1.59, -2.81, 2.11, PAL.map, { mat: "box", w: 1.2 }) + L.pl([[-3.15, 1.8, 8.99], [-3.05, 1.95, 8.99], [-2.95, 1.85, 8.99], [-2.85, 2.0, 8.99]], "box", 1.2) + L.pl([[-3.12, 1.7, 8.99], [-3.0, 1.75, 8.99], [-2.9, 1.65, 8.99]], "box", 1.2));
  let tb = "";
  for (const [dx, dz] of [[-0.5, -0.2], [-0.5, 0.2], [0.5, -0.2], [0.5, 0.2]]) tb += L.box([1.5 + dx - 0.03, 0, 8.55 + dz - 0.03], [1.5 + dx + 0.03, 0.71, 8.55 + dz + 0.03], wd);
  tb += L.box([0.95, 0.71, 8.3], [2.05, 0.74, 8.8], { ...wd, light: W.top });
  B.put(Dd([1.5, 0.4, 8.55]), tb);
  B.put(Dd([1.9, 0.8, 8.55]) - 0.1, L.box([1.75, 0.74, 8.42], [2.05, 0.9, 8.68], { base: PAL.box.base, shade: PAL.box.shade, light: PAL.box.light, mat: "box" }) + L.box([1.74, 0.89, 8.41], [2.06, 0.95, 8.69], { base: PAL.box.lid, shade: mix(PAL.box.lid, PAL.box.shade, 0.5), light: mix(PAL.box.lid, "#fff6e6", 0.25), mat: "box" }));
  lampAt([1.15, 0.74, 8.55], 2);
}

function counterGroup(L, B, lv) {
  const G = PAL.wainscot, W = PAL.wood, cg = { base: G.base, shade: G.shade, light: G.light, mat: "green", w: "prop" };
  const xs = [-0.3, 0.8, 1.9, 3.0], z0 = 1.9, z1 = 2.5;
  for (let i = 0; i < 3; i++) {
    let s = L.box([xs[i], 0, z0], [xs[i + 1], 1.0, z1], { ...cg, light: G.base });
    const m = (u, v) => [u, v, z0 - 0.002];
    s += L.rect(m, xs[i] + 0.1, 0.12, xs[i + 1] - 0.1, 0.88, G.shade, { mat: "green", w: "room" }) + L.rect(m, xs[i] + 0.16, 0.18, xs[i + 1] - 0.16, 0.82, mix(G.base, G.shade, 0.35), { mat: "green", w: 1.2 });
    s += L.box([xs[i] - (i === 0 ? 0.04 : 0), 1.0, z0 - 0.04], [xs[i + 1] + (i === 2 ? 0.04 : 0), 1.05, z1 + 0.04], { base: W.base, shade: W.shade, light: W.top, mat: "wood", w: "prop" });
    s += L.poly([[xs[i] - (i === 0 ? 0.04 : 0), 1.0505, z0 - 0.03], [xs[i + 1] + (i === 2 ? 0.04 : 0), 1.0505, z0 - 0.03], [xs[i + 1] + (i === 2 ? 0.04 : 0), 1.0505, z0 + 0.09], [xs[i] - (i === 0 ? 0.04 : 0), 1.0505, z0 + 0.09]], W.top, { w: 0 });
    B.put(L.depth([(xs[i] + xs[i + 1]) / 2, 0.5, 2.2]), s);
  }
  // pendant globe 0.30 on a brass rod (1.5, 2.15, 2.4); day level 0.6 = lit glass only (no halo against the window)
  const g = [1.5, 2.15, 2.4], lit = lv.globe * (0.6 + 0.4 * L.night);
  let p = L.tube([1.5, 2.3, 2.4], [1.5, 4.2, 2.4], 0.012, PAL.brass.base, "brass", { streak: PAL.brass.light, cap: "butt" }) + L.ell([1.5, 2.33, 2.4], 0.05, 0.03, PAL.brass.shade, "brass");
  p += L.ball(g, 0.15, mix(PAL.glass.core, PAL.shadow, 0.3 * (1 - lit)), mix(PAL.glass.rim, "#f8dc9c", 0.5), PAL.glass.ln, { emit: true });
  B.put(L.depth(g), p);
  if (L.night > 0.1) B.put(L.depth(g) - 0.02, L.halo(g, 0.45, "#fff1cc", 0.55 * lit * L.night, 1.5) + L.halo([1.5, 2.15, 2.8], 1.05, "#f3d9a6", 0.25 * lit * L.night, 1));
  // banker's lamp on the counter (0.2, 1.05, 2.2) + a stack of files
  let l = L.ell([0.2, 1.062, 2.2], 0.07, 0.018, PAL.brass.base, "brass") + L.tube([0.2, 1.07, 2.2], [0.2, 1.25, 2.2], 0.012, PAL.brass.base, "brass", { streak: PAL.brass.light });
  l += L.shape((u, v) => [0.2 + u, 1.25 + v, 2.2], [[-0.13, 0], [-0.1, 0.07], [-0.04, 0.11], [0.04, 0.11], [0.1, 0.07], [0.13, 0]], PAL.lampshade.base, { mat: "green", w: "prop" });
  B.put(L.depth([0.2, 1.1, 2.2]) - 0.1, l);
  const ll = lv.desk * (0.3 + 0.7 * L.night);
  if (ll > 0.01) B.put(L.depth([0.2, 1.1, 2.2]) - 0.12, L.wash(circ3([0.2, 1.054, 2.2], [1, 0, 0], [0, 0, 1], 0.35, 14), "#f3d9a6", 0.5 * ll, 0.2));
  for (let f = 0; f < 4; f++) B.put(L.depth([2.6, 1.1, 2.2]) - 0.1, L.box([2.45, 1.05 + f * 0.02, 2.1], [2.8, 1.07 + f * 0.02, 2.35], { base: PAL.folder, shade: mix(PAL.folder, PAL.box.shade, 0.4), light: PAL.folder, mat: "box", w: 1.2 }));
}

function lowFiles(L, B) {   // five flat folders 0.35 x 0.25 x 0.02 on shelf 2 at z 6.3 (the low reach pulls these)
  for (let f = 0; f < 5; f++) B.put(L.depth([3.2, 0.6, 6.3]) - 0.3, L.box([3.35 - 0.0, 0.54 + f * 0.02, 6.15], [3.7, 0.56 + f * 0.02, 6.4], { base: PAL.folder, shade: mix(PAL.folder, PAL.box.shade, 0.4), light: mix(PAL.folder, "#fff6e6", 0.3), mat: "box", w: 1.2 }));
}

function shell(L, B, lv) {
  const G = PAL.wainscot, st = PAL.stone, pl = PAL.plaster, fl = PAL.floor;
  // floor: ONE soft gradient, base under the windows, shade toward the camera; tile joints 0.6 m (1.2 px)
  let f = L.poly([[-6, 0, -14], [6, 0, -14], [6, 0, 9], [-6, 0, 9]], L.grad(fl.base, fl.shade, [0, 0, 9], [0, 0, -2]), { w: 0 });
  // tile joints 0.6 m (1.2 px), each line a little different in strength (hash), and a few tiles a touch lighter or darker: stone, not a perfect grid
  for (let i = 0; i <= 20; i++) f += L.seg([-6 + i * 0.6, 0, -14], [-6 + i * 0.6, 0, 9], "tile", "floor", { op: 0.55 + 0.35 * h1(i, 1, 5) });
  for (let j = 0; j <= 38; j++) f += L.seg([-6, 0, 9 - j * 0.6], [6, 0, 9 - j * 0.6], "tile", "floor", { op: 0.55 + 0.35 * h1(j, 2, 5) });
  for (let i = 0; i < 20; i++) for (let j = 0; j < 38; j++) { const r = h1(i, j, 8); if (r > 0.28) continue; const x = -6 + i * 0.6, z = 9 - j * 0.6; if (L.depth([x + 0.3, 0, z - 0.3]) < 0.5) continue;
    f += L.poly([[x, 0.002, z], [x + 0.6, 0.002, z], [x + 0.6, 0.002, z - 0.6], [x, 0.002, z - 0.6]], r < 0.14 ? "#ffffff" : PAL.shadow, { w: 0, op: r < 0.14 ? 0.07 : 0.045 }); }
  B.put(1e4, f);
  // back wall: plaster gradient (base at 1.5 m, shade at the ceiling) over a grey-green framed wainscot 1.1 m
  const mb = (u, v) => [u, v, 9];
  let b = L.rect(mb, -6, 1.1, 6, 4.2, L.grad(pl.base, pl.shade, [0, 1.5, 9], [0, 4.2, 9]), { w: 0, back: "back" });
  b += L.rect(mb, -6, 0, 6, 1.1, G.base, { w: 0, back: "back" });
  for (let x = -6; x < 6; x += 1.2) b += L.rect(mb, x + 0.14, 0.2, x + 1.06, 0.95, mix(G.base, G.shade, 0.4), { mat: "green", w: "room", back: "back" }) + L.seg([x + 0.14, 0.95, 9], [x + 1.06, 0.95, 9], G.light, 1.2, { back: "back" });
  b += L.rect(mb, -6, 1.08, 6, 1.14, G.light, { mat: "green", w: "room", back: "back" }) + L.rect(mb, -6, 0, 6, 0.12, G.shade, { mat: "green", w: "room", back: "back" });
  b += L.seg([-6, 4.0, 9], [6, 4.0, 9], "wall", 1.2, { back: "back" });
  B.put(9999, b);
  // left wall at the stair: ashlar stone, no wainscot, blocks 0.9 x 0.45, plinth 0.5
  const ml = (u, v) => [-6, v, u];
  let w = L.rect(ml, -14, 0.5, 9, 4.2, L.grad(st.base, st.shade, [-6, 1.5, 5], [-6, 4.2, 5]), { w: 0, back: "back" }) + L.rect(ml, -14, 0, 9, 0.5, mix(st.base, st.shade, 0.5), { mat: "stone", w: "room", back: "back" });
  w += L.ashlar(ml, -14, 9, 0.5, 4.0, 0.45, 0.9, 7, "stone", { back: "back", op: 0.6 });
  w += L.seg([-6, 4.0, 0], [-6, 4.0, 9], "stone", 1.2, { back: "back" }) + L.wash([[-6, 0, 7.8], [-6, 4.2, 7.8], [-6, 4.2, 9], [-6, 0, 9]], PAL.shadow, 0.12, 0.5, "multiply");
  B.put(9998, w);
  // ceiling: three plaster beams across and a cornice round the back and left walls, so the top of the frame is a ceiling, not a blank plane
  const pb = { base: pl.base, shade: pl.shade, light: pl.light, mat: "wall", back: "back" };
  let ce = "";
  for (const z of [1.2, 4.2, 7.2]) ce += L.box([-6, 3.92, z - 0.16], [6, 4.2, z + 0.16], pb);
  ce += L.box([-6, 3.98, 8.86], [6, 4.2, 9], pb) + L.box([-6, 3.98, -14], [-5.86, 4.2, 9], pb);
  B.put(9996.9, ce);
  // pilaster on the stair wall (plinth, shaft, capital) left of the sconce, as on the sheet
  const sw = { base: st.base, shade: st.shade, light: st.light, mat: "stone", back: "back" };
  B.put(9995, L.box([-6, 0, 3.0], [-5.86, 0.5, 3.74], sw) + L.box([-6, 0.5, 3.06], [-5.9, 3.9, 3.68], sw) + L.box([-6, 3.9, 3.0], [-5.86, 4.0, 3.74], sw));
  // right wall + a soft corner shade on the back wall's ends
  B.put(9997, L.poly([[-6, 4.2, -14], [6, 4.2, -14], [6, 4.2, 9], [-6, 4.2, 9]], L.grad(mix(pl.base, pl.shade, 0.5), mix(pl.base, pl.shade, 0.9), [0, 4.2, 9], [0, 4.2, -6]), { w: 0, back: "back" }) + L.poly([[6, 0, -14], [6, 0, 9], [6, 4.2, 9], [6, 4.2, -14]], PAL.plaster.base, { w: 0, back: "back" }) + L.poly([[6, 0, -14], [6, 0, 9], [6, 1.1, 9], [6, 1.1, -14]], G.base, { w: 0, back: "back" }));
  B.put(9996, L.wash([[5, 0, 9], [6, 0, 9], [6, 4.2, 9], [5, 4.2, 9]], PAL.shadow, 0.1, 0.5, "multiply") + L.wash([[-6, 0, 9], [-5.0, 0, 9], [-5.0, 4.2, 9], [-6, 4.2, 9]], PAL.shadow, 0.1, 0.5, "multiply"));
  // arched windows: back wall x -1.5, 1.5, 4.5 (sill 1.2, springing 2.7, w 1.8); left wall z 6.0 (sill 2.0, top 4.0 -> springing 3.1)
  [-1.5, 1.5, 4.5].forEach((cu, i) => windowOn(L, B, mb, cu, 1.8, 1.2, 2.7, i + 1, 9990, { wash: true, day: lv.day }));
  windowOn(L, B, ml, 6.0, 1.8, 2.0, 3.1, 7, 9991, {});
  // door 0.9 x 2.05 on the back wall at the landing x -5.75..-4.85
  const dm = (u, v) => [u, v, 8.99];
  let d = L.rect(dm, -5.82, STAIR.top, -4.78, STAIR.top + 2.12, PAL.wood.shade, { mat: "wood", w: "room", back: "back" }) + L.rect(dm, -5.75, STAIR.top, -4.85, STAIR.top + 2.05, PAL.wood.base, { mat: "wood", w: "room", back: "back" });
  for (const [a, c] of [[1.5, 2.3], [2.45, 3.3]]) d += L.rect(dm, -5.65, a, -4.95, c, mix(PAL.wood.base, PAL.wood.shade, 0.4), { mat: "wood", w: 1.2, back: "back" });
  d += L.ell([-5.0, 2.4, 8.98], 0.025, 0.025, PAL.brass.base, "brass");
  B.put(9992, d);
}

function hallDraw(K, t, o = {}) {
  resetIds(); const lv = lights(o), night = clamp((1 - lv.day) / 0.65), L = kit(K, { night }), B = bin(K);
  shell(L, B, lv); stairs(L, B, lv); deskCorner(L, B, lv); counterGroup(L, B, lv); shelving(L, B, lv); lowFiles(L, B);
  return finish(K, t, o, L, B);
}

// ------------------------------------------------------------------------------------------------------------------ STREET
// Round 2 (9 Dec 2026): the layout follows the umbrella-walk panel of the sheet (MG panel 1030,85,485x540), measured in panel px against the walker (420 px tall):
// stone facade LEFT, receding from the left edge to a corner a third across the frame; the walker passes in front on the pavement; a lamp 8.6 m behind him mid-right;
// trees at 17-23 m; the square beyond with a lit ground-floor row at 27 m and pale towers in mist at 48 m. The camera looks along +z, turned 9.5 deg toward -x (the facade's
// vanishing point lands right of centre, as on the panel); the facade stands on x = XW (its face looks toward +x, the walk line), windows every BAY m along z.
const SQ = { XW: -4.1, WZ: 9.4, BAY: 2.95, Z0: 0, ZC: 15.2, TOP: 4.45, ZM: 62 };
const gpt = (K, sx, sy) => {   // the ground (y = 0) point under a pixel of K
  const a = (sx - 540) / K.f3, b = -(sy - 960) / K.f3, d = [0, 1, 2].map((i) => K.f[i] + K.r[i] * a + K.u[i] * b), s = -K.C[1] / d[1];
  return [K.C[0] + d[0] * s, 0, K.C[2] + d[2] * s];
};
function streetLayout() {
  const KS = camOf("rain-street", "street"), at = (sx, sy) => gpt(KS, sx, sy);
  const wins = []; for (let k = -3; k <= 1; k++) wins.push(SQ.WZ + SQ.BAY * k);
  return { ...SQ, wins, lamp: at(900, 1205), lamps: [[...at(1000, 1118), 2.55, 0.55], [...at(668, 1110), 2.55, 0.55]],
    trees: [[...at(755, 1147), 3.3, 0], [...at(1047, 1154), 4.5, 1], [...at(600, 1118), 2.8, 2], [...at(1290, 1128), 4.0, 3]] };
}
const rainTilt = Math.tan(10 * Math.PI / 180);
// street rain: thin light streaks 10 deg off vertical, sparse against the sky, denser and brighter in front of the dark facade (a clip), deterministic from t
function streetRain(t, K, facadeClip) {
  const W = 1080, H = 1920, sc = K.f3 / 2376, ins = !!K.insert, dn = ins ? 1.8 : 1, wd = ins ? 1.35 : 1, drop = (i, len, sp, seed) => { const per = H + len, y = ((((h1(i, seed) * per + t * sp) % per) + per) % per) - len, x = h1(i, seed, 3) * (W + 260) - 40; return `M${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}l${Math.round(-len * rainTilt * 10) / 10},${Math.round(len * 10) / 10}`; };
  let a = "", b = "", c = "", e = "";
  for (let i = 0; i < Math.round(70 * dn); i++) a += drop(i, (90 + h1(i, 7) * 90) * sc, 1500 + h1(i, 9) * 500, 11);
  for (let i = 0; i < Math.round(26 * dn); i++) b += drop(i, (150 + h1(i, 7) * 110) * sc, 2300 + h1(i, 9) * 500, 12);
  for (let i = 0; i < Math.round(90 * dn); i++) c += drop(i, (50 + h1(i, 7) * 50) * sc, 1100 + h1(i, 9) * 400, 13);
  for (let i = 0; i < 60; i++) e += drop(i, (80 + h1(i, 7) * 80) * sc, 1600 + h1(i, 9) * 400, 14);
  return `<g fill="none" stroke-linecap="round"><path d="${c}" stroke="#e6ebf0" stroke-width="${wd}" stroke-opacity="0.18"/><path d="${a}" stroke="#eef1f5" stroke-width="${1.3 * wd}" stroke-opacity="0.36"/><path d="${b}" stroke="#f3f5f8" stroke-width="${2 * wd}" stroke-opacity="0.44"/>${facadeClip ? `<g clip-path="url(#${facadeClip})"><path d="${e}" stroke="#f4f4f6" stroke-width="1.5" stroke-opacity="0.5"/></g>` : ""}</g>`;
}
function streetDraw(K, t, o = {}) {
  resetIds(); const lv = lights(o), night = clamp((1 - lv.day) / 0.65), L = kit(K, { night, haze: PAL.haze }), B = bin(K), F = PAL.facade, rain = o.rain ?? 1;
  const { XW, WZ, BAY, Z0, ZC, TOP, ZM, wins, lamp, lamps, trees: allTrees } = streetLayout(), lit = lv.windows, ins = !!L.ins, AIR = PAL.haze, trees = allTrees.filter((tr) => !ins || tr[4] % 2 === 1).map((tr) => (ins ? [tr[0], tr[1], tr[2], tr[3] * 1.3, tr[4]] : tr));   // the hand insert keeps the two right-hand trees and drops the near lamp (it would be a giant blur)
  const bl = (s) => (ins ? `<g filter="url(#bk)">${s}</g>` : s);
  L.defs += `<filter id="bk" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter><filter id="tb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${ins ? 2 : 1.1}"/></filter>`;
  const mf = (u, v) => [XW, v, u];   // a point on the facade plane: u = z along the street, v = height
  const stoneLn = mix(F.base, "#5e4f46", 0.62);
  // ---- the facade: warm grey ashlar, plinth, tall arched windows lit from inside, cornice + parapet; a wall of 5 bays, ending at the corner ZC
  const facadeOutline = [mf(Z0, 0), mf(ZC, 0), mf(ZC, TOP), mf(Z0, TOP)].map((p) => p);
  const facade = (Lk, refl) => {
    let s = Lk.rect(mf, Z0, 0, ZC, TOP, Lk.grad(mix(F.lit, F.base, 0.15), mix(F.base, F.foot, 0.55), mf(0, TOP), mf(0, 0)), { w: 0 });
    s += Lk.ashlar(mf, Z0, ZC, 1.0, 3.7, 0.45, 1.1, 21, stoneLn, { op: 0.6 });
    s += Lk.rect(mf, Z0, 0, ZC, 1.0, mix(F.foot, "#8e8078", 0.3), { mat: stoneLn, w: "room" }) + Lk.ashlar(mf, Z0, ZC, 0, 1.0, 0.33, 0.95, 22, stoneLn, { op: 0.6 });   // plinth, rusticated
    s += Lk.rect(mf, Z0, 1.0, ZC, 1.06, mix(F.lit, "#fff6e6", 0.2), { mat: stoneLn, w: "room" });   // plinth cap
    s += Lk.rect(mf, Z0, 3.72, ZC, 4.0, mix(F.lit, "#fff6e6", 0.18), { mat: stoneLn, w: "room" }) + Lk.rect(mf, Z0, 4.0, ZC, 4.06, mix(F.base, "#4a3c34", 0.3), { w: 0, op: 0.5 });   // cornice + its shadow line
    s += Lk.rect(mf, Z0, 4.06, ZC, TOP, mix(F.base, F.lit, 0.35), { mat: stoneLn, w: "room" }) + Lk.rect(mf, Z0, TOP - 0.1, ZC, TOP, mix(F.lit, "#fff6e6", 0.25), { mat: stoneLn, w: "room" });   // parapet
    for (let u = Z0 + 0.4; u < ZC; u += 0.9) s += Lk.rect(mf, u, 4.1, u + 0.12, TOP - 0.12, mix(F.base, F.lit, 0.15), { w: 0, op: 0.5 });   // balusters, flat
    for (const cu of wins) {
      if (cu > ZC - 0.7) continue;
      s += Lk.rect(mf, cu + BAY / 2 - 0.2, 1.06, cu + BAY / 2 + 0.2, 3.72, Lk.grad(mix(F.lit, "#fff6e6", 0.1), mix(F.base, "#7f6d62", 0.3), mf(cu + BAY / 2 - 0.2, 2), mf(cu + BAY / 2 + 0.2, 2)), { mat: stoneLn, w: "room" });   // pilaster between bays, shaded on its far side
      s += Lk.shape(mf, ARCH(cu, 1.5, 1.08, 2.85, 12), mix(F.lit, F.base, 0.3), { mat: stoneLn, w: "room" });   // archivolt surround
      s += Lk.shape(mf, ARCH(cu, 1.18, 1.18, 2.85, 12), Lk.grad(mix(PAL.amber, "#8a7a74", 0.3 * (1 - lit)), mix(PAL.amberGlow, PAL.amber, 0.3), mf(cu, 3.5), mf(cu, 1.18)), { mat: PAL.iron.base, w: "room", emit: true });   // lit glass
      for (const [a, b] of [[[cu, 1.18], [cu, 3.45]], [[cu - 0.59, 2.2], [cu + 0.59, 2.2]], [[cu - 0.59, 2.85], [cu + 0.59, 2.85]], [[cu - 0.3, 1.18], [cu - 0.3, 2.85]], [[cu + 0.3, 1.18], [cu + 0.3, 2.85]]]) s += Lk.seg(mf(...a), mf(...b), PAL.iron.shade, "room", { op: 0.8 });
      s += Lk.rect(mf, cu - 0.8, 1.02, cu + 0.8, 1.14, mix(F.lit, "#fff6e6", 0.2), { mat: stoneLn, w: "room" });   // sill
    }
    return s;
  };
  // ---- a street lamp (cast iron: flared foot, tapered post, collar, lantern with a lit glass, cap, finial)
  const ib = PAL.iron.base, is = PAL.iron.shade;
  const lampAt = (Lk, [LX, , LZ, h = 2.55], back, glow = 1) => {
    const k = h / 2.55, bk = { mat: "iron", w: "prop", back };
    let s = Lk.shape((u, v) => [LX + u * k, v * k, LZ], [[-0.21, 0], [0.21, 0], [0.14, 0.1], [0.07, 0.4], [-0.07, 0.4], [-0.14, 0.1]], ib, bk);
    s += Lk.tube([LX, 0.38 * k, LZ], [LX, 1.95 * k, LZ], 0.045 * k, ib, "iron", { cap: "butt", back, streak: mix(ib, "#fff6e6", 0.25) }) + Lk.ell([LX, 0.62 * k, LZ], 0.07 * k, 0.04 * k, is, "iron", { back }) + Lk.ell([LX, 1.9 * k, LZ], 0.065 * k, 0.03 * k, is, "iron", { back });
    s += Lk.shape((u, v) => [LX + u * k, (1.95 + v) * k, LZ], [[-0.1, 0], [0.1, 0], [0.16, 0.42], [-0.16, 0.42]], Lk.grad(mix(PAL.glass.core, PAL.amber, 0.3 * (1 - glow)), mix(PAL.amber, PAL.amberGlow, 0.55), [LX, 2.37 * k, LZ], [LX, 1.95 * k, LZ]), { ...bk, emit: true });
    s += Lk.seg([LX, 1.95 * k, LZ], [LX, 2.37 * k, LZ], "iron", "room", { back }) + Lk.shape((u, v) => [LX + u * k, (2.37 + v) * k, LZ], [[-0.2, 0], [0.2, 0], [0.04, 0.11], [-0.04, 0.11]], ib, bk) + Lk.ell([LX, 2.52 * k, LZ], 0.028 * k, 0.028 * k, ib, "iron", { back });
    return s;
  };
  // ---- trees: slender dark trunk, a few branches, a crown of overlapping rounded masses (lighter top-left), melting into the mist with distance; no lines
  const dk = (c) => (L.ins ? mix(c, "#34402c", 0.3) : c), leafL = dk("#748160"), leafM = dk("#5f6a4e"), leafD = dk("#4f5a43"), bark = "#5a554f";
  const treeAt = (Lk, [tx, , tz, h, sd], back, crown = true) => {
    let s = Lk.tube([tx, 0, tz], [tx + 0.02 * h, 0.55 * h, tz], 0.012 * h + 0.025, bark, bark, { cap: "butt", back, w: 0 });
    for (const [bx, by] of [[-0.17, 0.66], [0.19, 0.7], [0.02, 0.82]]) s += Lk.tube([tx + 0.02 * h, 0.42 * h, tz], [tx + bx * h, by * h, tz], 0.006 * h + 0.012, bark, bark, { cap: "butt", back, w: 0 });
    if (!crown) return s;
    const cy = 0.74 * h, rx = 0.27 * h, ry = 0.2 * h, masses = [];
    for (let j = 0; j < 13; j++) { const a = (j / 13) * 6.283 + h1(sd, j) * 0.45, u = 0.5 + 0.42 * h1(sd, j, 1); masses.push([Math.cos(a) * u * rx, cy + Math.sin(a) * u * ry, 0.13 * h * (0.8 + 0.45 * h1(sd, j, 2)), 0.1 * h * (0.8 + 0.45 * h1(sd, j, 3)), Math.cos(a), Math.sin(a)]); }
    masses.push([0, cy, 0.24 * h, 0.16 * h, 0, 0]);
    masses.sort((a, b) => a[1] - b[1]);
    let cr = "";
    for (const [dx, y, mrx, mry] of masses) cr += Lk.ell([tx + dx, y, tz], mrx, mry, leafD, null, { back });
    for (const [dx, y, mrx, mry, ca, sa] of masses) cr += Lk.ell([tx + dx * 0.92 - 0.01 * h, y + 0.02 * h, tz], mrx * 0.82, mry * 0.74, mix(leafM, leafL, clamp(0.3 + 0.55 * (-ca * 0.6 + sa * 0.8), 0, 1)), null, { back });
    for (let j = 0; j < 34; j++) { const a = h1(sd, j, 4) * 6.283, u = 0.35 + 0.75 * h1(sd, j, 5), px = Math.cos(a) * u * rx, py = Math.sin(a) * u * ry, hi = -px / rx * 0.5 + py / ry * 0.6 > 0.1;
      cr += Lk.ell([tx + px, cy + py, tz], 0.036 * h * (0.8 + h1(sd, j, 6) * 0.6), 0.026 * h * (0.8 + h1(sd, j, 7) * 0.6), hi ? leafL : j % 3 ? leafM : leafD, null, { back, op: 0.85 }); }
    return s + `<g filter="url(#tb)">${cr}</g>`;
  };
  // ---- the square: a ground-floor row at ZM with lit windows, drawn into the reflection too
  const ec = (c) => (night ? mix(c, DUSK_SKY, 0.55 * night) : c);   // far layers are sky-like: at dusk they follow the (unmultiplied) sky
  const mrow = (Lk) => {   // the far side of the square, 62 m away: a long low block with two rows of small lit windows, at the horizon
    const mz = (u, v) => [u, v, ZM], base = ec(PAL.haveFar);
    let s = Lk.rect(mz, -16, 0, 9, 7.2, Lk.grad(mix(base, "#d0cfd6", 0.3), mix(base, "#b4b2b8", 0.1), mz(0, 7.2), mz(0, 0)), { w: 0, back: "far", emit: true });
    s += Lk.rect(mz, -16, 3.0, 9, 3.15, mix(base, "#d7d6db", 0.4), { w: 0, back: "far", op: 0.8, emit: true });
    for (let i = 0; i < 20; i++) for (const [v, rowOn] of [[0.55, 0.12], [3.5, 0.3]]) { const u = -15 + i * 1.2, on = h1(i, v * 7) > rowOn; if (!on || (ins && (v > 1 || u < -4))) continue;
      s += Lk.rect(mz, u, v, u + 0.7, v + 1.5, mix(PAL.amber, AIR, 0.3 + 0.2 * (1 - lit)), { w: 0, emit: true, back: "far", op: ins ? 0.6 : 0.8 }); }
    return s;
  };
  const verticals = (Lk, refl) => {
    let s = "";
    trees.filter((tr) => tr[4] >= 2).forEach((tr) => { s += treeAt(Lk, tr, "far", !refl); });
    for (const lp of lamps) s += lampAt(Lk, lp, "far", lv.lamp);
    trees.filter((tr) => tr[4] < 2).forEach((tr) => { s += treeAt(Lk, tr, "mid", !refl); });
    return s + facade(Lk, refl) + (ins ? "" : lampAt(Lk, [...lamp, 2.35], 0, lv.lamp));
  };
  // ---- sky and far buildings as pale silhouettes in the mist (48 m)
  const skyTop = mix(PAL.skyTop, DUSK_SKY, night * 0.7), skyLow = mix(PAL.skyLow, DUSK_SKY, night * 0.7);
  const hz = L.pj([K.C[0] + K.f[0] * 500, K.C[1], K.C[2] + K.f[2] * 500]), hy = hz ? hz[1] : 900;
  L.defs += `<linearGradient id="skyg" gradientUnits="userSpaceOnUse" x1="0" y1="${Math.round(hy)}" x2="0" y2="${Math.round(Math.max(-300, hy - 1300))}"><stop offset="0" stop-color="${L.c(skyLow, 0, 0, true)}"/><stop offset="1" stop-color="${L.c(skyTop, 0, 0, true)}"/></linearGradient>`;
  let bg = `<rect x="0" y="-100" width="1080" height="2100" fill="url(#skyg)"/>`;
  const ZF = 48, tw = (x0, x1, h, roof = 0, cols = 0) => {   // a tower at z 48: x range, height, optional roof step + turret, lit windows
    const c0 = ec(mix(PAL.haveFar, "#c4b8b4", 0.5)), c1 = ec(mix(PAL.haveFar, "#b4aaa8", 0.3));
    let s = L.poly([[x0, 0, ZF], [x1, 0, ZF], [x1, h, ZF], [x0, h, ZF]], L.grad(mix(c0, "#c9ccd6", 0.15), c1, [x0, h, ZF], [x0, 0, ZF]), { w: 0, back: "far", emit: true });
    if (roof) { const m = (x0 + x1) / 2, w = (x1 - x0) * 0.3; s += L.poly([[m - w, h, ZF], [m + w, h, ZF], [m + w * 0.85, h + roof, ZF], [m - w * 0.85, h + roof, ZF]], c0, { w: 0, back: "far", emit: true }) + L.poly([[m + w * 0.4, h + roof, ZF], [m + w * 0.55, h + roof, ZF], [m + w * 0.55, h + roof + 2.2, ZF], [m + w * 0.4, h + roof + 2.2, ZF]], c0, { w: 0, back: "far", emit: true }); }
    for (let q = 0; q < cols; q++) { const u = x0 + 0.9 + (q % 3) * (x1 - x0 - 1.6) / 3, v = 1.6 + Math.floor(q / 3) * 2.8 + h1(x0, q) * 0.5; if (h1(x0, q, 4) > 0.75) continue; s += L.poly([[u, v, ZF - 0.1], [u + 0.8, v, ZF - 0.1], [u + 0.8, v + 1.3, ZF - 0.1], [u, v + 1.3, ZF - 0.1]], mix(PAL.amber, AIR, 0.5), { w: 0, emit: true, op: 0.55 * lit }); }
    return s;
  };
  bg += mrow(L) + tw(-10.6, -8.2, 9.4, 0, 3) + tw(-2.6, 2.0, 9.2, 2.6, 7) + tw(4.6, 9.4, 8, 0, 5) + tw(-18, -12, 7, 0, 4);
  B.put(1e5, bl(bg));
  // ---- ground: wet flagstones 0.8 x 0.5 (staggered), cool light grey, joints soft; sky-pale puddles; light sheen
  const jc = mix(PAL.flagNear, "#4a4452", 0.3), GX0 = -10, GX1 = 22, GZ0 = -8, GZ1 = 400;
  let gr = L.poly([[GX0 - 30, 0, GZ0], [GX1 + 30, 0, GZ0], [GX1 + 30, 0, GZ1], [GX0 - 30, 0, GZ1]], L.grad(PAL.flagNear, mix(PAL.flagFar, AIR, 0.5), [0, 0, -3], [0, 0, 60]), { w: 0, back: 0 });
  if (!ins) {
    for (let zi = 0; zi < 56; zi++) { const z = GZ0 + zi * 0.5; if (z > 24) break; gr += L.seg([GX0, 0, z], [GX1, 0, z], jc, "floor", { op: 0.4 + 0.25 * h1(zi, 3, 1) }); }
    for (let zi = 0; zi < 64; zi++) { const z = GZ0 + zi * 0.5; if (z > 24) break; for (let xi = 0; xi < 42; xi++) { const x = GX0 + xi * 0.8 + (zi % 2) * 0.4 + (h1(zi, xi, 2) - 0.5) * 0.04, q = L.pj([x, 0, z + 0.25]); if (!q || q[0] < -60 || q[0] > 1140) continue; gr += L.seg([x, 0, z], [x, 0, z + 0.5], jc, "floor", { op: 0.4 + 0.25 * h1(zi, xi, 3) }); } }
  }
  for (let i = 0; i < 30; i++) {   // puddles: pale sky patches, flat ellipses, some with a ripple-dash highlight
    const x = -5 + h1(i, 1) * 13, z = -3.5 + h1(i, 2) * 26, rx = 0.5 + h1(i, 3) * 1.3 + z * 0.03, rz = 0.18 + h1(i, 4) * 0.35 + z * 0.01;
    gr += L.poly(circ3([x, 0.003, z], [1, 0, 0], [0, 0, 1], rx, 20, rz), "#dfe4ee", { w: 0, op: 0.1 + 0.1 * h1(i, 5), blend: "screen" });
  }
  let pt = "";
  for (let i = 0; i < 16; i++) { const x = -5 + h1(i, 11) * 12, z = -3 + h1(i, 12) * 22, rx = 0.7 + h1(i, 13) * 1.6, rz = 0.25 + h1(i, 14) * 0.5; pt += L.poly(circ3([x, 0.003, z], [1, 0, 0], [0, 0, 1], rx, 18, rz), "#5a5d6c", { w: 0, op: 0.12 + 0.1 * h1(i, 15) }); }
  gr += `<g filter="url(#rg)">${pt}</g>`;
  if (!ins) for (let i = 0; i < 150; i++) { const x = -6 + h1(i, 21) * 15, z = -3.5 + h1(i, 22) ** 1.5 * 22, ln = 0.25 + h1(i, 23) * 0.8; gr += L.seg([x, 0.004, z], [x + ln, 0.004, z], "#eef2f7", 1.1, { op: 0.16 + 0.22 * h1(i, 24) }); }
  gr += L.wash([[-6, 0.002, -3], [10, 0.002, -3], [10, 0.002, 8], [-6, 0.002, 8]], "#fff6e6", 0.07, 1.5);
  B.put(9999, bl(gr));
  // ---- wet reflection: a soft dark mirrored copy of what stands on the ground; warm tapered streaks of short ripple dashes under the lit windows, the lamp and the far row
  const LR = kit(K, { night, haze: PAL.haze, flipY: true }), refl = verticals(LR, true), gid = L.clipOf([[-60, 0, -8], [60, 0, -8], [60, 0, 400], [-60, 0, 400]]);
  L.defs += LR.defs + `<filter id="rf" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.6 11"/></filter><filter id="rd" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="2.4 0.7"/></filter><filter id="rg" x="-40%" y="-5%" width="180%" height="110%"><feGaussianBlur stdDeviation="9 5"/></filter>`;
  // a column of dashes under a source at world (x, z): y0..y1 = the mirrored span (m), half width hx / hz (m), colour, opacity; bright near the source, fading down
  const column = (x, z, y0, y1, hx, hz, col, op, seed, glowOp = 0.22) => {
    const a = proj(K, [x, -y0, z]), b = proj(K, [x, -y1, z]); if (!a || !b) return "";
    const wl = proj(K, [x - hx, -y0, z - hz]), wr = proj(K, [x + hx, -y0, z + hz]), hw = Math.abs(wr[0] - wl[0]) / 2, cx0 = a[0], N = Math.max(3, Math.round(Math.abs(b[1] - a[1]) / 10));
    if (cx0 < -300 || cx0 > 1380) return "";
    let d = "", g = "";
    for (let i = 0; i < N; i++) {
      const s = i / N, q = proj(K, [x, -(y0 + (y1 - y0) * s), z]), fw = (1 - s) ** 1.25, h = h1(seed, i, 1); if (h < 0.28 + 0.35 * s) continue;
      const w = hw * (0.55 + 0.6 * h1(seed, i, 2)) * (1 - 0.2 * s), xx = q[0] + (h1(seed, i, 3) - 0.5) * hw * 0.4 - w, th = 2.5 + 3.5 * h1(seed, i, 4);
      d += `<rect x="${xx.toFixed(1)}" y="${(q[1] - th / 2).toFixed(1)}" width="${(2 * w).toFixed(1)}" height="${th.toFixed(1)}" fill-opacity="${(op * fw * (0.55 + 0.45 * h1(seed, i, 5))).toFixed(2)}"/>`;
    }
    const gh = b[1] - a[1], gid2 = uid("rgd");
    L.defs += `<linearGradient id="${gid2}" gradientUnits="userSpaceOnUse" x1="0" y1="${a[1].toFixed(1)}" x2="0" y2="${b[1].toFixed(1)}"><stop offset="0" stop-color="${L.c(col, 0, 0, true)}" stop-opacity="${glowOp * op}"/><stop offset="0.6" stop-color="${L.c(col, 0, 0, true)}" stop-opacity="${(glowOp * op * 0.25).toFixed(3)}"/><stop offset="1" stop-color="${L.c(col, 0, 0, true)}" stop-opacity="0"/></linearGradient>`;
    g = `<rect x="${(cx0 - hw * 0.9).toFixed(1)}" y="${a[1].toFixed(1)}" width="${(hw * 1.8).toFixed(1)}" height="${gh.toFixed(1)}" fill="url(#${gid2})" filter="url(#rg)"/>`;
    return `<g style="mix-blend-mode:screen">${g}<g fill="${L.c(col, 0, 0, true)}" filter="url(#rd)">${d}</g></g>`;
  };
  let streaks = "";
  wins.forEach((cu, i) => { if (cu > ZC - 0.7) return; streaks += column(XW, cu, 1.2, 3.0, 0.1, 0.5, PAL.amber, 1.0 * lit, 40 + i, 0.42); });
  streaks += column(lamp[0], lamp[2], 0.12, 1.5, 0.15, 0, "#fff0cc", 0.85 * lv.lamp, 78, 0.18);
  for (let i = 0; i < 20; i++) { const u = -14.65 + i * 1.2; if (h1(i, 3.85) > 0.12 && u > -9) streaks += column(u, ZM, 0.5, 1.8, 0.3, 0, PAL.amber, 0.5 * lit, 90 + i, 0.2); }
  const lq = L.pj(lamp), lk = L.k(lamp);   // the lamp post mirrored: a soft dark column under the foot
  const post = lq ? `<rect x="${(lq[0] - 0.05 * lk).toFixed(1)}" y="${(lq[1] + 2).toFixed(1)}" width="${(0.1 * lk).toFixed(1)}" height="${(1.15 * lk).toFixed(1)}" fill="${L.c(is, 0, 0)}" opacity="0.4" filter="url(#rg)"/>` : "";
  B.put(9998, `<g clip-path="url(#${gid})"><g opacity="0.2" filter="url(#rf)">${refl}</g>${post}${streaks}</g>`);
  // ---- the real things, then the mist toward the corner and the glow of the windows on the wall
  const facadeClip = L.clipOf(facadeOutline);
  B.put(9990, bl(verticals(L, false) + `<defs><linearGradient id="mistx" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="420" y2="0"><stop offset="0" stop-color="${L.c(AIR, 0, 0)}" stop-opacity="0"/><stop offset="1" stop-color="${L.c(AIR, 0, 0)}" stop-opacity="0.42"/></linearGradient></defs>${facadeClip ? `<g clip-path="url(#${facadeClip})"><rect x="0" y="0" width="1080" height="1920" fill="url(#mistx)"/></g>` : ""}`));
  const lg = [lamp[0], 2.3, lamp[2]];
  if (!ins) B.put(L.depth(lg) - 0.01, bl(L.halo(lg, 2.3, "#fff1cc", 0.6 * lv.lamp * (0.75 + night * 0.5), 1) + L.halo([lamp[0], 0.02, lamp[2]], 2.4, "#f3d9a6", 0.2 * lv.lamp, 1)));
  for (const cu of wins) if (cu < ZC - 0.7) B.put(9989, bl(L.halo([XW + 0.05, 2.1, cu], 1.7, PAL.amber, 0.2 * lit, 1)));
  // ---- a loose spray of single leaves on a thin branch, top left, foreground (not in the hand inserts)
  if (!ins) {
    const sw = Math.sin(t * 0.9) * 0.6, leaf = (x, y, a, s, col) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a + sw * 0.8).toFixed(1)}) scale(${s * 1.5})"><path d="M0,0C16,-8 24,-30 0,-74C-24,-30 -16,-8 0,0Z M0,0L0,-70" fill="${L.c(col, 0, 0)}" stroke="${L.c("#4a4230", 0, 0)}" stroke-width="1.2" stroke-opacity="0.5"/><path d="M0,-8L0,-62" stroke="${L.c("#b8b27a", 0, 0)}" stroke-width="1.2" stroke-opacity="0.35" fill="none"/></g>`;
    let br = `<path d="M-30,440C90,425 220,405 360,372M150,420C175,445 200,470 215,505M270,392C300,420 330,430 352,462M90,432C70,470 60,500 40,540" fill="none" stroke="${L.c("#4c4231", 0, 0)}" stroke-width="5" stroke-linecap="round"/>`;
    const cols = ["#7d7a4f", "#6b6741", "#8c8858", "#5d5937"];
    [[40, 436, 200, 1.1], [95, 428, 150, 1.0], [150, 420, 120, 0.9], [215, 408, 160, 1.15], [260, 398, 100, 0.95], [310, 382, 135, 1.05], [352, 372, 70, 0.9], [210, 505, 175, 1.0], [352, 462, 125, 0.85], [40, 540, 190, 0.9], [60, 500, 215, 0.8], [190, 450, 145, 0.75], [120, 424, 40, 0.7], [290, 392, 205, 0.8], [330, 428, 160, 0.75], [20, 436, 130, 0.9], [60, 452, 170, 0.95], [130, 440, 195, 0.85], [175, 430, 130, 0.9], [235, 415, 215, 0.8], [25, 480, 205, 1.0], [100, 470, 160, 0.8], [15, 600, 180, 0.9], [330, 396, 190, 0.7], [380, 380, 120, 0.75]].forEach(([x, y, a, s], j) => { br += leaf(x, y, a, s, cols[j % 4]); });
    B.put(0.5, br);
  }
  // ---- ripple rings on the wet ground (8, 0.4 s each), a faint ring round the lamp foot, rain; actors (the walker): a soft dark reflection smudge under each
  let rp = L.ripples(t, { x0: -3, x1: 5, z0: -2.5, z1: 2 });
  const lc = circ3([lamp[0], 0.004, lamp[2]], [1, 0, 0], [0, 0, 1], 0.95, 28), lcq = P3(K, lc);
  if (lcq) rp += `<path d="M${lcq.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z" fill="none" stroke="#dfe6ea" stroke-opacity="0.3" stroke-width="1.3"/>`;
  B.put(L.depth([0, 0, 0]) + 0.5, rp);
  for (const a of o.actors || []) { const q = proj(K, a.at); if (!q) continue; const k = K.f3 / toCam(K, a.at)[2];
    B.put(L.depth(a.at) + 0.2, `<ellipse cx="${q[0].toFixed(1)}" cy="${(q[1] + 0.75 * k).toFixed(1)}" rx="${(0.28 * k).toFixed(1)}" ry="${(0.8 * k).toFixed(1)}" fill="#3a2c26" opacity="0.2" filter="url(#rg)"/>`); }
  return finish(K, t, o, L, B, rain > 0 ? streetRain(t, K, facadeClip) : "");
}

// ------------------------------------------------------------------------------------------------------------------ BANK
export const SETS = {
  "records-hall": {
    from: "Opus design DESIGN-SET-B.md + CHECK-SETS.md, look C (Jonny's pose sheets)",
    what: "1930s city records hall: stone stair with brass rail + sconce, desk, counter with globe, shelf aisle of archive boxes, 3 arched windows",
    draw: hallDraw,
    cams: {   // each camera's target is its sheet panel: horizon, vanishing side and what is in frame (notes at the end of this file)
      wide: mk([2.6, 1.75, -1.6], [-2.8, 1.9, 8.0], [470, 800], 1300, { d0: 9 }),   // establishing: diagonal from the right-front, stair + sconce, counter + globe, desk, windows
      stair: mk([-1.0, 1.2, 5.2], [-5.82, 2.14, 4.15], [133, 465], 2500, { d0: 4.5 }),   // sconce at the panel's upper left, the hand on the rail at z 5.4 lands where the panel has it
      aisle: mk([0.0, 1.0, 3.6], [2.75, 0.9, 6.3], [560, 1000], 2000, { d0: 3.5 }),   // low eye (1.0 m), shelf face receding to the left, window 3 behind, the kneel spot (2.75, 6.3) open at the lower middle
      desk: mk([-1.93, 1.05, 3.95], [-2.2, 1.2, 8.0], [338, 628], 3000, { d0: 4.05 }),
      carry: mk([4.5, 1.15, -0.2], [4.5, 1.2, 3.8], [540, 759], 2530, { d0: 4.0 }),
      counter: mk([1.52, 1.3, -7.0], [1.52, 1.05, 2.2], [540, 923], 4650, { d0: 9.2 }),
      "hand-stair": mk([-3.4, 1.7, 4.9], [-4.7, 1.44, 5.4], [560, 1000], 3600, { d0: 1.4, insert: true }),
      "hand-reach": mk([2.3, 0.8, 5.2], [3.5, 0.58, 6.3], [830, 1190], 2300, { d0: 1.5, insert: true }),
      "hand-desk": mk([-1.6, 0.86, 7.1], [-1.5, 0.76, 7.625], [420, 1120], 1500, { d0: 0.55, insert: true }),
      "hand-carry": mk([4.5, 1.1, 2.4], [4.5, 1.0, 3.8], [540, 1000], 1900, { d0: 1.4, insert: true }),
      "hand-counter": mk([1.5, 1.12, 0.3], [1.5, 1.05, 1.9], [540, 940], 3200, { d0: 0.7, insert: true }),   // eye just above the counter top (1.12): its panelled front fills the lower half, the wall, a hint of the side table and the window panes above
    },
    anchors: {
      rail: (s) => railAt(s), "stair.sconce": [-5.95, 2.05, 4.15], "shelf.2.front": [3.35, 0.54, 6.3], "files.low": [3.5, 0.56, 6.3], "kneel.spot": [2.75, 0, 6.3],
      "desk.top": [-1.2, 0.78, 8.0], "chair.seat": [-2.139, 0.448, 8.0], "counter.top": [1.5, 1.05, 2.2], "carry.start": [4.5, 0, 3.8], "handoff.a": [0.9, 0, 1.5], "handoff.b": [2.15, 0, 1.5],
      globe: [1.5, 2.15, 2.4], window1: [-1.5, 1.2, 9], window2: [1.5, 1.2, 9], window3: [4.5, 1.2, 9], door: [-5.3, STAIR.top, 9],
    },
    propAnchors: {   // prop frame: origin = base centre, +x right of the carrier. Props are drawn by the actor rig
      "box.gripL": [-0.25, 0.1, 0], "box.gripR": [0.25, 0.1, 0],   // carry box 0.50 x 0.30 x 0.36 (lid 0.08, label 0.16 x 0.06): lower side edges
      "envelope.endA": [-0.11, 0.0, 0], "envelope.endB": [0.11, 0.0, 0],   // 0.22 x 0.10 m, pinch-fingers at the two short ends
      "umbrella.handle": [0, -0.68, 0],   // straight shaft: lower end 0.68 m under the apex, a 0.08 m stub below the fist, no crook, dome 0.28 m
    },
    lights: { day: "1 day .. 0.35 evening (cool multiply #b3b9c6, practicals brighter)", sconce: "stair sconce 0..1", desk: "the three banker's lamps 0..1 (day 0.3 pool, evening halo)", globe: "counter globe 0..1 (day 0.6 glass only)" },
    opts: "actors (depth-sorted); ctx.night / ctx.tint give people half the evening tint",
  },
  "rain-street": {
    from: "Opus design DESIGN-SET-B.md part 2 + CHECK-SETS.md F, look C",
    what: "rainy 1930s street: wet flagstones, stone facade with lit arched windows, iron street lamp, two soft trees, far haze, rain, ripples",
    draw: streetDraw,
    cams: {
      street: mk([0.743, 0.72, -4.438], [0, 0, 0], [508, 1450], 2376, { d0: 4.5 }),   // waist-high eye, looking +z turned 9.5 deg toward -x: the walker's feet land at the panel's (508, 1450), horizon at 1071; facade left, lamp mid-right
      "hand-umbrella": mk([0.01, 1.15, -1.45], [0, 1.25, 0.1], [594, 1000], 3600, { d0: 1.5, insert: true }),   // looks along the street, blurred: a tree at the right, the far lit windows, air, rain
    },
    anchors: { "facade.x": -4.1, "facade.z": 9.4, "walk.start": [-2.0, 0, 0], "walk.end": [3.0, 0, 0], window: [-4.1, 2.0, 9.4] },
    lights: { lamp: "street lamp glow 0..1", windows: "warm panes, wall wash and reflections 0..1", day: "evening dusk if < 1" },
    opts: "rain 0..1 (default 1); actors (depth-sorted)",
  },
};
export const camOf = (set, id) => { const c = SETS[set].cams[id]; if (!c) throw new Error(`sets-c: ${set} has no cam ${id}`); return { ...mkCam(c.C, c.T, c.f3), ...(c.d0 ? { d0: c.d0 } : {}), ...(c.insert ? { insert: true } : {}) }; };
{ const { lamp, ZC, XW, trees } = streetLayout(), r = (v) => Math.round(v * 100) / 100; Object.assign(SETS["rain-street"].anchors, { lamp: [r(lamp[0]), 2.3, r(lamp[2])], tree1: [r(trees[0][0]), 0, r(trees[0][2])], tree2: [r(trees[1][0]), 0, r(trees[1][2])], "facade.corner": [XW, 0, ZC] }); }
// GEOM: the set's measured geometry for staging (lib/crime/stage-c.mjs), metres. Aligned to the traced keys (head 0.27 m): see the notes at STAIR, deskCorner and the shelf.
export const GEOM = {
  stair: STAIR, railY, railTopOver: 0.688, railTubeR: 0.0325, railX: -4.7,
  desk: { top: 0.78, nearEdge: -1.93, z: 8.0 }, chair: { seat: 0.448, x: -2.139, z: 8.0, depth: 0.368 },
  shelf: { x: 3.35, board2: 0.54, z: 6.3 }, counter: { top: 1.05, z0: 1.9, z1: 2.5 }, aisleX: 4.5,
};

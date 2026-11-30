// SomeOnesCrime ep 3, "The closet woman" (Kasuya, Fukuoka, Japan, May 2008): set + prop + people design in the old-cel
// look (Opus design, 29 Nov 2026). Brief: storyboards/series/crime/closet/SHOTS.md (sets + props 1-11, shots S1-S23).
// Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit) + ./crime-hk.mjs (person rig)
// + a few shared helpers of ./crime-watcher.mjs (box / tube3 / plane3 / leafBlob / outdoor shading mkSh / cat cameo).
// Every 3D set is fn(K, t, o) -> SVG for camera K (mkCam(C, T, f3)); every close-up is fn(t, o) -> SVG in frame px
// (1080 x 1920). Deterministic: seeds + h2() hashes + t only (no Math.random, no wall clock). NO LETTERING ANYWHERE: the
// phone UI, calendar, labels, bottles and plates are plain shapes and colour bands; no digits, no signs.
//
// HOUSE WORLD (interiors, houseIn). Metres, x right (east), y up, z forward = from the street side into the house. The
// raised wooden floor is y 0, ceilings y 2.4. The facade is z 0 (the street is at z < 0).
//   GENKAN + HALLWAY (room "hall"): x 0.4..1.6, z 0..5.0. The genkan tataki (concrete) is z 0..1.0 at y -0.3; the step-up
//     edge (agarikamachi) is z 1.0. The front sliding door is in the facade at x 0.5..1.5 (HOUSE.frontDoor). Shoe cabinet
//     on the right (x 1.25..1.6). Side doors: kitchen (west wall x 0.4, z 3.9..4.7), bathroom (east wall x 1.6, z 2.0..2.7,
//     frosted pane). Far end z 5.0: the fusuma pair into the tatami room (o.hallDoor = how far open, 0..1).
//   KITCHEN: x -3.0..0.4, z 0..5.0. Counter + sink + hob along the west wall (x -3.0..-2.4, z 0.6..3.6, top 0.85), window
//     over the sink; window in the front wall; table at HOUSE.table with two chairs; the white two-door fridge in the
//     back-left corner (x -2.92..-2.24, z 4.32..5.0, door faces -z, hinged on its left edge); the doorway to the tatami
//     room in the back wall (x -1.75..-0.55, HOUSE.kd) with its two sliding doors stacked open to the right; on the east
//     wall the TV on its low stand and over it THE SHELF where the small camera goes (HOUSE.camShelf, y 1.95).
//   TATAMI ROOM (washitsu): x -3.0..1.6, z 5.0..8.6. Eight mats, shoji window in the west wall, low table under the
//     hanging lamp (pull cord), THE OSHIIRE (closet) recessed in the back wall: x -2.9..-1.1, z 8.6..9.4; the middle shelf
//     (nakadana) top at y 0.86; the top tier y 0.86..1.8 is 0.78 deep. READ: the two tiers have their own fusuma pairs
//     (upper pair y 0.86..1.8, lower pair y 0..0.82). THE GAP: the top-LEFT upper fusuma slides right; o.gap = metres
//     open (0.02 = a finger width, 0.85 = fully open), the dark plum gap at its left jamb x -2.9. Inside the top tier
//     (CLOSET): a thin mattress, folded clothes, plastic bottles, a small bag, a towel, and her (o.woman). Lower tier:
//     his futon stack and boxes. A small tenbukuro cupboard above (y 1.85..2.35).
//   BATHROOM: x 1.6..3.0, z 1.8..3.6: tiled, square tub with lid boards, stool, bowl, damp towel, small high window.
//   The feed camera (THE SMALL CAMERA on the shelf) sits at HOUSE.camAt looking back-left: the fridge on the left, the
//   doorway on the right and through it, far behind in the dark, the closet with the gap (FEEDCAM).
// STREET WORLD (street3c). Ground y 0. The street runs along x at z -7.4..-3.0 (asphalt, no markings), a concrete side
//   ditch (U-channel with grate lids) z -3.0..-2.6 along the house side, THE BLOCK WALL z -2.6..-2.45 (h 1.15) with the
//   gate gap at x 0.3..1.7, a concrete path to the door. THE HOUSE: x -3.6..3.6, facade z 0, depth 9.2, floor 0.45
//   above ground, eaves at y 2.95, a grey-blue kawara hip roof (ridge y 4.55), the front door x 0.5..1.5 (matches the
//   genkan) under a small tiled canopy, the porch light at x 1.75, y 2.25. Neighbour houses at x -11.5 and +11.2 (and
//   beyond), electric poles on the far kerb (z -7.6) with wires overhead. The cat sits on the block wall at STREET.cat.
// OFFICE WORLD (office3): a long room along z, a row of desk islands, fluorescent troffers, windows with vertical blinds
//   on the right; his desk at OFFICE.desk (the flip phone at OFFICE.phone).
// CLOSET WORLD = the house world (closetTop3 is the top tier, seen from inside / at her level).
// Camera presets per shot: CAMS (S01..S23: { set, from, to } for 3D sets, { set: "phone" | "fridgeDoor" | ... , push }
// for close-ups); shotCam(id, u) lerps a preset from -> to (u 0..1). The colour script: CL (day / evening / night / feed /
// office / dusk).
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, grain, glint, setInk, eye, hand } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, line3, card } from "./oldcel3d.mjs";
import { person, lantern as lanternHK } from "./crime-hk.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { mkSh, box, obox, tube3, plane3, leafBlob, catCameo as wCat, headBack } from "./crime-watcher.mjs";
import { cat as hostCatRaw } from "../channel/someonescrime/hosts.mjs";
export { mkCam };
PAL.ink = "#21161e";   // this episode: a warm plum-black ink (process-local, set after the imports so it wins)
const PI = Math.PI;
// a projected polygon can be null (fully behind the near plane): draw nothing instead of throwing
const shapeQ = (q, ...a) => (q && q.length >= 3 ? shape(q, ...a) : ""), polyQ = (q, ...a) => (q && q.length >= 3 ? poly(q, ...a) : "");
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];

// ================================================================ colour script
// Day = soft warm cream light, green leaves, grey-blue kawara. Evening = dusk violet outside, warm lamp pools inside.
// Night / police = torch white in a deep plum dark. Office = flat cool fluorescent white-green. Feed = desaturated
// grey-green, grainy, a touch blurred. Danger = the closet gap, deep near-black plum (CL.gap).
export const CL = {
  gap: "#1a0d1a", gapHi: "#2c1630",
  day: { hot: "#fff3d8", dark: "#4a3a4c", sky: "#a9cde9", skyHi: "#7fb2e0", skyLo: "#f6ead2" },
  evening: { hot: "#ffcf86", dark: "#4a3f5e", sky: "#6d5a9c", skyHi: "#33306e", skyLo: "#f3a27c" },
  night: { hot: "#f2f4ff", dark: "#150e1a" },
  office: { hot: "#f4fff4", dark: "#4e5a5c", tint: "#dfeee0" },
  feed: { lo: "#1c2420", hi: "#cfe0c4" },
  wall: "#efe6d2", wallJ: "#e6d8b8", wood: "#b98852", woodD: "#8a5a34", woodL: "#d9ae78", pillar: "#a8794a", ceilW: "#c9a676",
  tatami: "#c9c27a", tatamiL: "#dcd592", tatamiD: "#a9a25e", heri: "#2e3a30", shoji: "#f6f1e2", fusuma: "#ece3c8", fusumaPat: "#b9c4cc", fusumaPat2: "#c9b48a",
  roof: "#5c6a80", roofL: "#7686a0", roofD: "#3c4658", houseWall: "#e2d3b4", houseWallS: "#c8b694", block: "#b8b4aa", blockD: "#97938a", concrete: "#c4beb2",
  cast: { cardi: "#8d8a90", cardiS: "#6e6b74", skirt: "#8a7a86", hairW: "#3a3436", hairWg: "#77717a", shirt: "#f4f4ee", shirtS: "#cfd2d8", trousers: "#6a6c74", cardiM: "#7a6650", hairM: "#c9c6c2", navy: "#22305a", navyS: "#18223f", skin: "#f0b89a", skinS: "#cf8f7a" },
};
const SKIN = CL.cast.skin, SKINS = CL.cast.skinS;

// ================================================================ shared 3D helpers (per frame ids, depth bins)
let WID = 0, DEPTH = 0;
const uid = (p) => `cc${p}${WID++}`;
const enter = () => { if (DEPTH++ === 0) WID = 0; };
const leave = (s) => { DEPTH--; return s; };
// Sol r1-2: polygons cut at the near plane project to 5-digit coordinates (a floor quad at 55 000 px). Chromium then
// sometimes fills them wrong, depending on the frame drawn before (a pale unpainted tatami room, dark flashes, a white
// wedge). clipBig(svg) clips every closed straight-edged path (M..L..Z, also several subpaths) to the frame +-k px.
// Exact (Sutherland-Hodgman); paths with curves or open polylines are left as they are. Applied once per frame.
export function clipBig(svg, k = 3000) {
  const X0 = -k, Y0 = -k, X1 = 1080 + k, Y1 = 1920 + k, IN = [(p) => p[0] >= X0, (p) => p[1] >= Y0, (p) => p[0] <= X1, (p) => p[1] <= Y1];
  const ins = (p) => p[0] >= X0 && p[0] <= X1 && p[1] >= Y0 && p[1] <= Y1, f1 = (v) => +v.toFixed(1);
  const cut = (a, b, e) => { if (e % 2 === 0) { const X = e ? X1 : X0, u = (X - a[0]) / (b[0] - a[0]); return [X, a[1] + u * (b[1] - a[1])]; } const Y = e === 1 ? Y0 : Y1, u = (Y - a[1]) / (b[1] - a[1]); return [a[0] + u * (b[0] - a[0]), Y]; };
  const clipP = (P) => { let out = P; for (let e = 0; e < 4 && out.length; e++) { const inp = out, f = IN[e]; out = []; let s = inp[inp.length - 1]; for (const p of inp) { if (f(p)) { if (!f(s)) out.push(cut(s, p, e)); out.push(p); } else if (f(s)) out.push(cut(s, p, e)); s = p; } } return out; };
  // an open polyline (a stroke): Liang-Barsky per segment, runs of visible pieces (the cut ends lie >= k px off frame)
  const clipL = (P) => { const runs = []; let cur = null;
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; let t0 = 0, t1 = 1, ok = true;
      for (const [pp, qq] of [[-dx, a[0] - X0], [dx, X1 - a[0]], [-dy, a[1] - Y0], [dy, Y1 - a[1]]]) { if (pp === 0) { if (qq < 0) { ok = false; break; } continue; } const r = qq / pp; if (pp < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; } }
      if (!ok) { cur = null; continue; }
      const A = [a[0] + t0 * dx, a[1] + t0 * dy], B = [a[0] + t1 * dx, a[1] + t1 * dy];
      if (!cur || t0 > 0) { cur = [A]; runs.push(cur); } cur.push(B); if (t1 < 1) cur = null; }
    return runs; };
  return svg.replace(/ d="(M[-0-9.,LMZ ]+)"/g, (all, d) => {
    if (!/\d{4}/.test(d)) return all;
    let o = "";
    for (const sub of d.split("M")) { if (!sub.trim()) continue; const closed = /Z\s*$/.test(sub), P = sub.replace(/Z\s*$/, "").split("L").map((q) => q.split(",").map(Number));
      if (P.some((p) => p.length !== 2 || !isFinite(p[0]) || !isFinite(p[1]))) return all;
      if (P.every(ins)) { o += "M" + sub; continue; }
      if (closed) { const c = clipP(P); if (c.length >= 3) o += "M" + c.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L") + "Z"; }
      else for (const r of clipL(P)) o += "M" + r.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L"); }
    return ` d="${o || "M0,0Z"}"`;
  });
}
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
const ink3 = R.ink3;
const lsh = (Ls) => ({ lamps: [], glows: [], f: (c, nr, p) => (p ? R.band(c, R.lum(Ls, p, nr), Ls) : c), base: (c) => c, under: (c) => mix(c, Ls[0].dark, 0.6), fade: (c) => c, night: false });
const fq = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : R.tone(Ls, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.4, line: o.line ?? true });
const bx = (K, Ls, a, b, col, seed, o = {}) => R.boxL(K, Ls, ...sortB(a, b), col, seed, { w: o.w ?? 2.4, ...o });
const cardAt = (S, K, pos, mpp, build, bias = 0, o = {}) => S.card(card(K, pos, mpp, build, o), bias);
const decalAt = (S, K, O, U, V, mpp, build, bias = 0, o = {}) => { const d = R.decal(K, O, U, V, mpp, build, o); if (d) S.add(O, d.svg, bias); };
// a light with this episode's defaults
const Lt = (pos, o = {}) => R.light(pos, { R: 2.2, k: 1, amb: 0.05, hot: CL.evening.hot, dark: CL.evening.dark, gr: 420, ...o });
// my grade: multiply everywhere except hard rings round the lights (+ a soft glow there)
function grade(K, Ls, amt, col = "#4a4068", glowCol = "#ffb35a") {
  const lights = R.gradeLights(K, Ls), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L, i) => { [[1.0, 0.3], [0.66, 0.6], [0.38, 1]].forEach(([rr, op], j) => { mask += shape(ell(L.x, L.y, L.r * rr, L.r * rr * 0.92, 18), "#000", { seed: 24000 + i * 7 + j, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(op * L.k)}"/>`); }); gl += shape(ell(L.x, L.y, L.r * 0.36, L.r * 0.33, 14), glowCol, { seed: 24050 + i, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(0.2 * L.k)}" style="mix-blend-mode:soft-light"/>`); });
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", col, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
// screen-space halo (no airbrush): three hard-edged rings, screen-blended
const halo = (x, y, r, col, k = 1, seed = 1) => [[1, 0.1], [0.62, 0.16], [0.34, 0.26]].map(([rr, op], j) => shape(ell(x, y, r * rr, r * rr * 0.92, 18), col, { seed: seed + j, jit: r * 0.02, line: false }).replace("/>", ` opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`)).join("");
const halo3 = (K, p, rM, col, k = 1, seed = 1) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p); return halo(q[0], q[1], clamp(rM * K.f3 / c[2], 6, 1400), col, k, seed); };
// a light cone from a torch: soft wedge from the lens to an ellipse on a surface, screen-blended
function beam3(K, from, to, r, col = "#eef2ff", op = 0.22) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6);
  // Sol r2 (FIX 10, R1-37): the cone fades in from the lens (nothing paints over the hand/back that carries it) and is feathered
  const gid = uid("bm"); return `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.35" stop-color="${col}" stop-opacity="0.15"/><stop offset="1" stop-color="${col}" stop-opacity="1"/></linearGradient></defs><path d="${pth(wedge)}Z" fill="url(#${gid})" opacity="${n(op * 0.5)}" style="mix-blend-mode:screen"/>` + [[1, 0.35], [0.6, 0.5]].map(([k, o_], j) => shape(ell(b[0], b[1], rr * k, rr * k * 0.8, 16), col, { seed: 777 + j, jit: rr * 0.03, line: false }).replace("/>", ` opacity="${n(op * o_ * 2)}" style="mix-blend-mode:screen"/>`)).join("");
}
// a SVG pattern (design px) for cloth / paper: kinds "seigaiha" (waves), "cloud", "check", "stripe", "weave". Returns
// { defs, fill } where fill = "url(#id)". Patterns keep the node count low (Ep 2 lesson: heavy frames crash Chromium).
function pat(kind, o = {}) {
  const id = uid("pt"), c1 = o.c1 || CL.fusumaPat, bg = o.bg || "none", s_ = o.s || 60; let body = "", w = s_, h = s_;
  if (kind === "seigaiha") { h = s_ / 2; const r = s_ / 2; for (const [cx, cy] of [[0, h], [s_, h], [s_ / 2, 0], [s_ / 2, s_ / 2 + h]]) for (const k of [1, 0.72, 0.44]) body += `<circle cx="${cx}" cy="${cy}" r="${n(r * k)}" fill="${k === 1 ? (o.bg2 || "#f3ecd8") : "none"}" stroke="${c1}" stroke-width="${n(s_ * 0.035)}"/>`; }
  else if (kind === "cloud") { w = s_ * 2; h = s_; body = `<path d="M${n(s_ * 0.1)},${n(s_ * 0.6)}q${n(s_ * 0.15)},${n(-s_ * 0.35)} ${n(s_ * 0.35)},${n(-s_ * 0.1)}q${n(s_ * 0.2)},${n(-s_ * 0.3)} ${n(s_ * 0.45)},0q${n(s_ * 0.25)},${n(-s_ * 0.05)} ${n(s_ * 0.25)},${n(s_ * 0.2)}z" fill="${o.c2 || "#e6d7ae"}" stroke="${c1}" stroke-width="${n(s_ * 0.03)}"/><path d="M${n(s_ * 1.1)},${n(s_ * 0.15)}q${n(s_ * 0.2)},${n(-s_ * 0.2)} ${n(s_ * 0.4)},0q${n(s_ * 0.2)},${n(-s_ * 0.1)} ${n(s_ * 0.3)},${n(s_ * 0.15)}z" fill="${o.c2 || "#e6d7ae"}" stroke="${c1}" stroke-width="${n(s_ * 0.03)}"/>`; }
  else if (kind === "check") body = `<rect width="${n(s_ / 2)}" height="${n(s_ / 2)}" fill="${c1}"/><rect x="${n(s_ / 2)}" y="${n(s_ / 2)}" width="${n(s_ / 2)}" height="${n(s_ / 2)}" fill="${c1}"/>`;
  else if (kind === "stripe") body = `<rect width="${n(s_ * (o.k || 0.3))}" height="${s_}" fill="${c1}"/>`;
  else if (kind === "weave") { h = s_ / 3; body = `<rect y="0" width="${s_}" height="${n(h * 0.42)}" fill="${c1}" opacity="0.55"/><rect x="${n(s_ * 0.5)}" y="${n(h * 0.42)}" width="${n(s_ * 0.06)}" height="${n(h * 0.58)}" fill="${c1}" opacity="0.4"/>`; }
  else if (kind === "knit") { w = s_; h = s_ * 0.8; body = `<path d="M0,0L${n(s_ / 2)},${n(h * 0.6)}L${s_},0" fill="none" stroke="${c1}" stroke-width="${n(s_ * 0.12)}" opacity="0.6"/>`; }
  else if (kind === "grain") { w = s_ * 3; h = s_; body = `<path d="M0,${n(h * 0.3)}q${n(w * 0.25)},${n(h * 0.12)} ${n(w * 0.5)},0t${n(w * 0.5)},0M0,${n(h * 0.75)}q${n(w * 0.3)},${n(-h * 0.1)} ${n(w * 0.6)},${n(h * 0.04)}t${n(w * 0.4)},${n(-h * 0.04)}" fill="none" stroke="${c1}" stroke-width="${n(s_ * 0.05)}" opacity="0.55"/>`; }
  const rot = o.rot ? ` patternTransform="rotate(${o.rot})"` : "";
  return { defs: `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${n(w)}" height="${n(h)}"${rot}>${bg !== "none" ? `<rect width="${n(w)}" height="${n(h)}" fill="${bg}"/>` : ""}${body}</pattern>`, fill: `url(#${id})` };
}
// a world quad filled with a pattern (design px on the quad): O corner, U / V unit world directions, w x h metres,
// mpp metres per pattern px. Clipped to the quad. Uses decal (affine): fine for up to ~2 m at normal distances.
function patQuad(K, O, U, V, w, h, mpp, P_, o = {}) {
  const Q = [O, vadd(O, U, w), vadd(vadd(O, U, w), V, h), vadd(O, V, h)];
  if (o.nr && vdot(o.nr, vsub(K.C, cen(Q))) <= 0) return "";
  const q = P3(K, Q); if (!q || !onScr(q, 40)) return "";
  // the pattern is laid with the local (affine) Jacobian at the quad's centre, clipped to the true projected quad
  const c0 = vadd(vadd(O, U, w / 2), V, h / 2), cc = toCam(K, c0); if (cc[2] < 0.15) return "";
  const dl = Math.min(w, h) * 0.05, s0 = proj(K, c0), su = proj(K, vadd(c0, U, dl)), sv = proj(K, vadd(c0, V, dl)); if (!s0 || !su || !sv) return "";
  const k = mpp / dl, A = (su[0] - s0[0]) * k, B = (su[1] - s0[1]) * k, C = (sv[0] - s0[0]) * k, D = (sv[1] - s0[1]) * k, W_ = w / mpp, H_ = h / mpp;
  const ex = W_ * 1.5, ey = H_ * 1.5, id = uid("pq");
  return `<defs>${P_.defs}<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath></defs><g clip-path="url(#${id})"><rect x="${n(-W_ / 2 - ex)}" y="${n(-H_ / 2 - ey)}" width="${n(W_ + 2 * ex)}" height="${n(H_ + 2 * ey)}" fill="${P_.fill}" transform="matrix(${n(A * 1000) / 1000} ${n(B * 1000) / 1000} ${n(C * 1000) / 1000} ${n(D * 1000) / 1000} ${n(s0[0])} ${n(s0[1])})"${o.op != null ? ` opacity="${o.op}"` : ""}/></g>`;
}

// ================================================================ THE HOUSE (interiors): plan + shell
export const HOUSE = {
  Y: 2.4,
  rooms: { kitchen: { x0: -3.0, x1: 0.4, z0: 0, z1: 5.0, fy: 0 }, hall: { x0: 0.4, x1: 1.6, z0: 0, z1: 5.0, fy: -0.3 }, tatami: { x0: -3.0, x1: 1.6, z0: 5.0, z1: 8.6, fy: 0 }, bath: { x0: 1.6, x1: 3.0, z0: 1.8, z1: 3.6, fy: -0.04 } },
  frontDoor: [0.5, 1.5], genkanZ: 1.0, genkanY: -0.3, doorH: 1.8,
  kd: [-1.75, -0.55], hd: [0.45, 1.55], kh: [3.9, 4.7], bh: [2.0, 2.7],
  fridge: { x0: -2.92, x1: -2.24, z0: 4.32, z1: 5.0, h: 1.75 },
  table: [-1.35, 0.7, 2.5], camShelf: [0.27, 1.95, 2.4], camAt: [0.3, 2.0, 2.4],
  osh: { x0: -2.9, x1: -1.1, z0: 8.6, z1: 9.4, mid: 0.86, top: 1.8, pw: 0.95 },
  ltable: [-0.7, 0.36, 6.9], lamp: [-0.7, 1.72, 6.9],
  woman: { head: [-2.62, 1.0, 8.86], feet: [-1.25, 0.92, 8.95] },
};
const H_ = HOUSE;
// the last drawn closet gap: its world centre (GAP.w) + its svg (redrawn over torch light so the black line cuts the disc)
export const GAP = { w: null, svg: "" };
// walls: 0 back (z1, faces -z), 1 front (z0, faces +z), 2 left (x0, faces +x), 3 right (x1, faces -x). u runs along U.
const wallsOf = (Rm) => { const { x0, x1, z0, z1, fy } = Rm; return [
  { O: [x0, fy, z1], U: [1, 0, 0], n: [0, 0, -1], w: x1 - x0, u: (p) => p[0] - x0 }, { O: [x1, fy, z0], U: [-1, 0, 0], n: [0, 0, 1], w: x1 - x0, u: (p) => x1 - p[0] },
  { O: [x0, fy, z0], U: [0, 0, 1], n: [1, 0, 0], w: z1 - z0, u: (p) => p[2] - z0 }, { O: [x1, fy, z1], U: [0, 0, -1], n: [-1, 0, 0], w: z1 - z0, u: (p) => z1 - p[2] }]; };
const FrW = (W) => ({ P: (u, y, d = 0) => vadd(vadd(vadd(W.O, W.U, u), [0, y - W.O[1], 0]), W.n, d), n: W.n, U: W.U, w: W.w });
const seen = (K, W, p) => vdot(W.n, vsub(K.C, p)) > 0;
// world-range hole -> wall-u range
const hU = (W, a, b, axis) => { const A = W.u(axis === "x" ? [a, 0, 0] : [0, 0, a]), B = W.u(axis === "x" ? [b, 0, 0] : [0, 0, b]); return [Math.min(A, B), Math.max(A, B)]; };
function cutWall(w, y0, y1, holes) { const hs = holes.slice().sort((a, b) => a[0] - b[0]), out = []; let u = 0; for (const [a, b, c, d] of hs) { if (a > u + 0.001) out.push([u, a, y0, y1]); if (c > y0 + 0.001) out.push([a, b, y0, c]); if (d < y1 - 0.001) out.push([a, b, d, y1]); u = b; } if (u < w - 0.001) out.push([u, w, y0, y1]); return out; }
// the shell: walls (with holes cut), skirting + optional kamoi band, ceiling boards. o.holes = [[] x4] in wall-u / world y
function shell(K, Ls, Rm, o = {}) {
  const Y = H_.Y, W4 = wallsOf(Rm); let s = "";
  W4.forEach((W, i) => {
    const Fr = FrW(W), mid = Fr.P(W.w / 2, 1.2); if (!seen(K, W, mid)) return;
    const col = (o.walls && o.walls[i]) || o.wall || CL.wall, pieces = cutWall(W.w, Rm.fy, Y, (o.holes && o.holes[i]) || []);
    for (const [a, b, c, d] of pieces) { const P = [Fr.P(a, c), Fr.P(b, c), Fr.P(b, d), Fr.P(a, d)]; s += R.litPlane(K, Ls, P, W.n, col, 30000 + i * 17 + Math.round(a * 10), { w: 2.6 }); if ((b - a) * (d - c) > 0.3) s += R.plaster3(K, Fr.P(a, c, 0.003), W.U, [0, 1, 0], b - a, d - c, 30100 + i * 13 + Math.round(a * 10), { col, cracks: o.cracks ?? 0, stains: o.stains ?? 1, specks: Math.round((b - a) * (d - c) * (o.specks ?? 14)) }); }
    // skirting (habaki) + the kamoi band (tatami room) on the solid parts
    for (const [a, b, c] of pieces) if (c <= Rm.fy + 0.01) s += fq(K, Ls, [Fr.P(a, Rm.fy, 0.012), Fr.P(b, Rm.fy, 0.012), Fr.P(b, Rm.fy + 0.06, 0.012), Fr.P(a, Rm.fy + 0.06, 0.012)], W.n, o.skirt || CL.woodD, 30200 + i + a, { w: 1.6 });
    if (o.kamoi) { s += fq(K, Ls, [Fr.P(0, 1.8, 0.02), Fr.P(W.w, 1.8, 0.02), Fr.P(W.w, 1.9, 0.02), Fr.P(0, 1.9, 0.02)], W.n, CL.woodL, 30300 + i, { w: 2 }) + fq(K, Ls, [Fr.P(0, 1.9, 0.035), Fr.P(W.w, 1.9, 0.035), Fr.P(W.w, 1.98, 0.035), Fr.P(0, 1.98, 0.035)], W.n, CL.wood, 30310 + i, { w: 2 }); }
    // corner pillars (hashira)
    if (o.pillars) for (const u of [0.0, W.w - 0.1]) s += fq(K, Ls, [Fr.P(u, Rm.fy, 0.03), Fr.P(u + 0.1, Rm.fy, 0.03), Fr.P(u + 0.1, Y, 0.03), Fr.P(u, Y, 0.03)], W.n, CL.pillar, 30400 + i * 3 + u, { w: 2.2 }) + ink3(K, [Fr.P(u + 0.03, Rm.fy + 0.2, 0.031), Fr.P(u + 0.035, 1.2, 0.031), Fr.P(u + 0.03, Y - 0.2, 0.031)], { w: 1.4, col: PAL.red, op: 0.45 });
  });
  // ceiling: boards along z with battens (sao-buchi) every 0.45 m
  const CP = [[Rm.x0, Y, Rm.z0], [Rm.x1, Y, Rm.z0], [Rm.x1, Y, Rm.z1], [Rm.x0, Y, Rm.z1]];
  s += R.litPlane(K, o.ceilLs || Ls, CP, [0, -1, 0], o.ceil || CL.ceilW, 30500, { w: 2.6 });
  if (o.battens !== false) for (let x = Rm.x0 + 0.45; x < Rm.x1 - 0.1; x += 0.45) s += ink3(K, [[x, Y - 0.005, Rm.z0], [x, Y - 0.005, Rm.z1]], { w: 2, col: mix(o.ceil || CL.ceilW, "#3a2418", 0.5), op: 0.8 });
  return s;
}
// wood boards floor
const boardsFloor = (K, Ls, Rm, o = {}) => R.boards3(K, Ls, { x0: Rm.x0, x1: Rm.x1, z0: o.z0 ?? Rm.z0, z1: o.z1 ?? Rm.z1, y: o.y ?? Rm.fy, w: o.w || 0.12, ax: o.ax || "z", up: true, col: o.col || "#c8935a", colD: o.colD || "#a8743e", seed: o.seed || 31000, seg: 0.5, knots: true, edge: 1.4, gap: 0.003, gapCol: "#3a2216" });
// a casing (door / window frame) of square wooden bars round an opening in a wall
function casing(K, Ls, Fr, u0, u1, y0, y1, o = {}) {
  const c = o.col || CL.wood, t = o.t || 0.05, d = o.d ?? 0.025; let s = "";
  const bar = (a, b, cc, dd, sd) => fq(K, Ls, [Fr.P(a, cc, d), Fr.P(b, cc, d), Fr.P(b, dd, d), Fr.P(a, dd, d)], Fr.n, c, sd, { w: 1.8 });
  s += bar(u0 - t, u0, y0, y1 + t, 31100) + bar(u1, u1 + t, y0, y1 + t, 31101) + bar(u0 - t, u1 + t, y1, y1 + t, 31102); if (o.sill) s += bar(u0 - t, u1 + t, y0 - t, y0, 31103);
  // the inner reveal (jambs) in depth
  const rv = (a, b, nr, sd) => fq(K, Ls, a.concat(b), nr, mix(c, "#000000", 0.08), sd, { w: 1.4 });
  s += rv([Fr.P(u0, y0, 0), Fr.P(u0, y0, -0.12)], [Fr.P(u0, y1, -0.12), Fr.P(u0, y1, 0)], Fr.U, 31104) + rv([Fr.P(u1, y0, -0.12), Fr.P(u1, y0, 0)], [Fr.P(u1, y1, 0), Fr.P(u1, y1, -0.12)], vscale(Fr.U, -1), 31105) + rv([Fr.P(u0, y1, 0), Fr.P(u0, y1, -0.12)], [Fr.P(u1, y1, -0.12), Fr.P(u1, y1, 0)], [0, -1, 0], 31106);
  return s;
}
// FUSUMA panel (sliding paper door): paper face with a plain wave (seigaiha) or cloud print, a thin dark lacquer frame,
// a recessed oval pull. Fr = the wall frame, d = track depth (+ into the room). o.pattern, o.pullAt (0..1 across)
function fusuma(K, Ls, Fr, u0, u1, y0, y1, d, o = {}) {
  const P = [Fr.P(u0, y0, d), Fr.P(u1, y0, d), Fr.P(u1, y1, d), Fr.P(u0, y1, d)]; if (!seen(K, Fr, cen(P))) return "";
  const base = o.lit || R.tone(Ls, o.col || CL.fusuma, P, Fr.n), q = P3(K, P); if (!q) return "";   // o.lit: a flat paper colour (the gap door, the lightest plane in its room)
  let s = poly(q, base, { seed: o.seed || 31200, w: 2.2 });
  const kind = o.pattern || "seigaiha", sc = o.s || (kind === "cloud" ? 120 : 70);
  const pc = R.tone(Ls, kind === "cloud" ? CL.fusumaPat2 : CL.fusumaPat, P, Fr.n);
  const Pt = pat(kind, { c1: pc, s: sc, bg2: base, c2: mix(base, pc, 0.35) });
  // the print covers the lower third (waves) or floats in the upper half (clouds); plain paper elsewhere
  const pr = kind === "cloud" ? [0.5, 0.85] : [0.0, 0.36];
  s += patQuad(K, Fr.P(u0 + 0.03, y0 + (y1 - y0) * pr[1], d + 0.002), Fr.U, [0, -1, 0], (u1 - u0) - 0.06, (y1 - y0) * (pr[1] - pr[0]), 0.0012, Pt, { op: kind === "cloud" ? 0.85 : 0.75 });
  // frame
  const fc = o.frame || "#3a2a26", fw = 0.018, bar = (a, b, c, e, sd) => fq(K, Ls, [Fr.P(a, c, d + 0.004), Fr.P(b, c, d + 0.004), Fr.P(b, e, d + 0.004), Fr.P(a, e, d + 0.004)], Fr.n, fc, sd, { w: 1.2 });
  s += bar(u0, u0 + fw, y0, y1, 31210) + bar(u1 - fw, u1, y0, y1, 31211) + bar(u0, u1, y1 - fw, y1, 31212) + bar(u0, u1, y0, y0 + fw, 31213);
  // the pull (hikite)
  const pu = lerp(u0, u1, o.pullAt ?? 0.14), py = lerp(y0, y1, o.pullY ?? 0.5), pq = P3(K, circ3(Fr.P(pu, py, d + 0.006), Fr.U, [0, 1, 0], 0.028, 12, 0.042));
  if (pq) s += shape(pq, "#2a1c18", { seed: 31220, w: 1.6 }) + shapeQ(P3(K, circ3(Fr.P(pu, py, d + 0.007), Fr.U, [0, 1, 0], 0.017, 10, 0.03)) || pq, "#8a6a3a", { line: false });
  // paper life: a faint water stain + a crease or two
  s += ink3(K, [Fr.P(lerp(u0, u1, 0.6), lerp(y0, y1, 0.7), d + 0.003), Fr.P(lerp(u0, u1, 0.75), lerp(y0, y1, 0.66), d + 0.003)], { w: 1.2, col: PAL.red, op: 0.35 });
  return s;
}
// SHOJI: wooden lattice (kumiko) over glowing paper. cols x rows
function shoji(K, Ls, Fr, u0, u1, y0, y1, d, o = {}) {
  const P = [Fr.P(u0, y0, d), Fr.P(u1, y0, d), Fr.P(u1, y1, d), Fr.P(u0, y1, d)], q = P3(K, P); if (!q || !seen(K, Fr, cen(P))) return "";
  const glow = o.glow || CL.shoji; let s = poly(q, glow, { seed: 31300, w: 2.2 });
  const wc = o.wood || CL.woodL, cols = o.cols || 3, rows = o.rows || 6, px = pxAt(K, cen(P)), lw = clamp(px * 0.018, 1, 6);
  for (let i = 1; i < cols; i++) { const u = lerp(u0, u1, i / cols); s += ink3(K, [Fr.P(u, y0, d + 0.003), Fr.P(u, y1, d + 0.003)], { w: lw, col: wc, taper: 0.02, wob: 0.3 }); }
  for (let j = 1; j < rows; j++) { const y = lerp(y0, y1, j / rows); s += ink3(K, [Fr.P(u0, y, d + 0.003), Fr.P(u1, y, d + 0.003)], { w: lw, col: wc, taper: 0.02, wob: 0.3 }); }
  for (const [a, b, c, e] of [[u0, u0 + 0.03, y0, y1], [u1 - 0.03, u1, y0, y1], [u0, u1, y1 - 0.03, y1], [u0, u1, y0, y0 + 0.05]]) s += fq(K, Ls, [Fr.P(a, c, d + 0.005), Fr.P(b, c, d + 0.005), Fr.P(b, e, d + 0.005), Fr.P(a, e, d + 0.005)], Fr.n, wc, 31310 + a, { w: 1.4 });
  if (o.shadow) s += o.shadow;
  return s;
}
// an aluminium window: the view behind (o.view: "garden" | "wall" | "dusk" | "night"), two sashes, a crescent lock,
// an optional blind (o.blind 0..1 lowered) or lace curtain (o.lace)
function aluWin(K, Ls, Fr, u0, u1, y0, y1, o = {}) {
  const view = o.view || "garden", vc = { garden: ["#bcd7ea", "#6f9a54"], wall: ["#cfd6dc", "#b8b4aa"], dusk: ["#8a76b0", "#3a3a5c"], night: ["#1a1c34", "#101220"], frost: ["#e6ecef", "#cfd8dc"] }[view];
  const G = [Fr.P(u0, y0, -0.1), Fr.P(u1, y0, -0.1), Fr.P(u1, y1, -0.1), Fr.P(u0, y1, -0.1)], gq = P3(K, G); if (!gq || !seen(K, Fr, cen(G))) return "";
  const id = uid("wv"); let s = `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(gq)}Z" fill="${vc[0]}"/>`;
  if (view === "garden" || view === "dusk") { for (let i = 0; i < 5; i++) { const p = Fr.P(lerp(u0, u1, h2(i, 1, 33)), lerp(y0, y1, 0.15 + 0.4 * h2(i, 2, 33)), -1.5), c = card(K, p, 0.0016, () => leafBlob(0, 0, 100, view === "dusk" ? { L: "#5a5a7a", M: "#3c3c5a", D: "#2a2a40" } : { L: "#9ccc6a", M: "#6a9e4a", D: "#3e6e3a" }, 33100 + i)); if (c) s += c.svg; } const wq = P3(K, [Fr.P(u0 - 1, y0 - 1, -2.2), Fr.P(u1 + 1, y0 - 1, -2.2), Fr.P(u1 + 1, y0 + 0.25, -2.2), Fr.P(u0 - 1, y0 + 0.25, -2.2)]); if (wq) s += `<path d="${pth(wq)}Z" fill="${view === "dusk" ? "#4a4660" : "#b8b4aa"}"/>`; }
  if (view === "wall") { const wq = P3(K, [Fr.P(u0 - 1, y0 - 1, -1.6), Fr.P(u1 + 1, y0 - 1, -1.6), Fr.P(u1 + 1, y1 + 1, -1.6), Fr.P(u0 - 1, y1 + 1, -1.6)]); if (wq) s += `<path d="${pth(wq)}Z" fill="${vc[1]}"/>`; }
  if (view === "frost") s += `<path d="${pth(gq)}Z" fill="#ffffff" opacity="0.4"/>`;
  s += `<path d="${pth(gq)}Z" fill="#ffffff" opacity="${view === "night" ? 0.04 : 0.14}"/></g>`;
  const al = o.alu || "#c4c8cc", bar = (a, b, c, e, dd, sd) => fq(K, Ls, [Fr.P(a, c, dd), Fr.P(b, c, dd), Fr.P(b, e, dd), Fr.P(a, e, dd)], Fr.n, al, sd, { w: 1.4 }), um = (u0 + u1) / 2;
  s += bar(u0, u1, y0, y0 + 0.04, -0.06, 31400) + bar(u0, u1, y1 - 0.04, y1, -0.06, 31401) + bar(u0, u0 + 0.035, y0, y1, -0.06, 31402) + bar(u1 - 0.035, u1, y0, y1, -0.06, 31403) + bar(um - 0.03, um, y0, y1, -0.05, 31404) + bar(um, um + 0.03, y0, y1, -0.07, 31405);
  { const lq = P3(K, circ3(Fr.P(um - 0.015, (y0 + y1) / 2, -0.045), Fr.U, [0, 1, 0], 0.018, 8, 0.026)); if (lq) s += shape(lq, "#9aa0a8", { seed: 31406, w: 1.4 }); }
  if (o.blind) { const yb = lerp(y1, y0, clamp(o.blind)), pxl = pxAt(K, Fr.P(um, yb)); let d = ""; const step = 0.035; for (let y = y1 - 0.06; y > yb; y -= step) { const sq = P3(K, [Fr.P(u0 + 0.02, y, -0.02), Fr.P(u1 - 0.02, y, -0.02), Fr.P(u1 - 0.02, y - step * 0.72, -0.015), Fr.P(u0 + 0.02, y - step * 0.72, -0.015)]); if (sq) d += `M${pth(sq).slice(1)}Z`; }
    const bc = R.tone(Ls, o.blindCol || "#ece6d6", Fr.P(um, (y0 + y1) / 2), Fr.n); if (d) s += `<path d="${d}" fill="${bc}" stroke="${mix(bc, "#3a2a2a", 0.45)}" stroke-width="${n(clamp(pxl * 0.003, 0.5, 2))}"/>`; s += bar(u0, u1, y1 - 0.06, y1, -0.01, 31407) + ink3(K, [Fr.P(u1 - 0.06, y1 - 0.06, -0.012), Fr.P(u1 - 0.06, lerp(y1, y0, 0.7), -0.012)], { w: 1.4, col: "#6a6058" }); }
  if (o.lace) { const lq = P3(K, [Fr.P(u0 - 0.05, y1 + 0.05, 0.05), Fr.P(u0 + (u1 - u0) * 0.32, y1 + 0.05, 0.05), Fr.P(u0 + (u1 - u0) * 0.3, y0 - 0.1, 0.06), Fr.P(u0 - 0.05, y0 - 0.1, 0.06)]); if (lq) s += poly(lq, "#f6f2ea", { seed: 31410, w: 1.6 }).replace(`fill="#f6f2ea"`, `fill="#f6f2ea" opacity="0.85"`); }
  return s;
}
// the room lights per mode. day: cool cream window light; evening: warm lamp (on) + dusk windows; dark: only torches /
// the fridge / the phone. o.torches = [{ pos, at }] adds a white torch light at each pos (and a beam drawn by the set).
function lights(room, o = {}) {
  const mode = o.mode || "day", Ls = [], T = o.torches || [];
  if (o.fridge && room === "kitchen") Ls.push(Lt([-2.58, 0.75, 4.0], { R: 0.95 + 0.35 * o.fridge, k: 1.6 * o.fridge, hot: "#f4fff4", dark: mode === "day" ? "#3e3a46" : "#1a121c", amb: 0.02, gr: 300 }));
  for (const tc of T) Ls.push(Lt(tc.at || tc.pos, { R: 1.4, k: 1.5, hot: CL.night.hot, dark: CL.night.dark, amb: 0.02, gr: 260 }));
  if (mode === "day") { const P = { kitchen: [-3.6, 1.6, 1.5], hall: [1.0, 1.5, -0.6], tatami: [-3.8, 1.4, 6.7], bath: [3.4, 1.8, 2.7] }[room]; Ls.push(Lt(P, { R: o.dim ? 2.2 : 4.0, k: o.dim ? 0.5 : 1.15, hot: CL.day.hot, dark: CL.day.dark, amb: 0.1, gr: 500 })); }
  if (mode === "evening") { const P = { kitchen: [-1.35, 2.25, 2.5], hall: [1.0, 2.3, 2.2], tatami: H_.lamp, bath: [2.3, 2.3, 2.7] }[room]; const on = (o.lampsOn || ["kitchen", "hall"]).includes(room); Ls.push(Lt(P, { R: on ? 2.6 : 0.6, k: on ? 1.25 : 0.12, hot: CL.evening.hot, dark: CL.evening.dark, amb: on ? 0.05 : 0.02, glow: on ? 1 : 0 })); }
  if (mode === "dark" || mode === "night") Ls.push(Lt([0, 2.3, 4], { R: 0.5, k: 0.05, hot: CL.night.hot, dark: CL.night.dark, amb: 0.03, glow: 0 }));
  // o.gapLight (number k or { at, R, k, col }): a light that falls on the closet gap (lamp spill, raking daylight, hall light)
  if (o.gapLight && room === "tatami") { const gl = typeof o.gapLight === "number" ? { k: o.gapLight } : o.gapLight; Ls.push(Lt(gl.at || [-2.55, 1.4, 8.15], { R: gl.R || 1.2, k: gl.k ?? 1.2, hot: gl.col || "#f2c27a", dark: mode === "day" ? CL.day.dark : CL.evening.dark, amb: 0.02, glow: 0 })); }
  return Ls;
}
const roomOf = (p) => { for (const [k, Rm] of Object.entries(H_.rooms)) if (p[0] >= Rm.x0 - 0.001 && p[0] <= Rm.x1 + 0.001 && p[2] >= Rm.z0 - 0.001 && p[2] <= Rm.z1 + 0.001) return k; return p[2] > H_.osh.z0 ? "closet" : p[2] < 0 ? "hall" : "kitchen"; };
// openings between rooms (world quads) used to decide which neighbour rooms to draw
const OPEN = [
  { a: "kitchen", b: "tatami", P: [[H_.kd[0], 0, 5], [H_.kd[1], 0, 5], [H_.kd[1], 1.8, 5], [H_.kd[0], 1.8, 5]] },
  { a: "hall", b: "tatami", P: [[H_.hd[0], 0, 5], [H_.hd[1], 0, 5], [H_.hd[1], 1.8, 5], [H_.hd[0], 1.8, 5]] },
  { a: "hall", b: "kitchen", P: [[0.4, 0, H_.kh[0]], [0.4, 0, H_.kh[1]], [0.4, 1.8, H_.kh[1]], [0.4, 1.8, H_.kh[0]]] },
  { a: "hall", b: "bath", P: [[1.6, 0, H_.bh[0]], [1.6, 0, H_.bh[1]], [1.6, 1.8, H_.bh[1]], [1.6, 1.8, H_.bh[0]]] },
];

// ================================================================ HOUSEIN: the whole interior for camera K
// o: mode "day" | "evening" | "dark" (police torches), lampsOn [rooms], fridge 0..1 (door open + light), level (juice
// 0..1), gaps (S4: missing tofu + bottle ring), cup2 (S7 the second cup in the rack), wallet, watch, cam (the small
// camera on the shelf: 0 none, 1 placed, 2 placed + red dot), gap (closet top-left door, metres: 0.02 finger), topOpen
// (0..1 = gap 0..0.85), hallDoor (metres open of the far fusuma), frontOpen 0..1, bathDoor 0..1, blind 0..1, woman
// (true | { pose: "stand" | "curl", pos, turn, walk }), man ({ pos, rot, pose, back }), officers ([{ pos, back, torch, at }]),
// torches ([{ pos, at }]), hair (a long hair on the tatami), grade (default per mode), extra ([{ pos, mpp, build }])
export function houseIn(K, t = 0, o = {}) {
  enter();
  const cur = o.room || roomOf(K.C), mode = o.mode || "day", draw = { kitchen: kitchenRoom, tatami: tatamiRoom, hall: hallRoom, bath: bathRoom };
  let s = `<rect width="1080" height="1920" fill="${mode === "day" ? "#3a3036" : "#120c14"}"/>`;
  const allLs = [];
  // neighbours seen through openings (one level deep, + the tatami room behind the kitchen from the hall)
  const nb = [];
  for (const Op of OPEN) { const other = Op.a === cur ? Op.b : Op.b === cur ? Op.a : null; if (!other) continue; const q = P3(K, Op.P); if (q && onScr(q, 20)) nb.push(other); }
  if (cur === "hall" && !nb.includes("tatami") && o.deep) nb.push("tatami");
  const order = [...new Set(nb)].sort((a, b) => Math.hypot(...vsub(K.C, rc(b))) - Math.hypot(...vsub(K.C, rc(a))));
  for (const r of order) { const Ls = lights(r, o); allLs.push(...Ls); s += draw[r](K, Ls, t, o, false); }
  const Ls = lights(cur === "closet" ? "tatami" : cur, o); allLs.push(...Ls);
  s += (draw[cur] || tatamiRoom)(K, Ls, t, o, true);
  const amt = o.grade ?? (mode === "day" ? 0.1 : mode === "evening" ? 0.28 : 0.5);
  if (amt > 0) s += grade(K, allLs.filter((L) => L.k > 0.3), amt, mode === "day" ? "#6a5a7a" : mode === "evening" ? "#4a3c6a" : "#2a1c3a", mode === "dark" ? "#dfe6ff" : "#ffb35a");
  // torch beams over everything (core colour per torch: tc.col); then the gap again so its black line cuts the disc
  for (const tc of o.torches || []) s += beam3(K, tc.pos, tc.at, tc.r || 0.32, tc.col || "#f2f4ff", tc.op || 0.3);
  if ((o.torches || []).length && cur === "tatami" && GAP.svg && o.gapOver !== false) s += GAP.svg;
  // the small camera's red dot as a screen mark (14 px, 40 px glow) so it reads in a wide shot (o.cam === 2)
  if (o.cam === 2 && o.redDot !== false) { const p = vadd(H_.camAt, [-0.05, 0.03, 0.035]), c = toCam(K, p); if (c[2] > 0.3) { const q = proj(K, p); s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="20" fill="#ff2a1a" opacity="0.28" style="mix-blend-mode:screen"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="7" fill="#ff2a1a"/>`; } }
  return leave(s);
}
// o.floorLights: [{ room, pts: [[x, z], ...], col, op, shadow: [[x, z], ...] }]: light patches on a floor (the fridge
// trapezoid, the hallway wedge) with a cast shadow inside; drawn right after that room's floor so furniture covers them
function floorFx(K, o, room) {
  let s = "";
  for (const fl of o.floorLights || []) { if ((fl.room || "kitchen") !== room) continue; const y = fl.y ?? 0.004;
    const q = P3(K, fl.pts.map(([x, z]) => [x, y, z])); if (q) s += `<path d="${pth(q)}Z" fill="${fl.col || "#f2c27a"}" opacity="${n(fl.op ?? 0.5)}" style="mix-blend-mode:screen"/>`;
    if (fl.shadow) { const r = P3(K, fl.shadow.map(([x, z]) => [x, y + 0.001, z])); if (r) s += `<path d="${pth(r)}Z" fill="${fl.shadowCol || "#2a2230"}" opacity="${n(fl.shadowOp ?? 0.55)}" style="mix-blend-mode:multiply"/>`; } }
  return s;
}
const rc = (r) => { const Rm = H_.rooms[r]; return [(Rm.x0 + Rm.x1) / 2, 1.2, (Rm.z0 + Rm.z1) / 2]; };
// people cards placed in a room bin
function castIn(K, S, o, room) {
  const inR = (p) => roomOf(p) === room;
  if (o.man && inR(o.man.pos)) cardAt(S, K, o.man.pos, MPP.man, () => man(o.man), o.man.bias ?? 0);
  for (const of of o.officers || []) if (inR(of.pos)) cardAt(S, K, of.pos, MPP.officer, () => officer(of), of.bias ?? 0);
  if (o.woman && o.woman.pose === "stand" && inR(o.woman.pos)) cardAt(S, K, o.woman.pos, MPP.woman, () => womanStand(o.woman), o.woman.bias ?? 0);
  for (const e of o.extra || []) if (inR(e.pos)) cardAt(S, K, e.pos, e.mpp || 0.001, e.build, e.bias || 0);
  for (const a of o.arms3 || []) if (inR(a.to)) S.add(a.to, arm3(K, a), a.bias ?? -0.25);
}
// a 3D arm (Sol r1-14: a card arm cannot reach a shelf above the head): a sleeve from the shoulder (a.from) through a bent
// elbow to the hand (a.to), the hand a small skin disc, a.finger: the index finger pointing (a switch press). World metres.
export function arm3(K, a) {
  const S0 = a.from, H = a.to, m = lerp3(S0, H, 0.5), E = vadd(m, [a.elbow?.[0] ?? 0.06, a.elbow?.[1] ?? -0.1, a.elbow?.[2] ?? -0.04]), col = a.col || CL.cast.cardiM;
  let s = tube3(K, [S0, E, vadd(H, [0, -0.03, 0])], [0.055, 0.047, 0.04], col, { seed: 37400, w: 2.6 });
  const q = P3(K, circ3(H, [1, 0, 0], [0, 1, 0], 0.042, 14, 0.05)); if (q && q.length >= 3) s += shape(q, a.skin || SKIN, { seed: 37401, w: 2.2 });
  if (a.finger) { const f = P3(K, [vadd(H, [-0.01, 0.03, 0]), vadd(H, [0.0, 0.03 + 0.05 * a.finger, 0.01])]); if (f && f.length === 2) s += ink(f, { w: 7, col: a.skin || SKIN }); }
  return s;
}

// ---------------------------------------------------------------- KITCHEN
function kitchenRoom(K, Ls, t, o, main) {
  const Rm = H_.rooms.kitchen, W4 = wallsOf(Rm), S = bin(K), F = H_.fridge;
  const holes = [[[...hU(W4[0], H_.kd[0], H_.kd[1], "x"), 0, 1.8]], [[...hU(W4[1], -2.2, -1.0, "x"), 0.95, 1.8]], [[...hU(W4[2], 1.0, 2.0, "z"), 1.1, 1.85]], [[...hU(W4[3], H_.kh[0], H_.kh[1], "z"), 0, 1.8]]];
  let s = boardsFloor(K, Ls, Rm, { col: "#d4b07a", colD: "#b8925c", ax: "x", w: 0.14, seed: 31500 }) + floorFx(K, o, "kitchen");
  // the floor mat in front of the sink (a long plain kitchen mat with stripes)
  s += patQuad(K, [-2.38, 0.004, 0.9], [0, 0, 1], [1, 0, 0], 1.4, 0.45, 0.0015, pat("stripe", { c1: "#7a8ab0", s: 60, k: 0.25, bg: "#c9d2e6" }), { nr: [0, 1, 0] });
  s += shell(K, Ls, Rm, { holes, wall: "#efe7d4", specks: 10 });
  const Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]);
  // windows: over the sink (blind) + the front window (lace)
  s += aluWin(K, Ls, Fl, ...hU(W4[2], 1.0, 2.0, "z"), 1.1, 1.85, { view: o.mode === "evening" ? "dusk" : o.mode === "dark" ? "night" : "garden", blind: o.blind ?? 0.55 }) + casing(K, Ls, Fl, ...hU(W4[2], 1.0, 2.0, "z"), 1.1, 1.85, { col: CL.woodL, t: 0.04 });
  s += aluWin(K, Ls, Ff, ...hU(W4[1], -2.2, -1.0, "x"), 0.95, 1.8, { view: o.mode === "evening" ? "dusk" : o.mode === "dark" ? "night" : "wall", lace: true }) + casing(K, Ls, Ff, ...hU(W4[1], -2.2, -1.0, "x"), 0.95, 1.8, { col: CL.woodL, t: 0.04, sill: true });
  // doorways: casing to the tatami room + to the hall, with a noren (split curtain, plain wave print) in the hall door
  s += casing(K, Ls, Fb, ...hU(W4[0], H_.kd[0], H_.kd[1], "x"), 0, 1.8, { col: CL.wood, t: 0.06 }) + casing(K, Ls, Fr, ...hU(W4[3], H_.kh[0], H_.kh[1], "z"), 0, 1.8, { col: CL.wood, t: 0.06 });
  // the two sliding doors to the tatami room, stacked open to the right (wood frame, frosted glass upper panes)
  for (const [k, d] of [[0, 0.03], [1, 0.06]]) { const a = H_.kd[1] + 0.02 + k * 0.05, b = a + 0.95; s += slideDoor(K, Ls, Fb, Fb.n, a - Rm.x0, b - Rm.x0, d, 31600 + k); }
  // tiles behind the counter + upper cabinets + range hood
  s += patQuad(K, [-2.998, 1.42, 2.0], [0, 0, 1], [0, -1, 0], 1.6, 0.56, 0.0012, pat("check", { c1: "#e2e6e6", bg: "#f6f8f6", s: 80 }), { nr: [1, 0, 0] }) + patQuad(K, [-2.998, 1.05, 0.6], [0, 0, 1], [0, -1, 0], 0.4, 0.19, 0.0012, pat("check", { c1: "#e2e6e6", bg: "#f6f8f6", s: 80 }), { nr: [1, 0, 0] });
  S.add([-2.8, 1.8, 2.9], bx(K, Ls, [-3.0, 1.45, 2.2], [-2.68, 2.15, 3.6], "#f0ead8", 31700) + [2.55, 2.9, 3.25].map((z, i) => ink3(K, [[-2.679, 1.47, z], [-2.679, 2.13, z]], { w: 1.6 }) + bx(K, Ls, [-2.68, 1.5, z - 0.07 - (i % 2) * 0.0], [-2.66, 1.53, z - 0.03], "#8a8a92", 31710 + i)).join(""), -0.3);
  S.add([-2.75, 1.7, 3.0], bx(K, Ls, [-3.0, 1.38, 2.7], [-2.55, 1.45, 3.35], "#c9ccd2", 31720), -0.25);
  // counter run: base cabinets, stainless top, the sink, the gas hob + kettle, rice cooker, drying rack
  { const z0 = 0.6, z1 = 3.6; let c = bx(K, Ls, [-3.0, 0, z0], [-2.4, 0.82, z1], "#f2ecdc", 31750, { skip: ["top"] }) + bx(K, Ls, [-3.0, 0.82, z0 - 0.02], [-2.38, 0.86, z1 + 0.02], "#c9ccd4", 31751);
    for (let z = z0 + 0.5; z < z1; z += 0.5) c += ink3(K, [[-2.398, 0.06, z], [-2.398, 0.8, z]], { w: 1.6 });
    for (let z = z0 + 0.25; z < z1; z += 0.5) c += bx(K, Ls, [-2.4, 0.7, z - 0.06], [-2.385, 0.72, z + 0.06], "#a8a8b0", 31760 + z * 10, { w: 1.2 });
    c += fq(K, Ls, [[-2.4, 0, z0], [-2.4, 0, z1], [-2.4, 0.08, z1], [-2.4, 0.08, z0]], [1, 0, 0], "#3a3036", 31770, { w: 1.2 });
    S.add([-2.7, 0.5, 2.1], c, 0.5); }
  { const sk = P3(K, [[-2.92, 0.861, 1.1], [-2.46, 0.861, 1.1], [-2.46, 0.861, 1.85], [-2.92, 0.861, 1.85]]); if (sk) S.add([-2.7, 0.87, 1.45], poly(sk, R.tone(Ls, "#7d828e", [-2.7, 0.86, 1.45], [0, 1, 0]), { seed: 31780, w: 2 }) + (P3(K, [[-2.88, 0.862, 1.14], [-2.5, 0.862, 1.14], [-2.5, 0.862, 1.42], [-2.88, 0.862, 1.42]]) ? polyQ(P3(K, [[-2.88, 0.862, 1.14], [-2.5, 0.862, 1.14], [-2.5, 0.862, 1.42], [-2.88, 0.862, 1.42]]), "#5a5e68", { seed: 31781, w: 1.2 }) : "") + tube3(K, [[-2.95, 0.86, 1.47], [-2.95, 1.12, 1.47], [-2.75, 1.16, 1.47], [-2.7, 1.08, 1.47]], [0.018, 0.016, 0.014, 0.012], R.tone(Ls, "#d9dce2", [-2.9, 1.0, 1.5], [1, 0, 0]), { seed: 31782 }), 0.2); }
  { const hob = [[-2.92, 0.862, 2.7], [-2.44, 0.862, 2.7], [-2.44, 0.862, 3.3], [-2.92, 0.862, 3.3]]; S.add([-2.68, 0.87, 3.0], fq(K, Ls, hob, [0, 1, 0], "#2a2630", 31790, { w: 1.8 }) + [2.85, 3.15].map((z, i) => { const q = P3(K, circ3([-2.68, 0.866, z], [1, 0, 0], [0, 0, 1], 0.08, 14)); return q ? shape(q, "#3a3840", { seed: 31791 + i, w: 1.6 }) + shapeQ(P3(K, circ3([-2.68, 0.867, z], [1, 0, 0], [0, 0, 1], 0.04, 10)), "#6a6a72", { line: false }) : ""; }).join(""), 0.2); }
  cardAt(S, K, [-2.68, 0.87, 2.85], 0.00042, () => kettle({}), -0.1);
  cardAt(S, K, [-2.7, 0.86, 3.45], 0.0004, () => riceCooker({}), -0.1);
  cardAt(S, K, [-2.62, 0.86, 2.2], 0.00042, () => dishRack({ cup2: o.cup2 }), -0.1);
  // Sol r2 (R1-10): his watch now lies on the table beside the wallet (both read on "Not money.")
  cardAt(S, K, [-2.86, 0.86, 0.75], 0.00035, () => bottleCard({ col: "#e8e2d0", band: "#3a7a4a", h: 260, w: 70 }), -0.1);   // dish soap
  // THE FRIDGE
  fridge3(K, Ls, S, o);
  // the microwave rack next to it
  S.add([-2.05, 0.9, 4.75], bx(K, Ls, [-2.2, 0, 4.5], [-1.85, 1.2, 5.0], "#d9cfb8", 31800) + bx(K, Ls, [-2.18, 0.9, 4.55], [-1.87, 1.12, 4.97], "#efefea", 31801) + fq(K, Ls, [[-2.15, 0.94, 4.549], [-1.97, 0.94, 4.549], [-1.97, 1.09, 4.549], [-2.15, 1.09, 4.549]], [0, 0, -1], "#3a3a44", 31802, { w: 1.2 }), 0.1);
  cardAt(S, K, [-2.0, 1.2, 4.7], 0.0004, () => fruitBowl({}), -0.05);
  // table + chairs + what lies on it
  tableSet(K, Ls, S, o);
  // east wall: TV on its stand, the shelf + THE SMALL CAMERA, the calendar
  S.add([0.2, 0.3, 2.4], bx(K, Ls, [-0.05, 0, 1.95], [0.4, 0.42, 2.85], "#8a5a3a", 31850, { grain: true }) + bx(K, Ls, [0.0, 0.42, 2.08], [0.38, 0.88, 2.72], "#4a4a52", 31851) + fq(K, Ls, [[-0.001, 0.47, 2.14], [-0.001, 0.47, 2.66], [-0.001, 0.83, 2.66], [-0.001, 0.83, 2.14]], [-1, 0, 0], "#3a4a46", 31852, { w: 1.6 }) + bx(K, Ls, [0.25, 0.88, 2.3], [0.3, 1.0, 2.32], "#8a8a92", 31853), 0.2);
  const sh0 = H_.camShelf;
  if (!o.feedView) S.add([0.3, 1.93, 2.4], bx(K, Ls, [0.12, 1.92, 2.1], [0.4, 1.95, 2.72], CL.woodL, 31860, { grain: "top" }) + [2.18, 2.64].map((z, i) => bx(K, Ls, [0.36, 1.8, z], [0.4, 1.92, z + 0.02], "#6a6a72", 31861 + i)).join("") + bx(K, Ls, [0.22, 1.95, 2.58], [0.36, 2.12, 2.68], "#c9a26a", 31863), 0.05);
  if (o.cam) cardAt(S, K, o.camPos || [sh0[0] + 0.02, sh0[1], sh0[2]], 0.00024, () => smallCam({ dot: o.cam >= 2 ? 1 : 0, t, yaw: -1 }), o.camPos ? -0.3 : -0.2);   // o.camPos: carried in his hand (S08)
  decalAt(S, K, [0.398, 1.62, 1.25], [0, 0, -1], [0, -1, 0], 0.0006, () => calendar({}), 0.3, { nr: [-1, 0, 0] });
  decalAt(S, K, [0.398, 1.25, 3.7], [0, 0, -1], [0, -1, 0], 0.00035, () => switchPlate(), 0.3, { nr: [-1, 0, 0] });
  // dish cabinet (shokki-dana) against the front wall
  S.add([-0.15, 0.9, 0.2], bx(K, Ls, [-0.6, 0, 0.0], [0.3, 1.8, 0.42], "#9a6a42", 31900, { grain: true }) + dishCab(K, Ls), 0.1);
  // the ceiling light (round fluorescent, milk-white)
  { const q = P3(K, circ3([-1.35, 2.37, 2.5], [1, 0, 0], [0, 0, 1], 0.26, 20)); if (q) S.add([-1.35, 2.37, 2.5], shape(q, o.mode === "evening" && (o.lampsOn || ["kitchen", "hall"]).includes("kitchen") ? "#fff6e0" : "#e6e2da", { seed: 31950, w: 2 }), -1); }
  if (o.hair && o.hair.room === "kitchen") s += hairOnFloor(K, o.hair.pos);
  castIn(K, S, o, "kitchen");
  return s + S.out();
}
// a sliding door (wood frame, three frosted glass panes over a wooden panel), in a wall frame
function slideDoor(K, Ls, Fr, nr, u0, u1, d, seed) {
  const fc = CL.wood; let s = "";
  const P = [Fr.P(u0, 0, d), Fr.P(u1, 0, d), Fr.P(u1, 1.8, d), Fr.P(u0, 1.8, d)]; if (!seen(K, Fr, cen(P))) return "";
  s += fq(K, Ls, P, nr, fc, seed, { w: 2 });
  for (let k = 0; k < 3; k++) { const y0 = 0.75 + k * 0.33, q = P3(K, [Fr.P(u0 + 0.07, y0, d + 0.003), Fr.P(u1 - 0.07, y0, d + 0.003), Fr.P(u1 - 0.07, y0 + 0.28, d + 0.003), Fr.P(u0 + 0.07, y0 + 0.28, d + 0.003)]); if (q) s += poly(q, R.tone(Ls, "#dfe4e2", cen(P), nr), { seed: seed + k + 1, w: 1.4 }) + dots(Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1])) - Math.min(...q.map((p) => p[1])), 14, { seed: seed + 10 + k, col: "#ffffff", op: 0.5, r0: 2.4 }); }
  const q = P3(K, [Fr.P(u0 + 0.07, 0.1, d + 0.003), Fr.P(u1 - 0.07, 0.1, d + 0.003), Fr.P(u1 - 0.07, 0.68, d + 0.003), Fr.P(u0 + 0.07, 0.68, d + 0.003)]); if (q) s += poly(q, R.tone(Ls, CL.woodL, cen(P), nr), { seed: seed + 5, w: 1.4 });
  return s;
}
// the fridge: body, freezer drawer, the main door (o.fridge = open 0..1, swings on its left hinge), magnets, the lit inside
function fridge3(K, Ls, S, o) {
  const F = H_.fridge, open = o.fridge || 0, body = "#f2f2ee", y1 = F.h, ym = 0.62; let s = "";
  // the cavity (seen when open): lit inner walls, glass shelves, food
  if (open > 0.01) {
    const LI = [Lt([-2.58, 1.45, 4.5], { R: 0.7, k: 1.6, hot: "#ffffff", dark: "#9aa4a0", amb: 0.3, glow: 0 })];
    s += fq(K, LI, [[F.x0 + 0.04, ym, F.z1 - 0.06], [F.x1 - 0.04, ym, F.z1 - 0.06], [F.x1 - 0.04, y1 - 0.05, F.z1 - 0.06], [F.x0 + 0.04, y1 - 0.05, F.z1 - 0.06]], [0, 0, -1], "#eef4f2", 32000, { w: 1.6 });
    for (const [x, nx] of [[F.x0 + 0.04, 1], [F.x1 - 0.04, -1]]) s += fq(K, LI, [[x, ym, F.z0], [x, ym, F.z1 - 0.06], [x, y1 - 0.05, F.z1 - 0.06], [x, y1 - 0.05, F.z0]], [nx, 0, 0], "#e2ebe8", 32001 + nx, { w: 1.6 });
    s += fq(K, LI, [[F.x0 + 0.04, ym, F.z0], [F.x1 - 0.04, ym, F.z0], [F.x1 - 0.04, ym, F.z1 - 0.06], [F.x0 + 0.04, ym, F.z1 - 0.06]], [0, 1, 0], "#d8e2de", 32003, { w: 1.4 });
    const shelves = [0.92, 1.2, 1.46];
    for (const y of shelves) s += fq(K, LI, [[F.x0 + 0.04, y, F.z0 + 0.03], [F.x1 - 0.04, y, F.z0 + 0.03], [F.x1 - 0.04, y, F.z1 - 0.06], [F.x0 + 0.04, y, F.z1 - 0.06]], [0, 1, 0], "#c9e2e6", 32010 + y * 10, { w: 1.6 }) + ink3(K, [[F.x0 + 0.04, y + 0.004, F.z0 + 0.03], [F.x1 - 0.04, y + 0.004, F.z0 + 0.03]], { w: 2.4, col: "#9ac0c8" });
    // food on the shelves (plain shapes, no labels): tofu packs, eggs, bottles, a covered bowl, the missing ones (o.gaps)
    const food = [[0.92, -2.84, () => tofu({}), 0.0004], [0.92, -2.70, () => tofu({ seed: 32102 }), 0.0004], [0.92, -2.56, () => (o.gaps ? "" : tofu({ seed: 32101 })), 0.0004], [0.92, -2.42, () => tofu({ seed: 32103 }), 0.0004], [1.2, -2.8, () => eggs({}), 0.0004], [1.2, -2.56, () => (o.gaps ? "" : bottleCard({ col: "#c9e0f0", band: "#4a8ad0", h: 300, w: 80 })), 0.0004], [1.2, -2.38, () => bottleCard({ col: "#f2d98a", band: "#d0703a", h: 240, w: 90 }), 0.0004], [1.46, -2.75, () => jar({ col: "#d84a3a" }), 0.00042], [1.46, -2.5, () => jar({ col: "#e6c84a" }), 0.00042], [0.62, -2.6, () => veg({}), 0.00042]];
    for (const [y, x, f, m] of food) s += (card(K, [x, y + 0.002, F.z1 - 0.25], m * (o.foodScale ?? 2.0), f) || { svg: "" }).svg;   // Fable v1: the food read too small; tidy rows, the holes show
    if (o.gaps) { const r = P3(K, circ3([-2.56, 1.203, 4.75], [1, 0, 0], [0, 0, 1], 0.04, 14)); if (r) s += shape(r, "none", { seed: 32120, w: 2.2, col: "#b9c8c4" }); const q = P3(K, [[-2.62, 0.922, 4.62], [-2.5, 0.922, 4.62], [-2.5, 0.922, 4.8], [-2.62, 0.922, 4.8]]); if (q) s += poly(q, "#e2eef0", { seed: 32121, w: 1.4, col: "#a9bcbc" }); }
    s += halo3(K, [-2.58, 0.95, F.z0 - 0.05], 0.6, "#f4fff6", 0.9 * open, 32130);   // Sol r2-18: the spill stays on the cabinet, him and the floor (no ceiling bloom)
  }
  // the body + freezer drawer + top
  s += bx(K, Ls, [F.x0, 0, F.z0 + 0.02], [F.x1, y1, F.z1], body, 32150, { skip: open > 0.01 ? ["front"] : [] });   // after the cavity: the opaque white sides hide it from any side view
  if (open > 0.01) { for (const [a, b, c, d] of [[F.x0, F.x0 + 0.04, ym, y1], [F.x1 - 0.04, F.x1, ym, y1], [F.x0, F.x1, y1 - 0.05, y1]]) s += fq(K, Ls, [[a, c, F.z0 + 0.02], [b, c, F.z0 + 0.02], [b, d, F.z0 + 0.02], [a, d, F.z0 + 0.02]], [0, 0, -1], body, 32160 + a + c, { w: 1.6 }); }
  s += bx(K, Ls, [F.x0 + 0.005, 0.04, F.z0], [F.x1 - 0.005, ym - 0.01, F.z0 + 0.025], body, 32170) + bx(K, Ls, [F.x0 + 0.1, ym - 0.1, F.z0 - 0.012], [F.x1 - 0.1, ym - 0.08, F.z0], "#c9ccd2", 32171);
  // the main door: hinged on the left edge (x0), swinging toward -z by open * 1.75 rad
  const ang = open * 1.75, D = (u, y, d = 0) => [F.x0 + Math.cos(ang) * u - Math.sin(ang) * d, y, F.z0 - Math.sin(ang) * u - Math.cos(ang) * d], dw = F.x1 - F.x0 - 0.01;
  const outer = [D(0, ym, 0), D(dw, ym, 0), D(dw, y1 - 0.01, 0), D(0, y1 - 0.01, 0)], dn = vnorm([-Math.sin(ang), 0, -Math.cos(ang)]);
  let dsvg = "";
  const front = vdot(dn, vsub(K.C, cen(outer))) > 0;
  if (front) {
    dsvg += fq(K, Ls, outer, dn, body, 32180, { w: 2.4 }) + ink3(K, [D(dw - 0.03, ym + 0.35, -0.004), D(dw - 0.03, ym + 0.75, -0.004)], { w: 4, col: "#b9bcc4" });
    // magnets: plain shapes (a flower, a fish, a circle, a note sheet with no writing)
    const mg = [[0.18, 1.48, "#e04a3a", "flower"], [0.46, 1.52, "#3a7ad8", "dot"], [0.3, 1.3, "#f2c23a", "fish"], [0.5, 1.15, "#ffffff", "note"], [0.16, 1.02, "#3aa04a", "dot"]];
    for (const [u, y, c, k] of mg) { const p = D(u, y, -0.006), dd = R.decal(K, p, vnorm(vsub(D(1, y), D(0, y))), [0, -1, 0], 0.00033, () => magnet(k, c), { nr: dn }); if (dd) dsvg += dd.svg; }
  } else if (open > 0.01) {
    // inner face with the door shelves + the juice bottle (the pen line at o.line, its level o.level)
    const LI = [Lt([-2.58, 1.3, 4.2], { R: 0.9, k: 1.3, hot: "#ffffff", dark: "#9aa4a0", amb: 0.3, glow: 0 })];
    dsvg += fq(K, LI, outer, vscale(dn, -1), "#e6eeea", 32190, { w: 2.4, cull: false });
    for (const y of [0.78, 1.08, 1.38]) { dsvg += fq(K, LI, [D(0.04, y, 0.02), D(dw - 0.04, y, 0.02), D(dw - 0.04, y + 0.08, 0.1), D(0.04, y + 0.08, 0.1)], vscale(dn, -1), "#d4e6ea", 32191 + y * 10, { w: 1.6, cull: false }); }
    const bq = card(K, D(0.18, 0.79, 0.07), 0.00042, () => juiceBottle({ level: o.level ?? 0.7, line: o.line ?? 0.72, glow: 1 })), b2 = card(K, D(0.42, 0.79, 0.07), 0.0004, () => bottleCard({ col: "#f6f6f2", band: "#3a5ad0", h: 330, w: 92 })), b3 = card(K, D(0.3, 1.09, 0.07), 0.00036, () => bottleCard({ col: "#7a3a2a", band: "#d0a04a", h: 260, w: 70 }));
    for (const c of [b3, b2, bq]) if (c) dsvg += c.svg;
  }
  // the door is a thick slab (6 cm): its free edge + top edge
  if (open > 0.01) { const th = -0.06; dsvg += fq(K, Ls, [D(dw, ym, 0), D(dw, y1 - 0.01, 0), D(dw, y1 - 0.01, th), D(dw, ym, th)], vnorm([Math.cos(ang), 0, -Math.sin(ang)]), "#d8dad6", 32199, { w: 2.2, cull: false }) + fq(K, Ls, [D(0, y1 - 0.01, 0), D(dw, y1 - 0.01, 0), D(dw, y1 - 0.01, th), D(0, y1 - 0.01, th)], [0, 1, 0], "#e8e8e4", 32198, { w: 1.6, cull: false }); }
  s += dsvg;
  S.add([-2.58, 0.9, 4.66], s, 0.2);
  if (open > 0.01) { const sp = P3(K, [[F.x0 + 0.05, 0.004, F.z0], [F.x1, 0.004, F.z0], [F.x1 + 0.5, 0.004, F.z0 - 1.3], [F.x0 - 0.2, 0.004, F.z0 - 1.2]]); if (sp) S.add([-2.58, 0, 3.5], `<path d="${pth(sp)}Z" fill="#e6fff0" opacity="${n(0.45 * open)}" style="mix-blend-mode:screen"/>`, 1.2); }
}
function tableSet(K, Ls, S, o) {
  const [tx, ty, tz] = H_.table, x0 = tx - 0.45, x1 = tx + 0.45, z0 = tz - 0.38, z1 = tz + 0.38; let c = "";
  for (const [lx, lz] of [[x0 + 0.04, z0 + 0.04], [x1 - 0.08, z0 + 0.04], [x0 + 0.04, z1 - 0.08], [x1 - 0.08, z1 - 0.08]]) c += bx(K, Ls, [lx, 0, lz], [lx + 0.04, ty - 0.03, lz + 0.04], CL.woodD, 32200 + lx * 10 + lz);
  c += bx(K, Ls, [x0, ty - 0.03, z0], [x1, ty, z1], CL.wood, 32210, { grain: "top" });
  // a plain check cloth runner
  c += patQuad(K, [tx - 0.2, ty + 0.002, z0 + 0.02], [1, 0, 0], [0, 0, 1], 0.4, z1 - z0 - 0.04, 0.0012, pat("check", { c1: "#c96a5a", bg: "#f2e8dc", s: 70 }), { nr: [0, 1, 0], op: 0.9 });
  S.add([tx, 0.5, tz], c, 0.15);
  for (const [dx, back] of [[-0.68, -1], [0.68, 1]]) { const cx = tx + dx, cz = tz; S.add([cx, 0.45, cz], bx(K, Ls, [cx - 0.2, 0.42, cz - 0.2], [cx + 0.2, 0.45, cz + 0.2], CL.wood, 32220 + dx * 10) + [[-0.18, -0.18], [0.15, -0.18], [-0.18, 0.15], [0.15, 0.15]].map(([a, b], k) => bx(K, Ls, [cx + a, 0, cz + b], [cx + a + 0.03, 0.42, cz + b + 0.03], CL.woodD, 32230 + k + dx)).join("") + bx(K, Ls, [cx + back * 0.18, 0.45, cz - 0.2], [cx + back * 0.2, 0.86, cz + 0.2], CL.wood, 32240 + dx * 10) + patQuad(K, [cx - 0.17, 0.452, cz - 0.17], [1, 0, 0], [0, 0, 1], 0.34, 0.34, 0.0012, pat("check", { c1: "#6a7ab0", bg: "#a9b6dc", s: 50 }), { nr: [0, 1, 0] }), 0.1); }
  // on the table: a teapot, one cup, a tissue box, soy sauce, his wallet (o.wallet), a small vase
  cardAt(S, K, [tx + 0.25, ty, tz + 0.18], 0.00035, () => teapot({}), -0.02);
  cardAt(S, K, [tx + 0.1, ty, tz + 0.22], 0.0003, () => cup({}), -0.03);
  cardAt(S, K, [tx - 0.3, ty, tz + 0.22], 0.00035, () => bottleCard({ col: "#3a1e18", band: "#c9302a", h: 220, w: 60, cap: "#c9302a" }), -0.02);
  if (o.wallet !== false) decalAt(S, K, [tx - 0.05, ty + 0.003, tz - 0.12], [1, 0, 0], [0, 0, 1], 0.00033, () => wallet({}), -0.1, { nr: [0, 1, 0] });
  if (o.watch !== false) decalAt(S, K, [tx + 0.13, ty + 0.004, tz - 0.06], [1, 0, 0], [0, 0, 1], 0.00028, () => wristWatch({}), -0.11, { nr: [0, 1, 0] });
  cardAt(S, K, [tx - 0.32, ty, tz - 0.25], 0.00035, () => tissueBox({}), -0.02);
}
// ---------------------------------------------------------------- TATAMI ROOM + THE OSHIIRE
function tatamiRoom(K, Ls, t, o, main) {
  const Rm = H_.rooms.tatami, W4 = wallsOf(Rm), S = bin(K), O_ = H_.osh;
  const gap = o.topOpen != null ? o.topOpen * 0.85 : (o.gap ?? 0);
  const holes = [[[...hU(W4[0], O_.x0, O_.x1, "x"), 0, 2.35]], [[...hU(W4[1], H_.kd[0], H_.kd[1], "x"), 0, 1.8], [...hU(W4[1], H_.hd[0], H_.hd[1], "x"), 0, 1.8]], [[...hU(W4[2], 5.6, 7.8, "z"), 0.75, 1.8]], []];
  // the closet interior first (behind the back wall): lower tier + the top tier with her
  let s = "";
  s += closetBody(K, Ls, t, o, gap);
  s += tatamiFloor(K, Ls, Rm) + floorFx(K, o, "tatami");
  s += shell(K, Ls, Rm, { holes, wall: "#dccaa0", specks: 40, kamoi: true, pillars: true, ceil: "#cfae7e" });
  const Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]);
  // shoji window (paper glows with the time of day)
  const glow = o.mode === "day" ? "#fbf6e6" : o.mode === "evening" ? "#a89ab8" : "#3a3850";
  { const [a, b] = hU(W4[2], 5.6, 7.8, "z"); for (let k = 0; k < 3; k++) { const u0 = a + k * (b - a) / 3 - (k ? 0.01 : 0), u1 = a + (k + 1) * (b - a) / 3 + 0.01; s += shoji(K, Ls, Fl, u0, u1, 0.75, 1.8, -0.03 + (k % 2) * 0.03, { glow, cols: 3, rows: 5 }); } s += casing(K, Ls, Fl, a, b, 0.75, 1.8, { col: CL.woodL, t: 0.05, sill: true }); }
  // the doorways' casings + the hall fusuma pair (o.hallDoor: metres the right panel is open)
  s += casing(K, Ls, Ff, ...hU(W4[1], H_.kd[0], H_.kd[1], "x"), 0, 1.8, { col: CL.woodL, t: 0.05 }) + casing(K, Ls, Ff, ...hU(W4[1], H_.hd[0], H_.hd[1], "x"), 0, 1.8, { col: CL.woodL, t: 0.05 });
  { const [a, b] = hU(W4[1], H_.hd[0], H_.hd[1], "x"), hw = (b - a) / 2 + 0.02, op = o.hallDoor ?? 0; s += fusuma(K, Ls, Ff, a, a + hw, 0, 1.8, -0.02, { pattern: "cloud", pullAt: 0.86 }) + fusuma(K, Ls, Ff, b - hw + op, b + op, 0, 1.8, -0.05, { pattern: "cloud", pullAt: 0.14 }); }
  // THE OSHIIRE front: pillars, lintel, the nakadana edge, tenbukuro, the four fusuma (the top-left one open by gap)
  s += oshiireFront(K, Ls, Fb, gap, o);
  // low table, cushions, tea things; the hanging lamp + pull cord; the tansu; his cardigan on a hanger on the kamoi
  const [lx, ly, lz] = H_.ltable; { let c = bx(K, Ls, [lx - 0.55, ly - 0.04, lz - 0.4], [lx + 0.55, ly, lz + 0.4], "#7a4a2a", 32300, { grain: "top" }); for (const [a, b] of [[-0.5, -0.35], [0.45, -0.35], [-0.5, 0.3], [0.45, 0.3]]) c += bx(K, Ls, [lx + a, 0, lz + b], [lx + a + 0.05, ly - 0.04, lz + b + 0.05], "#5a3420", 32310 + a + b); S.add([lx, 0.2, lz], c, 0.1); }
  for (const [dx, dz] of [[0, -0.72], [-0.85, 0.05]]) { const c = [lx + dx, 0.04, lz + dz]; S.add(c, bx(K, Ls, [c[0] - 0.27, 0, c[2] - 0.27], [c[0] + 0.27, 0.06, c[2] + 0.27], "#6a3a5a", 32320 + dx * 10, { cols: { top: "#7a4a6a" } }) + patQuad(K, [c[0] - 0.25, 0.062, c[2] - 0.25], [1, 0, 0], [0, 0, 1], 0.5, 0.5, 0.001, pat("seigaiha", { c1: "#5a2a4a", s: 60, bg2: "#7a4a6a" }), { nr: [0, 1, 0], op: 0.5 }), 0.05); }
  cardAt(S, K, [lx + 0.25, ly, lz + 0.1], 0.00032, () => teapot({ col: "#3a4a3a" }), -0.05);
  cardAt(S, K, [lx + 0.05, ly, lz + 0.15], 0.00026, () => cup({ col: "#c9b48a" }), -0.06);
  cardAt(S, K, [lx - 0.25, ly, lz - 0.05], 0.0004, () => folded({ col: "#e6e2d6" }), -0.06);
  { const lp = H_.lamp, on = o.mode === "evening" && (o.lampsOn || []).includes("tatami"); S.add(lp, tube3(K, [[lp[0], 2.4, lp[2]], [lp[0], lp[1] + 0.12, lp[2]]], [0.005, 0.005], "#2a2228", { seed: 32340 }) + bx(K, Ls, [lp[0] - 0.08, lp[1] + 0.06, lp[2] - 0.08], [lp[0] + 0.08, lp[1] + 0.1, lp[2] + 0.08], CL.woodD, 32345)
    // Sol r1-57: a washi pendant shade: a dark wood cap + bottom rim, wood ribs at the corners and mid-faces, a paler diffuser underneath
    + bx(K, Ls, [lp[0] - 0.22, lp[1] + 0.02, lp[2] - 0.22], [lp[0] + 0.22, lp[1] + 0.06, lp[2] + 0.22], CL.woodD, 32342) + bx(K, Ls, [lp[0] - 0.2, lp[1] - 0.16, lp[2] - 0.2], [lp[0] + 0.2, lp[1] + 0.02, lp[2] + 0.2], on ? "#fff4d6" : "#efe6cc", 32341, { flat: on }) + bx(K, Ls, [lp[0] - 0.21, lp[1] - 0.19, lp[2] - 0.21], [lp[0] + 0.21, lp[1] - 0.16, lp[2] + 0.21], CL.wood, 32343)
    + (() => { const q = P3(K, [[lp[0] - 0.19, lp[1] - 0.192, lp[2] - 0.19], [lp[0] + 0.19, lp[1] - 0.192, lp[2] - 0.19], [lp[0] + 0.19, lp[1] - 0.192, lp[2] + 0.19], [lp[0] - 0.19, lp[1] - 0.192, lp[2] + 0.19]]); return q && K.C[1] < lp[1] - 0.19 ? poly(q, on ? "#fffbea" : "#f6f0de", { seed: 32344, w: 1.4 }) : ""; })()
    + [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([dx, dz]) => ink3(K, [[lp[0] + dx * 0.201, lp[1] - 0.16, lp[2] + dz * 0.201], [lp[0] + dx * 0.201, lp[1] + 0.02, lp[2] + dz * 0.201]], { w: dx && dz ? 2.2 : 1.4, col: CL.woodD })).join("") + ink3(K, [[lp[0] + 0.1, lp[1] - 0.2, lp[2]], [lp[0] + 0.1, 1.15 + 0.02 * Math.sin(t * 2), lp[2] + 0.01 * Math.sin(t * 1.3)]], { w: 1.4, col: "#5a4a40" }), -0.2); }
  S.add([1.4, 0.5, 7.8], bx(K, Ls, [1.15, 0, 7.1], [1.6, 1.05, 8.5], "#6a3e24", 32350, { grain: true }) + [0.22, 0.48, 0.74].map((y, i) => ink3(K, [[1.149, y, 7.12], [1.149, y, 8.48]], { w: 1.8 }) + [7.45, 8.15].map((z) => bx(K, Ls, [1.13, y + 0.08, z - 0.06], [1.15, y + 0.11, z + 0.06], "#c9a043", 32360 + i + z)).join("")).join(""), 0.2);
  cardAt(S, K, [1.38, 1.05, 7.4], 0.0004, () => pottedPlant({ small: true }), -0.1);
  cardAt(S, K, [1.3, 1.05, 8.1], 0.00032, () => radio({}), -0.1);
  cardAt(S, K, [0.6, 1.88, 8.55], 0.0011, () => hangerCardigan({}), -0.4);
  if (o.hair && o.hair.room === "tatami") s += hairOnFloor(K, o.hair.pos);
  castIn(K, S, o, "tatami");
  return s + S.out();
}
function tatamiFloor(K, Ls, Rm) {
  const mats = [[-3.0, -2.08, 5.0, 6.8, "z"], [-2.08, -1.16, 5.0, 6.8, "z"], [-1.16, 0.68, 5.0, 5.9, "x"], [-1.16, 0.68, 5.9, 6.8, "x"], [0.68, 1.6, 5.0, 6.8, "z"], [-3.0, -1.16, 6.8, 7.7, "x"], [-3.0, -1.16, 7.7, 8.6, "x"], [-1.16, -0.24, 6.8, 8.6, "z"], [-0.24, 0.68, 6.8, 8.6, "z"], [0.68, 1.6, 6.8, 8.6, "z"]];
  let s = ""; const up = [0, 1, 0];
  mats.forEach(([x0, x1, z0, z1, ax], i) => {
    const P = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], q = P3(K, P); if (!q || !onScr(q, 100)) return;
    const col = i % 3 === 1 ? CL.tatamiL : i % 4 === 2 ? CL.tatamiD : CL.tatami, c = R.tone(Ls, col, P, up);
    s += `<path d="${pth(q)}Z" fill="${c}"/>`;
    // the weave: lines across the long side every 4 cm (one stroked path), darker every 5th
    const px = pxAt(K, cen(P)), step = px > 300 ? 0.025 : px > 120 ? 0.05 : 0.1; let d = "";
    if (ax === "z") { for (let z = z0 + step; z < z1; z += step) { const l = L3(K, [x0 + 0.03, 0.001, z], [x1 - 0.03, 0.001, z]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } }
    else for (let x = x0 + step; x < x1; x += step) { const l = L3(K, [x, 0.001, z0 + 0.03], [x, 0.001, z1 - 0.03]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; }
    if (d) s += `<path d="${d}" stroke="${mix(c, "#3a3018", 0.32)}" stroke-width="${n(clamp(px * 0.004, 0.6, 2.4))}" fill="none" opacity="0.8"/>`;
    // heri: the dark cloth borders along the two long edges
    const hb = ax === "z" ? [[[x0, 0.002, z0], [x0 + 0.03, 0.002, z0], [x0 + 0.03, 0.002, z1], [x0, 0.002, z1]], [[x1 - 0.03, 0.002, z0], [x1, 0.002, z0], [x1, 0.002, z1], [x1 - 0.03, 0.002, z1]]] : [[[x0, 0.002, z0], [x1, 0.002, z0], [x1, 0.002, z0 + 0.03], [x0, 0.002, z0 + 0.03]], [[x0, 0.002, z1 - 0.03], [x1, 0.002, z1 - 0.03], [x1, 0.002, z1], [x0, 0.002, z1]]];
    for (const H of hb) { const hq = P3(K, H); if (hq) s += `<path d="${pth(hq)}Z" fill="${R.tone(Ls, CL.heri, H, up)}"/>`; }
    s += poly(q, "none", { seed: 32400 + i, w: 1.6, over: 1 });
  });
  return s;
}
// the closet behind the back wall: lower tier (futon stack + boxes), the nakadana board, the top tier (dark plum,
// thin mattress, her, bottles, clothes, towel, bag). Lit only by what comes in (torches) + a faint ambient.
function closetBody(K, Ls, t, o, gap) {
  const O_ = H_.osh, inside = roomOf(K.C) === "closet" || K.C[2] > 8.55;
  if (!inside && gap < 0.004 && !o.lowerOpen) return "";
  const LC = [Lt([lerp(O_.x0, O_.x1, 0.3), 1.4, 8.4], { R: 0.35 + gap * 1.6 + (o.torches && o.torches.length ? 0.6 : 0), k: 0.5 + (o.torches && o.torches.length ? 0.9 : 0), hot: "#f2eef6", dark: CL.gap, amb: 0.04, glow: 0 }), ...(o.torches || []).map((tc) => Lt(tc.at, { R: 0.8, k: 1.2, hot: "#f2f4ff", dark: CL.gap, amb: 0.02, glow: 0 })), ...(o.closetLs || [])];
  return closetTop(K, LC, t, o);
}
// THE TOP TIER (also the main set for S18-S21 with the camera inside: closetTop3)
function closetTop(K, Ls, t, o) {
  const O_ = H_.osh, y0 = O_.mid, y1 = O_.top, S = bin(K); let s = "";
  const wallC = "#6e5a5e", boardC = "#9a7a5a";
  // inner walls (plywood) + ceiling board + the shelf floor (board)
  s += fq(K, Ls, [[O_.x0, y0, O_.z1], [O_.x1, y0, O_.z1], [O_.x1, y1, O_.z1], [O_.x0, y1, O_.z1]], [0, 0, -1], wallC, 32500, { w: 2 });
  s += fq(K, Ls, [[O_.x0, y0, O_.z0], [O_.x0, y0, O_.z1], [O_.x0, y1, O_.z1], [O_.x0, y1, O_.z0]], [1, 0, 0], wallC, 32501, { w: 2 }) + fq(K, Ls, [[O_.x1, y0, O_.z1], [O_.x1, y0, O_.z0], [O_.x1, y1, O_.z0], [O_.x1, y1, O_.z1]], [-1, 0, 0], wallC, 32502, { w: 2 });
  s += fq(K, Ls, [[O_.x0, y1, O_.z0], [O_.x1, y1, O_.z0], [O_.x1, y1, O_.z1], [O_.x0, y1, O_.z1]], [0, -1, 0], "#5a4a4e", 32503, { w: 2 });
  s += fq(K, Ls, [[O_.x0, y0, O_.z0], [O_.x1, y0, O_.z0], [O_.x1, y0, O_.z1], [O_.x0, y0, O_.z1]], [0, 1, 0], boardC, 32504, { w: 2 });
  for (let x = O_.x0 + 0.45; x < O_.x1; x += 0.45) s += ink3(K, [[x, y0 + 0.002, O_.z1], [x, y1, O_.z1 - 0.001]], { w: 1.6, col: "#3a2a2e", op: 0.7 });
  // plywood grain on the back wall: long wavy lines, a knot or two
  for (let i = 0; i < 14; i++) { const x = O_.x0 + 0.06 + i * 0.128 + 0.03 * h2(i, 1, 325), P = []; for (let j = 0; j <= 6; j++) P.push([x + 0.018 * Math.sin(j * 1.3 + i), lerp(y0 + 0.02, y1 - 0.02, j / 6), O_.z1 - 0.001]); s += ink3(K, P, { w: 1.2, col: "#4a3a3e", op: 0.45 }); }
  // Sol r2-19: no knot ovals on the back wall (they read as door pulls): plain plywood grain only
  // the thin mattress along x (futon, faded pink-grey, a dent where she lies)
  const mx0 = O_.x0 + 0.06, mx1 = O_.x1 - 0.12, mz0 = O_.z0 + 0.06, mz1 = O_.z1 - 0.06, mh = 0.06;
  const M = R.mesh3(K, Ls, 10, 4, (i, j) => { const u = i / 10, v = j / 4, edge = Math.min(u, 1 - u, v, 1 - v); return [lerp(mx0, mx1, u), y0 + mh * Math.min(1, edge * 8) - 0.018 * Math.sin(u * PI) * Math.sin(v * PI), lerp(mz0, mz1, v)]; }, (i, j) => (j === 0 ? "#b49aa0" : "#c4aab0"), { inside: [(mx0 + mx1) / 2, y0 - 0.2, (mz0 + mz1) / 2], edgeW: 1.8 });
  S.add([(mx0 + mx1) / 2, y0, mz0 + 0.1], M.svg + ink3(K, [[mx0 + 0.04, y0 + mh * 0.55, mz0 + 0.012], [mx1 - 0.04, y0 + mh * 0.55, mz0 + 0.012]], { w: 2.2, col: "#7a5a64", op: 0.9 }) + ink3(K, [[mx0 + 0.04, y0 + mh - 0.004, mz0 + 0.05], [mx1 - 0.04, y0 + mh - 0.004, mz0 + 0.05]], { w: 1.6, col: "#f0dce2", op: 0.7 }), 0.4);   // Sol r2 (R1-22, 27): the thin mattress' front edge: a piping seam + a lit top edge
  // things round her: plastic bottles (water / tea), folded clothes, a towel, a small bag, a plastic bag, a cup
  const things = [[[O_.x1 - 0.42, y0, O_.z1 - 0.2], 0.00045, () => bottleCard({ col: "#d6e6ee", band: "#7ab0d0", h: 360, w: 90, clear: true })], [[O_.x1 - 0.52, y0, O_.z1 - 0.12], 0.00045, () => bottleCard({ col: "#d9d0a6", band: "#7a9a4a", h: 360, w: 90, clear: true, level: 0.4 })], [[O_.x1 - 0.47, y0, O_.z1 - 0.3], 0.00045, () => bottleCard({ col: "#dde8ee", band: "#7ab0d0", h: 360, w: 90, clear: true, level: 0.1 })],
    [[O_.x0 + 0.17, y0 + 0.03, O_.z0 + 0.42], 0.0005, () => folded({ col: "#8a8aa0", n: 3 })], [[O_.x1 - 0.24, y0 + 0.06, O_.z1 - 0.2], 0.0006, () => folded({ col: "#c9b4a0", n: 3 })], [[O_.x0 + 0.62, y0 + 0.06, O_.z1 - 0.1], 0.0005, () => smallBag({})], [[O_.x1 - 0.16, 1.3, O_.z1 - 0.03], 0.00048, () => towel({ col: "#a8c4d0", hang: true, damp: true })], [[O_.x1 - 0.36, y0, O_.z1 - 0.1], 0.00045, () => plasticBag({})], [[O_.x1 - 0.44, y0 + 0.06, O_.z1 - 0.42], 0.00032, () => cup({ col: "#e6e2d6" })]];
  // Sol r2 (FIX 3, 15): every thing stands ON the mattress top (y0 + its 6 cm), with a soft contact shadow under it
  for (const [p0, m, f] of things) { const onM = p0[0] < mx1 && p0[2] > mz0 && p0[2] < mz1, p = [p0[0], Math.max(p0[1], y0 + (onM ? mh - 0.004 : 0)), p0[2]];
    if (p[1] < 1.2) { const P = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; P.push([p[0] + 0.07 * Math.cos(a), p[1] + 0.002, p[2] + 0.035 * Math.sin(a)]); } const q = P3(K, P); if (q) S.add([p[0], p[1], p[2] + 0.01], `<path d="${pth(q)}Z" fill="#2a1c22" opacity="0.4"/>`, 0.3); }
    cardAt(S, K, p, m, f, -0.02, { minZ: 0.15 }); }
  // HER (curled on her side, facing the doors, head toward the left jamb)
  if (o.woman !== false && (o.woman === true || !o.woman || o.woman.pose !== "stand")) { const w = o.woman && o.woman !== true ? o.woman : {}; const c = card(K, w.pos || [-2.0, y0 + 0.055, O_.z0 + 0.34], MPP.curled, () => womanCurled({ ...w, t }), { minZ: 0.2 }); if (c) S.card(c, 0.05); }
  s += S.out();
  // dust in any light that reaches in
  return s;
}
function oshiireFront(K, Ls, Fb, gap, o) {
  const O_ = H_.osh, Rm = H_.rooms.tatami, ua = O_.x0 - Rm.x0, ub = O_.x1 - Rm.x0, pw = O_.pw; let s = "";
  // the lower tier: two closed fusuma (waves)
  s += fusuma(K, Ls, Fb, ua, ua + pw, 0.02, O_.mid - 0.04, -0.06, { pattern: "seigaiha", pullAt: 0.86, pullY: 0.55, seed: 32600 }) + fusuma(K, Ls, Fb, ub - pw, ub, 0.02, O_.mid - 0.04, -0.03, { pattern: "seigaiha", pullAt: 0.14, pullY: 0.55, seed: 32610 });
  // the nakadana edge band between the tiers, the lintel + the tenbukuro (two small fusuma) above, the frame
  const band = (a, b, c, d, dd, col, sd) => fq(K, Ls, [Fb.P(a, c, dd), Fb.P(b, c, dd), Fb.P(b, d, dd), Fb.P(a, d, dd)], Fb.n, col, sd, { w: 1.8 });
  s += band(ua, ub, O_.mid - 0.04, O_.mid + 0.02, 0.0, CL.woodL, 32620) + band(ua - 0.08, ub + 0.08, O_.top, O_.top + 0.08, 0.02, CL.woodL, 32621);
  // READ (Fable v1 review): two tiers only. The tenbukuro (the small top cupboard) is plain plaster unless o.tenbukuro.
  if (o.tenbukuro) s += fusuma(K, Ls, Fb, ua, ua + 0.92, O_.top + 0.08, 2.35, -0.04, { pattern: "cloud", s: 80, pullAt: 0.84, seed: 32630 }) + fusuma(K, Ls, Fb, ub - 0.92, ub, O_.top + 0.08, 2.35, -0.02, { pattern: "cloud", s: 80, pullAt: 0.16, seed: 32640 });
  else s += band(ua - 0.08, ub + 0.08, O_.top + 0.08, 2.35, 0.0, "#dccaa0", 32631);
  // THE TOP TIER doors. THE GAP RECIPE (S02, S08, S16, S23 all the same): always between the top tier's left post and
  // the left door (back track), fill #1a0e1c over the full door height. READ: a true finger width is ~3 px in a wide
  // shot, so it is cheated to 5 cm (o.gapTrue keeps the true width; S17's close-up is drawn by gapEyes). The gap door is
  // the lightest plane in its room (flat #e6dcc4) and its round pull sits off-line from its twin's.
  const gc = o.gapCheat ?? 0.05, gv = gap > 0.003 && gap < gc && !o.gapTrue ? gc : gap, L0 = ua + gv, gapPx = pxAt(K, Fb.P(ua, 1.3));
  s += fusuma(K, Ls, Fb, L0, L0 + pw, O_.mid + 0.02, O_.top, -0.06, { pattern: "seigaiha", pullAt: 0.14, pullY: gv > 0.003 ? 0.58 : 0.5, seed: 32650, lit: gv > 0.003 && gv < 0.3 ? (o.gapSpill ? mix(o.gapDoor || "#e6dcc4", "#9a8ca8", 0.32 * o.gapSpill) : (o.gapDoor || "#e6dcc4")) : null }) + fusuma(K, Ls, Fb, ub - pw, ub, O_.mid + 0.02, O_.top, -0.025, { pattern: "seigaiha", pullAt: 0.86, seed: 32660 });
  GAP.w = null; GAP.svg = "";
  if (gv > 0.003 && gv < 0.3) {
    GAP.w = Fb.P(ua + gv / 2, (O_.mid + O_.top) / 2, 0);
    const q = P3(K, [Fb.P(ua, O_.mid + 0.02, -0.055), Fb.P(L0, O_.mid + 0.02, -0.055), Fb.P(L0, O_.top, -0.055), Fb.P(ua, O_.top, -0.055)]);
    if (q && !o.gapShowInside) {
      let gs = poly(q, "#1a0e1c", { seed: 32670, w: clamp(gapPx * 0.002, 1, 3) });
      if (q.length >= 4) { const wB = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), wT = Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]);
      if (Math.min(wB, wT) < 12) { const a = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], b = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2]; gs += `<path d="M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}" stroke="#1a0e1c" stroke-width="12"/>`; } }
      s += gs; GAP.svg = gs;
    }
    s += ink3(K, [Fb.P(L0 + 0.004, O_.mid + 0.03, -0.059), Fb.P(L0 + 0.004, O_.top - 0.01, -0.059)], { w: clamp(gapPx * 0.008, 3, 8), col: "#fff6e0", op: 0.85, taper: 0.1 });
    GAP.post = [Fb.P(ua - 0.006, O_.mid + 0.03, 0.032), Fb.P(ua - 0.006, O_.top - 0.01, 0.032)];   // the post's lit edge (drawn after the posts)
  }
  // the frame pillars + the floor sill (shikii) with its grooves
  s += band(ua - 0.08, ua, 0, 2.43, 0.03, CL.pillar, 32680) + band(ub, ub + 0.08, 0, 2.43, 0.03, CL.pillar, 32681) + band(ua, ub, 0, 0.025, 0.02, CL.woodL, 32682);
  if (GAP.post && gv > 0.003 && gv < 0.3) { const hl = ink3(K, GAP.post, { w: clamp(gapPx * 0.006, 3, 6), col: "#f6e6c8", op: 0.8, taper: 0.1 }); GAP.svg += hl; s += hl; } GAP.post = null;
  // Sol r2 (FIX 12): o.gapSpill (0..1): the dusk window + hall light falls across the whole front, not inside the gap door's
  // four edges only: one soft pool centred on the gap door washes the pillar, the rails, the lintel and the twin door, fading
  // out; the dark gap is drawn again on top so it stays the point of contrast
  if (o.gapSpill && gv > 0.003 && gv < 0.3) {
    const tri = P3(K, [Fb.P(L0 + pw * 0.35, (O_.mid + O_.top) / 2, -0.06), Fb.P(L0 + pw * 0.35 + 1.15, (O_.mid + O_.top) / 2, -0.06), Fb.P(L0 + pw * 0.35, O_.top, -0.06)]), cP = tri && [tri[0]], eP = tri && [tri[1]];
    if (tri && tri.length === 3) { const rad = Math.max(40, Math.hypot(eP[0][0] - cP[0][0], eP[0][1] - cP[0][1])), gid = uid("gs");
      const box = P3(K, [Fb.P(ua - 0.12, -0.02, -0.07), Fb.P(ub + 0.12, -0.02, -0.07), Fb.P(ub + 0.12, 2.45, -0.07), Fb.P(ua - 0.12, 2.45, -0.07)]);
      if (box && box.length >= 3) s += `<defs><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${n(cP[0][0])}" cy="${n(cP[0][1])}" r="${n(rad)}"><stop offset="0" stop-color="#efe2c8" stop-opacity="${n(0.42 * o.gapSpill)}"/><stop offset="0.45" stop-color="#e2d0b4" stop-opacity="${n(0.24 * o.gapSpill)}"/><stop offset="1" stop-color="#d8c4a8" stop-opacity="0"/></radialGradient></defs><path d="${pth(box)}Z" fill="url(#${gid})"/>`;
      s += GAP.svg; } }
  return s;
}
// the closet top tier as the main set (camera inside / at her level). o: open (0..1 the left door), woman, t, torch
export function closetTop3(K, t = 0, o = {}) {
  enter();
  const O_ = H_.osh, open = o.open ?? 1, Ls = [Lt(o.lightAt || [-2.3, 1.45, 8.1], { R: o.lightR || 1.0, k: o.lightK || 1.2, hot: "#eef0ff", dark: CL.gap, amb: 0.05, glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#3e302e"/>`;   // Sol r1-44/45/46: no black, unpainted-looking corners (dark wood tone)
  // the room beyond, seen out of the open door (dim, torch-lit tatami)
  s += tatamiRoom(K, lights("tatami", { mode: o.mode || "dark" }), t, { ...o, gap: open * 0.85, woman: false, room: "tatami" }, false);
  // Sol r2 (FIX 11, R1-45): the finished face of the closet below the shelf (the rail + the lower doors' plane in shadow), one
  // closed surface from pillar to pillar, so no recess or loose strips open under the shelf lip in the close views
  { const fz = O_.z0 - 0.004; s += fq(K, Ls, [[O_.x0 - 0.08, 0, fz], [O_.x1 + 0.08, 0, fz], [O_.x1 + 0.08, O_.mid - 0.04, fz], [O_.x0 - 0.08, O_.mid - 0.04, fz]], [0, 0, -1], "#4a3e40", 32590, { w: 2 }) + fq(K, Ls, [[O_.x0 - 0.08, O_.mid - 0.04, fz - 0.002], [O_.x1 + 0.08, O_.mid - 0.04, fz - 0.002], [O_.x1 + 0.08, O_.mid + 0.02, fz - 0.002], [O_.x0 - 0.08, O_.mid + 0.02, fz - 0.002]], [0, 0, -1], CL.woodL, 32591, { w: 2 }) + ink3(K, [[(O_.x0 + O_.x1) / 2, 0.03, fz - 0.003], [(O_.x0 + O_.x1) / 2, O_.mid - 0.05, fz - 0.003]], { w: 2, col: "#2a2024", op: 0.8 }); }
  s += closetTop(K, Ls, t, o);
  // the torch pool on her (#f0d9a8), o.pool false = none
  if (o.pool !== false) s += halo3(K, o.poolAt || [-2.42, 1.02, 8.92], o.poolR || 0.32, "#f0d9a8", o.poolK ?? 0.9, 32590);
  // the opened door frame edges near the lens + the room-side dust in the torch beam
  if (o.beam !== false) s += beam3(K, o.beamFrom || [-1.6, 1.5, 7.0], o.beamAt || [-2.2, 1.05, 8.95], 0.35, "#f2f4ff", 0.22);
  s += grade(K, Ls, o.grade ?? 0.35, "#2a1c3a", "#dfe6ff");
  return leave(s);
}
// ---------------------------------------------------------------- GENKAN + HALLWAY
function hallRoom(K, Ls, t, o, main) {
  const Rm = H_.rooms.hall, W4 = wallsOf(Rm), S = bin(K), gz = H_.genkanZ, gy = H_.genkanY;
  const holes = [[[...hU(W4[0], H_.hd[0], H_.hd[1], "x"), 0, 1.8]], [[...hU(W4[1], H_.frontDoor[0], H_.frontDoor[1], "x"), gy, 1.8]], [[...hU(W4[2], H_.kh[0], H_.kh[1], "z"), 0, 1.8]], [[...hU(W4[3], H_.bh[0], H_.bh[1], "z"), 0, 1.8]]];
  let s = "";
  // tataki (concrete, speckled) + the step-up (agarikamachi) + the wooden hallway floor
  const tq = [[Rm.x0, gy, 0], [Rm.x1, gy, 0], [Rm.x1, gy, gz], [Rm.x0, gy, gz]]; s += R.litPlane(K, Ls, tq, [0, 1, 0], "#b9b2a6", 32700, { w: 2 });
  { const q = P3(K, tq); if (q) s += dots(Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1])) - Math.min(...q.map((p) => p[1])), 120, { seed: 32701, col: "#6a645a", r0: 1.6, op: 0.6, inside: () => true }); }
  s += boardsFloor(K, Ls, Rm, { y: 0, z0: gz, col: "#c08a52", colD: "#9a6a3a", ax: "z", w: 0.11, seed: 32710 }) + floorFx(K, o, "hall");
  s += bx(K, Ls, [Rm.x0, gy, gz - 0.12], [Rm.x1, 0.0, gz], "#6a3e24", 32720, { grain: true });
  s += shell(K, Ls, Rm, { holes, wall: "#ece4d2", specks: 12 });
  const Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]);
  // the far fusuma pair into the tatami room (o.hallDoor metres open, the dark room beyond)
  { const [a, b] = hU(W4[0], H_.hd[0], H_.hd[1], "x"), hw = (b - a) / 2 + 0.02, op = o.hallDoor ?? 0; s += casing(K, Ls, Fb, a, b, 0, 1.8, { col: CL.wood, t: 0.05 }) + fusuma(K, Ls, Fb, b - hw - op, b - op, 0, 1.8, 0.05, { pattern: "cloud", pullAt: 0.14, seed: 32730 }) + fusuma(K, Ls, Fb, a, a + hw, 0, 1.8, 0.02, { pattern: "cloud", pullAt: 0.86, seed: 32740 }); }
  // the front sliding door (inside view): two panels, wooden frame, frosted pane glowing, the lock at the meeting stiles
  { const [a, b] = hU(W4[1], H_.frontDoor[0], H_.frontDoor[1], "x"), m = (a + b) / 2, op = (o.frontOpen || 0) * 0.48, glowC = o.frontGlow || (o.mode === "day" ? "#f6f2e6" : o.mode === "evening" ? "#8a7aa8" : "#2a2a44");   // o.frontGlow: the outside seen through the open door (S13: daylight while the hall is dark)
    if (op > 0.01) { const bq = P3(K, [Ff.P(a, gy, -0.05), Ff.P(b, gy, -0.05), Ff.P(b, 1.8, -0.05), Ff.P(a, 1.8, -0.05)]); if (bq) s += poly(bq, o.frontGlow || (o.mode === "day" ? "#c9d6c0" : glowC), { seed: 32749, w: 1.6 }); }
    for (const [u0, u1, d, k] of [[a, m + 0.02, 0.03, 0], [m - 0.02 - op, b - op, 0.06, 1]]) { s += fq(K, Ls, [Ff.P(u0, gy, d), Ff.P(u1, gy, d), Ff.P(u1, 1.8, d), Ff.P(u0, 1.8, d)], Ff.n, "#8a5a34", 32750 + k, { w: 2 }); const gq = P3(K, [Ff.P(u0 + 0.06, gy + 0.35, d + 0.003), Ff.P(u1 - 0.06, gy + 0.35, d + 0.003), Ff.P(u1 - 0.06, 1.72, d + 0.003), Ff.P(u0 + 0.06, 1.72, d + 0.003)]); if (gq) s += poly(gq, glowC, { seed: 32752 + k, w: 1.4 }) + ticks(Math.min(...gq.map((p) => p[0])), Math.min(...gq.map((p) => p[1])), Math.max(...gq.map((p) => p[0])) - Math.min(...gq.map((p) => p[0])), Math.max(...gq.map((p) => p[1])) - Math.min(...gq.map((p) => p[1])), 40, { seed: 32754 + k, col: "#ffffff", op: 0.5, len: 10, ang: 0.4 }); for (const y of [0.55, 1.0, 1.4]) s += ink3(K, [Ff.P(u0 + 0.06, y, d + 0.004), Ff.P(u1 - 0.06, y, d + 0.004)], { w: 2.4, col: "#6a3e24" }); }
    s += bx(K, Ls, Ff.P(m - 0.03, 0.75, 0.07), Ff.P(m + 0.03, 0.83, 0.09), "#c9c4b8", 32760) + bx(K, Ls, Ff.P(m - 0.012, 0.78, 0.09), Ff.P(m + 0.012, 0.8, 0.11), "#8a8478", 32761);   // the thumb-turn lock
    s += casing(K, Ls, Ff, a, b, gy, 1.8, { col: CL.wood, t: 0.05 }); }
  // the kitchen doorway with its noren (split curtain, plain indigo with a white wave), the bathroom door (frosted pane)
  { const [a, b] = hU(W4[2], H_.kh[0], H_.kh[1], "z"); s += casing(K, Ls, Fl, a, b, 0, 1.8, { col: CL.wood, t: 0.05 }); const sw = 0.03 * Math.sin(t * 1.1); for (let k = 0; k < 2; k++) { const u0 = a + k * (b - a) / 2 + 0.01, u1 = a + (k + 1) * (b - a) / 2 - 0.01; const P = [Fl.P(u0, 1.8, 0.04), Fl.P(u1, 1.8, 0.04), Fl.P(u1 + sw, 1.25, 0.05), Fl.P(u0 + sw, 1.25, 0.05)]; s += fq(K, Ls, P, Fl.n, "#2e4a7a", 32770 + k, { w: 2 }) + patQuad(K, Fl.P(u0 + 0.02, 1.48, 0.052), Fl.U, [0, -1, 0], u1 - u0 - 0.04, 0.16, 0.001, pat("seigaiha", { c1: "#e6ecf2", s: 70, bg2: "#2e4a7a" }), { op: 0.8 }); } }
  { const [a, b] = hU(W4[3], H_.bh[0], H_.bh[1], "z"), op = (o.bathDoor || 0) * (b - a), m = a; s += casing(K, Ls, Fr, a, b, 0, 1.8, { col: CL.wood, t: 0.05 }); if (op > 0.01) { const q = P3(K, [Fr.P(a, 0, -0.05), Fr.P(a + op, 0, -0.05), Fr.P(a + op, 1.8, -0.05), Fr.P(a, 1.8, -0.05)]); if (q) s += poly(q, "#2a2630", { w: 1.6 }); } s += fq(K, Ls, [Fr.P(a + op, 0, 0.02), Fr.P(b + op, 0, 0.02), Fr.P(b + op, 1.8, 0.02), Fr.P(a + op, 1.8, 0.02)], Fr.n, "#f2ece0", 32780, { w: 2 }); const gq = P3(K, [Fr.P(a + op + 0.1, 0.9, 0.023), Fr.P(b + op - 0.1, 0.9, 0.023), Fr.P(b + op - 0.1, 1.65, 0.023), Fr.P(a + op + 0.1, 1.65, 0.023)]); if (gq) s += poly(gq, "#dfe6e8", { seed: 32781, w: 1.4 }) + dots(Math.min(...gq.map((p) => p[0])), Math.min(...gq.map((p) => p[1])), Math.max(...gq.map((p) => p[0])) - Math.min(...gq.map((p) => p[0])), Math.max(...gq.map((p) => p[1])) - Math.min(...gq.map((p) => p[1])), 30, { seed: 32782, col: "#ffffff", op: 0.6, r0: 3 }); s += bx(K, Ls, Fr.P(b + op - 0.08, 0.95, 0.02), Fr.P(b + op - 0.05, 1.05, 0.035), "#a8a8b0", 32783); }
  // shoe cabinet (getabako) + a plant + key tray on it; shoes on the tataki, slippers on the step, umbrella stand
  S.add([1.42, 0.2, 0.5], bx(K, Ls, [1.24, gy, 0.05], [1.6, 0.62, 0.95], "#8a5a34", 32800, { grain: true }) + [0.33, 0.67].map((z, i) => ink3(K, [[1.239, gy + 0.05, z], [1.239, 0.6, z]], { w: 1.6 }) + bx(K, Ls, [1.225, 0.3, z - 0.1], [1.24, 0.33, z - 0.04], "#c9a043", 32801 + i)).join(""), 0.2);
  cardAt(S, K, [1.42, 0.62, 0.3], 0.00042, () => pottedPlant({ small: true }), -0.1);
  cardAt(S, K, [1.42, 0.62, 0.75], 0.0003, () => keyTray({}), -0.1);
  for (const [p, k, yaw] of [[[0.75, gy + 0.002, 0.55], "shoe", 0.1], [[0.95, gy + 0.002, 0.5], "shoe", -0.05], [[0.7, 0.002, 1.22], "slipper", 0], [[0.92, 0.002, 1.22], "slipper", 0.05]]) decalAt(S, K, p, [Math.cos(yaw), 0, Math.sin(yaw)], [-Math.sin(yaw), 0, Math.cos(yaw)], 0.00052, () => (k === "shoe" ? shoePair({}) : slipperPair({})), 0.3, { nr: [0, 1, 0], minZ: 0.08 });   // Sol r1-48: stay until carried below frame
  cardAt(S, K, [0.52, gy, 0.15], 0.0005, () => umbrellaStand({}), -0.05);
  decalAt(S, K, [0.402, 1.22, 1.3], [0, 0, 1], [0, -1, 0], 0.00032, () => switchPlate(), 0.3, { nr: [1, 0, 0] });
  decalAt(S, K, [1.598, 1.22, 3.1], [0, 0, -1], [0, -1, 0], 0.00032, () => switchPlate(), 0.3, { nr: [-1, 0, 0] });
  decalAt(S, K, [1.598, 1.45, 0.9], [0, 0, -1], [0, -1, 0], 0.00045, () => intercom(), 0.3, { nr: [-1, 0, 0] });
  { const q = P3(K, circ3([1.0, 2.37, 2.6], [1, 0, 0], [0, 0, 1], 0.14, 14)); if (q) S.add([1.0, 2.37, 2.6], shape(q, "#f2eee6", { seed: 32820, w: 1.8 }), -1); }
  if (o.hair && o.hair.room === "hall") s += hairOnFloor(K, o.hair.pos);
  castIn(K, S, o, "hall");
  return s + S.out();
}
// ---------------------------------------------------------------- BATHROOM
function bathRoom(K, Ls, t, o, main) {
  const Rm = H_.rooms.bath, W4 = wallsOf(Rm), S = bin(K);
  const holes = [[], [], [[...hU(W4[2], H_.bh[0], H_.bh[1], "z"), 0, 1.8]], [[...hU(W4[3], 2.4, 3.0, "z"), 1.5, 2.0]]];
  let s = R.litPlane(K, Ls, [[Rm.x0, Rm.fy, Rm.z0], [Rm.x1, Rm.fy, Rm.z0], [Rm.x1, Rm.fy, Rm.z1], [Rm.x0, Rm.fy, Rm.z1]], [0, 1, 0], "#9fb6b8", 32900, { w: 2 });
  s += patQuad(K, [Rm.x0, Rm.fy + 0.002, Rm.z0], [1, 0, 0], [0, 0, 1], Rm.x1 - Rm.x0, Rm.z1 - Rm.z0, 0.0012, pat("check", { c1: "#8aa4a8", s: 80 }), { nr: [0, 1, 0], op: 0.6 });
  s += shell(K, Ls, Rm, { holes, wall: "#d6e2e2", specks: 6, battens: false, ceil: "#e6ece8" });
  W4.forEach((W, i) => { const Fr = FrW(W); if (!seen(K, W, Fr.P(W.w / 2, 1))) return; for (const [a, b, c, d] of cutWall(W.w, Rm.fy, 1.4, ((holes[i] || []).map(([a, b, c, d]) => [a, b, c, d])))) s += patQuad(K, Fr.P(a, d, 0.004), W.U, [0, -1, 0], b - a, d - c, 0.0011, pat("check", { c1: "#c4d6d6", s: 90 }), { nr: W.n, op: 0.7 }); });
  s += aluWin(K, Ls, FrW(W4[3]), ...hU(W4[3], 2.4, 3.0, "z"), 1.5, 2.0, { view: "frost" });
  // the square tub with two lid boards, the stool + bowl, the damp towel on its rail, a small mirror, bottles
  if (!o.tubOpen) S.add([2.6, 0.3, 3.1], bx(K, Ls, [2.2, Rm.fy, 2.65], [3.0, 0.6, 3.6], "#e6eef0", 32910) + bx(K, Ls, [2.22, 0.6, 2.67], [2.98, 0.63, 3.12], "#c9d6d6", 32911) + bx(K, Ls, [2.22, 0.6, 3.13], [2.98, 0.63, 3.58], "#c9d6d6", 32912), 0.2);
  else {   // Sol r1-52 (o.tubOpen): the basin open (both lid boards stacked on the far half), a rim, the water, the tap + shower hose on the wall
    let tb = bx(K, Ls, [2.2, Rm.fy, 2.65], [3.0, 0.6, 3.6], "#e6eef0", 32910, { skip: ["top"] });
    for (const [a, b] of [[[2.2, 0.6, 2.65], [3.0, 0.64, 2.72]], [[2.2, 0.6, 3.53], [3.0, 0.64, 3.6]], [[2.2, 0.6, 2.65], [2.27, 0.64, 3.6]], [[2.93, 0.6, 2.65], [3.0, 0.64, 3.6]]]) tb += bx(K, Ls, a, b, "#f2f6f6", 32913, { w: 1.8 });
    tb += fq(K, Ls, [[2.27, 0.6, 2.72], [2.93, 0.6, 2.72], [2.93, 0.6, 3.53], [2.27, 0.6, 3.53]], [0, 1, 0], "#6f8f98", 32914, { w: 1.4 });
    const wq = P3(K, circ3([2.6, 0.601, 3.1], [1, 0, 0], [0, 0, 1], 0.22, 14, 0.28)); if (wq && wq.length >= 3) tb += shape(wq, "#9cc0c8", { line: false }).replace("/>", ' opacity="0.6"/>');
    tb += bx(K, Ls, [2.24, 0.64, 3.14], [2.96, 0.67, 3.58], "#c9d6d6", 32912) + bx(K, Ls, [2.24, 0.67, 3.16], [2.96, 0.7, 3.56], "#bccaca", 32915);
    tb += tube3(K, [[2.995, 0.78, 3.05], [2.9, 0.78, 3.05], [2.86, 0.72, 3.05]], [0.018, 0.016, 0.014], "#c9ccd2", { seed: 32916 }) + bx(K, Ls, [2.95, 0.83, 2.98], [2.99, 0.88, 3.12], "#d9dce2", 32917, { w: 1.4 });
    tb += tube3(K, [[2.95, 0.82, 3.12], [2.9, 0.62, 3.22], [2.95, 1.0, 3.3], [2.985, 1.5, 3.3]], [0.01, 0.01, 0.01, 0.01], "#8a8e96", { seed: 32918 }) + bx(K, Ls, [2.95, 1.48, 3.26], [2.99, 1.62, 3.34], "#d9dce2", 32919, { w: 1.4 });
    S.add([2.6, 0.3, 3.1], tb, 0.2); }
  cardAt(S, K, [2.0, Rm.fy, 2.4], 0.00045, () => bathStool({}), -0.05);
  cardAt(S, K, [1.85, 0.9, 1.84], 0.0005, () => towel({ col: "#c9d6e6", damp: true, hang: true }), -0.1);
  decalAt(S, K, [2.3, 1.45, 1.802], [1, 0, 0], [0, -1, 0], 0.0008, () => shape(pp(-150, -200, 150, -200, 150, 200, -150, 200), "#c9dce6", { seed: 32920, w: 3 }) + poly(pp(-120, -170, -60, -170, 100, 170, 40, 170), "#ffffff", { line: false }).replace("/>", ' opacity="0.4"/>'), 0.3, { nr: [0, 0, 1] });
  for (let k = 0; k < 3; k++) cardAt(S, K, [2.55 + k * 0.1, 0.63, 2.75], 0.00028, () => bottleCard({ col: ["#f2f2ee", "#e6c84a", "#7ab0d0"][k], band: "#5a6a7a", h: 260, w: 80 }), -0.05);
  castIn(K, S, o, "bath");
  return s + S.out();
}
// a long dark hair on the floor (a danger sign): a thin wavy ink line
const hairOnFloor = (K, p) => { const pts = []; for (let k = 0; k < 9; k++) pts.push([p[0] + k * 0.05, p[1] + 0.003, p[2] + 0.03 * Math.sin(k * 1.3)]); return ink3(K, pts, { w: clamp(pxAt(K, p) * 0.004, 1, 3), col: "#1a1416", op: 0.9, taper: 0.4 }); };

// ================================================================ PROPS (design px; standing cards: base centre at (0,0), up = -y)
// No lettering on any of them: bottles carry plain colour bands, the calendar plain squares, the phone plain keys.
export function kettle(o = {}) { const { col = "#c9ccd4", seed = 33000 } = o; let s = shape(pp(-150, 0, -170, -90, -130, -190, 130, -190, 170, -90, 150, 0), col, { seed, w: 3.4 }); s += shape(pp(-120, -180, -60, -230, 60, -230, 120, -180), mix(col, "#ffffff", 0.2), { seed: seed + 1, w: 3 }) + shape(ell(0, -240, 26, 14, 10), "#2a2228", { seed: seed + 2, w: 2.4 }); s += ink(pp(-110, -200, -100, -330, 100, -330, 110, -200), { w: 14, col: "#2a2228" }) + tube(pp(150, -90, 230, -170, 270, -190), [40, 30, 22], col, { seed: seed + 3, w: 3 }); s += poly(pp(-150, -120, -40, -150, -50, -40, -150, -20), "#ffffff", { line: false }).replace("/>", ' opacity="0.35"/>') + glint(-90, -150, 18); return s; }
export function riceCooker(o = {}) { const { seed = 33020 } = o; let s = shape(pp(-180, 0, -200, -150, -170, -260, 170, -260, 200, -150, 180, 0), "#f4f2ec", { seed, w: 3.6 }); s += shape(pp(-170, -250, -120, -330, 120, -330, 170, -250), "#e6e2d8", { seed: seed + 1, w: 3 }) + poly(pp(-60, -120, 60, -120, 60, -60, -60, -60), "#4a6a8a", { seed: seed + 2, w: 2.4 }) + shape(ell(-30, -90, 8, 8, 6), "#ff6a4a", { line: false }) + shape(ell(10, -90, 8, 8, 6), "#7ac06a", { line: false }) + ink(pp(-200, -150, 200, -150), { w: 3, col: "#b9b4a8" }) + ink(pp(-80, -330, 80, -330), { w: 12, col: "#8a8478" }); return s + glint(-110, -200, 16); }
export function dishRack(o = {}) { const { seed = 33040, cup2 = false } = o; let s = "";
  // plates standing in the rack, a bowl, his cup upside down, and (cup2) a SECOND cup upside down he did not use
  for (let i = 0; i < 4; i++) s += shape(ell(-180 + i * 50, -130, 22, 120, 14), ["#f4f2ec", "#e6eef2", "#f4f2ec", "#f2e6d6"][i], { seed: seed + i, w: 2.8 }) + ink(pp(-180 + i * 50, -240, -180 + i * 50, -20), { w: 2, col: "#b9c4cc", op: 0.8 });
  s += shape(pp(30, -10, 10, -110, 150, -110, 130, -10), "#c96a5a", { seed: seed + 10, w: 3 }) + shape(ell(80, -110, 70, 14, 12), "#a84a3a", { seed: seed + 11, w: 2.4 });
  const cupD = (x, c, sd) => shape(pp(x - 46, -10, x - 54, -100, x + 54, -100, x + 46, -10), c, { seed: sd, w: 3 }) + shape(ell(x, -100, 54, 12, 10), mix(c, "#000000", 0.15), { seed: sd + 1, w: 2.2 }) + ink(pp(x + 54, -70, x + 82, -64, x + 80, -36, x + 50, -34), { w: 6, col: mix(c, "#000000", 0.3) });
  s += cupD(220, "#e6dcc4", seed + 20); if (cup2) s += cupD(330, "#b9d0e6", seed + 22);
  s += poly(pp(-240, 0, 400, 0, 400, -14, -240, -14), "#c9ccd4", { seed: seed + 30, w: 2.6 }); for (let x = -230; x <= 390; x += 40) s += ink(pp(x, -14, x, -60), { w: 3, col: "#a8acb4" }); s += ink(pp(-240, -60, 400, -60), { w: 4, col: "#a8acb4" });
  return s; }
export function wristWatch(o = {}) { const { seed = 33060 } = o; return tube(pp(-200, 0, -60, 10), [44, 44], "#5a3a2a", { seed, w: 2.6 }) + tube(pp(60, 10, 200, 0), [44, 44], "#5a3a2a", { seed: seed + 1, w: 2.6 }) + shape(ell(0, 6, 64, 64, 16), "#c9ccd4", { seed: seed + 2, w: 3 }) + shape(ell(0, 6, 50, 50, 14), "#f6f4ee", { seed: seed + 3, w: 2 }) + ink(pp(0, 6, 0, -30), { w: 5 }) + ink(pp(0, 6, 26, 14), { w: 4 }) + dashRow(ell(0, 6, 42, 42, 14).concat([[42, 6]]), { seed: seed + 4, gap: 14, len: 6, col: "#4a4a52", op: 0.9 }); }
export function bottleCard(o = {}) { const { col = "#e8e2d0", band = "#3a7a4a", h = 300, w = 80, cap = "#e6e2d6", seed = 33080, clear = false, level = 1 } = o; let s = shape(pp(-w / 2, 0, -w / 2, -h * 0.68, -w * 0.22, -h * 0.84, -w * 0.2, -h * 0.94, w * 0.2, -h * 0.94, w * 0.22, -h * 0.84, w / 2, -h * 0.68, w / 2, 0), clear ? mix(col, "#ffffff", 0.45) : col, { seed, w: 2.8 });
  if (clear && level < 1) s += poly(pp(-w / 2 + 4, -2, w / 2 - 4, -2, w / 2 - 4, -h * 0.68 * level, -w / 2 + 4, -h * 0.68 * level), col, { line: false });
  s += poly(pp(-w / 2, -h * 0.25, w / 2, -h * 0.25, w / 2, -h * 0.45, -w / 2, -h * 0.45), band, { seed: seed + 1, w: 2 }) + poly(pp(-w * 0.22, -h * 0.94, w * 0.22, -h * 0.94, w * 0.22, -h * 1.02, -w * 0.22, -h * 1.02), cap, { seed: seed + 2, w: 2.2 });
  return s + ink(pp(-w * 0.3, -h * 0.6, -w * 0.3, -h * 0.1), { w: 3, col: "#ffffff", op: 0.6 }); }
export function tofu(o = {}) { const { seed = 33100 } = o; return poly(pp(-90, 0, 90, 0, 90, -70, -90, -70), "#f6f6f0", { seed, w: 2.6 }) + poly(pp(-90, -70, 90, -70, 70, -95, -110, -95), "#e8eef2", { seed: seed + 1, w: 2 }) + poly(pp(-90, -30, 90, -30, 90, -46, -90, -46), "#4a7ad0", { line: false }); }
export function bowlCover(o = {}) { const { seed = 33110 } = o; return shape(pp(-110, 0, -120, -60, 120, -60, 110, 0), "#e6dcc4", { seed, w: 2.8 }) + shape(pp(-130, -60, -100, -110, 100, -110, 130, -60), "#e6f2f6", { seed: seed + 1, w: 2 }).replace('fill="#e6f2f6"', 'fill="#e6f2f6" opacity="0.8"'); }
export function eggs(o = {}) { const { seed = 33120 } = o; let s = poly(pp(-120, 0, 120, 0, 110, -40, -110, -40), "#c9d6d6", { seed, w: 2.4 }); for (let i = 0; i < 5; i++) s += shape(ell(-96 + i * 48, -60, 22, 30, 10), "#f6ecd6", { seed: seed + i + 1, w: 2.2 }); return s; }
export function jar(o = {}) { const { col = "#d84a3a", seed = 33130 } = o; return shape(pp(-50, 0, -56, -110, -40, -130, 40, -130, 56, -110, 50, 0), col, { seed, w: 2.6 }) + poly(pp(-44, -130, 44, -130, 44, -160, -44, -160), "#e6e2d6", { seed: seed + 1, w: 2 }) + glint(-24, -80, 10); }
export function veg(o = {}) { const { seed = 33140 } = o; return shape(ell(-60, -40, 70, 44, 12), "#7ab04a", { seed, w: 2.6 }) + tube(pp(30, -20, 180, -60), [40, 30], "#e88a3a", { seed: seed + 1, w: 2.4 }) + shape(ell(-60, -40, 40, 22, 10), "#a8d06a", { line: false }); }
export function magnet(kind, c) { if (kind === "flower") { let s = ""; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; s += shape(ell(Math.cos(a) * 34, Math.sin(a) * 34, 26, 26, 8), c, { seed: 33150 + k, w: 2.4 }); } return s + shape(ell(0, 0, 22, 22, 8), "#f2c23a", { seed: 33156, w: 2.2 }); } if (kind === "fish") return shape(pp(-60, 0, -20, -30, 40, -20, 70, 0, 40, 20, -20, 30), c, { seed: 33160, w: 2.4 }) + shape(pp(-60, 0, -90, -26, -90, 26), c, { seed: 33161, w: 2.4 }) + shape(ell(30, -4, 6, 6, 6), PAL.ink, { line: false }); if (kind === "note") return poly(pp(-80, -100, 80, -100, 80, 100, -80, 100), c, { seed: 33170, w: 2.4 }) + shape(ell(0, -100, 16, 16, 8), "#e04a3a", { seed: 33171, w: 2 }) + [-50, -10, 30].map((y, i) => poly(pp(-60, y, 40 - i * 20, y, 40 - i * 20, y + 14, -60, y + 14), "#c9d6e6", { line: false })).join(""); return shape(ell(0, 0, 36, 36, 10), c, { seed: 33180, w: 2.4 }) + glint(-10, -12, 10); }
// the juice bottle in the door shelf: a plastic 1 L bottle, orange juice, a plain orange + green band (no text), HIS
// BLACK PEN LINE across it at o.line (share of the height), the juice at o.level. o.drawn 0..1 = how far the pen line is drawn
export function juiceBottle(o = {}) {
  const { level = 0.7, line = 0.72, drawn = 1, seed = 33200, glow = 0 } = o, w = 130, h = 420, top = -h * 0.78;
  const body = pp(-w / 2, 0, -w / 2 - 4, -h * 0.4, -w / 2, top, -w * 0.24, -h * 0.9, -w * 0.2, -h * 0.97, w * 0.2, -h * 0.97, w * 0.24, -h * 0.9, w / 2, top, w / 2 + 4, -h * 0.4, w / 2, 0);
  let s = shape(body, "#eef2ea", { seed, w: 3 });
  const ly = -h * 0.78 * clamp(level), id = "jb" + seed + Math.round(level * 1000);
  s += `<clipPath id="${id}"><path d="${pth(body)}Z"/></clipPath><g clip-path="url(#${id})"><rect x="-80" y="${n(ly)}" width="160" height="${n(-ly + 4)}" fill="#f29a1f"/><rect x="-80" y="${n(ly)}" width="160" height="10" fill="#f8c86a"/><rect x="30" y="${n(ly)}" width="16" height="${n(-ly)}" fill="#ffd690" opacity="0.6"/></g>`;
  s += ink(pp(-w / 2 + 2, ly, 0, ly + 4, w / 2 - 2, ly), { w: 2.4, col: "#c9742a" });
  // the plain label band (orange disc + a leaf shape, no letters)
  s += poly(pp(-w / 2 - 2, -h * 0.18, w / 2 + 2, -h * 0.18, w / 2 + 2, -h * 0.42, -w / 2 - 2, -h * 0.42), "#f6f0de", { seed: seed + 1, w: 2.4 }) + shape(ell(-14, -h * 0.3, 17, 17, 10), "#f28a2a", { seed: seed + 2, w: 2 }) + shape(pp(4, -h * 0.32, 20, -h * 0.36, 28, -h * 0.31, 10, -h * 0.29), "#4a9a3a", { seed: seed + 3, w: 2 }) + poly(pp(-w / 2 - 2, -h * 0.4, w / 2 + 2, -h * 0.4, w / 2 + 2, -h * 0.42, -w / 2 - 2, -h * 0.42), "#4a9a3a", { line: false });
  // cap + ribs
  s += poly(pp(-w * 0.22, -h * 0.97, w * 0.22, -h * 0.97, w * 0.22, -h * 1.06, -w * 0.22, -h * 1.06), "#2a8a4a", { seed: seed + 4, w: 2.4 }); for (let k = -2; k <= 2; k++) s += ink(pp(k * 10, -h * 0.97, k * 10, -h * 1.05), { w: 1.6, col: "#1a5a2a" });
  for (const y of [0.52, 0.62]) s += ink(pp(-w / 2, -h * y, 0, -h * y + 6, w / 2, -h * y), { w: 1.6, col: "#b9c4b4", op: 0.8 });
  // the pen line (black marker, slightly wobbly, with a hooked start)
  if (drawn > 0 && line > 0) { const py = -h * 0.78 * line, x0 = -w / 2 - 4, x1 = lerp(x0, w / 2 + 4, clamp(drawn)); s += ink(pp(x0, py - 2, (x0 + x1) / 2, py + 1, x1, py - 1), { w: 8, col: "#141014", taper: 0.06, seed: seed + 5 }); if (o.line2) { const p2 = -h * 0.78 * o.line2; s += ink(pp(x0, p2, 0, p2 + 2, w / 2 + 4, p2 - 1), { w: 7, col: "#141014", taper: 0.08, seed: seed + 6 }); } }
  s += poly(pp(-w / 2 + 10, -20, -w / 2 + 26, -20, -w / 2 + 26, top + 20, -w / 2 + 10, top + 20), "#ffffff", { line: false }).replace("/>", ' opacity="0.45"/>');
  if (glow) s += glint(-w / 2 + 18, top + 40, 14, "#ffffff");
  return s;
}
export function fruitBowl(o = {}) { const { seed = 33240 } = o; return shape(ell(-40, -60, 40, 40, 12), "#e84a3a", { seed, w: 2.6 }) + shape(ell(30, -64, 44, 40, 12), "#f2a43a", { seed: seed + 1, w: 2.6 }) + shape(ell(-5, -95, 36, 34, 12), "#d8c43a", { seed: seed + 2, w: 2.6 }) + shape(pp(-120, -40, 120, -40, 80, 0, -80, 0), "#5a7ab0", { seed: seed + 3, w: 3 }); }
// THE SMALL CAMERA: a little white webcam-like security camera on a small stand, lens + THE RED DOT (o.dot 0..1). yaw -1..1
export function smallCam(o = {}) {
  const { dot = 1, t = 0, yaw = 0, seed = 33260 } = o, lx = 40 * yaw; let s = "";
  s += poly(pp(-90, 0, 90, 0, 80, -30, -80, -30), "#d6d6d0", { seed, w: 3 }) + tube(pp(0, -30, 0, -120), [36, 30], "#c4c4be", { seed: seed + 1, w: 3 }) + shape(ell(0, -130, 30, 22, 10), "#b9b9b4", { seed: seed + 2, w: 2.4 });
  s += shape(pp(-150, -150, 150, -150, 160, -230, 150, -310, -150, -310, -160, -230), "#f2f2ee", { seed: seed + 3, w: 3.4 }) + poly(pp(-150, -150, 150, -150, 150, -170, -150, -170), "#c9c9c4", { line: false });
  s += shape(ell(lx, -230, 66, 66, 18), "#2a2a32", { seed: seed + 4, w: 3 }) + shape(ell(lx, -230, 44, 44, 16), "#141420", { seed: seed + 5, w: 2.4 }) + shape(ell(lx - 10, -240, 16, 14, 10), "#5a6aa0", { line: false }) + glint(lx - 16, -248, 12, "#ffffff");
  const on = dot * (0.75 + 0.25 * Math.sin(t * 5));
  s += shape(ell(110, -280, 14, 14, 10), on > 0.05 ? mix("#5a1a1a", "#ff2a2a", on) : "#5a1a1a", { seed: seed + 6, w: 2 }); if (on > 0.05) s += halo(110, -280, 70, "#ff3a2a", on, seed + 7) + glint(106, -284, 8, "#ffe2d6");
  s += tube(pp(130, -160, 200, -60, 260, 0), [10, 10, 10], "#2a2a30", { seed: seed + 8, w: 2 });
  return s;
}
export function calendar(o = {}) { const { seed = 33280 } = o; let s = poly(pp(-170, -280, 170, -280, 170, 280, -170, 280), "#fbf8ee", { seed, w: 3 }); s += poly(pp(-150, -260, 150, -260, 150, -40, -150, -40), "#9ac4d8", { seed: seed + 1, w: 2.2 }) + shape(pp(-150, -40, -80, -150, -20, -90, 40, -190, 150, -60, 150, -40), "#5a8a6a", { seed: seed + 2, w: 2.2 }) + shape(pp(20, -170, 40, -190, 60, -170), "#ffffff", { line: false }) + shape(ell(100, -210, 22, 22, 10), "#f2c23a", { seed: seed + 3, w: 2 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = -150 + c * 43, y = -20 + r * 56; s += poly(pp(x + 3, y + 3, x + 40, y + 3, x + 40, y + 52, x + 3, y + 52), c === 0 ? "#f6dcd6" : "#f2efe6", { seed: seed + 10 + r * 7 + c, w: 1.2, col: "#b9b0a0" }); if ((r * 7 + c) % 9 === 4) s += shape(ell(x + 21, y + 27, 14, 14, 8), "none", { seed: seed + 60 + r + c, w: 2.4, col: "#d84a3a" }); }
  return s + ink(pp(0, -296, 0, -280), { w: 4 }) + shape(ell(0, -300, 8, 8, 6), "#6a6a72", { line: false }); }
export const switchPlate = (seed = 33300) => poly(pp(-60, -100, 60, -100, 60, 100, -60, 100), "#f4f2ea", { seed, w: 2.6 }) + poly(pp(-36, -60, 36, -60, 36, 60, -36, 60), "#e6e2d6", { seed: seed + 1, w: 2 }) + ink(pp(-30, 0, 30, 0), { w: 2, col: "#b9b4a8" });
export const intercom = (seed = 33310) => poly(pp(-90, -160, 90, -160, 90, 160, -90, 160), "#efece4", { seed, w: 2.8 }) + poly(pp(-60, -120, 60, -120, 60, -20, -60, -20), "#4a5a5a", { seed: seed + 1, w: 2 }) + dots(-50, 20, 100, 60, 24, { seed: seed + 2, col: "#6a6a6a", r0: 3 }) + shape(ell(0, 120, 20, 20, 8), "#c9c4b8", { seed: seed + 3, w: 2 });
export function teapot(o = {}) { const { col = "#5a6a7a", seed = 33320 } = o; return shape(pp(-110, 0, -140, -80, -90, -150, 90, -150, 140, -80, 110, 0), col, { seed, w: 3 }) + shape(pp(-60, -150, 0, -180, 60, -150), mix(col, "#000000", 0.2), { seed: seed + 1, w: 2.4 }) + shape(ell(0, -184, 14, 10, 8), mix(col, "#000000", 0.3), { line: false }) + tube(pp(130, -70, 190, -120, 220, -130), [34, 22, 16], col, { seed: seed + 2, w: 2.6 }) + ink(pp(-120, -150, -80, -230, 80, -230, 120, -150), { w: 6, col: "#8a6a3a" }) + glint(-70, -110, 14); }
export function cup(o = {}) { const { col = "#e6dcc4", seed = 33340 } = o; return shape(pp(-60, 0, -70, -120, 70, -120, 60, 0), col, { seed, w: 2.8 }) + shape(ell(0, -120, 70, 16, 12), mix(col, "#5a3a2a", 0.35), { seed: seed + 1, w: 2.2 }) + ink(pp(-70, -60, 70, -60), { w: 3, col: mix(col, "#2a4a8a", 0.5), op: 0.8 }); }
export function wallet(o = {}) { const { seed = 33360 } = o;   // Sol r2 (R1-10): a bifold lying open a little: two leather halves, the fold, two plain card edges + a note
  return poly(pp(-190, -110, 0, -104, 0, 104, -190, 110), "#5a3a2a", { seed, w: 3 }) + poly(pp(0, -104, 180, -120, 196, 96, 0, 104), "#6e4834", { seed: seed + 1, w: 3 })
    + poly(pp(20, -96, 170, -110, 172, -80, 22, -70), "#e6dcc4", { seed: seed + 3, w: 2 }) + poly(pp(22, -64, 172, -74, 174, -46, 24, -38), "#8ab0d0", { seed: seed + 4, w: 2 }) + poly(pp(24, -32, 174, -40, 176, -14, 26, -6), "#d0a04a", { seed: seed + 5, w: 2 })
    + ink(pp(0, -104, 2, 0, 0, 104), { w: 5, col: "#2a1a14" }) + dashRow(pp(-180, -100, -10, -95, -10, 95, -180, 100, -180, -100), { seed: seed + 2, gap: 14, len: 8, col: "#c9a46a", op: 0.8 }) + dashRow(pp(10, 20, 186, 14, 188, 88, 10, 94), { seed: seed + 6, gap: 14, len: 8, col: "#d6b07a", op: 0.8 }); }
export function tissueBox(o = {}) { const { seed = 33370 } = o; return poly(pp(-120, 0, 120, 0, 120, -90, -120, -90), "#e6eef2", { seed, w: 2.8 }) + poly(pp(-120, -90, 120, -90, 100, -110, -100, -110), "#c9dce6", { seed: seed + 1, w: 2 }) + shape(pp(-30, -100, 0, -170, 30, -100), "#ffffff", { seed: seed + 2, w: 2 }) + shape(ell(-50, -45, 24, 24, 8), "#f2b4c4", { line: false }) + shape(ell(40, -50, 20, 20, 8), "#b4d0f2", { line: false }); }
export function folded(o = {}) { const { col = "#8a8aa0", n: k = 3, seed = 33380 } = o; let s = ""; for (let i = 0; i < k; i++) { const y = -i * 46, c = i % 2 ? mix(col, "#ffffff", 0.18) : col, dk = mix(c, "#000000", 0.3);
  // Sol r2 (R1-22): folded garments: a rounded fold at each end, a stitched hem, a collar/rib edge on the top one
  s += shape(pp(-150, y, 150, y, 162, y - 10, 164, y - 30, 156, y - 40, -156, y - 40, -164, y - 30, -162, y - 10), c, { seed: seed + i, w: 2.6 }) + ink(pp(150, y - 4, 158, y - 20, 150, y - 36), { w: 2, col: dk, op: 0.8 }) + ink(pp(-150, y - 4, -158, y - 20, -150, y - 36), { w: 2, col: dk, op: 0.8 }) + dashRow(pp(-140, y - 8, 140, y - 8), { seed: seed + 10 + i, gap: 9, len: 6, col: dk, op: 0.7 }) + ink(pp(-60, y - 40, -40, y - 24, -10, y - 40), { w: 1.6, col: dk, op: 0.6 }); }
  return s + shape(pp(-60, -k * 46 + 6, 60, -k * 46 + 6, 40, -k * 46 - 8, -40, -k * 46 - 8), mix(col, "#000000", 0.15), { seed: seed + 20, w: 2 }); }
export function pottedPlant(o = {}) { const { seed = 33400, small = false } = o, k = small ? 0.6 : 1; let s = shape(pp(-80 * k, 0, -100 * k, -140 * k, 100 * k, -140 * k, 80 * k, 0), "#b8643c", { seed, w: 3 }) + poly(pp(-104 * k, -140 * k, 104 * k, -140 * k, 104 * k, -165 * k, -104 * k, -165 * k), "#c87a4c", { seed: seed + 1, w: 2.4 }); for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.32; s += shape(pp(0, -150 * k, Math.cos(a) * 100 * k - 20 * k, -150 * k + Math.sin(a) * 200 * k, Math.cos(a) * 200 * k, -150 * k + Math.sin(a) * 230 * k, Math.cos(a) * 120 * k + 20 * k, -150 * k + Math.sin(a) * 180 * k), i % 2 ? "#4a8a3a" : "#6aa84a", { seed: seed + 2 + i, w: 2.4 }); } return s; }
export function radio(o = {}) { const { seed = 33420 } = o; return poly(pp(-180, 0, 180, 0, 180, -160, -180, -160), "#8a6a4a", { seed, w: 3 }) + shape(ell(-80, -80, 56, 56, 14), "#3a3030", { seed: seed + 1, w: 2.4 }) + dots(-126, -126, 92, 92, 30, { seed: seed + 2, col: "#6a5a50", r0: 3 }) + poly(pp(10, -120, 160, -120, 160, -90, 10, -90), "#e6dcc4", { seed: seed + 3, w: 2 }) + shape(ell(120, -45, 18, 18, 8), "#c9c4b8", { seed: seed + 4, w: 2 }) + ink(pp(140, -160, 220, -330), { w: 4, col: "#a8a8b0" }); }
export function hangerCardigan(o = {}) { const { col = CL.cast.cardiM, seed = 33440 } = o; let s = ink(pp(0, -10, 0, 30), { w: 5, col: "#8a8a92" }) + ink(pp(-200, 90, 0, 30, 200, 90), { w: 10, col: "#a87a4a" }); s += shape(pp(-200, 90, -240, 300, -220, 620, -60, 640, -40, 140, 0, 110, 40, 140, 60, 640, 220, 620, 240, 300, 200, 90), col, { seed, w: 3.4 }) + shape(pp(-40, 140, 0, 110, 40, 140, 30, 640, -30, 640), "#2a2026", { seed: seed + 1, w: 2 }); for (let i = 0; i < 5; i++) s += shape(ell(-50, 200 + i * 90, 10, 10, 6), "#e6dcc4", { seed: seed + 2 + i, w: 1.6 }); for (let r = 0; r < 8; r++) s += dashRow(pp(-210, 150 + r * 60, -60, 150 + r * 60), { seed: seed + 10 + r, gap: 14, len: 10, ang: r % 2 ? 0.6 : -0.6, col: mix(col, "#000000", 0.3), op: 0.5 }); return s; }
export function smallBag(o = {}) { const { seed = 33460 } = o; return shape(pp(-130, 0, -150, -150, 150, -150, 130, 0), "#7a4a3a", { seed, w: 3 }) + ink(pp(-80, -150, -60, -250, 60, -250, 80, -150), { w: 12, col: "#5a3428" }) + poly(pp(-150, -150, 150, -150, 140, -100, -140, -100), "#8a5a46", { seed: seed + 1, w: 2.4 }) + shape(ell(0, -110, 12, 12, 6), "#c9a043", { seed: seed + 2, w: 2 }) + dashRow(pp(-130, -20, 130, -20), { seed: seed + 3, gap: 12, len: 6, col: "#c9a07a", op: 0.7 }); }
export function towel(o = {}) { const { col = "#a8c4d0", seed = 33480, damp = false, hang = false } = o; if (hang) return shape(ell(0, -40, 16, 16, 10), "#8a8478", { seed: seed + 5, w: 2.4 }) + tube(pp(0, -40, 0, 10), [12, 10], "#6a645a", { seed: seed + 6, w: 2 }) + shape(pp(-20, 0, -150, 30, -170, 260, -140, 430, -90, 410, -40, 446, 20, 420, 80, 450, 130, 418, 168, 280, 150, 30, 20, 0), col, { seed, w: 3 }) + [[-90, 60, -110, 380], [-20, 40, -30, 400], [60, 50, 80, 400]].map(([a, b2, c, d], i) => ink(pp(a, b2, (a + c) / 2 + 8, (b2 + d) / 2, c, d), { w: 2.2, col: mix(col, "#000000", 0.3), op: 0.7, seed: seed + 7 + i })).join("") + [340, 370].map((y, i) => ink(pp(-162, y, -60, y + 8, 60, y - 4, 164, y + 6), { w: 9, col: i ? "#f2f2ee" : mix(col, "#2a4a6a", 0.45), op: 0.9, seed: seed + 11 + i })).join("") + ticks(-150, 420, 300, 30, 20, { seed: seed + 13, len: 14, ang: 1.57, angVar: 0.3, col: mix(col, "#000000", 0.3), op: 0.7, tw: 2 }) + (damp ? shape(pp(-120, 280, 120, 300, 110, 420, -110, 410), mix(col, "#2a4a6a", 0.25), { line: false }) + dots(-120, 300, 240, 120, 10, { seed: seed + 1, col: "#ffffff", r0: 3, op: 0.7 }) : "") + dashRow(pp(-150, 30, 150, 30), { seed: seed + 2, gap: 10, len: 8, col: mix(col, "#000000", 0.25) }); return shape(pp(-170, 0, 170, 0, 176, -50, 150, -70, -150, -70, -176, -50), col, { seed, w: 2.8 }) + dashRow(pp(-160, -10, 160, -10), { seed: seed + 3, gap: 10, len: 8, col: mix(col, "#000000", 0.25) }) + ink(pp(-120, -40, 120, -42), { w: 1.6, col: mix(col, "#000000", 0.3), op: 0.6 }); }
export function plasticBag(o = {}) { const { seed = 33500 } = o; return ink(pp(-90, -190, -110, -290, -40, -300, -20, -200), { w: 9, col: "#d8d8d2" }) + ink(pp(20, -200, 40, -300, 110, -290, 90, -190), { w: 9, col: "#d8d8d2" }) + ink(pp(-90, -190, -110, -290, -40, -300, -20, -200), { w: 2, col: "#8a8a94" }) + ink(pp(20, -200, 40, -300, 110, -290, 90, -190), { w: 2, col: "#8a8a94" }) + shape(pp(-120, 0, -150, -120, -100, -200, -60, -170, 0, -220, 60, -180, 110, -210, 150, -110, 120, 0), "#f2f2ee", { seed, w: 2.6 }).replace('fill="#f2f2ee"', 'fill="#f2f2ee" opacity="0.85"') + ink(pp(-60, -170, -20, -100, 30, -150), { w: 2, col: "#b9b9c4", op: 0.8 }); }
export function shoePair(o = {}) { const { seed = 33520, col = "#3a2a22" } = o; let s = ""; for (const x of [-70, 70]) s += shape(pp(x - 50, -140, x + 50, -140, x + 58, 60, x + 40, 140, x - 40, 140, x - 58, 60), col, { seed: seed + x, w: 3 }) + shape(pp(x - 34, -100, x + 34, -100, x + 30, 30, x - 30, 30), mix(col, "#000000", 0.4), { line: false }) + ink(pp(x - 20, 50, x + 20, 50), { w: 3, col: "#c9b48a", op: 0.8 }); return s; }
export function slipperPair(o = {}) { const { seed = 33540, col = "#7a8ab0" } = o; let s = ""; for (const x of [-75, 75]) s += shape(pp(x - 55, -150, x + 55, -150, x + 60, 60, x + 40, 150, x - 40, 150, x - 60, 60), "#e6dcc4", { seed: seed + x, w: 3 }) + shape(pp(x - 60, -40, x + 60, -40, x + 58, 140, x - 58, 140), col, { seed: seed + x + 1, w: 2.6 }); return s; }
export function umbrellaStand(o = {}) { const { seed = 33560 } = o; return poly(pp(-70, 0, 70, 0, 70, -260, -70, -260), "#6a7a8a", { seed, w: 3 }) + tube(pp(-20, -250, -40, -560, -10, -600), [24, 20, 14], "#2a3a6a", { seed: seed + 1, w: 2.6 }) + ink(pp(-10, -600, 10, -640, 30, -620), { w: 8, col: "#6a4a2a" }) + tube(pp(25, -250, 40, -520), [22, 16], "#8a2a2a", { seed: seed + 2, w: 2.6 }) + ink(pp(40, -520, 40, -560, 60, -575), { w: 7, col: "#2a2a2a" }); }
export function keyTray(o = {}) { const { seed = 33580 } = o; return shape(ell(0, -20, 120, 30, 14), "#c9a46a", { seed, w: 2.6 }) + ink(pp(-60, -30, 20, -40), { w: 6, col: "#a8a8b0" }) + shape(ell(-60, -30, 14, 10, 8), "none", { seed: seed + 1, w: 4, col: "#a8a8b0" }); }
export function bathStool(o = {}) { const { seed = 33600 } = o; return shape(pp(-120, -200, 120, -200, 110, -170, -110, -170), "#e6eef2", { seed, w: 3 }) + poly(pp(-100, -170, -80, 0, -50, 0, -60, -170), "#d6e2e6", { seed: seed + 1, w: 2.4 }) + poly(pp(100, -170, 80, 0, 50, 0, 60, -170), "#d6e2e6", { seed: seed + 2, w: 2.4 }) + shape(pp(110, -200, 250, -200, 230, -120, 130, -120), "#e6c84a", { seed: seed + 3, w: 2.6 }); }
// the dish cabinet (3D, against the kitchen front wall): glass doors in the upper half, plates + bowls + cups inside
function dishCab(K, Ls) {
  let s = ""; const z = 0.425;
  for (const [y0, y1] of [[1.0, 1.36], [1.4, 1.76]]) { const q = P3(K, [[-0.56, y0, z], [0.26, y0, z], [0.26, y1, z], [-0.56, y1, z]]); if (!q || q.length < 4) continue;   // near-plane clipped (camera at the front wall): skip s += poly(q, R.tone(Ls, "#6a5040", [0, y0, z], [0, 0, 1]), { w: 1.6 });
    for (let k = 0; k < 6; k++) { const c = card(K, [-0.48 + k * 0.13, y0 + 0.01, 0.25], 0.00028, () => (k % 3 === 0 ? shape(ell(0, -120, 110, 110, 16), ["#f4f2ec", "#e6eef2", "#f2d6c4"][k % 3], { seed: 33620 + k, w: 2.4 }) + shape(ell(0, -120, 60, 60, 12), "#d6dce6", { line: false }) : k % 3 === 1 ? shape(pp(-90, 0, -110, -90, 110, -90, 90, 0), "#c96a5a", { seed: 33630 + k, w: 2.4 }) + ink(pp(-100, -50, 100, -50), { w: 3, col: "#f2e6d6" }) : cup({ col: "#e6dcc4", seed: 33640 + k }))); if (c) s += c.svg; }
    s += `<path d="${pth(q)}Z" fill="#dfefff" opacity="0.22"/>` + ink([q[3], [(q[3][0] + q[1][0]) / 2, (q[3][1] + q[1][1]) / 2], q[1]], { w: 3, col: "#ffffff", op: 0.5 }); const m = P3(K, [[-0.15, y0, z + 0.002], [-0.13, y0, z + 0.002], [-0.13, y1, z + 0.002], [-0.15, y1, z + 0.002]]); if (m) s += poly(m, "#8a5a34", { w: 1.2 }); }
  for (const y of [0.25, 0.6]) s += ink3(K, [[-0.58, y, z + 0.001], [0.28, y, z + 0.001]], { w: 1.6 }) + bx(K, Ls, [-0.2, y + 0.12, z], [-0.08, y + 0.15, z + 0.02], "#c9a043", 33650 + y * 10);
  return s;
}

// ================================================================ PEOPLE (flat cards, feet at (0,0), design px; MPP = metres per px)
// THE MAN (57): short grey hair (side part, thin on top), metal glasses, a tidy kind face; white shirt + grey trousers at
// work, a brown cardigan at home. THE WOMAN (58): thin, long grey-black hair, grey cardigan, faded mauve skirt, bare
// feet; frightened, never a monster (no dramatic make-up, human eyes). OFFICERS: Japanese police, light-blue shirt under a
// navy vest, navy cap with a plain gold badge shape, white gloves, torch. Nobody is named; nothing is written.
export const MPP = { man: 0.0024, woman: 0.0024, officer: 0.0024, curled: 0.00105 };   // curled: her body ~1.33 m nose to toes on the 1.65 m mattress
const CC = CL.cast;
// the man's head. e: { back, side (profile, facing +x), look [x,y], brow (-1 worried), mouth "line" | "o" | "tight" | "open",
// lit: { col, k } a coloured light from below (the phone screen), glare (glasses catch the screen 0..1) }
export function manHead(e = {}) {
  const hw = 60, hh = 84, seed = 34000, hair = CC.hairM, hairD = "#9a968e", sk = e.skin || SKIN, sks = e.skinS || SKINS; let s = "";
  if (e.back) {
    // from behind (Fable v1: read as a striped helmet): the grey hair stops at the ear line, both ears, a strip of bare
    // neck (~4 cm), the glasses' arms, a lighter thinning crown (#cfcac0), a few short uneven comb strokes
    for (const sd of [-1, 1]) s += shape(ell(sd * hw * 0.98, hh * 0.05, hw * 0.17, hh * 0.24, 8), sk, { seed: seed + 2 + sd, w: 2.8 }) + fine(pp(sd * hw * 0.98, -hh * 0.06, sd * hw * 1.04, hh * 0.1, sd * hw * 0.96, hh * 0.2), { seed: seed + 4 + sd, w: 1.8 });
    // the skull (skin) first, then hair as a ragged cap of short grey tufts that stops above the ears; the crown thins to
    // scalp; darker short hair at the nape; no smooth outline (Fable/producer: "still looks like a helmet")
    s += shape(pp(0, -hh * 1.0, -hw * 0.86, -hh * 0.8, -hw * 0.98, -hh * 0.2, -hw * 0.84, hh * 0.22, 0, hh * 0.36, hw * 0.84, hh * 0.22, hw * 0.98, -hh * 0.2, hw * 0.86, -hh * 0.8), sk, { seed: seed + 5, jit: 1.5, w: 3.2 });
    { const P = [], N = 22; for (let i = 0; i <= N; i++) { const a = PI * (0.98 + 1.04 * i / N), r = 1 + 0.05 * (i % 2 ? 1 : -0.6) * (0.6 + h2(i, 1, 341)); P.push([Math.cos(a) * hw * 0.96 * r, -hh * 0.12 + Math.sin(a) * hh * 0.9 * r]); }
      const lo = []; for (let i = 0; i <= 12; i++) { const x = hw * 0.9 - i * hw * 0.15, y = hh * (0.12 + 0.1 * Math.sin(i / 12 * PI)) + (i % 2 ? 9 : -3) + 6 * h2(i, 2, 341); lo.push([x, y]); }
      s += shape([...P, ...lo], hair, { seed: seed + 6, jit: 1, w: 2.6 }); }
    s += shape(ell(-hw * 0.05, -hh * 0.66, hw * 0.46, hh * 0.24, 14), mix("#cfcac0", sk, 0.55), { line: false });   // thin crown: scalp through the hair
    s += shape(pp(-hw * 0.6, hh * 0.02, hw * 0.6, hh * 0.02, hw * 0.5, hh * 0.24, -hw * 0.5, hh * 0.24), mix(hair, "#4a4844", 0.45), { line: false });   // shorter, darker at the nape
    for (let k = 0; k < 7; k++) { const x = -hw * 0.75 + k * hw * 0.25 + (h2(k, 1, 340) - 0.5) * 12, y = -hh * (0.62 - 0.3 * h2(k, 2, 340)); s += ink(pp(x, y, x + 3 + 8 * h2(k, 3, 340), y + hh * (0.18 + 0.14 * h2(k, 4, 340))), { w: 2.2, col: hairD, op: 0.9, seed: seed + 10 + k }); }
    for (const sd of [-1, 1]) s += ink(pp(sd * hw * 1.02, -hh * 0.1, sd * hw * 0.84, -hh * 0.12, sd * hw * 0.7, -hh * 0.1), { w: 3.6, col: "#5a5a64" });   // the glasses' arms over the ears
    for (const sd of [-1, 1]) s += shape(ell(sd * hw * 0.98, hh * 0.05, hw * 0.17, hh * 0.24, 8), sk, { seed: seed + 2 + sd, w: 2.8 }) + fine(pp(sd * hw * 0.98, -hh * 0.06, sd * hw * 1.04, hh * 0.1, sd * hw * 0.96, hh * 0.2), { seed: seed + 4 + sd, w: 1.8 });
    return s;
  }
  if (e.side) {   // profile facing +x
    s += shape(pp(-hw * 0.7, -hh * 0.9, hw * 0.4, -hh * 1.0, hw * 0.85, -hh * 0.55, hw * 0.95, -hh * 0.1, hw * 1.12, hh * 0.12, hw * 0.92, hh * 0.3, hw * 0.98, hh * 0.52, hw * 0.75, hh * 0.62, hw * 0.7, hh * 0.92, hw * 0.2, hh * 1.05, -hw * 0.5, hh * 0.8, -hw * 0.9, hh * 0.2, -hw * 0.95, -hh * 0.4), sk, { seed: seed + 20, jit: 1.5, w: 3.4 });
    s += shape(ell(-hw * 0.15, hh * 0.05, hw * 0.17, hh * 0.24, 8), sk, { seed: seed + 21, w: 2.6 }) + fine(pp(-hw * 0.18, -hh * 0.06, -hw * 0.1, hh * 0.08, -hw * 0.18, hh * 0.18), { seed: seed + 22 });
    s += shape(pp(-hw * 0.95, -hh * 0.4, -hw * 0.7, -hh * 0.92, hw * 0.4, -hh * 1.04, hw * 0.78, -hh * 0.62, hw * 0.4, -hh * 0.66, 0, -hh * 0.5, -hw * 0.3, -hh * 0.2, -hw * 0.45, hh * 0.35, -hw * 0.85, hh * 0.25), hair, { seed: seed + 23, w: 3.2 });
    s += eye(hw * 0.58, -hh * 0.12, 9, { look: [1, 0], lid: 0.45, seed: seed + 24, skin: sks, bags: 1, white: "#f4f0ea" });
    s += shape(pp(hw * 0.38, -hh * 0.3, hw * 0.88, -hh * 0.3, hw * 0.88, -hh * 0.02, hw * 0.38, -hh * 0.02), "none", { seed: seed + 25, w: 3, col: "#6a6a74" }) + ink(pp(hw * 0.38, -hh * 0.2, -hw * 0.15, -hh * 0.12), { w: 3, col: "#6a6a74" });
    s += ink(pp(hw * 0.78, hh * 0.58, hw * 0.6, hh * 0.6), { w: 3 }) + ink(pp(hw * 0.4, -hh * 0.42, hw * 0.75, -hh * 0.46), { w: 4.5, col: "#8a8478" });
    return s;
  }
  const lk = e.look || [0, 0], br = e.brow ?? -0.3, L = e.lit;
  s += poly(pp(-hw * 0.42, hh * 0.6, hw * 0.42, hh * 0.6, hw * 0.48, hh * 1.25, -hw * 0.48, hh * 1.25), sks, { seed: seed + 30, w: 3 });
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 1.0, hh * 0.02, hw * 0.17, hh * 0.25, 8), sk, { seed: seed + 31 + sd, w: 2.8 }) + fine(pp(sd * hw * 1.02, -hh * 0.08, sd * hw * 0.96, hh * 0.08, sd * hw * 1.03, hh * 0.18), { seed: seed + 34 + sd });
  const face = pp(0, -hh, -hw * 0.84, -hh * 0.82, -hw, -hh * 0.12, -hw * 0.92, hh * 0.45, -hw * 0.62, hh * 0.92, 0, hh * 1.06, hw * 0.62, hh * 0.92, hw * 0.92, hh * 0.45, hw, -hh * 0.12, hw * 0.84, -hh * 0.82);
  s += shape(face, sk, { seed: seed + 36, jit: 2, w: 3.6 });
  s += shape(pp(hw * 0.35, -hh * 0.9, hw * 0.84, -hh * 0.82, hw, -hh * 0.12, hw * 0.92, hh * 0.45, hw * 0.62, hh * 0.92, hw * 0.3, hh * 0.9, hw * 0.55, hh * 0.25, hw * 0.4, -hh * 0.4), sks, { line: false });
  if (L) s += shape(pp(-hw * 0.8, hh * 0.25, 0, hh * 0.15, hw * 0.8, hh * 0.25, hw * 0.5, hh * 0.95, -hw * 0.5, hh * 0.95), mix(sk, L.col, 0.45 * (L.k ?? 1)), { line: false }) + shape(pp(-hw * 0.5, -hh * 0.2, hw * 0.5, -hh * 0.2, hw * 0.3, hh * 0.1, -hw * 0.3, hh * 0.1), mix(sk, L.col, 0.25 * (L.k ?? 1)), { line: false });
  // hair: grey, short, a side part on his left, the temples thin
  s += shape(pp(-hw * 1.02, -hh * 0.08, -hw * 0.98, -hh * 0.6, -hw * 0.6, -hh * 0.98, 0, -hh * 1.1, hw * 0.6, -hh * 1.0, hw * 0.98, -hh * 0.62, hw * 1.02, -hh * 0.1, hw * 0.86, -hh * 0.45, hw * 0.4, -hh * 0.72, -hw * 0.25, -hh * 0.66, -hw * 0.82, -hh * 0.42), hair, { seed: seed + 40, jit: 2, w: 3.4 });
  for (let k = 0; k < 6; k++) s += ink(pp(-hw * 0.3 + k * hw * 0.2, -hh * 0.98, -hw * 0.1 + k * hw * 0.22, -hh * 0.76), { w: 1.8, col: hairD, op: 0.8, seed: seed + 41 + k });
  s += ink(pp(-hw * 0.35, -hh * 1.04, -hw * 0.3, -hh * 0.7), { w: 2.6, col: hairD });   // the part
  // eyes (kind, a little tired), brows, nose, mouth, lines of age
  const ey = -hh * 0.1, ex = hw * 0.36, er = hw * 0.15;
  for (const sd of [-1, 1]) { s += eye(sd * ex + lk[0] * 4, ey, er, { look: lk, lid: e.lid ?? 0.5, blink: e.blink || 0, shock: e.shock || 0, seed: seed + 50 + sd, skin: sks, bags: 2, white: "#f4f0ea" }); s += ink(pp(sd * ex * 0.4, ey - er * 1.9 + (br < 0 ? -er * 0.5 : 0), sd * ex, ey - er * 2.3, sd * ex * 1.65, ey - er * 1.8 + (br < 0 ? er * 0.5 : 0)), { seed: seed + 53 + sd, w: 4.5, col: "#8a8478", taper: 0.35 }); }
  s += shape(pp(lk[0] * 6 - hw * 0.08, ey + er * 0.7, lk[0] * 9 - hw * 0.17, hh * 0.36, lk[0] * 9, hh * 0.44, lk[0] * 9 + hw * 0.15, hh * 0.36, lk[0] * 6 + hw * 0.06, ey + er * 0.7), PAL.skinH, { seed: seed + 56, w: 2.8 });
  for (const sd of [-1, 1]) s += fine(pp(sd * hw * 0.22, hh * 0.34, sd * hw * 0.38, hh * 0.56, sd * hw * 0.34, hh * 0.72), { seed: seed + 57 + sd, w: 2 });
  s += fine(pp(-hw * 0.32, -hh * 0.48, 0, -hh * 0.52, hw * 0.32, -hh * 0.48), { seed: seed + 59, w: 1.8 }) + fine(pp(-hw * 0.26, -hh * 0.38, 0, -hh * 0.41, hw * 0.26, -hh * 0.38), { seed: seed + 60, w: 1.6 });
  const my = hh * 0.62, m = e.mouth || "line";
  if (m === "o") s += shape(ell(lk[0] * 6, my + 4, hw * 0.12, hh * 0.1, 8), PAL.mouth, { seed: seed + 61, w: 2.6 });
  else if (m === "open") s += shape(pp(-hw * 0.2, my, hw * 0.2, my, hw * 0.12, my + hh * 0.16, -hw * 0.12, my + hh * 0.16), PAL.mouth, { seed: seed + 61, w: 2.6 });
  else s += ink(pp(lk[0] * 6 - hw * 0.24, my + (m === "tight" ? 4 : 0), lk[0] * 6, my + 3, lk[0] * 6 + hw * 0.24, my + (m === "tight" ? 4 : -1)), { seed: seed + 61, w: 3.2 });
  // the glasses: thin metal frames, the bridge, arms to the ears, a glint (or the phone screen reflected)
  for (const sd of [-1, 1]) { const cx = sd * ex + lk[0] * 2, lens = pp(cx - er * 1.9, ey - er * 1.25, cx + er * 1.9, ey - er * 1.3, cx + er * 1.95, ey + er * 1.15, cx - er * 1.8, ey + er * 1.25); s += shape(lens, "#dfe8f0", { line: false }).replace("/>", ' opacity="0.16"/>') + shape(lens, "none", { seed: seed + 62 + sd, w: 3.2, col: "#5a5a66" }); s += ink(pp(sd * (ex + er * 1.95), ey - er * 0.9, sd * hw * 0.98, ey - er * 0.6), { w: 3, col: "#5a5a66" });
    if (e.glare) s += poly(pp(cx - er * 1.2, ey - er * 0.5, cx + er * 0.9, ey - er * 0.7, cx + er * 1.0, ey + er * 0.5, cx - er * 1.1, ey + er * 0.7), e.glareCol || "#e6fff0", { line: false }).replace("/>", ` opacity="${n(0.75 * e.glare)}"/>`); else s += poly(pp(cx - er * 1.4, ey - er * 0.9, cx - er * 0.8, ey - er * 1.0, cx - er * 1.3, ey - er * 0.2), "#ffffff", { line: false }).replace("/>", ' opacity="0.6"/>'); }
  s += ink(pp(-er * 0.5, ey - er * 0.6, 0, ey - er * 0.9, er * 0.5, ey - er * 0.6), { w: 3, col: "#5a5a66" });
  return s;
}
// the woman's head. e: { back, turn (0 back .. 1 three-quarter toward the viewer), look, fear (0..1), blink }
export function womanHead(e = {}) {
  const hw = 50, hh = 80, seed = 34200, hair = CC.hairW, hairG = CC.hairWg, sk = "#e8b49e", sks = "#c48a80"; let s = "";
  const turn = clamp(e.turn ?? (e.back ? 0 : 1));
  // long hair behind (to mid-back)
  const hb = pp(-hw * 1.05, -hh * 0.6, -hw * 1.2, hh * 0.6, -hw * 1.25, hh * 2.2, -hw * 0.9, hh * 3.0, 0, hh * 3.15, hw * 0.9, hh * 3.0, hw * 1.25, hh * 2.2, hw * 1.2, hh * 0.6, hw * 1.05, -hh * 0.6);
  s += shape(hb, hair, { seed: seed + 1, jit: 3, w: 3.4 });
  for (let k = 0; k < 9; k++) { const x = -hw * 1.0 + k * hw * 0.25; s += ink(pp(x, -hh * 0.4, x * 1.15 + 3, hh * 1.2, x * 1.05, hh * 2.9), { w: 2, col: k % 3 === 1 ? hairG : "#1e1a1c", op: 0.75, seed: seed + 2 + k }); }
  if (turn < 0.5) {   // from behind (with the face sliver as she turns)
    s += shape(pp(0, -hh * 1.04, -hw * 0.9, -hh * 0.84, -hw * 1.05, -hh * 0.1, -hw * 1.1, hh * 0.8, 0, hh * 0.95, hw * 1.1, hh * 0.8, hw * 1.05, -hh * 0.1, hw * 0.9, -hh * 0.84), hair, { seed: seed + 20, jit: 2, w: 3.4 });
    s += ink(pp(0, -hh * 1.0, 2, -hh * 0.4), { w: 2.4, col: hairG });   // the parting
    if (turn > 0.05) { const k = turn * 2, x = hw * (1.05 - 0.25 * k); s += shape(pp(x - hw * 0.15 * k, -hh * 0.55, x + hw * 0.08, -hh * 0.5, x + hw * 0.18 * k, hh * 0.1, x + hw * 0.05, hh * 0.75, x - hw * 0.2 * k, hh * 0.6), sk, { seed: seed + 21, w: 2.6 }); if (k > 0.6) s += shape(ell(x + hw * 0.02, -hh * 0.12, 4 + 3 * k, 3 + 2 * k, 6), "#2a1a1e", { line: false }); s += ink(pp(x - hw * 0.15 * k, -hh * 0.6, x - hw * 0.2 * k, hh * 0.7), { w: 3, col: hair }); }
    return s;
  }
  const lk = e.look || [0, 0], fear = e.fear ?? 0.7, sx = lerp(0.35, 0, (turn - 0.5) * 2);   // sx: face shifted to her right while still turning
  const face = pp(0, -hh, -hw * 0.8, -hh * 0.82, -hw * 0.94, -hh * 0.15, -hw * 0.82, hh * 0.45, -hw * 0.5, hh * 0.9, 0, hh * 1.04, hw * 0.5, hh * 0.9, hw * 0.82, hh * 0.45, hw * 0.94, -hh * 0.15, hw * 0.8, -hh * 0.82).map(([x, y]) => [x * (1 - sx * 0.4) + sx * hw, y]);
  s += poly(pp(-hw * 0.32, hh * 0.6, hw * 0.32, hh * 0.6, hw * 0.36, hh * 1.3, -hw * 0.36, hh * 1.3), sks, { seed: seed + 30, w: 3 });
  s += shape(face, sk, { seed: seed + 31, jit: 1.5, w: 3.2 });
  s += shape(pp(hw * 0.4, -hh * 0.8, hw * 0.94, -hh * 0.15, hw * 0.82, hh * 0.45, hw * 0.5, hh * 0.9, hw * 0.35, hh * 0.85, hw * 0.55, hh * 0.2), sks, { line: false });
  for (const sd of [-1, 1]) s += fine(pp(sd * hw * 0.62, -hh * 0.05, sd * hw * 0.5, hh * 0.3, sd * hw * 0.55, hh * 0.5), { seed: seed + 32 + sd, w: 2.2 });   // hollow cheeks
  const ex = hw * 0.36, ey = -hh * 0.12, er = hw * 0.17, cx = sx * hw * 0.8;
  for (const sd of [-1, 1]) { s += eye(cx + sd * ex * (sd > 0 ? 1 - sx * 0.5 : 1), ey, er, { look: lk, lid: lerp(0.4, 0.12, fear), blink: e.blink || 0, seed: seed + 34 + sd, skin: sks, bags: 2, white: "#f2eee8" }); s += ink(pp(cx + sd * ex * 0.45, ey - er * 1.8 - fear * er * 0.6, cx + sd * ex, ey - er * 2.2 - fear * er * 0.9, cx + sd * ex * 1.55, ey - er * 1.9 - fear * er * 0.2), { seed: seed + 37 + sd, w: 3.4, col: "#3a3034", taper: 0.4 }); }
  s += shape(pp(cx - hw * 0.06, ey + er * 0.8, cx - hw * 0.13, hh * 0.38, cx, hh * 0.44, cx + hw * 0.1, hh * 0.38, cx + hw * 0.04, ey + er * 0.8), "#f4c4b0", { seed: seed + 40, w: 2.4 });
  s += fear > 0.5 ? shape(pp(cx - hw * 0.14, hh * 0.64, cx + hw * 0.14, hh * 0.64, cx + hw * 0.08, hh * 0.74, cx - hw * 0.08, hh * 0.74), PAL.mouth, { seed: seed + 41, w: 2.2 }) : ink(pp(cx - hw * 0.18, hh * 0.66, cx, hh * 0.64, cx + hw * 0.18, hh * 0.67), { w: 2.8, seed: seed + 41 });
  // hair in front: a centre parting, two curtains framing the thin face, a few grey strands
  for (const sd of [-1, 1]) s += shape(pp(cx, -hh * 1.06, cx + sd * hw * 0.9, -hh * 0.85, cx + sd * hw * 1.12, -hh * 0.1, cx + sd * hw * 1.2, hh * 1.4, cx + sd * hw * 0.92, hh * 1.6, cx + sd * hw * 0.86, hh * 0.4, cx + sd * hw * 0.7, -hh * 0.5, cx + sd * hw * 0.2, -hh * 0.85), hair, { seed: seed + 42 + sd, w: 3 });
  for (let k = 0; k < 4; k++) { const sd = k < 2 ? -1 : 1, u = k % 2 ? 0.98 : 0.86; s += ink(pp(cx + sd * hw * (u - 0.3), -hh * 0.92, cx + sd * hw * u, -hh * 0.1, cx + sd * hw * (u + 0.1), hh * 1.3), { w: 1.6, col: hairG, op: 0.8, seed: seed + 46 + k }); }   // Sol r1-8: grey strands on the hair curtains, never across the eyes
  return s;
}
// officer head (front): cap with a plain gold badge shape, a square face, no glasses
export function officerHead(e = {}) {
  if (e.back) return headBack({ hair: "#2a2026", cap: "police", seed: 34400 });
  const hw = 60, hh = 84, seed = 34410, lk = e.look || [0, 0], sk = e.skin || "#eeb08e", sks = "#c98670"; let s = "";
  s += poly(pp(-hw * 0.45, hh * 0.6, hw * 0.45, hh * 0.6, hw * 0.5, hh * 1.25, -hw * 0.5, hh * 1.25), sks, { seed: seed + 1, w: 3 });
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 1.0, hh * 0.05, hw * 0.16, hh * 0.24, 8), sk, { seed: seed + 2 + sd, w: 2.8 });
  s += shape(pp(0, -hh * 0.9, -hw * 0.9, -hh * 0.75, -hw, -hh * 0.1, -hw * 0.95, hh * 0.5, -hw * 0.6, hh * 0.98, 0, hh * 1.06, hw * 0.6, hh * 0.98, hw * 0.95, hh * 0.5, hw, -hh * 0.1, hw * 0.9, -hh * 0.75), sk, { seed: seed + 4, jit: 2, w: 3.6 });
  s += shape(pp(hw * 0.4, -hh * 0.8, hw * 0.9, -hh * 0.75, hw, -hh * 0.1, hw * 0.95, hh * 0.5, hw * 0.6, hh * 0.98, hw * 0.35, hh * 0.9, hw * 0.55, hh * 0.2), sks, { line: false });
  if (e.lit) s += shape(pp(-hw * 0.8, hh * 0.2, hw * 0.8, hh * 0.2, hw * 0.5, hh * 1.0, -hw * 0.5, hh * 1.0), mix(sk, e.lit, 0.5), { line: false }) + shape(pp(-hw * 0.6, -hh * 0.5, hw * 0.6, -hh * 0.5, hw * 0.4, -hh * 0.1, -hw * 0.4, -hh * 0.1), mix(sk, e.lit, 0.3), { line: false });
  const ey = -hh * 0.1, ex = hw * 0.36, er = hw * 0.15;
  for (const sd of [-1, 1]) { s += eye(sd * ex, ey, er, { look: lk, lid: e.lid ?? 0.35, shock: e.shock || 0, seed: seed + 5 + sd, skin: sks, bags: 1, white: "#f4f0ea" }); s += ink(pp(sd * ex * 0.4, ey - er * 2.0 - (e.brow ?? 0) * 6, sd * ex, ey - er * 2.5 - (e.brow ?? 0) * 8, sd * ex * 1.6, ey - er * 2.0), { w: 5, col: "#2a2026", seed: seed + 8 + sd }); }
  s += shape(pp(-hw * 0.08, ey + er * 0.7, -hw * 0.16, hh * 0.38, 0, hh * 0.46, hw * 0.15, hh * 0.38, hw * 0.06, ey + er * 0.7), PAL.skinH, { seed: seed + 10, w: 2.8 });
  s += (e.mouth === "o" ? shape(ell(0, hh * 0.66, hw * 0.1, hh * 0.08, 8), PAL.mouth, { seed: seed + 11, w: 2.4 }) : ink(pp(-hw * 0.24, hh * 0.64, 0, hh * 0.66, hw * 0.24, hh * 0.64), { w: 3.2, seed: seed + 11 }));
  // the cap: navy crown, black peak, the gold cord + a plain gold badge (a sun shape, no text)
  s += shape(pp(-hw * 1.05, -hh * 0.5, -hw * 1.15, -hh * 0.85, -hw * 0.8, -hh * 1.2, hw * 0.8, -hh * 1.2, hw * 1.15, -hh * 0.85, hw * 1.05, -hh * 0.5), "#1c2648", { seed: seed + 12, w: 3.6 });
  s += poly(pp(-hw * 1.05, -hh * 0.62, hw * 1.05, -hh * 0.62, hw * 1.05, -hh * 0.46, -hw * 1.05, -hh * 0.46), "#141a34", { seed: seed + 13, w: 2.6 }) + dashRow(pp(-hw * 1.0, -hh * 0.54, hw * 1.0, -hh * 0.54), { seed: seed + 14, gap: 10, len: 8, col: "#d8b04a", op: 0.95 });
  s += shape(pp(-hw * 1.0, -hh * 0.46, hw * 1.0, -hh * 0.46, hw * 0.8, -hh * 0.3, -hw * 0.8, -hh * 0.3), "#0e0e16", { seed: seed + 15, w: 2.6 }) + ink(pp(-hw * 0.7, -hh * 0.36, hw * 0.6, -hh * 0.38), { w: 2, col: "#5a5a6a", op: 0.8 });
  { let b = ""; for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; b += ink(pp(0, -hh * 0.84, Math.cos(a) * 16, -hh * 0.84 + Math.sin(a) * 16), { w: 3, col: "#e8c45a" }); } s += b + shape(ell(0, -hh * 0.84, 9, 9, 8), "#f2d46a", { seed: seed + 16, w: 2 }); }
  return s;
}
// arms that run off the card: a sleeve tube from the shoulder + a real hand at the end (5 fingers, width)
const sleeveHand = (axis, w, col, seed, o = {}) => { const end = axis[axis.length - 1], prev = axis[axis.length - 2], a = Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180 / PI - 90; return tube(axis, [w, w * 0.9, w * 0.78], col, { seed, w: 3.2 }) + g(hand({ skin: o.skin || SKIN, seed: seed + 5, curl: o.curl ?? 0.4, spread: o.spread ?? 0.6 }), { x: end[0], y: end[1], r: a + 180, sx: (o.hs || 0.55) * (o.flip || 1), sy: o.hs || 0.55 }); };
// a torch (flashlight) in design px, grip at (0,0), pointing +x; lit lens
export function torch(o = {}) { const { on = 1, seed = 34500 } = o; return tube(pp(-90, 0, 60, 0), [44, 44], "#1e1e26", { seed, w: 3 }) + poly(pp(60, -32, 120, -40, 120, 40, 60, 32), "#2a2a34", { seed: seed + 1, w: 3 }) + (on ? shape(ell(122, 0, 10, 36, 10), "#fbfbff", { seed: seed + 2, w: 2 }) + halo(130, 0, 80, "#eef2ff", 0.8, seed + 3) : "") + ink(pp(-60, -22, 30, -22), { w: 3, col: "#4a4a5a" }); }
// THE MAN. o: back, side, home (cardigan; default work shirt), arms ["down"|"phone"|"reach"|"up"...], look, brow, mouth,
// walk, keys (a key in the right hand), bag (groceries, S22), lit {col,k}, glare, hs (head size)
export function man(o = {}) {
  const home = o.home, bw = 112, bh = 300, legH = 250, top = -(legH + bh);
  const body = home ? CC.cardiM : CC.shirt, bodyS = home ? mix(CC.cardiM, "#000000", 0.25) : CC.shirtS, arms = o.arms || ["down", "down"];
  const tools = [null, null]; if (o.keys) tools[o.keysHand ?? 1] = { svg: g(ink(pp(0, 0, 0, 40), { w: 6, col: "#c9ccd4" }) + shape(ell(0, -8, 18, 14, 8), "#c9ccd4", { seed: 34601, w: 2 }) + shape(pp(-3, 40, 9, 40, 9, 48, 3, 52, -3, 48), "#c9ccd4", { seed: 34602, w: 1.6 }), { sx: o.keyScale || 1, sy: o.keyScale || 1 }), r: 85 * (o.keyTurn || 0) };   // o.keyScale: bigger in close framings   // o.keyTurn 0..1: the key turned in the lock
  if (o.bag) tools[0] = { svg: g(groceryBag({ sag: true }), { sx: 0.46, sy: 0.5 }) + shape(ell(0, 2, 22, 16, 8), "#e2ae98", { seed: 34603, w: 2 }) + ink(pp(-14, -6, -4, 10), { w: 2, col: "#8a5a4a" }), r: o.bagSway || 0 };   // Sol r2-21: a hand-sized bag, its handles through his fingers (the fist over them), a sway as he stops
  let s = person({ seed: 34600, bw, bh, legH, body, bodyS, legs: home ? "#4a4a52" : CC.trousers, boot: "#2a2226", buttons: !home, btn: "#e6e2d6", arms, walk: o.walk || 0, back: o.back, head: manHead({ back: o.back, side: o.side, look: o.look, brow: o.brow, mouth: o.mouth, lit: o.lit, glare: o.glare, shock: o.shock }), hs: o.hs ?? 1.3, handTool: tools, knit: home, sh: o.sh });
  s = noLantern(s, 34600);
  if (!home && !o.back && !o.side) s += shape(pp(-bw * 0.36, top - 4, 0, top + 40, bw * 0.36, top - 4, bw * 0.26, top + 26, 0, top + 56, -bw * 0.26, top + 26), CC.shirt, { seed: 34610, w: 2.6 });   // collar
  if (home && !o.back) for (let i = 0; i < 5; i++) s += shape(ell(-6, top + 60 + i * 50, 8, 8, 6), "#e6dcc4", { seed: 34620 + i, w: 1.6 });
  return s;
}
export function groceryBag(o = {}) { const { seed = 34640 } = o; let s = o.sag   // o.sag (Sol r2 FIX 21): a soft carried bag: narrow at the gathered handles, bellied + sagging at the bottom, the two handle loops rising into the fist at (0, 0)
    ? ink(pp(-60, 70, -30, 0, -6, -4), { w: 9, col: "#dcdcd4" }) + ink(pp(60, 70, 30, 0, 6, -4), { w: 9, col: "#dcdcd4" }) + shape(pp(-70, 60, -112, 160, -124, 236, -70, 276, 0, 284, 70, 276, 124, 236, 112, 160, 70, 60, 0, 72), "#f2f2ee", { seed, w: 3 }) + ink(pp(-60, 150, -40, 230), { w: 2, col: "#c9c9c2", op: 0.8 }) + ink(pp(54, 140, 40, 240), { w: 2, col: "#c9c9c2", op: 0.8 })
    : shape(pp(-110, 20, -130, 260, 130, 260, 110, 20), "#f2f2ee", { seed, w: 3 }) + ink(pp(-70, 30, -40, -20, 40, -20, 70, 30), { w: 8, col: "#e6e6e0" });
  if (o.sag) { s += shape(ell(-40, 64, 36, 26, 10), "#5a9a3a", { seed: seed + 1, w: 2.4 }) + tube(pp(26, 70, 54, 0), [26, 18], "#e8d6a8", { seed: seed + 2, w: 2.4 }); return s; } s += shape(ell(-50, 30, 40, 30, 10), "#5a9a3a", { seed: seed + 1, w: 2.4 }) + tube(pp(20, 40, 60, -40), [30, 20], "#e8d6a8", { seed: seed + 2, w: 2.4 }) + poly(pp(50, 30, 110, 30, 110, 80, 50, 80), "#f6f6f0", { seed: seed + 3, w: 2 }); return s; }
// THE WOMAN standing (the grainy figure in the feed). o: back (default true), turn 0..1 (head turning toward the viewer),
// walk, arms, sh
// THE FEED FIGURE (womanStand({ thin: true })): a real thin woman from behind, stooped 15 degrees at the open fridge.
// Hair 0.20 m wide ending at the shoulder blades, bony shoulders 0.36 m showing both sides, the right arm bent into the
// fridge (light through the elbow), a flat trapezoid skirt to mid-calf, two bare calves 0.07 m wide 0.10 m apart, bare
// heels. o.turn 0..1 = her head turns at most 70 degrees (a cheek and one eye dot, never a full face), shoulders 25,
// a 0.03 m hunch. o.walk = walk phase (S02), o.reach (default true when not walking), o.rim (the fridge rim light).
export function womanBack(o = {}) {
  const k = clamp(o.turn || 0), w = o.walk || 0, rk = typeof o.reach === "number" ? clamp(o.reach) : (o.reach ?? !w) ? 1 : 0, reach = rk > 0.5, seed = 34760, hair = CC.hairW, cardi = CC.cardi, skin = "#e6c8b6";
  // Sol r2 (R1-31/32): o.stride = the signed sideways travel per half step in card px. Each foot PLANTS for half the cycle (it slides
  // back under her exactly as far as the card travels) and swings forward lifted for the other half; with no stride the old lift steps
  const A = o.stride || 0, foot = (sd) => { if (!w) return [0, 0]; const u = (w + (sd > 0 ? 0.5 : 0)) % 1; return u < 0.5 ? [A * (1 - 4 * u), 0] : [A * (-1 + 4 * (u - 0.5)), (A ? 22 : 26) * Math.sin(2 * PI * (u - 0.5))]; };
  const hy = 12 * k, sR = 8 * k, sw = w ? Math.sin(2 * PI * w) : 0;   // Sol r1-31: real alternating steps + arm swing
  const legs = [-1, 1].map((sd) => { const cx = sd * 30, [fx, ly] = foot(sd), kx = cx + fx * 0.45; return { cx: cx + fx, ly, pts: pp(cx - 14, -134, cx + 15, -134, kx + 12, -66 - ly * 0.6, cx + fx + 10, -10 - ly, cx + fx - 10, -10 - ly, kx - 13, -66 - ly * 0.6) }; });
  const skirt = pp(-58, -398, 58, -398, 80, -132, -80, -132);
  const torso = pp(-60, -344, 60, -344, 66, -420, 72 + sR * 0.5, -498, 76 + sR, -518 + sR * 0.4, 52, -534, 22, -546, -22, -546, -52, -534, -76, -518, -73, -498, -66, -420);
  const hairS = pp(-40, -600 + hy, -45, -540 + hy, -42, -478, -28, -466, 0, -461, 28, -466, 42, -478, 45, -540 + hy, 40, -600 + hy);
  const head = ell(0, -588 + hy, 33, 44, 16);
  const armL = pp(-72, -514, -80 + 4 * sw, -440, -78 + 10 * sw, -362 - 4 * sw, -74 + 14 * sw, -304 - 6 * Math.abs(sw)), armD = pp(72 + sR, -514, 80 - 4 * sw, -440, 78 - 10 * sw, -362 + 4 * sw, 74 - 14 * sw, -304 - 6 * Math.abs(sw)), armR4 = pp(72 + sR, -514, 82, -492, 92, -456, 102, -420);
  // Sol r2-13: o.reach may be a number: the bent arm lowers over a few frames (S01 -> S02) instead of dropping in one
  const armRu = rk >= 1 ? pp(72 + sR, -514, 88, -470, 102, -420) : armD.map((p, i) => [lerp(p[0], armR4[i][0], rk), lerp(p[1], armR4[i][1], rk)]);
  let s = "";
  // the rim: the fridge light round her whole outline (a pale halo drawn behind the shapes)
  if (o.rim !== false) { const rim = (P, wd = 12) => `<path d="${pth(P)}Z" fill="#ffffff" stroke="#ffffff" stroke-width="${wd}" stroke-linejoin="round"/>`; s += [torso, skirt, hairS, head, ...legs.map((l) => l.pts)].map((P) => rim(P)).join("") + `<path d="${pth(armL)}" fill="none" stroke="#ffffff" stroke-width="34" stroke-linecap="round"/>` + `<path d="${pth(armRu)}" fill="none" stroke="#ffffff" stroke-width="34" stroke-linecap="round"/>`; }
  // the forearm going forward into the fridge (behind the body), then the calves + bare heels
  if (rk >= 1) s += tube(pp(102, -420, 84, -452, 52, -472), [20, 18, 15], cardi, { seed: seed + 1, w: 2.6 });
  else if (rk > 0.02) { const e = armRu[3]; s += tube(pp(e[0], e[1], lerp(e[0] + 2, 84, rk), lerp(e[1] + 40, -452, rk), lerp(e[0], 52, rk), lerp(e[1] + 70, -472, rk)), [20, 18, 15], cardi, { seed: seed + 1, w: 2.6 }); }
  for (const [i, l] of legs.entries()) { s += shape(l.pts, skin, { seed: seed + 2 + i, w: 2.6 }) + shape(ell(l.cx, -9 - l.ly, 13, 9, 10), mix(skin, "#b48a7a", 0.3), { seed: seed + 4 + i, w: 2.2 }) + fine(pp(l.cx - 4, -120, l.cx - 6, -70, l.cx - 3, -30), { seed: seed + 6 + i, w: 1.6 }); }
  // the flat faded skirt, three soft folds
  s += shape(skirt, CC.skirt, { seed: seed + 10, w: 3 }); for (const x of [-30, 4, 36]) s += ink(pp(x, -380, x * 1.2, -260, x * 1.35, -140), { w: 2, col: mix(CC.skirt, "#000000", 0.35), op: 0.7, seed: seed + 11 + x });
  // the grey cardigan: rounded back (stoop), shoulder blades, bony shoulder points, the knit
  s += shape(torso, cardi, { seed: seed + 20, w: 3.2 }) + shape(pp(-66, -420, -60, -344, -30, -344, -40, -420), CC.cardiS, { line: false });
  for (const sd of [-1, 1]) s += fine(pp(sd * 20, -500, sd * 44, -486, sd * 52, -456), { seed: seed + 22 + sd, w: 2 }) + fine(pp(sd * 66, -520, sd * 74, -512), { seed: seed + 24 + sd, w: 2.4 });
  for (let r = 0; r < 4; r++) s += dashRow(pp(-50 + r * 32, -360, -50 + r * 33, -440), { seed: seed + 26 + r, gap: 10, len: 7, ang: 0.6, col: mix(cardi, "#000000", 0.3), op: 0.4 });
  // arms: the left hangs (thin hand), the right upper arm out to the elbow
  s += tube(armL, [26, 22, 19, 16], cardi, { seed: seed + 30, w: 2.8 }) + shape(ell(armL[3][0], armL[3][1] + 12, 11, 16, 10), skin, { seed: seed + 31, w: 2 });
  s += tube(armRu, rk >= 1 ? [26, 23, 21] : [26, 22, 19, 16], cardi, { seed: seed + 32, w: 2.8 }); if (rk <= 0.02) s += shape(ell(armRu[3][0], armRu[3][1] + 12, 11, 16, 10), skin, { seed: seed + 33, w: 2 });
  // the head from behind + the long grey-black hair to the shoulder blades (one grey strand)
  s += shape(head, hair, { seed: seed + 40, w: 3 }) + shape(hairS, hair, { seed: seed + 41, jit: 2, w: 3 });
  for (let i = 0; i < 6; i++) { const x = -32 + i * 13; s += ink(pp(x * 0.8, -620 + hy, x * 1.05, -540 + hy, x, -470), { w: 1.8, col: i === 2 ? CC.hairWg : "#2a2428", op: 0.75, seed: seed + 42 + i }); }
  // the turn (over her right shoulder, toward the lens): a cheek sliver, one eye dot, the nose tip; never a full face
  // Sol r2 (R1-30): the turned cel: a bigger cheek + jaw line, the brow, one eye (white + dark iris) and the nose tip past the hair
  if (k > 0.05) { const x = 26 - 10 * k, W_ = 14 + 16 * k; s += shape(pp(x, -626 + hy, x + W_ * 0.7, -620 + hy, x + W_, -598 + hy, x + W_ + 4 * k, -584 + hy, x + W_ - 2, -570 + hy, x + W_ * 0.6, -552 + hy, x + 2, -548 + hy, x - 10 * k, -586 + hy), skin, { seed: seed + 50, w: 2.6 });
    s += shape(pp(x + W_ * 0.55, -562 + hy, x + W_ * 0.8, -566 + hy, x + W_ * 0.75, -556 + hy), mix(skin, "#b46a5a", 0.4), { line: false });   // the lips' corner
    if (k > 0.35) { const ex = x + W_ * 0.62, ey = -598 + hy; s += shape(ell(ex, ey, 5 + 4 * k, 3.5 + 2.5 * k, 10), "#f4efe8", { seed: seed + 51, w: 1.8 }) + `<circle cx="${n(ex + 2 * k)}" cy="${n(ey)}" r="${n(2.4 + 2.2 * k)}" fill="#1a1014"/>` + ink(pp(ex - 8, ey - 12, ex + 2, ey - 15, ex + 10, ey - 12), { w: 2.4, col: "#2a2428" }); }
    s += ink(pp(x - 8 * k, -620 + hy, x - 6 * k, -580 + hy, x - 2, -548 + hy), { w: 4, col: hair }); }
  return s;
}
export function womanStand(o = {}) {
  if (o.thin) return womanBack(o);
  const bw = 86, bh = 270, legH = 232, back = o.back ?? true;
  let s = person({ seed: 34700, bw, bh, legH, body: CC.cardi, bodyS: CC.cardiS, skirt: true, legs: CC.skirt, boot: "#e2b4a0", buttons: false, arms: o.arms || ["down", "down"], walk: o.walk || 0, back, head: womanHead({ back, turn: back ? o.turn || 0 : 1, look: o.look, fear: o.fear }), hs: 1.25, knit: true, sh: o.sh });
  // the faded skirt over the cardigan's lower edge
  s += shape(pp(-bw * 0.95, -legH * 0.62, bw * 0.95, -legH * 0.62, bw * 1.1, -26, -bw * 1.1, -26), CC.skirt, { seed: 34710, w: 3 }) + shape(pp(-bw * 0.95, -legH * 0.62 - 80, bw * 0.95, -legH * 0.62 - 80, bw * 0.98, -legH * 0.62 + 10, -bw * 0.98, -legH * 0.62 + 10), CC.cardi, { seed: 34711, w: 3 });
  return s;
}
// THE WOMAN curled up on her side (lying along +x, head at the LEFT, facing the viewer), on the mattress line y = 0.
// o: eyes ("open" | "shut"), look, fear, grip 0..1 (her thin hands at the mattress edge), toes (curl 0..1), t (a breath)
export function womanCurled(o = {}) {
  // Polish pass: one soft curled body (no planks, no balls, no waving). She lies on her side facing us, head at the left on
  // folded clothes, knees drawn up to her chest under the skirt, shins folded back under the thighs, bare feet tucked by her
  // hips; both thin hands up near her face, the lower one over the mattress edge (S20 grip), the upper one at her chin.
  const { look = [0, 0], fear = 0.8, grip = 0.8, toes = 0.6, t = 0 } = o, br = 1 + 0.012 * Math.sin(t * 2.2), seed = 34800; let s = "";
  const SK = "#e2ae98", SKD = "#cf9882", SKS = "#b88272";
  // hair spread on the mattress behind her head
  s += shape(pp(-640, 0, -700, -70, -660, -170, -560, -230, -470, -200, -420, -120, -380, -30, -360, 0), CC.hairW, { seed: seed + 1, jit: 3, w: 3.2 });
  for (let k = 0; k < 8; k++) s += ink(pp(-640 + k * 30, -10, -600 + k * 22, -120, -540 + k * 15, -200), { w: 2, col: k % 3 === 1 ? CC.hairWg : "#1e1a1c", op: 0.75, seed: seed + 2 + k });
  // the shins + feet first (folded back under the thighs): soft calves, thin ankles, bare heels to the right
  s += shape(pp(-120, -96, -40, -120, 60, -92, 120, -70, 150, -52, 140, -36, 90, -40, 10, -58, -110, -54), SKD, { seed: seed + 50, jit: 1.5, w: 2.6 });
  s += shape(pp(-110, -60, -30, -78, 70, -52, 130, -30, 156, -14, 140, 0, 80, -4, -10, -18, -110, -10), SK, { seed: seed + 51, jit: 1.5, w: 2.6 });
  // Sol r1-27: two separate bare feet: a thin ankle with its bone, a round heel, the arch, five toes that curl under (toes 0..1),
  // pale nails; contact shadows on the mattress (lower foot) and on the lower foot (upper foot)
  s += shape(ell(178, 2, 70, 7, 12), "#3a2a30", { line: false }).replace("<path", '<path opacity="0.45"') + shape(ell(144, 3, 16, 4 + 2 * toes, 10), "#3a2a30", { line: false }).replace("<path", '<path opacity="0.55"') + ink(pp(118, 0, 144, 5 + 2 * toes, 170, 0), { w: 1.8, col: "#7a5a64", op: 0.8 });   // Sol r2 (R1-27): the lower heel presses a dent into the mattress
  let ft = "";
  for (const [x, y, sd] of [[154, -10, 1], [150, -50, 0]]) { const col = sd ? SK : SKD, dk = mix(col, "#000000", 0.28);
    if (!sd) ft += shape(ell(x + 22, y + 22, 40, 6, 10), "#3a2a30", { line: false }).replace("<path", '<path opacity="0.35"');
    ft += shape(pp(x - 18, y - 13, x - 4, y - 15, x + 22, y - 16, x + 46, y - 12, x + 52, y - 4, x + 48, y + 8, x + 30, y + 9, x + 12, y + 6, x - 4, y + 12, x - 16, y + 12, x - 22, y + 2), col, { seed: seed + 52 + sd, w: 2.4 });
    ft += shape(ell(x - 12, y + 6, 9, 7, 10), mix(col, "#ffffff", 0.12), { line: false }) + ink(pp(x - 20, y + 10, x - 12, y + 13, x - 3, y + 10), { w: 1.6, col: dk, op: 0.9 });   // the round heel
    ft += shape(ell(x - 2, y - 7, 3.4, 2.6, 6), dk, { line: false }) + ink(pp(x + 10, y + 6, x + 22, y + 3, x + 32, y + 8), { w: 1.4, col: dk, op: 0.8 });   // ankle bone + the arch
    for (let k = 0; k < 5; k++) { const ty = y - 12 + k * 5.2, ln = 12 - k * 1.2, cx = x + 47 - k * 1.4, ex = cx + ln * (1 - 0.55 * toes), ey = ty + ln * 0.9 * toes, T = pp(cx - 2, ty, cx + ln * 0.6, ty + toes * 1.5, ex, ey); ft += tube(T, [7.2 - k * 0.6, 6.6 - k * 0.55, 5.8 - k * 0.5], "#4a2a28", { line: false }) + tube(T, [5.2 - k * 0.45, 4.7 - k * 0.4, 4.1 - k * 0.38], col, { seed: seed + 54 + k + sd * 5, w: 0.8 }) + shape(ell(ex, ey, 2.1, 1.7, 6), "#f6e2d8", { line: false }); } }
  s += g(ft, { x: 150, y: 0, sx: 1.7, px: 150, py: 0 });   // Sol r2 (R1-27): adult-sized bare feet (they were 7 cm long)
  // the curled torso: cardigan, rounded back on top, hunched shoulders toward the head
  const torso = pp(-420, -20, -440, -140 * br, -390, -222 * br, -280, -258 * br, -150, -250 * br, -40, -206, 20, -130, 10, -40, -120, -14);
  s += shape(torso, CC.cardi, { seed: seed + 20, jit: 2, w: 3.4 });
  s += shape(pp(-390, -222 * br, -280, -258 * br, -150, -250 * br, -40, -206, -90, -196, -220, -228, -340, -206), CC.cardiS, { line: false });
  for (let r = 0; r < 5; r++) s += dashRow(pp(-400 + r * 70, -40, -385 + r * 70, -195 * br), { seed: seed + 30 + r, gap: 12, len: 9, ang: 0.6, col: mix(CC.cardi, "#000000", 0.3), op: 0.4 });
  // the skirt over the drawn-up thighs: one soft rounded mass from the hips up to the knees in front of her chest
  s += shape(pp(30, -40, 46, -120, 0, -188, -90, -218, -190, -214, -262, -176, -276, -120, -246, -70, -170, -44, -60, -30), CC.skirt, { seed: seed + 40, jit: 2, w: 3.2 });
  s += shape(pp(-262, -176, -276, -120, -246, -70, -200, -62, -236, -110, -240, -160), mix(CC.skirt, "#000000", 0.18), { line: false });   // the knees' shadow side
  for (const [x0, y0, x1, y1] of [[-30, -170, -200, -196], [-10, -110, -210, -132], [0, -60, -190, -70]]) s += ink(pp(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 - 6, x1, y1), { w: 2.2, col: mix(CC.skirt, "#000000", 0.38), op: 0.6, seed: seed + 41 + x0 });
  // the head on its side, resting on the mattress, eyes open, frightened
  s += g(womanHead({ turn: 1, look, fear, blink: o.eyes === "shut" ? 1 : 0 }), { x: -470, y: -110, r: -78, sx: 1.25 });
  // arms: the upper arm bent so the forearm comes up to her chin; the lower forearm along the mattress to the edge
  const arm = (P, wd, sd) => tube(P, wd, CC.cardi, { seed: seed + sd, w: 2.8 });
  s += arm(pp(-300, -200, -250, -136, -290, -112, -322, -120), [50, 44, 38, 34], 70) + arm(pp(-280, -60, -320, -34, -360, -22), [44, 38, 34], 71);
  for (const [x, y] of [[-324, -120], [-360, -22]]) s += dashRow(pp(x + 8, y - 16, x + 8, y + 16), { seed: seed + 80 + x, gap: 6, len: 5, col: "#5a5860", op: 0.7 });   // cuffs
  // hands: thin, knuckly, pale short nails. upper: a loose fist at the chin; lower: fingers curled over the mattress edge (grip)
  // Sol r1-26: thin separate fingers, each with a dark rim (a silhouette against her cheek and the bedding), a gap between them,
  // the knuckles + the nails; the lower hand's fingers hook over the mattress edge and press a dent as the grip tightens
  const hand_ = (x, y, r, curl, k) => { const col = k ? SKD : SK, rim = "#4a2a28"; let h = shape(pp(-24, -20, 22, -24, 34, 0, 24, 22, -22, 20), rim, { line: false }) + shape(pp(-22, -18, 20, -22, 32, 0, 22, 20, -20, 18), col, { seed: seed + 72 + k, w: 2.2 });
    for (let f = 0; f < 4; f++) { const fy = -16 + f * 11, tx = 30 + 12 * (1 - curl), ty = fy + 15 * curl, F = pp(22, fy, 36, fy + 1, tx, ty); h += tube(F, [9, 8, 7], rim, { line: false }) + tube(F, [6.5, 6, 5], col, { seed: seed + 74 + k * 4 + f, w: 1.3 }) + shape(ell(tx, ty, 2.6, 2.2, 6), "#f6e2d8", { line: false }) + shape(ell(30, fy, 2.2, 1.6, 6), mix(col, "#000000", 0.25), { line: false }); }
    h += tube(pp(-6, -18, 10, -31, 26, -32), [10, 9, 8], rim, { line: false }) + tube(pp(-6, -18, 10, -31, 26, -32), [7.5, 6.5, 5.5], col, { seed: seed + 82 + k, w: 1.3 }) + fine(pp(-10, -2, 6, 6), { seed: seed + 84 + k, w: 1.1 });
    return g(h, { x, y, r }); };
  const gk = 0.35 + 0.6 * grip;
  // Sol r2 (R1-26): the mattress hem under her lower hand (a rolled edge with its piping); her fingers hook over it and, as the
  // grip tightens, the cloth pulls toward the fist (wrinkles fan out) and dents
  s += shape(pp(-470, -6, -290, -8, -284, 14, -300, 24, -460, 26, -476, 12), "#c4aab0", { seed: seed + 95, w: 2.4 }) + ink(pp(-470, 8, -380, 6 + 3 * grip, -288, 8), { w: 2.4, col: "#7a5a64", op: 0.9 });
  s += shape(ell(-392, 4, 30 + 8 * grip, 5 + 4 * grip, 10), "#5a4048", { line: false }).replace("<path", `<path opacity="${(0.25 + 0.45 * grip).toFixed(2)}"`);   // the dent under the gripping fingers
  for (const [dx, dy] of [[-1, -0.2], [-0.8, 0.5], [1, -0.1], [0.8, 0.55]]) s += ink(pp(-392 + dx * 26, 4 + dy * 10, -392 + dx * (40 + 50 * grip), 4 + dy * (14 + 16 * grip)), { w: 1.8, col: "#7a5a64", op: 0.35 + 0.5 * grip });
  s += hand_(-338, -122, 200, 0.85, 0) + hand_(-378, -16, 168, gk, 1);
  // a wisp of hair across the cheek
  s += ink(pp(-540, -160, -470, -110, -420, -40), { w: 2.4, col: "#1e1a1c", op: 0.85 });
  return s;
}
// OFFICER (card). o: back, torch (on 0..1, in the right hand), arms, look, shock, lit (torch underlight colour), gloves
// person() hangs a lantern on every "lampUp" hand; this episode has none (Sol r1: a lantern read as a torch blob): strip it
const noLantern = (svg, seed) => svg.split(lanternHK({ lit: 1, flick: 0, seed: seed + 70 })).join("");
export function officer(o = {}) {
  const bw = 120, bh = 320, legH = 262, top = -(legH + bh), back = o.back;
  // Sol r2 (R1-7, R1-23): his fist closes round the torch barrel (fingers + thumb over it); o.torchFront = the torch aimed at the
  // lens (foreshortened: the lit lens face, a short barrel, the fist under it); o.tilt 0..1 = chin and cap tip up with his gaze
  const SKO = "#e8b8a0", fist = shape(pp(-30, -34, 26, -38, 40, -6, 34, 34, -26, 38, -40, 6), SKO, { seed: 34920, w: 2.6 }) + [-18, 0, 18].map((y) => fine(pp(-22, y, 0, y - 4, 24, y), { seed: 34921 + y, w: 1.8 })).join("") + tube(pp(-24, -30, 6, -48, 30, -40), [16, 14, 12], SKO, { seed: 34924, w: 1.8 });
  const front_ = () => tube(pp(0, 40, 0, -20), [70, 64], "#1e1e26", { seed: 34925, w: 3 }) + shape(ell(0, -26, 58, 52, 18), "#2a2a34", { seed: 34926, w: 3 }) + shape(ell(0, -26, 44, 39, 18), "#fbfbff", { seed: 34927, w: 2 }) + halo(0, -26, 110, "#eef2ff", 0.85, 34928) + g(fist, { y: 60, sx: 1.1 });
  const tools = [null, null]; if (o.torch != null) tools[o.torchHand ?? 1] = o.torchFront ? { svg: (o.arms || [])[o.torchHand ?? 1] === "hold" ? "" : front_(), r: 0 } : { svg: torch({ on: o.torch }) + fist, r: o.torchR ?? -20 };   // o.torchHand: which hand (0 = his left in a back view)
  const tl = clamp(o.tilt || 0), hd = (h) => g(h, { y: -10 * tl, sy: 1 - 0.07 * tl });
  let s = person({ seed: 34900 + (o.seed || 0), bw, bh, legH, body: "#8fb0d8", bodyS: "#6f8fb8", legs: "#1e2848", boot: "#0e0e14", buttons: false, arms: o.arms || ["down", o.torch != null ? "reach" : "down"], back, head: hd(officerHead({ back, look: o.look, shock: o.shock, lit: o.lit, mouth: o.mouth, brow: o.brow })), hs: 1.3, handTool: tools, walk: o.walk || 0, sh: o.sh });
  s = noLantern(s, 34900 + (o.seed || 0));
  // the navy vest over the light-blue shirt, the belt, pouches, the shoulder radio
  s += shape(pp(-bw * 0.62, top + 30, bw * 0.62, top + 30, bw * 0.7, -legH + 70, -bw * 0.7, -legH + 70), "#1e2a52", { seed: 34910, w: 3.2 }) + (back ? "" : poly(pp(-12, top + 30, 12, top + 30, 12, -legH + 70, -12, -legH + 70), "#16203f", { line: false }) + poly(pp(-bw * 0.5, top + 90, -bw * 0.2, top + 90, -bw * 0.2, top + 130, -bw * 0.5, top + 130), "#e8c45a", { seed: 34911, w: 2 }));
  s += poly(pp(-bw * 0.74, -legH + 50, bw * 0.74, -legH + 50, bw * 0.76, -legH + 92, -bw * 0.76, -legH + 92), "#111118", { seed: 34912, w: 3 }); for (const x of [-0.5, 0.35]) s += poly(pp(x * bw - 18, -legH + 46, x * bw + 18, -legH + 46, x * bw + 16, -legH + 110, x * bw - 16, -legH + 110), "#1a1a22", { seed: 34913 + x * 10, w: 2.2 });
  s += poly(pp(bw * 0.3, top + 30, bw * 0.52, top + 30, bw * 0.52, top + 84, bw * 0.3, top + 84), "#111118", { seed: 34915, w: 2.4 }) + ink(pp(bw * 0.46, top + 30, bw * 0.48, top - 30), { w: 4, col: "#111118" });
  // Sol r1-7: the vest was drawn over his chin (the face read as covered by a navy card): the head again on top (front view)
  if (!back) s += g(hd(officerHead({ back, look: o.look, shock: o.shock, lit: o.lit, mouth: o.mouth, brow: o.brow })), { x: 0, y: top - 18, sx: 1.3 });
  if (!back && o.torchFront && o.torch != null && (o.arms || [])[o.torchHand ?? 1] === "hold") { const i = o.torchHand ?? 1, sd = i ? 1 : -1; s += g(front_(), { x: sd * bw * 0.25, y: top + bh * 0.42 }); }   // a torch held at his chest, aimed at the lens: drawn over the vest
  return s;
}

// ================================================================ STREET3C: the house outside + the narrow street
export const STREET = { house: { x0: -3.6, x1: 3.6, z0: 0, z1: 9.2, fy: 0.45, eave: 2.95, ridge: 4.55, ov: 0.6 }, door: [0.5, 1.5], porch: [1.78, 2.2, -0.06], wallZ: [-2.6, -2.45], wallH: 1.15, gate: [0.3, 1.7], ditch: [-3.0, -2.6], road: [-7.4, -3.0], cat: [-1.7, 1.15, -2.52],
  poles: [[-7.5, -7.75], [14.5, -7.75], [-29, -7.75]], neighbours: [{ x: -11.4, w: 7.0, roof: "#8a5a44", wall: "#d8cfc0" }, { x: 11.3, w: 7.2, roof: "#4a4e5a", wall: "#c9c4b8", two: true }, { x: -21, w: 7, roof: "#5c6a80", wall: "#e2d8c4" }, { x: 21.5, w: 7, roof: "#7a4a3a", wall: "#d6ccb6" }] };
const SDAY = vnorm([-0.5, 0.75, -0.45]);
// kawara roof: a hip roof over x0..x1, z0..z1 with overhang ov; eave y ye, ridge y yr. Tile rows + courses + the round
// eave-end tiles + the ridge cap with plain end tiles (onigawara, no crest).
function roof3(K, sh, S, Hs, o = {}) {
  const { x0, x1, z0, z1, ov } = Hs, ye = Hs.eave, yr = Hs.ridge, col = o.roof || CL.roof, X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ov, Z1 = z1 + ov, zm = (Z0 + Z1) / 2, half = (Z1 - Z0) / 2, rx0 = X0 + half, rx1 = X1 - half;
  const faces = [[[X0, ye, Z0], [X1, ye, Z0], [rx1, yr, zm], [rx0, yr, zm]], [[X1, ye, Z1], [X0, ye, Z1], [rx0, yr, zm], [rx1, yr, zm]], [[X0, ye, Z1], [X0, ye, Z0], [rx0, yr, zm]], [[X1, ye, Z0], [X1, ye, Z1], [rx1, yr, zm]]];
  faces.forEach((P, fi) => {
    let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[2], P[0]))); if (nr[1] < 0) nr = vscale(nr, -1); if (vdot(nr, vsub(K.C, cen(P))) <= 0) return;
    const q = P3(K, P); if (!q || !onScr(q, 300)) return; const base = sh.f(col, nr, cen(P)); let s = poly(q, base, { seed: 35000 + fi, w: 2.8 });
    const e0 = P[0], e1 = P[1], top = P.length === 4 ? [P[3], P[2]] : [P[2], P[2]], Lr = Math.hypot(...vsub(e1, e0)), px = pxAt(K, cen(P)); if (px < 4) { S.add(cen(P), s, 0.5); return; }
    const nRow = Math.round(Lr / 0.27), nCo = 9; let dl = "", dh = "";
    for (let i = 1; i < nRow; i++) { const u = i / nRow, a = lerp3(e0, e1, u), b = P.length === 4 ? lerp3(top[0], top[1], clamp((u * Lr - (half)) / Math.max(0.01, Lr - 2 * half))) : top[0]; if (P.length === 4 && (u * Lr < half * 0.98 || u * Lr > Lr - half * 0.98)) { const cl = u * Lr < half ? u * Lr : Lr - u * Lr, bb = lerp3(a, u * Lr < half ? top[0] : top[1], 1); void bb; const t2 = cl / half; const hb = lerp3(a, [P[3][0] + (P[2][0] - P[3][0]) * (u * Lr < half ? 0 : 1), yr, zm], t2); const l = L3(K, a, hb); if (l) dl += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; continue; } const l = L3(K, a, b); if (l) dl += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; const l2 = L3(K, vadd(a, [0.04, 0, 0]), vadd(b, [0.04, 0, 0])); if (l2 && px > 30) dh += `M${n(l2[0][0])},${n(l2[0][1])}L${n(l2[1][0])},${n(l2[1][1])}`; }
    for (let j = 1; j < nCo; j++) { const v = j / nCo, a = lerp3(e0, P.length === 4 ? top[0] : top[0], v), b = lerp3(e1, P.length === 4 ? top[1] : top[0], v); const l = L3(K, a, b); if (l) dl += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; }
    const lw = clamp(px * 0.012, 0.8, 4); s += `<path d="${dl}" stroke="${mix(base, "#141828", 0.45)}" stroke-width="${n(lw)}" fill="none"/>` + (dh ? `<path d="${dh}" stroke="${mix(base, "#ffffff", 0.3)}" stroke-width="${n(lw * 0.8)}" fill="none" opacity="0.7"/>` : "");
    // eave-end tiles: a row of small round ends along the eave edge
    if (px > 14) { let d = ""; for (let i = 0; i <= nRow; i++) { const p = lerp3(e0, e1, i / nRow), c = toCam(K, p); if (c[2] < 0.4) continue; const sp = proj(K, p), r = clamp(0.07 * K.f3 / c[2], 1.5, 30); d += `M${n(sp[0] - r)},${n(sp[1])}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`; } s += `<path d="${d}" fill="${sh.f(o.roofD || CL.roofD, [0, 0, -1], e0)}" stroke="${PAL.ink}" stroke-width="${n(lw)}"/>`; }
    S.add(cen(P), s, fi < 2 ? 0.6 : 0.5);
  });
  // ridge cap + hips (rounded) + end tiles
  const rc = sh.f(o.roofD || CL.roofD, [0, 1, 0], [0, yr, zm]);
  S.add([0, yr, zm], tube3(K, [[rx0, yr + 0.05, zm], [rx1, yr + 0.05, zm]], [0.12, 0.12], rc, { seed: 35020, w: 2.6 }) + [[X0, Z0, rx0], [X1, Z0, rx1], [X0, Z1, rx0], [X1, Z1, rx1]].map(([x, z, r], i) => tube3(K, [[x, ye + 0.04, z], [r, yr + 0.04, zm]], [0.08, 0.1], rc, { seed: 35021 + i, w: 2.2 })).join("") + [rx0, rx1].map((x, i) => { const c = card(K, [x + (i ? 0.1 : -0.1), yr + 0.05, zm - 0.02], 0.0011, () => shape(pp(-120, 0, -130, -160, -60, -230, 60, -230, 130, -160, 120, 0), CL.roofD, { seed: 35030 + i, w: 3 }) + shape(ell(0, -110, 50, 50, 12), CL.roof, { seed: 35032 + i, w: 2.4 })); return c ? c.svg : ""; }).join(""), 0.3);
  // gutter along the front eave + a downpipe at the front-right corner
  S.add([0, ye, Z0], tube3(K, [[X0, ye - 0.06, Z0 - 0.06], [X1, ye - 0.06, Z0 - 0.06]], [0.06, 0.06], sh.f("#c9c0a8", [0, 0, -1], [0, ye, Z0]), { seed: 35040, w: 2.2 }) + tube3(K, [[x1 + 0.3, ye - 0.08, Z0 - 0.06], [x1 + 0.3, ye - 0.4, z0 - 0.1], [x1 + 0.12, 0.2, z0 - 0.1], [x1 + 0.12, 0.02, z0 - 0.3]], [0.04, 0.04, 0.04, 0.04], sh.f("#c9c0a8", [0, 0, -1], [x1, 1, z0]), { seed: 35041, w: 2 }), -0.2);
  // soffit (under the eave, dark wood) along the front
  S.add([0, ye - 0.1, Z0 + 0.3], q3o(K, sh, [[X0, ye - 0.02, Z0], [X1, ye - 0.02, Z0], [x1, ye - 0.02, z0], [x0, ye - 0.02, z0]], [0, -1, 0], "#7a5a42", 35050, { dark: true }), 0.4);
}
const q3o = (K, sh, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : o.dark ? sh.under(col) : sh.f(col, nr, cen(P)), { seed, nr, w: o.w ?? 2.4, line: o.line ?? true });
// a window seen from outside: aluminium frame, glass (sky reflection by day / dark / lit), a metal grille (o.grille)
function winOut(K, sh, x0, x1, y0, y1, z, o = {}) {
  const P = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], q = P3(K, P); if (!q || vdot([0, 0, -1], vsub(K.C, cen(P))) <= 0) return "";
  const lit = o.lit; let s = poly(q, lit ? "#ffcf86" : sh.day ? "#8aa6c4" : sh.dusk ? "#5a5a8a" : "#1c1e3a", { seed: 35100 + x0, w: 2.2 });
  if (sh.day || sh.dusk) { const st = P3(K, [[lerp(x0, x1, 0.15), y1, z - 0.002], [lerp(x0, x1, 0.4), y1, z - 0.002], [lerp(x0, x1, 0.1), y0, z - 0.002], [x0, y0 + (y1 - y0) * 0.3, z - 0.002]]); if (st) s += `<path d="${pth(st)}Z" fill="#ffffff" opacity="0.3"/>`; }
  if (o.frost) s += `<path d="${pth(q)}Z" fill="#eef2f2" opacity="0.6"/>`;
  if (lit) sh.glows.push({ p: [lerp(x0, x1, 0.5), lerp(y0, y1, 0.5), z - 0.2], r: (x1 - x0) * 0.8, col: "#ffc070", k: 0.7 });
  const al = sh.f("#c4c8cc", [0, 0, -1], cen(P)), m = (x0 + x1) / 2, lw = clamp(pxAt(K, cen(P)) * 0.02, 1, 6);
  for (const [a, b, c, d] of [[x0, x1, y0, y0 + 0.04], [x0, x1, y1 - 0.04, y1], [x0, x0 + 0.035, y0, y1], [x1 - 0.035, x1, y0, y1], [m - 0.02, m + 0.02, y0, y1]]) s += q3o(K, sh, [[a, c, z - 0.004], [b, c, z - 0.004], [b, d, z - 0.004], [a, d, z - 0.004]], [0, 0, -1], "#c4c8cc", 35110 + a + c, { w: 1.2 });
  if (o.grille) { let d = ""; for (let x = x0 + 0.08; x < x1 - 0.04; x += 0.11) { const l = L3(K, [x, y0 - 0.02, z - 0.08], [x, y1 + 0.02, z - 0.08]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } for (const y of [y0 + 0.1, y1 - 0.1]) { const l = L3(K, [x0 - 0.02, y, z - 0.08], [x1 + 0.02, y, z - 0.08]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="${sh.f("#9aa0a6", [0, 0, -1], cen(P))}" stroke-width="${n(lw * 1.3)}" fill="none"/>` + `<path d="${d}" stroke="${PAL.ink}" stroke-width="${n(lw * 0.35)}" fill="none" opacity="0.6" transform="translate(${n(lw * 0.5)} 0)"/>`; }
  // the sill
  s += box(K, sh, [x0 - 0.06, y0 - 0.05, z - 0.08], [x1 + 0.06, y0, z], "#b9b4a8", 35120 + x0, { w: 1.6 });
  return s;
}
// one house (the man's, or a neighbour): walls with a foundation band, windows, the roof. Hs = { x0, x1, z0, z1, fy,
// eave, ridge, ov, wall, roof, roofD }. o.front = the man's facade details (door, canopy, porch light, vents)
function house3c(K, sh, S, Hs, o = {}) {
  const { x0, x1, z0, z1 } = Hs, wall = Hs.wall || CL.houseWall, ye = Hs.eave;
  const fronts = [[[x0, 0, z0], [x1, 0, z0], [x1, ye, z0], [x0, ye, z0], [0, 0, -1]], [[x0, 0, z1], [x0, 0, z0], [x0, ye, z0], [x0, ye, z1], [-1, 0, 0]], [[x1, 0, z0], [x1, 0, z1], [x1, ye, z1], [x1, ye, z0], [1, 0, 0]]];
  for (const [a, b, c, d, nr] of fronts) { const P = [a, b, c, d]; if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue; let s = plane3(K, sh, P, nr, wall, 35200 + a[0], { w: 2.6 });
    // mortar texture: faint trowel arcs + a stain under the eave; the foundation band (grey) with vent grilles
    const fb = [a, b, vadd(b, [0, 0.45, 0]), vadd(a, [0, 0.45, 0])]; s += q3o(K, sh, fb, nr, "#a8a49a", 35210 + a[0], { w: 2 });
    const px = pxAt(K, cen(P)); if (px > 25) { for (let i = 0; i < 18; i++) { const u = h2(i, 1, a[0] + 3), v = 0.55 + (ye - 0.7) * h2(i, 2, a[0] + 3), p0 = vadd(lerp3(a, b, u), [0, v, 0]), p1 = vadd(vadd(p0, vsub(b, a), 0.06 / Math.max(1, Math.hypot(...vsub(b, a)))), [0, 0.03, 0]); s += ink3(K, [p0, vadd(p0, [0, 0.02, 0]), vadd(p1, vsub(b, a), 0.02)], { w: 1.4, col: mix(wall, "#5a4a3a", 0.4), op: 0.5 }); }
      for (const u of [0.2, 0.6]) { const p = lerp3(a, b, u), q = P3(K, [vadd(p, [0, 0.12, 0]), vadd(vadd(p, vsub(b, a), 0.3 / Math.hypot(...vsub(b, a))), [0, 0.12, 0]), vadd(vadd(p, vsub(b, a), 0.3 / Math.hypot(...vsub(b, a))), [0, 0.3, 0]), vadd(p, [0, 0.3, 0])].map((pp_) => vadd(pp_, nr, 0.005))); if (q) s += poly(q, "#4a4a50", { seed: 35220 + u * 10, w: 1.6 }); } }
    S.add(cen(P), s, 3); }
  for (const w of Hs.wins || []) S.add([(w[0] + w[1]) / 2, 1.5, z0 - 0.05], winOut(K, sh, w[0], w[1], w[2], w[3], z0 - 0.001, w[4] || {}), 1);
  roof3(K, sh, S, Hs, { roof: Hs.roof, roofD: Hs.roofD });
}
// the gate + block wall along z wallZ with the gap; capping, holes in a few blocks (decorative), stains
function blockWall(K, sh, S, xa, xb, o = {}) {
  const [z0, z1] = STREET.wallZ, h = STREET.wallH, [g0, g1] = STREET.gate;
  for (const [a, b] of [[xa, g0], [g1, xb]]) { if (b <= a) continue; const P = [[a, 0, z0], [b, 0, z0], [b, h, z0], [a, h, z0]]; let s = plane3(K, sh, P, [0, 0, -1], CL.block, 35300 + a, { w: 2.6 }) + box(K, sh, [a - 0.02, h, z0 - 0.02], [b + 0.02, h + 0.06, z1 + 0.02], "#cfcac0", 35301 + a, { w: 2 });
    const px = pxAt(K, [(a + b) / 2, 0.6, z0]); if (px > 18) { let d = ""; for (let y = 0.19; y < h; y += 0.19) { const l = L3(K, [a, y, z0 - 0.002], [b, y, z0 - 0.002]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } for (let r = 0; r < 6; r++) for (let x = a + (r % 2) * 0.2; x < b; x += 0.4) { const l = L3(K, [x, r * 0.19, z0 - 0.002], [x, Math.min(h, (r + 1) * 0.19), z0 - 0.002]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="${sh.f(CL.blockD, [0, 0, -1], [a, 0.5, z0])}" stroke-width="${n(clamp(px * 0.008, 0.8, 3))}" fill="none"/>`;
      // a row of decorative open blocks (plain cross pattern) and a damp stain at the bottom
      for (let x = a + 0.4; x < b - 0.4; x += 1.2) { const q = P3(K, [[x, 0.8, z0 - 0.003], [x + 0.36, 0.8, z0 - 0.003], [x + 0.36, 0.95, z0 - 0.003], [x, 0.95, z0 - 0.003]]); if (q && q.length >= 4) s += poly(q, sh.f("#6a665e", [0, 0, -1], [x, 0.9, z0]), { seed: 35310 + x, w: 1.6 }) + ink([lerp(q[0][0], q[1][0], 0.5), lerp(q[0][1], q[1][1], 0.5)].length ? [[lerp(q[0][0], q[1][0], 0.5), lerp(q[0][1], q[1][1], 0.5)], [lerp(q[3][0], q[2][0], 0.5), lerp(q[3][1], q[2][1], 0.5)]] : [], { w: clamp(px * 0.03, 1.5, 8), col: CL.block }); }
      const st = P3(K, [[a + 0.3, 0.0, z0 - 0.003], [b - 0.3, 0.0, z0 - 0.003], [b - 0.5, 0.25, z0 - 0.003], [a + 0.6, 0.18, z0 - 0.003]]); if (st) s += `<path d="${pth(st)}Z" fill="#4a5a3a" opacity="0.2"/>`; }
    S.add([clamp(K.C[0], a + 0.3, b - 0.3), 0.6, z0], s, 0.1); }   // Sol r1-3: sort on the wall point nearest the lens (a 40 m wall's centre sorted it in front of the car)
  // the gate: low aluminium gate leaves (plain vertical bars), the gate posts
  for (const x of [g0, g1]) S.add([x, 0.6, z0], box(K, sh, [x - 0.1, 0, z0 - 0.02], [x + 0.1, h + 0.12, z1 + 0.02], "#b9b4aa", 35320 + x, { w: 2 }), 0);
  { const op = o.gateOpen || 0; let d = ""; const gx0 = g0 + 0.1, gx1 = g1 - 0.1, P = (u, y) => [gx0 + (gx1 - gx0) * u * (1 - op), y, z0 - 0.05 - u * op * 0.9]; for (let u = 0; u <= 1.001; u += 0.08) { const l = L3(K, P(u, 0.05), P(u, 0.95)); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } for (const y of [0.05, 0.95]) { const l = L3(K, P(0, y), P(1, y)); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } const px = pxAt(K, P(0.5, 0.5)); S.add(P(0.5, 0.5), `<path d="${d}" stroke="${sh.f("#a89a7a", [0, 0, -1], P(0.5, 0.5))}" stroke-width="${n(clamp(px * 0.025, 1, 8))}" fill="none"/><path d="${d}" stroke="${PAL.ink}" stroke-width="${n(clamp(px * 0.008, 0.6, 2.5))}" fill="none" opacity="0.7"/>`, -0.05); }
}
// a concrete electric pole (crossarms, insulators, a transformer can on one) + the wires along the street
function pole3(K, sh, S, x, z, seed, o = {}) {
  const c = sh.f("#a8a49c", [-0.6, 0, -0.8], [x, 4, z]); let s = tube3(K, [[x, 0, z], [x, 5, z], [x, 10.5, z]], [0.17, 0.14, 0.11], c, { seed, w: 2.6 });
  for (const y of [9.8, 9.0]) s += box(K, sh, [x - 0.9, y, z - 0.05], [x + 0.9, y + 0.1, z + 0.05], "#8a8478", seed + y, { w: 1.6 });
  for (const xx of [-0.8, 0, 0.8]) for (const y of [9.9, 9.1]) { const cc = card(K, [x + xx, y + 0.1, z], 0.0009, () => shape(pp(-40, 0, -50, -60, -20, -120, 20, -120, 50, -60, 40, 0), "#e6e2d6", { seed: seed + xx * 10 + y, w: 2.4 })); if (cc) s += cc.svg; }
  if (o.trans) s += tube3(K, [[x + 0.35, 7.2, z + 0.05], [x + 0.35, 8.2, z + 0.05]], [0.26, 0.26], sh.f("#8a9098", [-1, 0, 0], [x, 7.6, z]), { seed: seed + 9, w: 2.4 });
  for (let k = 0; k < 6; k++) { const y = 3.0 + k * 0.06; s += ink3(K, [[x - 0.2, y, z - 0.18], [x + 0.2, y, z - 0.18]], { w: 1.4, col: "#5a564e" }); }   // the climbing pegs' holes
  S.add([x, 5, z], s, -0.5);
}
function wires3(K, sh, pts) { let s = ""; const col = sh.day ? "#2a2a30" : "#1a1820"; for (const [a, b, sag, w] of pts) { const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } const c = toCam(K, P[8]); s += ink3(K, P, { w: clamp((w || 0.02) * K.f3 / Math.max(0.5, c[2]), 1.1, 14), col, taper: 0.02, wob: 0.4 }); } return s; }
function sky3c(K, sh) {
  const P = sh.day ? CL.day : CL.evening, fh = [K.f[0], 0, K.f[2]], fl = Math.hypot(fh[0], fh[2]) || 1, hz = proj(K, vadd(K.C, [fh[0] / fl * 2000, 0, fh[2] / fl * 2000])), hy = hz ? hz[1] : (K.f[1] > 0 ? 3000 : -1000), id = uid("sk");
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1700)}" x2="0" y2="${n(hy)}"><stop offset="0" stop-color="${P.skyHi}"/><stop offset="0.6" stop-color="${P.sky}"/><stop offset="1" stop-color="${P.skyLo}"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 7; i++) { const az = h2(i, 7) * 2 * PI, el = 0.12 + 0.3 * h2(i, 8), d = vadd(K.C, [Math.cos(el) * Math.sin(az) * 1500, Math.sin(el) * 1500, Math.cos(el) * Math.cos(az) * 1500]), c0 = proj(K, d); if (!c0) continue; const L = 260 + 300 * h2(i, 9); if (c0[0] < -L || c0[0] > 1080 + L || c0[1] < -300 || c0[1] > 2200) continue; const hh = L * 0.16, bot = [], top = []; for (let k = 0; k <= 8; k++) { const u = k / 8, x = lerp(c0[0] - L / 2, c0[0] + L / 2, u); bot.push([x, c0[1] + hh * 0.3]); top.push([x, c0[1] - hh * (0.4 + 0.6 * Math.sin(PI * u) * (0.6 + 0.4 * h2(i, k, 11)))]); } s += shape(bot.concat(top.reverse()), sh.day ? "#e8eef8" : "#e0a08c", { seed: 35400 + i, w: 2, col: sh.day ? "#7f8aa8" : "#5a4060" }) + shape(top.slice(1, -1).map(([x, y]) => [x, y + hh * 0.1]).concat([[c0[0] + L * 0.3, c0[1]], [c0[0] - L * 0.3, c0[1]]]), sh.day ? "#fbfdff" : "#f4c0a0", { line: false }); }
  return s;
}
// o: mode "day" | "dusk", frontOpen 0..1, porch (light on 0..1), car ({ pos, yaw, lights }), man ({ pos, ...man opts }),
// officers ([{ pos, ...}]), cat (true), laundry (true by day), litWin (the kitchen window lit), extra cards
export function street3c(K, t = 0, o = {}) {
  enter();
  const mode = o.mode || "day", sh = mkSh({ mode }), S = bin(K), Hs = { ...STREET.house, wall: CL.houseWall, roof: CL.roof, roofD: CL.roofD, wins: [[-2.2, -1.0, 1.4, 2.25, { grille: true, lit: o.litWin }], [2.1, 3.2, 1.55, 2.2, { grille: true, frost: true }]] };
  if (o.porch) sh.lamps.push({ pos: STREET.porch, R: 2.4, k: 1.4 * o.porch, col: "#ffcf86", hot: "#fff0c0", mid: "#c87a4a", p: 3 });
  let s = sky3c(K, sh);
  // far hills + far roofs (so gaps have a world behind them)
  { const hq = P3(K, [[-200, 0, 160], [200, 0, 160], [200, 22, 160], [120, 30, 160], [40, 18, 160], [-60, 34, 160], [-200, 20, 160]]); if (hq) s += shape(hq, sh.day ? "#8ab0a0" : "#4a4a72", { seed: 35500, w: 2, line: false }); for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + 3 * h2(i, 1, 55), z = 22 + 10 * h2(i, 2, 55), w = 5 + 3 * h2(i, 3, 55), hh = 3.5 + 1.5 * h2(i, 4, 55); const q = P3(K, [[x, 0, z], [x + w, 0, z], [x + w, hh, z], [x + w / 2, hh + 1.6, z], [x, hh, z]]); if (q && onScr(q)) S.add([x, 2, z + 5], poly(q, sh.f([CL.roof, "#8a5a44", "#4a4e5a"][i % 3], [0, 0.5, -1], [x, 3, z]), { seed: 35510 + i, w: 1.6 }) + polyQ(P3(K, [[x, 0, z], [x + w, 0, z], [x + w, hh - 1, z], [x, hh - 1, z]]) || q, sh.f("#d8d0c0", [0, 0, -1], [x, 1, z]), { seed: 35530 + i, w: 1.4 }), 0); } }
  // ground: road (no markings), the ditch with grate lids, the house-side strip, the front yard (gravel) + path
  const up = [0, 1, 0], X0 = K.C[0] - 80, X1 = K.C[0] + 80, Pq = (a, b, c, d, y) => [[a, y, c], [b, y, c], [b, y, d], [a, y, d]];
  s += plane3(K, sh, Pq(X0, X1, -40, STREET.road[0] - 0.2, 0.05), up, "#b9b2a4", 35600, { line: false }) + plane3(K, sh, Pq(X0, X1, ...STREET.road, 0), up, "#76727a", 35601, { line: false });
  { const px = pxAt(K, [K.C[0], 0, -5]); if (px > 4) { let d = ""; for (let i = 0; i < 260; i++) { const p = [K.C[0] - 25 + 50 * h2(i, 1, 561), 0.002, -7.3 + 4.2 * h2(i, 2, 561)], c = toCam(K, p); if (c[2] < 0.5) continue; const q = proj(K, p), r = clamp(0.015 * K.f3 / c[2], 0.6, 5); if (q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; d += `M${n(q[0] - r)},${n(q[1])}h${n(2 * r)}`; } s += `<path d="${d}" stroke="#5a5660" stroke-width="2" opacity="0.5"/>`; for (let i = 0; i < 6; i++) { const x = K.C[0] - 20 + 40 * h2(i, 3, 562), pts = []; let z = -7.2, xx = x; while (z < -3.2) { pts.push([xx, 0.003, z]); z += 0.4; xx += (h2(i, z * 10, 563) - 0.5) * 0.3; } s += ink3(K, pts, { w: clamp(px * 0.01, 0.8, 3), col: "#3a3640", op: 0.5, taper: 0.3 }); } } }
  s += plane3(K, sh, Pq(X0, X1, ...STREET.ditch, -0.02), up, "#55524e", 35602, { w: 1.6 });
  for (let x = Math.floor(X0 / 0.6) * 0.6; x < X1; x += 0.6) { if (Math.abs(x - K.C[0]) > 40) continue; const q = P3(K, Pq(x + 0.02, x + 0.58, STREET.ditch[0] + 0.03, STREET.ditch[1] - 0.03, 0.01)); if (!q || !onScr(q, 10)) continue; s += poly(q, sh.f("#8a8680", up, [x, 0, -2.8]), { seed: 35610 + Math.round(x * 10), w: 1.4 }); if (pxAt(K, [x, 0, -2.8]) > 60) { let d = ""; for (let k = 1; k < 8; k++) { const l = L3(K, [x + 0.02 + k * 0.07, 0.012, STREET.ditch[0] + 0.05], [x + 0.02 + k * 0.07, 0.012, STREET.ditch[1] - 0.05]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="#3a3836" stroke-width="2"/>`; } }
  s += plane3(K, sh, Pq(X0, X1, STREET.wallZ[1], 0, 0.01), up, "#a89c86", 35620, { line: false });
  { const q = P3(K, Pq(...STREET.door, STREET.wallZ[1], 0, 0.02)); if (q) s += poly(q, sh.f(CL.concrete, up, [1, 0, -1]), { seed: 35621, w: 2 }) + dots(Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1])) - Math.min(...q.map((p) => p[1])), 60, { seed: 35622, col: "#7a746a", r0: 1.6 }); }
  { const px = pxAt(K, [-1.5, 0, -1.2]); if (px > 15) s += dots(0, 0, 1080, 1920, 0, {}) + (() => { let d = ""; for (let i = 0; i < 300; i++) { const p = [-3.5 + 7 * h2(i, 1, 57), 0.012, -2.4 + 2.3 * h2(i, 2, 57)]; if (p[0] > STREET.door[0] - 0.05 && p[0] < STREET.door[1] + 0.05) continue; const c = toCam(K, p); if (c[2] < 0.4) continue; const q = proj(K, p), r = clamp(0.012 * K.f3 / c[2], 0.6, 5); d += `M${n(q[0] - r)},${n(q[1])}a${n(r)},${n(r * 0.7)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r * 0.7)} 0 1,0 ${n(-2 * r)},0Z`; } return `<path d="${d}" fill="${sh.f("#7a6e5e", up, [0, 0, -1])}" opacity="0.7"/>`; })(); }
  // THE HOUSE + its facade: the front door (sliding, frosted), the canopy, the porch light, the step
  house3c(K, sh, S, Hs);
  frontDoorOut(K, sh, S, o, t);
  if (o.lockTurn != null) { const m = (STREET.door[0] + STREET.door[1]) / 2, c = card(K, [m, 1.06, -0.115], o.lockScale || 0.00034, () => lockHand({ turn: o.lockTurn, lockIn: o.lockIn, hand: o.lockHand }), { minZ: 0.1 }); if (c) S.card(c, -1); }
  // neighbours + their walls, the opposite side's walls + hedges
  for (const nbh of STREET.neighbours) { const N = { x0: nbh.x - nbh.w / 2, x1: nbh.x + nbh.w / 2, z0: 0.6, z1: 9.5, fy: 0.45, eave: nbh.two ? 5.6 : 2.9, ridge: nbh.two ? 7.2 : 4.4, ov: 0.55, wall: nbh.wall, roof: nbh.roof, roofD: mix(nbh.roof, "#000000", 0.3), wins: [[N0(nbh, 0.15), N0(nbh, 0.35), 1.3, 2.2, { grille: true }], [N0(nbh, 0.6), N0(nbh, 0.85), 1.3, 2.2, { lit: mode === "dusk" && nbh.x > 0 }]].concat(nbh.two ? [[N0(nbh, 0.2), N0(nbh, 0.45), 3.9, 4.9, {}], [N0(nbh, 0.6), N0(nbh, 0.85), 3.9, 4.9, {}]] : []) }; if (Math.abs(nbh.x - K.C[0]) < 45) house3c(K, sh, S, N); }
  blockWall(K, sh, S, K.C[0] - 40, K.C[0] + 40, o);
  for (let x = Math.ceil((K.C[0] - 40) / 9) * 9; x < K.C[0] + 40; x += 9) { const q = P3(K, [[x, 0, -8.6], [x + 8.2, 0, -8.6], [x + 8.2, 1.2, -8.6], [x, 1.2, -8.6]]); if (q) S.add([x + 4, 0.6, -8.6], plane3(K, sh, [[x + 8.2, 0, -8.6], [x, 0, -8.6], [x, 1.2, -8.6], [x + 8.2, 1.2, -8.6]], [0, 0, 1], "#c4beb2", 35700 + x, { w: 2 }), 0); hedgeRow(K, sh, S, x, x + 8.2, -8.9, seedX(x)); }
  // the garden: a potted pine on a stand, foam-box flowers along the wall, a bicycle, the laundry poles (+ laundry)
  // Sol r2-16: the pine and the bicycle apart in x and depth (the wheel no longer threads through the pot), each with its own contact shadow
  const gsh = (x, z, rx, rz, y = 0.006) => { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; P.push([x + rx * Math.cos(a), y, z + rz * Math.sin(a)]); } const q = P3(K, P); return q ? `<path d="${pth(q)}Z" fill="#2a2630" opacity="0.32"/>` : ""; };
  S.add([2.25, 0, -0.27], gsh(2.25, -0.27, 0.3, 0.14, 0.152), 0.3); S.add([3.25, 0, -0.16], gsh(3.25, -0.16, 0.5, 0.1), 0.3);
  cardAt(S, K, [2.25, 0.15, -0.3], 0.0024, () => potPine({}), -0.1);
  for (const [x, c] of [[-3.0, "#e85a7a"], [-2.4, "#f2c23a"], [2.4, "#e8e2f2"], [3.0, "#e85a3a"]]) cardAt(S, K, [x, 0.01, -2.2], 0.0016, () => flowerBox({ col: c }), 0);
  cardAt(S, K, [3.25, 0.01, -0.16], 0.0017, () => bicycle({}), -0.05);
  laundry3(K, sh, S, o.laundry ?? mode === "day", t);
  pole3(K, sh, S, STREET.poles[0][0], STREET.poles[0][1], 35800, { trans: true }); pole3(K, sh, S, STREET.poles[1][0], STREET.poles[1][1], 35810); pole3(K, sh, S, STREET.poles[2][0], STREET.poles[2][1], 35820);
  const W = []; for (const yy of [9.95, 9.15, 8.2]) { W.push([[-29, yy, -7.75], [-7.5, yy, -7.75], 0.45, 0.012], [[-7.5, yy, -7.75], [14.5, yy, -7.75], 0.5, 0.012], [[14.5, yy, -7.75], [36, yy, -7.75], 0.45, 0.012]); } W.push([[-7.5, 7.6, -7.75], [-3.3, 2.75, -0.4], 0.25, 0.01], [[-7.5, 6.8, -7.75], [14.5, 6.8, -7.75], 0.6, 0.018]);
  S.add([0, 9, -7.75], wires3(K, sh, W), -2);
  // Fable v1: a pole by the gate and five wires across the sky over the house (S03's sky was bare)
  if (o.gatePole !== false) { pole3(K, sh, S, 4.4, -1.0, 35830); S.add([4.4, 8, -1.0], wires3(K, sh, [[[4.4, 8.3, -1.0], [-18, 7.4, 9], 0.5, 0.012], [[4.4, 7.9, -1.0], [-18, 7.0, 9], 0.55, 0.012], [[4.4, 8.3, -1.0], [22, 7.6, 7], 0.5, 0.012], [[4.4, 7.9, -1.0], [22, 7.2, 7], 0.55, 0.012], [[4.4, 7.4, -1.0], [2.4, 3.4, -0.2], 0.2, 0.01]]), -1.5); }
  // a garden tree next door (a persimmon) behind the wall on the left
  { const base = [-6.2, 0, 1.5]; S.add(vadd(base, [0, 1.5, 0]), tube3(K, [base, vadd(base, [0.1, 1.6, 0]), vadd(base, [0.5, 3.0, 0.2])], [0.14, 0.11, 0.07], sh.f("#6a4a3a", [-1, 0, -1], base), { seed: 35850 }), 0.5); for (let i = 0; i < 22; i++) { const p = vadd(base, [-1.3 + 2.8 * h2(i, 1, 585), 2.4 + 1.8 * h2(i, 2, 585), -1.0 + 1.6 * h2(i, 3, 585)]), nr = vnorm(vsub(p, vadd(base, [0, 3, 0]))); cardAt(S, K, p, 0.0055, () => leafBlob(0, 0, 100, { L: sh.f("#a6d06a", nr, p), M: sh.f("#6fa04a", nr, p), D: sh.f("#3e6e3a", nr, p) }, 35860 + i), 0); } }
  // the police car, the people, the cat
  if (o.car) car3c(K, sh, S, o.car, t);
  if (o.man) cardAt(S, K, o.man.pos, MPP.man, () => man(o.man), o.man.bias ?? 0);
  for (const of of o.officers || []) cardAt(S, K, of.pos, MPP.officer, () => officer(of), of.bias ?? 0);
  if (o.cat) cardAt(S, K, STREET.cat, 0.00042, () => catCameo({ t, day: mode === "day" }), -0.2);
  for (const e of o.extra || []) cardAt(S, K, e.pos, e.mpp || 0.001, e.build, e.bias || 0);
  for (const a of o.arms3 || []) S.add(a.to, arm3(K, a), a.bias ?? -0.25);   // Sol r2 (R1-16, 17): a 3D arm whose hand meets the latch / the sash
  s += S.out();
  // the porch light glow + window glows
  for (const G of sh.glows) s += halo3(K, G.p, G.r, G.col, G.k ?? 1, 35900);
  if (o.porch) s += halo3(K, STREET.porch, 0.9, "#ffcf86", o.porch, 35910);
  if (mode === "dusk") s += `<rect width="1080" height="1920" fill="#3a2a5a" opacity="0.18" style="mix-blend-mode:multiply"/>`;
  return leave(s);
}
const N0 = (nb, u) => nb.x - nb.w / 2 + nb.w * u;
const seedX = (x) => 36000 + Math.round(x);
function hedgeRow(K, sh, S, x0, x1, z, seed) { for (let i = 0; i < Math.round((x1 - x0) / 0.7); i++) { const p = [x0 + 0.35 + i * 0.7, 1.4 + 0.2 * h2(seed, i), z], c = card(K, p, 0.0045 + 0.001 * h2(seed, i, 2), () => leafBlob(0, 0, 100, { L: sh.f("#8ac05a", [0, 0.6, 1], p), M: sh.f("#5a9a3a", [0, 0.6, 1], p), D: sh.f("#2e5e30", [0, 0.6, 1], p) }, seed * 3 + i)); if (c) S.card(c, 0.2); } }
// the man's front door from outside: concrete step, the two sliding panels (wood frame, frosted glass with horizontal
// bars), the thumb-turn lock, a tiled canopy over it, the porch light (box lantern), the mailbox slot, the house plate
// is BLANK (no name, no number)
// Sol r2-9: the front-door latch insert: the key in the cylinder, a thumb + bent index on its bow (o.turn 0..1 = a quarter turn),
// the shirt cuff from the lower right; o.lockIn 0..1 = the hand arrives. Card px, the keyhole at (0,0)
export function lockHand(o = {}) { const tr = clamp(o.turn || 0), inn = clamp(o.lockIn ?? 1), skin = "#e6b49a", skD = "#cf9a82", rim = "#4a2a28"; let s = "";
  s += shape(ell(0, 0, 46, 46, 20), "#b9b4a8", { seed: 36300, w: 3 }) + shape(ell(0, 0, 34, 34, 18), "#d6d2c8", { seed: 36301, w: 2 });
  s += g(poly(pp(-5, -16, 5, -16, 5, 16, -5, 16), "#2a2226", { line: false }), { r: 90 * tr });   // the slot turns with the key
  const key = shape(pp(-8, -10, 8, -10, 10, -56, 34, -66, 40, -100, 26, -128, 0, -136, -26, -128, -40, -100, -34, -66, -10, -56), "#c9ccd4", { seed: 36302, w: 2.8 }) + shape(ell(0, -110, 9, 9, 10), "#8a8c94", { line: false });
  const fing = (P, w0) => tube(P, [w0 + 5, w0 + 3, w0], rim, { line: false }) + tube(P, [w0, w0 - 2, w0 - 4], skin, { seed: 36310 + P[0][0], w: 1.6 });
  const hnd = tube(pp(1100, 700, 640, 300, 300, 10), [210, 190, 170], "#f2f2ee", { seed: 36306, w: 3.2 }) + dashRow(pp(330, -60, 260, 70), { seed: 36307, gap: 9, len: 6, col: "#b9b9c0", op: 0.8 })
    + shape(pp(300, -10, 260, -140, 150, -170, 70, -130, 60, -40, 120, 30, 230, 50), skin, { seed: 36305, w: 2.8 })
    + fing(pp(110, -40, 70, -60, 36, -84), 26) + fing(pp(160, -10, 110, 20, 80, -10), 24) + fing(pp(210, 10, 170, 40, 140, 10), 22) + fing(pp(150, -150, 80, -150, 22, -118), 30)
    + shape(ell(28, -118, 8, 6, 8), "#f6e2d8", { line: false }) + fine(pp(190, -120, 230, -80), { seed: 36308, w: 2 });
  return s + g(key, { r: 90 * tr }) + (o.hand === false ? "" : g(g(hnd, { r: 80 * tr }), { x: (1 - inn) * 300, y: (1 - inn) * 200 })); }
function frontDoorOut(K, sh, S, o, t) {
  const [a, b] = STREET.door, z = -0.002, fy = 0.15, m = (a + b) / 2, op = (o.frontOpen || 0) * 0.48;
  let s = box(K, sh, [a - 0.15, 0, -0.45], [b + 0.15, fy, 0], CL.concrete, 35950, { w: 2 });
  const lit = o.mode === "dusk" ? (o.hallLit ? "#ffcf86" : "#3a3450") : "#e6ece6";
  // Sol r2-20: the opening reads as a passage: the dark hall inside, its lit floor (the step-up) low in the slot, the metal track
  if (op > 0.01) { const q = P3(K, [[a, fy, z + 0.05], [b, fy, z + 0.05], [b, 2.25, z + 0.05], [a, 2.25, z + 0.05]]); if (q) s += poly(q, o.mode === "dusk" ? "#2a2030" : "#1e1a20", { seed: 35951, w: 2 });
    const fq_ = P3(K, [[a, fy + 0.005, z + 0.04], [b, fy + 0.005, z + 0.04], [b, fy + 0.005, z + 0.6], [a, fy + 0.005, z + 0.6]]); if (fq_) s += poly(fq_, o.mode === "dusk" ? "#4a3a3a" : "#8a7a66", { seed: 35957, w: 1.6 });
    const sq = P3(K, [[a, fy + 0.3, z + 0.6], [b, fy + 0.3, z + 0.6], [b, fy, z + 0.6], [a, fy, z + 0.6]]); if (sq) s += poly(sq, o.mode === "dusk" ? "#3a2a2a" : "#6a4a30", { seed: 35958, w: 1.6 });
    const tr = L3(K, [a - 0.05, fy + 0.006, z - 0.02], [b + 0.05, fy + 0.006, z - 0.02]); if (tr) s += ink(tr, { w: clamp(pxAt(K, [(a + b) / 2, fy, 0]) * 0.012, 2, 6), col: "#b9b4a8" }); }
  for (const [u0, u1, dz, k] of [[m - 0.02 - op, b - op, -0.03, 1], [a, m + 0.02, -0.06, 0]]) { const fc = sh.f("#8a5a34", [0, 0, -1], [m, 1.2, 0]); s += q3o(K, sh, [[u0, fy, z + dz], [u1, fy, z + dz], [u1, 2.25, z + dz], [u0, 2.25, z + dz]], [0, 0, -1], "#8a5a34", 35952 + k, { w: 2.4 }); const gq = P3(K, [[u0 + 0.06, fy + 0.35, z + dz - 0.003], [u1 - 0.06, fy + 0.35, z + dz - 0.003], [u1 - 0.06, 2.17, z + dz - 0.003], [u0 + 0.06, 2.17, z + dz - 0.003]]); if (gq) s += poly(gq, mix(lit, "#ffffff", 0.2), { seed: 35954 + k, w: 1.6 }) + dots(Math.min(...gq.map((p) => p[0])), Math.min(...gq.map((p) => p[1])), Math.max(...gq.map((p) => p[0])) - Math.min(...gq.map((p) => p[0])), Math.max(...gq.map((p) => p[1])) - Math.min(...gq.map((p) => p[1])), 50, { seed: 35956 + k, col: "#ffffff", op: 0.5, r0: 2.4 }); for (const y of [0.75, 1.25, 1.7]) s += line3(K, [u0 + 0.06, y, z + dz - 0.004], [u1 - 0.06, y, z + dz - 0.004], { w: clamp(pxAt(K, [m, y, 0]) * 0.03, 1.5, 9), col: fc }); }
  s += box(K, sh, [m - 0.04, 1.0, z - 0.1], [m + 0.04, 1.12, z - 0.07], "#c9c4b8", 35960, { w: 1.6 });   // the lock
  // the frame + canopy
  for (const [x0, x1] of [[a - 0.08, a], [b, b + 0.08]]) s += box(K, sh, [x0, fy, z - 0.07], [x1, 2.33, z], "#6a4a30", 35961 + x0, { w: 1.8 });
  s += box(K, sh, [a - 0.08, 2.25, z - 0.07], [b + 0.08, 2.33, z], "#6a4a30", 35963, { w: 1.8 });
  const cy = 2.5, cz = -0.75; s += q3o(K, sh, [[a - 0.35, cy, cz], [b + 0.45, cy, cz], [b + 0.45, cy + 0.22, 0], [a - 0.35, cy + 0.22, 0]], vnorm([0, 1, -0.3]), CL.roof, 35964, { w: 2.2 }) + q3o(K, sh, [[a - 0.35, cy - 0.06, cz], [b + 0.45, cy - 0.06, cz], [b + 0.45, cy, cz], [a - 0.35, cy, cz]], [0, 0, -1], CL.roofD, 35965, { w: 2 });
  { let d = ""; for (let x = a - 0.3; x < b + 0.45; x += 0.2) { const l = L3(K, [x, cy + 0.005, cz], [x, cy + 0.225, 0]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="${PAL.ink}" stroke-width="${n(clamp(pxAt(K, [m, cy, -0.4]) * 0.01, 0.8, 3))}" opacity="0.7"/>`; }
  // the porch light (a small frosted box lantern) + the blank name plate + the intercom button
  const pl = STREET.porch; s += box(K, sh, [pl[0] - 0.08, pl[1] - 0.12, pl[2] - 0.1], [pl[0] + 0.08, pl[1] + 0.12, pl[2]], o.porch ? "#fff2c8" : "#e6e2d6", 35970, { w: 1.8, flat: !!o.porch }) + box(K, sh, [pl[0] - 0.1, pl[1] + 0.12, pl[2] - 0.12], [pl[0] + 0.1, pl[1] + 0.15, pl[2]], "#3a3036", 35971, { w: 1.4 });
  s += box(K, sh, [b + 0.15, 1.45, -0.02], [b + 0.4, 1.55, 0], "#e6dcc4", 35972, { w: 1.4 }) + box(K, sh, [b + 0.22, 1.2, -0.03], [b + 0.32, 1.35, 0], "#c9c4b8", 35973, { w: 1.4 });
  S.add([m, 1.2, -0.1], s, -0.1);
}
function laundry3(K, sh, S, on, t) {
  const xs = [-3.3, -1.3], z = -0.45; let s = "";
  for (const x of xs) s += tube3(K, [[x, 0, z], [x, 1.85, z]], [0.025, 0.025], sh.f("#b9bcc4", [-1, 0, -1], [x, 1, z]), { seed: 36100 + x, w: 1.8 }) + tube3(K, [[x, 1.8, z - 0.25], [x, 1.8, z + 0.25]], [0.02, 0.02], sh.f("#b9bcc4", [-1, 0, -1], [x, 1.8, z]), { seed: 36102 + x, w: 1.6 });
  s += tube3(K, [[xs[0] - 0.2, 1.84, z - 0.18], [xs[1] + 0.2, 1.84, z - 0.18]], [0.018, 0.018], sh.f("#7ab0d0", [0, 0, -1], [-2.3, 1.84, z]), { seed: 36104, w: 1.6 });
  S.add([-2.3, 1.2, z], s, 0);
  if (on) for (const [x, k] of [[-3.0, "shirt"], [-2.45, "towel"], [-2.0, "towel2"], [-1.6, "sock"]]) { const sw = 0.05 * Math.sin(t * 1.4 + x); cardAt(S, K, [x, 1.84, z - 0.18], 0.0011, () => g(hangCloth(k), { r: sw * 40 }), -0.05); }
}
function hangCloth(k) { if (k === "shirt") return ink(pp(-160, 10, 0, -10, 160, 10), { w: 6, col: "#8a8a92" }) + shape(pp(-160, 10, -230, 120, -180, 170, -130, 120, -130, 520, 130, 520, 130, 120, 180, 170, 230, 120, 160, 10, 60, 0, 0, 40, -60, 0), "#f4f4ee", { seed: 36110, w: 3 }) + ink(pp(0, 40, 0, 500), { w: 2, col: "#c9ccd4" }); if (k === "sock") return shape(pp(-30, 0, 30, 0, 30, 220, 90, 260, 80, 300, -20, 290, -30, 240), "#4a4a5a", { seed: 36120, w: 2.6 }) + shape(ell(0, 0, 30, 14, 8), "#e04a3a", { seed: 36121, w: 2 }); return shape(pp(-130, 0, 130, 0, 136, 420, -136, 420), k === "towel" ? "#e6b4c4" : "#b4d0e6", { seed: 36130 + k.length, w: 3 }) + dashRow(pp(-130, 380, 130, 380), { seed: 36132, gap: 10, len: 8, col: "#ffffff", op: 0.8 }); }
export function potPine(o = {}) { const { seed = 36200 } = o; let s = poly(pp(-120, 0, 120, 0, 140, -70, -140, -70), "#6a4a30", { seed, w: 3 }) + shape(pp(-110, -70, -130, -200, 130, -200, 110, -70), "#3a5a6a", { seed: seed + 1, w: 3 }) + tube(pp(0, -200, -40, -320, 30, -420, -20, -520), [50, 40, 34, 26], "#6a4a3a", { seed: seed + 2, w: 3 }); for (const [x, y, r] of [[-140, -380, 90], [80, -470, 80], [-60, -560, 70], [120, -330, 60]]) s += shape(ell(x, y, r * 1.5, r * 0.6, 12), "#3a6a3a", { seed: seed + x, w: 2.6 }) + ticks(x - r * 1.3, y - r * 0.5, r * 2.6, r * 0.8, 20, { seed: seed + y, len: 14, ang: -0.6, col: "#6aa04a", op: 0.9 }); return s; }
export function flowerBox(o = {}) { const { col = "#e85a7a", seed = 36220 } = o; let s = poly(pp(-170, 0, 170, 0, 170, -110, -170, -110), "#f2f2ee", { seed, w: 3 }); for (let i = 0; i < 9; i++) { const x = -140 + i * 35; s += tube(pp(x, -110, x + 10, -200 - 30 * h2(i, 1, seed)), [10, 8], "#4a8a3a", { seed: seed + i, w: 2 }) + shape(ell(x + 10, -200 - 30 * h2(i, 1, seed), 22, 18, 8), i % 3 ? col : "#ffffff", { seed: seed + 20 + i, w: 2 }); } return s; }
export function bicycle(o = {}) { const { seed = 36240, col = "#3a6aa0" } = o; let s = ""; for (const x of [-260, 260]) { s += shape(ell(x, -220, 220, 220, 24), "none", { seed: seed + x, w: 9, col: "#2a2a30" }); for (let k = 0; k < 12; k++) { const a = k / 12 * PI; s += ink(pp(x - Math.cos(a) * 210, -220 - Math.sin(a) * 210, x + Math.cos(a) * 210, -220 + Math.sin(a) * 210), { w: 1.4, col: "#8a8a92", op: 0.8 }); } s += shape(ell(x, -220, 24, 24, 8), "#9a9aa2", { seed: seed + x + 1, w: 2 }); } s += ink(pp(-260, -220, -20, -230, 160, -470), { w: 16, col }) + ink(pp(-20, -230, 200, -500, 260, -220), { w: 16, col }) + ink(pp(-80, -500, -20, -230), { w: 14, col }) + poly(pp(-140, -520, -10, -520, -20, -490, -130, -490), "#2a2228", { seed: seed + 3, w: 2.4 }) + ink(pp(200, -500, 230, -600, 120, -640, 330, -640), { w: 10, col: "#9a9aa2" }); s += poly(pp(280, -620, 420, -620, 400, -500, 300, -500), "none", { seed: seed + 4, w: 5, col: "#9a9aa2" }); for (let x = 300; x < 410; x += 20) s += ink(pp(x, -620, x - 4, -500), { w: 2, col: "#9a9aa2" }); return s; }
// the cat cameo by day: the Witness cat on the wall, one gold eye glinting (re-using the host art)
export function catCameo(o = {}) { const { t = 0, day = true } = o; if (!day) return wCat({ t, night: true }); const art = g(hostCatArt(), { y: -600 }), bl = 0.5 + 0.5 * Math.sin(t * 2.2); return `<g style="filter:brightness(0.8)">${art}</g>` + shape(ell(-114, -648, 70, 66, 12), "#f5c542", { seed: 9950, w: 5 }) + shape(pp(-106, -700, -96, -648, -106, -596, -116, -648), PAL.ink, { line: false }) + glint(-130, -676, 50 + 20 * bl, "#fffbe0"); }
const hostCatArt = () => hostCatRaw({ look: [-0.4, 0.2] });
// ================================================================ THE POLICE CAR (small Japanese patrol car: black lower body, white upper,
// red roof light bar, NO text, NO plates: the plate is a plain white rectangle). c = { pos (centre on the ground), yaw, lights }
function car3c(K, sh, S, c, t) {
  // Sol r2 (R1-54): the whole car 0.84 along its length (3.7 m, a compact patrol car next to the gate), short overhangs
  const kL = 0.84, [cx, , cz] = c.pos, yaw = c.yaw || 0, f = [Math.cos(yaw), 0, Math.sin(yaw)], r = [-Math.sin(yaw), 0, Math.cos(yaw)], at = (a, y, b) => [cx + f[0] * a * kL + r[0] * b, y, cz + f[2] * a * kL + r[2] * b];
  const L = 2.2, Wd = 0.84, WA = 1.5; let s = "";
  // Sol r2 (R1-54): a soft oval shadow on the road + a dark contact patch under every tyre (no rectangle)
  { const ov = (a0, b0, ra, rb, n = 24) => { const P = []; for (let i = 0; i < n; i++) { const an = 2 * PI * i / n; P.push(at(a0 + ra * Math.cos(an), 0.004, b0 + rb * Math.sin(an))); } return P3(K, P); };
    const q = ov(0, 0, L + 0.25, Wd + 0.2, 32); if (q && q.length >= 3) s += `<path d="${pth(q)}Z" fill="#1a1620" opacity="0.42"/>`;
    const q2 = ov(0, 0, L - 0.1, Wd - 0.05, 32); if (q2 && q2.length >= 3) s += `<path d="${pth(q2)}Z" fill="#141018" opacity="0.4"/>`;
    for (const a of [-WA, WA]) for (const b of [-Wd + 0.12, Wd - 0.12]) { const qt = ov(a, b, 0.3, 0.16, 16); if (qt && qt.length >= 3) s += `<path d="${pth(qt)}Z" fill="#0c0a10" opacity="0.75"/>`; } }
  s += obox(K, sh, at(-L, 0.22, -Wd), vscale(f, 2 * L * kL), [0, 0.42, 0], vscale(r, 2 * Wd), "#1a1a22", 36300, { w: 2.6 });
  // bumpers: a grey bar proud of each end, wrapping a little round the corners
  for (const sgn of [1, -1]) s += obox(K, sh, at(sgn > 0 ? L - 0.02 : -L - 0.08, 0.2, -Wd - 0.02), vscale(f, 0.1 * kL), [0, 0.16, 0], vscale(r, 2 * Wd + 0.04), "#5a5c64", 36302 + sgn, { w: 2.2 });
  s += obox(K, sh, at(-L + 0.05, 0.64, -Wd + 0.02), vscale(f, (2 * L - 0.1) * kL), [0, 0.18, 0], vscale(r, 2 * Wd - 0.04), "#f4f4f2", 36310, { w: 2.4 });
  s += obox(K, sh, at(-1.0, 0.82, -Wd + 0.1), vscale(f, 1.9 * kL), [0, 0.52, 0], vscale(r, 2 * Wd - 0.2), "#f4f4f2", 36320, { w: 2.4 });
  // windows (dark glass) on the cabin sides + windscreen
  for (const sd of [-1, 1]) { const b = sd * (Wd - 0.1) + (sd > 0 ? 0.001 : -0.001); for (const [a0, a1] of [[-0.9, 0.0], [0.05, 0.8]]) { const P = [at(a0, 0.88, b), at(a1, 0.88, b), at(a1 - 0.05, 1.3, b), at(a0 + 0.1, 1.3, b)]; s += q3o(K, sh, P, vscale(r, sd), "#2a3040", 36330 + a0 + sd, { w: 1.6 }); } }
  for (const [a, sgn] of [[0.9, 1], [-1.0, -1]]) { const P = [at(a + 0.001 * sgn, 0.88, -Wd + 0.14), at(a + 0.001 * sgn, 0.88, Wd - 0.14), at(a - 0.25 * sgn, 1.32, Wd - 0.16), at(a - 0.25 * sgn, 1.32, -Wd + 0.16)]; s += q3o(K, sh, P, vnorm(vadd(vscale(f, sgn), [0, 0.6, 0])), "#3a4458", 36340 + a, { w: 1.6 }); }
  // the light bar (red domes, a dark base; flashing when c.lights)
  const fl = c.lights ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  s += obox(K, sh, at(-0.35, 1.34, -0.5), vscale(f, 0.7 * kL), [0, 0.06, 0], vscale(r, 1.0), "#2a2a30", 36350, { w: 1.8 });
  for (const b of [-0.32, 0.32]) s += obox(K, sh, at(-0.2, 1.4, b - 0.15), vscale(f, 0.4 * kL), [0, 0.1, 0], vscale(r, 0.3), mix("#c81e1e", "#ff6a5a", fl), 36351 + b, { w: 1.8, flat: !!fl });
  // wheels (dark tyres + grey hubs) on the side facing the camera
  const sideN = vdot(r, vsub(K.C, [cx, 0, cz])) > 0 ? 1 : -1;
  // Sol r1-54: wheel arches cut into the body side (dark half discs round the tyres), so the tyres read as wheels
  // Sol r2 (R1-54): a raised arch lip round each wheel well (white flare over a dark well), then a tyre with a tread ring, a silver rim + hub
  for (const a of [-WA, WA]) { const C0 = at(a, 0.3, sideN * (Wd + 0.008)), arc = (rad, dz) => { const P = []; for (let i = 0; i <= 14; i++) { const ang = PI * i / 14; P.push(vadd(vadd(vadd(C0, r, sideN * dz), f, rad * Math.cos(ang)), [0, rad * Math.sin(ang) - 0.08, 0])); } return P; };
    const lip = P3(K, [...arc(0.44, 0.02), ...arc(0.37, 0.02).reverse()]); if (lip && lip.length >= 3) s += shape(lip, "#e8e8e4", { seed: 36367 + a, w: 2 });
    const q = P3(K, arc(0.38, 0)); if (q && q.length >= 3) s += shape(q, "#0c0c10", { seed: 36365 + a, w: 2 }); }
  for (const a of [-WA, WA]) { const C0 = at(a, 0.3, sideN * (Wd + 0.01)), q = P3(K, circ3(C0, f, [0, 1, 0], 0.3, 22)); if (!q) continue;
    s += shape(q, "#18181c", { seed: 36360 + a, w: 2.6 }) + ink(P3(K, circ3(vadd(C0, r, sideN * 0.005), f, [0, 1, 0], 0.24, 22)) || q, { w: 1.6, col: "#3a3a42" });
    const rim = P3(K, circ3(vadd(C0, r, sideN * 0.012), f, [0, 1, 0], 0.17, 14)); if (rim) s += shape(rim, "#b8bcc4", { seed: 36361 + a, w: 1.8 });
    const hub = P3(K, circ3(vadd(C0, r, sideN * 0.02), f, [0, 1, 0], 0.06, 10)); if (hub) s += shape(hub, "#6a6e76", { seed: 36362 + a, w: 1.4 });
    const hl = P3(K, circ3(vadd(C0, r, sideN * 0.012), f, [0, 1, 0], 0.275, 22).slice(3, 9)); if (hl) s += ink(hl, { w: 2.4, col: "#5a5a62", op: 0.9 }); }
  // plain plate (white, blank) + head lamps + the white door band
  for (const [a, sgn] of [[L + 0.002, 1], [-L - 0.002, -1]]) { s += q3o(K, sh, [at(a, 0.34, -0.2), at(a, 0.34, 0.2), at(a, 0.46, 0.2), at(a, 0.46, -0.2)], vscale(f, sgn), "#f4f4f0", 36370 + a, { w: 1.4 }); for (const b of [-0.6, 0.6]) s += q3o(K, sh, [at(a, 0.5, b - 0.15), at(a, 0.5, b + 0.15), at(a, 0.6, b + 0.15), at(a, 0.6, b - 0.15)], vscale(f, sgn), sgn > 0 ? "#fff6d6" : "#d83a3a", 36372 + a + b, { w: 1.4 }); }
  S.add([cx, 0.8, cz], s, c.bias ?? 0);   // c.bias: depth bias (S11b: the long block wall behind it sorted in front)
  if (fl > 0.3) S.add([cx, 1.5, cz], halo3(K, at(0, 1.45, 0), 1.4, "#ff3a2a", fl * 0.7, 36380), -1);
}
// ================================================================ OFFICE3: his workplace (2008)
// Room x -3..9, z 0..30, ceiling 2.7. Desk islands along z (x 0.4..2.0, two desks facing each other, 1.2 m per seat);
// HIS DESK x 0.4..1.2, z 4.2..5.4 (OFFICE.desk), his flip phone on it at OFFICE.phone. Filing cabinets on the left wall,
// windows with vertical blinds on the right wall (x 9), fluorescent troffers on the ceiling (every 2.4 m).
export const OFFICE = { desk: [0.8, 0.72, 4.8], phone: [0.95, 0.74, 4.55], chair: [0.15, 0, 4.8], Y: 2.7 };
export function office3(K, t = 0, o = {}) {
  enter();
  const Y = OFFICE.Y, Ls = [], S = bin(K);
  for (let z = 1.2; z < 30; z += 2.4) for (const x of [1.2, 5.6]) Ls.push(Lt([x, Y - 0.1, z], { R: 2.4, k: 0.8, hot: CL.office.hot, dark: CL.office.dark, amb: 0.22, glow: 0 }));
  const near = Ls.map((L) => [Math.hypot(...vsub(L.pos, K.C)), L]).sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]);
  let s = `<rect width="1080" height="1920" fill="#8a9690"/>`;
  s += R.litPlane(K, near, [[-3, 0, 0], [9, 0, 0], [9, 0, 30], [-3, 0, 30]], [0, 1, 0], "#8a8f86", 36400, { w: 2 });
  s += patQuad(K, [-3, 0.002, 0], [1, 0, 0], [0, 0, 1], 12, 30, 0.0025, pat("check", { c1: "#848a80", s: 200 }), { nr: [0, 1, 0], op: 0.5 });
  s += R.litPlane(K, near, [[-3, 0, 30], [9, 0, 30], [9, Y, 30], [-3, Y, 30]], [0, 0, -1], "#dde2da", 36401) + R.litPlane(K, near, [[-3, 0, 0], [-3, 0, 30], [-3, Y, 30], [-3, Y, 0]], [1, 0, 0], "#e2e6de", 36402) + R.litPlane(K, near, [[9, 0, 30], [9, 0, 0], [9, Y, 0], [9, Y, 30]], [-1, 0, 0], "#e2e6de", 36403) + R.litPlane(K, near, [[-3, Y, 0], [9, Y, 0], [9, Y, 30], [-3, Y, 30]], [0, -1, 0], "#eef0ea", 36404);
  // ceiling grid + troffers (bright, louvred)
  for (let z = 1.2; z < 30; z += 2.4) for (const x of [1.2, 5.6]) { const P = [[x - 0.6, Y - 0.01, z - 0.3], [x + 0.6, Y - 0.01, z - 0.3], [x + 0.6, Y - 0.01, z + 0.3], [x - 0.6, Y - 0.01, z + 0.3]], q = P3(K, P); if (!q || !onScr(q, 10)) continue; s += poly(q, "#fbfff8", { seed: 36410 + z, w: 1.6 }); if (pxAt(K, [x, Y, z]) > 60) for (let k = 1; k < 4; k++) s += ink3(K, [[x - 0.6 + k * 0.3, Y - 0.012, z - 0.3], [x - 0.6 + k * 0.3, Y - 0.012, z + 0.3]], { w: 1.6, col: "#c9d2c4" }); }
  { let d = ""; for (let x = -3; x <= 9; x += 0.6) { const l = L3(K, [x, Y - 0.005, 0], [x, Y - 0.005, 30]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } for (let z = 0; z <= 30; z += 0.6) { const l = L3(K, [-3, Y - 0.005, z], [9, Y - 0.005, z]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="#c4c9c0" stroke-width="1.4" fill="none"/>`; }
  // windows with vertical blinds on the right wall
  for (let z = 1; z < 29; z += 3) { const q = P3(K, [[8.99, 0.9, z], [8.99, 0.9, z + 2.4], [8.99, 2.3, z + 2.4], [8.99, 2.3, z]]); if (!q || !onScr(q, 10)) continue; s += poly(q, "#e8f2ee", { seed: 36420 + z, w: 1.8 }); let d = ""; for (let zz = z + 0.08; zz < z + 2.4; zz += 0.1) { const l = L3(K, [8.98, 0.92, zz], [8.98, 2.28, zz]); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } s += `<path d="${d}" stroke="#b9c4bc" stroke-width="${n(clamp(pxAt(K, [9, 1.5, z + 1]) * 0.03, 1, 8))}" fill="none"/>`; }
  // filing cabinets on the left wall
  for (let z = 0.5; z < 28; z += 0.9) S.add([-2.7, 0.6, z + 0.4], bx(K, near, [-3, 0, z], [-2.45, 1.32, z + 0.86], "#b4bab4", 36430 + z) + [0.33, 0.66, 0.99].map((y) => ink3(K, [[-2.449, y, z + 0.02], [-2.449, y, z + 0.84]], { w: 1.4 }) + bx(K, near, [-2.45, y + 0.14, z + 0.33], [-2.43, y + 0.17, z + 0.53], "#7a7e7a", 36440 + y)).join(""), 0);
  // the desk islands (two rows of desks facing each other along z)
  for (const ix of [0, 1]) for (let k = 0; k < 18; k++) { const z = 0.6 + k * 1.2, x0 = 0.4 + ix * 4.0, isHis = ix === 0 && k === 3; for (const side of [0, 1]) { const xa = x0 + side * 0.8, ctr = [xa + 0.4, 0.72, z + 0.6]; if (Math.abs(ctr[2] - K.C[2]) > 18) continue; desk3(K, near, S, xa, z, side, isHis && side === 0, o, t, k * 2 + side + ix * 40); } }
  // colleagues: far + blurred
  for (const [x, z, k, back] of [[2.8, 9.5, 0, false], [-0.3, 13.0, 1, true], [3.0, 16.0, 2, false], [6.6, 7.5, 3, true], [-0.2, 20.5, 4, false]]) { const c = card(K, [x, 0, z], MPP.man, () => colleague(k, back)); if (c) S.card({ z: c.z, svg: `<g filter="url(#dof4)">${c.svg}</g>` }, 0); }
  if (o.man) cardAt(S, K, o.man.pos, MPP.man, () => man(o.man), o.man.bias ?? 0);
  s += S.out();
  s += `<rect width="1080" height="1920" fill="${CL.office.tint}" opacity="0.12" style="mix-blend-mode:multiply"/>`;
  return leave(s);
}
function colleague(k, back) { const cols = ["#f4f4ee", "#d6e2f2", "#f2e6d6", "#e6e6e0", "#cfd8e6"]; return person({ seed: 36500 + k * 10, bw: 112, bh: 300, legH: 250, body: cols[k], bodyS: mix(cols[k], "#6a7a8a", 0.3), legs: ["#3a3a44", "#4a4a52", "#2a2e3a", "#5a5a62", "#3a3a44"][k], boot: "#2a2226", arms: ["down", k % 2 ? "hold" : "down"], back, head: back ? headBack({ hair: ["#2a2026", "#3a3030", "#1e1a1c", "#4a3a30", "#2a2026"][k], seed: 36550 + k }) : officerHeadless(k), hs: 1.3 }); }
const officerHeadless = (k) => { const hw = 58, hh = 82; return shape(pp(0, -hh, -hw * 0.9, -hh * 0.7, -hw, 0, -hw * 0.7, hh * 0.9, 0, hh * 1.05, hw * 0.7, hh * 0.9, hw, 0, hw * 0.9, -hh * 0.7), SKIN, { seed: 36560 + k, w: 3.4 }) + shape(pp(-hw * 1.02, -hh * 0.1, -hw * 0.9, -hh * 0.8, 0, -hh * 1.1, hw * 0.9, -hh * 0.8, hw * 1.02, -hh * 0.1, hw * 0.7, -hh * 0.55, -hw * 0.7, -hh * 0.55), "#2a2026", { seed: 36570 + k, w: 3 }) + [-1, 1].map((sd) => shape(ell(sd * hw * 0.35, -hh * 0.1, 7, 7, 6), PAL.ink, { line: false })).join("") + ink(pp(-hw * 0.2, hh * 0.55, hw * 0.2, hh * 0.55), { w: 3 }); };
// one office desk (steel, grey) with a boxy 2008 LCD monitor, keyboard, papers, binders, a desk phone, a mug, a pen cup;
// his desk (his) also carries the flip phone (o.buzz 0..1 lights + shakes it)
function desk3(K, Ls, S, xa, z, side, his, o, t, seed) {
  const x0 = xa, x1 = xa + 0.8, z0 = z, z1 = z + 1.18, top = 0.72, dc = "#b9bdb4"; let s = bx(K, Ls, [x0, top - 0.03, z0], [x1, top, z1], dc, 36600 + seed);
  // the grey-green steel desk gets its green rubber desk mat; the sitter's navy office chair (seat, back, gas pole, star foot)
  s += bx(K, Ls, [x0 + 0.04, top, z0 + 0.06], [x1 - 0.04, top + 0.004, z1 - 0.06], ["#4e6e62", "#5a6a7a", "#6a7a5a"][seed % 3], 36590 + seed);
  if (!o.lite) { const cx = side ? x1 + 0.38 : x0 - 0.38, cz = z + 0.55 + 0.12 * (h2(seed, 7) - 0.5), bk = side ? 0.24 : -0.24, cc = ["#2e3a5a", "#3a3a40", "#3a4a5a"][(seed >> 1) % 3];
    s += bx(K, Ls, [cx - 0.02, 0.06, cz - 0.02], [cx + 0.02, 0.44, cz + 0.02], "#2a2a2e", 36591 + seed) + bx(K, Ls, [cx - 0.25, 0.03, cz - 0.03], [cx + 0.25, 0.07, cz + 0.03], "#2a2a2e", 36592 + seed) + bx(K, Ls, [cx - 0.03, 0.03, cz - 0.25], [cx + 0.03, 0.07, cz + 0.25], "#2a2a2e", 36593 + seed);
    s += bx(K, Ls, [cx - 0.23, 0.44, cz - 0.23], [cx + 0.23, 0.52, cz + 0.23], cc, 36594 + seed) + bx(K, Ls, [cx + bk - 0.03, 0.56, cz - 0.21], [cx + bk + 0.03, 0.98, cz + 0.21], cc, 36595 + seed); }
  s += bx(K, Ls, side ? [x1 - 0.04, 0, z0 + 0.02] : [x0, 0, z0 + 0.02], side ? [x1, top - 0.03, z1 - 0.02] : [x0 + 0.04, top - 0.03, z1 - 0.02], mix(dc, "#5a6060", 0.2), 36601 + seed) + bx(K, Ls, [x0 + 0.05, 0.05, side ? z0 + 0.02 : z1 - 0.45], [x1 - 0.05, top - 0.03, side ? z0 + 0.45 : z1 - 0.02], dc, 36602 + seed);
  const mx = side ? x0 + 0.18 : x1 - 0.18, f = side ? 1 : -1, mz = z + 0.6;   // Sol r1-6/19: sitters on the outer sides (his chair OFFICE.chair), monitors back to back in the middle
  // monitor: a boxy LCD on a stand, the screen facing the sitter (+x for side 0)
  s += bx(K, Ls, [mx - 0.08, top, mz - 0.1], [mx + 0.08, top + 0.02, mz + 0.1], "#2a2a30", 36603 + seed) + bx(K, Ls, [mx - 0.02, top, mz - 0.03], [mx + 0.02, top + 0.15, mz + 0.03], "#2a2a30", 36604 + seed) + bx(K, Ls, [mx - 0.04, top + 0.12, mz - 0.2], [mx + 0.04, top + 0.46, mz + 0.2], "#e2ded4", 36605 + seed);
  { const sx = mx + f * 0.041, P = [[sx, top + 0.15, mz - 0.17 * f], [sx, top + 0.15, mz + 0.17 * f], [sx, top + 0.43, mz + 0.17 * f], [sx, top + 0.43, mz - 0.17 * f]]; s += fq(K, Ls, P, [f, 0, 0], "#2c3a3a", 36606 + seed, { flat: true, w: 1.4 }); const q = P3(K, P); if (q && pxAt(K, P[0]) > 120) for (let k = 0; k < 5; k++) s += ink3(K, [lerp3(lerp3(P[0], P[3], 0.8 - k * 0.15), lerp3(P[1], P[2], 0.8 - k * 0.15), 0.1), lerp3(lerp3(P[0], P[3], 0.8 - k * 0.15), lerp3(P[1], P[2], 0.8 - k * 0.15), 0.6 + 0.3 * h2(seed, k))], { w: 2.4, col: "#dfeef6", op: 0.8 }); }
  // keyboard, papers, binders, desk phone, mug, pen cup
  const kx = side ? x1 - 0.3 : x0 + 0.3; s += bx(K, Ls, [kx - 0.08, top, mz - 0.22], [kx + 0.08, top + 0.025, mz + 0.22], "#e6e2d8", 36607 + seed);
  S.add([xa + 0.4, top, z + 0.6], s, 0.2);
  if (!o.lite) cardAt(S, K, [side ? x0 + 0.2 : x1 - 0.2, top, z + 0.15], 0.0004, () => paperStack({ seed: 36610 + seed }), -0.05);
  if (!o.lite) cardAt(S, K, [side ? x1 - 0.12 : x0 + 0.12, top, z + 1.0], 0.0004, () => binders({ seed: 36620 + seed }), -0.05);
  if (h2(seed, 3) < 0.6) cardAt(S, K, [side ? x0 + 0.25 : x1 - 0.25, top, z + 1.0], 0.0003, () => cup({ col: ["#e6dcc4", "#f4f2ec", "#5a7ab0"][seed % 3], seed: 36630 + seed }), -0.06);
  if (h2(seed, 4) < 0.5) cardAt(S, K, [side ? x0 + 0.35 : x1 - 0.35, top, z + 0.15], 0.00035, () => deskPhone({}), -0.06);
  // Sol r2 (R1-19): the closed phone has thickness + its hinge end, a contact shadow, a pen lying beside it as a fixed reference;
  // o.nudge 0..1 = the buzz shoves it a few mm toward the pen (two short nudges), the light stays small round the screen
  if (his) { const p = OFFICE.phone, bz = o.buzz || 0, j = o.nudge != null ? 0.012 * o.nudge : bz ? 0.009 * Math.sin(t * 90) * bz : 0;
    decalAt(S, K, [p[0] + 0.1, p[1] + 0.002, p[2] + 0.01], [0, 0, -1], [1, 0, 0], 0.00011, () => deskPen({}), -0.28, { nr: [0, 1, 0] });
    decalAt(S, K, [p[0] + j, p[1] + 0.003, p[2]], [0, 0, -1], [1, 0, 0], 0.00011, () => g(flipPhone({ closed: true, lit: bz, t, col: "#8a1f2a" }), { r: 2.5 * (o.nudge || 0) }), -0.3, { nr: [0, 1, 0] }); if (bz) S.add(p, halo3(K, [p[0] + j, p[1] + 0.02, p[2] - 0.02], 0.07, "#cfffe0", 0.7 * bz, 36640), -0.4); cardAt(S, K, [x1 - 0.2, top, z + 0.95], 0.0004, () => pottedPlant({ small: true }), -0.05); }
}
export function deskPen(o = {}) { const { seed = 36760 } = o; return shape(pp(-30, -560, 40, -560, 40, 560, -30, 560), "#1a1418", { line: false }).replace("<path", '<path opacity="0.3"') + tube(pp(0, -580, 0, 520), [44, 44], "#2a3a7a", { seed, w: 2.6 }) + tube(pp(0, -580, 0, -300), [50, 50], "#1e2a5a", { seed: seed + 1, w: 2.4 }) + shape(pp(-16, 520, 16, 520, 0, 600), "#c9ccd4", { seed: seed + 2, w: 2 }) + ink(pp(-8, -560, -8, 500), { w: 5, col: "#6a7ab8", op: 0.6 }); }
export function paperStack(o = {}) { const { seed = 36700 } = o; let s = ""; for (let i = 0; i < 6; i++) s += poly(pp(-150 + 6 * h2(seed, i), -i * 14, 150 + 6 * h2(seed, i, 2), -i * 14, 146, -i * 14 - 14, -146, -i * 14 - 14), i % 2 ? "#f6f6f0" : "#eeeee6", { seed: seed + i, w: 1.8 }); return s + poly(pp(-120, -100, 120, -100, 120, -86, -120, -86), "#f2c86a", { line: false }); }
export function binders(o = {}) { const { seed = 36720 } = o; let s = ""; ["#a8bcd8", "#d8d0e8", "#b4d0b0", "#efe2a8", "#a8bcd8"].forEach((c, i) => { s += poly(pp(-150 + i * 60, 0, -96 + i * 60, 0, -96 + i * 60, -300, -150 + i * 60, -300), c, { seed: seed + i, w: 2.4 }) + shape(ell(-123 + i * 60, -230, 12, 12, 8), "#f2f2ee", { seed: seed + 10 + i, w: 1.6 }) + poly(pp(-140 + i * 60, -150, -106 + i * 60, -150, -106 + i * 60, -110, -140 + i * 60, -110), "#f6f6f0", { line: false }); }); return s; }
export function deskPhone(o = {}) { const { seed = 36740 } = o; return poly(pp(-140, 0, 140, 0, 120, -110, -120, -110), "#e6e2d6", { seed, w: 2.6 }) + tube(pp(-140, -120, 140, -120), [60, 60], "#d6d2c6", { seed: seed + 1, w: 2.6 }) + dots(-60, -90, 120, 70, 12, { seed: seed + 2, col: "#8a8478", r0: 5 }); }

// ================================================================ THE PHONE (2008 Japanese flip phone, dark red metallic)
// Design px, open: the upper half (screen) y -1000..0, the hinge at y 0, the lower half (keys) 0..+720, tilted toward
// the viewer (foreshortened). The screen is the box SCREEN (660 x 820, top-left at -330, -930); o.screen = svg drawn in
// that box's own px (0..660, 0..820). No digits, no icons with letters: the keys are plain domes, the status bar plain
// bars, the soft keys plain dashes. o.closed = the closed phone (for the desk, top view), o.lit = its outer light.
const rr = (x0, y0, x1, y1, r, k = 5) => { const o = []; for (const [cx, cy, a0] of [[x1 - r, y0 + r, -PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2], [x0 + r, y0 + r, PI]]) for (let i = 0; i <= k; i++) { const a = a0 + i / k * PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
export const SCREEN = { x: -330, y: -930, w: 660, h: 820 };
export function flipPhone(o = {}) {
  const { seed = 37000, col = "#7a1a28", hi = "#b4404e", dk = "#3e0c16", t = 0 } = o; let s = "";
  if (o.closed) { s += shape(pp(-250, -540, 300, -540, 320, 600, -230, 600), "#1a1418", { line: false }).replace("<path", '<path opacity="0.35"') + shape(pp(-280, 500, 280, 500, 280, 600, 260, 640, -260, 640, -280, 600), dk, { seed: seed + 5, w: 3 });   // contact shadow + the near edge (thickness)
    s += shape(pp(-260, -560, 260, -560, 280, -500, 280, 500, 260, 560, -260, 560, -280, 500, -280, -500), col, { seed, w: 4 }) + tube(pp(-270, -530, 270, -530), [64, 64], dk, { seed: seed + 6, w: 3 }) + ink(pp(-250, -548, 250, -548), { w: 4, col: hi, op: 0.6 }) + shape(pp(-200, -480, 200, -480, 200, -200, -200, -200), o.lit ? mix("#2a3a34", "#dfffe8", o.lit) : "#1a1418", { seed: seed + 1, w: 3 }) + poly(pp(-240, -540, -120, -540, -200, 520, -250, 520), hi, { line: false }).replace("/>", ' opacity="0.35"/>') + tube(pp(-280, 20, 280, 20), [70, 70], dk, { seed: seed + 2, w: 3 }); if (o.lit) s += halo(0, -340, 300, "#cfffe0", o.lit, seed + 3) + shape(ell(200, 420, 18, 18, 8), "#5aff8a", { seed: seed + 4, w: 2 }); return s; }
  // lower half (behind the hand's thumb): body, the nav ring, soft keys, the 4 x 3 key grid, the mic hole
  s += poly(rr(-385, 20, 385, 780, 70), col, { seed: seed + 10, w: 4.4, over: 1 });
  s += poly(rr(-350, 70, 350, 740, 40), mix(col, "#000000", 0.16), { seed: seed + 11, w: 2, over: 1 }) + poly(pp(-380, 120, -350, 120, -350, 700, -380, 700), hi, { line: false }).replace("/>", ' opacity="0.4"/>');
  s += shape(ell(0, 170, 110, 62, 20), "#c9ccd4", { seed: seed + 12, w: 3 }) + shape(ell(0, 170, 52, 30, 14), "#e6e8ee", { seed: seed + 13, w: 2.4 }) + glint(-30, 150, 12, "#ffffff");
  for (const sd of [-1, 1]) s += shape(ell(sd * 250, 150, 70, 26, 12), "#d6d8de", { seed: seed + 14 + sd, w: 2.4 }) + shape(ell(sd * 250, 225, 70, 26, 12), sd < 0 ? "#6ac07a" : "#e0604a", { seed: seed + 16 + sd, w: 2.4 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = (c - 1) * 230, y = 330 + r * 92, w = 92 + r * 6; s += shape(ell(x, y, w, 34, 14), "#e2e4ea", { seed: seed + 20 + r * 3 + c, w: 2.2 }) + shape(ell(x - w * 0.25, y - 10, w * 0.4, 10, 8), "#ffffff", { line: false }).replace("/>", ' opacity="0.7"/>'); }
  s += shape(ell(0, 720, 14, 8, 8), dk, { line: false });
  // the hinge
  s += tube(pp(-370, 0, 370, 0), [96, 96], dk, { seed: seed + 40, w: 3.6 }) + poly(rr(-386, -52, -250, 52, 30), o.caps || "#8f8a8a", { seed: seed + 41, w: 3, over: 1 }) + poly(rr(250, -52, 386, 52, 30), o.caps || "#8f8a8a", { seed: seed + 42, w: 3, over: 1 }) + ink(pp(-376, -20, -262, -20), { w: 4, col: "#c9c4c4", op: 0.5 }) + ink(pp(262, -20, 376, -20), { w: 4, col: "#c9c4c4", op: 0.5 }) + ink(pp(-240, -20, 240, -20), { w: 3, col: mix(col, "#ffffff", 0.3), op: 0.8 });
  // upper half: body, bezel, the earpiece slot, the screen
  s += poly(rr(-385, -1010, 385, -30, 90), col, { seed: seed + 50, w: 4.6, over: 1 });
  s += poly(pp(-372, -900, -332, -960, -300, -60, -372, -60), hi, { line: false }).replace("/>", ' opacity="0.45"/>') + ink(pp(360, -940, 368, -500, 360, -60), { w: 6, col: dk, op: 0.7 });
  s += poly(rr(-352, -958, 352, -78, 26), "#141016", { seed: seed + 51, w: 3, over: 1 });
  s += shape(pp(-60, -985, 60, -985, 60, -967, -60, -967), "#1a1016", { seed: seed + 52, w: 2 }) + dots(-50, -984, 100, 14, 8, { seed: seed + 53, col: "#5a4a50", r0: 2 });
  const id = uid("scr"), S_ = SCREEN;
  s += `<clipPath id="${id}"><rect x="${S_.x}" y="${S_.y}" width="${S_.w}" height="${S_.h}" rx="10"/></clipPath><g clip-path="url(#${id})"><rect x="${S_.x}" y="${S_.y}" width="${S_.w}" height="${S_.h}" fill="#dfe8dc"/><g transform="translate(${S_.x} ${S_.y})">${o.screen || ""}</g>`;
  // the UI: a plain dark status bar (5 rising bars, a battery shape, a small envelope shape), a plain soft-key bar; dimmed to o.ui (default #7d8a7c: nothing outside the feed out-shines the fridge)
  const ui = o.ui || "#7d8a7c";
  s += `<rect x="${S_.x}" y="${S_.y}" width="${S_.w}" height="46" fill="#10161a" opacity="0.82"/>`; for (let k = 0; k < 5; k++) s += `<rect x="${S_.x + 20 + k * 16}" y="${S_.y + 34 - k * 5}" width="10" height="${6 + k * 5}" fill="${ui}"/>`;
  s += `<rect x="${S_.x + S_.w - 78}" y="${S_.y + 14}" width="50" height="22" rx="3" fill="none" stroke="${ui}" stroke-width="3"/><rect x="${S_.x + S_.w - 74}" y="${S_.y + 18}" width="32" height="14" fill="${ui}"/><rect x="${S_.x + S_.w - 27}" y="${S_.y + 20}" width="5" height="10" fill="${ui}"/>`;
  s += `<rect x="${S_.x + 300}" y="${S_.y + 14}" width="40" height="22" fill="none" stroke="${ui}" stroke-width="3"/><path d="M${S_.x + 300},${S_.y + 14}L${S_.x + 320},${S_.y + 28}L${S_.x + 340},${S_.y + 14}" fill="none" stroke="${ui}" stroke-width="3"/>`;
  s += `<rect x="${S_.x}" y="${S_.y + S_.h - 44}" width="${S_.w}" height="44" fill="#10161a" opacity="0.82"/>` + [0.18, 0.5, 0.82].map((u) => `<rect x="${n(S_.x + S_.w * u - 34)}" y="${S_.y + S_.h - 26}" width="68" height="8" rx="4" fill="${ui}"/>`).join("");
  s += `<rect x="${S_.x}" y="${S_.y}" width="${S_.w}" height="${S_.h}" fill="url(#${id}g)"/></g><linearGradient id="${id}g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0.0"/></linearGradient>`;
  s += poly(pp(S_.x + 20, S_.y + 60, S_.x + 160, S_.y + 60, S_.x + 40, S_.y + 400, S_.x + 20, S_.y + 400), "#ffffff", { line: false }).replace("/>", ' opacity="0.07"/>');
  return s;
}
// THE FEED: his kitchen from the small camera on the shelf, grey-green, grainy, a touch blurred, held every 3rd frame.
// o: walk 0..1 (the figure from the open fridge out toward the tatami doorway), turn 0..1 (her head toward the camera),
// fridge (open 0..1, default 1), gap (closet, default a finger), figure (default true). Returns a 1080 x 1920 picture.
// FEEDCLOSE: the narrowed feed lens of frame 0 (her 300 x 600 px on the phone, half over the lit fridge); o.zoom 0..1
export const FEEDCLOSE = { T: [-2.05, 1.0, 4.1], f3: 1800 };
export const FEEDCAM = { C: [0.3, 2.0, 2.45], T: [-1.9, 0.85, 5.6], f3: 1000 };
const FEEDPATH = [[-2.6, 0, 4.1], [-2.0, 0, 4.25], [-1.35, 0, 4.75], [-1.15, 0, 5.4], [-1.5, 0, 6.3]];
const FEEDLEN = FEEDPATH.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - FEEDPATH[i][0], p[2] - FEEDPATH[i][2]), 0), FEEDEXIT = [-2.95, 0, 6.05];
export function feedFigureAt(u) { const k = clamp(u) * (FEEDPATH.length - 1), i = Math.min(FEEDPATH.length - 2, Math.floor(k)); return lerp3(FEEDPATH[i], FEEDPATH[i + 1], k - i); }
export function kitchenFeed(t = 0, o = {}) {
  enter();
  const zm = clamp(o.zoom ?? 0), tq = Math.floor(t * 10 + 1e-6) / 10, K = mkCam(o.C || FEEDCAM.C, o.T || lerp3(FEEDCAM.T, FEEDCLOSE.T, zm), o.f3 || lerp(FEEDCAM.f3, FEEDCLOSE.f3, zm)), walk = o.walk || 0, ex = ease(clamp(o.exit || 0));
  // Sol r1-9: o.exit 0..1 takes her from the path end left along the tatami, behind the doorway's left jamb (out of the feed)
  const pos = ex > 0 ? lerp3(feedFigureAt(walk), FEEDEXIT, ex) : feedFigureAt(walk);
  // Sol r1-31: the step cycle follows the distance walked (feet plant instead of sliding: 1.1 m per two steps)
  const dist = clamp(walk) * FEEDLEN + ex * Math.hypot(FEEDEXIT[0] - FEEDPATH[FEEDPATH.length - 1][0], FEEDEXIT[2] - FEEDPATH[FEEDPATH.length - 1][2]), moving = (walk > 0.01 && walk < 0.999) || (ex > 0 && ex < 0.999);
  const mv = ex > 0 ? [FEEDEXIT[0] - FEEDPATH[FEEDPATH.length - 1][0], FEEDEXIT[2] - FEEDPATH[FEEDPATH.length - 1][2]] : (() => { const a = feedFigureAt(clamp(walk - 0.02)), b = feedFigureAt(clamp(walk + 0.02)); return [b[0] - a[0], b[2] - a[2]]; })();
  const mL = Math.hypot(mv[0], mv[1]) || 1, lat = (mv[0] * K.r[0] + mv[1] * K.r[2]) / mL;
  const woman = o.figure === false ? false : { pose: "stand", pos, back: true, thin: o.thin ?? true, turn: o.turn || 0, reach: o.reach, walk: moving ? (dist / 0.7) % 1 || 0.001 : 0, stride: (0.175 / MPP.woman) * lat * clamp(dist / 0.25), bias: -0.05 };   // small shuffling steps (0.35 m)
  // the fridge is the feed's light: a trapezoid on the floor toward the lens with her long shadow in it; raking shoji
  // daylight on the closet far behind (the gap recipe); the rest of the room sinks (gamma in the filter)
  const fo = o.fridge ?? 1, F = H_.fridge, Lf = [-2.58, 4.85], dir = vnorm([pos[0] - Lf[0], 0, pos[2] - Lf[1]]), side = [-dir[2], 0, dir[0]], sl = 1.7;
  const floorLights = fo > 0.05 ? [{ room: "kitchen", pts: [[F.x0, F.z0], [F.x1, F.z0], [F.x1 + 0.7, F.z0 - 1.9], [F.x0 - 0.3, F.z0 - 1.9]], col: "#f4fff0", op: 0.55 * fo, shadow: o.figure === false ? null : [[pos[0] - side[0] * 0.11, pos[2] - side[2] * 0.11], [pos[0] + side[0] * 0.11, pos[2] + side[2] * 0.11], [pos[0] + side[0] * 0.2 + dir[0] * sl, pos[2] + side[2] * 0.2 + dir[2] * sl], [pos[0] - side[0] * 0.2 + dir[0] * sl, pos[2] - side[2] * 0.2 + dir[2] * sl]], shadowOp: 0.7 }] : [];
  const body = houseIn(K, tq, { mode: o.mode || "evening", lampsOn: o.lampsOn || [], dim: true, blind: 0.97, fridge: fo, level: 0.55, line: 0.6, woman, gap: o.gap ?? 0.02, gapCheat: o.gapCheat ?? 0.08, grade: 0.25, room: "kitchen", cam: 0, wallet: true, feedView: true, floorLights, gapLight: o.gapLight ?? { at: [-2.95, 1.45, 7.9], R: 1.1, k: 1.3, col: "#fbf6e6" } });
  const id = uid("fd"), seedN = Math.round(tq * 10) % 97;
  let s = `<defs><filter id="${id}" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.6" result="b"/><feColorMatrix in="b" type="matrix" values="0.27 0.52 0.1 0 0.02  0.3 0.6 0.12 0 0.05  0.24 0.46 0.1 0 0.02  0 0 0 1 0" result="g0"/><feComponentTransfer in="g0" result="g"><feFuncR type="gamma" amplitude="1.05" exponent="${n(o.gamma ?? 2.6)}" offset="0.03"/><feFuncG type="gamma" amplitude="1.08" exponent="${n(o.gamma ?? 2.6)}" offset="0.05"/><feFuncB type="gamma" amplitude="1.0" exponent="${n(o.gamma ?? 2.6)}" offset="0.03"/></feComponentTransfer><feColorMatrix in="g" type="saturate" values="${n(o.sat ?? 0.42)}" result="g2"/><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${seedN}" result="nz"/><feColorMatrix in="nz" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.9 0 0 0 -0.25" result="na"/><feBlend in="g2" in2="na" mode="overlay"/></filter>`;
  s += `<pattern id="${id}s" patternUnits="userSpaceOnUse" width="8" height="6"><rect width="8" height="2" fill="#000"/></pattern><radialGradient id="${id}v" cx="540" cy="960" r="1150" gradientUnits="userSpaceOnUse"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.65"/></radialGradient></defs>`;
  s += `<g filter="url(#${id})">${body}</g><rect width="1080" height="1920" fill="url(#${id}s)" opacity="0.12"/><rect width="1080" height="1920" fill="url(#${id}v)"/><rect width="1080" height="1920" fill="#b4d4a8" opacity="0.08" style="mix-blend-mode:screen"/>`;
  // the camera's own marks: a blinking plain red dot top-left, thin corner brackets (no text, no timestamp)
  if (Math.floor(tq * 2) % 2 === 0) s += `<circle cx="80" cy="96" r="18" fill="#ff3a2a"/>`;
  for (const [x, y, dx, dy] of [[40, 40, 1, 1], [1040, 40, -1, 1], [40, 1880, 1, -1], [1040, 1880, -1, -1]]) s += `<path d="M${x},${y + dy * 90}L${x},${y}L${x + dx * 90},${y}" fill="none" stroke="#e6f2e0" stroke-width="5" opacity="0.7"/>`;
  return leave(s);
}
// the phone in his hand over the office (S1, S10) and the push into the screen (S2). o: push 0..1 (1 = the screen fills
// the frame), feed (kitchenFeed options), bg (true: the blurred office), hand (true)
export function phoneShot(t = 0, o = {}) {
  enter();
  const push = clamp(o.push || 0), e = ease(push), sc = lerp(o.sc0 || 1.663, 3.4, e * e), cx = 540, cy = lerp(o.sy0 || 939, 960, e) + 520 * sc * 0.82;   // frame 0 (Fable v1): the screen 900 px wide at x 90-990, y 380-1500; keypad out
  const scr = kitchenFeed(t, o.feed || {}), fs = SCREEN.w / 1080, fy = (SCREEN.h - 1920 * fs) / 2 + (o.feedDY ?? -40);
  let s = "";
  // background: his office, out of focus (the lit screen is the brightest area)
  if (o.bg !== false) { const id = uid("bb"); s += `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="${n(10 + 8 * e)}"/></filter></defs><g filter="url(#${id})">${office3(mkCam([0.25, 1.25, 4.15], [1.3, 0.55, 5.6], 900), t, { lite: true })}</g><rect width="1080" height="1920" fill="#2a3a3a" opacity="0.62" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" fill="#1a1418" opacity="0.18"/>`; }   // the office behind kept well under the lit screen (frame 0: the screen is the brightest thing)
  else s += `<rect width="1080" height="1920" fill="#1a1c1e"/>`;
  const ph = flipPhone({ t, screen: `<g transform="translate(0 ${n(fy)}) scale(${n(fs * 1000) / 1000})">${scr}</g>` });
  // the screen's light on the hand and around the phone
  const scrC = [cx, cy - 520 * sc * 0.82];
  s += halo(scrC[0], scrC[1], 720 * sc * 0.82, "#cfe8d0", 0.55, 37100);
  // his left hand holds the phone from below: palm + wrist + white shirt cuff + sleeve that run off the bottom edge
  const H = (x, y) => [cx + x * sc * 0.82, cy + y * sc * 0.82];
  let hb = "", hf = "";
  if (o.hand !== false) {
    const sk = mix(SKIN, "#cfe8d0", 0.15), skS = mix(SKINS, "#5a7a6a", 0.2), k = sc * 0.82, nail = "#f6d2c4";
    // the heel of the hand + the wrist behind the lower half (left), the white shirt cuff below, off the frame
    hb += tube([H(-200, 1500), H(-330, 1000), H(-420, 700)], [560 * k, 470 * k, 420 * k], "#eef0ea", { seed: 37110, w: 4 }) + dashRow([H(-470, 1040), H(-160, 1080)], { seed: 37112, gap: 14, len: 8, col: "#b9c4bc", op: 0.8 });
    hb += shape([H(-470, 980), H(-520, 640), H(-460, 330), H(-330, 240), H(-200, 420), H(-160, 760), H(-260, 1000)], sk, { seed: 37113, w: 4 }) + shape([H(-470, 980), H(-520, 640), H(-470, 420), H(-380, 700), H(-300, 990)], skS, { line: false });
    // four fingertips curled round the right edge, pale nails
    for (let j = 0; j < 4; j++) { const y = 150 + j * 125; hf += tube([H(500, y + 60), H(440, y + 10), H(350, y - 10)], [118 * k, 108 * k, 96 * k], sk, { seed: 37120 + j, w: 3.4 }) + shape(ell(...H(370, y - 8), 26 * k, 34 * k, 8), nail, { seed: 37125 + j, w: 2 }) + fine([H(450, y - 20), H(455, y + 10), H(448, y + 40)], { seed: 37128 + j, w: 2.4 }); }
    // the thumb resting on the keys from the left: thick, two joints, a pale nail
    const th = [H(-470, 760), H(-380, 560), H(-250, 430), H(-120, 380)];
    hf += tube(th, [190 * k, 160 * k, 130 * k, 118 * k], sk, { seed: 37130, w: 4 }) + shape(ell(...H(-130, 372), 46 * k, 36 * k, 10), nail, { seed: 37131, w: 2.4 }) + fine([H(-300, 470), H(-275, 505), H(-300, 545)], { seed: 37132, w: 3 }) + fine([H(-410, 600), H(-380, 640)], { seed: 37133, w: 2.6 });
  }
  s += hb + g(ph, { x: cx, y: cy, sx: sc * 0.82 }) + hf;
  // a buzz: the phone shivers + a hard ring flash (S9/S10 hand-off), o.buzz 0..1
  return leave(o.buzz ? g(s, { x: 3 * Math.sin(t * 80) * o.buzz }) : s);
}
// FRIDGE DOOR close-up (S6, S7): the door shelf in the cold light, THE JUICE BOTTLE big, his hand drawing the pen line.
// o: level, line (pen line), line2 (the later line), draw 0..1 (pen progress; 0 = no hand), push 0..1, evening (warm kitchen)
export function fridgeDoor(t = 0, o = {}) {
  enter();
  const push = o.push || 0, sc = lerp(1.0, 1.25, ease(push)), level = o.level ?? 0.7, line = o.line ?? 0.72, draw = o.draw ?? 0;
  let s = `<rect width="1080" height="1920" fill="#2a2830"/>`;
  // the kitchen beyond the door edge (left), blurred warm dark + the door gasket
  const bid = uid("fb"); s += `<defs><filter id="${bid}" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="14"/></filter></defs><g filter="url(#${bid})"><rect x="0" y="0" width="260" height="1920" fill="#5a4646"/><rect x="40" y="300" width="160" height="500" fill="#c9a26a" opacity="0.5"/><rect x="0" y="1300" width="260" height="620" fill="#6a4a3a"/></g>`;
  let d = `<rect x="200" y="-200" width="1100" height="2400" fill="#e2ece8"/>` + halo(700, 300, 900, "#ffffff", 0.9, 37200);
  // ribbed liner + the two door shelves (clear plastic fronts) with things on them
  for (let x = 260; x < 1100; x += 90) d += ink(pp(x, -100, x + 4, 2100), { w: 2, col: "#c4d4d0", op: 0.8 });
  d += tube(pp(200, -200, 205, 2200), [60, 60], "#9aa4a2", { seed: 37201, w: 3 });
  // Sol r2-8: the same door-rack layout as the 3D fridge (S04/S05/S07): the brown bottle on the upper rack right above the juice
  d += g(eggs({}), { x: 400, y: 330, sx: 1.6 }) + g(bottleCard({ col: "#7a3a2a", band: "#d0a04a", h: 330, w: 90 }), { x: 640, y: 380, sx: 1.4 }) + g(jar({ col: "#e6c84a" }), { x: 900, y: 380, sx: 1.4 });
  d += poly(pp(230, 360, 1100, 360, 1100, 470, 230, 470), "#cfe8ee", { seed: 37202, w: 3 }).replace('fill="#cfe8ee"', 'fill="#cfe8ee" opacity="0.75"') + ink(pp(230, 372, 1100, 372), { w: 5, col: "#ffffff", op: 0.8 });
  d += g(bottleCard({ col: "#f6f6f2", band: "#3a5ad0", h: 360, w: 120 }), { x: 330, y: 1500, sx: 2.2 }) ;
  d += g(juiceBottle({ level, line, line2: o.line2, drawn: o.reach != null ? clamp(draw) : draw > 0 ? draw : 1, seed: 37210, glow: 1 }), { x: 610, y: 1520, sx: 2.25 });   // Sol r1-11: with o.reach the ink appears only behind the moving nib
  d += poly(pp(230, 1360, 1100, 1360, 1100, 1560, 230, 1560), "#cfe8ee", { seed: 37203, w: 3 }).replace('fill="#cfe8ee"', 'fill="#cfe8ee" opacity="0.62"') + ink(pp(230, 1372, 1100, 1372), { w: 6, col: "#ffffff", op: 0.85 }) + ink(pp(230, 1548, 1100, 1548), { w: 4, col: "#9ab4b8" });
  d += poly(pp(230, 1560, 1100, 1560, 1100, 2100, 230, 2100), "#d6e2de", { seed: 37204, w: 3 });
  s += g(d, { x: 540, y: 1000, sx: sc, px: 540, py: 1000 });
  // his hand with the black marker: the nib at the end of the line; cardigan sleeve off the right edge
  // o.reach 0..1 (Sol r1-12): the hand comes in from the lower right to the line's start before drawing (no pop into contact)
  const rch = ease(clamp(o.reach ?? 1));
  if ((draw > 0 || (o.reach != null && o.reach > 0)) && draw < 1.05) {
    const bw_ = 130 * 2.25, py = 1520 - 420 * 0.78 * line * 2.25, x0 = 610 - bw_ / 2 - 9, nib = [lerp(x0, 610 + bw_ / 2 + 9, clamp(draw)) + (1 - rch) * 700, py + (1 - rch) * 420];
    const P = (x, y) => [540 + (nib[0] + x - 540) * sc, 1000 + (nib[1] + y - 1000) * sc];
    let h = tube([P(280, 260), P(520, 420), P(900, 560)], [300 * sc, 320 * sc, 340 * sc], CL.cast.cardiM, { seed: 37220, w: 4 }) + dashRow([P(300, 160), P(260, 340)], { seed: 37221, gap: 12, len: 10, col: mix(CL.cast.cardiM, "#000000", 0.3), op: 0.6 });
    // the fist from the back: palm block, a row of four curled fingers wrapped round the marker (knuckle creases, pale
    // nails at the tips), the thumb laid along the barrel; marker drawn first so the fingers sit over it
    h += ink([P(0, 0), P(150, -40), P(330, -88)], { w: 36 * sc, col: "#151217", taper: 0.02 }) + ink([P(0, 0), P(40, -10)], { w: 16 * sc, col: "#2a2a30" }) + ink([P(250, -70), P(320, -88)], { w: 30 * sc, col: "#e6e2d6", taper: 0.05 });
    h += shape([P(150, -120), P(300, -150), P(420, -40), P(430, 150), P(330, 230), P(200, 200), P(140, 60)], SKIN, { seed: 37222, w: 4.5 }) + shape([P(330, -110), P(420, -30), P(420, 140), P(340, 200)], SKINS, { line: false });
    for (let k = 0; k < 4; k++) { const a = P(165 + k * 18, -20 + k * 62), b = P(95 + k * 22, 10 + k * 60), c = P(85 + k * 26, 50 + k * 58), wd = (64 - k * 6) * sc;
      h += tube([P(240 + k * 14, -30 + k * 62), a, b, c], [wd * 1.05, wd, wd * 0.95, wd * 0.85], k % 2 ? SKINS : SKIN, { seed: 37230 + k, w: 3.4 });
      h += shape(ell(c[0] + 6 * sc, c[1] - 4 * sc, 15 * sc, 11 * sc, 8), "#f4d6c8", { seed: 37240 + k, w: 1.6 }) + ink([P(160 + k * 18, -30 + k * 62), P(150 + k * 18, 0 + k * 62)], { w: 3, col: "#8a5a48", op: 0.8 }); }
    h += tube([P(360, 10), P(260, -60), P(170, -80), P(115, -62)], [86 * sc, 74 * sc, 62 * sc, 52 * sc], SKIN, { seed: 37235, w: 3.6 }) + shape(ell(...P(122, -66), 20 * sc, 14 * sc, 8), "#f4d6c8", { seed: 37236, w: 1.8 }) + ink([P(250, -78), P(240, -44)], { w: 3, col: "#8a5a48", op: 0.8 });
    for (const [x, y] of [[300, -110], [350, -60], [380, 0]]) h += ink([P(x, y), P(x + 30, y + 60)], { w: 3, col: "#a87060", op: 0.5 });   // tendons
    s += h;
  }
  s += `<rect width="1080" height="1920" fill="${o.evening ? "#ffcf86" : "#e9fff2"}" opacity="0.06" style="mix-blend-mode:screen"/>`;
  return leave(s);
}
// HIS FACE close (S11a: lit from below by the phone screen, the feed in his glasses; S18b: in the tatami doorway, torch-lit,
// shocked). o: light "screen" | "torch", push 0..1, shock 0..1, look
export function manFace(t = 0, o = {}) {
  enter();
  const push = o.push || 0, sc = lerp(4.0, 4.6, ease(push)), scr = o.light !== "torch", sh_ = o.shock || 0; let s = "";
  s += scr ? `<rect width="1080" height="1920" fill="#7a8a84"/>` + `<g filter="url(#${uid("x")})"></g>` : `<rect width="1080" height="1920" fill="#1a1220"/>`;
  if (scr) { for (let k = 0; k < 4; k++) s += `<rect x="${-100 + k * 330}" y="120" width="220" height="60" fill="#f4fff4" opacity="0.6"/>`; s += `<rect x="0" y="1300" width="1080" height="620" fill="#5a6460"/>`; }
  // Sol r2-17: in the torch version he stands in the lit hall doorway (as in the S16 reverse): a warm doorway upright + its jamb
  // behind him, the hall spill on the floor line; the torch comes from the left (the closet side)
  else { const did = uid("dw"); s += `<defs><linearGradient id="${did}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b27a"/><stop offset="1" stop-color="#a87a52"/></linearGradient></defs><rect x="610" y="0" width="470" height="1920" fill="url(#${did})" opacity="0.85"/>` + poly(pp(590, 0, 640, 0, 640, 1920, 590, 1920), "#5a3a2a", { seed: 37303, w: 3 }) + `<rect x="640" y="1500" width="440" height="420" fill="#c08a52" opacity="0.6"/>` + halo(240, 760, 520, "#eef2ff", 0.35, 37300); }
  // Sol r2 (R1-29): the same work shirt as his card in the doorway: a pointed collar, a grey undershirt V, the button placket
  const body = shape(pp(-560, 2000, -520, 1500, -300, 1320, 300, 1320, 520, 1500, 560, 2000), o.home ? CL.cast.cardiM : CC.shirt, { seed: 37301, w: 4 }) + (!o.home ? shape(pp(-110, 1330, 0, 1440, 110, 1330), "#8a8a94", { seed: 37304, w: 2.4 }) + shape(pp(-180, 1316, -10, 1452, -90, 1480, -200, 1400), CC.shirt, { seed: 37302, w: 3 }) + shape(pp(180, 1316, 10, 1452, 90, 1480, 200, 1400), CC.shirt, { seed: 37305, w: 3 }) + ink(pp(-4, 1452, -6, 2000), { w: 3, col: mix(CC.shirt, "#000000", 0.3) }) + [1560, 1700, 1840].map((y, i) => shape(ell(18, y, 11, 11, 8), "#e6e2d6", { seed: 37306 + i, w: 2 })).join("") : "");
  s += g(body, { x: 540, y: 0, sx: 1 + push * 0.1 });
  const e = { look: o.look || (scr ? [0, 0.55] : [0, 0]), brow: scr ? -0.6 : -1, mouth: sh_ > 0.5 ? "open" : scr ? "tight" : "line", lit: scr ? { col: "#cfffe0", k: 0.9 } : { col: "#dfe6ff", k: 0.6 }, glare: scr ? 1 : 0.4, glareCol: scr ? "#d6ffe6" : "#ffffff", shock: sh_ > 0.5 ? 1.15 : 0, lid: scr ? 0.62 : 0.3 };
  s += g(manHead(e), { x: 540, y: 880, sx: sc });
  if (scr) s += halo(540, 1700, 900, "#cfffe0", 0.7, 37310); else s += `<rect width="1080" height="1920" fill="#2a1c3a" opacity="0.25" style="mix-blend-mode:multiply"/>`;
  // Sol r1-18 (o.call 0..1): the open red flip phone low in frame, his thumb presses a plain green handset icon (0.15-0.4),
  // then the phone lifts to his ear (0.45-1). The screen: no text, one icon.
  if (o.call != null) {
    const rp = (v, a, b) => clamp((v - a) / (b - a)), cl = clamp(o.call), lift = ease(rp(cl, 0.45, 1)), pr = Math.sin(PI * rp(cl, 0.15, 0.4)), x = lerp(720, 860, lift), y = lerp(1680, 1080, lift), r = lerp(-12, 8, lift), k = lerp(0.36, 0.4, lift);
    // Sol r2-5: a hand-sized phone; at the press the screen changes (the handset icon shrinks to the top, three pulsing rings =
    // calling, plain shapes); lifting, the phone turns edge-on (hinge + earpiece toward his ear)
    const called = cl > 0.3, ring = (i) => 0.5 + 0.5 * Math.sin(t * 7 - i * 1.3);
    const icon = called ? `<rect width="660" height="820" fill="#dfeee6"/><circle cx="330" cy="230" r="70" fill="#3aa05a"/><path d="M300,215q10,-20 20,-5l-7,11q8,15 23,23l11,-7q15,10 -5,20q-30,5 -42,-42z" fill="#ffffff"/>` + [0, 1, 2].map((i) => `<circle cx="${210 + i * 120}" cy="520" r="${n(26 + 10 * ring(i))}" fill="#3aa05a" opacity="${n(0.4 + 0.6 * ring(i))}"/>`).join("") : `<rect width="660" height="820" fill="#dfeee6"/><circle cx="330" cy="460" r="${n(120 + 18 * pr)}" fill="#3aa05a"/><path d="M270,430q20,-40 40,-10l-14,22q16,30 46,46l22,-14q30,20 -10,40q-60,10 -84,-84z" fill="#ffffff"/>`;
    const ph = flipPhone({ t, screen: icon, lit: 1 }), sk = mix(SKIN, scr ? "#cfe8d0" : "#dfe6ff", 0.15);
    let hd = shape(pp(-300, 300, -360, 40, -300, -120, -150, -60, -60, 200, -120, 420), sk, { seed: 37320, w: 3.4 }) + tube(pp(-300, 700, -330, 360), [260, 230], scr ? CC.shirt : CL.cast.cardiM, { seed: 37321, w: 3.4 });
    const th = lift < 0.05 ? [[-250, 120], [-160, -100], [-60, lerp(-260, -420, pr)]] : [[-250, 120], [-200, -40], [-150, -120]];
    hd += tube(th, [70, 60, 52], sk, { seed: 37322, w: 3 }) + shape(ell(th[2][0], th[2][1], 26, 20, 8), "#f6d2c4", { seed: 37323, w: 2 });
    for (let j = 0; j < 3; j++) hd += tube(pp(330, -60 + j * 110, 400, -20 + j * 110, 380, 40 + j * 110), [70, 64, 58], sk, { seed: 37325 + j, w: 3 });
    s += g(ph + hd, { x, y, r, sx: k * lerp(1, 0.42, lift), sy: k });
  }
  return leave(s);
}
// S17 THE MOMENT: extreme close on the top closet door. The paper (waves at the bottom), the door's lacquer stile, the
// pillar on the left, the dark plum gap between them widening (o.open 0..1), and in the dark two eyes (o.eyes 0..1).
// She lies on her side, so the eyes sit one above the other, a little slanted. Human, frightened, tired. Never a monster.
export function gapEyes(t = 0, o = {}) {
  enter();
  const op = ease(clamp(o.open ?? 0.3)), gw = lerp(22, 640, op), push = o.push || 0, sc = lerp(1, 1.18, ease(push)), ey = clamp(o.eyes ?? 0), x0 = 170; let s = `<rect width="1080" height="1920" fill="${CL.gap}"/>`;
  let d = "";
  // inside the gap: the dark, the faint shape of her head on the mattress, the eyes catching the torch
  d += `<rect x="${x0}" y="-100" width="${n(gw + 40)}" height="2100" fill="${CL.gap}"/>`;
  const fx = x0 + Math.min(gw * 0.5, 230), fy = 960, fl = clamp(o.flinch ?? (ey - 0.7) / 0.3), es = o.eyeScale ?? 1.6;   // fl: the squint + flinch after the eyes land
  if (ey > 0 || op > 0.15) {
    // Sol r1-8: one opaque human face cel, the same head as S18 (womanHead on its side, r -78), revealed by the opening panel
    // and the rising torch light (a dark veil lifts with o.eyes); no strokes over the eye whites, no oversized eyes
    const hs = 4.6 * (es / 1.6), hx = fx + 40 - 10 * fl, hy = fy;
    d += g(womanHead({ turn: 1, look: [0, 0.1], fear: 0.9 }), { x: hx, y: hy, r: -78, sx: hs });
    d += `<rect x="${x0}" y="-100" width="${n(gw + 40)}" height="2100" fill="#0c0608" opacity="${n(clamp(1 - 0.92 * Math.pow(ey, 1.6)))}"/>`;   // Sol r2 (R1-8): a slow rise out of the dark
  }
  d += `<rect x="${x0}" y="-100" width="${n(gw * 0.35)}" height="2100" fill="#000000" opacity="0.35"/>`;
  // the closet pillar (left, wood grain) and the sliding door (right of the gap): lacquer stile + paper with waves
  d += poly(pp(-40, -100, x0, -100, x0, 2100, -40, 2100), "#8a5a34", { seed: 37430, w: 5 }) + grain(-30, 0, x0 + 20, 1920, { seed: 37431, ang: PI / 2, dens: 2 }) + ink(pp(x0 - 10, -100, x0 - 12, 2100), { w: 8, col: "#4a2a18", op: 0.8 });
  const dx0 = x0 + gw, paper = "#ece3c8";
  d += poly(pp(dx0, -100, 1200, -100, 1200, 2100, dx0, 2100), paper, { seed: 37440, w: 4 });
  // Sol r1-42: plain paper as in S16 (the blue wave print was only on this close-up)
  d += ticks(dx0 + 40, 0, 1000, 1300, 60, { seed: 37441, len: 30, ang: 0.3, angVar: 1.4, col: "#c9bc9a", op: 0.6, tw: 2 });   // paper fibres
  d += poly(pp(dx0, -100, dx0 + 46, -100, dx0 + 46, 2100, dx0, 2100), "#2a1a1a", { seed: 37442, w: 4 }) + ink(pp(dx0 + 40, -100, dx0 + 42, 2100), { w: 4, col: "#6a4a3a", op: 0.8 });
  // three white-gloved fingertips curled round the door edge (the officer sliding it), o.glove false = none
  // Sol r1-21: o.glove 0..1 = his gloved hand arriving from the lower right on its sleeve (light-blue shirt cuff), then curling
  // over the door edge; from then on it travels with the panel. true = already there (old behaviour)
  if (o.glove !== false) { const ga = o.glove === true || o.glove == null ? 1 : ease(clamp(o.glove)), cu = clamp((ga - 0.7) / 0.3), ox = (1 - ga) * 520, oy = (1 - ga) * 520;
    d += tube(pp(dx0 + 900 + ox, 1700 + oy, dx0 + 480 + ox, 1420 + oy, dx0 + 230 + ox, 1250 + oy), [190, 160, 130], "#8fb0d8", { seed: 37449, w: 3.4 }) + dashRow(pp(dx0 + 250 + ox, 1180 + oy, dx0 + 210 + ox, 1330 + oy), { seed: 37448, gap: 9, len: 7, col: "#5a6a8a", op: 0.8 });
    d += shape(pp(dx0 + 120 + ox, 1160 + oy, dx0 + 250 + ox, 1140 + oy, dx0 + 270 + ox, 1330 + oy, dx0 + 140 + ox, 1350 + oy), "#eeeee8", { seed: 37447, w: 3 });
    for (let i = 0; i < 3; i++) { const y = 1180 + i * 62 + oy, tip = lerp(dx0 + 90, dx0 + 6, cu); d += tube(pp(dx0 + 170 + ox, y + 10, lerp(dx0 + 110, dx0 + 60, cu) + ox, y, tip + ox, y + 8 * cu), [50, 46, 40], "#eeeee8", { seed: 37450 + i, w: 3 }) + ink(pp(dx0 + 90 + ox, y - 16, dx0 + 92 + ox, y + 18), { w: 2, col: "#b9b9b2", op: 0.8 }); } }
  // the oval pull near the stile
  d += shape(ell(dx0 + 190, 960, 46, 80, 16), "#2a1c18", { seed: 37443, w: 4 }) + shape(ell(dx0 + 190, 960, 30, 60, 14), "#8a6a3a", { line: false });
  // the torch light falling across from below-left + dust in it
  // Sol r2 (R1-37): one feathered torch cone from the lower left (a radial falloff, no straight exposure edge); its lit edge
  // sweeps up over the opening, her hair and skin as o.eyes rises
  { const tid = uid("tc"), cx = lerp(-500, 150, ey), cy = lerp(2500, 1550, ey), R = lerp(1500, 1700, ey); d += `<defs><radialGradient id="${tid}" cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f2f4ff" stop-opacity="${n(0.3 + 0.04 * Math.sin(t * 3))}"/><stop offset="0.55" stop-color="#f2f4ff" stop-opacity="0.12"/><stop offset="1" stop-color="#f2f4ff" stop-opacity="0"/></radialGradient></defs><rect x="-200" y="-100" width="1500" height="2200" fill="url(#${tid})" style="mix-blend-mode:screen"/>`; }
  for (let i = 0; i < 26; i++) { const x = (h2(i, 1, 374) * 1080 + t * 20 * (0.5 + h2(i, 2, 374))) % 1080, y = (h2(i, 3, 374) * 1920 - t * 14 + 1920) % 1920; d += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + 3 * h2(i, 4, 374))}" fill="#f2f0ff" opacity="${n(0.3 + 0.4 * h2(i, 5, 374))}"/>`; }
  s += g(d, { x: 540, y: 960, sx: sc, px: 540, py: 960 });
  return leave(s);
}

// ================================================================ CAMERA PRESETS (one per shot of SHOTS.md)
// 3D sets: { set, from: { C, T, f3 }, to: { C, T, f3 }, o } (shotCam(id, u) lerps from -> to with u 0..1). Close-ups:
// { set: "phone" | "feed" | "fridgeDoor" | "manFace" | "gapEyes", o (push from..to in o.push) }. READ notes where the
// brief left room.
const C_ = (C, T, f3) => ({ C, T, f3 });
export const CAMS = {
  S01: { set: "phone", o: { push: [0, 0.32], feed: { turn: [0, 1], zoom: 1 } } },                     // frame 0: the phone in his hand, the feed
  S02: { set: "phone", o: { push: [0.32, 1], feed: { walk: [0, 0.85], zoom: [1, 0] } }, then: "feed" },    // push INTO the screen; then the feed full frame
  S03: { set: "street", from: C_([1.4, 8.8, -6.4], [0.9, 4.2, 0.2], 760), to: C_([-1.2, 1.35, -5.6], [0.7, 1.15, -0.6], 820), o: { mode: "day", cat: true, man: { pos: [1.85, 0.15, -0.55], side: true, keys: true } } },
  S04: { set: "house", from: C_([-1.25, 1.5, 2.3], [-2.5, 1.12, 4.5], 950),   // Sol r1-1: starts inside the kitchen (the old path crossed the hall wall)
    to: C_([-1.4, 1.6, 2.5], [-2.6, 1.12, 4.75], 1100), o: { mode: "evening", fridge: 0.85, gaps: true, man: { pos: [-1.95, 0, 3.72], back: true, home: true, arms: ["down", "reach"] } } },
  S05: { set: "house", from: C_([-0.4, 1.0, 1.0], [-1.4, 0.72, 2.6], 820), to: C_([-1.9, 1.0, 0.8], [-2.5, 0.85, 2.0], 820), o: { mode: "evening" } },
  S06: { set: "fridgeDoor", o: { push: [0, 1], draw: [0, 1], level: 0.72, line: 0.72 } },
  S07: { set: "house", from: C_([-0.25, 1.25, 1.35], [-1.6, 0.85, 2.7], 760), to: C_([-0.3, 1.25, 3.9], [-1.7, 0.85, 2.3], 760), o: { mode: "evening", cup2: true } },   // READ: the bottle drop itself = fridgeDoor({ line2 })
  S08: { set: "house", from: C_([0.1, 1.15, 0.3], [-0.6, 0.3, 4.25], 780), to: C_([0.15, 1.15, 0.45], [-0.545, 0.3, 4.39], 800), o: { mode: "evening", cam: 2, lampsOn: ["kitchen"], gapCheat: 0.08, gapLight: { k: 1.3, R: 1.2, col: "#f2c27a", at: [-2.4, 1.5, 7.9] }, man: { pos: [0.22, 0, 2.3], back: true, home: true, arms: ["down", "reach"] } } },   // pitched down 12 deg from the hall end of the kitchen: the doorway (and the gap through it) left of centre, him in the right third, the lamp out of frame   // READ: "behind him" = beyond him in the frame, through the doorway
  S09: { set: "office", from: C_([0.05, 1.05, -0.6], [0.5, 0.55, 6.0], 760), to: C_([0.12, 0.98, 3.95], [0.95, 0.74, 4.56], 1450), o: { buzz: 1 } },   // the glide ends on his closed phone, the only red in the room (>= 120 px wide)   // Sol r1-6: stays in the aisle, long lens onto his desk
  S10: { set: "phone", o: { push: [0.1, 0.55], feed: { walk: [0.15, 0.6] } } },
  S11: { set: "manFace", o: { light: "screen", push: [0, 1] }, b: { set: "street", from: C_([-2.6, 1.2, -7.15], [-0.6, 1.0, -3.4], 640), to: C_([-1.9, 1.18, -6.95], [0.7, 0.98, -3.2], 700), o: { mode: "day", car: { pos: [1.0, 0, -3.6], yaw: 0, lights: true } } } },
  S12: { set: "street", from: C_([-3.3, 0.9, -1.55], [0.0, 1.3, 0.0], 700), to: C_([-0.2, 0.9, -1.45], [1.0, 1.25, 0.0], 700), o: { mode: "day", officers: [{ pos: [1.0, 0.15, -0.45], back: true, arms: ["down", "reach"] }, { pos: [-2.0, 0.01, -0.7], back: true, arms: ["reach", "down"], seed: 3 }], car: { pos: [1.2, 0, -5.0], yaw: 0, lights: true } } },
  S13: { set: "house", from: C_([1.0, 0.3, 0.12], [1.0, 0.55, 5.0], 760), to: C_([1.0, 0.32, 1.05], [1.0, 0.6, 5.0], 760), o: { mode: "dark", hallDoor: 0.12, frontOpen: 1, deep: true, torches: [{ pos: [0.7, 1.1, 0.2], at: [1.0, 0.6, 4.6] }] } },
  S14: { set: "house", from: C_([-0.2, 0.4, 5.3], [-0.8, 0.2, 7.6], 1000), to: C_([-0.3, 0.39, 5.8], [-0.9, 0.2, 7.8], 1000),   // polish: lens >= 0.38 m up + long lens: the floor inside the near plane no longer leaves a black band
  o: { mode: "dark", gap: 0.02, torches: [{ pos: [0.9, 1.3, 5.2], at: [-0.9, 0.0, 7.6] }], hair: { room: "tatami", pos: [-1.6, 0, 7.2] } } },
  S15: { set: "house", from: C_([-0.3, 0.45, 6.6], [-0.82, 1.5, 7.75], 700), to: C_([-0.36, 0.47, 6.68], [-0.84, 1.6, 7.8], 740), o: { mode: "dark", gap: 0.02, officers: [{ pos: [-1.3, 0, 7.85], torch: 1, arms: ["down", "lampUp"], look: [0.2, -0.9], lit: "#dfe6ff" }], torches: [{ pos: [-1.0, 1.6, 7.7], at: [-2.2, 1.6, 8.6] }] } },
  S16: { set: "house", from: C_([-2.45, 0.85, 6.7], [-2.3, 1.0, 8.6], 760), to: C_([-2.4, 1.45, 7.1], [-2.3, 1.38, 8.6], 760), o: { mode: "dark", gap: 0.02, gapCheat: 0.08, officers: [{ pos: [-1.15, 0, 7.75], back: true, torch: 1, arms: ["down", "lampUp"] }], torches: [{ pos: [-1.2, 1.5, 7.7], at: [-2.86, 1.12, 8.58], r: 0.34, col: "#fff1c8", op: 0.2 }] } },   // Sol r2 (R1-41): the soft spot on the jamb + the door edge below the slit, off the pull   // the disc centre 0.25 m right of the gap: the black line cuts it
  S17: { set: "gapEyes", o: { open: [0.05, 0.6], eyes: [0, 1], push: [0, 1] } },
  S18: { set: "closet", from: C_([-2.15, 1.3, 8.63], [-2.17, 1.02, 9.4], 420), to: C_([-2.16, 1.29, 8.66], [-2.17, 1.02, 9.4], 435), o: { open: 1, woman: { look: [0, 0.1], fear: 0.9 } }, b: { set: "manFace", o: { light: "torch", shock: 1 } } },
  S19: { set: "closet", from: C_([-1.8, 1.07, 8.6], [-1.82, 0.97, 9.3], 1300), to: C_([-1.26, 1.06, 8.62], [-1.25, 0.99, 9.3], 1450), o: { open: 1, pool: false, lightAt: [-1.5, 1.45, 8.55], lightR: 1.2, lightK: 1.6 } },   // Sol r1 (22, 36, 44): inside the tier, one track along the back: the thin mattress, the bottles, folded clothes, towel + bag (lands on the towel)
  S20: { set: "closet", from: C_([-2.2, 1.14, 8.24], [-2.34, 0.97, 8.94], 1000), to: C_([-2.22, 1.13, 8.28], [-2.34, 0.97, 8.94], 1200), o: { open: 1, poolAt: [-2.36, 0.98, 8.92] } },   // her hands at her chin and over the mattress edge; a long lens (no near-card distortion)
  S21: { set: "closet", from: C_([-1.62, 1.08, 8.25], [-1.79, 0.94, 8.94], 2000), to: C_([-1.63, 1.07, 8.28], [-1.79, 0.94, 8.94], 2300), o: { open: 1, poolAt: [-1.8, 0.95, 8.92], poolK: 0.75 } },   // her bare feet tucked by her hips at the shelf edge
  S21b: { set: "street", from: C_([0.7, 1.2, -1.9], [1.25, 1.02, 0.0], 760), to: C_([0.74, 1.19, -1.72], [1.3, 1.02, 0.0], 830), o: { mode: "day", porch: 0, laundry: false, frontOpen: 0.26 } },   // Sol r1-58: the bridge: the front door in daylight, slid open a hand's width (unlatched), nobody
  S22: { set: "street", from: C_([0.9, 1.45, -6.6], [0.9, 1.2, 0.0], 760), to: C_([0.86, 1.3, -2.0], [0.92, 1.1, 0.0], 1050), o: { mode: "dusk", porch: 1, laundry: false, gateOpen: 1, man: { pos: [0.55, 0.15, -0.55], back: true, arms: ["down", "reach"], bag: true, keys: true, keysHand: 1 } } },   // Sol r1-28: a push onto the lit threshold; the key hand clear of the bag
  S23: { set: "house", from: C_([-0.45, 1.1, 5.3], [-2.2, 1.28, 8.6], 640), to: C_([-2.38, 1.3, 7.48], [-2.4, 1.3, 8.6], 760), o: { mode: "evening", lampsOn: ["hall"], gap: 0.02, gapCheat: 0.08, gapSpill: 1, hair: { room: "tatami", pos: [-1.9, 0, 7.6] }, floorLights: [{ room: "tatami", pts: [[0.45, 5.0], [1.55, 5.0], [0.9, 7.2], [-0.6, 7.2]], col: "#f2c27a", op: 0.26 }] } },   // Sol r1-59: no torch-like pool, no sweeping shadow: the dusk window + a soft hall spill only   // the hallway wedge with his shadow; the push ends on the door >= 650 px wide
};
// a preset's camera at u (0..1, eased lerp)
export function shotCam(id, u = 0, which = null) { const P = which ? CAMS[id][which] : CAMS[id]; if (!P.from) return null; const k = u, A = P.from, B = P.to || P.from; return mkCam(lerp3(A.C, B.C, k), lerp3(A.T, B.T, k), lerp(A.f3, B.f3, k)); }
// render any preset at u with option overrides: the builder's one-liner. t = the time used for life (breath, sway, dot).
export function shot(id, u = 0, t = 0, over = {}, which = null) {
  const P = which ? CAMS[id][which] : CAMS[id], o = { ...(P.o || {}), ...over }, at = (v) => (Array.isArray(v) && v.length === 2 && typeof v[0] === "number" ? lerp(v[0], v[1], u) : v);
  const oo = {}; for (const [k, v] of Object.entries(o)) oo[k] = k === "feed" && v ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, at(b)])) : at(v);
  if (P.set === "phone") return phoneShot(t, oo);
  if (P.set === "fridgeDoor") return fridgeDoor(t, oo);
  if (P.set === "manFace") return manFace(t, oo);
  if (P.set === "gapEyes") return gapEyes(t, oo);
  if (P.set === "feed") return kitchenFeed(t, oo);
  const K = shotCam(id, u, which);
  if (P.set === "street") return street3c(K, t, oo);
  if (P.set === "office") return office3(K, t, oo);
  if (P.set === "closet") return closetTop3(K, t, oo);
  return houseIn(K, t, oo);
}

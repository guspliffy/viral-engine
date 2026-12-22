// The Red Envelope: THE LANTERN LANE and THE FAMILY'S DOOR (shots 1-10). R2 (Opus 5.6), 22 Dec 2026. Framings = legend-re-plan.mjs, colours = legend-re-look.mjs.
// ============================== USAGE ==============================
//   import * as RL from "./legend-re-lane.mjs";
//   per frame: RE.resetIds(); RE.mood("lane" | "door" | "fire") FIRST; const L = RL.lane("SHRINE", t, { doors: 1, fire: 1 });
//   draw order:  RE.defs() -> L.back -> props on their places, people -> L.front -> L.light (screen) -> RE.grade() RE.vignette() RE.grain()
//     back  the whole set (sky, houses, stones, room, chair, benches)     front  only the sparks of o.fire (else "")     light  lamp / door / fire glow (screen blend; soft, may lie over people)
//     at(name) -> [x, y] screen px, with .s = px per cm there; L.places lists the names (an unknown one throws):
//        STREET lantern0..6 vp moon | WALKOFF lantern0..8 vp rim | CRACK crack eyes0 eyes1 eyes2 (top to bottom, they move)
//        DOORS LANETWO SHRINE BOWL: door (middle of the opening) sill lintel stones ringL ringR (iron rings, move with the leaves) altar candleL candleR smoke portrait, and the places for C1's props, all = the point they STAND on:
//        bowl (fire bowl) house (paper house; in BOWL it stands IN the bowl) shoes seat (front edge of the chair's seat; Mei sits here; not in BOWL)
//     rimFrom { x, y, col, a }  where the light stands on screen, for the people's rim: STREET the moon (violet), door views the doorway (warm), with fire > .3 the bowl, WALKOFF from below / behind (warm)
//   o: doors 0..1 (default 1; DOORS LANETWO SHRINE: 0 shut with a line of light, .3 ajar, 1 leaves flat against the room's sides; may overshoot only below 1)     crack 0..1 (CRACK; default 1 = open a hand, 0 shut)     fire 0..1 (default 0: glow + sparks from at("bowl"); the bowl and
//      its flames are C1's)     chair false = no chair (default true)     side "right" | "left" (SHRINE: the bench of the fire bowl; the paper house and shoes stand on the other one)
//   Views and moods: STREET CRACK WALKOFF = mood lane; DOORS SHRINE BOWL LANETWO = mood door (BOWL also mood fire). People and head sizes: RP.VIEWS. The chair stands inside the room in DOORS / LANETWO, on the threshold in SHRINE.
//   WALKOFF draws the light of the door behind him on the stones ahead WITH his long shadow (it walks with t).    CRACK's eyes are the family (father, mother, grandmother): blinkAt(t, seed) uneven, the lowest one slides along the gap every 5.2 s, a tear runs on the mother.
//   LANE_SET = the entry for the set bank (sets/bank/red-envelope.mjs). boxes(view) = the grey boxes. blinkAt is free to use for anybody.
// t moves lanterns, reflections, cloth, flames, smoke, clouds, eyes. Pure function of (view, t, o): no random, no clock. 25-155 KB a view. No red, no signs, no writing. Proof: legend-re-lane-proof.mjs.
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
const { M, E, hash, mix, clamp, lerp } = RE;
const r1 = (v) => Math.round(v * 10) / 10, j = (s, a = 1) => (hash(s) * 2 - 1) * a, TAU = Math.PI * 2;

// ---------------------------------------------------------------- the plan, cm. X across, H up from the stones, Z away from the lens
// lane: eaves X +130 / -211, walls behind them, lens at crouching height. door set: the house front is the plane Z = zd, doorway centre X = 0, the room runs back from it.
export const DOOR = { w: 65, h: 215, sill: 14, jamb: 20, lintel: 44, eave: 276 }, ROOM = { w: 200, d: 240, h: 272, table: [100, 86, 46] };
const LEFT_END = -128;       // the house ends here: left of it the lane goes on
const VK = RP.key(460, 395);
const CAM = {
  STREET: { F: 1000, vx: VK[0], vy: VK[1], cx: 0, eye: 110 },
  WALKOFF: { F: 1000, vx: 500, vy: 760, cx: 0, eye: 112 },
  DOORS: { F: 1500, vx: 640, vy: 880, cx: 0, eye: 150, zd: 268 },
  SHRINE: { F: 1500, vx: 540, vy: 1075, cx: 0, eye: 110, zd: 214 },
  LANETWO: { F: 1500, vx: 600, vy: 920, cx: -35.4, eye: 150, zd: 312 },
  BOWL: { F: 1825, vx: 600, vy: 1100, cx: 0, eye: 110, zd: 125 },
  CRACK: { F: 1700, vx: 540, vy: 760, cx: 0, eye: 150, zd: 100 },
};
export const VIEW_NAMES = Object.keys(CAM);
function camera(view) {
  const c = CAM[view]; if (!c) throw new Error(`red envelope lane: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const s = (Z) => c.F / Z, p = (X, Hh, Z) => [c.vx + (X - c.cx) * c.F / Z, c.vy - (Hh - c.eye) * c.F / Z];
  // polygon in plan points, cut at the near plane, thrown away when it is off the frame (120 px of bleed)
  const cut = (P, zn = 60) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = a[2] >= zn, ib = b[2] >= zn; if (ia) out.push(a); if (ia !== ib) { const u = (zn - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), zn]); } }); return out; };
  const seen = (q, m = 130) => { let a = 1e9, b = -1e9, e = 1e9, d = -1e9; for (const [x, y] of q) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); d = Math.max(d, y); } return b > -m && a < 1080 + m && d > -m && e < 1920 + m; };
  const poly = (P) => { const q = cut(P).map((v) => p(...v)); return q.length > 2 && seen(q) ? q : null; };
  return { ...c, view, s, p, poly, seen };
}
// the plain boxes of a view: [name, tone 0..1, points]: the grey pass and the plan in one
export function boxes(view) {
  const c = camera(view), o = [], b = (nm, t, P) => { const q = c.poly(P); if (q) o.push([nm, t, q]); };
  const side = (X, z0, z1, h0, h1) => [[X, h0, z0], [X, h0, z1], [X, h1, z1], [X, h1, z0]], front = (Z, x0, x1, h0, h1) => [[x0, h0, Z], [x1, h0, Z], [x1, h1, Z], [x0, h1, Z]], flat = (h, x0, x1, z0, z1) => [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]];
  if (view === "STREET" || view === "WALKOFF") {
    b("floor", .38, flat(0, -600, 600, 60, 4000));
    for (const h of HOUSES[view].slice().reverse()) { b("front", .16, front(h.z0, h.wall, h.wall + Math.sign(h.wall) * 500, 0, h.eave)); b("wall", .24, side(h.wall, h.z0, h.z1, 0, h.eave)); for (const w of h.win) b("win", .8, side(h.wall, w[0], w[1], w[2], w[3])); b("eave", .1, side(h.x, h.z0, h.z1, h.eave - 14, h.eave)); }
    for (const l of LANTERNS[view]) { const [x, y] = c.p(l[0], l[1], l[2]), r = 17 * c.s(l[2]); o.push(["lantern", .95, [[x - r, y - r * 1.1], [x + r, y - r * 1.1], [x + r, y + r * 1.1], [x - r, y + r * 1.1]]]); }
    return o;
  }
  const z = c.zd, zb = z + ROOM.d;
  if (view === "CRACK") { b("front", .2, front(z, -60, 60, 0, 260)); o.push(["slit", .8, [[395, 300], [685, 300], [685, 2000], [395, 2000]]]); return o; }
  b("stones", .4, flat(0, -900, 900, 60, z));
  b("back", .62, front(zb, -ROOM.w, ROOM.w, 0, ROOM.h)); b("roomfloor", .7, flat(DOOR.sill, -ROOM.w, ROOM.w, z, zb)); b("sideL", .5, side(-ROOM.w, z, zb, 0, ROOM.h)); b("sideR", .5, side(ROOM.w, z, zb, 0, ROOM.h));
  b("table", .35, front(zb - ROOM.table[2], -ROOM.table[0], ROOM.table[0], DOOR.sill, ROOM.table[1]));
  for (const [x0, x1] of [[LEFT_END, -DOOR.w], [DOOR.w, 700]]) b("house", .2, front(z, x0, x1, 0, DOOR.eave)); b("over", .2, front(z, LEFT_END, 700, DOOR.h, DOOR.eave));
  b("lintel", .12, front(z, -DOOR.w - DOOR.jamb, DOOR.w + DOOR.jamb, DOOR.h, DOOR.h + DOOR.lintel)); for (const q of [-1, 1]) b("jamb", .12, front(z, q > 0 ? DOOR.w : -DOOR.w - DOOR.jamb, q > 0 ? DOOR.w + DOOR.jamb : -DOOR.w, 0, DOOR.h));
  b("sill", .3, front(z, -DOOR.w - 30, DOOR.w + 30, 0, DOOR.sill));
  return o;
}
//  x = eave line, wall = house front, z0..z1 along the lane, eave = height, win = [z0, z1, h0, h1] lit lattice windows
const HOUSES = {
  STREET: [
    { x: 130, wall: 172, z0: 200, z1: 900, eave: 298, win: [[470, 620, 89, 184]], seed: 3 }, { x: 134, wall: 168, z0: 925, z1: 1500, eave: 268, win: [[1080, 1300, 90, 180]], seed: 5 }, { x: 120, wall: 160, z0: 1540, z1: 2600, eave: 300, win: [[1700, 1900, 90, 185]], seed: 8 },
    { x: -211, wall: -256, z0: 150, z1: 512, eave: 300, win: [[372, 470, 118, 214]], seed: 11 }, { x: -211, wall: -256, z0: 515, z1: 602, eave: 392, win: [], seed: 13 }, { x: -215, wall: -262, z0: 690, z1: 1500, eave: 262, win: [[820, 960, 92, 180], [1150, 1300, 92, 180]], seed: 17 }, { x: -190, wall: -240, z0: 1560, z1: 2700, eave: 300, win: [], seed: 19 }],
  WALKOFF: [
    { x: 150, wall: 196, z0: 140, z1: 760, eave: 300, win: [[330, 470, 90, 186]], seed: 23 }, { x: 156, wall: 200, z0: 790, z1: 1500, eave: 272, win: [[960, 1160, 90, 182]], seed: 27 }, { x: 140, wall: 186, z0: 1550, z1: 2800, eave: 310, win: [], seed: 29 },
    { x: -158, wall: -204, z0: 140, z1: 620, eave: 290, win: [[380, 520, 92, 186]], seed: 31 }, { x: -158, wall: -204, z0: 650, z1: 1300, eave: 330, win: [[820, 980, 92, 186]], seed: 37 }, { x: -150, wall: -196, z0: 1350, z1: 2800, eave: 285, win: [], seed: 41 }],
};
//  hung paper lanterns: X, H of the middle, Z
const LANTERNS = {
  STREET: [[110, 174, 550], [115, 199, 1000], [104, 208, 1430], [100, 206, 1950], [-150, 206, 760], [-150, 206, 1180], [-140, 210, 1700]],
  WALKOFF: [[118, 214, 420], [122, 214, 700], [118, 214, 1060], [112, 214, 1560], [104, 214, 2300], [-126, 210, 540], [-126, 212, 880], [-120, 212, 1300], [-112, 212, 1900]],
};

// ---------------------------------------------------------------- marks
const fill = (d, f, a) => (d ? `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const line = (d, c, w, a) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${Math.round(w * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const inkL = (d, w, seed = 1) => { if (!d) return ""; const id = RE.uid("l"), da = Array.from({ length: 4 }, (_, i) => r1(w * (18 + 40 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${RE.INK}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${Math.round(w * 100) / 100}"/><use href="#${id}" stroke-width="${Math.round(w * 135) / 100}" stroke-dasharray="${da}"/></g>`; };
const clip = (d, inner, blend) => { if (!d || !inner) return ""; const id = RE.uid("lc"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
const P2 = (q) => { let px = r1(q[0][0]), py = r1(q[0][1]), d = `M${px},${py}l`; for (let i = 1; i < q.length; i++) { const nx = r1(q[i][0]), ny = r1(q[i][1]), dx = r1(nx - px), dy = r1(ny - py); d += `${i > 1 ? " " : ""}${dx},${dy}`; px = nx; py = ny; } return d + "Z"; };
const box = (x0, y0, x1, y1) => `M${r1(x0)},${r1(y0)}H${r1(x1)}V${r1(y1)}H${r1(x0)}Z`;
// lamp light only: a soft radial, screen blend
const glow = (x, y, r, col, a, sq = 1) => { if (a < 0.01) return ""; const id = RE.uid("lg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".35" stop-color="${col}" stop-opacity="${r1(a * 52) / 100}"/><stop offset=".7" stop-color="${col}" stop-opacity="${r1(a * 14) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const flick = (t, s = 0) => 0.5 * Math.sin(t * 7.3 + s) + 0.3 * Math.sin(t * 12.7 + s * 2.1) + 0.2 * Math.sin(t * 19.1 + s * 3.7);
function context(view, t, o) {
  const c = camera(view), pd = (P) => { const q = c.poly(P); return q ? P2(q) : ""; };
  const put = (X, Hh, Z, inner, rot = 0) => { const [x, y] = c.p(X, Hh, Z); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(c.s(Z) * 1000) / 1000})${rot ? ` rotate(${Math.round(rot * 100) / 100})` : ""}">${inner}</g>`; };      // inner = cm, y down, on the plane Z
  return { c, view, t, o, pd, put, haze: (col, z) => mix(col, mix(M.night, M.night2, 0.45), clamp((z - 500) / 3200) * 0.62) };
}

// ---------------------------------------------------------------- the lane
const zside = (x) => (z0, z1, h0, h1) => [[x, h0, z0], [x, h0, z1], [x, h1, z1], [x, h1, z0]];
function sky(X, o = {}) {
  const { t } = X, id = RE.uid("sk"), hy = X.c.vy, [mx, my, mr] = o.moon ?? [861, 361, 75];
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.night}"/><stop offset=".45" stop-color="${mix(M.night, M.night2, 0.26)}"/><stop offset="1" stop-color="${mix(M.night, M.night2, 0.9)}"/></linearGradient><rect x="-130" y="-130" width="1340" height="${r1(hy + 190)}" fill="url(#${id})"/>`;
  if (mr) { s += glow(mx, my, mr * 4.2, "#5d74d8", 0.5) + `<circle cx="${mx}" cy="${my}" r="${mr}" fill="${M.moonDisc}"/>`;
    const dk = mix(M.moonDisc, M.cloud, 0.24), dk2 = mix(M.moonDisc, M.cloud, 0.36);
    s += clip(`M${mx - mr},${my}a${mr},${mr} 0 1 0 ${2 * mr},0a${mr},${mr} 0 1 0 ${-2 * mr},0Z`, `<path d="M${mx - mr * 1.2},${my - mr * 1.2}h${mr * 2.4}v${mr * 2.4}h${-mr * 2.4}ZM${mx - mr * 1.14},${my - mr * .12}a${mr},${mr} 0 1 0 ${2 * mr},0a${mr},${mr} 0 1 0 ${-2 * mr},0Z" fill-rule="evenodd" fill="${dk}"/>` + [[-.42, -.34, .17], [.2, -.5, .1], [.36, .06, .2], [-.3, .3, .13], [.08, .5, .16], [-.02, -.06, .08], [-.66, .04, .09]].map(([a, b, r], i) => `<ellipse cx="${r1(mx + a * mr)}" cy="${r1(my + b * mr)}" rx="${r1(r * mr)}" ry="${r1(r * mr * .88)}" fill="${i % 2 ? dk : dk2}"/>`).join("")) + `<circle cx="${mx}" cy="${my}" r="${mr}" fill="none" stroke="${RE.INK}" stroke-width="3.5" opacity=".55"/>`; }
  const cl = (x, y, w, h, k) => { const q = [[-1, 0], [-.55, -.5], [-.1, -.34], [.2, -1], [.62, -.72], [1, -.1], [.5, .3], [.1, .22], [-.4, .6], [-.7, .25]].map(([a, b]) => [x + a * w, y + b * h]); return fill(RE.smoothPath(q, true, 0.6), k); };
  const dr = (i) => Math.sin(t * 0.05 + i) * 14 + t * 1.6;
  for (const [i, q] of (o.clouds ?? [[640, 318, 120, 13], [640, 392, 60, 7], [905, 500, 165, 17], [770, 520, 60, 7], [360, 330, 105, 9], [330, 90, 170, 17], [560, 128, 90, 9], [890, 130, 150, 14], [170, 215, 120, 11]]).entries()) s += cl(q[0] + dr(i), q[1], q[2], q[3], mix(M.cloud, M.night2, 0.12 + 0.2 * hash(i + 3)));
  return s;
}
function paving(X, z0 = 84, z1 = 3000, xw = 330, o = {}) {      // joints = the dark under-colour, every stone its own slab
  const { c, pd } = X, T = ["", "", "", ""]; let z = z0, i = 0, lit = "";
  while (z < z1) { const dz = Math.max(o.dz ?? 34, z * 0.085) * (0.85 + 0.4 * hash(i + 2)); let x = -xw - 60 * hash(i * 3.1), q = 0;
    while (x < xw) { const w = (o.w ?? 62) * (0.7 + 0.75 * hash(i * 7.7 + q * 3.3)), g = 1.1, id = i * 13 + q, a = (k) => j(id + k, 1.6);
      const d = pd([[x + g, 0, z + g + a(1) * .5], [x + w - g, 0, z + g + a(2) * .5], [x + w - g + a(3), 0, z + dz - g], [x + g + a(4), 0, z + dz - g]]);
      if (d) { const h = hash(id * 1.7); T[h < 0.45 ? 0 : h < 0.7 ? 1 : h < 0.88 ? 2 : 3] += d; if (h > 0.6 && z < 900) { const A = c.p(x + 5, 0, z + 5), B = c.p(x + w * (0.3 + 0.5 * hash(id)), 0, z + 5 + a(5)); lit += `M${r1(A[0])},${r1(A[1])}L${r1(B[0])},${r1(B[1])}`; } }
      x += w; q++; } z += dz; i++; }
  const base = pd([[-900, 0, z0 - 20], [900, 0, z0 - 20], [2600, 0, 9000], [-2600, 0, 9000]]), S = o.col ?? mix(M.stone, "#7a70c8", 0.2), blue = o.blue ?? mix(M.night2, M.stone, 0.45);
  X.slab = RE.uid("sl"); const nm = (k, f) => (T[k] ? `<path id="${X.slab}${k}" d="${T[k]}" fill="${f}"/>` : ""), cid = X.slab + "c";
  X.onStones = (inner, blend) => (inner ? `<g clip-path="url(#${cid})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>` : "");
  const defsC = `<clipPath id="${cid}">${T.map((d, k) => (d ? `<use href="#${X.slab}${k}"/>` : "")).join("")}</clipPath>`;
  return fill(base, mix(M.stoneD, RE.INK, 0.25)) + nm(0, S) + nm(1, mix(S, blue, 0.3)) + nm(2, mix(S, M.stoneD, 0.4)) + nm(3, mix(S, blue, 0.45)) + defsC + line(lit, mix(S, "#b9b4ff", 0.4), 2.4, 0.7);
}
// the eave: a fascia board, dark under-tiles, moon-blue tile ends
function eaveSide(X, h) {
  const { c, pd } = X, { x, z0, z1, eave: e } = h, dz = Math.sign(x) > 0 ? 46 : 36, zm = (z0 + z1) / 2; let tip = "", und = "", sh = "";
  const P = (z, y) => { const q = c.p(x, y, z); return `${r1(q[0])},${r1(q[1])}`; };
  for (let z = z0; z < z1 - 8; z += dz) { if (z < 150 || !c.seen([c.p(x, e, z), c.p(x, e, z + dz)], 60)) continue; const d = Math.min(dz, z1 - z + 4), Z = (u) => z + d * u;
    und += `M${P(Z(0), e - 3)}C${P(Z(.05), e - 23)} ${P(Z(.5), e - 32)} ${P(Z(1), e - 20)}L${P(Z(1.06), e - 2)}Z`;
    tip += `M${P(Z(-.04), e + 11)}C${P(Z(.3), e + 13)} ${P(Z(.9), e + 9)} ${P(Z(1), e - 4)}C${P(Z(1.02), e - 13)} ${P(Z(.6), e - 16)} ${P(Z(.34), e - 9)}C${P(Z(.16), e - 4)} ${P(Z(.06), e + 4)} ${P(Z(-.04), e + 11)}Z`;
    sh += `M${P(Z(.34), e - 9)}C${P(Z(.6), e - 16)} ${P(Z(1.02), e - 13)} ${P(Z(1), e - 4)}C${P(Z(.8), e - 8)} ${P(Z(.6), e - 7)} ${P(Z(.34), e - 9)}Z`; }
  const S = zside(x), w = clamp(c.s(zm) * 2.2, 2.4, 6);
  return fill(pd([[x, e - 16, z0], [x, e - 16, z1], [h.wall, e - 10, z1], [h.wall, e - 10, z0]]), mix(M.houseD, RE.INK, 0.6)) + fill(pd(S(z0, z1, e - 46, e - 4)), mix(M.houseD, RE.INK, 0.55)) + fill(pd(S(z0, z1, e - 44, e - 33)), X.haze(mix(M.house, M.roofRim, 0.1), zm))
    + fill(und, X.haze(mix(M.house, M.roof, 0.25), zm)) + line(und, RE.INK, w * 0.7) + fill(pd(S(z0, z1, e + 6, e + 15)), mix(M.roofD, RE.INK, 0.5)) + fill(tip, X.haze(M.roofRim, zm)) + fill(sh, X.haze(M.roof, zm)) + line(tip, RE.INK, w);
}
function lattice(X, S, w, wall, seed) {      // a lit paper window behind plain bars
  const { pd } = X, [z0, z1, h0, h1] = w, zm = (z0 + z1) / 2, dk = mix(M.houseD, RE.INK, 0.5), n = 4; let bars = "";
  for (let i = 1; i < n; i++) { const z = lerp(z0, z1, i / n); bars += pd(S(z - 2.6, z + 2.6, h0, h1)); }
  for (const u of [0.2, 0.8]) { const h = lerp(h0, h1, u); bars += pd(S(z0, z1, h - 1.8, h + 1.8)); }
  return fill(pd(S(z0 - 9, z1 + 9, h0 - 9, h1 + 9)), dk) + fill(pd(S(z0 - 7, z1 + 7, h1 + 1, h1 + 7)), X.haze(mix(M.house, M.houseLit, 0.5), zm)) + fill(pd(S(z0 - 7, z1 + 7, h0 - 8, h0 - 2)), X.haze(mix(M.house, M.houseLit, 0.75), zm))
    + fill(pd(S(z0, z1, h0, h1)), mix(M.win, M.lanternD, 0.18)) + fill(pd([[wall, h0, z0], [wall, h0, z1], [wall, lerp(h0, h1, .5 + .1 * hash(seed)), z1], [wall, lerp(h0, h1, .74), z0]]), mix(M.win, M.lanternL, 0.35)) + fill(bars, dk);
}
function houseSide(X, h) {
  const { c, pd } = X, S = zside(h.wall), sd = h.seed, top = h.eave - 26, s0 = Math.max(h.z0, 130); let s = fill(pd(S(h.z0, h.z1, 0, h.eave)), X.haze(mix(M.houseD, RE.INK, 0.42), (h.z0 + h.z1) / 2)), A = "", B = "", C = "", E1 = "", win = "";
  if (!pd(S(h.z0, h.z1, 0, h.eave))) return "";
  const cuts = [s0, h.z1, ...h.win.flatMap((w) => [w[0] - 14, w[1] + 14])].sort((a, b) => a - b), posts = []; cuts.forEach((z, i) => { posts.push(z); const b = cuts[i + 1]; if (b && !h.win.some((w) => z < w[0] && b > w[1])) { const n = Math.round((b - z) / (z > 1500 ? 260 : 140)); for (let q = 1; q < n; q++) posts.push(lerp(z, b, q / n)); } });
  posts.sort((a, b) => a - b);
  posts.forEach((z, i) => { const b = posts[i + 1]; if (b === undefined || b - z < 24) return; const w = h.win.find((v) => v[0] > z && v[1] < b), a0 = z + 11, b0 = b - 9, n = Math.max(2, Math.round((b0 - a0) / 26));
    const planks = (h0, h1) => { for (let q = 0; q < n; q++) { const d = pd(S(lerp(a0, b0, q / n) + 1.4, lerp(a0, b0, (q + 1) / n) - 1.4, h0 + j(sd + q, 2), h1 + j(sd + q + 9, 2))); if (hash(sd * 3 + i * 7 + q) > 0.5) B += d; else C += d; } };
    if (w) { win += lattice(X, S, w, h.wall, sd + i); planks(30, w[2] - 16); if (top - 26 - w[3] > 40) planks(w[3] + 18, top - 26); }
    else if (hash(sd + i * 3) > 0.4) { planks(30, 196); C += pd(S(a0 + 4, b0 - 4, 216, top - 30)); }                                                                  // a shuttered shop bay
    else { planks(30, 98); B += pd(S(a0 + 3, b0 - 3, 118, 150)); C += pd(S(a0 + 3, b0 - 3, 158, 196)); B += pd(S(a0 + 3, b0 - 3, 216, top - 30)); } });
  for (const z of posts) { A += pd(S(z - 8, z + 7, 0, top)); E1 += pd(S(z - 8, z - 5, 0, top)); }
  A += pd(S(s0, h.z1, top - 22, top - 4)) + pd(S(s0, h.z1, 198, 212)) + pd(S(s0, h.z1, 6, 26));
  const zm = (s0 + h.z1) / 2, w = clamp(c.s(zm) * 1.7, 1.6, 4.5);
  s += fill(B, X.haze(mix(M.houseD, M.house, 0.55), zm)) + fill(C, X.haze(mix(M.houseD, M.house, 0.2), zm)) + win + fill(A, X.haze(M.house, zm)) + fill(E1, X.haze(mix(M.house, M.roofRim, 0.34), zm)) + line(A, RE.INK, w);
  // the lantern beside a post warms its edge and the beam over it
  let warm = ""; for (const l of LANTERNS[X.view] ?? []) if (Math.sign(l[0]) === Math.sign(h.wall) && l[2] > h.z0 - 60 && l[2] < h.z1 + 60) { for (const z of posts) { const d = Math.abs(z - l[2]); if (d < 190) warm += pd(S(z < l[2] ? z + 1 : z - 8, z < l[2] ? z + 7 : z - 2, l[1] - 110 + d * .3, l[1] + 34 - d * .12)); } const a = Math.max(s0, l[2] - 100), b = Math.min(h.z1, l[2] + 110); if (b > a) warm += pd(S(a, b, 198, 203)); }
  s += fill(warm, mix(M.houseLit, "#f0a050", 0.3), 0.85);
  return s;
}
function houseFront(X, h) {      // the end wall that looks at us, above a lower neighbour
  const { c, pd } = X, sg = Math.sign(h.wall), z = h.z0, F = (a, b, h0, h1) => [[h.wall + sg * a, h0, z], [h.wall + sg * b, h0, z], [h.wall + sg * b, h1, z], [h.wall + sg * a, h1, z]], e = h.eave, sl = 0.52, ov = Math.abs(h.x - h.wall);
  const body = pd([[h.wall, 0, z], [h.wall + sg * 460, 0, z], [h.wall + sg * 460, e + 460 * sl, z], [h.wall, e, z]]); if (!body) return ""; let A = "", B = "", tip = "", und = "";
  for (const a of [0, 26, 74, 126, 180, 236, 300]) A += pd([[h.wall + sg * a, 0, z], [h.wall + sg * (a + 13), 0, z], [h.wall + sg * (a + 13), e + a * sl - 6, z], [h.wall + sg * a, e + a * sl - 10, z]]);
  for (const y of [120, 236, 330, 420]) if (y < e + 60) A += pd(F(0, 360, y, y + 15));
  for (const a of [42, 92, 142, 200]) B += pd(F(a, a + 26, 138, 228)) + pd(F(a, a + 26, 256, 322));
  const Q = (a, y) => { const q = c.p(h.x + sg * a, e + a * sl + y, z - 14); return `${r1(q[0])},${r1(q[1])}`; }, dz = 30;
  for (let a = -4; a < 460; a += dz) { tip += `M${Q(a, -8)}C${Q(a + 2, -20)} ${Q(a + dz * .8, -20)} ${Q(a + dz, -6)}L${Q(a + dz, 8)}L${Q(a, 6)}Z`; und += `M${Q(a + 4, -16)}C${Q(a + 8, -36)} ${Q(a + dz - 4, -36)} ${Q(a + dz, -16)}Z`; }
  const rake = `M${Q(-8, 10)}L${Q(480, 10)}L${Q(480, 34)}L${Q(-4, 30)}Z`, w = 4;
  void ov; return fill(body, mix(M.houseD, RE.INK, 0.42)) + fill(B, mix(M.houseD, M.house, 0.4)) + fill(A, M.house) + line(A, RE.INK, 3) + fill(und, mix(M.house, M.roof, 0.25)) + line(und, RE.INK, 3) + fill(rake, M.roofD) + fill(tip, M.roofRim) + line(tip + rake, RE.INK, w);
}
// a paper lantern, cm units, hung from (0,0): cord, caps, ribs, light; amber only
function lanternArt(cord, big, seed) {
  const w = 17, hh = 17.5, y = cord + hh, b = `M${-w * .62},${y - hh}C${-w * 1.06},${y - hh * .72} ${-w * 1.1},${y + hh * .62} ${-w * .6},${y + hh}H${w * .6}C${w * 1.1},${y + hh * .62} ${w * 1.06},${y - hh * .72} ${w * .62},${y - hh}Z`;
  const rib = (q) => `M${q * w * .6},${y - hh}C${q * w * 1.04},${y - hh * .6} ${q * w * 1.06},${y + hh * .5} ${q * w * .58},${y + hh}`;
  let s = `<path d="M0,-3V${y - hh - 5}" stroke="${RE.INK}" stroke-width="1.6"/>` + fill(b, M.lantern) + fill(`M${-w * .5},${y - hh}C${-w * .8},${y - 6} ${-w * .8},${y + 6} ${-w * .46},${y + hh}H${w * .22}C${w * .5},${y + 6} ${w * .5},${y - 6} ${w * .24},${y - hh}Z`, M.lanternL, 0.75) + fill(`M${w * .42},${y - hh}C${w * .78},${y - 6} ${w * .78},${y + 6} ${w * .4},${y + hh}H${w * .62}C${w * 1.1},${y + 8} ${w * 1.06},${y - 10} ${w * .64},${y - hh}Z`, mix(M.lantern, M.lanternD, 0.45));
  s += line(rib(-.5) + rib(.42) + (big ? `M${-w * .9},${y - 5.5}Q0,${y - 3.4} ${w * .9},${y - 5.5}M${-w * .9},${y + 6}Q0,${y + 8} ${w * .9},${y + 6}` : ""), M.lanternD, 1.3, 0.85) + line(b, RE.INK, 1.7);
  return s + `<path d="${box(-7.4, y - hh - 4.6, 7.4, y - hh + .6)}${box(-7, y + hh - .6, 7, y + hh + 4)}" fill="${M.lanternD}" stroke="${RE.INK}" stroke-width="1.5"/>` + line(`M-2.4,${y + hh + 4}l${-.6 + j(seed, .5)},8M0,${y + hh + 4}v9.5M2.4,${y + hh + 4}l${.6 + j(seed + 1, .5)},8`, M.lanternD, 1.5);
}
function lanterns(X, z0 = 0, z1 = 1e9) {
  const { c, t } = X; let s = "", li = "";
  for (const [i, l] of LANTERNS[X.view].map((q, i) => [i, q]).sort((a, b) => b[1][2] - a[1][2])) { const [x, h, z] = l; if (z < z0 || z >= z1) continue; const cord = 20, y0 = h + 17.5 + cord, sw = 2.6 * Math.sin(t * (0.95 + 0.2 * hash(i + 4)) + i * 2.1) + 0.9 * Math.sin(t * 2.3 + i), [px, py] = c.p(x, h, z), k = c.s(z); if (px < -120 || px > 1200) continue;
    const sg = Math.sign(x), far = 78; s += X.put(x, y0, z, `<path d="M${-sg * 4},-1L${sg * far},-1V5H${-sg * 4}Z" fill="${mix(M.house, M.houseLit, 0.5)}" stroke="${RE.INK}" stroke-width="1.6"/><path d="M${sg * 26},4L${sg * far},30V23L${sg * 34},3Z" fill="${M.house}" stroke="${RE.INK}" stroke-width="1.4"/><g transform="rotate(${Math.round(sw * 100) / 100})">${lanternArt(cord, k > 0.9, i)}</g>`);
    const br = 1 + 0.05 * flick(t * 0.4, i); li += glow(px, py + 4, Math.max(60, 105 * k) * br, "#ff9a3c", 0.52); }
  return { s, li };
}
function wet(X, a = 1) {      // the lanterns stand on their heads in the wet stones: a wavering column, cut by the joints
  const { c, t } = X; let s1 = "", s3 = "";
  for (const [i, [x, h, z]] of LANTERNS[X.view].entries()) { const k = c.s(z), [px, y0] = c.p(x * 0.97, 0, z), y1 = c.p(x, -h * 1.16, z)[1], ym = c.p(x, -h, z)[1]; if (px < -100 || px > 1180) continue;
    // straight thin streak with a rippled edge, fading out at both ends; the lantern itself = a few flat bars
    const m = 16, A = [], B = []; for (let q = 0; q <= m; q++) { const u = q / m, y = lerp(y0, y1, u), w = k * (9 + 5 * u + (q % 2 ? 3.4 : 0) * (0.5 + hash(q + i * 7))) * (1 + 0.1 * Math.sin(t * 1.7 + q * 1.9 + i)), dx = Math.sin(t * 0.9 + q * 0.8 + i) * 1.2 * k; A.push([px + dx + w, y]); B.push([px + dx - w, y]); }
    const id = RE.uid("wg"); s1 += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(y1)}"><stop offset="0" stop-color="${M.stoneLit}" stop-opacity="0"/><stop offset=".55" stop-color="${M.stoneLit}" stop-opacity=".5"/><stop offset=".84" stop-color="${mix(M.stoneLit, M.lantern, 0.5)}" stop-opacity=".9"/><stop offset="1" stop-color="${M.stoneLit}" stop-opacity="0"/></linearGradient><path d="${RE.smoothPath(A.concat(B.reverse()), true, 0.8)}" fill="url(#${id})"/>`;
    for (let q = 0; q < 6; q++) { const y = ym + (q - 2.6) * 8.5 * k, w = k * [8, 14, 17, 15, 18, 9][q] * (1 + 0.12 * Math.sin(t * 2 + q * 2)), hh = 3 * k, dx = Math.sin(t * 1.1 + q * 1.4) * 2 * k; s3 += `M${r1(px + dx - w)},${r1(y)}q${r1(w)},${r1(-hh * 1.6)} ${r1(2 * w)},0q${r1(-w)},${r1(hh * 1.6)} ${r1(-2 * w)},0Z`; } }
  return X.onStones(s1 + fill(s3, mix(M.lantern, M.lanternL, 0.4), 0.9 * a));
}
function curbs(X, sgs = [1, -1]) {
  const { pd, view } = X; let top = "", face = "";
  for (const sg of sgs) for (const h of HOUSES[view]) if (Math.sign(h.wall) === sg) { const x = h.x + sg * 4, z0 = Math.max(90, h.z0); top += pd([[x, 15, z0], [h.wall, 15, z0], [h.wall, 15, h.z1 + 24], [x, 15, h.z1 + 24]]); face += pd(zside(x)(z0, h.z1 + 24, 0, 15)); }
  return fill(face, mix(M.stoneD, RE.INK, 0.3)) + fill(top, mix(M.stone, M.house, 0.35)) + line(top + face, RE.INK, 3.2);
}
function farGate(X) {      // the house that closes the lane
  const { c } = X, z = 2900, P = (x, h) => { const q = c.p(x, h, z); return `${r1(q[0])},${r1(q[1])}`; }, dk = X.haze(M.houseD, 2300), md = X.haze(M.house, 2300), R = (x0, x1, h0, h1) => `M${P(x0, h0)}L${P(x1, h0)}L${P(x1, h1)}L${P(x0, h1)}Z`;
  const roof = (w, h, r) => `M${P(-w - 50, h - 4)}Q${P(-w * .7, h + 14)} ${P(-w * .55, h + r)}L${P(w * .55, h + r)}Q${P(w * .7, h + 14)} ${P(w + 50, h - 4)}L${P(w + 40, h - 22)}L${P(-w - 40, h - 22)}Z`;
  return fill(R(-300, 300, 0, 260), dk) + fill(R(-250, -170, 0, 236) + R(-90, -72, 0, 236) + R(72, 90, 0, 236) + R(170, 250, 0, 236), md) + fill(R(-68, 68, 0, 190), mix(M.win, M.houseLit, 0.45)) + fill(R(-5, 5, 0, 190), dk) + fill(R(-190, 190, 330, 420), dk) + fill(R(-120, -70, 345, 400) + R(70, 120, 345, 400), mix(M.win, M.houseLit, 0.5)) + fill(roof(300, 262, 70) + roof(190, 420, 90), X.haze(M.roof, 2000)) + line(roof(300, 262, 70) + roof(190, 420, 90), RE.INK, 2);
}
function street(X, o = {}) {
  const { pd, c } = X, hs = HOUSES[X.view].slice().sort((a, b) => b.z0 - a.z0); let s = sky(X, o.sky);
  s += paving(X) + farGate(X);
  const R = X.view === "WALKOFF" ? doorBehind(X) + wet(X) : wet(X); let li = "";
  const L = lanterns(X); li = L.li;
  if (X.view === "STREET") { let w1 = "", b1 = ""; for (const [z0, z1, x0, x1] of [[128, 215, 34, 128], [330, 420, 30, 126], [470, 620, 20, 126]]) { w1 += pd([[x1, 0, z0], [x1, 0, z1], [x0, 0, z1 - 34], [x0, 0, z0 - 26]]); for (const u of [.25, .5, .75]) { const a = lerp(z0, z1, u); b1 += pd([[x1, 0, a - 2], [x1, 0, a + 2], [x0, 0, a - 27], [x0, 0, a - 32]]); } }      // the paper windows on the right lay their light on the stones
    s += X.onStones(fill(w1, mix(M.stoneLit, M.lantern, 0.25), 0.72) + fill(b1, M.stone, 0.75)); }
  s += curbs(X) + R; for (const h of hs) s += houseFront(X, h) + houseSide(X, h) + eaveSide(X, h);
  return { s: s + L.s, li };
}
// ---------------------------------------------------------------- the family's door: one front, one warm room
const PEONY = (() => { const ring = (n, r, w, off) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off, c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${r1(c * u - s * v)},${r1(s * u + c * v)}`; return `M${p(r * .25, 0)}C${p(r * .5, -w)} ${p(r * .95, -w)} ${p(r, -w * .3)}Q${p(r * .9, 0)} ${p(r, w * .3)}C${p(r * .95, w)} ${p(r * .5, w)} ${p(r * .25, 0)}Z`; }).join(""); return { out: ring(8, 13.5, 6.4, 0.2), mid: ring(6, 9, 5, 0.5), inn: ring(5, 5.2, 3.2, 0.1), leaf: (sg) => `M${sg * 11},3C${sg * 18},-6 ${sg * 27},-6 ${sg * 34},1C${sg * 26},4 ${sg * 20},9 ${sg * 11},6ZM${sg * 12},-5C${sg * 16},-13 ${sg * 23},-13 ${sg * 28},-9C${sg * 23},-7 ${sg * 19},-3 ${sg * 12},-3Z` }; })();
const peony = (x, y, k, lit, md, dk) => `<g transform="translate(${x} ${y}) scale(${k})">${fill(PEONY.leaf(1) + PEONY.leaf(-1), md)}${line(PEONY.leaf(1) + PEONY.leaf(-1), dk, 1.1)}${fill(PEONY.out, md)}${line(PEONY.out, dk, 1.2)}${fill(PEONY.mid, lit)}${line(PEONY.mid, dk, 1)}${fill(PEONY.inn, md)}${line(PEONY.inn, dk, .8)}<circle r="1.7" fill="${dk}"/></g>`;
function paperFlower(x, y, r, seed) {      // folded white paper: pleated petals, hard creases
  let a = "", b = "", cr = ""; const n = 7; for (let i = 0; i < n; i++) { const th = i / n * TAU + hash(seed) * 2, p = (u, d) => `${r1(x + Math.cos(th + d) * r * u)},${r1(y + Math.sin(th + d) * r * u)}`; a += `M${p(.1, 0)}L${p(.86, -.42)}L${p(1.04, 0)}L${p(.86, .42)}Z`; b += `M${p(.1, 0)}L${p(1.04, 0)}L${p(.86, .42)}Z`; cr += `M${p(.2, 0)}L${p(1, 0)}`; }
  return fill(a, M.paperL) + fill(b, M.paperS) + line(a, M.crease, r * .07) + line(cr, M.crease, r * .05) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .2)}" fill="${M.goldD}"/>`; }
function candle(t, h, seed) {      // foot at (0,0), cm
  const f = flick(t, seed), y = -h; return fill("M-5,0C-5,-2 -2,-2 -1.6,-5H1.6C2,-2 5,-2 5,0Z", E.brass) + fill("M1,0C3,-2 1,-3 1,-5H1.6C2,-2 5,-2 5,0Z", E.brassD) + fill(box(-2.4, y, 2.4, -5), "#f6ead0") + fill(box(.8, y, 2.4, -5), "#d9b98e") + line(box(-2.4, y, 2.4, -5) + "M-5,0C-5,-2 -2,-2 -1.6,-5H1.6C2,-2 5,-2 5,0Z", RE.INK, .8)
    + fill(`M-1.9,${y - 1.4}C-2.6,${y - 5} ${r1(-.6 + f)},${y - 7} ${r1(f * 1.1)},${r1(y - 11.5 - f)}C${r1(1 + f)},${y - 7} 2.7,${y - 5} 1.9,${y - 1.4}Q0,${y + .4} -1.9,${y - 1.4}Z`, E.flame) + fill(`M-.9,${y - 1.4}C-1.2,${y - 4} 0,${y - 5} ${r1(f * .5)},${r1(y - 7)}C.8,${y - 5} 1.2,${y - 4} .9,${y - 1.4}Z`, E.flameCore); }
function altar(X, z) {
  const { t } = X, [w, h, d] = ROOM.table, T = h - DOOR.sill, wd = M.table, dk = M.tableD;      // local cm: (0,0) = table top front edge, y down
  let s = fill(box(-w + 8, 7, w - 8, T), mix(dk, RE.INK, 0.45)) + fill(box(-w + 4, 6, -w + 14, T) + box(w - 14, 6, w - 4, T), wd) + line(box(-w + 4, 6, -w + 14, T) + box(w - 14, 6, w - 4, T), RE.INK, 1.5);
  s += fill(`M${-w + 14},7H${w - 14}V22Q${w - 40},17 ${w - 48},26Q0,16 ${-w + 48},26Q${-w + 40},17 ${-w + 14},22Z`, wd) + line(`M${-w + 14},22Q${-w + 40},17 ${-w + 48},26Q0,16 ${w - 48},26Q${w - 40},17 ${w - 14},22`, RE.INK, 1.4);
  // a white cloth over the table, its edge a plain scallop
  let sc = `M-52,-1H52V30`; for (let i = 0; i < 8; i++) sc += `q-6.5,8 -13,0`; s += fill(sc + "Z", M.lace) + fill("M20,-1H52V30q-6.5,8 -13,0q-6.5,8 -13,0Z", M.laceD) + line("M-30,2l-2,27M-8,2l1,30M17,2l-1,30M38,2l2,27", M.laceD, 1.2) + line(sc + "Z", RE.INK, 1.4);
  s += fill(box(-w - 5, -6, w + 5, 2), M.tableLit) + fill(box(-w - 5, -1.6, w + 5, 2), dk) + line(box(-w - 5, -6, w + 5, 2), RE.INK, 1.6);
  const top = `translate(0 -6)`; let q = "";
  for (const sg of [-1, 1]) q += `<g transform="translate(${sg * 78} 0)">${candle(t, 25, 3 + sg)}</g>`;
  // fruit in two footed bowls: oranges and pears, amber and green-gold
  for (const sg of [-1, 1]) q += `<g transform="translate(${sg * 46} 0)">${[[-8, -14], [8, -14], [0, -15], [-4, -24], [5, -24], [0, -33]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${i % 3 === 1 ? mix(M.petalC, M.leafLit, 0.35) : M.petalC}" stroke="${RE.INK}" stroke-width="1.1"/><path d="M${x - 3.4},${y - 2.6}q2,-2.6 4.6,-1.8" stroke="${E.halo === "" ? "" : M.goldL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`).join("")}${fill("M-17,-11H17C16,-4 7,-3 5,0H-5C-7,-3 -16,-4 -17,-11Z", M.bowl)}${line("M-14,-8Q0,-5 14,-8", M.bowlPat, 1.4)}${line("M-17,-11H17C16,-4 7,-3 5,0H-5C-7,-3 -16,-4 -17,-11Z", RE.INK, 1.2)}</g>`;
  // the incense bowl: three sticks, smoke that climbs and never repeats a jump
  q += fill("M-11,-10H11C12,-3 7,-2 6,0H-6C-7,-2 -12,-3 -11,-10Z", E.brass) + fill("M3,-10H11C12,-3 7,-2 6,0H2C4,-3 4,-6 3,-10Z", E.brassD) + line("M-11,-10H11C12,-3 7,-2 6,0H-6C-7,-2 -12,-3 -11,-10Z", RE.INK, 1.2) + line("M-3,-10L-5,-27M0,-10V-29M3,-10L5,-27", M.tableD, 1.1) + [[-5, -27], [0, -29], [5, -27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${E.ember}"/>`).join("");
  for (const [i, x0] of [-5, 0, 5].entries()) { const P = Array.from({ length: 12 }, (_, k) => { const u = k / 11; return [x0 + Math.sin(u * 7 - t * (0.9 + i * 0.13) + i * 2) * (1 + 9 * u) + j(i, 4) * u, -28 - u * (74 + i * 12)]; }); q += `<path d="${RE.taper(P, 1, 4.2, 1.2, i)}" fill="${E.smoke}" opacity=".38"/>`; }
  for (const [i, v] of [[-95, -9, 8], [-62, -6, 6.5], [64, -7, 7], [95, -9, 8]].entries()) q += paperFlower(v[0], v[1], v[2], i + 5);
  return X.put(0, h, z - d, s + `<g transform="${top}">${q}</g>`);
}
function portrait(X, z) {      // the frame where a portrait would hang: only blank paper, a paper-flower garland over it
  const e = (rx, ry) => `M${-rx},0A${rx},${ry} 0 1 0 ${rx},0A${rx},${ry} 0 1 0 ${-rx},0Z`; let s = fill(e(31, 39), M.tableD) + line(e(31, 39), RE.INK, 1.8) + fill(e(28.5, 36.5), M.tableLit) + fill(e(25, 33), M.tableD) + fill(e(23.5, 31.5), mix(M.paper, M.paperS, 0.25)) + clip(e(23.5, 31.5), fill("M-30,-40H30L-30,24Z", M.paperL, 0.6)) + line(e(23.5, 31.5), RE.INK, 1.2);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + 0.84 * i / 8); s += paperFlower(Math.cos(a) * 37, Math.sin(a) * 45, i % 2 ? 7 : 9, i + 20); }
  s += fill("M-40,-14C-46,8 -42,28 -47,46L-37,43C-35,26 -36,6 -34,-12ZM40,-14C46,8 42,28 47,46L37,43C35,26 36,6 34,-12Z", M.lace) + line("M-40,-14C-46,8 -42,28 -47,46L-37,43C-35,26 -36,6 -34,-12M40,-14C46,8 42,28 47,46L37,43C35,26 36,6 34,-12", RE.INK, 1.2);
  return X.put(0, 206, z - 2, s);
}
function chairArt() {      // dark straight wood, front view; (0,0) = middle of the seat's front edge, seat 48 cm high
  const L = mix(M.tableD, RE.INK, 0.28), D2 = mix(M.tableD, RE.INK, 0.6), C = mix(M.tableD, RE.INK, 0.06), leg = box(-25, 3, -20, 48) + box(20, 3, 25, 48), back = `M-23,0L-22,-62H-17L-17.5,0ZM23,0L22,-62H17L17.5,0Z`, rail = "M-29,-68C-18,-74 18,-74 29,-68L27,-60C16,-64 -16,-64 -27,-60Z";
  return fill(box(-20, 3, 20, 44), D2, 0.8) + fill(back, L) + line(back, RE.INK, 1.5) + fill("M-7,-64H7L6,0H-6Z", C) + line("M-7,-64H7L6,0H-6Z", RE.INK, 1.4) + `<circle cx="0" cy="-42" r="4.4" fill="${D2}"/>` + fill(rail, C) + line(rail, RE.INK, 1.7) + fill(leg, L) + line(leg, RE.INK, 1.5) + fill(box(-20, 30, 20, 34), C) + line(box(-20, 30, 20, 34), RE.INK, 1.2) + fill("M-24,-9H24L28,0H-28Z", mix(M.tableD, M.table, 0.45)) + fill(box(-28, 0, 28, 5), C) + line("M-24,-9H24L28,0V5H-28V0Z" + "M-28,0H28", RE.INK, 1.6);
}
function room(X, z, o) {      // everything inside the doorway
  const { c, pd, t } = X, zb = z + ROOM.d, { w, h } = ROOM, y0 = DOOR.sill, F = (Z, a, b, h0, h1) => pd([[a, h0, Z], [b, h0, Z], [b, h1, Z], [a, h1, Z]]), SL = zside(-w), SR = zside(w), near = Math.max(62, z - 30); let s = "";
  const sideC = mix(M.wall, M.wallD, 0.35);
  s += fill(F(zb, -w - 4, w + 4, 0, h + 200), mix(M.wall, M.wallLit, 0.55));
  let g = "", g2 = ""; for (let x = -w; x < w; x += 25) { g += F(zb, x, x + .9, y0, h); if (hash(x + 3) > .55) g2 += F(zb, x + 2, x + 23, y0, h); } s += fill(g2, mix(M.wall, M.wallLit, 0.38)) + fill(g, M.plank, 0.55);
  { const [x, y] = c.p(0, 128, zb), k = c.s(zb); s += glow(x, y, 215 * k, "#ffb648", 0.6 + 0.03 * flick(t * 0.6), 0.86); }
  s += fill(F(zb, -w, w, y0, y0 + 12) + F(zb, -w, -w + 14, 0, h) + F(zb, w - 14, w, 0, h) + F(zb, -118, -108, 0, h) + F(zb, 108, 118, 0, h), M.post) + line(F(zb, -118, -108, 0, h) + F(zb, 108, 118, 0, h) + F(zb, -w, w, y0, y0 + 12), RE.INK, 3);
  s += fill(pd(SL(near, zb, 0, h)) + pd(SR(near, zb, 0, h)), sideC) + fill(pd(SL(zb - 90, zb - 78, 0, h)) + pd(SR(zb - 90, zb - 78, 0, h)) + pd(SL(near, zb, 96, 104)) + pd(SR(near, zb, 96, 104)), M.post);
  // ceiling and its beams
  s += fill(pd([[-w, h, near], [w, h, near], [w, h, zb], [-w, h, zb]]), M.wallD); for (const q of [40, 110, 180]) { const a = z + q; s += fill(F(a, -w, w, h - 16, h), M.beam) + fill(pd([[-w, h - 16, a], [w, h - 16, a], [w, h - 16, a + 14], [-w, h - 16, a + 14]]), mix(M.beam, M.wallLit, 0.4)) + line(F(a, -w, w, h - 16, h), RE.INK, 3); }
  // floor boards, lit
  s += fill(pd([[-w, y0, near], [w, y0, near], [w, y0, zb], [-w, y0, zb]]), mix(M.floorLit, M.floor, 0.12)); let b = "", b2 = ""; for (let x = -w; x < w; x += 22) { b += pd([[x, y0, near], [x + .9, y0, near], [x + .9, y0, zb], [x, y0, zb]]); if (hash(x * 1.3 + 7) > .5) b2 += pd([[x + 1, y0, near], [x + 22, y0, near], [x + 22, y0, zb], [x + 1, y0, zb]]); } s += fill(b2, mix(M.floorLit, "#ffc070", 0.18)) + fill(b, M.floorD, 0.7);
  s += fill(RE.smoothPath(Array.from({ length: 18 }, (_, i) => c.p(Math.cos(i / 18 * TAU) * 118, y0, zb - 30 + Math.sin(i / 18 * TAU) * 34)), true), M.floorD, 0.55);
  s += portrait(X, zb) + altar(X, zb);
  // white mourning cloths hang down both sides of the room, they breathe
  for (const sg of [-1, 1]) { const sw = Math.sin(t * 0.7 + sg) * 1.6, x = sg * 98; const d = `M${-15},0C${-13},40 ${r1(-17 + sw)},80 ${r1(-13 + sw)},122L${r1(-3 + sw)},128L${r1(12 + sw)},121C${r1(17 + sw)},80 ${13},40 ${15},0Z`; s += X.put(x, h - 14, zb - 62, fill(d, M.lace) + fill(`M4,0C2,40 ${r1(8 + sw)},80 ${r1(3 + sw)},125L${r1(12 + sw)},121C${r1(17 + sw)},80 13,40 15,0Z`, M.laceD) + line(`M-6,4C-5,40 ${r1(-9 + sw)},80 ${r1(-7 + sw)},118`, M.laceD, 1.4) + line(d, RE.INK, 1.7)); }
  if (o.chair !== false && o.chairIn) s += fill(RE.smoothPath(Array.from({ length: 14 }, (_, i) => c.p(Math.cos(i / 14 * TAU) * 40, y0, z + 78 + Math.sin(i / 14 * TAU) * 16)), true), M.floorD, 0.6) + X.put(0, y0 + 48, z + 70, chairArt());
  return s;
}
function leaves(X, z, u) {      // the double doors open into the room, 0 shut .. 1 against the side
  const { c, pd } = X, a = u * 100 * Math.PI / 180, W2 = DOOR.w - .4, y0 = DOOR.sill, y1 = DOOR.h; let s = "";
  for (const sg of [-1, 1]) { const at = (q, h, d = 0) => [sg * (DOOR.w - q * Math.cos(a) - d * Math.sin(a)), h, z + 5 + q * Math.sin(a) - d * Math.cos(a)], R = (q0, q1, h0, h1, d = 0) => [at(q0, h0, d), at(q1, h0, d), at(q1, h1, d), at(q0, h1, d)], lit = mix(M.door, M.doorL, clamp(u * 1.3)), dk = M.doorD;
    s += fill(pd(R(0, W2, y0, y1)), mix(lit, M.wallLit, 0.22 * u)); let p = ""; for (let i = 1; i < 5; i++) p += pd(R(W2 * i / 5 - .6, W2 * i / 5 + .6, y0, y1)); let alt = ""; for (const i of [1, 3]) alt += pd(R(W2 * i / 5, W2 * (i + 1) / 5, y0, y1)); s += fill(alt, mix(lit, dk, 0.35)) + fill(p, RE.INK, 0.8);
    let rails = ""; for (const h of [y0 + 14, 104, y1 - 26]) rails += pd(R(1, W2 - 1, h, h + 13, 1.5)); s += fill(rails, mix(dk, M.postD, 0.4)) + line(rails, RE.INK, 3);
    let stud = ""; for (const h of [y0 + 20.5, 110.5, y1 - 19.5]) for (let i = 0; i < 5; i++) stud += pd(Array.from({ length: 8 }, (_, k) => at(W2 * (i + .5) / 5 + Math.cos(k / 8 * TAU) * 2, h + Math.sin(k / 8 * TAU) * 2, 2.5))); s += fill(stud, M.iron) ;
    s += fill(pd(R(W2 - 2.4, W2, y0, y1)), mix(M.doorL, E.rim, 0.4 + 0.5 * u)) + line(pd(R(0, W2, y0, y1)), RE.INK, 4.5);
    // iron ring on its plate
    const sw = Math.sin(X.t * 5 + sg) * 4 * clamp(u * 2) * clamp(1.2 - u), circ = (r, h0, d, sx = 0) => Array.from({ length: 16 }, (_, k) => at(W2 - 13 + sx + Math.cos(k / 16 * TAU) * r, h0 + Math.sin(k / 16 * TAU) * r, d)), plate = pd(circ(6.6, 128, 2)), ring = pd(circ(8, 119.5, 3.4, sw * .5));
    s += fill(plate, M.iron) + line(plate, RE.INK, 2.6) + line(ring, RE.INK, clamp(c.s(z) * 3.1, 9, 22)) + line(ring, mix(M.iron, "#8e86b0", 0.45), clamp(c.s(z) * 1.9, 5, 13)); }
  return s;
}
function clothSwag(t) {      // the white cloth over the lintel, cm; (0,0) = lintel's middle top edge
  const a = Math.sin(t * 0.8) * 1.1, b = Math.sin(t * 0.8 - 0.8) * 1.8; const LC = mix(M.lace, M.cloud, 0.24), LD = mix(M.laceD, M.cloud, 0.42); let s = "";
  for (const sg of [-1, 1]) { const sw = `M2,4C22,10 46,8 74,-1L82,10C60,30 24,34 2,17Z`, tail = `M70,-2L86,-3C89,20 ${r1(84 + a)},46 ${r1(88 + b)},74L${r1(80 + b)},69L${r1(73 + b)},76C${r1(71 + a)},46 74,20 70,-2Z`;
    s += `<g transform="scale(${sg} 1)">${fill(tail, LC)}${fill(`M80,-2L86,-3C89,20 ${r1(84 + a)},46 ${r1(88 + b)},74L${r1(82 + b)},70C${r1(80 + a)},46 82,20 80,-2Z`, LD)}${line(`M76,6C77,26 ${r1(75 + a)},46 ${r1(77 + b)},66`, LD, 1.2)}${line(tail, RE.INK, 1.5)}${fill(sw, LC)}${fill("M2,13C24,28 58,24 80,7L82,10C60,30 24,34 2,17Z", LD)}${line("M6,8C26,15 48,13 70,4M8,13C28,21 50,19 74,7", LD, 1.3)}${line(sw, RE.INK, 1.5)}</g>`; }
  const kn = "M-9,5C-11,-3 9,-4 9,5C12,14 7,19 0,19C-7,19 -12,14 -9,5Z", tl = `M-5,17C-9,32 ${r1(-9 + a)},42 ${r1(-13 + b)},52L${r1(-3 + b)},48C-1,36 0,28 0,18ZM5,17C8,30 ${r1(9 + a)},38 ${r1(13 + b)},47L${r1(4 + b)},46C2,36 1,28 0,18Z`;
  return s + fill(tl, LC) + line(tl, RE.INK, 1.4) + fill(kn, LC) + fill("M3,0C10,0 10,5 9,5C12,14 7,19 2,19C7,14 7,6 3,0Z", LD) + line(kn, RE.INK, 1.5) + line("M-5,5Q-2,10 -4,15M2,4Q3,10 1,15", LD, 1.2);
}
function frontWall(X, z, u) {      // timber house front round the door, in the street's shadow, warmed at the opening
  const { c, pd } = X, F = (a, b, h0, h1, d = 0) => pd([[a, h0, z - d], [b, h0, z - d], [b, h1, z - d], [a, h1, z - d]]), W = DOOR.w, J = DOOR.jamb, H1 = DOOR.h, H2 = H1 + DOOR.lintel, w = clamp(c.s(z) * 0.95, 4, 7), lit = clamp(u * 1.2); let s = "", A = "", B = "", P = "";
  const wallD = F(LEFT_END, -W - J, 0, DOOR.eave) + F(W + J, 420, 0, DOOR.eave) + F(-W - J - 1, W + J + 1, H2 - 2, DOOR.eave); s += fill(wallD, mix(M.house, M.houseD, 0.5));
  for (const [a, b] of [[LEFT_END, -W - J], [W + J, 420]]) { for (let x = a; x < b; x += 21) (hash(x + 2) > 0.5 ? (A += F(x + .8, Math.min(b, x + 20.2), 34, 190)) : (B += F(x + .8, Math.min(b, x + 20.2), 34, 190))); P += F(a, b, 190, 206) + F(a, b, 18, 34); }
  P += F(LEFT_END, LEFT_END + 15, 0, DOOR.eave); s += fill(A, M.house) + fill(B, mix(M.house, M.houseD, 0.3)) + fill(P, mix(M.house, M.houseLit, 0.35)) + line(P, RE.INK, w * 0.8);
  // jambs, stone foot, sill
  for (const sg of [-1, 1]) { const q = (a, b) => (sg > 0 ? [W + a, W + b] : [-W - b, -W - a]), jm = F(...q(0, J), 0, H1), post = mix(M.post, M.wallLit, 0.12 + 0.3 * lit); s += fill(jm, mix(M.postD, M.post, 0.75)) + fill(F(...q(0, 5), 0, H1), mix(post, E.rim, 0.62 * lit)) + fill(F(...q(5, 9), 0, H1), mix(post, E.rim, 0.2 * lit)) + line(F(...q(12.4, 13.4), 34, H1 - 6), M.postD, 2.4) + line(jm + F(...q(5, 5.2), 0, H1), RE.INK, w); const ft = F(...q(-1, J + 3), 0, 26, 3); s += fill(ft, mix(M.stone, M.stoneLit, 0.3 + 0.4 * lit)) + fill(F(...q(-1, J + 3), 20, 26, 3), mix(M.stone, "#e0b0a0", 0.45)) + line(ft, RE.INK, w); }
  const lin = F(-W - J - 9, W + J + 9, H1, H2, 5), lm = mix(M.beamD, M.beam, 0.7), ll = mix(M.beam, M.wallLit, 0.55);
  s += fill(lin, lm) + fill(F(-W - J - 9, W + J + 9, H1, H1 + 5, 5), mix(ll, E.rim, 0.55 * lit)) + fill(F(-W - J - 9, W + J + 9, H2 - 5, H2, 5), ll) + line(lin + F(-W - J - 9, W + J + 9, H1 + 5, H2 - 5, 5), RE.INK, w);
  s += X.put(0, H1 + DOOR.lintel / 2, z - 5, `<g>${line("M-86,2C-70,-12 -58,12 -40,0M86,2C70,-12 58,12 40,0", ll, 2.4)}${peony(-62, 1, .98, ll, mix(M.beam, M.wallLit, .25), mix(M.beamD, RE.INK, .45))}${peony(62, 1, .98, ll, mix(M.beam, M.wallLit, .25), mix(M.beamD, RE.INK, .45))}${peony(0, 0, 1.1, ll, mix(M.beam, M.wallLit, .25), mix(M.beamD, RE.INK, .45))}</g>`);
  s += X.put(0, H2, z - 8, clothSwag(X.t));
  return s;
}
function eaveFront(X, z) {      // tile ends in a row over the front
  const e = DOOR.eave, zz = z - 42, k = X.c.s(zz); let und = "", tip = "", sh = ""; for (let x = LEFT_END - 26; x < 330; x += 23) { const [px, py] = X.c.p(x, e, zz); if (px > 1210 || px < -190) continue; void py; und += `M${x + 11.5 - 11},1C${x + 2},17 ${x + 21},17 ${x + 22.5},1Z`; tip += `M${x},-14H${x + 21.6}V0C${x + 20},11 ${x + 2},11 ${x},0Z`; sh += `M${x},0C${x + 2},11 ${x + 20},11 ${x + 21.6},0C${x + 19},5 ${x + 3},5 ${x},0Z`; }
  const w = 4.6 / k; return X.put(0, e, zz, fill(box(LEFT_END - 24, 0, 340, 13), mix(M.houseD, RE.INK, 0.3)) + fill(box(LEFT_END - 24, 14, 340, 20), mix(M.house, M.houseLit, 0.4)) + `<g transform="translate(11 3)">${fill(und, mix(M.house, M.roof, 0.3))}${line(und, RE.INK, w * .8)}</g>` + fill(box(LEFT_END - 30, -190, 340, -12), M.roofD) + (() => { let r = "", r2 = ""; for (let x = LEFT_END - 26; x < 330; x += 23) { r += box(x + 1, -190, x + 15, -14); r2 += box(x + 3, -190, x + 7, -14); } return fill(r, mix(M.roofD, M.roof, 0.7)) + fill(r2, M.roofRim, 0.55) + line(r, RE.INK, w * .7); })() + fill(tip, M.roofRim) + fill(sh, M.roof) + line(tip, RE.INK, w));
}
function sideLane(X, z) {      // LANETWO, DOORS: past the corner of the house the lane goes on, with its lanterns
  const { c, pd } = X; let s = sky(X, { moon: [0, 0, 0], clouds: [[120, 250, 120, 12], [40, 430, 90, 9]] });
  const z0 = z - 60, hs = [{ x: LEFT_END - 96, wall: LEFT_END - 132, z0: 150, z1: z0 + 460, eave: 292, win: [[z0 + 150, z0 + 300, 92, 188]], seed: 47 }, { x: LEFT_END - 60, wall: LEFT_END - 96, z0: z0 + 480, z1: z0 + 1500, eave: 262, win: [[z0 + 640, z0 + 800, 90, 180]], seed: 53 }];
  s += fill(pd([[-1900, 0, 2700], [900, 0, 2700], [900, 300, 2700], [-1900, 300, 2700]]), X.haze(M.houseD, 2300)); X.after = () => { let q = ""; for (const h of hs.slice().reverse()) q += houseSide(X, h) + eaveSide(X, h); X.li = ""; return q; };
  return s;
}
function spill(X, z, u) {      // warm light out of the door on the wet stones: one hard shape, brighter toward the sill
  if (u < 0.01) return ""; const { c, pd } = X, W = DOOR.w * clamp(u * 1.15), a = 0.9; let s = "";
  s += fill(pd([[-W - 6, 0, z], [W + 6, 0, z], [W * 1.75 + 24, 0, 66], [-W * 1.75 - 24, 0, 66]]), M.stoneLit, 0.72 * a) + fill(pd([[-W * .86, 0, z], [W * .86, 0, z], [W * 1.3, 0, 66], [-W * 1.3, 0, 66]]), mix(M.stoneLit, E.flame, 0.4), 0.7 * a);
  void c; return X.onStones(s);
}
function doorSet(X) {
  const { c, pd, view, o, t } = X, z = c.zd, u = clamp(o.doors ?? 1), F = (a, b, h0, h1, d = 0) => pd([[a, h0, z - d], [b, h0, z - d], [b, h1, z - d], [a, h1, z - d]]), W = DOOR.w; let s = "", li = "";
  if (view === "BOWL") return { s: room(X, z, { chair: false }) + bowlBench(X), li: "" };
  if (view !== "SHRINE") { s += sideLane(X, z) + paving(X, 78, z + 1500, 520, { dz: 40, w: 66 }); s += X.after(); li += X.li; }
  const hole = box(...c.p(-W, DOOR.h, z), ...c.p(W, 0, z));
  s += clip(hole, room(X, z, { chair: o.chair, chairIn: view !== "SHRINE" }) + (u < 1 ? fill(hole, mix(M.houseD, RE.INK, 0.4), 0.5 * (1 - u) ** 2) : "") + leaves(X, z, u));
  s += frontWall(X, z, u);
  if (view === "LANETWO") { const x = LEFT_END - 19, zl = z - 16, [px, py] = c.p(x, 176, zl); s += X.put(x, 212, zl, `<path d="M-6,-1H26V5H-6Z" fill="${mix(M.house, M.houseLit, 0.6)}" stroke="${RE.INK}" stroke-width="1.4"/><g transform="rotate(${r1(2.4 * Math.sin(X.t * 1.05))}) scale(.82)">${lanternArt(24, true, 5)}</g>`); li += glow(px, py, 380, "#ff9a3c", 0.5); }
  if (view === "SHRINE") { s += fill(pd([[-420, DOOR.sill, 62], [420, DOOR.sill, 62], [420, DOOR.sill, z], [-420, DOOR.sill, z]]), mix(M.floorLit, M.floor, 0.3)); let b = ""; for (let x = -200; x < 200; x += 26) b += pd([[x, DOOR.sill, 62], [x + 1, DOOR.sill, 62], [x + 1, DOOR.sill, z], [x, DOOR.sill, z]]); s += fill(b, M.floorD, .7) + line(F(-W - 34, W + 34, DOOR.sill, DOOR.sill + .1), RE.INK, 5); if (o.chair !== false) s += X.put(0, 62, 154, chairArt()); s += stool(X); }
  else { const sx = W + 34, top = pd([[-sx, DOOR.sill, z - 34], [sx, DOOR.sill, z - 34], [sx, DOOR.sill, z], [-sx, DOOR.sill, z]]), fc = F(-sx, sx, 0, DOOR.sill, 34); s += fill(fc, mix(M.stoneD, M.stoneLit, 0.25)) + fill(top, mix(M.stone, M.stoneLit, 0.35 + 0.55 * u)) + line(fc + top, RE.INK, 5); s += spill(X, z - 34, u); s += eaveFront(X, z); }
  const [gx, gy] = c.p(0, 125, z), k = c.s(z); li += glow(gx, gy, 200 * k, "#ff9d3c", 0.34 * u * (1 + 0.04 * flick(t * 0.5)), 1.05);
  return { s, li };
}
const bowlSide = (X) => (X.o.side === "left" ? -1 : 1);
function stool(X) {      // SHRINE: a low bench right for the fire bowl, one left for the paper house and the shoes
  const b = (w) => fill(box(-w + 5, 5, -w + 11, 60) + box(w - 11, 5, w - 5, 60), M.tableD) + line(box(-w + 5, 5, -w + 11, 60) + box(w - 11, 5, w - 5, 60), RE.INK, 1.2) + fill(`M${-w + 3},-6H${w - 3}L${w},0V6H${-w}V0Z`, M.table) + fill(box(-w, 0, w, 6), M.tableD) + line(`M${-w + 3},-6H${w - 3}L${w},0V6H${-w}V0ZM${-w},0H${w}`, RE.INK, 1.3);
  const q = bowlSide(X); return X.put(33 * q, 58, 150, b(16)) + X.put(-31 * q, 58, 150, b(18));
}
function bowlBench(X) {      // BOWL: the wood the fire bowl stands on
  const y = 1560, d = `M-130,${y}H1210V1660H-130Z`, e = box(-130, 1660, 1210, 2050); let g = ""; for (let i = 0; i < 7; i++) g += `M${r1(-60 + i * 170 + 60 * hash(i))},${r1(y + 14 + 74 * hash(i + 4))}h${r1(90 + 150 * hash(i + 8))}`;
  return fill(e, mix(M.tableD, RE.INK, 0.35)) + fill(d, M.table) + fill(box(-130, 1640, 1210, 1690), M.tableD) + line(g, M.tableD, 4, 0.8) + line(`M-130,${y}H1210M-130,1640H1210M-130,1690H1210`, RE.INK, 7) + `<ellipse cx="540" cy="1618" rx="300" ry="26" fill="${mix(M.tableD, RE.INK, 0.4)}" opacity=".7"/>`;
}
function doorBehind(X) {      // WALKOFF: the family's door stands behind the lens: its light runs ahead over the stones, his long shadow in it
  const { pd, c, t } = X, sw = Math.sin(t * 3.4) * 2.2, P = (pts) => RE.smoothPath(pts.map(([x, z]) => c.p(x, 0, z)), true, 0.7);
  const st = Math.sin(t * 5.4) * 3, sh = P([[-27 + st, 66], [-22 + st, 130], [-23, 196], [-31 + sw, 232], [-29 + sw, 270], [-24 + sw, 300], [-9 + sw, 318], [9 + sw, 318], [24 + sw, 300], [29 + sw, 270], [31 + sw, 232], [23, 196], [24 - st, 130], [30 - st, 66], [9 - st, 66], [5 - st, 130], [0, 178], [-4 + st, 130], [-7 + st, 66]]) + P(Array.from({ length: 14 }, (_, i) => [sw * 1.2 + Math.cos(i / 14 * TAU) * 14, 348 + Math.sin(i / 14 * TAU) * 40]));
  return X.onStones(fill(pd([[-128, 0, 62], [128, 0, 62], [96, 0, 440], [-96, 0, 440]]), M.stoneLit, 0.55) + fill(pd([[-104, 0, 62], [104, 0, 62], [80, 0, 330], [-80, 0, 330]]), mix(M.stoneLit, E.flame, 0.3), 0.5) + fill(sh, mix(M.stoneD, M.stone, 0.4)));
}
// ---------------------------------------------------------------- CRACK: a dark shop front, a door open a hand, three people who hope
const ease = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export function blinkAt(t, seed) {      // 0 open .. 1 shut; uneven, seeded, a pure function of t
  const per = 1.9 + 1.3 * hash(seed), n = Math.floor(t / per); let b = 0; for (const q of [n - 1, n]) { const t0 = (q + 0.18 + 0.6 * hash(seed + q * 5.3)) * per, u = (t - t0) / 0.2; if (u > 0 && u < 1) b = Math.max(b, Math.sin(Math.PI * u) ** 0.7); } return b; }
function peep(P) {      // one face in the dark of the slit; (0,0) between the eyes, px
  const { x, y, k, skin, skinS, hair, hairL, brow, bl, look, tilt, old, seed, wide } = P, ink = RE.INK; let s = "";
  const face = "M-116,-70C-120,10 -108,96 -62,150C-30,184 30,184 62,150C108,96 120,10 116,-70C90,-150 -90,-150 -116,-70Z";
  if (old) s += fill("M-50,110L-54,214C-90,226 -120,238 -150,262H150C120,238 90,226 54,214L50,110Z", skinS) + line("M-50,120L-54,214C-90,226 -120,238 -150,262M50,120L54,214C90,226 120,238 150,262", ink, 6);
  s += fill(face, skin) + clip(face, fill("M-130,-160H-52C-74,-40 -66,60 -34,190H-130Z", skinS) + fill("M-10,-8C-16,30 -20,52 -24,62C-12,74 12,74 20,64C10,60 6,34 8,-6Z", skinS, 0.85)) + line("M-22,64Q0,78 20,64", ink, 5) + clip(face, line("M112,-70C116,10 104,94 60,147C40,165 20,172 0,174", mix(E.rim, skin, 0.25), 15)) + line(face, ink, 7);
  const hd = P.bun ? "M-126,30C-146,-104 -84,-150 0,-150C84,-150 146,-104 126,30C122,-20 104,-62 4,-104C-104,-62 -122,-20 -126,30Z" : "M-124,4C-140,-104 -84,-148 0,-148C84,-148 140,-104 124,4C120,-30 112,-60 92,-78C40,-96 -40,-96 -92,-78C-112,-60 -120,-30 -124,4Z"; s += fill(hd, hair) + line(P.bun ? "M-100,-70C-80,-106 -46,-126 -8,-130M100,-70C80,-106 46,-126 14,-130M-108,-30C-96,-66 -60,-92 -24,-104" : "M-92,-92C-60,-124 -20,-132 10,-132M-40,-108C-10,-120 40,-124 72,-108", hairL, 7) + line(hd, ink, 7);
  const lid = clamp(bl);
  for (const sg of [-1, 1]) { const ex = sg * 52, w = 37, up = 27 * wide * (1 - lid) - 9 * lid, dn = 13, alm = `M${-w},${sg < 0 ? 3 : 2}C${-w * .5},${r1(-up * 1.12)} ${w * .5},${r1(-up * 1.12)} ${w},2C${w * .5},${dn + 5} ${-w * .5},${dn + 5} ${-w},${sg < 0 ? 3 : 2}Z`, ix = look[0] * 12, iy = look[1] * 6 - 2;
    const lidLine = `M${-w - 2},${4}C${-w * .5},${r1(-up * 1.12)} ${w * .5},${r1(-up * 1.12)} ${w + 2},4`;
    s += `<g transform="translate(${ex} 0) rotate(${sg * -4})">` + fill(`M${-w - 6},4C${-w * .5},-42 ${w * .5},-42 ${w + 6},4C${w * .4},24 ${-w * .4},24 ${-w - 6},4Z`, skinS, 0.7);
    if (lid < 0.9) s += fill(alm, M.white) + clip(alm, fill(`M${-w},-40H${w}V${r1(-up * .5)}C10,${r1(-up * .72)} -10,${r1(-up * .72)} ${-w},${r1(-up * .42)}Z`, "#b9a3b4", 0.8) + `<circle cx="${r1(ix)}" cy="${r1(iy)}" r="16.5" fill="#3d2320"/><circle cx="${r1(ix)}" cy="${r1(iy)}" r="9" fill="${E.iris}"/><circle cx="${r1(ix)}" cy="${r1(iy)}" r="16.5" fill="none" stroke="${ink}" stroke-width="3.4"/>` + `<circle cx="${r1(ix + 6)}" cy="${r1(iy - 7)}" r="5.6" fill="${E.glint}"/><circle cx="${r1(ix - 6)}" cy="${r1(iy + 7)}" r="2.8" fill="${E.glint}"/>` + line(`M${-w * .62},${dn - 1.5}Q0,${dn + 5} ${w * .66},${dn - 2}`, E.tear, 4.6));
    s += line(lidLine, ink, 7.5) + line(`M${-w * .8},9Q0,${dn + 9} ${w * .8},9`, ink, 2.6) + line(`M${sg * (w - 1)},3l${sg * 9},-5`, ink, 5);
    if (old) s += line(`M${-w * .7},25Q0,36 ${w * .8},24M${sg * (w + 10)},4l${sg * 13},-6M${sg * (w + 10)},11l${sg * 14},4`, skinS, 4);
    s += `</g>` + `<path d="${RE.taper([[sg * 14, -47 - 5 * wide], [sg * 42, -54], [sg * 72, -47], [sg * 92, -32]], 15, 5, 3, seed)}" fill="${brow}"/>`; }
  if (P.tear) { const u = P.tear, ty = 16 + 64 * u; s += fill(`M46,${r1(ty - 12)}C40,${r1(ty)} 40,${r1(ty + 9)} 47,${r1(ty + 9)}C54,${r1(ty + 9)} 54,${r1(ty)} 46,${r1(ty - 12)}Z`, E.tear, 0.9 * Math.min(1, u * 7, (1 - u) * 6)); }
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(tilt)}) scale(${k})">${s}</g>`;
}
function crackSet(X) {
  const { t, o } = X, u = clamp(o.crack ?? 1), hw = 150 * u, L = 540 - hw, Rr = 540 + hw, dkW = mix(M.houseD, RE.INK, 0.25), md = mix(M.houseD, M.house, 0.55), hi = mix(M.house, M.roofRim, 0.16), pts = []; let s = `<rect x="-130" y="-130" width="1340" height="2180" fill="${dkW}"/>`;
  // inside: a warm low light far behind them
  if (hw > 1) { const slit = box(L, 262, Rr, 2000); let g = fill(slit, mix(M.wallLit, E.flame, 0.35)) + fill(box(L, 262, L + hw * .5, 2000), mix(M.wallLit, M.wall, 0.4), 0.8); const by = (a, b, u2) => lerp(a, b, ease(u2));
    // the lowest one slides along the gap to see better, then back: slow, in two moves of a 5.2 s round
    const q = ((t % 5.2) + 5.2) % 5.2, mv = q < 2.7 ? ease((q - 0.7) / 0.7) : 1 - ease((q - 3.4) / 0.8), br = (i) => Math.sin(t * 1.7 + i * 2) * 2.4, dark = (c, a) => mix(c, "#4a2f62", a); void by;
    const F = [
      { x: 566, y: 462 + br(0), k: .98, skin: dark(M.skin, .42), skinS: dark(M.skinS, .62), hair: dark(M.fhairS, .55), hairL: dark(M.fhair, .2), brow: dark(M.fhairS, .55), look: [-.1, .75], tilt: 2, seed: 4, wide: 1 },
      { x: 514, y: 688 + br(1), k: 1, skin: dark(M.skin, .34), skinS: dark(M.skinS, .56), hair: M.hair, hairL: M.sheen, brow: M.hair, look: [.05, .8], tilt: -3, bun: true, seed: 9, wide: 1.12, tear: clamp((t % 6) / 2.2) < 1 ? clamp((t % 6) / 2.2) : 0 },
      { x: 500 + 74 * mv, y: 918 + br(2) - 8 * Math.sin(Math.PI * mv), k: .97, skin: dark(M.skin, .38), skinS: dark(M.skinS, .6), hair: dark(M.ghair, .3), hairL: M.ghair, brow: dark(M.ghair, .35), look: [lerp(.5, -.4, mv), .55], tilt: lerp(-5, 5, mv), seed: 14, wide: .95, old: true, bun: true }];
    for (const f of F) { f.bl = blinkAt(t + f.seed, f.seed); pts.push([f.x, f.y]); }
    g += fill(`M330,1010C380,1000 420,1040 540,1050C660,1040 700,1000 760,1010V2050H330Z`, dark(M.gskirtD, .35)) + F.map(peep).join("") + line(`M470,1100C480,1200 470,1400 476,1700M604,1100C598,1240 612,1500 606,1800`, RE.INK, 6, .7);
    s += clip(slit, g + fill(box(L, 262, L + 26 * u, 2000), RE.INK, 0.4)); }
  // the two leaves: planks, rails; their free edges catch the light
  for (const sg of [-1, 1]) { const e = 540 + sg * hw, X0 = (d) => e + sg * d, B = (a, b, y0, y1) => box(Math.min(X0(a), X0(b)), y0, Math.max(X0(a), X0(b)), y1); let a1 = "", a2 = "", gr = ""; for (let i = 0; i < 6; i++) { const d = B(22 + i * 72 + 2, 22 + (i + 1) * 72 - 3, 262, 2040); hash(i * 3 + sg + 4) > 0.5 ? (a1 += d) : (a2 += d); for (let q = 0; q < 4; q++) { const yy = 300 + 1500 * hash(i * 9 + q * 4 + sg), xx = X0(34 + i * 72 + 44 * hash(i + q * 7)); gr += `M${r1(xx)},${r1(yy)}q${r1(j(i + q, 5))},${r1(60 + 60 * hash(q))} 0,${r1(130 + 130 * hash(q + i))}`; } }
    s += fill(a1, md) + fill(a2, mix(M.houseD, M.house, 0.28)) + line(gr, dkW, 3.4, 0.8); const rl = [342, 1010, 1640].map((y) => B(20, 452, y, y + 74)).join(""), rt = [342, 1010, 1640].map((y) => B(20, 452, y, y + 9)).join(""); s += fill(rl, M.house) + fill(rt, hi) + line(rl, RE.INK, 6);
    for (const y of [379, 1047, 1677]) for (let i = 0; i < 5; i++) s += `<circle cx="${r1(X0(58 + i * 78))}" cy="${y}" r="8.5" fill="${M.iron}" stroke="${RE.INK}" stroke-width="3"/><circle cx="${r1(X0(58 + i * 78) - 2)}" cy="${y - 3}" r="2.6" fill="${mix(M.iron, "#a9a0d8", 0.6)}"/>`;
    s += fill(B(0, 22, 262, 2040), mix(M.houseLit, E.rim, 0.45 * u + 0.1)) + fill(B(14, 22, 262, 2040), M.houseLit) + line(B(0, 22, 262, 2040), RE.INK, 6) + `<g transform="translate(${r1(X0(66))} 846)"><circle r="23" fill="${M.iron}" stroke="${RE.INK}" stroke-width="5"/><circle cy="32" r="27" fill="none" stroke="${RE.INK}" stroke-width="17"/><circle cy="32" r="27" fill="none" stroke="${mix(M.iron, "#8e86b0", 0.5)}" stroke-width="8"/></g>`; }
  // frame: posts and the beam over the door, moonlit from the right
  const fr = box(-130, -130, 78, 2040) + box(1002, -130, 1210, 2040) + box(-130, 150, 1210, 262); s += fill(fr, mix(M.house, M.houseD, 0.25)) + fill(box(-130, 150, 1210, 162) + box(66, 262, 78, 2040) + box(1002, 262, 1014, 2040), hi) + line(box(-130, 150, 1210, 262) + box(-130, 262, 78, 2040) + box(1002, 262, 1210, 2040), RE.INK, 7);
  s += fill(box(-130, -130, 1210, 150), dkW); let pl = ""; for (let i = 0; i < 8; i++) pl += box(-60 + i * 150, -130, 78 + i * 150, 132); s += fill(pl, mix(M.houseD, M.house, 0.35)) + line(pl, RE.INK, 5);
  return { s, pts, li: glow(540, 690, 620, "#ff9d3c", 0.26 * u, 1.25) };
}
function fireLight(X, at) {      // o.fire: orange from below, it breathes; the wall and the bench catch hard-edged tongues of it
  const f = clamp(X.o.fire ?? 0); if (f < 0.01) return { li: "", fr: "" }; const [x, y] = at("bowl"), k = X.view === "BOWL" ? 1.7 : X.view === "SHRINE" ? 1 : 0.6, fl = 1 + 0.09 * flick(X.t, 4), R = 620 * k * fl; let li = glow(x, y, R, "#ff7a22", 0.62 * f, 0.95) + glow(x, y - 30 * k, 250 * k * fl, "#ffc24e", 0.5 * f), fr = "", core = "";
  for (let i = 0; i < 16; i++) { const per = 1.5 + 1.3 * hash(i + 2), u = ((X.t / per + hash(i * 3.3)) % 1 + 1) % 1, h = (420 + 330 * hash(i + 7)) * k, px = x + j(i + 5, 90) * k + Math.sin(u * 5 + i) * 34 * k * u + j(i + 40, 90) * k * u, py = y - 20 * k - h * u, r = (5.4 - 3.6 * u) * Math.min(1.5, 0.6 + 0.5 * k) * Math.min(1, u * 12) * Math.min(1, (1 - u) * 5) * (0.35 + 0.65 * f); if (r < 0.4) continue; const sp = `M${r1(px - r)},${r1(py)}Q${r1(px)},${r1(py - r * 1.9)} ${r1(px + r)},${r1(py)}Q${r1(px)},${r1(py + r * 1.5)} ${r1(px - r)},${r1(py)}Z`; fr += sp; if (i % 2) core += sp; }
  return { li, fr: fill(fr, E.ember) + fill(core, E.emberCore) };
}
function anchors(X) {
  const { c, view, o } = X, z = c.zd, sill = DOOR.sill, zb = z ? z + ROOM.d : 0, P = {}, add = (nm, x, h, Z) => { const q = c.p(x, h, Z); q.s = c.s(Z); P[nm] = q; }, px = (nm, x, y, s) => { const q = [x, y]; q.s = s; P[nm] = q; };
  if (view === "STREET" || view === "WALKOFF") { LANTERNS[view].forEach((l, i) => add("lantern" + i, l[0], l[1], l[2])); px("vp", c.vx, c.vy, 1); if (view === "STREET") px("moon", 861, 361, 1); else px("rim", 540, 1920, 1); return P; }
  if (view === "CRACK") { px("crack", 540, 760, 17); (X.eyes ?? []).forEach(([x, y], i) => px("eyes" + i, x, y, 17)); return P; }
  const u = clamp(o.doors ?? 1), a = u * 100 * Math.PI / 180; add("door", 0, 120, z); add("sill", 0, sill, z); add("lintel", 0, DOOR.h + DOOR.lintel / 2, z); add("stones", 0, 0, z * .62); add("portrait", 0, 206, zb); add("candleL", -78, 122, zb - 46); add("candleR", 78, 122, zb - 46); add("altar", 0, 92, zb - 46); add("smoke", 0, 140, zb - 46);
  for (const [nm, sg] of [["ringL", -1], ["ringR", 1]]) add(nm, sg * (DOOR.w - 52 * Math.cos(a)), 119, z + 5 + 52 * Math.sin(a));
  if (view === "SHRINE") { add("seat", 0, 62, 154); const q = bowlSide(X); add("bowl", 33 * q, 64, 150); add("house", -36 * q, 64, 150); add("shoes", -21 * q, 63, 148); }
  else if (view === "BOWL") { px("bowl", 540, 1610, 26); px("house", 540, 1330, 26); px("shoes", 210, 1610, 22); }
  else { add("seat", 0, sill + 48, z + 70); add("bowl", 40, sill, z + 60); add("house", -40, sill, z + 66); add("shoes", -26, sill, z + 52); }
  return P;
}
const c0 = (v) => ["DOORS", "SHRINE", "LANETWO", "BOWL"].includes(v);
export function lane(view, t = 0, o = {}) {
  const X = context(view, t, o); let back = "", front = "", light = "";
  if (view === "STREET" || view === "WALKOFF") { const S = street(X, view === "WALKOFF" ? { sky: { moon: [0, 0, 0], clouds: [[300, 120, 170, 16], [620, 210, 150, 13], [820, 90, 120, 12], [520, 420, 90, 9]] } } : {}); back = S.s; light = S.li; }
  if (c0(view)) { const S = doorSet(X); back = S.s; light = S.li; }
  if (view === "CRACK") { const S = crackSet(X); back = S.s; light = S.li; X.eyes = S.pts; }
  const A = anchors(X), at = (nm) => { if (!A[nm]) throw new Error(`red envelope lane ${view}: no place "${nm}" (have ${Object.keys(A).join(", ")})`); return A[nm]; };
  if (A.bowl) { const f = fireLight(X, at); light += f.li; front += f.fr; }
  const rimFrom = view === "STREET" ? { x: 861, y: 361, col: E.laneRim, a: 0.9 } : view === "WALKOFF" ? { x: 540, y: 2200, col: E.rim, a: 1 } : view === "CRACK" ? { x: 540, y: 690, col: E.rim, a: 0.5 } : o.fire > 0.3 ? { x: A.bowl[0], y: A.bowl[1], col: E.halo, a: clamp(o.fire) } : { x: A.door[0], y: A.door[1], col: E.rim, a: clamp(o.doors ?? 1) };
  return { back, front, light, at, places: Object.keys(A), rimFrom };
}
const SPOT = ([x, y, k]) => [x, Math.round(y + 6 * k), k], LMOOD = { STREET: "lane", CRACK: "lane", WALKOFF: "lane" };
export const LANE_SET = {
  id: "red-envelope-lane", video: "red-envelope", country: "Taiwan", look: RE,
  what: "an old Taiwanese lantern lane at night: violet timber houses with tiled eaves, moon-blue tile ends and lit lattice windows, amber paper lanterns on brackets that sway and stand on their heads in wet paving stones, a big cratered moon; and one family's open door: plank double doors with iron rings that open 0..1, a carved peony lintel under a white mourning cloth, behind it a warm room with an altar table (candles, fruit, incense smoke, folded paper flowers), an empty oval frame and a dark wood chair; a dark shop front with a door open a hand and three faces peeping out",
  tags: ["exterior", "night", "lane", "street", "alley", "lantern", "moon", "doorway", "door", "altar", "shrine", "candle", "incense", "fire", "mourning", "eyes", "peeping", "wet stones", "taiwan", "china", "asia", "folklore", "horror"],
  views: Object.fromEntries(VIEW_NAMES.map((v) => [v, { what: RP.VIEWS[v].what, people: Object.values(RP.VIEWS[v].people).map(SPOT) }])),
  draw(view, t = 0, o = {}) { RE.resetIds(); RE.mood(o?.mood ?? LMOOD[view] ?? "door"); const L = lane(view, t, o ?? {}); return RE.defs() + L.back + L.front + L.light + RE.grade() + RE.vignette() + RE.grain(o?.seed ?? 7); },
};

// Legend channel, "The Sandman" (Germany; the nanny's tale in E.T.A. Hoffmann, 1816): the designs, code-drawn. World sets use
// the legend.mjs projection (metres, X right, Y up, Z into the picture; camera c = { x, y, z, f?, h0? }), so the hosts
// L.kid (= the boy) and L.keeper (= Oma) stand in them unchanged. Figures and props: local cm, feet at 0, up = -y.
// Close-ups are 2D screen space (1080 x 1920). Hand-made: every wobble, grain and plank is seeded with hash(); no
// Math.random, no clock. Painted light is hand-cut flat blobs in screen blend, never a smooth glow. No lettering anywhere.
// The SAND is always the brightest, warmest thing on a blue-black frame (C.sandHi core): draw the *.light layers LAST.
//
// FRAME ORDER (world shot):  resetIds() -> defs()  room.back  room.inDoor(sandman.svg)  room.mid  kid  room.front(duvet)
//                            keeper  room.light  sandFlow.light / sandman.light  vignette()
//
// BASICS    defs()  resetIds()  vignette(a)  C = palette  ROOM = spots { bed, kid, oma, kneel, door, hall, clock, lamp }
//           stream(pts, w, t, o)    a glowing sand thread through screen points; o { a, seed, grains, speed }
//           grains(x, y, r, cnt, seed, a)  loose glowing grains in a patch;  pile(x, y, w, h, seed, a)  a little mound
// CAST      sandman(c, st, t)       st { X, Z | p {x,y,s}, dir 1|-1, pose "stand"|"step"|"throw"|"kneel"|"lean", amt 0..1 (blend
//                                   from stand), walk (phase, any pose), bulge 0..1 (the sack moves), spill 0..1 (sand from the
//                                   seam), throwU 0..1 (the handful flies), talk, eye 0..1 (pale eye glint), silhouette 0..1,
//                                   rim 0..1 (moon edge on the silhouette), rimSide -1|1, silCol }
//                                   -> { svg, light, hand {x,y}, head {x,y}, sack {x,y}, p }
// SETS      stairs(t, o)            2D: dark cottage staircase from below, moon window at the top. o { shadow 0..1, moon 0..1 }
//                                   -> { back, light, top {x,y,s}, stepP(i 0..11) } (pass top/stepP as sandman st.p)
//           boot(t, o)              2D close: his boot on a step. o { press 0..1, spill 0..1 } -> { svg, light }
//           cottage(c, t, o)        Oma's Fachwerk bedroom. o { lamp 0..1, dark 0..1, dawn 0..1, door 0..1 (ajar), gap 0..1 (light
//                                   under the door), feet (null | -1..1 shadow of feet passing), hall 0..1, tuck 0..1 (duvet up
//                                   to the chin; sink the kid with hop -34), strike 0..1 (clock) }
//                                   -> { back, inDoor(svg, lit), mid, front (bed side + duvet), light, doorP, gapP, clockP }
//                                   backlit doorway POV: draw inDoor(sandman.svg, lit 0..1) AFTER room.light (moon-lit hall behind him)
//           cottageOutside(t, o)    2D: the cottage in snow, one warm window. o { glow 0..1 }
//           sandFlow(c, t, o)       o { from {X,Z}, to {X,Z}, amount 0..1, reach 0..1, width m } -> { light, head {x,y} }
//           clock(p, o)             Black Forest wall clock, hands at nine, no numerals. p {x,y,s}; o { swing (phase), strike 0..1 }
// CLOSE 2D  pillowClose(t, o)       FRAME 0. o { flow 0..1, lash 0..1 (grains on the lashes), twitch 0..1, push 0..1 }
//           eyesClose(t, o)         the boy's closed eyes. o { squeeze, crack (his left eye opens a slit), sand 0..1 (on the lids),
//                                   pour 0..1 (sand pours over the face), tear, twitch, dark 0..1 } -> { svg, light, lidL, lidR }
//           thumb(o)                o { x, y (tip), rot deg (0 = from the right, 58 = from the lower right, default), s, press 0..1 } -> { svg, tip }
//           whisperFace(t, o)       his face at the boy's ear. o { talk 0..1, eye 0..1, near 0..1 }
//           sackDrop(t, o)          o { u 0..1 (falls + lands), puff 0..1, bulge 0..1 } -> { svg, light }
// LORE      tale(t, o)              paper-silhouette panels. o { scene "a"|"b"|"c", u 0..1 }
//           moonNest(o)             o { x, y, s, open 0..1 (beaks), reach 0..1, t, paper (true = silhouette colours) }
// AFTER     morning(t, o)           o { view "pillow" | "dents" }
//           grownUp(t, o)           o { rub 0..1 (finger at the eye corner), show 0..1 (looks at the grains on his fingertip), blink }
//           flatDoor(t, o)          o { gap 0..1, grain 0..1 (rolls in), feet null | -1..1 } -> { svg, light }
import { W, H, INK, P, n, lerp, clamp, ease, hash, mix, limb, eye, defs as baseDefs } from "./legend.mjs";

const NEAR = 0.3, TAU = Math.PI * 2;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const poly = (a, fill, extra = "") => `<polygon points="${a.map(pt).join(" ")}" fill="${fill}" ${extra}/>`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const op = (v) => Math.round(clamp(v) * 100) / 100;
const Q = (c, a) => a.map(([X, Y, Z]) => P(c, X, Y, Math.max(c.z + NEAR, Z)));
const INKS = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect width="${W}" height="${H}" fill="${fill}" ${extra}/>`;
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
// painted light: nested hand-cut flat shapes, screen blend
function lightBlobs(x, y, radii, col, alphas, seed, squash = 1) {
  return radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
}
let UID = 0;
export function resetIds() { UID = 0; }

export const C = {
  night0: "#04060f", night1: "#0a1024", night2: "#16223f", night3: "#263860", moon: "#bcd0f0", moonHi: "#eef2e0",
  sand: "#ffc94a", sandHi: "#fff4c2", sandLo: "#e8881a", amber: "#ffb050",
  coat: "#737a88", coatS: "#525867", coatL: "#8e95a2", skinG: "#9aa1ad", skinGS: "#6c7280", hairG: "#d5d8dc",
  sack: "#927f5c", sackS: "#6a5a40", boot: "#1d1a22", paper: "#f3b660", paperD: "#1d0f0b",
  skin: "#f3cdb0", skinS: "#e2b89c", hair: "#1d1829", pink: "#e8476a", pinkS: "#bd2f50",
  wood: "#6e4a2c", woodS: "#4a2f1c", plaster: "#e9dcc4", plasterS: "#cdbb9c",
};
export function defs() {
  return baseDefs("night") + `<defs><filter id="sm-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
}
// the lantern's warm spill (flat hand-cut blobs, screen), centred on the jar; k = the figure's scale (p.s / 100)
export const warmSpill = (x, y, k, a = 1, seed = 1) => lightBlobs(x, y, [250 * k, 150 * k, 70 * k], C.amber, [0.1 * a, 0.14 * a, 0.2 * a], 640 + seed, 0.9);
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#vig)" opacity="${op(a)}"/>`;

// ================================================================= sand
const along = (pts, u) => { const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i; return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) }; };
const curve = (pts) => { let d = `M${pt(pts[0])}`; for (let i = 1; i < pts.length - 1; i++) d += ` Q${pt(pts[i])} ${pt({ x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 })}`; return d + ` L${pt(pts[pts.length - 1])}`; };
const grain = (x, y, r, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.6)}" fill="${C.sand}" opacity="${op(0.3 * a)}" ${SCR}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.sandHi}" opacity="${op(a)}"/>`;
export function stream(pts, w, t = 0, o = {}) {
  const a = o.a ?? 1, seed = o.seed ?? 1, cnt = o.grains ?? 40, sp = o.speed ?? 0.5, d = curve(pts), core = o.core ?? 1, gsz = o.gsz ?? 1, dash = o.dash ? `stroke-dasharray="${o.dash}"` : "";
  if (a < 0.01) return "";
  const st = (col, k, al, bl = "") => `<path d="${d}" stroke="${col}" stroke-width="${n(w * k)}" opacity="${op(al * a)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${bl}/>`;
  let s = st(C.sandLo, 4.2, 0.2 * (o.halo ?? 1), SCR) + st(C.sand, 1.9, 0.6 * core, SCR + " " + dash) + st(C.sandHi, 0.7, core, dash);
  for (let i = 0; i < cnt; i++) {
    const u = (hash(seed + i * 1.7) + t * sp * (0.6 + hash(seed + i * 3.3))) % 1, q = along(pts, u);
    s += grain(q.x + jit(seed + i * 7.1, w * 1.7), q.y + jit(seed + i * 9.3, w * 1.7), gsz * w * (0.14 + 0.2 * hash(seed + i * 5.9)), a * (0.6 + 0.4 * hash(seed + i)));
  }
  return s;
}
export function grains(x, y, r, cnt, seed = 1, a = 1, gr = 3) {
  let s = "";
  for (let i = 0; i < cnt; i++) { const an = hash(seed + i * 2.3) * TAU, rr = Math.sqrt(hash(seed + i * 4.1)) * r; s += grain(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.45, gr * (0.5 + hash(seed + i * 6.7)), a); }
  return s;
}
export function pile(x, y, w, h, seed = 1, a = 1) {
  if (a < 0.01 || w < 0.5) return "";
  return lightBlobs(x, y - h * 0.4, [w * 2.2, w * 1.3], C.sand, [0.1 * a, 0.16 * a], seed + 50, 0.5)
    + `<path d="M${n(x - w)},${n(y)} Q${n(x - w * 0.45)},${n(y - h * 1.15)} ${n(x)},${n(y - h)} Q${n(x + w * 0.5)},${n(y - h * 1.1)} ${n(x + w)},${n(y)} Z" fill="${C.sand}" opacity="${op(a)}"/>`
    + `<path d="M${n(x - w * 0.5)},${n(y - h * 0.45)} Q${n(x - w * 0.2)},${n(y - h * 1.02)} ${n(x + w * 0.1)},${n(y - h * 0.9)} Q${n(x)},${n(y - h * 0.5)} ${n(x - w * 0.5)},${n(y - h * 0.45)} Z" fill="${C.sandHi}" opacity="${op(a)}"/>`
    + grains(x, y, w * 1.5, 10, seed, a, Math.max(1.2, h * 0.12));
}
const glow = (x, y, r, a, seed = 3) => lightBlobs(x, y, [r, r * 0.6, r * 0.3], C.sand, [0.08 * a, 0.14 * a, 0.26 * a], seed);

// sand hissing in under a door and curling over the floorboards toward the bed (world floor, all light)
export function sandFlow(c, t = 0, o = {}) {
  const A = o.from || { X: ROOM.door.X, Z: ROOM.back }, B = o.to || { X: -0.6, Z: 4.2 }, am0 = o.amount ?? 1, settle = clamp(o.settle || 0), am = am0 * (1 - settle * 0.85), reach = clamp(o.reach ?? 1), wd = (o.width ?? 0.22) * (0.4 + 0.6 * am);
  if (am < 0.01 || reach < 0.01) return { light: "", head: P(c, A.X, 0, A.Z) };
  const dx = B.X - A.X, dz = B.Z - A.Z, len = Math.hypot(dx, dz) || 1, px = -dz / len, pz = dx / len;
  const at = (v, off = 0, ph = 0) => { const k = Math.sin(v * TAU * 1.2 + 0.5 + ph) * 0.3 * Math.sin(Math.min(1, v * 1.4) * Math.PI * 0.5) * (1 - v * 0.35) + Math.sin(t * 1.3 + v * 6 + ph) * 0.025 + off; return [A.X + dx * v + px * k, A.Z + dz * v + pz * k]; };
  const ribbon = (k, ph = 0, r1 = reach, offK = 0) => {
    const Lp = [], Rp = [], N = 22;
    for (let i = 0; i <= N; i++) {
      const v = r1 * i / N, tp = Math.min(1, (r1 - v) / 0.14 + 0.06) * (0.7 + 0.3 * Math.sin(v * 17 + ph * 3)), w = wd * k * tp / 2, [X, Z] = at(v, offK, ph), [X2, Z2] = at(v + 0.01, offK, ph);
      const tl = Math.hypot(X2 - X, Z2 - Z) || 1, nx = -(Z2 - Z) / tl, nz = (X2 - X) / tl;
      Lp.push(P(c, X + nx * w, 0.005, Math.max(c.z + NEAR, Z + nz * w))); Rp.unshift(P(c, X - nx * w, 0.005, Math.max(c.z + NEAR, Z - nz * w)));
    }
    return `M${[...Lp, ...Rp].map(pt).join(" L")} Z`;
  };
  const centre = Array.from({ length: 23 }, (_, i) => { const [X, Z] = at(reach * i / 22); return P(c, X, 0.01, Math.max(c.z + NEAR, Z)); });
  const d0 = P(c, A.X, 0, A.Z), hd = centre[centre.length - 1], amr = am * (1 - settle);
  let L = `<path d="${ribbon(3.2)}" fill="${C.sandLo}" opacity="${op(0.2 * amr)}" ${SCR}/><path d="${ribbon(1.8)}" fill="${C.sand}" opacity="${op(0.3 * amr)}" ${SCR}/>`;
  L += `<path d="${ribbon(0.5, 1.7, reach * 0.8, 0.13)}" fill="${C.sand}" opacity="${op(0.8 * amr)}"/><path d="${ribbon(0.4, 3.9, reach * 0.62, -0.12)}" fill="${C.sand}" opacity="${op(0.8 * amr)}"/>`;
  L += `<path d="${ribbon(1)}" fill="${C.sand}" opacity="${op(0.95 * amr)}"/><path d="${ribbon(0.42, 0.4)}" fill="${C.sandHi}" opacity="${op(amr)}"/>`;
  L += glow(d0.x, d0.y, 0.55 * d0.s * (0.25 + 0.75 * am), am * am, 71) + glow(hd.x, hd.y, 0.3 * hd.s * (0.4 + 0.6 * am), am * am, 73);
  for (let i = 0; i < Math.ceil(70 * am * am); i++) {
    const u = (hash(i * 1.9 + 4) + t * 0.22 * (1 - settle) * (0.5 + hash(i * 3.1))) % 1, q = along(centre, u), k = lerp(d0.s, hd.s, u) * wd;
    L += grain(q.x + jit(i * 7.7, k * 1.3), q.y + jit(i * 5.3, k * 0.3), k * (0.02 + 0.035 * hash(i * 8.1)), am);
  }
  // when the door shuts the ribbon breaks up: static specks of floor grit stay behind
  if (settle > 0.01) for (let i = 0; i < 44; i++) { const u = hash(i * 2.7 + 9) * reach, q = along(centre, u), k = lerp(d0.s, hd.s, u) * wd; L += grain(q.x + jit(i * 4.1, k * 1.5), q.y + jit(i * 6.3, k * 0.35), Math.max(1.4, k * (0.025 + 0.03 * hash(i * 8.9))), settle * (0.55 + 0.4 * hash(i * 1.3))); }
  return { light: L, svg: "", head: hd };
}

// ================================================================= the Sandman
const POSE = {
  stand: { hip: 104, lean: 5, head: 10, el: [4, 36], hd: [7, 74], spread: 0.13 },
  step: { hip: 103, lean: 9, head: 12, el: [2, 36], hd: [8, 73], spread: 0.13 },
  throw: { hip: 104, lean: -4, head: 2, el: [24, -4], hd: [50, -24], spread: 0.42 },
  kneel: { hip: 50, lean: 22, head: 20, el: [24, 22], hd: [50, 34], spread: 0.2 },
  lean: { hip: 96, lean: 50, head: 24, el: [18, 34], hd: [34, 60], spread: 0.16 },
};
export function sandman(c, st, t = 0) {
  const p = st.p || P(c, st.X, st.Y || 0, st.Z), dir = st.dir ?? 1, k = p.s / 100, A = POSE.stand, B = POSE[st.pose || "stand"] || A, am = st.amt ?? 1;
  const mixv = (key) => Array.isArray(A[key]) ? A[key].map((v, i) => lerp(v, B[key][i], am)) : lerp(A[key], B[key], am);
  const q = { hip: mixv("hip"), lean: st.leanO ?? mixv("lean"), head: mixv("head"), el: mixv("el"), hd: mixv("hd"), spread: mixv("spread") };
  const ph = st.walk, sw = ph == null ? 0 : Math.sin(ph * TAU), bob = ph == null ? 0 : Math.abs(Math.cos(ph * TAU)) * 2.5, kn = clamp((104 - q.hip) / 54);
  const breath = Math.sin(t * 1.6) * 0.6, la = q.lean * Math.PI / 180;
  const hip = [0, -q.hip + bob], sh = [hip[0] + 74 * Math.sin(la), hip[1] - 74 * Math.cos(la) + breath];
  const ha = la + q.head * Math.PI / 180, hc = [sh[0] + 3 + 25 * Math.sin(ha), sh[1] - 25 * Math.cos(ha)];
  const rot0 = (st.rot || 0) * Math.PI / 180, cr0 = Math.cos(rot0), sr0 = Math.sin(rot0), S = (x, y) => { const X = dir * x * k, Y = y * k; return { x: p.x + X * cr0 - Y * sr0, y: p.y + X * sr0 + Y * cr0 }; };
  const bulge = st.bulge || 0, spill = st.spill || 0;
  // boots
  const bootD = `M-6,-11 L4,-11 L5,-5 Q14,-5 15,0 L-7,0 Z`;
  const bx1 = lerp(-8 - sw * 11, -54, kn), bx2 = 6 + sw * 11;
  let g = `<g transform="translate(${n(bx1)},${n(-Math.max(0, -sw) * 5 - kn * 3)}) rotate(${n(kn * 72)})"><path d="${bootD}" fill="${C.boot}"/></g><g transform="translate(${n(bx2)},${n(-Math.max(0, sw) * 5)})"><path d="${bootD}" fill="${C.boot}"/><path d="M-6,-2 L15,-2" stroke="#3a3440" stroke-width="0.8"/></g>`;
  const g0 = g; g = "";
  // the sack on his back (behind the coat), its neck over the shoulder to the far hand
  const sc = [sh[0] - 36, sh[1] + 36 + kn * -4], grip = [sh[0] + 7, sh[1] + 8], b0 = st.sackSep ? 2.7 : 2.4 + Math.sin(t * 3.1) * 0.9, b1 = st.sackSep ? 4.3 : 4.6 + Math.sin(t * 2.3 + 1) * 0.7, bK = st.sackSep ? 2.6 : 1;
  const sackPts = Array.from({ length: 16 }, (_, i) => {
    const an = i / 16 * TAU, dA = (a0) => { let d = Math.abs(an - a0) % TAU; if (d > Math.PI) d = TAU - d; return Math.exp(-d * d / 0.16); };
    const r = 1 + jit(i * 3.7 + 11, 0.1) + bulge * bK * (0.42 * dA(b0) + 0.26 * dA(b1)) + 0.14 * dA(Math.PI / 2);
    return { x: sc[0] + Math.cos(an) * 29 * r, y: sc[1] + Math.sin(an) * 41 * r };
  });
  const seam = [sc[0] - 5, sc[1] + 45];
  g += limb([[sh[0] + 2, sh[1] + 3], [sh[0] + 13, sh[1] + 17], grip], 7.5, C.coatS);
  g += `<path d="M${n(sc[0] + 6)},${n(sc[1] - 38)} Q${n(sh[0] - 6)},${n(sh[1] - 9)} ${n(grip[0])},${n(grip[1])}" stroke="${INK}" stroke-width="10.4" fill="none" stroke-linecap="round"/><path d="M${n(sc[0] + 6)},${n(sc[1] - 38)} Q${n(sh[0] - 6)},${n(sh[1] - 9)} ${n(grip[0])},${n(grip[1])}" stroke="${C.sack}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  g += `<path d="${blob(sackPts)}" fill="${C.sack}"/><path d="M${n(sc[0] - 27)},${n(sc[1] - 8)} Q${n(sc[0] - 30)},${n(sc[1] + 30)} ${n(sc[0] - 6)},${n(sc[1] + 44)} Q${n(sc[0] - 16)},${n(sc[1] + 14)} ${n(sc[0] - 14)},${n(sc[1] - 30)} Q${n(sc[0] - 24)},${n(sc[1] - 24)} ${n(sc[0] - 27)},${n(sc[1] - 8)} Z" fill="${C.sackS}" stroke="none" opacity="0.8"/>`;
  g += `<path d="M${n(sc[0] + 2)},${n(sc[1] - 36)} Q${n(sc[0] + 8)},${n(sc[1])} ${n(seam[0])},${n(seam[1])}" stroke="${C.sackS}" stroke-width="1" fill="none" stroke-dasharray="3 2.4"/><path d="M${n(sc[0] + 6)},${n(sc[1] + 4)} l11,-2 l2,11 l-11,2 Z" fill="#a58f66"/><path d="M${n(sc[0] - 1)},${n(sc[1] - 41)} q7,-4 13,1" stroke="#3b2f22" stroke-width="2" fill="none"/>`;
  if (bulge > 0.05) g += `<path d="M${n(sc[0] + Math.cos(b0) * 30)},${n(sc[1] + Math.sin(b0) * 34)} q${n(Math.cos(b0) * 7 - 4)},${n(Math.sin(b0) * 7)} ${n(Math.cos(b0) * 9)},${n(Math.sin(b0) * 9 + 5)}" stroke="${C.sackS}" stroke-width="1.2" fill="none" opacity="${op(bulge)}"/>`;
  const gSack = g; g = "";
  // the long coat
  const hemB = [lerp(-18 - sw * 6, -56, kn), lerp(-8, -2, kn)], hemF = [lerp(15 + sw * 6, 44, kn), lerp(-8, -2, kn)];
  let hem = ""; const HN = 8;
  for (let i = 1; i < HN; i++) hem += ` L${n(lerp(hemB[0], hemF[0], i / HN))},${n(hemB[1] + (i % 2 ? 3.2 : 0) * (0.5 + hash(i + 5)))}`;
  const cB = [sh[0] - 11, sh[1] - 1], cF = [sh[0] + 9, sh[1] + 4];
  g += `<path d="M${n(cB[0])},${n(cB[1])} Q${n(hip[0] - 17)},${n((cB[1] + hip[1]) / 2)} ${n(hip[0] - 13)},${n(hip[1])} Q${n(lerp(hip[0] - 15, hemB[0], 0.6))},${n(hip[1] * 0.45)} ${n(hemB[0])},${n(hemB[1])}${hem} L${n(hemF[0])},${n(hemF[1])} Q${n(lerp(hip[0] + 13, hemF[0], 0.5))},${n(hip[1] * 0.5)} ${n(hip[0] + 11)},${n(hip[1] + 2)} Q${n(hip[0] + 13)},${n((cF[1] + hip[1]) / 2)} ${n(cF[0])},${n(cF[1])} Z" fill="${C.coat}"/>`;
  g += `<path d="M${n(cB[0])},${n(cB[1])} Q${n(hip[0] - 17)},${n((cB[1] + hip[1]) / 2)} ${n(hip[0] - 13)},${n(hip[1])} Q${n(lerp(hip[0] - 15, hemB[0], 0.6))},${n(hip[1] * 0.45)} ${n(hemB[0])},${n(hemB[1])} L${n(hemB[0] + 11)},${n(hemB[1])} Q${n(hip[0] - 3)},${n(hip[1] * 0.5)} ${n(hip[0] - 5)},${n(hip[1])} L${n(sh[0] - 4)},${n(sh[1] + 2)} Z" fill="${C.coatS}" stroke="none"/>`;
  g += `<path d="M${n(cF[0] - 4)},${n(cF[1])} Q${n(hip[0] + 8)},${n((cF[1] + hip[1]) / 2)} ${n(hip[0] + 6)},${n(hip[1])} L${n(lerp(hemF[0], hemB[0], 0.22))},${n(hemF[1])}" stroke="${C.coatS}" stroke-width="1" fill="none"/>`;
  for (let i = 0; i < 4; i++) { const u = 0.12 + i * 0.2; g += `<circle cx="${n(lerp(cF[0] - 1, hip[0] + 8.5, u * 1.25))}" cy="${n(lerp(cF[1], hip[1], u * 1.25))}" r="1.2" fill="${C.boot}"/>`; }
  // neck, high collar, head
  g += limb([[sh[0] + 1, sh[1]], [hc[0] - 3, hc[1] + 13]], 5, C.skinGS);
  g += `<path d="M${n(sh[0] - 12)},${n(sh[1] + 2)} L${n(sh[0] - 9)},${n(sh[1] - 15)} L${n(sh[0] + 5)},${n(sh[1] - 7)} L${n(sh[0] + 10)},${n(sh[1] + 5)} Z" fill="${C.coatL}"/>`;
  const talk = st.talk || 0;
  g += `<g transform="translate(${n(hc[0])},${n(hc[1])}) rotate(${n(q.lean * 0.55 + q.head * 0.5)})">
    <path d="M-7,-12 q-8,12 -5,30 M-8,-7 q-7,10 -3,22 M-5,-16 q-10,12 -9,30" stroke="${C.hairG}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    <path d="M-9,-3 C-11,-21 5,-24 9,-11 L10,-4 Q10.5,-2 12,0 L18.5,8 Q19,10.4 16,10 L12.5,9.5 L12,12.5 L10.5,13.3 L11,${n(16 + talk * 1.5)} Q10,${n(21 + talk * 2)} 5,${n(21.5 + talk * 2)} Q0,21 -3,15 Q-8,10 -9,-3 Z" fill="${C.skinG}"/>
    <path d="M-9,-3 C-11,-21 5,-24 3,-20 Q-4,-8 -1,17 Q-8,10 -9,-3 Z" fill="${C.skinGS}" stroke="none"/>
    <path d="M-5,-2 q-4.5,0 -3.5,7 q1,4 3.5,1.5 Z" fill="${C.skinG}"/>
    <ellipse cx="7" cy="1.2" rx="3.7" ry="2.7" fill="#3a3f4c" stroke="none"/><path d="M3.6,0.6 Q7,-1.8 10.8,1" stroke="${INK}" stroke-width="0.9" fill="none"/>
    <circle cx="7.8" cy="1.5" r="1.15" fill="#e8eed0" stroke="none"/><circle cx="8.1" cy="1.5" r="0.4" fill="${INK}" stroke="none"/>
    <path d="M3.5,-3.6 L11.2,-2.4" stroke="${C.hairG}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M4,8 Q6.2,12 4.2,16" stroke="${C.skinGS}" stroke-width="0.9" fill="none"/><path d="M12.5,9.5 Q14,8 15.5,9.6" stroke="${C.skinGS}" stroke-width="0.6" fill="none"/>
    ${talk > 0.12 ? `<path d="M10.6,13.3 L5,13.8 Q7,${n(15.5 + talk * 2.6)} 10.9,${n(14.8 + talk * 1.6)} Z" fill="#23202c"/>` : `<path d="M10.5,13.3 Q8,14.4 5,13.6" stroke="${INK}" stroke-width="0.8" fill="none"/>`}
  </g>`;
  // the near arm and the long fingers
  const s2 = [sh[0] - 1, sh[1] + 6]; let el = [s2[0] + q.el[0], s2[1] + q.el[1]], hd = [s2[0] + q.hd[0], s2[1] + q.hd[1]];
  if (st.handT) {
    // the hand is planted on a screen point (a rung): two-bone arm solved to it, elbow below the line
    const A1 = 24.3, B1 = 32.8, dx0 = st.handT.x - p.x, dy0 = st.handT.y - p.y, tl = [(dx0 * cr0 + dy0 * sr0) / (dir * k), (-dx0 * sr0 + dy0 * cr0) / k], vx = tl[0] - s2[0], vy = tl[1] - s2[1], d0 = Math.hypot(vx, vy) || 1, d = Math.min(d0, A1 + B1 - 0.5), ux = vx / d0, uy = vy / d0;
    const xx = (d * d + A1 * A1 - B1 * B1) / (2 * d), hh = Math.sqrt(Math.max(0, A1 * A1 - xx * xx)); let px = -uy, py = ux; if (py < 0) { px = -px; py = -py; }
    hd = [s2[0] + ux * d, s2[1] + uy * d]; el = [s2[0] + ux * xx + px * hh, s2[1] + uy * xx + py * hh];
  }
  const fa = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
  g += limb([s2, el, hd], 8.5, C.coat, C.coatS) + `<path d="M${n(hd[0] - 4.5 * Math.sin(fa))},${n(hd[1] + 4.5 * Math.cos(fa))} L${n(hd[0] + 4.5 * Math.sin(fa))},${n(hd[1] - 4.5 * Math.cos(fa))}" stroke="${C.coatS}" stroke-width="2.4" stroke-linecap="round"/>`;
  let tip = hd;
  for (let i = 0; i < 5; i++) {
    const th = i === 4, ang = th ? fa - 0.85 - q.spread : fa + (i - 1.5) * q.spread, L1 = th ? 6 : 8.5 + (i === 1 || i === 2 ? 1.5 : 0), curl = th ? 0.3 : 0.25 + 0.2 * Math.sin(t * 1.1 + i) * (1 - am * 0.5);
    const b = [hd[0] + 2.5 * Math.cos(fa), hd[1] + 2.5 * Math.sin(fa)], m = [b[0] + L1 * Math.cos(ang), b[1] + L1 * Math.sin(ang)], e = [m[0] + L1 * Math.cos(ang + curl), m[1] + L1 * Math.sin(ang + curl)];
    g += limb([b, m, e], 1.9, C.skinG); if (i === 1) tip = e;
  }
  const silA = st.silhouette || 0, id = `sm${UID++}`, rim = st.rim ?? 0, rs = st.rimSide ?? -1;
  const mkF = (fid, col, rimCol, a) => `<filter id="${fid}" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB"><feFlood flood-color="${col}" flood-opacity="${op(a)}" result="f"/><feComposite in="f" in2="SourceAlpha" operator="in" result="fc"/><feOffset in="SourceAlpha" dx="${n(-rs * 4)}" dy="2" result="off"/><feComposite in="SourceAlpha" in2="off" operator="out" result="edge"/><feFlood flood-color="${rimCol}" flood-opacity="${op(rim * 0.8)}" result="rf"/><feComposite in="rf" in2="edge" operator="in" result="rimc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="fc"/><feMergeNode in="rimc"/></feMerge></filter>`;
  const wrapG = (body, fid) => `<g ${fid ? `filter="url(#${fid})"` : ""}><g class="ol" transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(st.rot || 0)}) scale(${n(dir * k * 100) / 100},${n(k * 100) / 100})">${body}</g></g>`;
  let svg;
  if (silA > 0.01 && st.sackSep) {
    // man and sack are two separate silhouettes with their own edge light, so the sack reads (and bulges) against the coat
    svg = mkF(id, st.silCol || "#05070f", C.moon, silA) + mkF(id + "s", st.sackCol || "#2b2217", st.sackRim || "#e6c98a", silA) + wrapG(g0, id) + wrapG(gSack, id + "s") + wrapG(g, id);
  } else {
    g = g0 + gSack + g;
    svg = (silA > 0.01 ? mkF(id, st.silCol || "#05070f", C.moon, silA) : "") + wrapG(g, silA > 0.01 ? id : null);
  }
  // light: the pale eye, the sand from the seam, the thrown handful
  let L = "";
  const hrot = (q.lean * 0.55 + q.head * 0.5) * Math.PI / 180, eL = [hc[0] + 7.8 * Math.cos(hrot) - 1.5 * Math.sin(hrot), hc[1] + 7.8 * Math.sin(hrot) + 1.5 * Math.cos(hrot)], eS = S(eL[0], eL[1]);
  if ((st.eye || 0) > 0.01) L += `<circle cx="${n(eS.x)}" cy="${n(eS.y)}" r="${n(3.2 * k)}" fill="${C.moon}" opacity="${op(0.35 * st.eye)}" ${SCR}/><circle cx="${n(eS.x)}" cy="${n(eS.y)}" r="${n(1.2 * k)}" fill="${C.moonHi}" opacity="${op(st.eye)}"/>`;
  if (spill > 0.01) {
    const a0 = S(seam[0], seam[1]), gr = S(seam[0] - 3, -1), pts = [a0, { x: lerp(a0.x, gr.x, 0.4) + Math.sin(t * 5) * 1.5 * k, y: lerp(a0.y, gr.y, 0.4) }, { x: gr.x + Math.sin(t * 4 + 1) * 2 * k, y: lerp(a0.y, gr.y, 0.8) }, gr];
    L += stream(pts, 1.5 * k * (0.5 + 0.5 * spill), t, { a: spill, seed: 23, grains: 16, speed: 1.6 }) + pile(gr.x, gr.y + k, 9 * k * spill, 3.2 * k * spill, 29, spill);
  }
  const tu = st.throwU;
  if (tu != null && tu > 0.001 && tu < 1) {
    const o0 = S(tip[0], tip[1]), fade = Math.sqrt(1 - tu);
    L += glow(o0.x + dir * Math.cos(fa) * 40 * tu * k, o0.y + Math.sin(fa) * 40 * tu * k, (14 + 46 * tu) * k, fade, 37);
    for (let i = 0; i < 80; i++) {
      const an = fa + jit(i * 3.3 + 2, 0.5), v = (50 + 110 * hash(i * 5.1)) * tu, x = tip[0] + Math.cos(an) * v, y = tip[1] + Math.sin(an) * v + 70 * tu * tu * (0.4 + hash(i * 2.9)), q2 = S(x, y);
      L += grain(q2.x, q2.y, k * (0.5 + 0.9 * hash(i * 7.3)), fade);
    }
  }
  return { svg, light: L, hand: S(tip[0], tip[1]), head: S(hc[0], hc[1]), sack: S(sc[0], sc[1]), p };
}

// ================================================================= the stairs (2D, from below) + the boot
export function stairs(t = 0, o = {}) {
  const N = 12, kx = 2.3, f = (u) => (1 - 1 / (1 + kx * u)) / (1 - 1 / (1 + kx)), yb = 1990, yt = 1090, wb = 720, wt = 205, cx = 540;
  const yy = (u) => lerp(yb, yt, f(u)), hw = (u) => lerp(wb, wt, f(u)), moonA = o.moon ?? 1;
  let s = full(C.night0);
  // the landing wall + the moon window
  s += rect(0, 0, W, yt, "#0b1228") + rect(cx - 330, 380, 660, yt - 380, "#0f1830");
  for (const x of [cx - 330, cx + 306]) s += rect(x, 380, 24, yt - 380, "#070b18");
  s += rect(cx - 330, 640, 660, 22, "#070b18") + `<path d="M${cx - 306},${yt} L${cx - 150},662 L${cx - 126},662 L${cx - 282},${yt} Z" fill="#070b18"/>`;
  const wx = cx - 112, wy = 700, ww = 224, wh = 300;
  s += rect(wx - 14, wy - 14, ww + 28, wh + 28, "#05080f") + rect(wx, wy, ww, wh, mix("#16254a", "#35508c", moonA));
  s += `<path d="M${wx + 150},${wy + 52} a44,44 0 0 1 0,88 a26,44 0 0 0 0,-88 Z" fill="${C.moonHi}" opacity="${op(0.5 + 0.5 * moonA)}"/>`;
  for (let i = 0; i < 16; i++) { const fy = (hash(i * 3.1) * wh + t * (26 + 20 * hash(i))) % wh; s += `<circle cx="${n(wx + hash(i * 7.7) * ww)}" cy="${n(wy + fy)}" r="${n(1.6 + 1.6 * hash(i + 2))}" fill="#dfe9ff" opacity="0.7"/>`; }
  s += `<path d="M${wx},${wy + wh} q40,-26 90,-16 q60,-18 ${ww - 90},16 Z" fill="#c9d8f4"/>` + rect(wx + ww / 2 - 5, wy, 10, wh, "#05080f") + rect(wx, wy + wh * 0.42, ww, 10, "#05080f") + rect(wx - 26, wy + wh, ww + 52, 18, "#05080f");
  // side walls (plaster + beams), then the flight
  for (const d of [-1, 1]) {
    s += `<path d="M${cx + d * wt},${yt} L${cx + d * wb},${yb} L${cx + d * 900},${yb} L${cx + d * 900},200 L${cx + d * wt},420 Z" fill="${d < 0 ? "#0a1022" : "#0c142a"}"/>`;
    for (const u of [0.14, 0.42, 0.74]) s += `<path d="M${n(cx + d * hw(u))},${n(yy(u))} L${n(cx + d * (hw(u) + 30 * (1 - u) + 12))},${n(yy(u))} L${n(cx + d * (hw(u) + 30 * (1 - u) + 12))},0 L${n(cx + d * hw(u))},0 Z" fill="#05080f"/>`;
  }
  for (let i = N - 1; i >= 0; i--) {
    const u0 = i / N, u1 = (i + 1) / N, y0 = yy(u0), y1 = yy(u1), yr = lerp(y0, y1, 0.74), w0 = hw(u0), w1 = hw(u1), wr = lerp(w0, w1, 0.74), lit = 0.25 + 0.75 * u0;
    s += `<path d="M${n(cx - wr)},${n(yr)} L${n(cx + wr)},${n(yr)} L${n(cx + w1)},${n(y1)} L${n(cx - w1)},${n(y1)} Z" fill="${mix("#18233f", "#3d5388", lit * moonA)}"/>`;
    s += `<path d="M${n(cx - w0)},${n(y0)} L${n(cx + w0)},${n(y0)} L${n(cx + wr)},${n(yr)} L${n(cx - wr)},${n(yr)} Z" fill="${mix("#080c1a", "#131c36", lit)}" stroke="#04060f" stroke-width="2"/>`;
    s += `<path d="M${n(cx - wr)},${n(yr)} L${n(cx + wr)},${n(yr)}" stroke="${mix("#2a3a62", "#8fa8dc", lit * moonA)}" stroke-width="${n(2 + 3 * (1 - u0))}"/>`;
    for (let j = 0; j < 4; j++) { const gx = jit(i * 9 + j, 0.8); s += `<path d="M${n(cx + gx * w0)},${n(y0 - 6)} L${n(cx + gx * wr)},${n(yr + 6)}" stroke="#04060f" stroke-width="1.6" opacity="0.6"/>`; }
  }
  // handrail on the right
  s += `<path d="M${cx + wb - 60},${yb - 420} L${cx + wt - 8},${yt - 175}" stroke="#04060f" stroke-width="22" stroke-linecap="round"/><path d="M${cx + wb - 60},${yb - 428} L${cx + wt - 8},${yt - 180}" stroke="#1d2a4c" stroke-width="5" stroke-linecap="round"/>`;
  for (const u of [0.05, 0.2, 0.38, 0.6, 0.88]) s += `<path d="M${n(cx + hw(u) - 14)},${n(yy(u))} L${n(cx + hw(u) - 14)},${n(yy(u) - lerp(420, 175, f(u)))}" stroke="#04060f" stroke-width="${n(lerp(14, 6, f(u)))}"/>`;
  const sp = (u) => ({ x: cx, y: yy(u) - (yy(u) - yy(Math.min(1, u + 1 / N))) * 0.87, s: hw(u) / wt * 196 });
  const top = { x: cx, y: yt, s: 196 };
  let L = `<path d="M${wx},${wy + wh} L${wx + ww},${wy + wh} L${cx + 520},${yb} L${cx - 420},${yb} Z" fill="${C.moon}" opacity="${op(0.1 * moonA)}" ${SCR}/>` + lightBlobs(cx + 40, wy + 150, [330, 200], C.moon, [0.07 * moonA, 0.09 * moonA], 91);
  if ((o.shadow || 0) > 0.01) L += `<path d="M${cx - 60},${yt} L${cx + 60},${yt} L${cx + 210},${yb} L${cx - 250},${yb} Z" fill="#02030a" opacity="${op(0.6 * o.shadow)}"/>`;
  return { back: s, light: L, top, stepP: (i) => sp(clamp(i / N)) };
}
export function boot(t = 0, o = {}) {
  const press = o.press ?? 1, spill = o.spill || 0, ty = 1300;
  let s = full("#070b18");
  s += rect(0, 0, W, 1196, "#0a1020"); for (let i = 0; i < 6; i++) s += `<path d="M0,${n(180 + i * 190 + jit(i, 20))} Q540,${n(190 + i * 190 + jit(i + 9, 30))} 1080,${n(170 + i * 190 + jit(i + 4, 20))}" stroke="#05070f" stroke-width="3" fill="none" opacity="0.7"/>`;
  s += `<path d="M0,1196 L1080,1176 L1080,${ty} L0,${ty} Z" fill="#2a3a62"/><path d="M0,${ty - 14} L1080,${ty - 14}" stroke="#8fa8dc" stroke-width="7"/>` + rect(0, ty, W, 30, "#04060f") + rect(0, ty + 30, W, 620, "#0d1429");
  for (let i = 0; i < 9; i++) s += `<path d="M${n(40 + i * 125 + jit(i * 5, 40))},${ty + 40} q${n(jit(i, 14))},260 ${n(jit(i + 3, 20))},560" stroke="#05070f" stroke-width="3" fill="none"/>`;
  s += `<ellipse cx="640" cy="${ty - 70}" rx="${n(420 * (0.6 + 0.4 * press))}" ry="34" fill="#02030a" opacity="0.6"/>`;
  // the boot: local 100 = sole length, drawn x7
  const lift = (1 - ease(press)) * 190, rot = (1 - ease(press)) * -11;
  s += `<g class="ol" transform="translate(190,${n(ty - 62 - lift)}) rotate(${n(rot)}) scale(7)">
    <path d="M-6,-112 L34,-112 L36,-30 Q38,-24 46,-22 L72,-18 Q98,-16 101,-2 L101,0 L-12,0 L-12,-10 Q-8,-40 -8,-112 Z" fill="#514a62"/>
    <path d="M-12,-10 Q-8,-40 -8,-112 L6,-112 Q4,-50 4,-8 L-12,-6 Z" fill="#2c2738" stroke="none"/>
    <path d="M-14,0 L103,0 L103,7 L18,7 L16,12 L-14,12 Z" fill="#0c0a10"/>
    <path d="M36,-30 Q52,-34 64,-20 M34,-52 Q22,-46 8,-52 M34,-70 Q22,-64 8,-70" stroke="#3d3746" stroke-width="1.2" fill="none"/>
    <g transform="translate(0,30)"><path d="M-8,-92 L35,-88 L35,-80 L-8,-84 Z" fill="#3a2f2a"/><rect x="20" y="-90" width="8" height="9" rx="1" fill="#6a6f7c"/></g>
    <path d="M62,-19 Q84,-20 99,-5 L101,-1 L70,-1 Z" fill="#dfe9ff" opacity="0.85" stroke="none"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${26 + i * 8.5}" cy="3.6" r="1.1" fill="#2c2634" stroke="none"/>`).join("")}
  </g>`;
  // the coat hem coming down from the top
  let hem = `M150,0 L150,${n(560 - lift)}`; for (let i = 1; i <= 9; i++) hem += ` L${n(150 + i * 62)},${n(560 - lift + (i % 2 ? 44 : 0) * (0.5 + hash(i + 1)) + Math.sin(t * 2 + i) * 4)}`;
  s += `<g transform="translate(-170,0)"><path d="${hem} L708,0 Z" fill="${C.coatS}" stroke="${INK}" stroke-width="5"/><path d="M150,0 L150,${n(560 - lift)} L260,${n(585 - lift)} L250,0 Z" fill="#3a3f4e"/></g>`;
  // the sack's hem hangs in from the top right, its seam split: the sand comes out of the seam
  s += `<g transform="translate(160,0)"><path d="M600,-20 L1100,-20 L1100,250 Q1040,350 900,340 Q760,330 690,230 Q640,150 600,-20 Z" fill="${C.sack}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M600,-20 Q640,150 690,230 Q760,330 840,338 Q740,260 720,120 Q700,40 700,-20 Z" fill="${C.sackS}" stroke="none"/><path d="M680,60 Q760,200 836,300 M846,306 Q930,296 1010,250" stroke="#3b2f22" stroke-width="7" fill="none" stroke-dasharray="22 14" stroke-linecap="round"/><path d="M826,296 Q842,330 858,298 Q842,310 826,296 Z" fill="#05070f"/></g>`;
  s += full("#2a3668", `opacity="0.3" ${MUL}`);
  let L = lightBlobs(900, 1150, [420, 240], C.moon, [0.1, 0.14], 97);
  { // rim light: the moon on the boot's edge and the step's nose
    const lift2 = (1 - ease(press)) * 190, rot2 = (1 - ease(press)) * -11;
    L += `<g transform="translate(190,${n(ty - 62 - lift2)}) rotate(${n(rot2)}) scale(7)" fill="none" stroke-linecap="round"><path d="M36,-30 Q38,-24 46,-22 L72,-18 Q98,-16 101,-2" stroke="#dbe8ff" stroke-width="1.1" opacity="0.95"/><path d="M35.4,-62 L36,-30" stroke="#a9c2ff" stroke-width="1.1" opacity="0.8"/></g>`;
    L += `<path d="M0,${ty - 14} L1080,${ty - 14}" stroke="#dbe8ff" stroke-width="9" opacity="0.9"/><path d="M0,${ty - 14} L1080,${ty - 14}" stroke="#8fa8dc" stroke-width="30" opacity="0.25" ${SCR}/>` + lightBlobs(560, ty - 30, [380, 200], C.moon, [0.07, 0.1], 99, 0.35);
  }
  if (spill > 0.01) {
    const SX = 1002, pts = [{ x: SX, y: 310 }, { x: SX + Math.sin(t * 3) * 5, y: 520 }, { x: SX - 4 + Math.sin(t * 4 + 1) * 7, y: 880 }, { x: SX, y: ty - 40 }];
    // the sand only exists on the far side of the toe and above the stair's nose: everything is clipped at the tread edge
    L += `<clipPath id="smbc"><rect x="0" y="0" width="1080" height="${ty - 14}"/></clipPath><g clip-path="url(#smbc)">` + stream(pts, 9 * (0.5 + 0.5 * spill), t, { a: spill, seed: 41, grains: 46, speed: 1.3 }) + pile(SX, ty - 26, 78 * spill, 30 * spill, 43, spill) + glow(SX, ty - 50, 150 * spill, spill, 47);
    for (let i = 0; i < 12; i++) { const u = (hash(i * 2.1) + t * 0.5) % 1; L += grain(SX + jit(i * 3, 1) * 80 * u, ty - 36 - Math.sin(u * Math.PI) * 40 * hash(i * 9), 3 + 3 * hash(i), spill * (1 - u)); }
    L += `</g>`;
  }
  return { svg: s, light: L };
}

// ================================================================= the Black Forest clock (hands at nine, no numerals)
export function clock(p, o = {}) {
  const k = p.s / 100, sw = Math.sin((o.swing || 0) * TAU) * 13, strike = o.strike || 0, hatch = o.hatch ?? (strike > 0.3 ? 1 : 0), bird = o.bird ?? hatch;
  let g = "";
  for (const [x, len] of [[-6, 38], [6, 25]]) g += `<path d="M${x},14 L${x},${14 + len}" stroke="#2a1c10" stroke-width="0.7" stroke-dasharray="1.4 1"/><path d="M${x - 2.6},${14 + len} Q${x - 3.4},${20 + len} ${x},${24 + len} Q${x + 3.4},${20 + len} ${x + 2.6},${14 + len} Z" fill="#5a3a1c"/><path d="M${x - 2.6},${17 + len} L${x + 2.6},${17 + len} M${x - 2.4},${20 + len} L${x + 2.4},${20 + len}" stroke="#2a1c10" stroke-width="0.5"/>`;
  g += `<g transform="rotate(${n(sw)},0,14)"><path d="M0,14 L0,36" stroke="#2a1c10" stroke-width="1"/><path d="M0,34 Q-4.5,39 0,45 Q4.5,39 0,34 Z" fill="#c9a24a"/></g>`;
  g += `<path d="M-14,-9 L14,-9 L14,15 Q0,19 -14,15 Z" fill="#6a4424"/>`;
  for (const d of [-1, 1]) g += `<path d="M${d * 13},12 Q${d * 25},6 ${d * 22},-6 Q${d * 28},-14 ${d * 18},-20 Q${d * 17},-10 ${d * 13},-8 Z" fill="#3d5a34"/><path d="M${d * 15},8 Q${d * 21},0 ${d * 20},-14" stroke="#2a3f24" stroke-width="0.6" fill="none"/>`;
  g += `<path d="M-20,-7 L0,-30 L20,-7 L16,-7 L0,-24 L-16,-7 Z" fill="#4a2f1c"/><path d="M-15,-8 L0,-24 L15,-8 Z" fill="#7a5230"/>`;
  g += `<path d="M-3.4,-10.5 L-3.4,-16 Q0,-19.5 3.4,-16 L3.4,-10.5 Z" fill="${hatch > 0.05 ? "#1a100a" : "#4a2f1c"}"/>`;
  if (hatch > 0.05) g += `<path d="M-3.4,-10.5 L-3.4,-16 Q-1.7,-17.8 ${n(-3.4 + 3.4 * (1 - hatch) * 0.5)},-17 L${n(-3.4 + 1.7 * (1 - hatch))},-10.5 Z" fill="#6a4424"/><path d="M3.4,-10.5 L3.4,-16 Q1.7,-17.8 ${n(3.4 - 3.4 * (1 - hatch) * 0.5)},-17 L${n(3.4 - 1.7 * (1 - hatch))},-10.5 Z" fill="#6a4424"/>`;
  if (bird > 0.05) g += `<g transform="translate(0,${n(-13 + (1 - bird) * 6)})"><ellipse cx="0" cy="0" rx="2.6" ry="2.1" fill="#efe6d0"/><path d="M-2.2,-0.4 L-5.2,${n(0.4 - 0.7 * bird)} L-2.2,1 Z" fill="#e8881a"/><path d="M-2.2,1 L-4.6,${n(1.8 + 0.7 * bird)} L-2.2,0.4 Z" fill="#c8661a"/><circle cx="-0.9" cy="-0.7" r="0.4" fill="${INK}" stroke="none"/><path d="M1.6,1.4 L4,3.4 L2.6,1.2 Z" fill="#c9b898"/></g>`;
  g += `<circle cx="0" cy="2" r="9.6" fill="#4a2f1c"/><circle cx="0" cy="2" r="8.2" fill="#f2e6c8"/>`;
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; g += `<path d="M${n(Math.sin(an) * 6.4)},${n(2 - Math.cos(an) * 6.4)} L${n(Math.sin(an) * 7.5)},${n(2 - Math.cos(an) * 7.5)}" stroke="#3a2414" stroke-width="${i % 3 ? 0.5 : 1.1}"/>`; }
  g += `<path d="M0,2 L-4.6,2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M0,2 L0,-4.6" stroke="${INK}" stroke-width="1" stroke-linecap="round"/><circle cx="0" cy="2" r="0.9" fill="#c9a24a" stroke="none"/>`;
  return `<g class="ol" transform="translate(${n(p.x)},${n(p.y)}) scale(${n(k * 100) / 100})">${g}</g>`;
}

// the cuckoo clock in close-up (hands at nine), for the strike: o { strike, hatch 0..1, bird 0..1, swing }
export function clockClose(t = 0, o = {}) {
  const sh = Math.exp(-((o.pulse ?? 0) * 8)) * 0;
  let s = full("#c9b894");
  for (let i = 0; i < 9; i++) s += `<path d="M${n(i * 140 - 30 + jit(i, 10))},0 V1920" stroke="#b09c78" stroke-width="3" opacity="0.5"/>`;
  s += rect(40, 0, 90, 1920, C.woodS, INKS) + rect(950, 0, 90, 1920, C.woodS, INKS) + rect(0, 250, W, 70, C.woodS, INKS);
  for (let i = 0; i < 12; i++) s += cut(jit(i * 3.1, 1) * 0 + 160 + hash(i * 5.3) * 760, 340 + hash(i * 7.7) * 1500, 70, 22, i * 11, "#b9a784", `opacity="0.6"`);
  s += clock({ x: 540 + sh, y: 1120, s: 2150 }, { swing: t * 0.5, strike: o.strike || 0, hatch: o.hatch, bird: o.bird });
  s += full("#2a3876", `opacity="0.8" ${MUL}`) + full("#02030a", `opacity="0.25"`);
  const L = cut(930, 520, 620, 520, 1301, C.moon, `opacity="0.07" ${SCR}`) + (o.strike > 0.1 ? full("#ffd89a", `opacity="${op(0.05 * o.strike)}" ${SCR}`) : "");
  return { svg: s, light: L };
}

// ================================================================= Oma's cottage bedroom (Fachwerk, feather duvet, snow at the window)
export const ROOM = { xw: 2.4, back: 5.2, h: 2.5, bed: { x0: -2.3, x1: -0.2, z0: 4.3, z1: 5.15, top: 0.5 }, kid: { X: -1.6, Z: 4.75 }, oma: { X: 0.3, Z: 4.2 },
  kneel: { X: -0.7, Z: 4.05 }, door: { X: 1.45, w: 0.9, h: 1.95 }, hall: { X: 1.45, Z: 5.5 }, clock: { X: 0.45, Y: 1.95 }, lamp: { X: 0.2, Y: 0.92, Z: 4.95 }, win: { X: -1.2, Y: 1.2, w: 0.9, h: 0.85 } };
export function cottage(c, t = 0, o = {}) {
  const R = ROOM, xw = R.xw, zb = R.back, h = R.h, zn = c.z + NEAR, lampA = o.lamp ?? 1, dark = o.dark || 0, dawn = o.dawn || 0, door = o.door || 0, gap = o.gap || 0, tuck = o.tuck || 0, fA = o.flame ?? lampA, dl = o.dl || 0, feetA = o.feetA ?? 1;
  const ks = P(c, 0, 0, zb).s, bwr = (x0, y0, x1, y1, fill, extra = "") => { const a = P(c, x0, y1, zb); return rect(a.x, a.y, (x1 - x0) * ks, (y1 - y0) * ks, fill, extra); };
  let s = full("#1a120e");
  s += poly(Q(c, [[-xw, h, zb], [xw, h, zb], [xw, h, zn], [-xw, h, zn]]), "#8a6240");
  for (let z = 0.8; z < zb; z += 1.1) if (z > zn) s += poly(Q(c, [[-xw, h, z], [xw, h, z], [xw, h - 0.17, z], [-xw, h - 0.17, z]]), C.woodS, INKS);
  s += poly(Q(c, [[-xw, 0, zb], [xw, 0, zb], [xw, 0, zn], [-xw, 0, zn]]), "#94643e");
  for (let x = -xw + 0.3; x < xw; x += 0.3) s += `<path d="M${pt(P(c, x, 0, zb))} L${pt(P(c, x, 0, zn))}" stroke="#63401f" stroke-width="2.2"/>`;
  for (const d of [-1, 1]) {
    s += poly(Q(c, [[d * xw, 0, zn], [d * xw, h, zn], [d * xw, h, zb], [d * xw, 0, zb]]), C.plasterS);
    s += poly(Q(c, [[d * xw, 0, zn], [d * xw, 0.14, zn], [d * xw, 0.14, zb], [d * xw, 0, zb]]), C.woodS) + poly(Q(c, [[d * xw, 1.02, zn], [d * xw, 1.14, zn], [d * xw, 1.14, zb], [d * xw, 1.02, zb]]), C.woodS);
    for (let z = 1.2; z < zb; z += 1.3) if (z > zn + 0.2) s += poly(Q(c, [[d * xw, 0, z], [d * xw, h, z], [d * xw, h, z + 0.13], [d * xw, 0, z + 0.13]]), C.woodS);
  }
  // back wall: plaster + beams, window, doorway
  s += bwr(-xw, 0, xw, h, C.plaster);
  for (let i = 0; i < 14; i++) s += cut(P(c, jit(i * 3.3, xw), 0, zb).x, P(c, 0, 0.3 + hash(i * 5.1) * 2, zb).y, 0.2 * ks, 0.08 * ks, i * 7, "#dccdb0", `opacity="0.6"`);
  const DX0 = R.door.X - R.door.w / 2, DX1 = R.door.X + R.door.w / 2, DH = R.door.h, d0 = P(c, DX0, DH, zb), d1 = P(c, DX1, 0, zb);
  s += rect(d0.x, d0.y, d1.x - d0.x, d1.y - d0.y, mix(C.night0, "#3a5590", o.hall ?? 0.5));
  { const hf = Q(c, [[DX0, 0, zb], [DX1, 0, zb], [DX1 + 0.1, 0, zb + 1.6], [DX0 - 0.1, 0, zb + 1.6]]); s += poly(hf, mix("#0a1020", "#51699c", o.hall ?? 0.5)); }
  const beam = (x0, y0, x1, y1) => bwr(x0, y0, x1, y1, C.woodS, INKS);
  s += beam(-xw, 2.12, xw, 2.24) + beam(-xw, 1.02, DX0 - 0.12, 1.14) + beam(DX1 + 0.12, 1.02, xw, 1.14) + beam(-xw, 0, DX0 - 0.12, 0.12) + beam(DX1 + 0.12, 0, xw, 0.12);
  for (const x of [-1.86, -0.66, 0.0]) s += beam(x, 0.12, x + 0.12, 2.12);
  for (const x of [-0.9, 0.4, 1.4]) s += beam(x, 2.24, x + 0.12, h);
  s += poly(Q(c, [[0.14, 0.12, zb], [0.28, 0.12, zb], [DX0 - 0.12, 1.02, zb], [DX0 - 0.26, 1.02, zb]]), C.woodS, INKS);
  s += beam(DX0 - 0.12, 0, DX0, DH + 0.12) + beam(DX1, 0, DX1 + 0.12, DH + 0.12) + beam(DX0, DH, DX1, DH + 0.12);
  const wn = R.win, w0 = P(c, wn.X - wn.w / 2, wn.Y + wn.h, zb), ww = wn.w * ks, wh = wn.h * ks, wid = `smw${UID++}`;
  s += rect(w0.x - 0.06 * ks, w0.y - 0.06 * ks, ww + 0.12 * ks, wh + 0.12 * ks, C.wood, INKS) + rect(w0.x, w0.y, ww, wh, mix("#16254a", "#b9cbe0", dawn));
  s += `<clipPath id="${wid}"><rect x="${n(w0.x)}" y="${n(w0.y)}" width="${n(ww)}" height="${n(wh)}"/></clipPath><g clip-path="url(#${wid})">`;
  s += `<path d="M${n(w0.x + ww * 0.7)},${n(w0.y + wh * 0.16)} a${n(wh * 0.14)},${n(wh * 0.14)} 0 0 1 0,${n(wh * 0.28)} a${n(wh * 0.08)},${n(wh * 0.14)} 0 0 0 0,${n(-wh * 0.28)} Z" fill="${C.moonHi}" opacity="${op(1 - dawn * 0.7)}"/>`;
  s += `<path d="M${n(w0.x)},${n(w0.y + wh)} L${n(w0.x)},${n(w0.y + wh * 0.72)} Q${n(w0.x + ww * 0.3)},${n(w0.y + wh * 0.6)} ${n(w0.x + ww * 0.55)},${n(w0.y + wh * 0.74)} Q${n(w0.x + ww * 0.8)},${n(w0.y + wh * 0.64)} ${n(w0.x + ww)},${n(w0.y + wh * 0.76)} L${n(w0.x + ww)},${n(w0.y + wh)} Z" fill="${mix("#7f97c8", "#eef3fa", dawn)}"/>`;
  for (let i = 0; i < 14; i++) { const fy = (hash(i * 3.1) * wh + t * ks * (0.12 + 0.1 * hash(i))) % wh; s += `<circle cx="${n(w0.x + hash(i * 7.7) * ww + Math.sin(t + i) * 3)}" cy="${n(w0.y + fy)}" r="${n(0.012 * ks * (0.6 + hash(i + 2)))}" fill="#eef3ff" opacity="0.8"/>`; }
  s += `</g><path d="M${n(w0.x + ww / 2)},${n(w0.y)} v${n(wh)} M${n(w0.x)},${n(w0.y + wh / 2)} h${n(ww)}" stroke="${C.wood}" stroke-width="${n(0.045 * ks)}"/>` + rect(w0.x - 0.1 * ks, w0.y + wh + 0.04 * ks, ww + 0.2 * ks, 0.06 * ks, C.wood, INKS);
  for (const d of [-1, 1]) s += `<path d="M${n(w0.x + ww / 2 + d * (ww / 2 + 0.08 * ks))},${n(w0.y - 0.05 * ks)} L${n(w0.x + ww / 2 + d * ww * 0.2)},${n(w0.y - 0.05 * ks)} Q${n(w0.x + ww / 2 + d * ww * 0.3)},${n(w0.y + wh * 0.3)} ${n(w0.x + ww / 2 + d * (ww / 2 + 0.02 * ks))},${n(w0.y + wh * 0.5)} L${n(w0.x + ww / 2 + d * (ww / 2 + 0.1 * ks))},${n(w0.y + wh * 0.52)} Z" fill="#b84a4a" ${INKS}/>`;
  const cid = `smd${UID++}`, back = s + `<clipPath id="${cid}"><rect x="${n(d0.x)}" y="${n(d0.y)}" width="${n(d1.x - d0.x)}" height="${n(d1.y - d0.y)}"/></clipPath>`;
  // mid: door leaf, clock, bed, nightstand + lamp
  let m = "";
  { // the striped wool throw folded on the boards beside the bed (where something kneels in the morning): soft irregular hem, a shadow, fringe, a fold
    const tx0 = -1.3, tx1 = -0.4, tz0 = 3.8, tz1 = 4.28, fp = (x, z, y = 0.012) => P(c, x, y, Math.max(c.z + NEAR, z)), edge = [];
    const J = (i) => [jit(i * 3.3 + 1, 0.035), jit(i * 5.1 + 2, 0.03)];
    let ei = 0; const add = (x, z) => { const [a, b] = J(ei++); edge.push(fp(x + a, z + b)); };
    for (let i = 0; i < 6; i++) add(lerp(tx0, tx1, i / 6), tz1); for (let i = 0; i < 3; i++) add(tx1, lerp(tz1, tz0, i / 3)); for (let i = 0; i < 6; i++) add(lerp(tx1, tx0, i / 6), tz0); for (let i = 0; i < 3; i++) add(tx0, lerp(tz0, tz1, i / 3));
    const tid = `smth${UID++}`, c0 = fp((tx0 + tx1) / 2, (tz0 + tz1) / 2), ks2 = c0.s;
    m += `<ellipse cx="${n(c0.x + 0.03 * ks2)}" cy="${n(c0.y + 0.015 * ks2)}" rx="${n(0.58 * ks2)}" ry="${n(0.15 * ks2)}" fill="#05070f" opacity="0.28"/>`;
    m += `<path d="${blob(edge)}" fill="#8a94b4" ${INKS}/><clipPath id="${tid}"><path d="${blob(edge)}"/></clipPath><g clip-path="url(#${tid})">`;
    for (const z of [3.9, 4.02, 4.14]) m += poly(Q(c, [[tx0 - 0.1, 0.014, z + 0.045], [tx1 + 0.1, 0.014, z + 0.045], [tx1 + 0.1, 0.014, z], [tx0 - 0.1, 0.014, z]]), "#b9414f");
    m += `<path d="${blob([fp(tx0 + 0.05, tz0 + 0.02), fp(tx1 - 0.05, tz0 + 0.02), fp(tx1 - 0.08, tz0 + 0.09, 0.03), fp(tx0 + 0.08, tz0 + 0.09, 0.03)])}" fill="#a4aecc" opacity="0.7"/><path d="M${pt(fp(tx0 + 0.2, tz1))} Q${pt(fp(tx0 + 0.45, 4.0))} ${pt(fp(tx0 + 0.3, tz0))}" stroke="#6c7698" stroke-width="3" fill="none" opacity="0.7"/></g>`;
    for (let i = 0; i < 9; i++) { const a = fp(lerp(tx0 + 0.04, tx1 - 0.04, i / 8), tz0 + J(40 + i)[1] * 0.4), b = fp(lerp(tx0 + 0.04, tx1 - 0.04, i / 8) + jit(i, 0.01), tz0 - 0.035 - 0.015 * hash(i + 3)); m += `<path d="M${pt(a)} L${pt(b)}" stroke="#6c7698" stroke-width="2.2" stroke-linecap="round"/>`; }
  }
  const da = door * 1.25, xe = DX1 - R.door.w * Math.cos(da), ze = zb - R.door.w * Math.sin(da), lq = (u, y) => P(c, lerp(DX1, xe, u), y, lerp(zb, ze, u));
  m += `<path d="M${pt(lq(1, DH))} L${pt(lq(0, DH))} L${pt(lq(0, 0.02))} L${pt(lq(1, 0.02))} Z" fill="${mix(C.wood, C.woodS, door * 0.5)}" ${INKS}/>`;
  for (const u of [0.25, 0.5, 0.75]) m += `<path d="M${pt(lq(u, DH))} L${pt(lq(u, 0.02))}" stroke="${C.woodS}" stroke-width="2"/>`;
  for (const y of [0.35, 1.6]) m += `<path d="M${pt(lq(0, y + 0.04))} L${pt(lq(0.7, y + 0.03))} L${pt(lq(0.78, y))} L${pt(lq(0.7, y - 0.03))} L${pt(lq(0, y - 0.04))} Z" fill="#2a2630"/>`;
  { const kp = lq(0.88, 0.98), kk = kp.s; m += rect(kp.x - 0.035 * kk, kp.y - 0.09 * kk, 0.07 * kk, 0.18 * kk, "#2a2630") + `<circle cx="${n(kp.x)}" cy="${n(kp.y + 0.02 * kk)}" r="${n(0.012 * kk)}" fill="#05070f"/><path d="M${n(kp.x - 0.03 * kk)},${n(kp.y - 0.05 * kk)} h${n(-0.09 * kk)}" stroke="#2a2630" stroke-width="${n(0.025 * kk)}" stroke-linecap="round"/>`; }
  const clockP = P(c, R.clock.X, R.clock.Y, zb);
  m += clock(clockP, { swing: t * 0.5, strike: o.strike || 0 });
  const B = R.bed, wd = C.wood, sheet = "#f4efe6";
  m += poly(Q(c, [[B.x0, 1.15, B.z1], [B.x0, 1.15, B.z0], [B.x0, 0, B.z0], [B.x0, 0, B.z1]]), wd, INKS);
  m += poly(Q(c, [[B.x0, B.top, B.z1], [B.x1, B.top, B.z1], [B.x1, B.top, B.z0], [B.x0, B.top, B.z0]]), sheet, INKS);
  m += poly(Q(c, [[B.x1, 0.82, B.z1], [B.x1, 0.82, B.z0], [B.x1, 0, B.z0], [B.x1, 0, B.z1]]), C.woodS, INKS);
  { const pl = P(c, B.x0 + 0.42, 0.74, 4.95); m += cut(pl.x, pl.y, 0.42 * pl.s, 0.27 * pl.s, 301, "#fbf7f0", INKS, 10, 0.05) + `<path d="M${n(pl.x - 0.3 * pl.s)},${n(pl.y + 0.12 * pl.s)} Q${n(pl.x)},${n(pl.y + 0.2 * pl.s)} ${n(pl.x + 0.3 * pl.s)},${n(pl.y + 0.1 * pl.s)}" stroke="#cfc6b8" stroke-width="3" fill="none"/>`; }
  { const dv = P(c, -1.0, 0.6, 5.0); m += cut(dv.x, dv.y, 0.82 * dv.s, 0.17 * dv.s, 305, "#efe9dd", INKS, 12, 0.06); }
  const NS = { x0: 0.0, x1: 0.42, z0: 4.78, y: 0.6 };
  m += poly(Q(c, [[NS.x0, NS.y, 5.1], [NS.x1, NS.y, 5.1], [NS.x1, NS.y, NS.z0], [NS.x0, NS.y, NS.z0]]), "#7d5532", INKS) + poly(Q(c, [[NS.x0, NS.y, NS.z0], [NS.x1, NS.y, NS.z0], [NS.x1, 0, NS.z0], [NS.x0, 0, NS.z0]]), C.wood, INKS) + poly(Q(c, [[NS.x0 + 0.05, 0.5, NS.z0], [NS.x1 - 0.05, 0.5, NS.z0], [NS.x1 - 0.05, 0.3, NS.z0], [NS.x0 + 0.05, 0.3, NS.z0]]), C.woodS);
  const lp = P(c, R.lamp.X, NS.y, R.lamp.Z), lk = lp.s / 100, fl = fA * (1 + 0.05 * Math.sin(t * 19) + 0.03 * Math.sin(t * 31 + 1));
  m += `<g class="ol" transform="translate(${n(lp.x)},${n(lp.y)}) scale(${n(lk * 100) / 100})"><path d="M-8,0 L8,0 L6,-4 L-6,-4 Z" fill="#8a6a2a"/><path d="M-6,-4 Q-9,-12 0,-14 Q9,-12 6,-4 Z" fill="#b8862e"/><path d="M-3,-14 L3,-14 L3,-17 L-3,-17 Z" fill="#6a4a1a"/><path d="M-4,-17 Q-7,-27 -2.5,-36 L2.5,-36 Q7,-27 4,-17 Z" fill="#dfe9f0" opacity="0.45"/>${fA > 0.05 ? `<path d="M0,-18 Q-3,-23 0,${n(-18 - 11 * Math.min(1, fA) - 2 * fl)} Q3,-23 0,-18 Z" fill="#fff0b0" stroke="none"/>` : ""}${o.flame != null && fA < 0.95 && fA > 0.02 ? `<path d="M0,${n(-20 - 9 * fA)} Q${n(5 * Math.sin(t * 6))},${n(-34 - 6 * (1 - fA))} ${n(-3 + 4 * Math.sin(t * 5))},${n(-46 - 10 * (1 - fA))}" stroke="#9aa3b8" stroke-width="1.6" fill="none" opacity="${op(0.8 * (1 - fA))}"/>` : ""}</g>`;
  // front: the feather duvet over the kid's legs (draw AFTER the kid)
  const xl = lerp(-1.42, -1.84, tuck), zf = B.z0 - 0.03, top = [], bot = [], NP = 9;
  for (let i = 0; i <= NP; i++) { const u = i / NP, X = lerp(xl, B.x1 + 0.06, u); top.push(P(c, X, lerp(0.86, 0.8, u) - dl + 0.06 * Math.sin(u * 9.5 + 1) + (i === 0 ? -0.1 : 0) + (i === NP ? -0.2 : 0) + Math.sin(t * 1.4) * 0.006, zf)); bot.unshift(P(c, X, 0.3 + 0.04 * Math.sin(u * 13), zf)); }
  let f = poly(Q(c, [[B.x0, B.top, B.z0], [B.x1, B.top, B.z0], [B.x1, 0.14, B.z0], [B.x0, 0.14, B.z0]]), wd, INKS) + poly(Q(c, [[B.x0, B.top, B.z0], [B.x1, B.top, B.z0], [B.x1, 0.42, B.z0], [B.x0, 0.42, B.z0]]), sheet, INKS);
  for (const x of [B.x0, B.x1 - 0.1]) f += poly(Q(c, [[x, 0.14, B.z0], [x + 0.1, 0.14, B.z0], [x + 0.1, 0, B.z0], [x, 0, B.z0]]), C.woodS, INKS);
  f += `<path d="${blob([...top, ...bot])}" fill="#f7f3ea" ${INKS}/><path d="${blob([...bot, ...top.map((q, i) => ({ x: q.x, y: lerp(q.y, bot[NP - i].y, 0.66) })).reverse()].reverse())}" fill="#ddd5c8" opacity="0.7"/>`;
  for (const u of [0.26, 0.5, 0.74]) { const a = top[Math.round(u * NP)], b = bot[NP - Math.round(u * NP)]; f += `<path d="M${n(a.x)},${n(a.y + 8)} Q${n(a.x + 14)},${n((a.y + b.y) / 2)} ${n(b.x)},${n(b.y - 8)}" stroke="#cfc6b8" stroke-width="2.4" fill="none"/>`; }
  for (let i = 0; i < 16; i++) { const q = P(c, lerp(xl + 0.12, B.x1 - 0.05, hash(i * 3.7)), 0.4 + hash(i * 5.3) * 0.36, zf), r = 0.016 * q.s; f += `<path d="M${n(q.x - r)},${n(q.y)} h${n(2 * r)} M${n(q.x)},${n(q.y - r)} v${n(2 * r)}" stroke="#7a93c4" stroke-width="${n(r * 0.7)}" stroke-linecap="round"/>`; }
  // light
  let L = full("#7f7aa6", `opacity="${op(0.5 * (1 - dawn) * (1 - 0.4 * lampA))}" ${MUL}`);
  if (dark > 0.01) L += full("#1c2868", `opacity="${op(dark * 0.95)}" ${MUL}`);
  if (dawn > 0.01) L += full("#a9c2dc", `opacity="${op(dawn * 0.5)}" ${MUL}`) + `<path d="M${n(w0.x)},${n(w0.y + wh)} L${n(w0.x + ww)},${n(w0.y + wh)} L${pt(P(c, 0.9, 0, 4.0))} L${pt(P(c, -0.9, 0, 4.0))} Z" fill="#dbe8f6" opacity="${op(0.2 * dawn)}" ${SCR}/>`;
  if (dark > 0.2 || lampA < 0.5) { const ma = Math.max(dark, 1 - lampA) * (1 - dawn); L += `<path d="M${n(w0.x)},${n(w0.y + wh)} L${n(w0.x + ww)},${n(w0.y + wh)} L${pt(P(c, 0.5, 0, 4.1))} L${pt(P(c, -1.3, 0, 4.1))} Z" fill="${C.moon}" opacity="${op(0.07 * ma)}" ${SCR}/>` + rect(w0.x, w0.y, ww, wh, C.moon, `opacity="${op(0.25 * ma)}" ${SCR}`); }
  if (fA > 0.02) { const fy = lp.y - 24 * lk; L += lightBlobs(lp.x, fy, [2.7 * ks, 1.6 * ks, 0.7 * ks], C.amber, [0.07 * fl, 0.1 * fl, 0.16 * fl], 431) + `<ellipse cx="${n(lp.x)}" cy="${n(fy)}" rx="${n(2.6 * lk)}" ry="${n(5 * lk)}" fill="#fff0b0" opacity="${op(fA)}"/>`; }
  const gA = P(c, DX0 + 0.02, 0.02, zb), gB = P(c, DX1 - 0.02, 0, zb);
  if (gap > 0.01 && door < 0.05) {
    L += poly(Q(c, [[DX0, 0, zb], [DX1, 0, zb], [DX1 + 0.3, 0, zb - 0.8], [DX0 - 0.3, 0, zb - 0.8]]), C.amber, `opacity="${op(0.22 * gap)}" ${SCR}`) + rect(gA.x, gA.y, gB.x - gA.x, gB.y - gA.y + 1, "#ffdf9a", `opacity="${op(gap)}"`);
    if (o.feet != null) for (const d of [-0.11, 0.11]) { const fp = P(c, R.door.X + o.feet * 0.42 + d, 0.03, zb); L += rect(fp.x - 0.07 * ks, fp.y - 2, 0.14 * ks, 0.04 * ks + 4, "#05070f", `opacity="${op(feetA)}"`) + poly(Q(c, [[R.door.X + o.feet * 0.42 + d - 0.07, 0, zb], [R.door.X + o.feet * 0.42 + d + 0.07, 0, zb], [R.door.X + o.feet * 0.5 + d * 1.6 + 0.1, 0, zb - 0.8], [R.door.X + o.feet * 0.5 + d * 1.6 - 0.1, 0, zb - 0.8]]), "#05070f", `opacity="${op(0.5 * feetA)}"`); }
  }
  return { back, inDoor: (svg, lit = 0, openClip = false) => { const e1 = lq(1, DH), e2 = lq(1, 0.02), xa = Math.min(d1.x, Math.max(d0.x, e1.x)), xb = Math.min(d1.x, Math.max(d0.x, e2.x)), oc = openClip ? `<clipPath id="${cid}o"><path d="M${n(d0.x)},${n(d0.y)} L${n(xa)},${n(d0.y)} L${n(xb)},${n(d1.y)} L${n(d0.x)},${n(d1.y)} Z"/></clipPath>` : ""; return oc + `<g clip-path="url(#${openClip ? cid + "o" : cid})">${lit > 0.01 ? rect(d0.x, d0.y, d1.x - d0.x, d1.y - d0.y, mix("#0c1430", "#4a66a8", lit)) + cut((d0.x + d1.x) / 2, lerp(d0.y, d1.y, 0.4), (d1.x - d0.x) * 0.5, (d1.y - d0.y) * 0.42, 331, mix("#14204a", "#7f9ad6", lit)) + poly(Q(c, [[DX0, 0, zb], [DX1, 0, zb], [DX1 + 0.1, 0, zb + 1.6], [DX0 - 0.1, 0, zb + 1.6]]), mix("#0a1020", "#8fa8dc", lit)) : ""}${svg}</g>`; }, mid: m, front: f, light: L, doorP: P(c, R.door.X, 0, zb), gapP: P(c, R.door.X, 0, zb), clockP };
}
export function cottageOutside(t = 0, o = {}) {
  const glowA = o.glow ?? 1;
  let s = full("#070b1c") + rect(0, 700, W, 500, "#0e1836") + rect(0, 1000, W, 400, "#16244a");
  for (let i = 0; i < 40; i++) s += `<circle cx="${n(hash(i * 3.1) * W)}" cy="${n(hash(i * 5.7) * 900)}" r="${n(1 + 2 * hash(i))}" fill="#eef3ff" opacity="${op(0.3 + 0.5 * hash(i + 3))}"/>`;
  s += `<path d="M830,250 a70,70 0 0 1 0,140 a40,70 0 0 0 0,-140 Z" fill="${C.moonHi}"/>`;
  for (let i = 0; i < 9; i++) { const x = -40 + i * 140 + jit(i, 30), hh = 260 + 160 * hash(i + 4), y = 1330 + jit(i + 9, 20); s += `<path d="M${n(x)},${n(y)} L${n(x + 55)},${n(y - hh)} L${n(x + 110)},${n(y)} Z" fill="#0a1226"/><path d="M${n(x + 34)},${n(y - hh * 0.6)} L${n(x + 55)},${n(y - hh)} L${n(x + 76)},${n(y - hh * 0.6)} Q${n(x + 55)},${n(y - hh * 0.7)} ${n(x + 34)},${n(y - hh * 0.6)} Z" fill="#8fa3d0"/>`; }
  s += `<path d="M0,1400 Q300,1340 540,1380 Q800,1420 1080,1350 L1080,1920 L0,1920 Z" fill="#7f97c8"/><path d="M0,1560 Q400,1490 1080,1580 L1080,1920 L0,1920 Z" fill="#9bb0da"/>`;
  s += rect(250, 1040, 580, 360, C.plaster, INKS);
  for (const x of [250, 420, 640, 806]) s += rect(x, 1040, 24, 360, C.woodS);
  s += rect(250, 1040, 580, 22, C.woodS) + rect(250, 1210, 580, 20, C.woodS) + `<path d="M444,1230 L640,1400 L616,1400 L444,1252 Z M664,1210 L806,1062 L806,1088 L688,1210 Z" fill="${C.woodS}"/>`;
  s += `<path d="M200,1060 L540,700 L880,1060 Z" fill="${C.plaster}" ${INKS}/><path d="M528,760 L552,760 L552,1060 L528,1060 Z M360,1060 L540,880 L720,1060 L690,1060 L540,912 L390,1060 Z" fill="${C.woodS}"/>`;
  s += `<path d="M160,1076 L540,668 L920,1076 L870,1076 L540,730 L210,1076 Z" fill="#c9d8f4" ${INKS}/>` + rect(650, 760, 56, 130, "#4a3a34", INKS) + `<path d="M640,762 q38,-26 76,0 Z" fill="#c9d8f4" ${INKS}/>`;
  for (let i = 0; i < 4; i++) s += cut(690 + i * 26 + Math.sin(t * 0.7 + i) * 8, 700 - i * 62 - (t * 14) % 30, 26 + i * 9, 20 + i * 6, i * 11 + 3, "#3a4a70", `opacity="${op(0.5 - i * 0.1)}"`);
  s += rect(300, 1250, 100, 150, C.wood, INKS) + rect(476, 1086, 130, 104, C.wood, INKS) + rect(486, 1096, 110, 84, "#ffcf7a") + `<path d="M541,1096 v84 M486,1138 h110" stroke="${C.wood}" stroke-width="7"/>`;
  s += `<path d="M230,1400 Q400,1372 540,1392 Q700,1376 850,1400 L850,1420 L230,1420 Z" fill="#c9d8f4"/>`;
  s += full("#3a4a86", `opacity="0.55" ${MUL}`);
  let L = rect(486, 1096, 110, 84, "#ffdf9a", `opacity="${op(glowA)}"`) + `<path d="M541,1096 v84 M486,1138 h110" stroke="#5a3a1c" stroke-width="7"/>` + lightBlobs(541, 1138, [330, 190, 100], C.amber, [0.08 * glowA, 0.12 * glowA, 0.18 * glowA], 211) + `<path d="M476,1420 L606,1420 L700,1640 L400,1640 Z" fill="${C.amber}" opacity="${op(0.22 * glowA)}" ${SCR}/>`;
  for (let i = 0; i < 60; i++) { const y = (hash(i * 3.3) * H + t * (60 + 60 * hash(i))) % H; L += `<circle cx="${n(hash(i * 7.1) * W + Math.sin(t * 0.8 + i) * 14)}" cy="${n(y)}" r="${n(2 + 3.5 * hash(i + 5))}" fill="#eef3ff" opacity="${op(0.35 + 0.4 * hash(i + 1))}"/>`; }
  return s + L;
}

// ================================================================= the boy's face, close (2D, local 100 = face width)
function boyEye(x, y, o) {
  const sq = o.squeeze || 0, cr = o.crack || 0, tw = o.twitch || 0, w = 15, tg = o.tug || 0, cy = y + lerp(6.5, -0.5, sq) + Math.sin((o.t || 0) * 38) * tw * 1.4 + (o.press || 0) * 2.5, tips = [];
  let s = `<path d="M${x - 13},${n(y - 5 + sq * 2)} Q${x},${n(y - 11.5 + sq * 6)} ${x + 13},${n(y - 5 + sq * 2)}" stroke="#d4a48c" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  if (cr > 0.05) {
    const hh = 7.5 * cr, id = `smb${UID++}`, sh = `M${x - w},${y} Q${x},${n(y - hh * 1.5)} ${x + w},${y} Q${x},${n(y + hh)} ${x - w},${y} Z`;
    s += `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#f3ede6"/><g clip-path="url(#${id})"><circle cx="${n(x + (o.look || 0) * 6)}" cy="${n(y - hh * 0.2)}" r="6.4" fill="#2a1d24"/><circle cx="${n(x + (o.look || 0) * 6 + 2)}" cy="${n(y - hh * 0.2 - 1.6)}" r="1.5" fill="#fff"/></g><path d="M${x - w},${y} Q${x},${n(y - hh * 1.5)} ${x + w},${y}" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M${x - w},${y} Q${x},${n(y + hh)} ${x + w},${y}" stroke="${INK}" stroke-width="0.7" fill="none"/>`;
    for (let i = 0; i < 6; i++) tips.push([x - 12 + i * 4.8, y - hh * 0.9 * Math.sin((i + 0.5) / 6 * Math.PI) - 2]);
  } else {
    // the sealed lash line is a cubic: the thumb pad lifts the outer half of it (tg), the lashes ride on the curve
    const yc = y + (cy - y) * (2 / 3), P0 = [x - w, y - tg * 1.5], P3 = [x + w, y - tg * 1.5], C1 = [x - w * 0.4, yc - tg * 2], C2 = [x + w * 0.4, yc - tg * 15], bz = (u, k) => (1 - u) ** 3 * (k === 0 ? P0[0] : P0[1]) + 3 * (1 - u) ** 2 * u * (k === 0 ? C1[0] : C1[1]) + 3 * (1 - u) * u * u * (k === 0 ? C2[0] : C2[1]) + u ** 3 * (k === 0 ? P3[0] : P3[1]);
    s += `<path d="M${n(P0[0])},${n(P0[1])} C${n(C1[0])},${n(C1[1])} ${n(C2[0])},${n(C2[1])} ${n(P3[0])},${n(P3[1])}" stroke="${INK}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
    if (tg > 0.05) s += `<path d="M${x - 11},${n(y - 4)} q4,${n(-5 - 5 * tg)} 10,${n(-6 - 6 * tg)} M${x + 2},${n(y - 7)} q5,${n(-4 - 4 * tg)} 11,${n(-1 - 3 * tg)} M${x - 7},${n(y - 8)} q3,-5 6,-7" stroke="#b9786a" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="${op(tg)}"/>`;
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, lx = bz(u, 0), ly = 0, by = bz(u, 1), ll = lerp(4.6, 2.2, sq), dx = (u - 0.5) * 3.4; s += `<path d="M${n(lx)},${n(by)} l${n(dx)},${n(ll)}" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`; tips.push([lx + dx, by + ll]); void ly; }
    if (tw > 0.05) s += `<path d="M${x - 9},${n(y - 7)} q4,-2.4 8,-0.6 M${x + 2},${n(y - 8)} q4,-1.8 7,0.6" stroke="#c48a74" stroke-width="0.7" fill="none" opacity="${op(tw)}"/>`;
  }
  if (sq > 0.05) { const d = o.side; s += `<path d="M${x + d * 16},${y - 2} l${d * 6},-3.4 M${x + d * 16.5},${y + 0.5} l${d * 7},0 M${x + d * 16},${y + 3} l${d * 6},3.4 M${x - 10},${y + 7.5} Q${x},${y + 10.5} ${x + 10},${y + 7.5} M${x - d * 15},${y - 3} l${-d * 3},-3" stroke="#c48a74" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="${op(sq)}"/>`; }
  return { s, tips, lid: [x, y - 4] };
}
function boyFace(o) {
  const sq = o.squeeze || 0, hairC = C.hair;
  let s = `<path d="M-48,-6 q-11,-3 -11,9 q1,10 10,9 Z M48,-6 q11,-3 11,9 q-1,10 -10,9 Z" fill="${C.skin}"/>`;
  s += `<path d="M-50,-10 C-54,-72 54,-72 50,-10 C50,24 30,55 0,59 C-30,55 -50,24 -50,-10 Z" fill="${C.skin}"/>`;
  s += `<ellipse cx="-31" cy="${n(22 - sq * 3)}" rx="11" ry="6" fill="#f08a96" opacity="0.4" stroke="none"/><ellipse cx="31" cy="${n(22 - sq * 3)}" rx="11" ry="6" fill="#f08a96" opacity="0.4" stroke="none"/>`;
  s += `<path d="M-52,-2 C-62,-80 62,-80 52,-2 Q48,-28 32,-35 Q0,-44 -32,-35 Q-48,-28 -52,-2 Z" fill="${hairC}"/>`;
  [-38, -24, -10, 4, 18, 32].forEach((x, i) => { s += `<path d="M${x - 8},-40 Q${x - 2},-27 ${x + 4},${-19 - (i % 2) * 5} L${x + 10},-40 Z" fill="${hairC}"/>`; });
  s += `<path d="M-30,-58 Q0,-70 30,-56" stroke="#5b5280" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  const by = -14 + sq * 4;
  s += `<path d="M-37,${n(by + 1 + sq)} Q-24,${n(by - 3 + sq)} -11,${n(by + sq * 4)} M11,${n(by + sq * 4)} Q24,${n(by - 3 + sq)} 37,${n(by + 1 + sq)}" stroke="${hairC}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const eL = boyEye(-24, 2, { ...o, crack: 0, side: -1, tug: 0, press: 0 }), eR = boyEye(24, 2, { ...o, side: 1, tug: o.tugR || 0, press: o.pressR || 0 });
  s += eL.s + eR.s + `<path d="M2,13 q5,8 -3,11" stroke="#c48a74" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-9,${n(36 - sq)} Q0,${n(39 - sq * 4)} 9,${n(35.5 - sq)}" stroke="#6a2a38" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  if (sq > 0.3) s += `<path d="M-6,5 l2,4 M6,5 l-2,4" stroke="#c48a74" stroke-width="0.8" opacity="${op(sq)}"/>`;
  return { s, eL, eR };
}
const xf = (x, y, s, rot, sx = 1) => { const a = rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); return (lx, ly) => { lx *= sx; return { x: x + s * (lx * ca - ly * sa), y: y + s * (lx * sa + ly * ca) }; }; };
const faceG = (f, x, y, s, rot, sx = 1) => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${n(s * sx * 1000) / 1000},${s})" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round">${f.s}</g>`;

// FRAME 0: the keyhole, the thread of sand, the pillow, the closed eyes
export function pillowClose(t = 0, o = {}) {
  const flow = o.flow ?? 1, lash = o.lash || 0, push = o.push || 0, fx = 390, fy = 1345, fs = 5.2, rot = -22, T = xf(fx, fy, fs, rot);
  let s = full("#0e1630") + rect(540, 0, 540, 1500, "#18223e");
  for (let i = 0; i < 4; i++) s += `<path d="M${n(560 + i * 150 + jit(i, 10))},0 L${n(560 + i * 150 + jit(i + 5, 10))},1500" stroke="#0a1022" stroke-width="5"/>`;
  s += rect(520, 0, 34, 1500, "#0a1022") + rect(554, 1010, 526, 46, "#0d1428") + `<path d="M554,1010 l40,23 l-40,23 Z M1080,1010 l-60,23 l60,23 Z" fill="#232a3a"/>`;
  s += `<path d="M742,650 Q800,616 858,650 L868,950 Q800,990 732,950 Z" fill="#3a3340" ${INKS}/><path d="M752,664 Q800,636 848,664" stroke="#6a6275" stroke-width="3" fill="none"/><circle cx="800" cy="690" r="8" fill="#1a1622"/><circle cx="800" cy="930" r="8" fill="#1a1622"/><path d="M800,764 a26,26 0 0 1 14,48 l10,70 l-48,0 l10,-70 a26,26 0 0 1 14,-48 Z" fill="#05070f"/>`;
  s += `<path d="M700,772 q-70,10 -74,60 q30,-34 74,-30 Z" fill="#3a3340" ${INKS}/>`;
  s += cut(430, 1500, 660, 350, 501, "#e3e9f6", INKS, 12, 0.05) + `<path d="M-40,1330 Q120,1230 330,1210 M760,1300 Q960,1340 1060,1480 M130,1760 Q300,1800 520,1790" stroke="#b9c3d8" stroke-width="5" fill="none"/>`;
  s += cut(fx + 30, fy + 60, 330, 300, 503, "#c5cee0", "", 12, 0.04);
  const f = boyFace({ twitch: o.twitch || 0, t });
  s += faceG(f, fx, fy, fs, rot);
  s += `<path d="M-20,1720 Q150,1590 420,1650 Q700,1716 1100,1590 L1100,1940 L-20,1940 Z" fill="#eef1f8" ${INKS}/><path d="M-20,1790 Q200,1700 430,1740 Q740,1800 1100,1690 L1100,1940 L-20,1940 Z" fill="#cdd5e6"/>`;
  for (let i = 0; i < 12; i++) { const x = 40 + hash(i * 3.3) * 1000, y = 1730 + hash(i * 5.9) * 170; s += `<path d="M${n(x - 9)},${n(y)} h18 M${n(x)},${n(y - 9)} v18" stroke="#7a93c4" stroke-width="5" stroke-linecap="round"/>`; }
  s += full("#2a3876", `opacity="0.74" ${MUL}`);
  let L = `<path d="M-40,1180 L420,1040 L900,1560 L300,1760 Z" fill="${C.moon}" opacity="0.1" ${SCR}/>` + cut(430, 1330, 250, 190, 507, C.moon, `opacity="0.08" ${SCR}`);
  // FRAME 0 (producer, 28 Nov): the impossible picture, held. The sand comes in through the keyhole and flows THROUGH THE AIR
  // in a curving ribbon, against gravity, straight to the closed eyes, and pools on the lids in two small heaps.
  const eR = T(24, -3), eL = T(-24, -3), w1 = Math.sin(t * 0.9) * 10, w2 = Math.sin(t * 0.7 + 1.3) * 12;
  const rawR = [{ x: 800, y: 866 }, { x: 792, y: 960 }, { x: 700 + w1, y: 1040 }, { x: 590 + w2, y: 960 }, { x: 490 - w1, y: 900 }, { x: 440 + w2 * 0.5, y: 1010 }, { x: 492, y: 1180 }, { x: eR.x, y: eR.y - 8 }];
  const rawL = [{ x: 490 - w1, y: 900 }, { x: 380 + w2, y: 930 }, { x: 270 - w1 * 0.6, y: 1060 }, { x: 250 + w2 * 0.4, y: 1250 }, { x: eL.x, y: eL.y - 8 }];
  const fR = clamp(flow / 0.8), fL = clamp((flow - 0.45) / 0.45), heap = clamp((flow - 0.8) / 0.2);
  const ptsR = Array.from({ length: 20 }, (_, i) => along(rawR, fR * i / 19)), ptsL = Array.from({ length: 12 }, (_, i) => along(rawL, fL * i / 11));
  { const ka = Math.min(1, flow * 6); L += `<path d="M800,764 a26,26 0 0 1 14,48 l10,70 l-48,0 l10,-70 a26,26 0 0 1 14,-48 Z" fill="${C.sandHi}" opacity="${op(ka)}"/><path d="M742,650 Q800,616 858,650 L868,950 Q800,990 732,950 Z" fill="none" stroke="${C.sand}" stroke-width="5" opacity="${op(0.35 * ka)}" ${SCR}/><path d="M780,884 L820,884 L930,1090 L690,1090 Z" fill="${C.sand}" opacity="${op(0.1 * ka)}" ${SCR}/>` + glow(800, 830, 300, ka, 511) + glow(800, 790, 120, ka, 512); }
  if (fR > 0.01) L += stream(ptsR, 13, t, { a: 1, seed: 513, grains: 130, speed: 0.28, core: 0.3, gsz: 1.7, dash: "10 34", halo: 0.5 });
  if (fL > 0.01) L += stream(ptsL, 10, t, { a: 1, seed: 523, grains: 70, speed: 0.28, core: 0.3, gsz: 1.7, dash: "9 30", halo: 0.5 });
  if (heap > 0.01) {
    L += glow(eR.x, eR.y, 120, heap, 519) + glow(eL.x, eL.y, 105, heap, 521);
    for (const [q, sd] of [[eR, 1], [eL, 2]]) L += `<g transform="rotate(${rot},${n(q.x)},${n(q.y)})">${pile(q.x, q.y + 12, 56 * heap, 26 * heap, 515 + sd, 1)}</g>`;
  }
  [...f.eL.tips, ...f.eR.tips].forEach(([lx, ly], i) => { if (hash(i * 4.3 + 1) < lash) { const q = T(lx, ly + 0.5); L += grain(q.x, q.y, 4 + 2.5 * hash(i), 1); } });
  const k = 1 + 0.14 * push;
  return `<g transform="translate(540,1300) scale(${n(k * 100) / 100}) translate(-540,-1300)">${s}${L}</g>`;
}
// scenery for the pulled-back face shots: night wall, a big pillow, and the duvet edge (drawn over the chin).
export function pillowBack(o = {}) {
  const cx = o.x ?? 540, cy = o.y ?? 1000, rot = o.rot || 0;
  let s = full("#1b2447") + rect(0, 0, W, 420, "#121a36");
  for (let i = 0; i < 6; i++) s += `<path d="M${n(i * 200 + jit(i, 12))},0 L${n(i * 200 + jit(i + 5, 12))},430" stroke="#0a1022" stroke-width="5"/>`;
  s += `<g transform="rotate(${n(rot)},${cx},${cy})">` + cut(cx, cy + 40, 640, 520, 1301, "#e6ebf6", INKS, 12, 0.05) + cut(cx + 20, cy + 90, 470, 380, 1303, "#cdd5e6", "", 12, 0.05) + `<path d="M${cx - 560},${cy + 330} Q${cx - 380},${cy + 270} ${cx - 220},${cy + 330} M${cx + 300},${cy + 380} Q${cx + 480},${cy + 330} ${cx + 600},${cy + 410}" stroke="#aab4cc" stroke-width="5" fill="none"/></g>`;
  return s;
}
export function duvetEdge(y = 1560, o = {}) {
  const sx = o.sx ?? 0, tilt = o.tilt || 0;
  let s = `<path d="M-40,${y + 40 + tilt} Q180,${y - 70} 420,${y - 20} Q700,${y + 50} 900,${y - 60} Q1020,${y - 100} 1120,${y - 40 + tilt} L1120,1960 L-40,1960 Z" fill="#f4f0e8" ${INKS}/><path d="M-40,${y + 120} Q300,${y + 40} 600,${y + 110} Q860,${y + 160} 1120,${y + 60} L1120,1960 L-40,1960 Z" fill="#d9d2c6" opacity="0.7"/>`;
  for (let i = 0; i < 10; i++) { const x = 40 + hash(i * 3.3 + sx) * 1000, yy = y + 70 + hash(i * 5.9 + sx) * 260; s += `<path d="M${n(x - 9)},${n(yy)} h18 M${n(x)},${n(yy - 9)} v18" stroke="#7a93c4" stroke-width="5" stroke-linecap="round"/>`; }
  return s;
}
// the grit on the closed lids of a face drawn with transform T (the SAME specks and lash tips in every shot: a speck exists once sand > its hash)
export function faceGrit(T, f, sand, gs, o = {}) {
  let L = "";
  if (sand <= 0.01) return L;
  for (const [e, sd] of [[f.eL, 1], [f.eR, 2]]) {
    const lc = T(e.lid[0], e.lid[1]), ag = (h) => o.dust ? clamp((sand - h) / 0.1) : 1, fl = (h) => (1 - ease(ag(h))) * 70 * gs;
    if (o.halo !== 0) L += glow(lc.x, lc.y, (o.haloR ?? 230) * gs, sand * 0.8 * (o.halo ?? 1), 603 + sd);
    for (let i = 0; i < 34; i++) { const h = hash(i * 3.9 + sd); if (h < sand) { const q = T(e.lid[0] + jit(i * 5.1 + sd, 14), e.lid[1] + 1 + jit(i * 7.3 + sd, 4.6) - 1.5); L += grain(q.x, q.y - fl(h), (6 + 6 * hash(i + sd)) * gs * (o.k ?? 1), Math.min(1, ag(h) * 4) * (o.a ?? 1)); } }
    e.tips.forEach(([lx, ly], i) => { const h = hash(i * 4.3 + sd); if (h < sand) { const q = T(lx, ly); L += grain(q.x, q.y - fl(h), 7 * gs * (o.k ?? 1), Math.min(1, ag(h) * 4) * (o.a ?? 1)); } });
  }
  return L;
}
// the boy's closed eyes fill the frame
export function eyesClose(t = 0, o = {}) {
  // framing: x, y = face centre, s = scale (100 = face width), rot deg, sx = -1 mirrors, back = scenery behind the face (default plain skin),
  // after = drawn over the face (duvet edge), dark2 = extra black multiply
  const fx = o.x ?? 540, fy = o.y ?? 1090, fs = o.s ?? 15, rot = o.rot || 0, sx = o.sx ?? 1, T = xf(fx, fy, fs, rot, sx), sand = o.sand || 0, pour = o.pour || 0, dark = o.dark ?? 0.8, tear = o.tear || 0, gs = Math.max(0.6, fs / 15);
  const f = boyFace({ squeeze: o.squeeze || 0, crack: o.crack || 0, twitch: o.twitch || 0, look: o.look || 0, t, tugR: o.tugR || 0, pressR: o.pressR || 0 });
  let s = (o.back ?? full(C.skin)) + faceG(f, fx, fy, fs, rot, sx) + (o.after || "") + full("#2a3876", `opacity="${op(dark * 0.78)}" ${MUL}`) + (o.dark2 ? full("#01020a", `opacity="${op(o.dark2)}"`) : "");
  let L = cut(700, 1150, 520, 330, 601, C.moon, `opacity="${op(0.09 * dark)}" ${SCR}`);
  if (o.warm) L += lightBlobs(o.warmX ?? 880, o.warmY ?? 760, [820, 520, 260], C.amber, [0.1 * o.warm, 0.14 * o.warm, 0.2 * o.warm], 655, 0.9) + full("#ffb050", `opacity="${op(0.07 * o.warm)}" ${SCR}`);
  const lidL = T(-24, -2), lidR = T(24, -2);
  let tearS = "";
  const ty = o.tearY ?? tear;
  if (tear > 0.01) for (const [lx, d] of [[-41, -1], [41, 1]]) { const q = T(d * 39 + d * ty * 3, 3 + ty * 16); tearS += `<g transform="translate(${n(q.x)},${n(q.y)}) scale(${n(gs * 100) / 100}) translate(${n(-q.x)},${n(-q.y)})"><path d="M${n(q.x)},${n(q.y - 34)} Q${n(q.x - 20)},${n(q.y)} ${n(q.x)},${n(q.y + 16)} Q${n(q.x + 20)},${n(q.y)} ${n(q.x)},${n(q.y - 34)} Z" fill="#cfe2ff" opacity="${op(0.85 * tear)}"/><circle cx="${n(q.x - 5)}" cy="${n(q.y - 2)}" r="5" fill="#fff" opacity="${op(tear)}"/></g>`; }
  L += faceGrit(T, f, sand, gs, { dust: o.dust, haloR: o.haloR });
  if (o.fall) {
    // sand falling over the face as separate grains: each grain is born between fall.t0 and fall.t1 (emission stops at t1), drops for 0.4-0.75 s, lands
    // on the face / duvet and stays there as settled grit (so nothing is still in the air shortly after t1)
    const { t0, t1 } = o.fall, COLS = 9, M = 34;
    for (let c = 0; c < COLS; c++) {
      const x0 = 70 + c * (940 / (COLS - 1)) + jit(c * 3.1, 34);
      for (let j = 0; j < M; j++) {
        const sp0 = t0 + (j + hash(c * 91 + j * 7.3)) / M * (t1 - t0), Tf = 0.4 + 0.35 * hash(c * 13 + j * 5.1), Ly = 520 + 1140 * hash(c * 5.7 + j * 2.3), age = t - sp0;
        if (age < 0) continue;
        const x = x0 + jit(c * 7 + j * 3.7, 30) + (age < Tf ? Math.sin(age * 4 + c + j) * 5 : 0), r = 2.6 + 4.4 * hash(c + j * 2.2);
        if (age < Tf) { const y = -40 + (Ly + 40) * (age / Tf) ** 1.5, v = (Ly + 40) / Tf * 1.5 * (age / Tf) ** 0.5; L += `<path d="M${n(x)},${n(y - v * 0.05)} L${n(x)},${n(y)}" stroke="${C.sandHi}" stroke-width="${n(r * 0.7)}" stroke-linecap="round" opacity="0.4"/>` + grain(x, y, r, 0.95); }
        else L += grain(x, Ly, r * 0.75, 0.7);
      }
    }
  }
  if (pour > 0.01) {
    if (!o.fall) for (let i = 0; i < 5; i++) { const x0 = 150 + i * 195 + jit(i * 3, 40), pts = [{ x: x0, y: -30 }, { x: x0 + Math.sin(t * 3 + i) * 12, y: 500 }, { x: x0 + jit(i + 7, 50), y: 980 }, { x: x0 + jit(i + 9, 90), y: 1500 }, { x: x0 + jit(i + 11, 120), y: 1960 }]; L += stream(pts, 16 + 10 * hash(i), t, { a: pour, seed: 611 + i * 9, grains: 36, speed: 1.1 }); }
    L += cut(540, 1090, 560, 240, 621, C.sand, `opacity="${op(0.16 * pour)}" ${SCR}`);
  }
  if (!o.tearSep) L += tearS;
  return { svg: s, light: L, tear: tearS, lidL, lidR };
}
// the long cold grey thumb: tip at (x, y), the rest runs off the frame edge
export function thumb(o = {}) {
  const x = o.x ?? 900, y = o.y ?? 1060, s = o.s ?? 1, rot = o.rot ?? 58, press = o.press || 0, bend = o.bend ?? 22;
  // a bent thumb: the tip (pad + nail) pressed on the lid, a high knuckle with creases, the rest of the thumb angled away from it
  const dist = `<path d="M-10,0 C-10,-62 40,-92 120,-90 L250,-100 Q282,-92 286,-60 L286,60 Q282,96 250,100 L120,92 C40,90 -10,62 -10,0 Z" fill="${C.skinG}"/>
    <path d="M-4,26 C6,72 56,92 120,92 L250,100 Q282,96 286,60 L286,24 Q150,50 60,38 Q20,34 -4,26 Z" fill="${C.skinGS}" stroke="none"/>
    <path d="M-2,-24 C8,-70 56,-84 176,-82 Q190,-62 178,-44 C110,-48 52,-44 -2,-24 Z" fill="#c9ced8"/><path d="M-2,-24 C8,-40 22,-48 40,-52" stroke="#eef1f6" stroke-width="5" fill="none"/>`;
  const prox = `<path d="M-30,-100 Q10,-150 70,-142 L420,-120 Q474,-134 544,-118 L1500,-170 L1500,230 L544,130 Q474,140 420,116 L70,104 Q0,100 -30,60 Z" fill="${C.skinG}"/>
    <path d="M-30,40 L70,104 L420,116 Q474,140 544,130 L1500,230 L1500,80 L540,40 Q300,56 70,46 Z" fill="${C.skinGS}" stroke="none"/>
    <path d="M-20,-70 Q-4,-30 -18,10 M20,-92 Q38,-46 22,6 M60,-100 Q74,-54 60,-6" stroke="${C.skinGS}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M440,-110 Q470,-70 452,-24 M478,-120 Q512,-76 492,-18 M520,-114 Q548,-76 534,-28" stroke="${C.skinGS}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const g = `<ellipse cx="60" cy="24" rx="${n(190 + 40 * press)}" ry="${n(110 + 20 * press)}" fill="#05070f" opacity="${op(0.22 + 0.3 * press)}" stroke="none"/><g transform="translate(290,0) rotate(${bend}) translate(-30,0)">${prox}</g>${dist}<circle cx="268" cy="-50" r="26" fill="${C.skinG}" stroke="none"/>`;
  return { svg: `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${g}</g>`, tip: { x, y } };
}
// his face at the boy's ear: a grey cheek, the long nose, one pale eye
export function whisperFace(t = 0, o = {}) {
  const talk = o.talk || 0, ey = o.eye ?? 1, nx = -70 * (o.near ?? 1) + Math.sin(t * 0.9) * 5, jaw = talk * 30;
  let s = full(C.night0) + cut(300, 900, 700, 900, 701, "#0a1228", "", 12, 0.05);
  // the boy: hair, cheek, ear, pink collar (left)
  s += `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-60,1750 L-60,1500 Q120,1440 330,1500 L420,1960 L-60,1960 Z" fill="${C.pink}"/><path d="M-60,640 C200,560 470,760 440,1100 C430,1300 330,1480 120,1520 L-60,1520 Z" fill="${C.skin}"/>
    <path d="M-60,560 C300,500 520,720 470,1010 Q420,900 330,860 Q250,930 240,1060 Q150,1000 60,1040 L-60,1040 Z" fill="${C.hair}"/>
    <path d="M250,1010 C330,960 400,1040 384,1150 C374,1230 320,1280 270,1250 C240,1200 236,1090 250,1010 Z" fill="${C.skin}"/><path d="M284,1050 C330,1030 360,1090 344,1160 Q330,1210 300,1200 M300,1100 Q322,1120 306,1160" stroke="#c48a74" stroke-width="6" fill="none"/></g>
    <path d="M40,1130 Q90,1160 150,1128" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M52,1150 l-6,22 M84,1158 l0,24 M118,1154 l8,22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="120" cy="1280" rx="70" ry="38" fill="#f08a96" opacity="0.35"/>`;
  s += full("#2a3876", `opacity="0.72" ${MUL}`);
  // the Sandman (right), mostly shadow
  let g = `<path d="M770,640 C660,700 610,820 600,930 Q596,960 576,990 L452,1196 Q436,1232 478,1236 L556,1232 L540,1290 L560,1306 L${n(546)},${n(1336 + jaw * 0.4)} Q${n(560)},${n(1440 + jaw)} ${n(650)},${n(1470 + jaw)} Q780,${n(1500 + jaw)} 900,1470 L1160,1560 L1160,600 Z" fill="#161c2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<path d="M640,1070 L790,1030 L850,1160 L820,${n(1300 + jaw * 0.5)} L690,${n(1350 + jaw * 0.6)} L650,1230 Z" fill="#4d5464"/>${cut(738, 1135, 86, 112, 709, "#6c7484", "", 10, 0.1)}<path d="M612,1030 Q650,1110 640,1196 Q684,1306 794,1326 Q880,1296 916,1170 L936,1070 L800,1000 Z" fill="#2c3342" opacity="0.85" stroke="none"/><path d="M640,1196 Q684,1306 794,1326 Q880,1296 916,1170 L936,1074" stroke="#8a93a6" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M606,1036 Q652,1110 640,1196" stroke="#8a93a6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  g += `<path d="M604,940 L580,992 L462,1192 L500,1180 L610,1010 Z" fill="#7d8596"/><path d="M620,900 Q700,870 790,900 L780,930 Q700,906 624,934 Z" fill="#4d5464"/>`;
  g += `<path d="M560,1306 Q620,1322 700,1316" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (talk > 0.08) g += `<path d="M560,1306 Q620,1322 700,1316 Q630,${n(1330 + jaw * 1.4)} ${n(552)},${n(1320 + jaw * 0.8)} Z" fill="#05070f"/>`;
  g += `<path d="M632,996 Q690,950 760,990 Q700,1040 632,996 Z" fill="#0a0e1a"/><path d="M642,998 Q692,966 748,992 Q696,1024 642,998 Z" fill="#cfd8c8" opacity="${op(0.35 + 0.65 * ey)}"/><circle cx="686" cy="996" r="12" fill="#05070f"/><path d="M632,992 Q690,944 764,986" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) g += `<path d="M${880 + i * 34},${640 + i * 12} q${n(40 + jit(i, 20))},${n(300)} ${n(jit(i + 3, 50))},${n(820)}" stroke="${C.hairG}" stroke-width="3" fill="none" opacity="0.14"/>`;
  { // deep shadow: only the long nose edge, one grey cheek and the pale eye catch the moon; a soft dark mask covers the rest
    const id = `smws${UID++}`, ex = 690;
    g += `<defs><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="38"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="0" width="1600" height="1920"><rect x="-200" width="1600" height="1920" fill="#fff"/><g filter="url(#${id}f)" fill="#000" stroke="#000"><ellipse cx="${ex}" cy="996" rx="115" ry="62"/><path d="M612,936 L582,992 L470,1186" fill="none" stroke-width="46" stroke-linecap="round"/><ellipse cx="760" cy="1160" rx="150" ry="190" opacity="0.9"/><ellipse cx="230" cy="1120" rx="250" ry="280" opacity="0.8"/><path d="M612,936 L582,992 L470,1190 L500,1234 L556,1232 L540,1290 L560,1306 L546,1336 Q560,1440 650,1470 Q780,1500 920,1480" fill="none" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/></g></mask></defs><rect x="-200" width="1600" height="1920" fill="#02030a" opacity="0.9" mask="url(#${id})"/>`;
  }
  s += `<g transform="translate(${n(nx)},0)">${g}</g>`;
  let L = [[46, 1172], [84, 1182], [126, 1176]].map(([gx, gy], i) => grain(gx, gy, 3.6, 0.6 - i * 0.05)).join("") + `<g transform="translate(${n(nx)},0)">` + `<path d="M612,936 L582,992 L470,1190 L500,1234 L556,1232 L540,1290 L560,1306 L546,1336 Q560,1440 650,1470 Q780,1500 920,1480" fill="none" stroke="#9aa5bd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.34"/>` + cut(790, 1400, 230, 90, 705, C.moon, `opacity="0.07" ${SCR}`) + cut(730, 1150, 190, 230, 703, C.moon, `opacity="0.1" ${SCR}`) + `<circle cx="694" cy="988" r="26" fill="${C.moon}" opacity="${op(0.3 * ey)}" ${SCR}/><circle cx="694" cy="988" r="6" fill="#fff" opacity="${op(ey)}"/>`;
  for (let i = 0; i < 10; i++) { const u = (hash(i * 2.3) + t * 0.5) % 1; L += grain(lerp(548, 400, u) + jit(i * 3, 20), 1320 - 120 * u + jit(i * 5, 40) * u, 3 + 3 * hash(i), talk * (1 - u)); }
  return s + L + `</g>`;
}
// bedside background for sackDrop "beside": low camera, the boy's head on the pillow at the top, the duvet edge, the bed's wooden side, floorboards
function bedside(t) {
  let s = full("#0e1530") + rect(0, 0, W, 1230, "#111a38");
  for (let i = 0; i < 6; i++) s += `<path d="M${n(580 + i * 130 + jit(i, 10))},0 L${n(580 + i * 130 + jit(i + 5, 10))},1230" stroke="#0a1022" stroke-width="5"/>`;
  s += rect(0, 1190, W, 60, "#2a1a10", INKS);
  // floor
  s += rect(0, 1250, W, 700, "#6e4a2c");
  for (let i = 0; i < 12; i++) s += `<path d="M${n(i * 120 - 60 + jit(i, 10))},1250 L${n(i * 190 - 450)},1960" stroke="#3f2815" stroke-width="5"/>`;
  for (const y of [1330, 1450, 1620, 1840]) s += `<path d="M0,${y} H1080" stroke="#3f2815" stroke-width="3" opacity="0.6"/>`;
  // the bed's side (left): wooden frame, legs, dark underneath
  s += `<path d="M-20,1330 L580,1330 L580,1420 L-20,1420 Z" fill="#05070f"/><path d="M-20,830 L580,830 L580,1330 L-20,1330 Z" fill="${C.wood}" ${INKS}/><path d="M-20,1010 H580 M-20,1170 H580" stroke="${C.woodS}" stroke-width="5"/><path d="M520,830 L580,830 L580,1420 L520,1420 Z" fill="${C.woodS}" ${INKS}/>`;
  // the striped wool throw folded on the boards beside the bed
  s += `<path d="M-30,1560 L520,1540 L570,1700 L-30,1730 Z" fill="#8a94b4" ${INKS}/><path d="M-30,1730 L570,1700 L572,1730 L-30,1764 Z" fill="#6c7698"/>`;
  for (const [a, b] of [[1590, 1608], [1630, 1650], [1672, 1694]]) s += `<path d="M-20,${a + 6} L530,${a - 10} L548,${a + 6} L-20,${b + 22} Z" fill="#b9414f"/>`;
  // pillow + duvet edge
  s += cut(300, 260, 420, 250, 1401, "#e6ebf6", INKS, 12, 0.05) + cut(330, 330, 300, 170, 1403, "#cdd5e6", "", 12, 0.05);
  const k = boyFace({ squeeze: 0.3, t }), H = k;
  s += faceG(H, 300, 310, 3.5, -6);
  s += `<path d="M-30,520 Q200,450 420,500 Q540,520 600,560 L610,880 Q400,930 200,890 Q60,870 -30,900 Z" fill="#f7f3ea" ${INKS}/><path d="M-30,790 Q200,760 420,800 Q540,810 610,790 L610,880 Q400,930 200,890 Q60,870 -30,900 Z" fill="#d9d2c6" opacity="0.8"/>`;
  for (let i = 0; i < 7; i++) { const x = 30 + hash(i * 3.3) * 540, y = 590 + hash(i * 5.9) * 250; s += `<path d="M${n(x - 9)},${n(y)} h18 M${n(x)},${n(y - 9)} v18" stroke="#7a93c4" stroke-width="5" stroke-linecap="round"/>`; }
  return s;
}
// the boy lying on the pillow, drawn as the close-up face (eyes closed) at the pillow of the cottage bed: the duvet front is drawn over his chin.
// o { X, Y, Z (the head centre), w (face width, m), rot, squeeze, sand (grit on the lids, the same specks as the close-ups) }
export function lyingBoy(c, t = 0, o = {}) {
  const pl = P(c, o.X ?? -1.8, o.Y ?? 0.9, o.Z ?? 4.93), sc = (o.w ?? 0.24) * pl.s / 100, rot = o.rot ?? -7, f = boyFace({ squeeze: o.squeeze || 0, t }), T = xf(pl.x, pl.y, sc, rot);
  return { svg: faceG(f, pl.x, pl.y, sc, rot), light: faceGrit(T, f, o.sand || 0, 0.3, { halo: 0, k: o.k ?? 0.5, a: 0.4 }), p: { x: pl.x, y: pl.y, s: sc * 100 }, eyes: [T(-24, 2), T(24, 2)] };
}
// the Sandman's grey hand with its coat cuff, ONE joined shape (outline pass under a fill pass): pinches the sack neck (open 0) or lets go (open 1).
// local origin = the pinch point on the neck, the sleeve comes from above the frame
function greyHand(open) {
  const caps = [], op1 = ease(clamp(open));
  for (let i = 0; i < 4; i++) { const x = -54 + i * 36, o = (i - 1.5);
    caps.push({ w: 31 - (i === 3 ? 4 : 0), pts: [[x, -50], [lerp(x * 0.5, x * 1.35 + o * 14, op1), lerp(25, 55, op1)], [lerp(x * 0.2 + 8, x * 1.8 + o * 36, op1), lerp(78 - (i % 2) * 8, 118 + (i % 2) * 12, op1)]] }); }
  caps.push({ w: 34, pts: [[-70, -170], [lerp(-96, -128, op1), lerp(-90, -80, op1)], [lerp(-46, -168, op1), lerp(-4, -14, op1)]] });
  const palm = "M-74,-270 Q-84,-130 -68,-50 L68,-50 Q84,-130 74,-270 Z";
  const cap = (c, w, col) => `<path d="M${c.pts.map((q) => n(q[0]) + "," + n(q[1])).join(" Q")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let g = `<path d="M-100,-1700 L100,-1700 L92,-340 L-92,-340 Z" fill="${C.coat}" stroke="${INK}" stroke-width="5"/><path d="M-100,-1700 L-40,-1700 L-44,-340 L-92,-340 Z" fill="${C.coatS}" stroke="none"/>`;
  g += `<path d="M-96,-1000 Q-20,-980 60,-1010 M-92,-640 Q-10,-620 70,-650" stroke="${C.coatS}" stroke-width="5" fill="none"/>`;
  g += `<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>` + caps.map((c) => cap(c, c.w + 14, INK)).join("");
  g += `<path d="${palm}" fill="${C.skinG}" stroke="${C.skinG}" stroke-width="2"/>` + caps.map((c) => cap(c, c.w, C.skinG)).join("");
  g += `<path d="M-60,-140 Q-8,-120 56,-142 M-48,-84 Q0,-70 50,-88" stroke="${C.skinGS}" stroke-width="5" fill="none" stroke-linecap="round"/>` + caps.slice(0, 4).map((c) => `<path d="M${n(c.pts[0][0] + 4)},${n(c.pts[0][1] + 6)} Q${n(c.pts[1][0] + 4)},${n(c.pts[1][1])} ${n(c.pts[2][0] + 4)},${n(c.pts[2][1] - 6)}" stroke="${C.skinGS}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`).join("");
  g += `<path d="M-98,-352 L98,-352 L92,-250 L-92,-250 Z" fill="${C.coatL}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-94,-310 L94,-310" stroke="${C.coatS}" stroke-width="5"/>`;
  return `<g stroke-linejoin="round">${g}</g>`;
}
// the sack as it lies on the floor beside the bed (a world prop): p = { x, y (ground), s }
export function sackFloor(p, o = {}) {
  const k = p.s / 100, bulge = o.bulge || 0, pts = ringPts(0, -25, 36 + 4 * bulge, 27 + 3 * bulge, 1811, 14, 0.07);
  const g = `<ellipse cx="0" cy="1" rx="44" ry="8" fill="#02030a" opacity="0.5"/><path d="${blob(pts)}" fill="${C.sack}" ${INKS}/><path d="M-30,-28 Q-34,-8 -14,2 Q-26,-12 -22,-40 Z" fill="${C.sackS}" stroke="none" opacity="0.8"/>
    <path d="M-12,-46 Q-16,-62 -6,-74 Q4,-70 14,-72 Q8,-60 12,-46 Z" fill="${C.sack}" ${INKS}/><path d="M-13,-50 Q0,-44 14,-50" stroke="#3b2f22" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M4,-44 Q10,-24 2,-2" stroke="${C.sackS}" stroke-width="1.4" fill="none" stroke-dasharray="4 3"/><path d="M14,-30 l11,-3 l3,10 l-11,3 Z" fill="#a58f66" stroke="none"/>`;
  return { svg: `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${n(k * 100) / 100})">${g}</g>`, light: o.grit === 0 ? "" : grains(p.x + 40 * k, p.y, 46 * k, 5, 1821, 0.6, Math.max(1.4, 2.2 * k)) };
}
// the grey sleeve and knuckle reaching over the mattress edge to the boy's lid (a sliver in the wide shots): from the world point a to the point b
export function bedSleeve(c, o = {}) {
  const a = P(c, o.ax ?? -1.5, o.ay ?? 0.62, o.az ?? 4.22), b = P(c, o.bx ?? -1.7, o.by ?? 0.9, o.bz ?? 4.8), w = (o.w ?? 0.055) * b.s, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
  const cu = { x: lerp(a.x, b.x, 0.7), y: lerp(a.y, b.y, 0.7) };
  return `<g ${INKS}><path d="M${n(a.x - nx)},${n(a.y - ny)} L${n(cu.x - nx * 0.8)},${n(cu.y - ny * 0.8)} L${n(cu.x + nx * 0.8)},${n(cu.y + ny * 0.8)} L${n(a.x + nx)},${n(a.y + ny)} Z" fill="${C.coat}"/><path d="M${n(cu.x - nx * 0.9)},${n(cu.y - ny * 0.9)} L${n(lerp(cu.x, b.x, 0.3) - nx * 0.8)},${n(lerp(cu.y, b.y, 0.3) - ny * 0.8)} L${n(lerp(cu.x, b.x, 0.3) + nx * 0.8)},${n(lerp(cu.y, b.y, 0.3) + ny * 0.8)} L${n(cu.x + nx * 0.9)},${n(cu.y + ny * 0.9)} Z" fill="${C.coatL}"/><ellipse cx="${n(lerp(cu.x, b.x, 0.62))}" cy="${n(lerp(cu.y, b.y, 0.62))}" rx="${n(w * 0.8)}" ry="${n(w * 0.65)}" fill="${C.skinG}"/></g>`;
}
// "Until": the sack hangs from the grey hand, the hand opens above the floor, the sack drops and thumps down beside the bed, the hand pulls back up
// o { fall 0..1 (0 = hanging, 1 = on the boards), open 0..1 (the hand lets go), lift 0..1 (hand pulls up and out), sl 0..1 (squash on landing), puff, bulge }
export function sackDrop(t = 0, o = {}) {
  const puff = o.puff || 0, bulge = o.bulge || 0, fall = clamp(o.fall || 0), sl = ease(clamp(o.sl || 0)), cx = 640, cy = 1500, H0 = 1000;
  const BK = 0.6, BX = 770, BY = 1640, wrapB = (x) => `<g transform="translate(${n(BX - cx * BK)},${n(BY - (cy + 370) * BK)}) scale(${BK})">${x}</g>`;
  const dy = -(1 - fall * fall) * H0 + (fall < 1 ? Math.sin(t * 2.2) * 4 * (1 - fall) : 0);
  let s = bedside(t);
  s += wrapB(`<ellipse cx="${cx}" cy="${cy + 330}" rx="${n(420 * (0.4 + 0.6 * fall))}" ry="70" fill="#02030a" opacity="${op(0.15 + 0.45 * fall)}"/>`);
  const b0 = 3.6 + Math.sin(t * 3.1) * 0.8, b1 = 5.6 + Math.sin(t * 2.3 + 1) * 0.6, rx = 340 * (1 + 0.1 * sl), ry = 390 * (1 - 0.13 * sl);
  const pts = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * TAU, dA = (a0) => { let d = Math.abs(an - a0) % TAU; if (d > Math.PI) d = TAU - d; return Math.exp(-d * d / 0.14); }, r = 1 + jit(i * 3.7 + 11, 0.07) + bulge * (0.3 * dA(b0) + 0.2 * dA(b1)) + 0.1 * sl * dA(Math.PI / 2 + 0.7) + 0.1 * sl * dA(Math.PI / 2 - 0.7) - 0.08 * sl * dA(Math.PI / 2); return { x: cx + Math.cos(an) * rx * r, y: cy + Math.sin(an) * ry * r }; });
  let g = `<path d="M${cx - 90},${cy - 350} Q${cx - 40},${cy - 520} ${cx - 130},${cy - 640} L${cx + 80},${cy - 660} Q${cx + 40},${cy - 520} ${cx + 100},${cy - 350} Z" fill="${C.sack}"/><path d="${blob(pts)}" fill="${C.sack}"/>`;
  g += `<path d="M${cx - 300},${cy - 60} Q${cx - 330},${cy + 250} ${cx - 60},${cy + 350} Q${cx - 190},${cy + 120} ${cx - 170},${cy - 290} Q${cx - 280},${cy - 220} ${cx - 300},${cy - 60} Z" fill="${C.sackS}" stroke="none" opacity="0.8"/>`;
  g += `<path d="M${cx + 30},${cy - 360} Q${cx + 110},${cy} ${cx + 40},${cy + 370}" stroke="${C.sackS}" stroke-width="7" fill="none" stroke-dasharray="26 20"/><path d="M${cx + 130},${cy - 40} l120,-20 l22,120 l-120,22 Z" fill="#a58f66"/><path d="M${cx + 142},${cy - 22} l100,-16 M${cx + 160},${cy + 80} l100,-18" stroke="#3b2f22" stroke-width="5" stroke-dasharray="12 10"/>`;
  g += `<path d="M${cx - 110},${cy - 392} Q${cx},${cy - 440} ${cx + 110},${cy - 396}" stroke="#3b2f22" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  if (bulge > 0.05) g += `<path d="M${n(cx + Math.cos(b0) * 300)},${n(cy + Math.sin(b0) * 330)} q${n(Math.cos(b0) * 60 - 30)},${n(Math.sin(b0) * 60)} ${n(Math.cos(b0) * 80)},${n(Math.sin(b0) * 80 + 50)}" stroke="${C.sackS}" stroke-width="9" fill="none" opacity="${op(bulge)}"/>`;
  const dyH = -H0 - ease(clamp(o.lift || 0)) * 2000;
  s += wrapB(`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="translate(0,${n(dy)})">${g}</g><g transform="translate(${cx - 12},${n(cy - 548 + dyH + (o.lift ? 0 : Math.sin(t * 2.2) * 4))}) scale(1.9)">${greyHand(o.open || 0)}</g>`) + full("#2a3876", `opacity="0.6" ${MUL}`);
  let L = "";
  if (fall >= 1) {
    const fy = cy + 350; L += stream([{ x: cx + 40, y: fy - 20 }, { x: cx + 120, y: fy + 10 }, { x: cx + 230, y: fy + 30 }], 8, t, { seed: 801, grains: 14, speed: 0.7, a: sl * (1 - clamp(o.settle || 0)) }) + pile(cx + 250, fy + 44, 90 * sl, 22 * sl, 803, sl);
    if (puff > 0.01 && puff < 1) {
      const fa = 1 - puff;
      for (const d of [-1, 1]) L += lightBlobs(cx + d * (300 + 190 * puff), fy - 60 * puff, [260 * (0.4 + puff), 150 * (0.4 + puff)], C.sand, [0.16 * fa, 0.24 * fa], 805 + d, 0.6);
      for (let i = 0; i < 90; i++) { const d = i % 2 ? 1 : -1, v = 160 + 420 * hash(i * 3.1), an = -0.15 - hash(i * 5.3) * 1.1; L += grain(cx + d * (260 + Math.cos(an) * v * puff), fy + Math.sin(an) * v * puff + 380 * puff * puff * hash(i * 7.7), 3 + 5 * hash(i), fa); }
    }
  }
  L = faceGrit(xf(300, 310, 3.5, -6), boyFace({ squeeze: 0.3, t }), o.sand ?? 0.3, 0.3, { halo: 0, k: 0.8, a: 0.8 }) + wrapB(L);
  return { svg: s, light: L };
}

// ================================================================= the nanny's tale (paper silhouettes, candle colours)
function paperBg(cx, cy, deep = 0) {
  const cols = ["#a8501f", "#c96f28", "#e39a3e", "#f6c26a"].map((c) => mix(c, "#4a1c14", deep));
  let s = full(mix("#7a3414", "#2a0f0c", deep));
  [980, 760, 520, 300].forEach((r, i) => { s += cut(cx, cy, r, r * 1.15, 901 + i * 13, cols[i], "", 16, 0.07); });
  for (let i = 0; i < 40; i++) s += `<circle cx="${n(hash(i * 3.3) * W)}" cy="${n(hash(i * 5.1) * H)}" r="${n(1.5 + 2 * hash(i))}" fill="#5a2410" opacity="0.25"/>`;
  return s;
}
function paperFrame() {
  let d = `M0,0 L1080,0 L1080,330`; for (let i = 0; i < 6; i++) d += ` Q${1080 - i * 180 - 90},${420 + (i % 2) * 20} ${1080 - (i + 1) * 180},330`;
  return `<path d="${d} Z" fill="${C.paperD}"/><path d="M0,300 Q70,900 26,1920 L0,1920 Z M1080,300 Q1010,900 1054,1920 L1080,1920 Z" fill="${C.paperD}"/><path d="M0,1560 Q300,1530 540,1548 Q800,1566 1080,1540 L1080,1920 L0,1920 Z" fill="#3a1c10"/><path d="M0,1590 Q300,1560 540,1578 Q800,1596 1080,1570 L1080,1920 L0,1920 Z" fill="${C.paperD}"/>`;
}
const marble = (x, y, r, a = 1) => lightBlobs(x, y, [r * 3.4, r * 2], C.sand, [0.2 * a, 0.3 * a], 931) + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#fff6d8" opacity="${op(a)}"/><path d="M${n(x - r * 0.5)},${n(y + r * 0.1)} q${n(r * 0.5)},${n(-r * 0.9)} ${n(r)},${n(-r * 0.1)}" stroke="#e0a030" stroke-width="${n(r * 0.22)}" fill="none" opacity="${op(a)}"/>`;
export function moonNest(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1000, s = o.s ?? 1, open = o.open ?? 1, reach = o.reach ?? 1, t = o.t || 0, paper = o.paper ?? false, bk = o.beak ?? 1, crook = o.crook ?? 0;
  const dk = paper ? C.paperD : "#2a2f42", body = paper ? C.paperD : "#aeb6c4", beak = paper ? "#f0b04a" : "#d9a13a", eyeC = paper ? "#fff3c8" : "#f4f0d0";
  let g = `<path d="M-196,-40 A200,200 0 1 0 196,-40 A260,260 0 0 1 -196,-40 Z" fill="#fff0c4" stroke="${paper ? "none" : INK}" stroke-width="3"/>`;
  for (const [cx, cy, r] of [[-110, 110, 22], [60, 150, 30], [140, 70, 14], [-30, 170, 12]]) g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f0d898"/>`;
  [-78, 0, 78].forEach((cx, i) => {
    const bobY = Math.sin(t * 3 + i * 2) * 5 * reach, hy = -4 - reach * 22 + bobY - (i === 1 ? 14 : 0), op1 = open * (0.6 + 0.4 * Math.sin(t * 5 + i * 1.7) ** 2) * 24, tilt = (i - 1) * 9;
    for (const d of [-1, 1]) { const hx = cx + d * (40 + 6 * i), hyy = hy - 46 - reach * 44 + Math.sin(t * 4 + i + d) * 6; g += `<path d="M${cx + d * 22},${hy + 34} Q${cx + d * 44},${hy} ${hx},${n(hyy)}" stroke="${dk}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${hx},${n(hyy)} l${d * -8},-16 M${hx},${n(hyy)} l${d * 3},-19 M${hx},${n(hyy)} l${d * 13},-13" stroke="${dk}" stroke-width="4.5" stroke-linecap="round"/>`; }
    g += `<g transform="translate(${cx},${n(hy)}) rotate(${tilt})"><path d="M-22,44 Q-26,10 0,8 Q26,10 22,44 Z" fill="${body}" stroke="${dk}" stroke-width="3"/><path d="M-30,-8 l-12,-20 l16,6 Z M30,-8 l12,-20 l-16,6 Z" fill="${body}" stroke="${dk}" stroke-width="3"/><circle r="31" fill="${body}" stroke="${dk}" stroke-width="3"/>
      <g transform="translate(-10,8) rotate(${n((i - 1) * 10 * crook)}) scale(${bk}) translate(10,-8)">
        <path d="M5,9 L-24,13 Q-12,21 5,19 Z" fill="#1a0a08"/>
        <g transform="rotate(${n(op1 * 0.95)},6,9)"><path d="M6,9 Q-8,9 -22,13 Q-25,23 -15,26 Q0,27 9,20 Z" fill="${beak}" stroke="${dk}" stroke-width="2.6" stroke-linejoin="round"/></g>
        <g transform="rotate(${n(-op1 * 0.3)},6,9)"><path d="M7,-5 Q-8,-9 -23,1 Q-31,8 -28,21 Q-22,12 -13,10 Q-2,9 8,9 Z" fill="${beak}" stroke="${dk}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-1,-4 Q-14,-4 -24,3" stroke="#fff3c8" stroke-width="2" fill="none" opacity="0.75" stroke-linecap="round"/><circle cx="-8" cy="1.5" r="1.7" fill="${dk}"/></g>
      </g>
      <circle cx="-14" cy="-13" r="10.5" fill="${eyeC}"/><circle cx="9" cy="-14" r="8.6" fill="${eyeC}"/><circle cx="-17" cy="-10.5" r="4.2" fill="${C.paperD}"/><circle cx="6.5" cy="-11.5" r="3.6" fill="${C.paperD}"/>
    </g>`;
  });
  let nest = "";
  for (let i = 0; i < 46; i++) { const a = hash(i * 3.1) * TAU, r = 0.35 + 0.65 * hash(i * 5.3), px = Math.cos(a) * 128 * r, py = 58 + Math.sin(a) * 28 * r, an = jit(i * 7.7, 0.5), ln = 46 + 40 * hash(i * 9.1); nest += `<path d="M${n(px - Math.cos(an) * ln)},${n(py - Math.sin(an) * ln * 0.4)} L${n(px + Math.cos(an) * ln)},${n(py + Math.sin(an) * ln * 0.4)}" stroke="${paper ? (i % 3 ? "#3a1c10" : "#6a3414") : ["#c98a2e", "#8a5a1a", "#e0b050"][i % 3]}" stroke-width="${n(5 + 3 * hash(i))}" stroke-linecap="round"/>`; }
  g += cut(0, 62, 132, 34, 941, paper ? "#3a1c10" : "#8a5a1a", "", 12, 0.08) + nest;
  const svg = `<g transform="translate(${n(x)},${n(y)}) scale(${s})">${g}</g>`;
  return { svg, light: lightBlobs(x, y + 60 * s, [420 * s, 290 * s], "#fff0c4", [0.1, 0.14], 943) };
}
export function tale(t = 0, o = {}) {
  const sc = o.scene || "a", u = clamp(o.u ?? 0.5), ground = 1572;
  let s = "", L = "", focus = null;
  if (sc === "a") {
    s += paperBg(430, 1150);
    const awake = u < 0.62, slump = ease(clamp((u - 0.5) / 0.3));
    let g = `<path d="M96,1150 L122,1150 L122,${ground} L96,${ground} Z M588,1300 L612,1300 L612,${ground} L588,${ground} Z M96,1420 L612,1420 L612,1466 L96,1466 Z" /><circle cx="109" cy="1136" r="20"/><circle cx="600" cy="1288" r="16"/>`;
    g += `<path d="M128,1424 Q130,1330 220,1340 Q250,1380 240,1424 Z"/><path d="M290,1424 Q420,1300 600,1410 L600,1424 Z"/>`;
    g += `<g transform="rotate(${n(-slump * 24)},300,1420)"><path d="M262,1424 Q256,1300 300,1284 Q344,1300 338,1424 Z"/><circle cx="300" cy="1236" r="48"/><path d="M262,1210 Q270,1170 310,1172 Q350,1180 344,1214 Q300,1190 262,1210 Z"/><path d="M300,1190 q4,-26 26,-24 q-12,8 -10,26 Z"/>
      ${(() => { // the raised arms come down over ~0.5 s (a short flinch outward first), the eyes close once they are down
      const dn = ease(clamp((u - 0.4) / 0.22)), fl = Math.sin(dn * Math.PI) * 18, wv = (1 - dn) * 10, q = (a1, a2) => lerp(a1, a2, dn);
      const hl = [q(214, 256) - fl, q(1230 + Math.sin(t * 9) * wv, 1410)], hr = [q(392, 352) + fl, q(1220 + Math.cos(t * 9) * wv, 1410)], cl = [q(220, 250) - fl * 0.8, q(1290, 1370) - fl * 0.5], cr = [q(384, 356) + fl * 0.8, q(1280, 1370) - fl * 0.5];
      return `<path d="M270,1320 Q${n(cl[0])},${n(cl[1])} ${n(hl[0])},${n(hl[1])} M330,1320 Q${n(cr[0])},${n(cr[1])} ${n(hr[0])},${n(hr[1])}" stroke="${C.paperD}" stroke-width="15" fill="none" stroke-linecap="round"/>` + (dn > 0.55 ? `<path d="M276,1238 q10,8 20,0 M306,1238 q10,8 20,0" stroke="#c96f28" stroke-width="4" fill="none" stroke-linecap="round" opacity="${op((dn - 0.55) * 4)}"/>` : ""); })()}</g>`;
    s += `<g fill="${C.paperD}">${g}</g>`;
    const sm = sandman(null, { p: { x: 830, y: ground, s: 250 }, dir: -1, pose: "throw", amt: ease(clamp(u / 0.2)), throwU: clamp((u - 0.12) / 0.45), silhouette: 1, silCol: C.paperD, bulge: clamp((u - 0.85) / 0.1) }, t);
    s += sm.svg + paperFrame(); L += sm.light;
    // the marbles stay in the head (under the slumped, closed eyes) until "jump", then arc to the sack's lip and drop in behind it
    const mj = o.mj ?? -1, rot = (x, y) => { const an = -slump * 24 * Math.PI / 180, dx = x - 300, dy = y - 1420; return { x: 300 + dx * Math.cos(an) - dy * Math.sin(an), y: 1420 + dx * Math.sin(an) + dy * Math.cos(an) }; };
    const Bm = { x: sm.sack.x - 12, y: sm.sack.y - 104 };
    let mb = "";
    for (let i = 0; i < 2; i++) {
      const A = rot(286 + 28 * i, 1236);
      if (mj <= 0) { mb += marble(A.x, A.y, awake ? 9 : 7, awake ? 1 : 0.8); continue; }
      const m = ease(clamp(mj)), K = { x: 560 + 40 * i, y: 800 - 90 * i }, B = { x: Bm.x + (i ? 12 : -12), y: Bm.y + 14 };
      const x = (1 - m) ** 2 * A.x + 2 * m * (1 - m) * K.x + m * m * B.x, y = (1 - m) ** 2 * A.y + 2 * m * (1 - m) * K.y + m * m * B.y;
      mb += marble(x, y, (10 + 14 * Math.sin(Math.min(1, m * 1.1) * Math.PI * 0.6)) * (1 - 0.35 * clamp((m - 0.85) / 0.15)), 1) + stream([{ x: lerp(A.x, x, 0.55), y: lerp(A.y, y, 0.55) }, { x: lerp(A.x, x, 0.82), y: lerp(A.y, y, 0.82) - 10 }, { x, y }], 3, t, { a: 0.7 * Math.sin(Math.min(1, m) * Math.PI), seed: 951 + i, grains: 8, core: 0.4 });
    }
    // clip at the lip: nothing of the marbles shows below the sack's mouth, the outlined lip is drawn over them
    L += `<clipPath id="smlip"><path clip-rule="evenodd" d="M-200,-200 H1300 V2200 H-200 Z M${n(Bm.x - 70)},${n(Bm.y + 6)} H${n(Bm.x + 70)} V1900 H${n(Bm.x - 70)} Z"/></clipPath><g clip-path="url(#smlip)">${mb}</g>`;
    L += `<path d="M${n(Bm.x - 52)},${n(Bm.y + 6)} Q${n(Bm.x - 40)},${n(Bm.y - 26)} ${n(Bm.x)},${n(Bm.y - 24)} Q${n(Bm.x + 40)},${n(Bm.y - 26)} ${n(Bm.x + 52)},${n(Bm.y + 6)} Q${n(Bm.x)},${n(Bm.y + 22)} ${n(Bm.x - 52)},${n(Bm.y + 6)} Z" fill="${C.paperD}" stroke="#e39a3e" stroke-width="5" stroke-linejoin="round"/><path d="M${n(Bm.x - 40)},${n(Bm.y + 6)} Q${n(Bm.x)},${n(Bm.y + 16)} ${n(Bm.x + 40)},${n(Bm.y + 6)}" stroke="#a8501f" stroke-width="3" fill="none"/>`;
  } else if (sc === "b") {
    const MX = 690, MY = 900;
    s += paperBg(MX, MY, 0.5);
    for (let i = 0; i < 22; i++) { const x = 60 + hash(i * 3.7) * 960, y = 460 + hash(i * 5.3) * 900, r = 7 + 9 * hash(i); if (Math.hypot(x - MX, y - MY) > 290) s += `<path d="M${n(x)},${n(y - r)} L${n(x + r * 0.3)},${n(y - r * 0.3)} L${n(x + r)},${n(y)} L${n(x + r * 0.3)},${n(y + r * 0.3)} L${n(x)},${n(y + r)} L${n(x - r * 0.3)},${n(y + r * 0.3)} L${n(x - r)},${n(y)} L${n(x - r * 0.3)},${n(y - r * 0.3)} Z" fill="#f6c26a" opacity="${op(0.5 + 0.4 * Math.sin(t * 2 + i) ** 2)}"/>`; }
    const nest = moonNest({ x: MX, y: MY, s: 1, open: o.open ?? 1, reach: o.reach ?? 1, t, paper: true, beak: o.beak ?? 1, crook: o.crook ?? 0 });
    L += nest.light; s += nest.svg;
    let v = `M0,1920 L0,1640`; const roofs = [[0, 150, 1560], [150, 300, 1620], [300, 380, 1480], [380, 560, 1600], [560, 720, 1570], [720, 900, 1630], [900, 1080, 1580]];
    for (const [x0, x1, py] of roofs) v += ` L${x0},${py + 90} L${(x0 + x1) / 2},${py} L${x1},${py + 90}`;
    s += `<path d="${v} L1080,1920 Z" fill="${C.paperD}"/><path d="M332,1480 L340,1380 L348,1480 Z" fill="${C.paperD}"/>`;
    for (const [x, y] of [[60, 1700], [210, 1740], [450, 1720], [640, 1700], [800, 1750], [980, 1710]]) s += rect(x, y, 26, 34, "#f6c26a", `opacity="0.85"`);
    const A = { x: 150, y: 1650 }, B = { x: 586, y: 1090 }, dxl = B.x - A.x, dyl = B.y - A.y, ll = Math.hypot(dxl, dyl), nx = -dyl / ll * 30, ny = dxl / ll * 30;
    let lad = ""; for (const d of [-1, 1]) lad += `M${n(A.x + d * nx)},${n(A.y + d * ny)} L${n(B.x + d * nx)},${n(B.y + d * ny)} `;
    for (let i = 1; i < 15; i++) { const q = { x: lerp(A.x, B.x, i / 15), y: lerp(A.y, B.y, i / 15) }; lad += `M${n(q.x - nx)},${n(q.y - ny)} L${n(q.x + nx)},${n(q.y + ny)} `; }
    L += `<path d="${lad}" stroke="#fff0c4" stroke-width="26" opacity="0.2" fill="none" stroke-linecap="round" ${SCR}/><path d="${lad}" stroke="#fff6dc" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.95"/>`;
    // the climb goes rung by rung: the foot is planted on one rung and the hand on another; the body rises one rung with the hand pinned
    // (the arm folds), then the hand lets go, reaches the next rung and lands (foot and hand always on rungs when they hold)
    const NR = 9, cl = clamp(o.climb ?? u), r = cl * NR, st0 = cl >= 1 ? NR - 1 : Math.min(NR - 1, Math.floor(r)), fr = cl >= 1 ? 1 : r - st0;
    const RP = (i) => ({ x: lerp(A.x, B.x, i / 15), y: lerp(A.y, B.y, i / 15) });
    const bodyA = ease(clamp(fr / 0.35)), hndB = ease(clamp((fr - 0.35) / 0.4)), F = 1 + st0 + bodyA, fp = RP(F), hp0 = RP(1 + st0 + 5 + hndB), lift = Math.sin(Math.PI * hndB) * 16;
    const stepPh = fr < 0.35 && cl < 1 ? 0.25 * Math.sin(Math.PI * fr / 0.35) * (st0 % 2 ? 1 : -1) : 0;
    const sm = sandman(null, { p: { x: fp.x - 4, y: fp.y + 2, s: 150 }, dir: 1, pose: "stand", leanO: 4, rot: 22, walk: stepPh, handT: { x: hp0.x - lift * 0.8, y: hp0.y - lift * 0.6 }, silhouette: 1, silCol: C.paperD }, t);
    const lp = { x: sm.sack.x + 30, y: sm.sack.y - 55 };
    L += sm.svg + sm.light + marble(sm.sack.x - 6, sm.sack.y - 30, 5, 0.95) + marble(sm.sack.x + 9, sm.sack.y - 22, 5, 0.95);
    L += `<path d="M${n(lp.x - 30)},${n(lp.y + 4)} Q${n(lp.x - 22)},${n(lp.y - 15)} ${n(lp.x)},${n(lp.y - 14)} Q${n(lp.x + 24)},${n(lp.y - 15)} ${n(lp.x + 30)},${n(lp.y + 4)} Q${n(lp.x)},${n(lp.y + 14)} ${n(lp.x - 30)},${n(lp.y + 4)} Z" fill="${C.paperD}" stroke="#e39a3e" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += paperFrame();
    if (o.zs) focus = { k: o.zs, x: sm.sack.x, y: sm.sack.y - 20, tx: 540, ty: 1150 };
    if (o.zn) focus = { k: o.zn, x: MX, y: MY, tx: 540, ty: 1230 };
  } else {
    s += paperBg(640, 1160);
    s += rect(120, 700, 280, 330, "#f6c26a") + `<path d="M120,700 h280 v330 h-280 Z M213,700 v330 M306,700 v330 M120,810 h280 M120,920 h280" stroke="${C.paperD}" stroke-width="12" fill="none"/><path d="M96,680 Q170,820 110,1060 L96,1060 Z M424,680 Q350,820 410,1060 L424,1060 Z M90,670 L430,670 L430,696 L90,696 Z" fill="${C.paperD}"/>`;
    const wide = 0.6 + 0.4 * u;
    let g = `<path d="M60,1130 L88,1130 L88,${ground} L60,${ground} Z M560,1330 L584,1330 L584,${ground} L560,${ground} Z M60,1430 L584,1430 L584,1476 L60,1476 Z"/><circle cx="74" cy="1114" r="20"/><circle cx="572" cy="1318" r="16"/>`;
    g += `<path d="M92,1434 Q90,1290 200,1270 Q320,1280 330,1434 Z"/><circle cx="232" cy="1300" r="52"/><path d="M232,1252 q4,-28 28,-26 q-14,8 -12,28 Z"/><path d="M250,1434 Q270,1350 330,1356 Q470,1330 584,1434 Z"/><circle cx="286" cy="1358" r="15"/><circle cx="322" cy="1362" r="15"/>`;
    // the nanny on her chair
    g += `<path d="M908,1090 L926,1090 L926,${ground} L908,${ground} Z M760,1336 L926,1336 L926,1362 L760,1362 Z M764,1362 L782,1362 L782,${ground} L764,${ground} Z"/>`;
    g += `<path d="M690,${ground} Q680,1400 756,1326 L906,1326 Q940,1440 934,${ground} Z"/><path d="M768,1334 Q744,1210 796,1128 Q850,1104 892,1138 Q922,1236 906,1334 Z"/>`;
    g += `<g transform="rotate(${n(Math.sin(t * 6) * 1.5 * (o.talk ?? 1))},806,1090)"><circle cx="806" cy="1054" r="45"/><path d="M764,1046 l-24,14 l20,8 l-6,14 l14,6 Q770,1108 796,1100 Z"/><path d="M790,1004 Q840,980 872,1020 Q886,1060 866,1090 Q850,1040 800,1024 Z"/><path d="M786,1010 q-10,-14 4,-18 q6,-12 18,-4 q10,-10 20,0 q12,-6 18,6 q14,0 12,14 Z"/><circle cx="872" cy="1076" r="20"/></g>`;
    g += `<path d="M800,1180 Q730,1250 664,1236" stroke="${C.paperD}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M826,1176 Q${n(760 + 8 * Math.sin(t * 2.1))},${n(1150 - 10 * Math.sin(t * 1.7))} ${n(716 + 10 * Math.sin(t * 2.1))},${n(1104 - 12 * Math.sin(t * 1.7))} L${n(712 + 22 * Math.sin(t * 2.4))},${n(1052 - 26 * (0.5 + 0.5 * Math.sin(t * 1.7 + 1)))}" stroke="${C.paperD}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<path d="M614,1238 L690,1238 L676,1256 L628,1256 Z M644,1170 L660,1170 L660,1240 L644,1240 Z"/>`;
    s += `<g fill="${C.paperD}">${g}</g>` + paperFrame();
    for (const ex of [214, 252]) s += `<path d="M${ex - 16},1298 Q${ex},${n(1298 - 20 * wide)} ${ex + 16},1298 Q${ex},${n(1298 + 15 * wide)} ${ex - 16},1298 Z" fill="#fff6dc"/><circle cx="${ex + 5}" cy="1298" r="${n(5.5 * wide)}" fill="${C.paperD}"/>`;
    const fl = 1 + 0.08 * Math.sin(t * 17);
    L += lightBlobs(652, 1130, [460, 280, 130], "#ffe2a0", [0.1 * fl, 0.14 * fl, 0.2 * fl], 961) + `<path d="M652,1168 Q634,1136 652,${n(1092 - 6 * fl)} Q670,1136 652,1168 Z" fill="#fff6dc"/><path d="M652,1164 Q644,1144 652,1124 Q660,1144 652,1164 Z" fill="${C.sand}"/>`;
  }
  return focus ? `<g transform="translate(${n(focus.tx)},${n(focus.ty)}) scale(${n(focus.k * 1000) / 1000}) translate(${n(-focus.x)},${n(-focus.y)})">${s + L}</g>` : s + L;
}

// ================================================================= the morning after
export function morning(t = 0, o = {}) {
  let s, L = "";
  if ((o.view || "pillow") === "pillow") {
    s = full("#e6e2da") + rect(0, 0, W, 700, C.wood) + `<path d="M0,700 L1080,700" stroke="${INK}" stroke-width="5"/><path d="M0,230 L1080,230 M0,470 L1080,470" stroke="${C.woodS}" stroke-width="5"/>`;
    s += cut(540, 1140, 470, 350, 1001, "#fbf8f2", `stroke="${INK}" stroke-width="5"`, 12, 0.04) + cut(540, 1150, 210, 170, 1003, "#d9d6d2", "", 12, 0.06) + cut(548, 1156, 150, 120, 1005, "#c6c5c8", "", 12, 0.06) + `<path d="${blob(ringPts(540, 1140, 424, 306, 1009, 16, 0.03))}" fill="none" stroke="#b9b3a8" stroke-width="4" stroke-dasharray="16 9"/><path d="M170,1230 Q250,1290 330,1280 M880,1210 Q820,1270 760,1264" stroke="#cfc9c0" stroke-width="5" fill="none"/>`;
    s += `<path d="M150,960 Q250,1010 330,1100 M930,950 Q840,1010 760,1090 M300,1400 Q420,1350 500,1300 M800,1400 Q690,1340 600,1300" stroke="#cfc9c0" stroke-width="5" fill="none"/>`;
    s += `<path d="M-20,1640 Q250,1540 540,1600 Q830,1660 1100,1560 L1100,1940 L-20,1940 Z" fill="#f7f3ea" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i < 12; i++) { const x = 40 + hash(i * 3.3) * 1000, y = 1680 + hash(i * 5.9) * 200; s += `<path d="M${n(x - 9)},${n(y)} h18 M${n(x)},${n(y - 9)} v18" stroke="#7a93c4" stroke-width="5" stroke-linecap="round"/>`; }
    s += full("#a9c2dc", `opacity="0.5" ${MUL}`);
    L += `<path d="M300,0 L760,0 L1180,1920 L560,1920 Z" fill="#eaf2fb" opacity="0.14" ${SCR}/>`;
    // no ring: the pillow's stitched seam, the dent of his head, and irregular clumps of grit around it (a few grains thrown far)
    for (const [x, y, r, c, sd] of [[400, 1090, 70, 16, 1], [470, 985, 44, 9, 2], [650, 1005, 80, 18, 3], [720, 1190, 52, 11, 4], [520, 1290, 70, 13, 5], [372, 1240, 40, 7, 6], [610, 1120, 40, 6, 7], [840, 1040, 30, 4, 8]]) L += lightBlobs(x, y, [r * 1.6], C.sand, [0.07], 1040 + sd, 0.6) + grains(x, y, r, c, 1040 + sd * 7, 0.95, 4.2);
    for (let i = 0; i < 38; i++) { const an = hash(i * 2.9) * TAU, rr = Math.sqrt(hash(i * 3.7)); L += grain(540 + Math.cos(an) * 400 * rr, 1150 + Math.sin(an) * 290 * rr, 2 + 3 * hash(i * 6.1), 0.9); }
  } else {
    s = full("#94643e");
    for (let i = 0; i < 9; i++) s += `<path d="M${n(i * 140 + jit(i, 12))},800 L${n(i * 165 - 120 + jit(i + 3, 12))},1920" stroke="#63401f" stroke-width="6"/>`;
    s += rect(0, 0, W, 560, "#f4efe6") + rect(0, 520, W, 330, C.wood, `stroke="${INK}" stroke-width="5"`) + `<path d="M-20,0 L1100,0 L1100,560 Q900,640 700,580 Q480,520 260,610 Q100,650 -20,600 Z" fill="#f7f3ea" stroke="${INK}" stroke-width="5"/><path d="M0,850 L1080,850 L1080,900 L0,900 Z" fill="#3a2414" opacity="0.5"/>`;
    for (let i = 0; i < 10; i++) { const x = 40 + hash(i * 3.3) * 1000, y = 60 + hash(i * 5.9) * 420; s += `<path d="M${n(x - 9)},${n(y)} h18 M${n(x)},${n(y - 9)} v18" stroke="#7a93c4" stroke-width="5" stroke-linecap="round"/>`; }
    // the folded wool blanket on the boards, two knee dents
    s += `<path d="M150,1180 Q540,1130 930,1176 L970,1600 Q540,1650 110,1604 Z" fill="#8a94b4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M118,1540 Q540,1590 964,1538 L970,1600 Q540,1650 110,1604 Z" fill="#6c7698"/>`;
    for (let i = 0; i < 22; i++) s += `<path d="M${118 + i * 40},1606 l${n(jit(i, 6))},34" stroke="#6c7698" stroke-width="6" stroke-linecap="round"/>`;
    // two knee dents: uneven, long soft ovals pressed into the wool, a shadow side, crease lines and a few grains (never a pair of round eyes)
    for (const [x, y, rx, ry, rot, sd] of [[372, 1352, 66, 150, -17, 1], [708, 1408, 82, 168, 8, 2]]) {
      s += `<g transform="rotate(${rot},${x},${y})">` + cut(x, y, rx * 1.18, ry * 1.12, 1011 + sd, "#8790b0", "", 14, 0.1) + cut(x + 6, y + 10, rx, ry, 1013 + sd, "#76809f", "", 14, 0.12) + cut(x + 14, y + 26, rx * 0.66, ry * 0.7, 1015 + sd, "#6b7593", "", 12, 0.14) + cut(x + 20, y + 36, rx * 0.4, ry * 0.42, 1017 + sd, "#515a7c", "", 12, 0.12) + (() => { const A = (a) => `${n(x + rx * 1.17 * Math.cos(a * Math.PI / 180))},${n(y + ry * 1.12 * Math.sin(a * Math.PI / 180))}`; return `<path d="M${A(195)} A${n(rx * 1.17)},${n(ry * 1.12)} 0 0 1 ${A(345)}" stroke="#d3daee" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${A(40)} A${n(rx * 1.17)},${n(ry * 1.12)} 0 0 1 ${A(150)}" stroke="#4b5372" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.7"/>`; })();
      s += `<path d="M${x - rx * 1.3},${y - ry * 0.5} Q${x - rx * 0.9},${y - ry * 0.95} ${x - rx * 0.1},${y - ry * 1.18} M${x + rx * 1.25},${y - ry * 0.3} Q${x + rx * 1.0},${y - ry * 0.8} ${x + rx * 0.5},${y - ry * 1.1} M${x - rx * 1.15},${y + ry * 0.5} Q${x - rx * 0.7},${y + ry * 0.9} ${x - rx * 0.1},${y + ry * 1.05} M${x + rx * 1.1},${y + ry * 0.4} Q${x + rx * 0.8},${y + ry * 0.85} ${x + rx * 0.3},${y + ry * 1.0}" stroke="#59627f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x - rx * 0.7},${y + ry * 0.55} Q${x},${y + ry * 0.95} ${x + rx * 0.8},${y + ry * 0.5}" stroke="#aab3d0" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/></g>`;
    }
    // the stripes sag into the two depressions (a displacement field), with radial wrinkles around each dent
    const DENTS = [[372, 1352, 66, 150], [708, 1408, 82, 168]], disp = (x0, y0) => { let dx = 0, dy = 0; for (const [cx, cy, rx, ry] of DENTS) { const g = Math.exp(-(((x0 - cx) / (rx * 1.25)) ** 2 + ((y0 - cy) / (ry * 1.0)) ** 2)); dy += 20 * g; dx += -(x0 - cx) * 0.04 * g; } return [x0 + dx, y0 + dy]; };
    for (let j = 0; j < 7; j++) {
      const by = 1215 + j * 62, pts = []; for (let x0 = 140; x0 <= 944; x0 += 14) { const yb = by + 6 * Math.sin(x0 / 160 + j) + (x0 - 540) * 0.012, [px, py] = disp(x0, yb); pts.push(`${n(px)},${n(py)}`); }
      s += `<path d="M${pts.join(" L")}" stroke="#b9414f" stroke-width="${j % 2 ? 6 : 9}" fill="none" opacity="0.8" stroke-linejoin="round"/>`;
    }
    for (const [cx, cy, rx, ry] of DENTS) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + 0.3, r0 = 1.0 + 0.1 * hash(i + cx), r1 = 1.5 + 0.3 * hash(i * 2 + cx); s += `<path d="M${n(cx + Math.cos(an) * rx * r0)},${n(cy + Math.sin(an) * ry * r0)} Q${n(cx + Math.cos(an + 0.2) * rx * (r0 + r1) / 2)},${n(cy + Math.sin(an + 0.2) * ry * (r0 + r1) / 2)} ${n(cx + Math.cos(an) * rx * r1)},${n(cy + Math.sin(an) * ry * r1)}" stroke="#59627f" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
    s += full("#a9c2dc", `opacity="0.5" ${MUL}`);
    L += `<path d="M200,560 L620,560 L1000,1920 L380,1920 Z" fill="#eaf2fb" opacity="0.14" ${SCR}/>` + grains(545, 1400, 150, 14, 1021, 0.95, 4) + grains(380, 1560, 60, 5, 1027, 0.95, 4) + grains(740, 1250, 50, 4, 1029, 0.95, 4) + grains(560, 1700, 150, 9, 1023, 0.9, 3.5);
  }
  return s + L;
}

// ================================================================= now: the boy grown up, and his own door
export function grownUp(t = 0, o = {}) {
  const rub = o.rub || 0, show = o.show || 0, bl = o.blink || 0, id = `smg${UID++}`;
  let s = full("#d5dfe3");
  for (let i = 1; i < 8; i++) s += `<path d="M${i * 135},0 V1920" stroke="#b6c4cb" stroke-width="4"/>`;
  for (let i = 1; i < 15; i++) s += `<path d="M0,${i * 135} H1080" stroke="#b6c4cb" stroke-width="4"/>`;
  s += rect(250, 610, 580, 26, "#f8fbfb", `rx="13" stroke="${INK}" stroke-width="4"`) + rect(120, 660, 840, 960, "#f4f6f6", `rx="34" stroke="${INK}" stroke-width="5"`) + rect(146, 686, 788, 908, "#b9ccd3", `rx="16"`);
  s += `<clipPath id="${id}"><rect x="146" y="686" width="788" height="908" rx="16"/></clipPath><g clip-path="url(#${id})"><path d="M146,686 L520,686 L300,1594 L146,1594 Z" fill="#c9d9df"/><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">`;
  s += `<path d="M170,1620 Q200,1400 410,1352 L670,1352 Q880,1400 910,1620 Z" fill="${C.pink}"/><path d="M700,1362 Q880,1410 910,1620 L760,1620 Q770,1470 700,1362 Z" fill="${C.pinkS}" stroke="none"/>`;
  s += `<path d="M476,1200 L604,1200 L610,1330 L470,1330 Z" fill="${C.skinS}"/><path d="M432,1362 Q540,1424 648,1362 L636,1286 Q540,1332 444,1286 Z" fill="${C.pink}"/><path d="M444,1300 Q540,1346 636,1300" stroke="${C.pinkS}" stroke-width="5" fill="none"/>`;
  s += `<path d="M398,980 q-30,-8 -30,24 q2,34 34,30 Z M682,980 q30,-8 30,24 q-2,34 -34,30 Z" fill="${C.skin}"/>`;
  s += `<path d="M400,960 C392,750 688,750 680,960 C680,1100 624,1218 540,1228 C456,1218 400,1100 400,960 Z" fill="${C.skin}"/><path d="M420,1090 Q470,1200 540,1210 Q610,1200 660,1090 Q640,1130 590,1140 Q540,1120 490,1140 Q440,1130 420,1090 Z" fill="#cfa890" opacity="0.6" stroke="none"/>`;
  s += `<path d="M392,960 C372,700 708,700 688,960 Q676,860 610,836 Q530,806 450,842 Q404,880 392,960 Z" fill="${C.hair}"/>`;
  [430, 480, 530, 580].forEach((x, i) => { s += `<path d="M${x - 26},840 Q${x - 8},880 ${x + 12},${902 - (i % 2) * 16} L${x + 30},836 Z" fill="${C.hair}"/>`; });
  s += `</g>`;
  const lookX = lerp(0, 0.5, show), openL = (1 - bl) * lerp(1, 0.62, show), openR = (1 - bl) * lerp(1, 0.2, rub * (1 - show)) * lerp(1, 0.62, show);
  s += `<path d="M440,${n(940 + show * 6)} Q478,924 516,${n(940 + rub * 4)} M564,${n(940 + rub * 10 * (1 - show))} Q602,${n(924 + rub * 8 * (1 - show))} 640,${n(940 + show * 6)}" stroke="${C.hair}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="translate(480,990) scale(13)">${eye(0, 0, 2.9, 2.5, lookX, openL, -1)}</g><g transform="translate(600,990) scale(13)">${eye(0, 0, 2.9, 2.5, lookX, openR, 1)}</g>`;
  s += `<path d="M452,1030 Q480,1040 508,1030 M572,1030 Q600,1040 628,1030" stroke="#c9a08a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M546,1010 q18,54 -12,66" stroke="#c48a74" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M498,1128 Q540,${n(1138 - show * 6)} 584,1124" stroke="#6a2a38" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  // the hand: fingertip to the eye corner (rub), then held up to look at (show)
  const hp = [lerp(lerp(800, 694.5, ease(rub)), 716, ease(show)), lerp(lerp(1720, 1192, ease(rub)), 1474, ease(show))], hr = lerp(lerp(-10, -14, rub), 8, ease(show)), wob = Math.sin(t * 9) * 7 * rub * (1 - show) * (1 - (o.pick || 0));
  const TH = xf(hp[0] + wob, hp[1], 1, hr), tipS = TH(-18, -186);
  s += `<g transform="translate(${n(hp[0] + wob)},${n(hp[1])}) rotate(${n(hr)})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-58,10 L58,10 L80,460 L-70,460 Z" fill="${C.pink}"/><path d="M-60,-4 L60,-4 L60,34 L-60,34 Z" fill="${C.pinkS}"/>
    <path d="M-50,0 Q-58,-72 -22,-84 L30,-82 Q58,-62 50,0 Z" fill="${C.skin}"/><path d="M-36,-76 L-32,-172 Q-18,-192 -4,-172 L-2,-78 Z" fill="${C.skin}"/><circle cx="14" cy="-84" r="17" fill="${C.skin}"/><circle cx="36" cy="-76" r="16" fill="${C.skin}"/><circle cx="50" cy="-58" r="14" fill="${C.skin}"/><path d="M-48,-26 Q-78,-58 -62,-96 Q-46,-104 -38,-72 Z" fill="${C.skin}"/><path d="M-30,-172 q12,-10 24,0 l-2,22 q-10,-6 -20,0 Z" fill="#fbe6d6" stroke-width="3"/></g></g>`;
  s += rect(120, 1650, 840, 22, "#f4f6f6", `stroke="${INK}" stroke-width="5"`) + rect(800, 1540, 70, 110, "#dff0f4", `opacity="0.8" stroke="${INK}" stroke-width="4"`) + `<path d="M822,1420 L836,1420 L842,1640 L826,1640 Z" fill="#7ad1b0" stroke="${INK}" stroke-width="4"/>` + rect(0, 1800, W, 120, "#f4f6f6", `stroke="${INK}" stroke-width="5"`);
  s += full("#b4cce0", `opacity="0.3" ${MUL}`);
  let L = "";
  // one continuous move: the grain sits on his lower lash, the fingertip rubs the corner, the grain comes onto the fingertip (pick), the hand lifts it to look at
  const pick = o.pick ?? 0, LG = { x: 632, y: 1016 }, gp = { x: lerp(LG.x, tipS.x, pick), y: lerp(LG.y, tipS.y, pick) };
  L += glow(gp.x, gp.y, 34 + 70 * show, 1, 1101) + grain(gp.x, gp.y, 6 + 5 * show, 1) + (show > 0.05 ? grains(gp.x, gp.y + 4, 15, 6, 1103, show, 4.5) : "");
  return s + L;
}
export function flatDoor(t = 0, o = {}) {
  const gap = o.gap ?? 1, g = o.grain || 0, fy = 1480;
  let s = full("#182040") + rect(0, fy, W, H - fy, "#232c4e");
  for (let i = 0; i < 9; i++) s += `<path d="M${n(540 + (i - 4) * 150)},${fy} L${n(540 + (i - 4) * 420)},1920" stroke="#141a34" stroke-width="4"/>`;
  for (const y of [1560, 1690, 1850]) s += `<path d="M0,${y} H1080" stroke="#141a34" stroke-width="3" opacity="0.6"/>`;
  s += rect(0, fy - 46, W, 46, "#2a3458", INKS) + rect(270, 400, 540, fy - 400, "#2f3a62", INKS) + rect(300, 430, 480, fy - 438, "#222b4c", INKS);
  s += `<path d="M712,984 L640,984 Q628,984 628,996 Q628,1008 640,1008 L712,1008 Z" fill="#8a93ad" ${INKS}/><circle cx="716" cy="996" r="20" fill="#6c7591" ${INKS}/>` + rect(302, 560, 12, 60, "#6c7591") + rect(302, 1280, 12, 60, "#6c7591");
  s += rect(150, 960, 64, 64, "#3a4670", `rx="8" ${INKS}`) + rect(170, 976, 24, 32, "#4c5a88", `rx="4"`);
  s += `<path d="M890,760 h70" stroke="#6c7591" stroke-width="10" stroke-linecap="round"/><path d="M900,762 Q880,1000 912,1240 L960,1236 Q934,1000 952,762 Z" fill="#7a2f52" ${INKS}/><path d="M902,1180 l-6,70 M922,1182 l-2,72 M942,1180 l6,70" stroke="#7a2f52" stroke-width="7" stroke-linecap="round"/>`;
  s += full("#1c2450", `opacity="0.55" ${MUL}`);
  let L = cut(160, 1300, 420, 620, 1201, "#4a6ab0", `opacity="0.07" ${SCR}`);
  if (gap > 0.01) {
    L += `<path d="M300,${fy} L780,${fy} L900,1820 L180,1820 Z" fill="${C.amber}" opacity="${op(0.16 * gap)}" ${SCR}/>` + rect(304, fy - 9, 472, 10, "#ffdf9a", `opacity="${op(gap)}"`) + rect(304, fy - 14, 472, 20, C.amber, `opacity="${op(0.3 * gap)}" ${SCR}`);
    if (o.sp != null && o.sp > 0) {
      // his shadow walks across the light seam in successive steps (lead foot, then the trailing foot), ending side by side at the door
      const sa = ease(clamp(o.sp / 0.4)), stepX = (q) => { const v = Math.max(0, Math.min(4, q)), fl = Math.floor(v); return -300 + 90 * (Math.min(4, fl) + ease(clamp((v - fl) * 2))); };
      L += `<clipPath id="smwedge"><path d="M300,${fy - 16} L780,${fy - 16} L900,1820 L180,1820 Z"/></clipPath><g clip-path="url(#smwedge)">`;
      for (const x0 of [stepX(o.sp), stepX(o.sp - 0.5) - 70]) { const cx = 540 + x0; L += rect(cx - 36, fy - 16, 72, 24, "#070a16", `opacity="${op(sa)}"`) + `<path d="M${n(cx - 36)},${fy} l72,0 l${n(30 + x0 * 0.1)},240 l-150,0 Z" fill="#070a16" opacity="${op(0.5 * sa)}"/>`; }
      L += `</g>`;
    }
  }
  if (g > 0.01) {
    // a small grain shows first AT the seam (a glint in the light line, fading in), then rolls out and forward turning; a contact shadow under it
    const a0 = clamp(g / 0.14), e = ease(clamp((g - 0.12) / 0.88), "out"), x = lerp(520, 590, e) + Math.sin(e * 9) * 6, y = lerp(fy - 3, 1716, e), r = lerp(6, 21, e), sh = clamp(e * 6);
    L += `<clipPath id="smfd"><rect x="0" y="${fy - 12}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#smfd)"><ellipse cx="${n(x + r * 0.5)}" cy="${n(y + r * 0.95)}" rx="${n(r * 1.5)}" ry="${n(r * 0.45)}" fill="#05070f" opacity="${op(0.4 * sh)}"/>` + glow(x, y, r * 8 * (0.3 + 0.7 * e), a0 * (0.3 + 0.7 * e), 1205) + `<g opacity="${op(a0)}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 3.6)}" fill="#fff0b0" opacity="0.2" ${SCR}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.sandHi}"/><g transform="rotate(${n(e * 700)},${n(x)},${n(y)})"><path d="M${n(x - r * 0.7)},${n(y - r * 0.2)} Q${n(x)},${n(y - r * 0.9)} ${n(x + r * 0.7)},${n(y - r * 0.1)}" stroke="${C.sandLo}" stroke-width="${n(r * 0.22)}" fill="none" stroke-linecap="round"/></g><circle cx="${n(x - r * 0.25)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.3)}" fill="#fff"/></g></g>`;
  }
  return { svg: s, light: L };
}

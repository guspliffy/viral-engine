// Erlking folklore video: THE DAUGHTERS (five) and THE GIFT FLOWER, code-drawn SVG, prefix ed. Folklore look (La Lechuza / Night Marchers): one robe mass
// each from a spine curve, a hard shade crescent + tone patches + inner moon rim + swelling ink on every big shape (LK.paint), 14-18 inked willow whips with
// narrow leaves, bell sleeves, FOG-TONGUE hem. v2 (3 Dec 2026, FABLE-CHECK-1 items 11, 12, 13, 19 + 6 hems; Jonny: scarier, more detailed, still beautiful from afar):
//   11 faces: no lashes, blush, pink lips or smile; eyes = almond holes `twig` with a 0.4 u glint (no white), a hollow socket; the mouth a closed 9 u line with a 4 u bark crack at
//      each corner; hairline bark cracks at the shadow temple (1 calm, 3 at threat 0.5, 5 at 1); two neck tendons
//   12 hands: own hand drawn here (the king's lib is not used): palm + 3 lobes + thumb, one bend each, every lobe and the thumb ends in a 5 u hooked claw `kTwig`; no joint rings,
//      no box wrists (sleeve mouth is cut into 4 frayed points); bark cracks on the bare forearm from threat 0.25
//   hems (fix 6): 7 fog tongues from the mist line (hem, 30 u up), 6x longer than thick, scroll tips, fogL / fog / fogS, NO ink below the mist line (the robe ink fades out above it),
//      the last 40 % of every tongue fades. Plus a frost-fern band (14 ferns of 8 u, `frost` 0.4 u) down the lit front edge of the robe.
//   13 freeze: st.freeze 0..1 = an OPAQUE bark wipe from hem to crown (no cone): `bark`, furrows `barkS`, rim `barkL`, a jagged front line that climbs; the head is covered last. Twelve frames
//      of it = freeze 0, 1/11 .. 1.  `fade` is now only a thinning (to 45 %), no veil. parts{} are NOT frozen (freeze is on svg only; the aura is off while frozen).
// ALL colours from LK.M: the CALLER sets LK.mood(threat) first (the sheets do). Deterministic: hash() seeds and t only. No lettering.
//
// USAGE   import * as ED from "./legend-erlking-daughters.mjs";  LK.mood(th); ED.resetIds();   (once per svg; clip ids)
//   const r = ED.daughter({ x: 540, y: 1700, k: 3, i: 0, yaw: 40, pose: "stand", threat: 0, fade: 0, freeze: 0 }, t);   r.svg, r.m (key points px), r.parts { back, body, head }
//   ED.daughters([st, st, ...], t) -> { svg, m: [m...] } sorted far to near by y (smaller y first)       ED.flower(x, y, k, st) -> { svg, m }
//   ED.resetIds  ED.VARS (the five)  ED.POSE_NAMES
// DAUGHTER st (defaults)   x, y px of the GROUND POINT under her (the hem ends in ground mist, no feet), k px per u (3); 1 u = 1 cm, y DOWN
//   i 0..4      which of the five: heights 184 / 178 / 190 / 186 / 181, whip count 16 / 14 / 18 / 15 / 17, whip length, parting, face width, eye size, lean 8 / 6 / 10 / 7 / 9 deg
//   yaw deg     0 faces the camera, 40 = 3/4 facing screen-RIGHT (default), 90 side, 180 back; negative = facing LEFT (mirrored; her near arm is then armL)
//   headYaw deg the head turns beyond the body (up to 150: the faces stay on the boy while the bodies go round); look -1..1 eyes sideways (0.3)
//   pose        "stand" | "sway" (body + arms drift, period 6 s) | "cradle" (shot 23: both forearms level, hands palms down, each swings +-9 deg, period 2.4 s, 0.2 s lag arm to arm)
//               | "beckon" (near arm raised, palm up, the wrist beckons at 1.1 s) | "fade" (arms a little open, fade defaults 0.6)
//   threat 0..1 calm face (flat mouth, hollow eyes, 1 temple crack) -> cold (brow in, eye glow kEye, 5 cracks, 2 on each forearm). Also LK.mood is the caller's.
//   fade 0..1   thins her to 45 % (no veil).   freeze 0..1   the bark wipe (above).   knob 0..1  (needs freeze 1; MISSING 10 knobTurn) the frozen bark head carves a face (brow, nose, mouth, 0 -> 0.35) and the knot-hole eyes open (0.3 -> 1, a cold kEye glow).
//               The TURN is headYaw (ease it in the board, e.g. -60 -> +30); knob only opens the eyes. Default 0 = the blank bark head as before.   lean deg, tilt deg (head roll, 6), sway u (3)
//   rim +1|-1   moon on the screen-right / left (default +1; a negative yaw is handled), rimW (1)    armR / armL { pose, w:[fwd, dy] wrist from the shoulder in u, fwd = facing way, ang, pole:[x, y] }
//   flow 1 slows or speeds hair + sleeves       log 0 stops logArm / logHand / logHead        owner (default "daughter" + i)
//   Arms: upper 37 + forearm 37 + hand 21 = 95 u (1.3 x human; 74 u shoulder to wrist = 3.4 heads, armcheck ARM_LONG is INTENDED). Bell sleeve to mid-forearm, then the bare forearm and the hand
//   (3 lobes 14 / 16 / 13 + thumb 9 + 5 u claws). Poses of the hand: reach / offer / rest / hang.
//   m  { head, chin, shoulder (near), wristN, wristF, tipN, tipF, hem, ground, k }  px.   File size: about 150-190 KB per daughter at k <= 8 (the whips are most of it).
// FLOWER flower(x, y, k, st): x, y px = the CENTRE of the bloom. It FLOATS on no stem (v2): it bobs +-0.7 u (period 4.2 s) and turns +-5 deg; nothing under it. 9 u across (st.small: 7.5 u, glow x0.6).
//   st.mist 0..1 (MISSING 24 flowerMist: petals pale to fog + thin out, 9 fog wisps pull out trailing away from the drift, a fog puff stays; glow -> 0.3) + st.mistDir -1 (drifts to screen-left, default) | +1
//   st { open 0..1 (0 bud = a closed fog teardrop; petals uncurl one by one, 0.07 apart), glow 0..1 (halo r 12 u #flowerL, 0.75 at 1; 0 = out), frost 0..1 (petals ice-blue, hard edge 0.5 u,
//        sharp, up to 12 needles), small, t (bob, motes), rim +-1, tilt deg, floating 0|1 (default 1; 0 = no bob), rimeOf 0|1 (a patch of rime 15 u below the bloom) }
//   Parts: 6 curved fog-tongue petals (flower fill, flowerL crescent, outline kRobeS 0.5 u, NO ink) with scroll tips round a point of cold light; a halo r 12 u; 7 motes of light rising. No stem, no twig, no catkin, no leaves.
import { hash, INK } from "./legend.mjs";
import * as LK from "./legend-erlking-look.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const F = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F(p[0])},${F(p[1])}`;
const hh = (i) => hash(i * 1.0);
const mix = (a, b, u) => LK.mix(a, b, cl(u));
const SP = (pts, closed = true, ten = 0.5) => LK.smoothPath(pts, closed, ten);
let UID = 0;
export function resetIds() { UID = 0; }
const nid = () => `ed${UID++}`;
const paint = (pts, o) => LK.paint(pts, { id: nid(), ...o });
const clipG = (ds, inner) => { const id = nid(); return `<clipPath id="${id}">${[].concat(ds).map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const brush = (pts, w0, w1, col, swell = 0, seed = 1, ex = "") => `<path d="${LK.taper(pts, w0, w1, swell, seed)}" fill="${col}" ${ex}/>`;
const strokeP = (d, w, col, ex = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const sampleQ = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]; });
const nrm = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const lozD = (x, y, rx, ry, rot = 0) => { const a = rot * D, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; const p = [P(-rx, 0), P(0, -ry), P(rx, 0), P(0, ry)]; return `M${pt(p[0])}Q${pt(P(-rx * 0.9, -ry * 0.95))} ${pt(p[1])}Q${pt(P(rx * 0.9, -ry * 0.95))} ${pt(p[2])}Q${pt(P(rx * 0.9, ry * 0.95))} ${pt(p[3])}Q${pt(P(-rx * 0.9, ry * 0.95))} ${pt(p[0])}Z`; };
function crSample(P, per = 6) {
  const out = [], n = P.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u, q = []; for (let c = 0; c < p1.length; c++) q.push(0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3)); out.push(q); }
  }
  out.push(P[n - 1].slice()); return out;
}
const tangents = (pts) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return nrm([b[0] - a[0], b[1] - a[1]]); });
function ribbon(pts, ws) {
  const n = pts.length, L = [], R = [], T = tangents(pts);
  for (let i = 0; i < n; i++) { const w = (typeof ws === "function" ? ws(i / (n - 1)) : ws[Math.min(ws.length - 1, i)]) / 2; L.push([pts[i][0] - T[i][1] * w, pts[i][1] + T[i][0] * w]); R.push([pts[i][0] + T[i][1] * w, pts[i][1] - T[i][0] * w]); }
  const e = pts[n - 1], t = T[n - 1], w = (typeof ws === "function" ? ws(1) : ws[Math.min(ws.length - 1, n - 1)]) / 2, cap = [];
  for (let j = 1; j < 4; j++) { const a = Math.atan2(t[1], t[0]) - Math.PI / 2 + (j / 4) * Math.PI; cap.push([e[0] + Math.cos(a) * w, e[1] + Math.sin(a) * w]); }
  return L.concat(cap, R.reverse());
}

// the five: height, whips, whip length factor, parting (-0.4..0.4 of the head), face half-width, eye size, smile, lean, braid, a catkin pendant
export const VARS = [
  { H: 184, nw: 18, hairK: 1.0, part: 0.0, rx: 8.2, eye: 1.0, smile: 0.5, lean: 8, mouth: 1.0, tilt: 6, braid: 1 },
  { H: 178, nw: 18, hairK: 0.88, part: -0.28, rx: 8.6, eye: 1.08, smile: 0.35, lean: 6, mouth: 0.92, tilt: 8, braid: 0 },
  { H: 190, nw: 18, hairK: 1.12, part: 0.22, rx: 7.9, eye: 0.94, smile: 0.55, lean: 10, mouth: 1.05, tilt: 4, braid: 0 },
  { H: 186, nw: 18, hairK: 0.96, part: 0.08, rx: 8.4, eye: 1.02, smile: 0.42, lean: 7, mouth: 0.96, tilt: 7, braid: 1 },
  { H: 181, nw: 18, hairK: 1.04, part: -0.15, rx: 8.0, eye: 0.98, smile: 0.6, lean: 9, mouth: 1.1, tilt: 5, braid: 0 },
];
export const POSE_NAMES = ["stand", "sway", "cradle", "beckon", "fade"];

// ================================================================ palette (from LK.M: the caller's mood). The king's moon-pale + fog, a little greyer.
function palette(st = {}) {
  const M = LK.M, th = cl(st.threat ?? 0);
  const G = M.grey, skin = mix(M.kSkin, M.skin, 0.2), skinS = M.kSkinS, skinL = M.kSkin;   // SOL-FIT 11: near cheek kSkin + 20 % skin, shade kSkinS
  const robe = M.kRobe, robeS = M.kRobeS;
  const hair = M.kHair, hairS = M.kRobe;   // SOL-FIT 15: fill kHair, one shade band kRobe per lock
  const irisC = mix(mix(M.kRobeS, INK, 0.5), M.kEye, th);
  return { th, skin, skinS, skinL, hollow: mix(skinS, INK, 0.3), robe, robeS, robeD: mix(M.kRobeS, INK, 0.5), robeL: mix(M.kRobe, M.kHair, 0.62),
    hair, hairL: M.kHair, hairS, hairD: mix(hairS, INK, 0.3), leaf: mix(mix(M.kRobe, M.flowerL, 0.3), G, 0.3), leafS: mix(mix(M.kRobeS, M.fog, 0.45), G, 0.2),
    flowerL: M.flowerL, flowerW: M.flower, rim: mix(M.kHair, M.kEye, 0.5), fog: M.fog, fogS: M.fogS, fogL: M.fogL, eye: M.kEye, eyeL: mix(M.kEye, M.kHair, 0.7), iris: irisC, irisL: mix(irisC, M.kHair, 0.5),
    sclera: mix(skinL, skin, 0.5), blush: M.blush, lips: mix(mix(skinS, M.blush, 0.5), mix(skinS, INK, 0.4), th * 0.8), lipsS: mix(mix(skinS, M.blush, 0.4), INK, 0.35),
    tip: skin, twig: M.kTwig, bark: M.bark, barkS: M.barkS, barkL: M.barkL, frost: M.frost };
}

// ================================================================ HEAD: soft face, local u, origin = head centre, built FACING RIGHT (mirrored by the caller)
function headParts(o, pal, t) {
  const { ay, V, side, look } = o, a = ay * D, c = Math.cos(a), f = Math.sin(a), th = pal.th, ry = 11, rxE = lerp(V.rx, V.rx * 1.1, f), x0 = f * rxE * 0.6, back = c < -0.2, seed = 300 + o.i * 17;
  const pts = [], N = 22;
  const front = (y) => { const u = Math.min(1, Math.abs(y) / ry); let px = rxE * Math.sqrt(1 - u * u); if (y > 0) px = px * (1 - 0.42 * (y / ry) ** 1.6); return px; };
  if (back) { for (let q = 0; q < N; q++) { const q2 = (q / N) * TAU, py = Math.sin(q2) * ry; let px = Math.cos(q2) * rxE; if (py > 0) px = px * (1 - 0.42 * (py / ry) ** 1.6) + x0 * 0.5 * (py / ry); pts.push([px, py]); } }
  else {   // SOL-FIT 11: hairline -> brow -> nose tip on ONE straight line (15 u), tip 5 u in front of the lips, pointed chin, jaw a straight line to the ear (profile x lerped from the front contour by f)
    const PF = [[-9.0, 6.0], [-4.6, 7.66], [4.8, 11.2], [5.5, 8.4], [6.2, 7.0], [8.4, 5.6], [10.9, 4.3]], px2 = (y, xp) => lerp(front(y) * (y > 9 ? 0.0 : 1), xp, f);
    pts.push([0, -ry]); PF.forEach(([y, xp]) => pts.push([lerp(front(y), xp, f), y])); const jx = lerp(-front(3.5), -0.5, f);
    pts.push([jx, 3.5], [lerp(-rxE * 0.98, -rxE * 0.85, f), 1.0], [-rxE, -3.0], [-rxE * 0.9, -7.2], [-rxE * 0.55, -10.2]);
  }
  const d = SP(pts, true, back ? 0.55 : 0.4), shS = 1;
  const sp = []; for (let y = -13; y <= 13.01; y += 2.6) { const nl = y < -9 ? 6 : y < 4.8 ? 6 + 0.377 * (y + 9) : 6.2; sp.push([lerp(x0, Math.max(x0, nl), f ** 1.6), y]); }
  let extra = back ? LK.patches([-9, -11, 9, 11], [pal.skinS, pal.hollow], seed, 2, 0.3) : `<path d="${SP(sp.concat([[shS * 30, 14], [shS * 30, -14]]), true, 0.25)}" fill="${pal.skinS}"/>` + LK.patches([-8, -10, 8, 10], [pal.skinL, pal.eyeL], seed + 1, 2, 0.16);
  const eyeX = (sx) => x0 + sx * 3.7 * c, eyeY = -0.2, cheek = [];
  if (!back) for (const sx of [1, -1]) { if (sx < 0 && c < 0.22) continue; const cx = x0 + sx * (c < 0.15 ? 1.5 : 5.2 * c); cheek.push(`<path d="${lozD(cx, 4.6, 3.1 * (0.6 + 0.4 * Math.abs(c)), 1.5, sx * 20)}" fill="${pal.hollow}" opacity="${F(0.22 + 0.2 * th)}"/>`); }   // cheekbone hollows (v2: no blush)
  const skin = paint(pts, { fill: pal.skin, shade: pal.skin, side, off: 0, rim: pal.rim, rimW: 0.65 * (o.rimW ?? 1), cols: [pal.skinL], seed, np: 2, pa: 0.2, extra: extra + cheek.join(""), ink: 0.62, kd: 0.1, ten: 0.55 });
  let s = "";
  if (!back) {
    // v2 eyes: almond holes `twig` with a hollow socket, a 0.4 u glint, NO white, no lashes; the brow a hard bar that comes in with threat
    const crack = (p0, sgn, len, seed2, w = 0.4) => { const q = [p0, [p0[0] + sgn * 0.17 * len, p0[1] + 0.3 * len], [p0[0] + sgn * 0.08 * len, p0[1] + 0.58 * len], [p0[0] + sgn * 0.24 * len, p0[1] + 0.9 * len]]; const fk = [q[1], [q[1][0] + sgn * 1.0, q[1][1] + 0.12 * len], [q[1][0] + sgn * 2.1, q[1][1] + 0.1 * len + 0.9]]; return brush(q.map((p) => [p[0] + 0.25, p[1] + 0.1]), w * 1.5, 0.1, pal.skinS, 0, seed2 + 50, `opacity="0.8"`) + brush(q, w, 0.08, pal.twig, 0.1, seed2) + brush(fk, w * 0.9, 0.06, pal.twig, 0, seed2 + 3); };
    for (const sx of [1, -1]) {
      if (sx < 0 && c < 0.22) continue;
      const near = sx > 0, ew = 4.5 * (near ? 0.62 + 0.38 * c : Math.max(0.5, c) * 0.92), cx = eyeX(sx), op = 1 - cl(o.blink ?? 0);
      const inn = [cx - sx * ew / 2, eyeY + 0.1], out = [cx + sx * ew / 2, eyeY - 0.1], topC = [cx, eyeY - 0.25 * op - 0.1], botC = [cx, eyeY + (0.25 + 1.5 * op)];
      s += LK.lightBlobs(cx, eyeY, [5], pal.eye, [0.22], seed + sx * 3, 1);
      s += `<path d="M${pt(inn)}Q${pt(topC)} ${pt(out)}Q${pt(botC)} ${pt(inn)}Z" fill="${pal.eye}"/>` + brush(sampleQ(inn, topC, out, 8), 0.8, 0.3, INK, 0, seed + sx * 5);
    }
    // nose: a small shade stroke (front / 3/4), nostril tick; the profile bump is in the outline
    s += brush([[x0 + shS * 0.1, 0.8], [x0 + shS * 0.7, 3.2], [x0 + shS * 0.1 + (f > 0.6 ? 0.5 : 0), 4.4]], 0.15, 0.45, mix(pal.skinS, INK, 0.3), 0.1, seed + 8) + brush([[x0 - 1.0, 4.5], [x0, 4.9], [x0 + 1.0, 4.5]], 0.3, 0.2, mix(pal.skinS, INK, 0.35), 0, seed + 9);
    // mouth: a closed 9 u line (foreshortened with the yaw), a 4 u bark crack at each corner; no lips, no smile
    const my = 6.9, mw = 4.5 * (0.97 + 0.03 * V.mouth) * (0.3 + 0.7 * Math.abs(c)), mx = x0 + f * 0.9, mp = [];
    for (let i = 0; i <= 8; i++) { const x = lerp(-mw, mw, i / 8); mp.push([mx + x, my + 0.35 * (x / mw) ** 2]); }
    s += brush(mp.map((p) => [p[0], p[1] + 0.55]), 0.16, 0.16, pal.skinS, 0.25, seed + 12, `opacity="0.8"`) + brush(mp, 0.5, 0.5, pal.twig, 0.25, seed + 11);
    s += crack([mx - mw, my + 0.3], -1, 4.2, seed + 13) + (c > 0.3 ? crack([mx + mw, my + 0.3], 1, 4.2, seed + 14) : "");
    const shC = -1;
    // bark cracks at the shadow temple: 1 calm, 3 at threat 0.5, 5 at 1 (hairline to the cheekbone), and on the near temple when facing
    const nc = th < 0.25 ? 1 : th < 0.65 ? 3 : 5;
    for (let q = 0; q < nc; q++) { const xx = x0 + shC * rxE * (0.5 + 0.4 * (q / Math.max(1, nc - 1))) * (0.35 + 0.65 * c) + (nc === 1 ? shC * 2 : 0); s += crack([xx, -7.2 + (q % 2) * 0.8 + hh(seed + q) * 0.8], shC, 3.2 + 3 * hh(seed + q + 3), seed + 60 + q, 0.38); }
    if (c > 0.6 && th > 0.6) for (let q = 0; q < 2; q++) s += crack([x0 - shC * rxE * (0.42 + 0.14 * q) * (0.5 + 0.5 * c), -6.2], -shC, 3.0, seed + 80 + q, 0.34);
  }
  // hair cap: the skull above a hairline that runs from the parting to the temples (and the whole back of the head in a back view)
  const big = pts.map((p) => [p[0] * 1.06, p[1] * 1.05 - 0.4]), bd = SP(big, true, 0.55), partX = x0 + V.part * rxE, hy = (x) => -8.7 + (((x - partX) / (rxE * 0.95)) ** 2) * 7.6;
  const reg = [], xs = []; for (let x = 16; x >= -16; x -= 2) xs.push(x);
  reg.push([-16, -30], [16, -30]); xs.forEach((x) => reg.push([x, hy(x)]));
  const regD = `M${reg.map(pt).join("L")}Z`, regs = [back ? "M-30,-30H30V30H-30Z" : regD];
  if (!back && f > 0.15) { const xb = lerp(-20, x0 - 2.6, f ** 1.5); regs.push(`M-30,-30L${F(xb + 6)},-30L${F(xb)},${F(2.4)}L${F(xb - 1)},6.5L-30,7Z`); }
  const strands = Array.from({ length: 5 }, (_, q) => { const u = (q - 2) / 2, p0 = [partX, hy(partX) - 0.2], mid = [partX - 5 - 2 * Math.abs(u), -12.6 + u * 1.6], end = [-rxE * (0.9 - 0.12 * Math.abs(u)) - 1.5, -5.5 + u * 5.2]; return brush(sampleQ(p0, [mid[0], mid[1] - 2.2 - 1.2 * (1 - Math.abs(u))], end, 8), 0.4, 3.0, q % 2 ? mix(pal.hair, pal.hairS, 0.45) : pal.hairL, 0.3, seed + 20 + q, `opacity="0.95"`) + brush(sampleQ(p0, [mid[0], mid[1] - 2.2 - 1.2 * (1 - Math.abs(u))], end, 8), 0.2, 0.25, INK, 0, seed + 25 + q, `opacity="0.7"`); }).join("");
  const capIn = `<path d="${bd}" fill="${pal.hair}"/>` + LK.patches([-9, -12, 9, 10], [pal.hairL, pal.hairS], seed + 30, 3, 0.4) + strands + `<path fill-rule="evenodd" d="M-40,-40H40V40H-40Z ${SP(big.map((p) => [p[0] - side * 0.9, p[1] + 0.4]), true, 0.55)}" fill="${pal.hairL}" opacity="0.7"/>`;
  const hl = []; for (let x = -rxE * 0.98; x <= rxE * 1.0; x += 1.6) hl.push([x, hy(x) + 0.2]);
  const cap = clipG(bd, clipG(regs, capIn)) + (back ? "" : brush(hl.filter((p) => Math.hypot(p[0] / (rxE * 1.02), p[1] / 11.2) < 1.0), 0.15, 0.15, INK, 0.45, seed + 40, `opacity="0.6"`)) + LK.ink(bd, 0.5, seed + 41, 0.1, mix(INK, pal.hairS, 0.3));
  const earAt = (rx, ry2, sg) => { const d2 = [sg * Math.cos(10 * D), -Math.sin(10 * D)], n2 = [-d2[1], d2[0]], R0 = [rx, ry2], Q = (a, b) => [R0[0] + d2[0] * a + n2[0] * b, R0[1] + d2[1] * a + n2[1] * b];
    return `<path d="${SP([Q(0, 2), Q(2.8, 1.8), Q(8, 0), Q(3.2, -1.5), Q(0, -2)], true, 0.45)}" fill="${pal.skin}"/><path d="${SP([Q(0.4, 1.1), Q(2.8, 1.0), Q(6.2, 0), Q(3.0, -0.8), Q(0.4, -1.1)], true, 0.45)}" fill="${pal.skinS}"/>` + LK.ink(SP([Q(0, 2), Q(2.8, 1.8), Q(8, 0), Q(3.2, -1.5), Q(0, -2)], true, 0.45), 0.45, seed + 44, 0.1, mix(INK, pal.skinS, 0.3)); };
  const xn = -rxE * 0.9 * c - 1.2 * f, ears = (c > 0.35 ? earAt(-xn, 1.0, 1) : "") + earAt(xn, 1.0, xn < 0 ? -1 : 1);
  const bun = back ? "" : `<g><circle cx="${F(-rxE * (0.55 + 0.45 * f) - 3.2)}" cy="-4.5" r="6" fill="${pal.hairL}" stroke="${INK}" stroke-width="0.4"/><path d="${SP([[-rxE * (0.55 + 0.45 * f) - 6.4, -4.5], [-rxE * (0.55 + 0.45 * f) - 3.2, -7], [-rxE * (0.55 + 0.45 * f) - 0.5, -4.5], [-rxE * (0.55 + 0.45 * f) - 3.2, -2.2]], false, 0.5)}" fill="none" stroke="${pal.hairS}" stroke-width="0.7"/></g>`;
  return { skin, feat: s, cap, ears, bun, x0, rxE, chin: [x0 * 0.55, ry + 0.3], back };
}

// ================================================================ HAIR: willow whips (taper strokes with narrow leaves) + the back mass
function leafSvg(p, v, L, w, pal, seed) {
  const a = Math.atan2(-v[0], v[1]) / D;
  return `<g transform="translate(${F(p[0])} ${F(p[1])}) rotate(${F(a)})"><path d="M0,0Q${F(w)},${F(L * 0.4)} 0,${F(L)}Q${F(-w)},${F(L * 0.4)} 0,0Z" fill="${seed % 3 ? pal.leaf : mix(pal.leaf, pal.leafS, 0.4)}" stroke="${pal.leafS}" stroke-width="0.18"/></g>`;
}
function whipField(o, pal, t) {
  const { Hd, tilt, V, ay, side, i } = o, a = ay * D, c = Math.cos(a), f = Math.sin(a), rxE = lerp(V.rx, V.rx * 1.1, f), x0 = f * rxE * 0.6, ph = t * TAU / 6 * (o.flow ?? 1), ca = Math.cos(tilt * D), sa = Math.sin(tilt * D);
  const xmax = Math.min(rxE * 1.02, x0 + rxE * 0.8 * Math.max(0, c) - 2.2 * f + 0.6), drift = -(o.hairDrift ?? 5), n = V.nw, list = [];
  for (let j = 0; j < n; j++) {
    const th0 = lerp(-128, 86, (j + 0.5) / n) + (hh(i * 31 + j) - 0.5) * 6, cm = Math.max(c, 0.35), nearF = th0 > 40 && j % 2 === 0, farF = th0 < -55 && th0 > -112 && j % 2 === 0 && c > 0.3;
    let rl; if (nearF) rl = [x0 + rxE * (0.93 + 0.03 * (j % 3)) * Math.max(c, 0) - 2.4 * f + 0.8 * (j % 3), -4 + 1.1 * (j % 3)]; else if (farF) rl = [x0 - rxE * (0.93 + 0.03 * (j % 3)) * c - 0.8 * (j % 3), -4 + 1.1 * (j % 3)];
    else { const rxx = rxE * 1.0 * Math.sin(th0 * D); rl = [rxx, th0 < -90 ? Math.abs(11 * Math.sin((th0 + 90) * D)) * 0.75 : -11 * Math.sqrt(Math.max(0, 1 - (rxx / (rxE * 1.02)) ** 2))]; }
    const R = [Hd[0] + rl[0] * ca - rl[1] * sa, Hd[1] + rl[0] * sa + rl[1] * ca];
    const Lg = lerp(60, 110, hh(i * 53 + j * 3.1)), dir = rl[0] > x0 * 0.4 ? 1 : -1, bow = (3 + 4 * hh(i * 7 + j)) * (Math.abs(rl[0]) > rxE * 0.5 ? 1 : 0.5), fan = (rl[0] / rxE) * 5, amp = 2.6 + 1.6 * hh(j + i), lag = 0.3 + 0.3 * (j % 3);
    const pts = []; for (let q = 0; q <= 10; q++) { const s = q / 10; pts.push([R[0] + dir * bow * Math.sin(Math.min(1, s * 2.0) * 1.45) + fan * s * s + drift * s * s + (Math.sin(ph - lag * s * 2 + s * 2.6 + j * 0.8) * amp + Math.sin(s * 5.2 + j * 2.1) * 0.9) * s ** 1.2 + Math.sin(s * TAU * 2 + j * 0.9) * 1.8 * Math.min(1, s * 3), R[1] + Lg * s]); }
    list.push({ pts, th0, j, w0: 2.5, drop: j % 3 !== 2 ? j - Math.floor(j / 3) : -1, t, front: (nearF || farF) && ay < 150 });
  }
  return list;
}
const dropSvg = (p, sc, pal) => `<g transform="translate(${F(p[0])} ${F(p[1] + 1.75 * sc)}) scale(${F(sc)})"><path d="M0,-1.75 Q2.5,0.4 0,1.75 Q-2.5,0.4 0,-1.75Z" fill="${pal.flowerL}" stroke="${INK}" stroke-width="0.25"/><path d="M-0.4,-0.2 L-0.25,0.8" stroke="${pal.flowerW}" stroke-width="0.32" stroke-linecap="round"/></g>`;
function whipSvg(W, pal, side, i) {
  const seed = i * 100 + W.j, d = LK.taper(W.pts, 2.5, 1.0, 0.25, seed);   // SOL-FIT 15: 2.5 u tapering to 1 u, fill kHair, one shade band kRobe, inked
  let s = `<path d="${d}" fill="${pal.hair}"/>` + LK.ink(d, 0.25, seed + 7, 0.12, mix(INK, pal.hairS, 0.2)) + brush(W.pts.slice(1, W.pts.length - 2).map((p) => [p[0] - side * 0.5, p[1]]), 0.9, 0.3, pal.hairS, 0, seed + 2, `opacity="0.9"`);
  const n = W.pts.length, nl = 6;
  for (let m = 0; m < nl; m++) { const s0 = 0.2 + (0.78 / nl) * m + hh(seed + m) * 0.05, q = Math.min(n - 2, Math.round(s0 * (n - 1))), p = W.pts[q], tg = nrm([W.pts[q + 1][0] - W.pts[q - 1 < 0 ? 0 : q - 1][0], W.pts[q + 1][1] - W.pts[q - 1 < 0 ? 0 : q - 1][1]]), ang = (m % 2 ? 1 : -1) * (34 + hh(seed + m * 3) * 14) * D, v = [tg[0] * Math.cos(ang) - tg[1] * Math.sin(ang), tg[0] * Math.sin(ang) + tg[1] * Math.cos(ang)]; s += leafSvg(p, v, 5.2 + hh(seed + m * 5) * 2.6, 1.2 + hh(seed + m) * 0.3, pal, seed + m); }
  const e = W.pts[n - 1];
  if (W.drop >= 0) {   // SOL-FIT 16: 12 of 18 locks end in a drop 2.5 x 3.5 u; one lets go every 1.2 s and falls 60 u
    const tt = Math.max(0, W.t ?? 0), cyc = Math.floor(tt / 1.2), u = (tt - cyc * 1.2) / 1.2, who = (cyc * 5) % 12;
    if (W.drop === who) { s += dropSvg(e, sm((u - 0.35) / 0.65) * 1, pal).replace(/scale\(0\)/, "scale(0.01)"); s += `<g opacity="${F(1 - u ** 2.5)}">${dropSvg([e[0], e[1] + 60 * u * u], 1, pal)}</g>`; } else s += dropSvg(e, 1, pal);
  } else s += leafSvg(e, nrm([e[0] - W.pts[n - 2][0], e[1] - W.pts[n - 2][1]]), 6.4, 1.3, pal, seed);
  return s;
}
function massSvg(list, pal, side, i) {
  if (list.length < 3) return "";
  const s = list.slice().sort((p, q) => p.pts[0][0] - q.pts[0][0]), L = s[0].pts, Rr = s[s.length - 1].pts;
  const tips = s.slice(1, -1).map((w, q) => { const e = w.pts[w.pts.length - 1], r0 = w.pts[0]; return q % 2 ? [lerp(r0[0], e[0], 0.86), lerp(r0[1], e[1], 0.86)] : e; });
  const outline = L.concat(tips, Rr.slice().reverse());
  return paint(outline, { fill: mix(pal.hair, pal.hairS, 0.35), shade: pal.hairS, side, off: 3, rim: pal.rim, rimW: 0.5, cols: [pal.hairL, pal.hairS], seed: 500 + i, np: 3, pa: 0.3, ink: 0.55, kd: 0.2, ten: 0.4 });
}

// ================================================================ ARMS: IK, bell sleeve (to mid-forearm), bare forearm, simple hand
const A1 = 37, A2 = 37;
// v2 HAND (own, FABLE-CHECK-1 item 12): wrist at 0,0, fingers up, mir flips the curl side. pose: a1 / a2 curl rad (first 60 % / last 40 %), sp spread, th thumb { dir rad from up, a1, a2 }, roll deg
const HP = {
  reach: { a1: 0.1, a2: 0.34, sp: 1, th: [1.05, 0.2, 0.4], mir: 1, roll: 0 }, offer: { a1: 0.55, a2: 1.05, sp: 0.7, th: [0.75, 0.5, 0.5], mir: -1, roll: 8 },
  rest: { a1: 0.18, a2: 1.0, sp: 0.9, th: [1.0, 0.1, 0.4], mir: 1, roll: 0 }, hang: { a1: 0.22, a2: 0.5, sp: 0.9, th: [0.8, 0.2, 0.3], mir: 1, roll: 0 },
};
function bent(p0, th0, Lg, a1, a2, N = 9) {   // centreline from p0, heading th0 (rad from UP, clockwise +), turn a1 over the first 60 %, a2 over the last 40 %
  const pts = [p0.slice()]; let x = p0[0], y = p0[1]; const ds = Lg / N;
  for (let q = 1; q <= N; q++) { const u = (q - 0.5) / N, th = th0 + (u <= 0.6 ? a1 * (u / 0.6) : a1 + a2 * ((u - 0.6) / 0.4)); x += Math.sin(th) * ds; y -= Math.cos(th) * ds; pts.push([x, y]); }
  return pts;
}
// SOL-FIT fix 2 (item 37): ONE closed outline round wrist stub + palm + thumb + 3 long lobes (each ends in a 3 u talon); the hand is built mirrored-free (mir 1) and flipped at the end.
const dens = (pts, st = 1.1) => { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / st)); for (let j = 0; j < n; j++) o.push([lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)]); }); return o; };
function rib2(pts, wf) {   // sides of a tapered capsule: B = left of travel, A = right (clockwise outline: B forward, cap, A back); wf(u 0..1) = full width
  const n = pts.length, T = tangents(pts), B = [], A = [];
  for (let i = 0; i < n; i++) { const w = wf(i / (n - 1)) / 2, nx = -T[i][1], ny = T[i][0]; A.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); B.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
  const e = pts[n - 1], th = Math.atan2(T[n - 1][1], T[n - 1][0]), we = wf(1) / 2, cap = [], bk = [], b0 = pts[0], th0 = Math.atan2(T[0][1], T[0][0]);
  for (let j = 1; j < 6; j++) { const a = th - Math.PI / 2 + (j / 6) * Math.PI; cap.push([e[0] + Math.cos(a) * we, e[1] + Math.sin(a) * we]); }
  return { B, A, cap, T };
}
function handShape(pose, flip = 1) {
  const P = HP[pose] ?? HP.hang, mir = P.mir * flip, LB = [19, 21, 19], pr = 11, pw = 7;   // SOL-FIT 37 (item 8): palm 11 x 7 u, thumb + 3 lobes 19 / 21 / 19 u, thumb 13 u
  const claw = (cl0, hook) => { const e = cl0[cl0.length - 1], q = cl0[cl0.length - 2], th = Math.atan2(e[0] - q[0], -(e[1] - q[1])); return bent(e, th, 3, hook * 0.5, hook * 0.5, 6); };   // 3 u talon, hook 60 deg
  const w0 = Math.min(1.9, 2.5 * P.sp * 0.8), ws = w0 / 1.9, lobes = [], claws = [], hl = [];
  let far = [0, -pr], farD = 0;
  const addTip = (pts) => { const e = pts[pts.length - 1], d = Math.hypot(e[0], e[1]); if (d > farD) { farD = d; far = e; } };
  const body = (cl, cw, wa, wb, bulge) => {   // lobe/thumb + talon as ONE tapered capsule: wa -> wb over the body (one slight knuckle bulge at 55 %), wb -> 0.3 over the talon
    const full = cl.concat(cw.slice(1)), nl = cl.length - 1, nt = full.length - 1;
    const wf = (u) => { const q = u * nt; return q <= nl ? lerp(wa, wb, (q / nl) ** 0.85) * (1 + bulge * Math.exp(-((((q / nl) - 0.55) / 0.1) ** 2))) : lerp(wb, 0.3, ((q - nl) / (nt - nl)) ** 0.8); };
    const r = rib2(full, wf), k0 = nl; return { ...r, full, nl, wf, talon: { B: r.B.slice(k0), A: r.A.slice(k0), cap: r.cap } };
  };
  LB.forEach((Lg, i) => {
    const x0 = (1 - i) * 2.5 * P.sp, c = 1 + 0.12 * i / 2, cl = bent([x0, -pr], -(1 - i) * 0.02 * P.sp, Lg, P.a1 * c, P.a2 * c, 18), cw = claw(cl, 1.047);
    lobes.push(body(cl, cw, w0, 1.1 * ws, 0.16)); hl.push(cl); addTip(cw);
  });
  const tp = bent([pw * 0.42 + 0.2, -3.2], P.th[0], 13, P.th[1], P.th[2], 14), tc = claw(tp, 1.047), thumb = body(tp, tc, 2.8, 1.6, 0.14); addTip(tc);
  // the outline, clockwise: wrist stub (2 u past the wrist, over the forearm) -> palm left -> lobes 2, 1, 0 (left edge up, cap + talon, right edge down) -> palm right with the thumb -> stub right
  const left = [[-1.72, 3.0], [-1.76, 1.4], [-2.3, -0.8], [-3.0, -3.2], [-3.4, -5.5], [-3.6, -8.5]], right = [[3.6, -8.5], [3.4, -5.5], [2.8, -2.0], [2.3, -0.6], [1.8, 1.4], [1.72, 3.0]], palmPoly = [[-1.9, 1.0], [-2.8, -2.0], [-3.4, -5.5], [-3.6, -8.5], [-3.0, -11.2], [3.0, -11.2], [3.6, -8.5], [3.4, -5.5], [2.8, -2.0], [1.9, 1.0]];
  const inPalm = (p) => { let c = false; for (let a = 0, b = palmPoly.length - 1; a < palmPoly.length; b = a++) { const [xa, ya] = palmPoly[a], [xb, yb] = palmPoly[b]; if ((ya > p[1]) !== (yb > p[1]) && p[0] < ((xb - xa) * (p[1] - ya)) / (yb - ya) + xa) c = !c; } return c; };
  const poly = [...left];
  for (const l of [lobes[2], lobes[1], lobes[0]]) poly.push(...l.B, ...l.cap, ...l.A.slice().reverse());
  const tB = thumb.B.filter((p) => !inPalm(p)), tA = thumb.A.slice().reverse(), tAo = []; for (const p of tA) { if (inPalm(p) && tAo.length) break; if (!inPalm(p)) tAo.push(p); }
  const yTop = tB.length ? tB[0][1] : -4.5, yBot = tAo.length ? tAo[tAo.length - 1][1] : -2.5;
  poly.push(...right.filter((p) => p[1] < yTop), ...tB, ...thumb.cap, ...tAo, ...right.filter((p) => p[1] > yBot));
  const fx = (p) => [p[0] * mir, p[1]], D = dens(poly).map(fx);
  const talons = lobes.concat([thumb]).map((l) => { const t = l.talon, bk = t.B[0], bk2 = t.A[0], m = [(bk[0] + bk2[0]) / 2, (bk[1] + bk2[1]) / 2], tg = l.T[l.nl], back = [0.75, 0.5, 0.25].map((u) => { const a = Math.PI * u, vx = bk[0] - m[0], vy = bk[1] - m[1]; return [m[0] + vx * Math.cos(a) - tg[0] * Math.sin(a) * Math.hypot(vx, vy) * 0.6, m[1] + vy * Math.cos(a) - tg[1] * Math.sin(a) * Math.hypot(vx, vy) * 0.6]; }); return dens([...t.B, ...t.cap, ...t.A.slice().reverse(), ...back].map(fx), 0.8); });
  return { d: SP(D, true, 0.4), talons: talons.map((t) => SP(t, true, 0.4)), hl: hl.map((c) => c.map(fx)), tip: fx(far), grip: [0, -pr - 3], mir, roll: P.roll };
}
// draw in the wrist frame: ink under (not across the wrist stub), skin lit toward the moon (lx, ly), one hard shade crescent, the pale talons `skinS`, a light streak down each lobe
function handSvg(h, lx, ly, pal) {
  const cid = nid(), ink = `<clipPath id="${cid}"><rect x="-40" y="-60" width="80" height="62.2"/></clipPath><g clip-path="url(#${cid})"><path d="${h.d}" fill="${INK}" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/></g>`;
  let inner = `<path d="${h.d}" transform="translate(${F(lx * 1.0)} ${F(ly * 1.0)})" fill="${pal.skin}"/><rect x="-1.8" y="1.5" width="3.6" height="2" fill="${pal.skin}"/>`;
  inner += brush([[-0.6, -1.2], [-0.5, -3.4], [-0.9, -5.6]], 0.2, 0.15, pal.skinS, 0.2, 5, `opacity="0.8"`) + brush([[0.7, -1.4], [0.8, -3.4], [0.5, -5.6]], 0.2, 0.15, pal.skinS, 0.2, 6, `opacity="0.8"`);   // tendons on the back of the hand
  for (const cl of h.hl) { const n = cl.length; inner += brush(cl.slice(1, Math.floor(n * 0.7)).map((p) => [p[0] + lx * 0.45, p[1] + ly * 0.45]), 0.45, 0.12, pal.skinL, 0.15, 7, `opacity="0.8"`); }
  for (const t of h.talons) inner += `<path d="${t}" fill="${pal.skinS}"/>`;
  return ink + `<path d="${h.d}" fill="${pal.skinS}"/>` + clipG(h.d, inner);
}
const moonLocal = (ang, side = 1) => { const a = -ang * D, x = side * 0.94, y = -0.33; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
function ik(S, T, pole) {
  let d = [T[0] - S[0], T[1] - S[1]], L = Math.hypot(d[0], d[1]); const dir = nrm(d); if (L > A1 + A2 - 0.4) { L = A1 + A2 - 0.4; } if (L < 6) L = 6;
  const xa = (A1 * A1 - A2 * A2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A1 * A1 - xa * xa)); let n = [-dir[1], dir[0]]; if (n[0] * pole[0] + n[1] * pole[1] < 0) n = [-n[0], -n[1]];
  return { E: [S[0] + dir[0] * xa + n[0] * h, S[1] + dir[1] * xa + n[1] * h], W: [S[0] + dir[0] * L, S[1] + dir[1] * L] };
}
function armParts(S, spec, sd, pal, side, t, who, k0) {
  const hs = spec.pose ?? "hang", T = [S[0] + spec.w[0], S[1] + spec.w[1]], pole = spec.pole ?? [-0.45, 0.9], { E, W } = ik(S, T, pole);
  const fa = nrm([W[0] - E[0], W[1] - E[1]]), C = [E[0] + fa[0] * 23, E[1] + fa[1] * 23], base = Math.atan2(fa[0], -fa[1]) / D, ang = base + ((HP[hs] ?? HP.hang).roll) + (spec.ang ?? 0), flip = fa[0] >= -0.05 ? 1 : -1;
  const seed = k0 + (who === "n" ? 31 : 57), ph = (t * TAU) / 6 * 0.8 + seed;
  // sleeve centreline S -> E -> C, 8 -> 15 u wide, the lower edge sags with gravity on a level forearm and flares on a hanging one
  const cl0 = crSample([[S[0], S[1]], E, C], 5), N = cl0.length, T0 = tangents(cl0), s = cl0.map((_, q) => q / (N - 1)), hz = cl(1.1 - Math.abs(fa[1]) * 1.15), sag = (q) => 11 * hz * sm((q - 0.3) / 0.7) * (1 + 0.1 * Math.sin(ph));
  const nE = [-fa[1], fa[0]], out = Math.sign(fa[0] * sd) || sd, nU = (i) => { const n = [-T0[i][1], T0[i][0]]; return Math.abs(nE[1]) >= 0.35 ? (n[1] < 0 ? n : [-n[0], -n[1]]) : (n[0] * out > 0 ? n : [-n[0], -n[1]]); };
  const ws = s.map((q) => lerp(4.5, 12, q ** 1.8) * 0.5), flare = (q) => (1 - hz) * 9 * sm((q - 0.35) / 0.65);
  const UP = cl0.map((p, i) => { const n = nU(i); return [p[0] + n[0] * ws[i], p[1] + n[1] * ws[i]]; });
  const LO = cl0.map((p, i) => { const n = nU(i); return [p[0] - n[0] * ws[i] + Math.sin(ph + s[i] * 4) * 0.6 * s[i] + n[0] * flare(s[i]) * 0.0 - nU(i)[0] * 0 + (out) * flare(s[i]) * 0.9, p[1] - n[1] * ws[i] + sag(s[i])]; });
  const Ue = UP[N - 1], Le = LO[N - 1], tE = T0[N - 1], hem = [];
  for (let j = 1; j < 8; j++) { const u = j / 8, bw = 1.0 * Math.sin(Math.PI * u) + (j % 2 ? 6.5 + 4.5 * hh(seed + j) + 1.8 * Math.sin(ph * 0.7 + j * 1.9) : 0.3) * Math.sin(Math.PI * u) ** 0.5; hem.push([lerp(Ue[0], Le[0], u) + tE[0] * bw, lerp(Ue[1], Le[1], u) + tE[1] * bw]); }
  const cap = [S[0] - T0[0][0] * 6, S[1] - T0[0][1] * 6], outline = [cap, ...UP, ...hem, ...LO.slice().reverse()];
  const lin = hem.map((p) => [p[0] - tE[0] * 3.2, p[1] - tE[1] * 3.2]), inner = bandSvg([[Ue[0] - tE[0] * 3.2, Ue[1] - tE[1] * 3.2], [Le[0] - tE[0] * 3.2, Le[1] - tE[1] * 3.2]].flatMap((p, q, arr) => q === 0 ? [p, [lerp(p[0], arr[1][0], 0.5), lerp(p[1], arr[1][1], 0.5)]] : [p]), 6, pal) + ""
    + [0.45, 0.78].map((fr, q) => { const L2 = cl0.map((p, i) => { const n = nU(i); return [p[0] - n[0] * ws[i] * fr * 1.4, p[1] - n[1] * ws[i] * fr * 1.4 + sag(s[i]) * fr * 0.9]; }).slice(Math.round(N * 0.3), N - 1); return L2.length > 2 ? LK.ink(SP(L2, false, 0.5), 0.45, seed + 5 + q, 0.3, pal.robeD) : ""; }).join("");
  const sleeve = paint(outline, { fill: pal.robe, shade: pal.robeS, side, off: 3.2, rim: pal.rim, rimW: 0.8, cols: [pal.robeS, pal.robeL], seed, np: 2, pa: 0.28, extra: inner, ink: 0.75, kd: 0.25, ten: 0.45 });
  // fog threads off the cuff: two thin tapered wisps (willow whips in cloth)
  const wisp = [0.25, 0.7].map((u, q) => { const b = [lerp(Ue[0], Le[0], u) + tE[0] * 2, lerp(Ue[1], Le[1], u) + tE[1] * 2]; return brush([b, [b[0] + tE[0] * 4 + 0.6, b[1] + tE[1] * 4 + 5], [b[0] + tE[0] * 6 + Math.sin(ph + q) * 1.5, b[1] + 11 + q * 3]], 1.3, 0.1, pal.fogL, 0.3, seed + 20 + q, `opacity="0.85"`); }).join("");
  const Cp = [C[0] - fa[0] * 3, C[1] - fa[1] * 3], fore = paint(ribbon([Cp, [lerp(Cp[0], W[0], 0.5), lerp(Cp[1], W[1], 0.5)], W], [4.2, 3.7, 3.5]), { fill: pal.skin, shade: pal.skinS, side, off: 0.9, rim: pal.rim, rimW: 0.5, ink: 0.55, seed: seed + 14, ten: 0.45 });
  const crk = pal.th > 0.25 ? [0.35, 0.7].map((u2, q) => { const b2 = [lerp(Cp[0], W[0], u2), lerp(Cp[1], W[1], u2)], nn = [-fa[1], fa[0]]; return brush([[b2[0] - nn[0] * 1.6, b2[1] - nn[1] * 1.6], [b2[0] + fa[0] * 1.2, b2[1] + fa[1] * 1.2], [b2[0] + nn[0] * 1.4 + fa[0] * 2, b2[1] + nn[1] * 1.4 + fa[1] * 2]], 0.4, 0.08, pal.twig, 0, seed + 70 + q); }).join("") : "";
  const hsh = handShape(hs, flip), [lx, ly] = moonLocal(ang, side), ca = Math.cos(ang * D), sa = Math.sin(ang * D), at = (p) => [W[0] + p[0] * ca - p[1] * sa, W[1] + p[0] * sa + p[1] * ca];
  const hnd = { svg: `<g transform="translate(${F(W[0])} ${F(W[1])}) rotate(${F(ang)})">${handSvg(hsh, lx, ly, pal)}</g>` }, hp = { tip: at(hsh.tip), grip: at(hsh.grip) };
  return { S, E, W, C, ang, svg: fore + crk + hnd.svg + sleeve + wisp, tip: hp.tip, grip: hp.grip, pose: hs };
}

// pose table: near ("n", the right arm facing right) and far ("f") wrist target [fwd, dy] from the shoulder in u, hand pose, extras; t in s
function armSpecs(pose, t, idx, V) {
  const TW = (arm, lag) => { const th = 9 * D * Math.sin(TAU * (t - lag) / 2.4 + idx); return [Math.cos(th) * arm[0] - Math.sin(th) * arm[1], Math.sin(th) * arm[0] + Math.cos(th) * arm[1]]; };
  const sw = (p) => Math.sin(TAU * t / 6 + idx * 1.3 - p);
  switch (pose) {
    case "sway": return { n: { pose: "hang", w: [5 + 7 * sw(0), 66], pole: [-0.5, 0.9] }, f: { pose: "hang", w: [-2 + 6 * sw(0.7), 67], pole: [-0.5, 0.9] } };
    case "cradle": return { n: { pose: "reach", w: TW([51, 6], 0), pole: [-0.2, 1] }, f: { pose: "reach", w: TW([48, 5], 0.2), pole: [-0.2, 1] } };
    case "beckon": return { n: { pose: "offer", w: [40, -20 + 2 * Math.sin(TAU * t / 1.1)], pole: [-0.2, 1], ang: 6 + 20 * Math.sin(TAU * t / 1.1) }, f: { pose: "hang", w: [-2, 67], pole: [-0.5, 0.9] } };
    case "fade": return { n: { pose: "hang", w: [10, 65], pole: [-0.5, 0.9] }, f: { pose: "hang", w: [-6, 66], pole: [-0.5, 0.9] } };
    default: return { n: { pose: "hang", w: [5, 68], pole: [-0.5, 0.9] }, f: { pose: "hang", w: [-1.5, 69], pole: [-0.5, 0.9] } };
  }
}

// ================================================================ the robe (ONE mass from a spine curve), fog lobes, the figure
// v2 HEM (FABLE-CHECK-1 fix 6): 7 fog tongues from the mist line (30 u up the robe), 6x longer than thick, scroll tips, fogL / fog / fogS, NO ink; the last 40 % fades (gradient fill along x)
function fogGrads(pal) {
  const g = {}; let defs = "";
  for (const dir of [-1, 1]) for (const [nm, col] of [["S", mix(pal.fogS, pal.fog, 0.45)], ["M", mix(pal.fog, pal.fogL, 0.3)], ["L", pal.fogL]]) { const id = nid(); g[nm + dir] = `url(#${id})`;
    defs += `<linearGradient id="${id}" x1="${dir < 0 ? 1 : 0}" y1="0" x2="${dir < 0 ? 0 : 1}" y2="0"><stop offset="0" stop-color="${col}"/><stop offset="0.6" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0.1"/></linearGradient>`; }
  return { g, defs: `<defs>${defs}</defs>` };
}
function tongue(i, j, R, t, G) {
  const seed = i * 41 + j * 7, dir = [-1, 1, -1, -1, 1, -1, -1][j], sx = R.x + (j - 3) * R.half * 0.2, y0 = -(30 - 14 * hh(seed + 2) - (j % 3) * 2), ph = TAU * t / 6 + j * 1.3;
  const Wr = 5.2 + 1.6 * hh(seed + 4), lx = (15 + 13 * hh(seed)) * (dir > 0 ? 0.7 : 1), C = [];
  for (let q = 0; q <= 11; q++) { const s = q / 11, dy = lerp(y0, -3 - 1.5 * hh(seed + 9), s ** 0.75), dx = dir * lx * (s ** 1.5) + Math.sin(ph + s * 3) * 1.2 * s; C.push([sx + dx, dy + Math.sin(ph - s * 4 + j) * 1.1 * s]); }
  const e = C[C.length - 1], rr0 = Wr * 0.5; for (let q = 1; q <= 7; q++) { const a = Math.PI / 2 - dir * q * 0.8, rr = rr0 * (1 - q / 9); C.push([e[0] + dir * (rr0 * 0.25 + Math.cos(a) * rr * -dir * 0 + (rr0 - rr * Math.cos(q * 0.8)) * 0.9), e[1] - rr * Math.sin(q * 0.8) * 1.0]); }   // scroll tip: curls up
  const lay = (wk, lift, nm) => `<path d="${SP(LK.taperPts(C.map((p) => [p[0], p[1] - lift]), Wr * 0.8 * wk, 0.5, Wr * 0.5 * wk, seed + 3), true, 0.4)}" fill="${G.g[nm + dir]}"/>`;
  return lay(1, 0, "S") + lay(0.7, 0.8, "M") + lay(0.34, 1.6, "L");
}
// SOL-FIT 36 (item 5): a fern band 6 u wide, field kRobeS, a 1.2 u `frost` line on both edges (in place of kGold), ferns `frost` 0.8 u (stem 14 u + 5 pairs of side fronds, scaled to the band), one every 16 u, leaning +15 / -15 in turn
function bandSvg(poly, w, pal) {
  const sm2 = crSample(poly, 6), seg = [0]; for (let q = 1; q < sm2.length; q++) seg.push(seg[q - 1] + Math.hypot(sm2[q][0] - sm2[q - 1][0], sm2[q][1] - sm2[q - 1][1]));
  const Ln = seg[seg.length - 1], d = `M${sm2.map(pt).join("L")}`, at = (u) => { let q = 1; while (q < seg.length - 1 && seg[q] < u) q++; const e = Math.max(1, q - 1), tg = nrm([sm2[q][0] - sm2[e][0], sm2[q][1] - sm2[e][1]]); return { p: sm2[q], tg }; };
  let fd = "", n = Math.max(1, Math.round(Ln / 16));
  for (let q = 0; q < n; q++) { const { p, tg } = at(Ln * (q + 0.5) / n), stem = Math.min(14, (Ln / n) * 0.82), a0 = Math.atan2(tg[1], tg[0]) + (q % 2 ? -15 : 15) * D, ux = Math.cos(a0), uy = Math.sin(a0), fr = w * 0.37, o0 = [p[0] - ux * stem / 2, p[1] - uy * stem / 2];
    fd += `M${pt(o0)}l${F(ux * stem)},${F(uy * stem)}`; for (let m = 1; m <= 5; m++) { const bx = o0[0] + ux * stem * m / 6, by = o0[1] + uy * stem * m / 6, fl = fr * (1 - 0.08 * m); for (const sg of [1, -1]) { const fa = a0 + sg * 1.0; fd += `M${F(bx)},${F(by)}l${F(Math.cos(fa) * fl)},${F(Math.sin(fa) * fl)}`; } } }
  return `<path d="${d}" fill="none" stroke="${pal.frost}" stroke-width="${F(w)}" stroke-linecap="butt" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${pal.robeS}" stroke-width="${F(w - 2.4)}" stroke-linecap="butt" stroke-linejoin="round"/><path d="${fd}" fill="none" stroke="${pal.frost}" stroke-width="0.8" stroke-linecap="round"/>`;
}
// SOL-FIT 37 (item 7): 5 hem ribbons (40-80 u) from the mist line, 10-16 u wide at the root, two S-bends, each ending in a scroll curl (1.25 turns, r 3.2 u: item 7's 7 u scaled to the shorter ribbon), fills in turn kRobe, fog, fogL; ink on the first 40 %, tips at 0.6 alpha
function ribbonHem(i, j, R, t) {
  const M = LK.M, seed = i * 41 + j * 7, dir = j < 2 ? -1 : j > 2 ? 1 : (i % 2 ? 1 : -1), sx = R.x + (j - 2) * 13.5, y0 = -(28 + 3 * hh(seed + 2)), Lg = lerp(40, 80, hh(seed)), w0 = lerp(10, 16, hh(seed + 4)), ph = TAU * t / 6 + j * 1.3, N = 26, C = [], fills = [M.kRobe, M.fog, M.fogL], fill = fills[j % 3];
  let x = sx, y = y0; C.push([x, y]);
  for (let q = 1; q <= N; q++) { const u = (q - 0.5) / N, hd = lerp(Math.PI / 2, dir > 0 ? 0.12 : Math.PI - 0.12, sm(u * 1.5)) + Math.sin(u * TAU * 1.0 + j) * 0.5 * Math.sin(Math.PI * u) + Math.sin(ph - u * 3) * 0.06 * u; x += Math.cos(hd) * Lg / N; y = Math.min(-2, y + Math.sin(hd) * Lg / N); C.push([x, y]); }
  const e = C[N], ct = []; let th = Math.atan2(C[N][1] - C[N - 1][1], C[N][0] - C[N - 1][0]), cx2 = e[0], cy2 = e[1], MM = 18; for (let q = 0; q <= MM; q++) { ct.push([cx2, cy2]); const r = lerp(3.2, 1.0, q / MM), dth = -dir * 1.25 * TAU / MM; th += dth; cx2 += Math.cos(th) * Math.abs(r * dth); cy2 += Math.sin(th) * Math.abs(r * dth); }
  const wf = (u) => lerp(w0, 2.6, u ** 0.8), body = ribbon(C, wf), curl = ribbon(ct, (u) => lerp(2.6, 0.5, u)), k4 = Math.round(N * 0.4), L1 = [], R1 = [], T = tangents(C);
  for (let q = 0; q <= k4; q++) { const w = wf(q / N) / 2; L1.push([C[q][0] - T[q][1] * w, C[q][1] + T[q][0] * w]); R1.push([C[q][0] + T[q][1] * w, C[q][1] - T[q][0] * w]); }
  return `<path d="${SP(body, true, 0.4)}" fill="${fill}"/><path d="${SP(curl, true, 0.4)}" fill="${fill}" opacity="0.6"/>` + LK.ink(SP(L1, false, 0.4), 0.6, seed + 5, 0.3) + LK.ink(SP(R1, false, 0.4), 0.6, seed + 6, 0.3);
}
// SOL-FIT 35 / item 18: 2 `frost` catkin chains at each temple, hanging straight down in WORLD space (also when the head tilts) on a 2 u thread: 2 columns x 6 round beads r 0.9 u = 3.6 x 11 u; swing +-8 deg, lagging the head 0.2 s
function catkins(Hd, tilt, rxE, c, f, pal, t, i) {
  const ca = Math.cos(tilt * D), sa = Math.sin(tilt * D), temples = [[-rxE * (0.6 + 0.4 * c) - 1.4, -5.6]]; if (c > 0.35) temples.push([rxE * (0.6 + 0.4 * c) + 1.2, -5.6]);
  let s = "";
  temples.forEach(([lx, ly], q) => [-1.2, 1.2].forEach((dx, m) => {
    const A = [Hd[0] + (lx + dx) * ca - ly * sa, Hd[1] + (lx + dx) * sa + ly * ca], a = 8 * D * Math.sin(TAU * (t - 0.2) / 3 + i * 1.3 + q * 0.9 + m * 0.5), dn = [Math.sin(a), Math.cos(a)], pp = [Math.cos(a), -Math.sin(a)];
    s += `<path d="M${pt(A)}L${pt([A[0] + dn[0] * 2, A[1] + dn[1] * 2])}" stroke="${INK}" stroke-width="0.3" stroke-linecap="round"/>`;
    for (let b = 0; b < 6; b++) for (const col of [-0.9, 0.9]) { const r0 = 2.9 + 1.8 * b; s += `<circle cx="${F(A[0] + dn[0] * r0 + pp[0] * col)}" cy="${F(A[1] + dn[1] * r0 + pp[1] * col)}" r="0.9" fill="${pal.frost}" stroke="${INK}" stroke-width="0.18"/>`; }
  }));
  return s;
}
export function daughter(st = {}, t = 0) {
  const i = (((st.i ?? 0) % 5) + 5) % 5, V = VARS[i], H = V.H, x = st.x ?? 540, y = st.y ?? 1700, k = st.k ?? 3, yawS = st.yaw ?? 40, mir = yawS < 0 ? -1 : 1, ay = cl(Math.abs(yawS), 0, 180);
  const a = ay * D, cy = Math.cos(a), sy = Math.sin(a), rim = st.rim ?? 1, side = rim * mir, pose = st.pose ?? "stand", fade = cl(st.fade ?? (pose === "fade" ? 0.6 : 0));
  const pal = palette(st), ph = (t * TAU) / 6 * (st.flow ?? 1), lean = st.lean ?? V.lean, tilt = st.tilt ?? V.tilt, swayA = (pose === "sway" || pose === "fade" ? 1 : 0.35) * (st.sway ?? 3), owner = st.owner ?? "daughter" + i;
  const SH = H - 30, spX = (h) => Math.sin(lean * D) * h * (0.55 + 0.45 * h / H) + swayA * Math.sin(ph + i) * (h / H) ** 1.5;
  // ---- head
  const headYaw = st.headYaw ?? 0, hay = cl(Math.abs(ay * (yawS < 0 ? 1 : 1) + headYaw * 1), 0, 180) , Hd = [spX(H - 11) + 1.5 * Math.sin(a) + 1.5, -(H - 11)];
  const hp = headParts({ ay: hay, V, side, look: st.look ?? 0.3, i, blink: st.blink, rimW: st.rimW }, pal, t);
  // ---- robe
  const PR = [[SH + 3, 10, 8], [SH - 2, 30, 14], [SH - 14, 25, 13], [SH - 30, 22, 12], [SH - 48, 19, 11], [SH - 70, 25, 14], [SH - 100, 33, 19], [SH - 130, 45, 26], [10, 58, 36]];
  const hw = PR.map(([, w, dd]) => 0.5 * Math.hypot(w * cy, dd * sy)), bill = (q) => (1 + 8 * q ** 1.6) * (0.55 + 0.45 * Math.sin(ph * 1.4 + q * 4.2 + 1.3 + i)) * (st.flow ?? 1);
  const cx = PR.map(([h], q) => spX(h)), Lft = PR.map(([h], q) => [cx[q] - hw[q] - bill(q / (PR.length - 1)), -h]), Rgt = PR.map(([h], q) => [cx[q] + hw[q] + 1.2 * Math.sin(ph + q * 1.7) * (q / 8), -h]);
  const hemY = -10, hem = []; for (let j = 1; j < 11; j++) { const u = j / 11; hem.push([lerp(Lft[8][0], Rgt[8][0], u), hemY + 3 + 3.5 * Math.abs(Math.sin(u * 3.2 * Math.PI + 0.4 + ph * 0.5 + i))]); }
  const outline = [...Lft, ...hem, ...Rgt.slice().reverse()], rbd = SP(outline, true, 0.5), xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const edge = (e, q0, q1, fr, out, col) => { const o = [], inn = []; for (let q = q0; q <= q1; q++) { const E = e < 0 ? Lft[q] : Rgt[q], u = (q - q0) / Math.max(1, q1 - q0); o.push([E[0] + e * out, E[1]]); inn.push([E[0] - e * 2 * hw[q] * fr(u, q), E[1]]); } return `<path d="${SP(o.concat(inn.reverse()), true, 0.45)}" fill="${col}"/>`; };
  const G = { defs: "" };   // v2 gradients are gone (flat fills)
  const eS = -side >= 0 ? 1 : -1, eL = -eS;   // eS: the shaded edge (away from the moon)
  // SOL-FIT 36 (item 4): base kRobe, flat diagonal chevron stripes 10-14 u wide (kRobe mixed 50 % kRobeS), kRobeS inside the folds; no belt, no hem
  let inner = ""; { const cxm = cx[4], X = 80, sl = 0.42; let yA = -(SH - 3); for (let q = 0; yA < -6; q++) { const th2 = 10 + 4 * hh(i * 11 + q); inner += `<path d="M${pt([cxm - X, yA + X * sl])}L${pt([cxm, yA])}L${pt([cxm + X, yA + X * sl])}L${pt([cxm + X, yA + X * sl + th2])}L${pt([cxm, yA + th2])}L${pt([cxm - X, yA + X * sl + th2])}Z" fill="${mix(LK.M.kRobe, LK.M.kRobeS, 0.5)}"/>`; yA += th2 + 11; } }
  inner += edge(eS, 0, 8, (u, q) => 0.27 + 0.1 * u + 0.05 * Math.sin(q * 1.7 + 1), 8, pal.robeS);
  [[-0.3, -0.62, 3], [0.12, 0.3, 4], [0.3, 0.78, 3]].forEach(([u0, u1, q0], q) => {   // folds from the waist into the skirt, spreading, following the spine
    const L = []; for (let m = q0; m <= 8; m++) { const f = lerp(u0, u1, (m - q0) / (8 - q0)); L.push([cx[m] + hw[m] * f + (f < 0 ? -bill(m / 8) * Math.abs(f) : 0), -PR[m][0] + 2]); }
    inner += brush(L, 0.5, 0.2, pal.robeS, 1.6 + 0.2 * q, 190 + q + i * 5, `opacity="0.95"`); });
  inner += `<path fill-rule="evenodd" d="M${F(bx[0] - 60)},${F(bx[1] - 60)}H${F(bx[2] + 60)}V${F(bx[3] + 60)}H${F(bx[0] - 60)}Z ${SP(outline.map((p) => [p[0] - side * 1.2, p[1] + 0.4]), true, 0.5)}" fill="${pal.rim}" opacity="${F(0.75 * (st.rimW ?? 1))}"/>`;
  const igid = nid(), inkG = `<linearGradient id="${igid}" gradientUnits="userSpaceOnUse" x1="0" y1="-52" x2="0" y2="-30"><stop offset="0" stop-color="${INK}"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>`;
  // neckline (moved up from below; the scoop skin is drawn after the robe) + ONE fern band 6 u wide round it
  const N0 = [cx[0], -(SH + 3)], sc = 0.35 + 0.65 * cy ** 2, fw = sy * 2.2, scoop = [[-11, -1.5], [-8, 4], [0, 9.5], [8, 4], [11, -1.5], [5, -4.5], [-5, -4.5]].map(([u, v]) => [N0[0] + u * sc + fw, N0[1] + v + 3]);
  inner += bandSvg([[-11.5, -1.5], [-9.5, 4.2], [-5, 8.6], [0, 10.4], [5, 8.6], [9.5, 4.2], [11.5, -1.5]].map(([u, v]) => [N0[0] + u * sc + fw, N0[1] + v + 3 + 3.2]), 6, pal);
  const rbd2 = `<path d="${rbd}" fill="${pal.robe}"/>` + clipG(rbd, inner);
  const robe = `<defs>${inkG}</defs>` + rbd2 + LK.ink(rbd, 0.95, 157 + i, 0.3, `url(#${igid})`);
  // neckline scoop + neck
  const sd0 = SP(scoop, true, 0.4), scoopS = `<path d="${sd0}" fill="${pal.skin}"/>` + clipG(sd0, `<path d="${SP(scoop.map((p) => [p[0] - side * 2.4, p[1] - 0.6]), true, 0.4)}" fill="${pal.skinS}" opacity="0.0"/><path d="${SP([[N0[0] + eS * 30, N0[1] - 6], [N0[0] + eS * 1.5 * sc, N0[1] - 3], [N0[0] + eS * 0.5, N0[1] + 9], [N0[0] + eS * 30, N0[1] + 20]], true, 0.3)}" fill="${pal.skinS}"/>`) + LK.ink(SP(scoop.slice(1, 5), false, 0.5), 0.5, 141 + i, 0.2, pal.robeD);
  const tiltR = tilt * D, chinW = [Hd[0] + (hp.chin[0] * Math.cos(tiltR) - hp.chin[1] * Math.sin(tiltR)), Hd[1] + (hp.chin[0] * Math.sin(tiltR) + hp.chin[1] * Math.cos(tiltR))], nb = [N0[0] + fw * 0.5, N0[1] + 3];
  const nd = nrm([chinW[0] - nb[0], chinW[1] - 2 - nb[1]]), npp = [-nd[1], nd[0]], tend = [-1.15, 1.0].map((o2, q) => brush([[nb[0] + npp[0] * o2, nb[1] + npp[1] * o2], [lerp(nb[0], chinW[0], 0.5) + npp[0] * o2 * 0.8, lerp(nb[1], chinW[1], 0.5) + npp[1] * o2 * 0.8], [chinW[0] + npp[0] * o2 * 0.6, chinW[1] - 3 + npp[1] * o2 * 0.6]], 0.45, 0.2, pal.skinS, 0.2, 150 + q + i, `opacity="0.85"`)).join("");
  const neck = paint(ribbon([nb, [lerp(nb[0], chinW[0], 0.5), lerp(nb[1], chinW[1], 0.5)], [chinW[0], chinW[1] - 2]], [6.2, 5.0, 4.4]), { fill: pal.skinS, shade: pal.skinS, side, off: 1.5, rim: pal.rim, rimW: 0.5, ink: 0.55, seed: 143 + i, ten: 0.4, extra: tend });
  // arms
  const specs = armSpecs(pose, t, i, V), near = mir > 0 ? st.armR : st.armL, far = mir > 0 ? st.armL : st.armR, SHd = 14.5 * cy, SY = -(SH - 1);
  const fsF = 0.3 + 0.7 * Math.max(sy, 0.2), merge = (b, o) => { const w = o?.w ?? b.w; return { ...b, ...(o ?? {}), w: Math.abs(w[0]) > 20 ? [w[0] * fsF, w[1]] : w }; };
  const sN = [cx[1] + (-SHd), SY], sF = [cx[1] + SHd, SY];
  const aN = armParts(sN, merge(specs.n, near), -1, pal, side, t, "n", i * 100), aF = armParts(sF, merge(specs.f, far), 1, pal, side, t, "f", i * 100);
  // fog lobes: 3 behind the hem, 2 low in front
  const R0 = { x: (Lft[8][0] + Rgt[8][0]) / 2, half: hw[8], k: 1 }, lobes = [0, 1, 2, 3, 4].map((j) => ribbonHem(i, j, R0, t)), aura = LK.lightBlobs(cx[3], -H * 0.55, [50, 34], pal.fogL, [0.025, 0.03], 400 + i, 1.9);
  const whips = whipField({ Hd, tilt, V, ay: hay, side, i, flow: st.flow, hairDrift: st.hairDrift }, pal, t), wb = whips.filter((w) => !w.front), wf = whips.filter((w) => w.front);
  const headG = `<g transform="translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})">${hp.back ? "" : hp.bun}${hp.skin}${hp.feat}${hp.cap}${hp.ears}</g>`;
  const braid = V.braid ? (() => { const b0 = [Hd[0] - 5, Hd[1] + 10], pts = Array.from({ length: 10 }, (_, q) => [b0[0] - 4 + Math.sin(q * 1.1 + ph * 0.5) * 1.4 - q * 0.3, b0[1] + q * 8]); return brush(pts, 3.4, 1.0, pal.hairL, 0.8, 600 + i) + pts.map((p, q) => strokeP(`M${pt([p[0] - 1.5, p[1] - 1])}Q${pt([p[0], p[1] + 2])} ${pt([p[0] + 1.5, p[1] - 1])}`, 0.3, pal.hairS)).join(""); })() : "";
  const fz = cl(st.freeze ?? 0), back = G.defs + (fz > 0.001 ? "" : aura) + lobes.slice(0, 2).join("") + massSvg(wb, pal, side, i) + wb.map((w) => whipSvg(w, pal, side, i)).join("") + braid;
  const body = aF.svg + robe + lobes.slice(2).join("") + scoopS + neck + aN.svg;
  const head = headG + wf.map((w) => whipSvg(w, pal, side, i)).join("") + catkins(Hd, tilt, hp.rxE, Math.cos(hay * D), Math.sin(hay * D), pal, t, i);
  let fg = back + body + head;
  if (fade > 0.001) fg = `<g opacity="${F(1 - 0.55 * sm(fade))}">${fg}</g>`;   // v2: a thinning only, no veil / cone
  // v2 FREEZE (item 13): an OPAQUE bark wipe from hem to crown. The figure's own alpha is the mask: bark fill, furrows `barkS`, a `barkL` rim on the moon edge and along the jagged front line
  if (fz > 0.001) {
    const fgid = nid(), m1 = nid(), m2 = nid(), cid = nid(), yw = -fz * (H + 14), ln = [];
    for (let xq = -90, q = 0; xq <= 90.1; xq += 3.3, q++) ln.push([xq, yw + (q % 2 ? -(2.2 + 3.2 * hh(i * 13 + q)) : 1.6 * hh(i * 17 + q)) + 2 * Math.sin(xq * 0.09 + i)]);
    const lineD = `M${ln.map(pt).join("L")}`, regD = `${lineD}L90,40L-90,40Z`, seedB = 700 + i * 31;
    let f1 = "", f2 = "", f3 = ""; for (let q = 0; q < 54; q++) { const x2 = lerp(-64, 64, hh(seedB + q)) * (0.55 + 0.45 * (q % 3) / 2), y1 = -(H + 8) * hh(seedB + q * 3 + 1) ** 0.8, Ln = 14 + 28 * hh(seedB + q + 5), w1 = (hh(seedB + q + 9) - 0.5) * 3; const sg = `M${F(x2)},${F(y1)}q${F(w1)},${F(Ln * 0.5)} ${F(-w1 * 0.4)},${F(Ln)}`; if (q % 2) f1 += sg; else f2 += sg; }
    for (let q = 0; q < 16; q++) { const x2 = Hd[0] + (hh(seedB + 200 + q) - 0.5) * 17, y1 = Hd[1] - 11 + hh(seedB + 230 + q) * 14, Ln = 6 + 8 * hh(seedB + 260 + q); f3 += `M${F(x2)},${F(y1)}q${F(Math.sin(q))},${F(Ln * 0.5)} 0,${F(Ln)}`; }
    for (let q = 0; q < 30; q++) { const x2 = lerp(-60, 60, hh(seedB + 400 + q)), y1 = -(H - 6) * hh(seedB + 430 + q); f3 += `M${F(x2)},${F(y1)}l${F(3 + 6 * hh(q + seedB))},${F(0.8 * (hh(q * 3 + seedB) - 0.5))}`; }
    const fur = `<path d="${f1}" fill="none" stroke="${pal.barkS}" stroke-width="0.7" stroke-linecap="round" opacity="0.9"/><path d="${f2}" fill="none" stroke="${pal.barkS}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/><path d="${f3}" fill="none" stroke="${pal.barkS}" stroke-width="0.45" stroke-linecap="round" opacity="0.9"/>`;
    const chips = ln.filter((_, q) => q % 4 === 1).map(([x2, y2], q) => `<path d="M${F(x2 - 1.8)},${F(y2 + 2)}L${F(x2 + 0.3 * (q % 2 ? 1 : -1))},${F(y2 - 3.5 - 2 * hh(q + seedB))}L${F(x2 + 2)},${F(y2 + 2)}Z" fill="${pal.bark}"/>`).join("");
    const bark = `<rect x="-90" y="-${H + 30}" width="180" height="${H + 70}" fill="${pal.bark}"/>` + LK.patches([-70, -H - 6, 70, 6], [pal.barkL, pal.barkS, pal.bark], seedB, 7, 0.3) + fur + chips;
    const mk = (id, tr) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-${H + 80}" width="400" height="${H + 140}" style="mask-type:alpha"><use href="#${fgid}"${tr ? ` transform="${tr}"` : ""}/></mask>`;
    fg = `<g id="${fgid}">${fg}</g><defs>${mk(m1, "")}${mk(m2, `translate(${F(-side * 0.9)} 0.6)`)}<clipPath id="${cid}"><path d="${regD}"/></clipPath></defs>`
      + `<g clip-path="url(#${cid})"><g mask="url(#${m1})"><rect x="-90" y="-${H + 30}" width="180" height="${H + 70}" fill="${pal.barkL}"/></g></g>`
      + `<g clip-path="url(#${cid})"><g mask="url(#${m2})">${bark}</g></g>`
      + `<g mask="url(#${m1})">${strokeP(lineD, 1.3, pal.barkL)}${strokeP(lineD, 0.5, pal.barkS, `opacity="0.7" transform="translate(0 1.4)"`)}</g>`;
  }
  // KNOB TURN (MISSING 10): st.knob 0..1 on a FROZEN daughter (freeze 1): the bark head carves a face (brow ridge, nose line, mouth crack, cheek hollows: 0 -> 0.35) and the knot-hole eyes open (0.3 -> 1:
  // a slit in the bark -> an almond hole with a cold kEye glow + a dark slit pupil). The head TURN is st.headYaw (the board eases it); everything is drawn in the head's own frame, so it follows the turn + tilt.
  const kn = cl(st.knob ?? 0);
  if (kn > 0.001 && fz > 0.001 && !hp.back) {
    const c2 = Math.cos(hay * D), f2 = Math.sin(hay * D), x0 = hp.x0, rl = sm(kn / 0.35), op = sm((kn - 0.3) / 0.7), eyeY = -0.2, sd = side;
    let kf = "";
    for (const sx of [1, -1]) {
      if (sx < 0 && c2 < 0.22) continue;
      const near = sx > 0, ew = 4.9 * (near ? 0.62 + 0.38 * c2 : Math.max(0.5, c2) * 0.92), cx = x0 + sx * 3.7 * c2;
      const inn = [cx - sx * ew / 2, eyeY + 0.1], out = [cx + sx * ew / 2, eyeY - 0.1];
      kf += brush([[cx - sx * ew * 0.75, eyeY - 1.9], [cx, eyeY - 2.5], [cx + sx * ew * 0.8, eyeY - 1.9]], 0.3, 0.2, pal.barkS, 0.6, 900 + sx * 7, `opacity="${F(0.95 * rl)}"`);   // brow ridge, shade
      kf += brush([[cx - sx * ew * 0.7, eyeY - 2.9], [cx, eyeY - 3.4], [cx + sx * ew * 0.7, eyeY - 2.9]], 0.2, 0.15, pal.barkL, 0.4, 910 + sx * 7, `opacity="${F(0.8 * rl)}"`);   // its lit upper edge
      kf += `<path d="${lozD(cx, 4.0, 3.0, 1.5, sx * 20)}" fill="${pal.barkS}" opacity="${F(0.4 * rl)}"/>`;   // cheek hollow
      const topC = [cx, eyeY - 0.35 * op - 0.1], botC = [cx, eyeY + 0.2 + 1.7 * op];
      kf += brush(sampleQ(inn, [cx, eyeY + 0.35], out, 6), 0.5, 0.2, pal.barkS, 0, 920 + sx, `opacity="${F(rl * (1 - op * 0.4))}"`);   // the closed lid line, thinning as it opens
      if (op > 0.02) {
        kf += LK.lightBlobs(cx, eyeY + 0.4, [4.5, 7], pal.eye, [0.12 * op, 0.05 * op], 930 + sx * 3, 1);
        kf += `<path d="M${pt(inn)}Q${pt(topC)} ${pt(out)}Q${pt(botC)} ${pt(inn)}Z" fill="${INK}"/>`;   // the knot hole
        const sc2 = 0.62, mi = [lerp(cx, inn[0], sc2 * 0.9), eyeY + 0.15], mo = [lerp(cx, out[0], sc2 * 0.9), eyeY], mt = [cx, eyeY - 0.12 * op + 0.1], mb = [cx, eyeY + 0.2 + 1.0 * op];
        kf += `<path d="M${pt(mi)}Q${pt(mt)} ${pt(mo)}Q${pt(mb)} ${pt(mi)}Z" fill="${pal.eye}" opacity="${F(op)}"/>`;   // the cold glow in it
        kf += brush([[cx + sx * 0.1, eyeY - 0.15], [cx + sx * 0.1, eyeY + 0.7 + 0.4 * op]], 0.5, 0.35, INK, 0, 940 + sx, `opacity="${F(0.9 * op)}"`);   // a slit pupil
      }
    }
    kf += brush([[x0 + 0.1, -0.2], [x0 + f2 * 0.7 + 0.2, 3.2], [x0 + f2 * 1.0 + 0.4, 4.5]], 0.4, 0.8, pal.barkS, 0.2, 950, `opacity="${F(0.9 * rl)}"`);   // nose
    const my = 6.9, mw = 4.5 * (0.3 + 0.7 * Math.abs(c2)), mx = x0 + f2 * 0.9, mp = []; for (let q = 0; q <= 8; q++) { const xx = lerp(-mw, mw, q / 8); mp.push([mx + xx, my + 0.35 * (xx / mw) ** 2]); }
    kf += brush(mp, 0.5, 0.5, pal.barkS, 0.25, 960, `opacity="${F(rl)}"`) + brush(mp.map((q) => [q[0], q[1] + 0.7]), 0.25, 0.25, pal.barkL, 0.2, 961, `opacity="${F(0.7 * rl)}"`);   // mouth crack + lit lip edge
    fg += `<g transform="translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})" opacity="${F(sm(fz / 0.9))}">${kf}</g>`;
  }
  const dec = k <= 20 ? 1 : 2, cp = (s2) => LK.compact(s2, { dec, id: nid() });
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k * mir)} ${F(k)})">${cp(fg)}</g>`;
  const P = (p) => [F(x + mir * p[0] * k), F(y + p[1] * k)], parts = { back: cp(back), body: cp(body), head: cp(head) };
  const m = { head: P(Hd), chin: P(chinW), shoulder: P(sN), wristN: P(aN.W), wristF: P(aF.W), tipN: P(aN.tip), tipF: P(aF.tip), hem: P([cx[8], -10]), ground: [x, y], k };
  if (st.log !== 0) {
    const midX = x + mir * cx[1] * k;
    for (const [A, nm, S0] of [[aN, mir > 0 ? "R" : "L", sN], [aF, mir > 0 ? "L" : "R", sF]]) {
      logArm({ owner: owner + "." + nm, shoulder: P(S0), elbow: P(A.E), wrist: P(A.W), k: 1, headH: 22 * k, headW: 15 * k, handLen: 32 * k, sleeveW: 8 * k, cuff: P(A.W), glove: P(A.W), midX, side: Math.abs(sy) > 0.7, fore: 1 });
      logHand({ owner: owner + "." + nm, wrist: P(A.W), tip: P(A.tip), grip: P(A.grip), pose: A.pose, k: 1, o: [0, 0], headH: 22 * k, arm: true });
    }
    logHead({ owner, head: m.head, rot: tilt * mir, headH: 22 * k, headW: 16 * k, jaw: m.chin, neckTop: P([chinW[0], chinW[1] - 2]), neckBase: P(nb), k: 1, view: Math.abs(Math.sin(hay * D)) > 0.7 ? "side" : hay > 120 ? "back" : "front", hidden: false });
  }
  return { svg, m, parts, A: { n: aN, f: aF } };
}
export function daughters(list, t = 0) {
  const L = list.slice().sort((p, q) => (p.y ?? 0) - (q.y ?? 0)), out = L.map((s) => daughter(s, t));
  return { svg: out.map((r) => r.svg).join(""), m: out.map((r) => r.m) };
}

// ================================================================ THE GIFT FLOWER (FABLE-SOL-FIT item 33, 3 Dec 2026)
// 6 leaf petals in PINWHEEL turn round the centre, each 4.5 x 2 u (3.75 x 1.7 small) with a saw edge (7 teeth a side), a midrib + 3 vein pairs and a scroll-curl tip (1.25 turns, r 0.45 -> 0.15 u).
// Fill `flowerL`, edge + veins `flower`, NO ink; the centre a white point (`flower`); behind it `lightBlobs` r 6, 9, 12 u `kEye` at 0.5, 0.3, 0.15 (x glow). No stem. The whole bloom = 9 u = 290 px at k 32.2.
function petalLeaf(L, Wd, e, j, sharp) {
  // centreline: heading from the base, bending a little more the further out (the pinwheel turn); returns the leaf polygon + the midrib + vein segments + the curl tail polygon
  const N = 26, bend = 0.62 * lerp(0.35, 1, e), body = L * 1.12, pts = [[0, 0]], hd = []; let x = 0, y = 0;
  for (let q = 1; q <= N; q++) { const s = (q - 0.5) / N, h = bend * s ** 1.4; x += Math.cos(h) * body / N; y += Math.sin(h) * body / N; pts.push([x, y]); hd.push(h); }
  hd.push(bend);
  const Lf = [], Rt = [], saw = (u) => u - Math.floor(u);
  for (let q = 0; q <= N; q++) {
    const s = q / N, h = hd[Math.min(hd.length - 1, q)], nx = -Math.sin(h), ny = Math.cos(h), base = Math.sin(Math.PI * Math.pow(s, 0.8)) ** 0.85;
    const wl = Math.max(0.05, (Wd / 2) * base * (1 + 0.16 * saw(s * 7) * (s > 0.08 && s < 0.97 ? 1 : 0))), wr = Math.max(0.05, (Wd / 2) * base * (1 + 0.16 * saw(s * 7 + 0.45) * (s > 0.08 && s < 0.97 ? 1 : 0)));
    Lf.push([pts[q][0] + nx * wl, pts[q][1] + ny * wl]); Rt.push([pts[q][0] - nx * wr, pts[q][1] - ny * wr]);
  }
  // scroll tip: the heading keeps turning the same way, radius shrinking, 1.25 turns
  const tail = [], M2 = 22; let tx = x, ty = y, th = bend; const tl = [], tr2 = [];
  for (let q = 0; q <= M2; q++) { const u = q / M2, r = lerp(0.45, 0.15, u), dth = (1.25 * TAU / M2); tail.push([tx, ty]); th += dth; tx += Math.cos(th) * r * dth; ty += Math.sin(th) * r * dth; }
  tail.forEach((p, q) => { const u = q / M2, w = lerp(0.3, 0.05, u) / 2, hh2 = bend + u * 1.25 * TAU + Math.PI / 2 * 0; const a = q === 0 ? bend : Math.atan2(tail[Math.min(M2, q + 1)][1] - tail[Math.max(0, q - 1)][1], tail[Math.min(M2, q + 1)][0] - tail[Math.max(0, q - 1)][0]); tl.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]); tr2.push([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]); });
  const poly = (a) => `M${a.map(pt).join("L")}Z`;
  const veins = []; [0.26, 0.44, 0.62].forEach((s) => { const q = Math.round(s * N), h = hd[q], c0 = pts[q], w = (Wd / 2) * Math.sin(Math.PI * Math.pow(s + 0.12, 0.8)) ** 0.85 * 0.8; [1, -1].forEach((sg) => { const a2 = h + sg * 0.62, q2 = Math.min(N, q + 4); veins.push(`M${pt(c0)}L${pt([c0[0] + Math.cos(a2) * w * 1.15, c0[1] + Math.sin(a2) * w * 1.15])}`); }); });
  return { leaf: poly([...Lf, ...Rt.reverse()]), tail: poly([...tl, ...tr2.reverse()]), rib: `M${pts.slice(0, N).map(pt).join("L")}`, veins: veins.join("") };
}
export function flower(x, y, k, st = {}) {
  const M = LK.M, op = cl(st.open ?? 1), glow = cl(st.glow ?? 1), fr = cl(st.frost ?? 0), small = !!st.small, t = st.t ?? 0, side = st.rim ?? 1, R = small ? 3.75 : 4.5, flo = st.floating ?? 1;
  const sharp = sm(fr), fillC0 = mix(M.flowerL, M.frost, 0.3 * sharp), C = [0, flo * 0.7 * Math.sin(TAU * t / 4.2)], rot = (st.tilt ?? 0) + flo * 5 * Math.sin(TAU * t / 9);
  // MISSING 24 flowerMist: st.mist 0..1 = the bloom turns to mist. Petals pale to fog + stretch + thin out (gone at 1), 9 fog wisps (tapered, curled) pull out of the petal tips and trail from the drift way, a fog puff
  // grows round the core, the glow settles to 0.3 of its value, motes thicken. st.mistDir -1 (default) = it drifts to screen-LEFT (wisps trail right), +1 = drifts right.
  const mi = cl(st.mist ?? 0), mm = sm(mi), mdir = st.mistDir ?? -1;
  const gl = glow * (small ? 0.6 : 1) * (1 - 0.7 * mm), Wd = small ? 1.7 : 2, fillC = mix(fillC0, M.fogL, 0.85 * mm), pOp = 1 - sm(cl(mi * 1.15 - 0.1));
  let s = LK.lightBlobs(0, 0, [6, 9, 12].map((r) => r * (small ? 0.8 : 1)), M.kEye, [0.5, 0.3, 0.15].map((a) => a * gl), 33 + (small ? 1 : 0), 1);
  const P6 = [];
  for (let j = 0; j < 6; j++) {
    const e = sm(cl((op - j * 0.07) / (1 - 6 * 0.07 * 0.85))), ang = lerp(-90 + (j - 2.5) * 5, -90 + j * 60, e) + 18 * mm * (j % 2 ? 1 : -1), sc = lerp(0.55, 1, e) * (1 + 0.7 * mm);
    P6.push({ j, e, ang, sc, g: petalLeaf(R * 0.97, Wd * lerp(0.7, 1, e), e, j, sharp) });
  }
  for (const p of P6) {
    if (pOp > 0.01) s += `<g opacity="${F(pOp)}" transform="rotate(${F(p.ang)}) scale(${F(p.sc)})"><path d="${p.g.tail}" fill="${fillC}"/><path d="${p.g.leaf}" fill="${fillC}" stroke="${M.flower}" stroke-width="0.16" stroke-linejoin="round"/><path d="${p.g.rib}" fill="none" stroke="${M.flower}" stroke-width="0.13" stroke-linecap="round"/><path d="${p.g.veins}" fill="none" stroke="${M.flower}" stroke-width="0.09" stroke-linecap="round"/></g>`;
    if (fr > 0.05) s += `<g transform="rotate(${F(p.ang)}) scale(${F(p.sc)})"><path d="${p.g.leaf}" fill="none" stroke="${M.frost}" stroke-width="${F(0.12 * fr)}" transform="translate(${F(-side * 0.08)} -0.08)"/></g>`;
  }
  if (mi > 0.02) {   // the mist: wisps out of the petal tips trailing away from the drift, then a puff round the core
    const tr = -mdir, wo = sm(cl(mi * 2.2)), ssz = small ? 0.8 : 1;
    for (let q = 0; q < 9; q++) {
      const a2 = (q / 9) * TAU + 0.4 + 0.5 * hh(q + 160), r0 = R * (0.35 + 0.5 * hh(q + 170)) * ssz, L2 = (4 + 9 * hh(q + 180)) * mm * ssz, p0 = [Math.cos(a2) * r0, Math.sin(a2) * r0], lift = (hh(q + 190) - 0.7) * 3 * mm;
      const wp = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [p0[0] + tr * L2 * u, p0[1] + lift * u + (0.9 + 0.5 * u) * Math.sin(TAU * (t / 3.4 - u * 0.5) + q * 1.7) * mm]);
      s += brush(wp, 0.9 * ssz * (0.5 + 0.5 * hh(q + 200)), 0.04, q % 2 ? M.fogL : M.fog, 0.1, 820 + q, `opacity="${F(0.75 * wo)}"`);
    }
    s += LK.lightBlobs(-tr * 0.5 * mm, 0, [5 * ssz, 8 * ssz, 11 * ssz], M.fogL, [0.55 * wo, 0.3 * wo, 0.14 * wo], 840, 1);
  }
  const nN = Math.round(12 * fr);
  for (let q = 0; q < nN; q++) { const a2 = (q / Math.max(1, nN)) * TAU + 0.3, r0 = R * 0.78, e0 = [Math.cos(a2) * r0, Math.sin(a2) * r0], L2 = 0.9 + 0.6 * hh(q + 70); s += brush([e0, [e0[0] + Math.cos(a2) * L2 * 0.5, e0[1] + Math.sin(a2) * L2 * 0.5], [e0[0] + Math.cos(a2) * L2, e0[1] + Math.sin(a2) * L2]], 0.2, 0.03, M.frost, 0, 80 + q); }
  s += `<circle cx="0" cy="0" r="${F(0.28 + 0.12 * gl)}" fill="${M.flower}"/>`;
  if (gl > 0.05) for (let q = 0; q < 7; q++) { const u = ((hh(q + 120) * 10 + t * 1.4) % 10) / 10, mx = (hh(q + 130) - 0.5) * 11 + Math.sin(TAU * t / 5 + q) * 0.8, my = -2 - u * 9; s += `<circle cx="${F(mx)}" cy="${F(my)}" r="${F(0.18 + 0.2 * hh(q + 140))}" fill="${M.flowerL}" opacity="${F(0.85 * gl * Math.sin(Math.PI * u))}"/>`; }
  if (st.rimeOf) s += `<g transform="translate(0 15)"><path d="${SP([[-7, 0.8], [-4, -0.8], [0, -1.1], [4, -0.6], [7, 0.7], [3, 1.9], [-3, 1.7]], true, 0.5)}" fill="${M.frost}" opacity="0.85"/>` + Array.from({ length: 6 }, (_, q) => brush([[-5 + q * 2, 0.4], [-5.4 + q * 2, -1.8 - hh(q + 90) * 1.5]], 0.3, 0.03, M.frost, 0, 95 + q)).join("") + "</g>";
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})"><g transform="translate(${F(C[0])} ${F(C[1])}) rotate(${F(rot)})">${LK.compact(s, { dec: 2, id: nid() })}</g></g>`;
  return { svg, m: { centre: [F(x + C[0] * k), F(y + C[1] * k)], base: [x, y], k, across: 2 * R } };
}

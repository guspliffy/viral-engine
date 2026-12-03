// Erlking folklore video: THE DAUGHTERS (five) and THE GIFT FLOWER, code-drawn SVG, prefix ed. Folklore look (La Lechuza / Night Marchers): one robe mass
// each from a spine curve, a hard shade crescent + tone patches + inner moon rim + swelling ink on every big shape (LK.paint), 14-18 inked willow whips with
// narrow leaves, bell sleeves tapered along the arm, fog-lobe hem (no feet), soft faces whose eyes turn cold with threat. DESIGN-PEOPLE.md section 2, 7, 10.2 D.
// Producer's call (Jonny 3 Dec): faces soft and beautiful (section 2's "almost none" is void); the willow idea stays in the whips, the leaning column, the leaf hair.
// ALL colours from LK.M: the CALLER sets LK.mood(threat) first (the sheets do). Deterministic: hash() seeds and t only. No lettering.
//
// USAGE   import * as ED from "./legend-erlking-daughters.mjs";  LK.mood(th); ED.resetIds();   (once per svg; clip ids)
//   const r = ED.daughter({ x: 540, y: 1700, k: 3, i: 0, yaw: 40, pose: "stand", threat: 0, fade: 0 }, t);   r.svg, r.m (key points px), r.parts { back, body, head }
//   ED.daughters([st, st, ...], t) -> { svg, m: [m...] } sorted far to near by y (smaller y first)       ED.flower(x, y, k, st) -> { svg, m }
//   ED.resetIds  ED.VARS (the five)  ED.POSE_NAMES
// DAUGHTER st (defaults)   x, y px of the GROUND POINT under her (the hem ends in ground mist, no feet), k px per u (3); 1 u = 1 cm, y DOWN
//   i 0..4      which of the five: heights 184 / 178 / 190 / 186 / 181, whip count 16 / 14 / 18 / 15 / 17, whip length, parting, face width, eye size, smile, lean 8 / 6 / 10 / 7 / 9 deg
//   yaw deg     0 faces the camera, 40 = 3/4 facing screen-RIGHT (default), 90 side, 180 back; negative = facing LEFT (mirrored; her near arm is then armL)
//   headYaw deg the head turns beyond the body (up to 150: the faces stay on the boy while the bodies go round); look -1..1 eyes sideways (0.3)
//   pose        "stand" | "sway" (body + arms drift, period 6 s) | "cradle" (shot 23: both forearms level, hands palms down, each swings +-9 deg, period 2.4 s, 0.2 s lag arm to arm)
//               | "beckon" (near arm raised, palm up, the wrist beckons at 1.1 s) | "fade" (arms a little open, fade defaults 0.6)
//   threat 0..1 soft calm face (smile 0.45, dusk-violet eyes) -> cold (mouth flat, brow in, iris ice #kEye with a pinpoint pupil, small eye glow). Also LK.mood is the caller's.
//   fade 0..1   dissolves into fog: a stepped fog bank rises round her from the ground (to 1.1 of her height) and she thins to 45 %. lean deg, tilt deg (head roll, 6), sway u (3)
//   rim +1|-1   moon on the screen-right / left (default +1; a negative yaw is handled), rimW (1)    armR / armL { pose, w:[fwd, dy] wrist from the shoulder in u, fwd = facing way, ang, pole:[x, y] }
//   flow 1 slows or speeds hair + sleeves       log 0 stops logArm / logHand / logHead        owner (default "daughter" + i)
//   Arms: upper 37 + forearm 37 + hand 21 = 95 u (1.3 x human; 74 u shoulder to wrist = 3.4 heads, armcheck ARM_LONG is INTENDED). Bell sleeve to mid-forearm, then the bare forearm and a
//   simple hand (EK.hand, 3 lobes 14 / 16 / 13 + thumb 9, side by side, blunt twig tips darker). Poses of the hand: reach / offer / rest / hang (EK.POSES).
//   m  { head, chin, shoulder (near), wristN, wristF, tipN, tipF, hem, ground, k }  px.
// FLOWER flower(x, y, k, st): x, y px = the STEM BASE (origin), k px per u. 9 u across (st.small: 7.5 u, stem 9 u, no catkin, glow x0.6: the roadside ones).
//   st { open 0..1 (0 bud = a closed fog teardrop; petals uncurl one by one, 0.07 apart), glow 0..1 (halo r 12 u #flowerL, 0.35 at 1; 0 = out), frost 0..1 (petals ice-blue, hard white edge 0.5 u,
//        sharp six-pointed, up to 12 needles), small, t (stem + halo breathe), rim +-1, stem u (14), tilt deg, twig 0|1, rimeOf 0|1 (a patch of rime under the base) }
//   Parts: 6 petals = fog tongues round a point of cold light (no yellow centre); a thin bare alder twig, one tiny woody cone as the cup, one catkin. No leaves, no green.
import { hash, INK } from "./legend.mjs";
import * as LK from "./legend-erlking-look.mjs";
import * as EK from "./legend-erlking-king.mjs";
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
  { H: 184, nw: 16, hairK: 1.0, part: 0.0, rx: 8.2, eye: 1.0, smile: 0.5, lean: 8, mouth: 1.0, tilt: 6, braid: 1 },
  { H: 178, nw: 14, hairK: 0.88, part: -0.28, rx: 8.6, eye: 1.08, smile: 0.35, lean: 6, mouth: 0.92, tilt: 8, braid: 0 },
  { H: 190, nw: 18, hairK: 1.12, part: 0.22, rx: 7.9, eye: 0.94, smile: 0.55, lean: 10, mouth: 1.05, tilt: 4, braid: 0 },
  { H: 186, nw: 15, hairK: 0.96, part: 0.08, rx: 8.4, eye: 1.02, smile: 0.42, lean: 7, mouth: 0.96, tilt: 7, braid: 1 },
  { H: 181, nw: 17, hairK: 1.04, part: -0.15, rx: 8.0, eye: 0.98, smile: 0.6, lean: 9, mouth: 1.1, tilt: 5, braid: 0 },
];
export const POSE_NAMES = ["stand", "sway", "cradle", "beckon", "fade"];

// ================================================================ palette (from LK.M: the caller's mood). The king's moon-pale + fog, a little greyer.
function palette(st = {}) {
  const M = LK.M, th = cl(st.threat ?? 0);
  const G = M.grey, skin = mix(mix(M.kSkin, M.kRobeS, 0.13), G, 0.2), skinS = mix(mix(M.kSkinS, M.fogS, 0.3), G, 0.18), skinL = mix(M.kSkin, M.kHair, 0.7);
  const robe = mix(mix(M.kRobe, M.kRobeS, 0.18), G, 0.22), robeS = mix(mix(M.kRobeS, M.fogS, 0.25), G, 0.15);
  const hair = mix(mix(M.kRobe, M.fog, 0.3), G, 0.18), hairS = mix(M.kRobeS, INK, 0.28);
  const irisC = mix(mix(M.kRobeS, INK, 0.5), M.kEye, th);
  return { th, skin, skinS, skinL, hollow: mix(skinS, INK, 0.3), robe, robeS, robeD: mix(M.kRobeS, INK, 0.5), robeL: mix(M.kRobe, M.kHair, 0.62),
    hair, hairL: mix(M.kRobe, M.kHair, 0.5), hairS, hairD: mix(hairS, INK, 0.3), leaf: mix(mix(M.kRobe, M.flowerL, 0.3), G, 0.3), leafS: mix(mix(M.kRobeS, M.fog, 0.45), G, 0.2),
    rim: mix(M.kHair, M.kEye, 0.5), fog: M.fog, fogS: M.fogS, fogL: M.fogL, eye: M.kEye, eyeL: mix(M.kEye, M.kHair, 0.7), iris: irisC, irisL: mix(irisC, M.kHair, 0.5),
    sclera: mix(skinL, skin, 0.5), blush: M.blush, lips: mix(mix(skinS, M.blush, 0.5), mix(skinS, INK, 0.4), th * 0.8), lipsS: mix(mix(skinS, M.blush, 0.4), INK, 0.35),
    tip: mix(skinS, M.barkS, 0.5), twig: M.kTwig };
}

// ================================================================ HEAD: soft face, local u, origin = head centre, built FACING RIGHT (mirrored by the caller)
function headParts(o, pal, t) {
  const { ay, V, side, look } = o, a = ay * D, c = Math.cos(a), f = Math.sin(a), th = pal.th, ry = 11, rxE = lerp(V.rx, V.rx * 1.1, f), x0 = f * rxE * 0.6, back = c < -0.2, seed = 300 + o.i * 17;
  const pts = [], N = 22;
  for (let q = 0; q < N; q++) {
    const q2 = (q / N) * TAU, py = Math.sin(q2) * ry; let px = Math.cos(q2) * rxE; if (py > 0) px = px * (1 - 0.42 * (py / ry) ** 1.6) + x0 * 0.5 * (py / ry);
    pts.push([px, py]); if (q === 0 && !back) pts.push([rxE * 0.97 + 2.0 * f, 2.4]);
  }
  const d = SP(pts, true, 0.55), shS = -side;
  const sp = []; for (let y = -13; y <= 13.01; y += 2.6) sp.push([x0 + (hh(seed + y) - 0.5) * 0.8 + (y > 2 && y < 6 ? -shS * 0.5 : 0), y]);
  let extra = back ? LK.patches([-9, -11, 9, 11], [pal.skinS, pal.hollow], seed, 2, 0.3) : `<path d="${SP(sp.concat([[shS * 30, 14], [shS * 30, -14]]), true, 0.25)}" fill="${pal.skinS}"/>` + LK.patches([-8, -10, 8, 10], [pal.skinL, pal.eyeL], seed + 1, 2, 0.16);
  const eyeX = (sx) => x0 + sx * 3.7 * c, eyeY = -0.2, cheek = [];
  if (!back) for (const sx of [1, -1]) { if (sx < 0 && c < 0.22) continue; const cx = x0 + sx * (c < 0.15 ? 1 : 4.6 * c) - (sx > 0 ? 0 : 0.4); cheek.push(`<path d="${lozD(cx, 4.2, 2.6 * (0.6 + 0.4 * Math.abs(c)), 1.8, 0)}" fill="${pal.blush}" opacity="${F(0.13 * (1 - 0.7 * th))}"/>`); }
  const skin = paint(pts, { fill: pal.skin, shade: pal.skin, side, off: 0, rim: pal.rim, rimW: 0.65 * (o.rimW ?? 1), cols: [pal.skinL], seed, np: 2, pa: 0.2, extra: extra + cheek.join(""), ink: 0.62, kd: 0.1, ten: 0.55 });
  let s = "";
  if (!back) {
    // brows + eyes (the near eye sx +1 on the facing side; the far eye hides in profile)
    for (const sx of [1, -1]) {
      if (sx < 0 && c < 0.22) continue;
      const near = sx > 0, ew = 4.0 * V.eye * (near ? 0.62 + 0.38 * c : Math.max(0.5, c) * 0.92), cx = eyeX(sx) * (c < 0.15 && near ? 1 : 1), open = lerp(1, 0.76, th) * (1 - cl(o.blink ?? 0)), h = ew * 0.5 * open;
      const inn = [cx - sx * ew / 2, eyeY + 0.35], out = [cx + sx * ew / 2, eyeY - 0.5], top = [cx, eyeY - h * 1.5 - 0.15], bot = [cx, eyeY + h * 0.75 + 0.1];
      const ed = `M${pt(inn)}Q${pt(top)} ${pt(out)}Q${pt(bot)} ${pt(inn)}Z`, lk = (look ?? 0.3) * 0.7, ir = [cx + lk * sx * 0 + lk, eyeY - 0.1], ir2 = 1.6 * (near ? 0.95 : 0.9) * V.eye, pr = lerp(0.8, 0.42, th);
      if (th > 0.2) s += LK.lightBlobs(cx, eyeY, [4.4, 2.6], pal.eye, [0.07 * th, 0.12 * th], seed + sx * 3, 0.8);
      s += clipG(ed, `<path d="${ed}" fill="${pal.sclera}"/><path d="${lozD(ir[0], ir[1], ir2 * 0.9, Math.max(1.5, h * 1.3))}" fill="${pal.iris}" stroke="${INK}" stroke-width="${F(0.25 + 0.3 * th)}"/><path d="${lozD(ir[0], ir[1] + h * 0.45, ir2 * 0.55, h * 0.45)}" fill="${pal.irisL}" opacity="0.8"/><path d="${lozD(ir[0], ir[1], pr, pr * 1.1)}" fill="${INK}"/><path d="${lozD(ir[0] - 0.5, ir[1] - 0.6, 0.38, 0.45)}" fill="#ffffff"/><path d="M${pt([inn[0], inn[1] - 3])}L${pt([out[0], out[1] - 3])}L${pt(out)}Q${pt(top)} ${pt(inn)}Z" fill="${pal.hollow}" opacity="0.4"/>`);
      const lid = sampleQ(inn, top, out, 8); s += brush(lid.concat([[out[0] + sx * 1.0, out[1] - 0.55]]), 0.35, 0.65, INK, 0.5, seed + sx * 5) + strokeP(`M${pt(inn)}Q${pt(bot)} ${pt(out)}`, 0.2, mix(INK, pal.skinS, 0.4)) + brush(lid.map((p) => [p[0], p[1] - 1.2]).slice(1, 8), 0.15, 0.1, pal.skinS, 0.15, seed + sx * 6, `opacity="0.7"`);
      const bi = -5.4 + th * 1.0, bo = -5.0 - th * 0.15 - (V.smile - 0.4) * 0.5;
      s += brush([[cx - sx * ew * 0.55, bi], [cx, (bi + bo) / 2 - 0.6], [cx + sx * ew * 0.62, bo]], 0.75, 0.12, mix(pal.hairS, INK, 0.2), 0.15, seed + sx * 7);
    }
    // nose: a small soft shade stroke (front / 3/4), nostril tick; the profile bump is in the outline
    s += brush([[x0 + shS * 0.1, 0.8], [x0 + shS * 0.7, 3.2], [x0 + shS * 0.1 + (f > 0.6 ? 0.5 : 0), 4.4]], 0.15, 0.4, mix(pal.skinS, INK, 0.25), 0.1, seed + 8) + brush([[x0 - 1.0, 4.5], [x0, 4.9], [x0 + 1.0, 4.5]], 0.3, 0.2, mix(pal.skinS, INK, 0.3), 0, seed + 9);
    // mouth: small, soft lips, a smile that goes flat with threat
    const my = 6.7, mw = 2.5 * V.mouth * (0.45 + 0.55 * Math.abs(c)) + 0.4, mx = x0 + f * 0.9, sm0 = lerp(V.smile, -0.1, th), lipT = lerp(1.35, 0.75, th), mp = [];
    for (let i = 0; i <= 8; i++) { const x = lerp(-mw, mw, i / 8); mp.push([mx + x, my - sm0 * 1.0 * (x / mw) ** 2 + (i === 0 || i === 8 ? 0 : 0)]); }
    const up = mp.map(([x, y], i) => [x, y - 0.8 * Math.sin((i / 8) * Math.PI) * (1 - 0.3 * Math.cos((i / 8) * TAU) ** 2)]), lo = mp.map(([x, y], i) => [x, y + lipT * Math.sin((i / 8) * Math.PI)]);
    s += `<path d="${SP(mp.concat(lo.slice(1, -1).reverse()), true, 0.35)}" fill="${pal.lips}"/><path d="${SP(mp.concat(up.slice(1, -1).reverse()), true, 0.35)}" fill="${pal.lipsS}"/>` + brush(mp, 0.2, 0.2, mix(INK, pal.lipsS, 0.4), 0.3, seed + 11) + brush(lo.slice(2, 7).map((p) => [p[0] - 0.2, p[1] - 0.3]), 0.12, 0.12, pal.skinL, 0.2, seed + 12, `opacity="0.7"`);
    s += brush([[mx - mw - 0.2, my - sm0 * 0.9], [mx - mw - 0.7, my - sm0 * 0.9 + 0.8]], 0.2, 0.05, pal.skinS, 0, seed + 13) + brush([[mx + mw + 0.2, my - sm0 * 0.9], [mx + mw + 0.7, my - sm0 * 0.9 + 0.8]], 0.2, 0.05, pal.skinS, 0, seed + 14);
  }
  // hair cap: the skull above a hairline that runs from the parting to the temples (and the whole back of the head in a back view)
  const big = pts.map((p) => [p[0] * 1.06, p[1] * 1.05 - 0.4]), bd = SP(big, true, 0.55), partX = x0 + V.part * rxE, hy = (x) => -8.7 + (((x - partX) / (rxE * 0.95)) ** 2) * 7.6;
  const reg = [], xs = []; for (let x = 16; x >= -16; x -= 2) xs.push(x);
  reg.push([-16, -30], [16, -30]); xs.forEach((x) => reg.push([x, hy(x)]));
  const regD = `M${reg.map(pt).join("L")}Z`, regs = [back ? "M-30,-30H30V30H-30Z" : regD];
  if (!back && f > 0.15) { const xb = lerp(-20, x0 - 2.6, f ** 1.5); regs.push(`M-30,-30L${F(xb + 6)},-30L${F(xb)},${F(2.4)}L${F(xb - 1)},6.5L-30,7Z`); }
  const strands = Array.from({ length: 6 }, (_, q) => { const x = lerp(-rxE * 0.9, rxE * 0.9, q / 5); return brush(sampleQ([partX * 0.5 + x * 0.15, -12.2], [x * 0.7 + partX * 0.3, -9.6], [x, back ? 8 : hy(x) + 0.6], 6), 0.15, 0.4, q % 2 ? pal.hairS : pal.hairL, 0.1, seed + 20 + q, `opacity="0.85"`); }).join("");
  const capIn = `<path d="${bd}" fill="${pal.hair}"/>` + LK.patches([-9, -12, 9, 10], [pal.hairL, pal.hairS], seed + 30, 3, 0.4) + strands + `<path fill-rule="evenodd" d="M-40,-40H40V40H-40Z ${SP(big.map((p) => [p[0] - side * 0.9, p[1] + 0.4]), true, 0.55)}" fill="${pal.hairL}" opacity="0.7"/>`;
  const hl = []; for (let x = -rxE * 0.98; x <= rxE * 1.0; x += 1.6) hl.push([x, hy(x) + 0.2]);
  const cap = clipG(bd, clipG(regs, capIn)) + (back ? "" : brush(hl.filter((p) => Math.hypot(p[0] / (rxE * 1.02), p[1] / 11.2) < 1.0), 0.15, 0.15, INK, 0.45, seed + 40, `opacity="0.6"`)) + LK.ink(bd, 0.5, seed + 41, 0.1, mix(INK, pal.hairS, 0.3));
  return { skin, feat: s, cap, x0, rxE, chin: [x0 * 0.55, ry + 0.3], back };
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
    const Lg = V.hairK * (60 + 48 * hh(i * 53 + j * 3.1)) * (0.92 + 0.1 * Math.sin(j)), dir = rl[0] > x0 * 0.4 ? 1 : -1, bow = (3 + 4 * hh(i * 7 + j)) * (Math.abs(rl[0]) > rxE * 0.5 ? 1 : 0.5), fan = (rl[0] / rxE) * 5, amp = 2.6 + 1.6 * hh(j + i), lag = 0.3 + 0.3 * (j % 3);
    const pts = []; for (let q = 0; q <= 10; q++) { const s = q / 10; pts.push([R[0] + dir * bow * Math.sin(Math.min(1, s * 2.0) * 1.45) + fan * s * s + drift * s * s + (Math.sin(ph - lag * s * 2 + s * 2.6 + j * 0.8) * amp + Math.sin(s * 5.2 + j * 2.1) * 0.9) * s ** 1.2, R[1] + Lg * s]); }
    list.push({ pts, th0, j, w0: 1.5 + 0.5 * hh(j + 9), front: (nearF || farF) && ay < 150 });
  }
  return list;
}
function whipSvg(W, pal, side, i) {
  const seed = i * 100 + W.j, d = LK.taper(W.pts, W.w0, 0.15, 0.45, seed);
  let s = `<path d="${d}" fill="${W.j % 3 ? pal.hairL : pal.hair}"/>` + LK.ink(d, 0.2, seed + 7, 0.12, mix(INK, pal.hairS, 0.35)) + brush(W.pts.slice(1, W.pts.length - 3).map((p) => [p[0] - side * W.w0 * 0.22, p[1]]), W.w0 * 0.4, 0.05, pal.hairS, 0, seed + 2, `opacity="0.7"`);
  const n = W.pts.length, nl = 5 + (W.j % 3);
  for (let m = 0; m < nl; m++) { const s0 = 0.2 + (0.78 / nl) * m + hh(seed + m) * 0.05, q = Math.min(n - 2, Math.round(s0 * (n - 1))), p = W.pts[q], tg = nrm([W.pts[q + 1][0] - W.pts[q - 1 < 0 ? 0 : q - 1][0], W.pts[q + 1][1] - W.pts[q - 1 < 0 ? 0 : q - 1][1]]), ang = (m % 2 ? 1 : -1) * (34 + hh(seed + m * 3) * 14) * D, v = [tg[0] * Math.cos(ang) - tg[1] * Math.sin(ang), tg[0] * Math.sin(ang) + tg[1] * Math.cos(ang)]; s += leafSvg(p, v, 5.2 + hh(seed + m * 5) * 2.6, 1.2 + hh(seed + m) * 0.3, pal, seed + m); }
  const e = W.pts[n - 1], t2 = nrm([e[0] - W.pts[n - 2][0], e[1] - W.pts[n - 2][1]]); s += leafSvg(e, t2, 6.4, 1.3, pal, seed);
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
const A1 = 37, A2 = 37, HOPT = { lobes: [14, 16, 13], thumbL: 9, w0: 2.0, w1: 1.0, palmL: 6, palmW: 5, pitch: 1.7, halo: 0 };
function ik(S, T, pole) {
  let d = [T[0] - S[0], T[1] - S[1]], L = Math.hypot(d[0], d[1]); const dir = nrm(d); if (L > A1 + A2 - 0.4) { L = A1 + A2 - 0.4; } if (L < 6) L = 6;
  const xa = (A1 * A1 - A2 * A2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A1 * A1 - xa * xa)); let n = [-dir[1], dir[0]]; if (n[0] * pole[0] + n[1] * pole[1] < 0) n = [-n[0], -n[1]];
  return { E: [S[0] + dir[0] * xa + n[0] * h, S[1] + dir[1] * xa + n[1] * h], W: [S[0] + dir[0] * L, S[1] + dir[1] * L] };
}
function armParts(S, spec, sd, pal, side, t, who, k0) {
  const hs = spec.pose ?? "hang", T = [S[0] + spec.w[0], S[1] + spec.w[1]], pole = spec.pole ?? [-0.45, 0.9], { E, W } = ik(S, T, pole);
  const fa = nrm([W[0] - E[0], W[1] - E[1]]), C = [E[0] + fa[0] * 23, E[1] + fa[1] * 23], base = Math.atan2(fa[0], -fa[1]) / D, ang = base + (EK.POSES[hs]?.roll ?? 0) + (spec.ang ?? 0), flip = fa[0] >= -0.05 ? 1 : -1;
  const seed = k0 + (who === "n" ? 31 : 57), ph = (t * TAU) / 6 * 0.8 + seed;
  // sleeve centreline S -> E -> C, 8 -> 15 u wide, the lower edge sags with gravity on a level forearm and flares on a hanging one
  const cl0 = crSample([[S[0], S[1]], E, C], 5), N = cl0.length, T0 = tangents(cl0), s = cl0.map((_, q) => q / (N - 1)), hz = cl(1.1 - Math.abs(fa[1]) * 1.15), sag = (q) => 11 * hz * sm((q - 0.3) / 0.7) * (1 + 0.1 * Math.sin(ph));
  const nE = [-fa[1], fa[0]], out = Math.sign(fa[0] * sd) || sd, nU = (i) => { const n = [-T0[i][1], T0[i][0]]; return Math.abs(nE[1]) >= 0.35 ? (n[1] < 0 ? n : [-n[0], -n[1]]) : (n[0] * out > 0 ? n : [-n[0], -n[1]]); };
  const ws = s.map((q) => lerp(4.5, 15, q ** 1.8) * 0.5), flare = (q) => (1 - hz) * 9 * sm((q - 0.35) / 0.65);
  const UP = cl0.map((p, i) => { const n = nU(i); return [p[0] + n[0] * ws[i], p[1] + n[1] * ws[i]]; });
  const LO = cl0.map((p, i) => { const n = nU(i); return [p[0] - n[0] * ws[i] + Math.sin(ph + s[i] * 4) * 0.6 * s[i] + n[0] * flare(s[i]) * 0.0 - nU(i)[0] * 0 + (out) * flare(s[i]) * 0.9, p[1] - n[1] * ws[i] + sag(s[i])]; });
  const Ue = UP[N - 1], Le = LO[N - 1], tE = T0[N - 1], hem = [];
  for (let j = 1; j < 8; j++) { const u = j / 8, bw = 2.4 * Math.sin(Math.PI * u) + 1.6 * Math.sin(u * 3 * Math.PI + ph * 0.7) * Math.sin(Math.PI * u); hem.push([lerp(Ue[0], Le[0], u) + tE[0] * bw, lerp(Ue[1], Le[1], u) + tE[1] * bw]); }
  const cap = [S[0] - T0[0][0] * 6, S[1] - T0[0][1] * 6], outline = [cap, ...UP, ...hem, ...LO.slice().reverse()];
  const lin = hem.map((p) => [p[0] - tE[0] * 3.2, p[1] - tE[1] * 3.2]), inner = `<path d="${SP([...hem, ...lin.slice().reverse()], true, 0.4)}" fill="${pal.robeD}" opacity="0.5"/>` + brush(UP.slice(2, N - 1).map((p) => [p[0], p[1]]), 2.0, 0.8, pal.robeL, 0.6, seed + 3, `opacity="0.85"`)
    + [0.45, 0.78].map((fr, q) => { const L2 = cl0.map((p, i) => { const n = nU(i); return [p[0] - n[0] * ws[i] * fr * 1.4, p[1] - n[1] * ws[i] * fr * 1.4 + sag(s[i]) * fr * 0.9]; }).slice(Math.round(N * 0.3), N - 1); return L2.length > 2 ? LK.ink(SP(L2, false, 0.5), 0.45, seed + 5 + q, 0.3, pal.robeD) : ""; }).join("");
  const sleeve = paint(outline, { fill: pal.robe, shade: pal.robeS, side, off: 3.2, rim: pal.rim, rimW: 0.8, cols: [pal.robeS, pal.robeL], seed, np: 2, pa: 0.28, extra: inner, ink: 0.75, kd: 0.25, ten: 0.45 });
  // fog threads off the cuff: two thin tapered wisps (willow whips in cloth)
  const wisp = [0.25, 0.7].map((u, q) => { const b = [lerp(Ue[0], Le[0], u) + tE[0] * 2, lerp(Ue[1], Le[1], u) + tE[1] * 2]; return brush([b, [b[0] + tE[0] * 4 + 0.6, b[1] + tE[1] * 4 + 5], [b[0] + tE[0] * 6 + Math.sin(ph + q) * 1.5, b[1] + 11 + q * 3]], 1.3, 0.1, pal.fogL, 0.3, seed + 20 + q, `opacity="0.85"`); }).join("");
  const Cp = [C[0] - fa[0] * 3, C[1] - fa[1] * 3], fore = paint(ribbon([Cp, [lerp(Cp[0], W[0], 0.5), lerp(Cp[1], W[1], 0.5)], W], [4.2, 3.5, 2.7]), { fill: pal.skin, shade: pal.skinS, side, off: 0.9, rim: pal.rim, rimW: 0.5, ink: 0.55, seed: seed + 14, ten: 0.45 });
  const hnd = EK.hand({ ...HOPT, x: W[0], y: W[1], k: 1, pose: hs, ang, flip, side, pal: { skin: pal.skin, skinS: pal.skinS, skinL: pal.skinL, eye: pal.eye, rim: pal.rim }, tipCol: pal.tip, ink: 0.9 });
  const hp = EK.handPoints(hs, W, ang, 1, { ...HOPT, flip });
  return { S, E, W, C, ang, svg: fore + hnd.svg + sleeve + wisp, tip: hp.tip, grip: hp.grip, pose: hs };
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
function fogLobe(i, j, R, t, pal, dirx = -1) {
  const seed = i * 41 + j * 7, L = (22 + 38 * hh(seed)) * (0.7 + 0.3 * R.k), x0 = R.x + (j - 2) * R.half * 0.26, y0 = -(3 + 6 * hh(seed + 2)), ph = TAU * t / 6 + j, Wr = 4.5 + 4 * hh(seed + 4), C = [];
  for (let q = 0; q <= 10; q++) { const s = q / 10; C.push([x0 + dirx * L * s ** 1.1, y0 + Math.sin(TAU * 0.9 * s - ph) * 3.4 * s - 6 * (1 - s) * (1 - s) * 0 - s * 2 + (s > 0.8 ? -(s - 0.8) * 20 : 0)]); }
  const wf = (s) => Wr * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, s * 1.2))) * (1 - s) ** 0.6 + 1.6, T = tangents(C), top = [], bot = [];
  const sh = (wk, lift, s1) => { const n2 = Math.max(2, Math.round(10 * s1)), top2 = [], bot2 = []; C.slice(0, n2 + 1).forEach((p, q) => { const w = wf(q / 10) * wk / 2, n = [-T[q][1], T[q][0]], u = n[1] < 0 ? 1 : -1; top2.push([p[0] + n[0] * u * w, p[1] + n[1] * u * w - lift * wf(q / 10)]); bot2.push([p[0] - n[0] * u * w, p[1] - n[1] * u * w - lift * wf(q / 10)]); }); return SP(top2.concat(bot2.reverse()), true, 0.45); };
  const d = sh(1, 0, 1);
  return `<path d="${d}" fill="${pal.fogS}"/><path d="${sh(0.82, 0.12, 0.96)}" fill="${pal.fog}"/><path d="${sh(0.46, 0.26, 0.7)}" fill="${pal.fogL}"/>` + LK.ink(d, 0.45, seed + 3, 0.3);
}
function bandsShape(h0, ph, wid, col, seed) { const q = []; for (let j = 0; j <= 10; j++) { const u = lerp(-wid, wid, j / 10); q.push([u, -h0 + Math.sin(j * 1.3 + seed + ph) * 3 + (hh(seed + j) - 0.5) * 2.5]); } return `<path d="${SP([...q, [wid, 40], [-wid, 40]], true, 0.3)}" fill="${col}"/>`; }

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
  const eS = -side >= 0 ? 1 : -1, eL = -eS;   // eS: the shaded edge (away from the moon)
  let inner = edge(eS, 0, 8, (u, q) => 0.27 + 0.1 * u + 0.05 * Math.sin(q * 1.7 + 1), 8, mix(pal.robe, pal.robeS, 0.7)) + edge(eS, 2, 8, (u) => 0.1 * Math.sin(Math.PI * u) + 0.02, 8, pal.robeS) + edge(eL, 1, 6, (u) => 0.03 + 0.2 * Math.sin(Math.PI * u) ** 0.8, 3, pal.robeL);
  [[-0.3, -0.62, 3], [0.12, 0.3, 4], [0.3, 0.78, 3]].forEach(([u0, u1, q0], q) => {   // folds from the waist into the skirt, spreading, following the spine
    const L = []; for (let m = q0; m <= 8; m++) { const f = lerp(u0, u1, (m - q0) / (8 - q0)); L.push([cx[m] + hw[m] * f + (f < 0 ? -bill(m / 8) * Math.abs(f) : 0), -PR[m][0] + 2]); }
    inner += brush(L, 0.25, 0.1, pal.robeD, 0.7 + 0.15 * q, 190 + q + i * 5, `opacity="0.85"`); });
  [[-0.55, 100, 36, 0.22], [0.3, 86, 40, 0.18], [-0.1, 60, 32, 0.2]].forEach(([u0, h0, len, o], q) => { const m = 5 + (q % 3), p0 = [cx[m] + hw[m] * u0, -(h0 - 20 * (q % 2))]; inner += brush([p0, [p0[0] + u0 * 4, p0[1] + len * 0.5], [p0[0] + u0 * 9 + 1, p0[1] + len]], 0.2, 0.2, pal.robeD, 1.6, 90 + q + i, `opacity="${o}"`); });   // the bark streaks in the folds
  inner += bandsShape(30, ph, 70, mix(pal.robe, pal.fogL, 0.5), 3 + i) + bandsShape(18, ph, 70, mix(pal.fogL, pal.fog, 0.3), 7 + i);
  inner += `<path fill-rule="evenodd" d="M${F(bx[0] - 60)},${F(bx[1] - 60)}H${F(bx[2] + 60)}V${F(bx[3] + 60)}H${F(bx[0] - 60)}Z ${SP(outline.map((p) => [p[0] - side * 1.2, p[1] + 0.4]), true, 0.5)}" fill="${pal.rim}" opacity="${F(0.75 * (st.rimW ?? 1))}"/>`;
  const robe = `<path d="${rbd}" fill="${pal.robe}"/>` + clipG(rbd, inner) + LK.ink(rbd, 0.95, 157 + i, 0.3);
  // neckline scoop + neck
  const N0 = [cx[0], -(SH + 3)], sc = 0.35 + 0.65 * cy ** 2, fw = sy * 2.2, scoop = [[-11, -1.5], [-8, 4], [0, 9.5], [8, 4], [11, -1.5], [5, -4.5], [-5, -4.5]].map(([u, v]) => [N0[0] + u * sc + fw, N0[1] + v + 3]);
  const sd0 = SP(scoop, true, 0.4), scoopS = `<path d="${sd0}" fill="${pal.skin}"/>` + clipG(sd0, `<path d="${SP(scoop.map((p) => [p[0] - side * 2.4, p[1] - 0.6]), true, 0.4)}" fill="${pal.skinS}" opacity="0.0"/><path d="${SP([[N0[0] + eS * 30, N0[1] - 6], [N0[0] + eS * 1.5 * sc, N0[1] - 3], [N0[0] + eS * 0.5, N0[1] + 9], [N0[0] + eS * 30, N0[1] + 20]], true, 0.3)}" fill="${pal.skinS}"/>`) + LK.ink(SP(scoop.slice(1, 5), false, 0.5), 0.5, 141 + i, 0.2, pal.robeD);
  const tiltR = tilt * D, chinW = [Hd[0] + (hp.chin[0] * Math.cos(tiltR) - hp.chin[1] * Math.sin(tiltR)), Hd[1] + (hp.chin[0] * Math.sin(tiltR) + hp.chin[1] * Math.cos(tiltR))], nb = [N0[0] + fw * 0.5, N0[1] + 3];
  const neck = paint(ribbon([nb, [lerp(nb[0], chinW[0], 0.5), lerp(nb[1], chinW[1], 0.5)], [chinW[0], chinW[1] - 2]], [6.2, 5.0, 4.4]), { fill: pal.skin, shade: pal.skinS, side, off: 1.5, rim: pal.rim, rimW: 0.5, ink: 0.55, seed: 143 + i, ten: 0.4 });
  // arms
  const specs = armSpecs(pose, t, i, V), near = mir > 0 ? st.armR : st.armL, far = mir > 0 ? st.armL : st.armR, SHd = 14.5 * cy, SY = -(SH - 1);
  const fsF = 0.3 + 0.7 * Math.max(sy, 0.2), merge = (b, o) => { const w = o?.w ?? b.w; return { ...b, ...(o ?? {}), w: Math.abs(w[0]) > 20 ? [w[0] * fsF, w[1]] : w }; };
  const sN = [cx[1] + (-SHd), SY], sF = [cx[1] + SHd, SY];
  const aN = armParts(sN, merge(specs.n, near), -1, pal, side, t, "n", i * 100), aF = armParts(sF, merge(specs.f, far), 1, pal, side, t, "f", i * 100);
  // fog lobes: 3 behind the hem, 2 low in front
  const R0 = { x: (Lft[8][0] + Rgt[8][0]) / 2, half: hw[8], k: 1 }, lobes = [0, 1, 2, 3, 4].map((j) => fogLobe(i, j, R0, t, pal)), aura = LK.lightBlobs(cx[3], -H * 0.55, [50, 34], pal.fogL, [0.025, 0.03], 400 + i, 1.9);
  const whips = whipField({ Hd, tilt, V, ay: hay, side, i, flow: st.flow, hairDrift: st.hairDrift }, pal, t), wb = whips.filter((w) => !w.front), wf = whips.filter((w) => w.front);
  const headG = `<g transform="translate(${F(Hd[0])} ${F(Hd[1])}) rotate(${F(tilt)})">${hp.skin}${hp.feat}${hp.cap}</g>`;
  const braid = V.braid ? (() => { const b0 = [Hd[0] - 5, Hd[1] + 10], pts = Array.from({ length: 10 }, (_, q) => [b0[0] - 4 + Math.sin(q * 1.1 + ph * 0.5) * 1.4 - q * 0.3, b0[1] + q * 8]); return brush(pts, 3.4, 1.0, pal.hairL, 0.8, 600 + i) + pts.map((p, q) => strokeP(`M${pt([p[0] - 1.5, p[1] - 1])}Q${pt([p[0], p[1] + 2])} ${pt([p[0] + 1.5, p[1] - 1])}`, 0.3, pal.hairS)).join(""); })() : "";
  const back = aura + lobes.slice(0, 3).map((l) => l).join("") + massSvg(wb, pal, side, i) + wb.map((w) => whipSvg(w, pal, side, i)).join("") + braid;
  const body = aF.svg + robe + lobes.slice(3).join("") + scoopS + neck + aN.svg;
  const head = headG + wf.map((w) => whipSvg(w, pal, side, i)).join("");
  let fg = back + body + head;
  if (fade > 0.001) {
    const hv = fade * H * 1.12, veil = [], ph2 = ph * 0.8;
    for (let b = 0; b < 3; b++) { const hb = hv * (1 - b * 0.16), q = []; for (let j = 0; j <= 12; j++) { const u = j / 12, w = (lerp(62, 30, (hb / (H * 1.2)) ** 0.8) + 6 * fade) * (1 - 0.18 * b); q.push([lerp(-w, w, u) + spX(hb * 0.6) , -hb * (0.35 + 0.65 * Math.sin(Math.PI * u) ** 1.3) + Math.sin(j * 1.9 + ph2 + b * 2) * 4 * fade]); } veil.push(`<path d="${SP([...q, [44, 20], [-44, 20]], true, 0.4)}" fill="${[pal.fogL, pal.fog, pal.fogS][b]}" opacity="${F(0.62 * sm(fade * 1.3))}"/>`); }
    fg = `<g opacity="${F(1 - 0.55 * sm(fade))}">${fg}</g>` + veil.reverse().join("");
  }
  const dec = k <= 8 ? 1 : 2, cp = (s2) => LK.compact(s2, { dec, id: nid() });
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k * mir)} ${F(k)})">${cp(fg)}</g>`;
  const P = (p) => [F(x + mir * p[0] * k), F(y + p[1] * k)], parts = { back: cp(back), body: cp(body), head: cp(head) };
  const m = { head: P(Hd), chin: P(chinW), shoulder: P(sN), wristN: P(aN.W), wristF: P(aF.W), tipN: P(aN.tip), tipF: P(aF.tip), hem: P([cx[8], -10]), ground: [x, y], k };
  if (st.log !== 0) {
    const midX = x + mir * cx[1] * k;
    for (const [A, nm, S0] of [[aN, mir > 0 ? "R" : "L", sN], [aF, mir > 0 ? "L" : "R", sF]]) {
      logArm({ owner: owner + "." + nm, shoulder: P(S0), elbow: P(A.E), wrist: P(A.W), k: 1, headH: 22 * k, headW: 15 * k, handLen: 21 * k, sleeveW: 8 * k, cuff: P(A.W), glove: P(A.W), midX, side: Math.abs(sy) > 0.7, fore: 1 });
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

// ================================================================ THE GIFT FLOWER
export function flower(x, y, k, st = {}) {
  const M = LK.M, op = cl(st.open ?? 1), glow = cl(st.glow ?? 1), fr = cl(st.frost ?? 0), small = !!st.small, t = st.t ?? 0, side = st.rim ?? 1, R = small ? 3.75 : 4.5, stemH = st.stem ?? (small ? 9 : 14), tilt = st.tilt ?? 0;
  const petal = mix(M.flower, M.fogL, 0.1), petalS = mix(M.flower, M.fogS, 0.4), froz = mix(M.flowerL, M.frost, 0.2), needle = M.frost, twig = mix(M.kTwig, INK, 0.2), cone = mix(M.kTwig, INK, 0.45), br = Math.sin(TAU * t / 5) * 0.5;
  const C = [Math.sin(tilt * D) * stemH * 0.0 + 0.8 * Math.sin(TAU * t / 6) * 0.3, -stemH];
  let s = "";
  // twig: base -> flower, a fork twiglet, the woody cone cup, one catkin (not on the small ones)
  const tw = Array.from({ length: 8 }, (_, q) => { const u = q / 7; return [Math.sin(u * 2.6 + 0.4) * 0.9 * u + 0.4 * u * br, -stemH * u]; });
  const twD = LK.taper(tw, 0.8, 0.4, 0.2, 11);
  s += `<path d="${twD}" fill="${twig}" stroke="${INK}" stroke-width="0.14"/>` + brush(tw.slice(0, 6).map((p) => [p[0] + side * 0.25, p[1]]), 0.3, 0.1, mix(M.kTwig, M.kSkin, 0.5), 0, 12, `opacity="0.8"`);
  const fk = tw[3]; s += brush([fk, [fk[0] + 1.8, fk[1] - 2.6], [fk[0] + 3.4, fk[1] - 4.4]], 0.55, 0.12, twig, 0, 13);
  if (!small) { const cB = [fk[0] + 3.4, fk[1] - 4.4], sw = Math.sin(TAU * t / 3.6) * 8, cp = Array.from({ length: 6 }, (_, q) => [Math.sin(q / 5 * 2) * 0.3, 0.5 + q / 5 * 3.4]); const cd = LK.taper(cp, 1.0, 0.4, 0.3, 14); s += `<g transform="translate(${F(cB[0])} ${F(cB[1])}) rotate(${F(sw)})">${strokeP("M0,0L0,0.6", 0.25, twig)}<path d="${cd}" fill="${M.kGold}" stroke="${INK}" stroke-width="0.14"/>${brush(cp.slice(0, 5).map((p) => [p[0] - 0.3, p[1]]), 0.3, 0.1, mix(M.kGold, M.kTwig, 0.6), 0, 15)}</g>`; }
  s += `<path d="${lozD(C[0], C[1] + 1.4, 1.0, 1.4, 6)}" fill="${cone}" stroke="${INK}" stroke-width="0.18"/>` + strokeP(`M${pt([C[0] - 0.7, C[1] + 1.0])}l1.2,0.3M${pt([C[0] - 0.7, C[1] + 1.9])}l1.2,0.3`, 0.14, mix(M.kTwig, M.kSkin, 0.4));
  // petals: 6 fog tongues. direction on a disc seen from above 33 deg; each uncurls in turn
  const P6 = [];
  for (let j = 0; j < 6; j++) {
    const e = sm(cl((op - j * 0.07) / (1 - 6 * 0.07 * 0.85))), phi = (j / 6) * TAU + 0.35, E = lerp(82, 22, e) * D, d3 = [Math.cos(phi) * Math.cos(E), -Math.sin(E), Math.sin(phi) * Math.cos(E)], L = R * (1.12 + 0.12 * (j % 2)) * lerp(0.95, 1.0, e);
    const sx = d3[0], sy = d3[1] + d3[2] * 0.52, dn = nrm([sx, sy]), len = Math.hypot(sx, sy) || 1, curl = lerp(0.9, 0.35, e), pts = Array.from({ length: 7 }, (_, q) => { const u = q / 6, sag = (1 - e) * 0 + u * u * L * 0.22 * curl; return [C[0] + dn[0] * L * u * Math.min(1, len + 0.1) + -dn[1] * Math.sin(u * 3 + j) * 0.25, C[1] + dn[1] * L * u * Math.min(1, len + 0.1) + sag * (e > 0.5 ? 0.5 : -0.2 * 0)]; });
    P6.push({ pts, z: d3[2], j, e });
  }
  P6.sort((p, q) => p.z - q.z);
  const sharp = sm(fr);
  for (const p of P6) {
    const wmax = (small ? 2.0 : 2.5) * lerp(0.8, 1, p.e), outl = LK.taperPts(p.pts, 0.5, lerp(0.25, 0.04, sharp), wmax * lerp(1, 0.75, sharp), 20 + p.j);
    s += paint(outl, { fill: mix(petal, froz, sharp), shade: mix(petalS, froz, sharp * 0.6), side, off: 0.55, rim: "#ffffff", rimW: 0.25, ink: fr > 0.05 ? 0 : 0.2, kd: 0.1, seed: 30 + p.j, ten: 0.4 });
    s += brush(p.pts.slice(3), wmax * 0.6, 0.08, mix(M.fogL, petal, 0.5), 0.1, 40 + p.j, `opacity="${F(0.55 * (1 - sharp))}"`);
    if (fr > 0.05) s += `<path d="${SP(outl, true, 0.4)}" fill="none" stroke="#ffffff" stroke-width="${F(0.5 * fr)}" stroke-linejoin="round"/>`;
  }
  const nN = Math.round(12 * fr);
  for (let q = 0; q < nN; q++) { const p = P6[q % 6], e = p.pts[6 - (q % 3 === 0 ? 0 : 2)], a2 = Math.atan2(e[1] - C[1], e[0] - C[0]) + (q % 2 ? 0.5 : -0.5) * (q > 5 ? 1 : 0.4), L2 = 1.6 + 1.2 * hh(q + 70); s += brush([e, [e[0] + Math.cos(a2) * L2 * 0.5, e[1] + Math.sin(a2) * L2 * 0.5], [e[0] + Math.cos(a2) * L2, e[1] + Math.sin(a2) * L2]], 0.35, 0.03, needle, 0, 80 + q); }
  // the point of cold light
  const gl = glow * (small ? 0.6 : 1), gid = nid(), halo = `<radialGradient id="${gid}" cx="${F(C[0])}" cy="${F(C[1])}" r="12" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${M.flowerL}" stop-opacity="${F(0.4 * gl)}"/><stop offset="0.55" stop-color="${M.flowerL}" stop-opacity="${F(0.14 * gl)}"/><stop offset="1" stop-color="${M.flowerL}" stop-opacity="0"/></radialGradient><circle cx="${F(C[0])}" cy="${F(C[1])}" r="12" fill="url(#${gid})" style="mix-blend-mode:screen"/>` + LK.lightBlobs(C[0], C[1], [4.6], M.flowerL, [0.22 * gl], 9, 1);
  s += `<path d="${lozD(C[0], C[1] - 0.2, 0.6 + 0.25 * gl, 0.7 + 0.25 * gl)}" fill="#ffffff" opacity="${F(0.35 + 0.65 * Math.min(1, gl * 1.3))}"/>`;
  if (st.rimeOf) s += `<path d="${SP([[-7, 0.8], [-4, -0.8], [0, -1.1], [4, -0.6], [7, 0.7], [3, 1.9], [-3, 1.7]], true, 0.5)}" fill="${M.frost}" opacity="0.85"/>` + Array.from({ length: 6 }, (_, q) => brush([[-5 + q * 2, 0.4], [-5.4 + q * 2, -1.8 - hh(q + 90) * 1.5]], 0.3, 0.03, "#ffffff", 0, 95 + q)).join("");
  const svg = `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})">${halo}${LK.compact(s, { dec: 2, id: nid() })}</g>`;
  return { svg, m: { centre: [F(x + C[0] * k), F(y + C[1] * k)], base: [x, y], k, across: 2 * R } };
}

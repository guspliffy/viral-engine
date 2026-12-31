// Shots 1-6 (the opening, 0.00-14.40 s). Board builder A. Spec: SHOT-SPEC.md shots 1-6, FABLE-CHECK.md items 16 (shot 1), 11 (shot 4).
import { S, P, PH, L, W, H, lerp, clamp, n, hash, INK, E, ramp, seg, pulse, breath, blinkAt, cam, camFace, pushK, fin, out, standin, quiltOver, handsOnly } from "./pe-kit.mjs";

const f = (v) => Math.round(v * 10) / 10;
const dim = (a) => `<rect width="1080" height="1920" fill="#3a3f86" opacity="${a}" style="mix-blend-mode:multiply"/>`;
// ---------------------------------------------------------------- SHOT 1 (FRAME 0, FABLE-CHECK item 16): the set is S.bedroom at z 1.22 (door 361 px wide = item 16's 4.4 px/cm), cam zf ~0 drops the set's own
// foreground bed so the rig's Leni (pillow, body, quilt, hands) is the foreground at 16.7 px/cm; the foot shadows + the spill are drawn here in item 16's px.
const SH_FILL = "#1b1a3a", FL = 828;                                    // floor line of the set at this camera (item 16 says 840: all shadow px are item 16's, shifted by DY)
const DY = FL - 840;
const spill = () => `<defs><linearGradient id="sp16" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cdf0"/><stop offset="1" stop-color="#8f9bd0"/></linearGradient></defs>` +
  `<polygon points="600,${840 + DY} 961,${840 + DY} 1080,${1340 + DY} 440,${1340 + DY}" fill="url(#sp16)" opacity="0.9"/>`;
// goose shadow: item 16 px: heel (705,852), toe tips (555,1262) (712,1322) (870,1262), web low points (652,1172) (768,1172); 315 px wide, 470 tall at web 1
const gooseSh = (web) => PH.gooseShadow({ x: 705, y: 852 + DY, k: 6.45, stretch: 1.575, web, toes: "down" });
const shoeSh = (dx) => PH.shoeShadow({ x: 866 + dx, y: 842 + DY, k: 8.9, stretch: 1.55, shear: 2.93, toes: "down" });
const bars = (dx) => `<rect x="690" y="${818 + DY}" width="31" height="${(852 - 818) + 6}" fill="${SH_FILL}"/><rect x="${850 + dx}" y="${818 + DY}" width="26" height="${(842 - 818) + 6}" fill="${SH_FILL}"/>`;
// straw bits slide in under the door along the spill (30 px/s from 1.0 s)
function strawBits(t, y0, dir = 1, n4 = 4) {
  let s = "";
  for (let i = 0; i < n4; i++) {
    const t0 = 1.0 + i * 0.22, a = t - t0; if (a < 0) continue;
    const x = 640 + hash(11 + i) * 300 + a * 4 * (hash(21 + i) - 0.5), y = y0 + a * 30 * dir, ang = (hash(31 + i) - 0.5) * 110 + a * 9, len = 30 + hash(41 + i) * 14;
    const vis = ramp(a, 0, 0.25);
    s += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})" opacity="${vis}"><rect x="${-len / 2}" y="-2.5" width="${len}" height="5" rx="2" fill="#f4d35e" stroke="#c9983a" stroke-width="1.4"/></g>`;
  }
  return s;
}
// the rig's neat braid arcs across the cheek (known design note): `over` is hands + braid, so only what lies below y0 (the fist) is kept
let CLIP = 0; const clipBelow = (svg, y0) => `<clipPath id="cb${CLIP}"><rect x="-200" y="${y0}" width="1600" height="1200"/></clipPath><g clip-path="url(#cb${CLIP++})">${svg}</g>`;
const LENI_X = 245, LENI_Y = 1888, K16 = 16.7;
function leniBed(x, o = {}) {
  const l = P.leni({ x: LENI_X, y: LENI_Y, k: K16, pose: "bed-freeze", light: "moon", key: 1, braidFront: 0, ...o }, x.t);
  return l;
}
export function shot1(x) {
  const t = x.t, u = x.u, K = pushK(u, x.dur, 1.0, 1.04);
  const room = S.bedroom({ x: 383, y: 1585, z: 1.22, zf: 0.001 }, t, { footShadow: null, straw: null });
  const web = t < 0.3 ? lerp(1, 0.6, E(t / 0.3)) : lerp(0.6, 1.0, E((t - 0.3) / 0.5));
  const dx = 12 * E((t - 1.5) / 0.2);
  // eyes: dead ahead (frozen) 0.0-0.6, then the irises slide to the screen-right corners in 8 frames (0.6-0.87)
  const look = lerp(-0.7, 1, E((t - 0.6) / 0.27));
  const bl = blinkAt(t, [1.9]), br = breath(t, 1.4, 1);
  const l = leniBed(x, { look, lookY: 0, blink: bl, breathe: br });
  const lift = -4 * br;                                                 // the quilt band rises 4 px on each breath
  const svg = room.svg + spill() + bars(dx) + gooseSh(web) + shoeSh(dx) + strawBits(t, 840 + DY) + l.pillow + l.svg + `<g transform="translate(0,${f(lift)})">` + quiltOver(l, "leni", K16) + handsOnly(l.over) + `</g>`;
  return out(cam(K, 600, 1100, fin(svg, 0.3) + `<rect width="1080" height="1920" fill="#4a58a0" opacity="0.1" style="mix-blend-mode:multiply"/>`), [camFace(K, 600, 1100, { x: 245, y: 1370, r: 230 })]);
}
// ---------------------------------------------------------------- SHOT 2 (S1a floor close, 2.30-4.50): the item-6 camera; the goose shadow slides 40 px (2.6-3.4 s, ease out), toe flex 3.2 s, shoe steps 20 px at 3.9 s
export function shot2(x) {
  const t = x.t, u = x.u, K = pushK(u, x.dur, 1.0, 1.06);
  const room = S.bedFloor({ x: 540, y: 960, z: 1 }, t, { shadows: 0, straw: t - 0.6 });
  // FIX 28: they alternate on the words of L01 (step 2.23-2.50, slap 2.80-3.03): the shoe moves on "step" while the goose foot holds, the goose foot slides on "slap" while the shoe holds; the shoe's second 10 px at 3.9 (spec) with the goose holding
  const g = 40 * E((t - 2.8) / 0.6), sh = 10 * E((t - 2.35) / 0.3) + 10 * E((t - 3.9) / 0.25);
  const flex = 1 - 0.22 * pulse(t, 3.05, 3.4);                       // the toe flex
  const BY = 510, KK = 10.66, fan = `<clipPath id="fan2"><polygon points="70,${BY} 1010,${BY} 1190,1960 -110,1960"/></clipPath>`;
  const goose = PH.gooseShadow({ x: 540 - 18 * KK, y: BY + g, k: KK, stretch: 1.45, web: flex, toes: "down" }), shoe = PH.shoeShadow({ x: 540 + 18 * KK, y: BY + sh, k: KK, stretch: 1.45, toes: "down" });
  const bars2 = `<rect x="${540 - 18 * KK - 3.5 * KK}" y="470" width="${7 * KK}" height="${40 + g}" fill="#1b1a3a"/><rect x="${540 + 18 * KK - 3.5 * KK}" y="470" width="${7 * KK}" height="${40 + sh}" fill="#1b1a3a"/>`;
  const flick = 0.15 * pulse(t, 3.0, 3.1);                          // the moon band flickers once (5 % darker): a body moved in the hall
  const svg = room.svg + fan + `<g clip-path="url(#fan2)">${goose}${shoe}</g>` + bars2 + `<rect x="-20" y="470" width="1120" height="40" fill="#0b0716" opacity="${flick}"/>`;
  return out(cam(K, 540, 470, fin(svg, 0.3)), []);
}
// ---------------------------------------------------------------- SHOT 3 (4.50-7.00): 4.50-5.70 the latch close, 5.70-7.00 Leni close
const latchLift = (t) => { const a = t - 4.6; if (a <= 0) return 0; if (a < 0.35) return 0.5 * Math.pow(a / 0.35, 1.6); if (a < 0.5) return 0.5; return 0.5 + 0.5 * E((a - 0.5) / 0.4); };
export function leniClose(t, o = {}) {                                    // Leni close (shots 3b and 6a): head 560 px wide centred (520,1150)
  const K = 26, X = 520, Y = 1150 + 31 * K, qu = o.quiltUp ?? 0, br = o.hold ? 0.4 : breath(t, 1.4, 1);
  const l = P.leni({ x: X, y: Y, k: K, pose: "quilt-up", light: "moon", key: 1, braidFront: 0, quiltUp: qu, look: o.look ?? 1, lookY: o.lookY ?? 0, expr: o.expr, blink: o.blink ?? 0, hold: o.hold ? 1 : 0, ...(o.st || {}) }, t);
  return { l, svg: l.pillow + l.svg + `<g transform="translate(0,${f(o.hold ? 0 : -3 * br)})">` + quiltOver(l, "leni", K, 2100) + handsOnly(l.over) + `</g>`, K };
}
export function shot3(x) {
  const t = x.t, u = x.u;
  if (t < 5.7) {                                                         // latch close: latch centre (600,880); z 4.3 gives the spec's 460 px latch-to-heart rise
    const K = pushK(t - 4.5, 1.2, 1.0, 1.0 + 0.05 * (1.2 / x.dur) * 0 + 0.05 * (1.2 / 2.5));
    const r = S.bedroom({ x: 630, y: 1123.6, z: 4.3, zf: 0.001 }, t, { door: 0, latch: latchLift(t), heartGlow: 0.9, dim: 0.4, footShadow: null });
    const svg = r.svg;   // FIX 29: the latch bar pivots up in the sets lib (latchIron)
    return out(cam(K, 600, 880, fin(svg, 0.3)), []);
  }
  const a = t - 5.8, qu = 0.85 * E(a / 0.6), wide = t >= 6.4;                  // hands pull the band from the chin to the nose bridge 5.8-6.4; eyes widen at 6.4; breath held 6.4-7.0
  const c = leniClose(t, { quiltUp: qu, hold: t >= 6.4, expr: wide ? "L-over-edge" : "L-freeze", look: 1, blink: 0 });
  const K = pushK(t - 5.7, 1.3, 1.0, 1.04);
  return out(cam(K, 520, 1150, fin(S.bedroom({ x: 383, y: 1585, z: 1.22, zf: 0.001 }, t, { footShadow: null }).svg + c.svg, 0.3) + dim(0.4)), [camFace(K, 520, 1150, { x: 520, y: 1150, r: 330 })]);
}
// ---------------------------------------------------------------- SHOT 4 (7.00-9.30): S1c door gap (item 11): the leaf swings open 0 -> 300 px over 7.0-7.9 (ease out); Perchta stands in the gap
export function shot4(x) {
  const t = x.t, K = pushK(t - 7.0, 2.3, 1.0, 1.05), gap = 300 * E((t - 7.0) / 0.9) ** 0.8 * 1;  // ease out
  const g = 300 * (1 - (1 - clamp((t - 7.0) / 0.9)) ** 2), e = 786 - g;                              // leaf edge x
  const room = S.doorGap(S.CAM.doorGap, t, { latch: 1, heartGlow: 0.6, dim: 0.15 });
  const sniff = pulse(t, 8.3, 8.5) + pulse(t, 8.6, 8.8), glint = clamp((t - 8.6) / 0.4), spark = ramp(t, 8.9, 9.0) * (1 - ramp(t, 9.15, 9.3));
  const tilt = 6 * E((t - 8.0) / 0.4), look = ramp(t, 8.2, 8.5);
  const st = { x: 668, y: 537 + 163 * 12.5 + 105, k: 12.5, pose: "door-gap", bend: 0.65, flip: -1, hoodShade: 1, handL: { lat: 8, f: 8, h: 130 }, handR: { lat: -1, f: 8, h: 112 },
    headTilt: tilt, look: look * 0.8, lookY: -look * 0.5, noseTwitch: sniff * 0.3, glint, sparkle: spark };
  // her left hand slides onto the door edge at 7.6 s
  const slide = E((t - 7.3) / 0.3); st.handL = { lat: lerp(24, 8, slide), f: 8, h: lerp(150, 130, slide) };
  const per = PH.perchta(st, t);
  const door = S.OBJ.door, doorS = S.OBJ.doorS;
  const leaf = e < 786 - 0.5 ? `<rect x="466" y="450" width="${f(e - 466)}" height="1500" fill="${door}" stroke="${INK}" stroke-width="3"/><rect x="${f(e - 20)}" y="450" width="20" height="1500" fill="${doorS}" stroke="${INK}" stroke-width="3"/>` : "";
  const clipId = "pg4", body = `<clipPath id="${clipId}"><rect x="${f(e - 36)}" y="0" width="${f(786 - e + 36)}" height="1920"/></clipPath><g clip-path="url(#${clipId})">${per.svg}</g>`;
  // FIX 20: her left hand ON the door edge (y 975): the wrist and a bit of sleeve come out of the gap behind the leaf, the four lobes curl OVER the leaf's edge (H3 over-edge, thumb hidden
  // behind the leaf, no palm on the panel), a contact shadow on the panel. Slides on at 7.3-7.6 (the lobes and wrist come from behind the leaf).
  const hy = 975 - 30 * (1 - slide), sk = "#b9b3da", skS = "#8d86bd", SL = "#6a3084", SLS = "#4a2060", hxo = 34 * (1 - slide);
  const lobe = (i2) => { const y = hy - 46 + i2 * 30, len = 56 - (i2 % 2) * 8, x0 = e + 10 + hxo; return `<path d="M${f(x0)},${f(y - 12)} L${f(x0 - len + 12)},${f(y - 12)} Q${f(x0 - len - 4)},${f(y - 12)} ${f(x0 - len - 4)},${f(y + 0.5)} Q${f(x0 - len - 4)},${f(y + 13)} ${f(x0 - len + 12)},${f(y + 13)} L${f(x0)},${f(y + 13)} Z" fill="${sk}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M${f(x0 - 14)},${f(y + 8)} L${f(x0 - len + 14)},${f(y + 8)}" stroke="${skS}" stroke-width="3" stroke-linecap="round" fill="none"/>`; };
  const hand = g > 4 ? `<clipPath id="hc4"><rect x="0" y="0" width="786" height="1920"/></clipPath><g clip-path="url(#hc4)">` +
    `<rect x="${f(e + 36 + hxo)}" y="${f(hy - 46)}" width="130" height="92" rx="20" fill="${SL}" stroke="${INK}" stroke-width="3.2"/><rect x="${f(e + 36 + hxo)}" y="${f(hy - 46)}" width="22" height="92" rx="8" fill="#9a86c8" stroke="${INK}" stroke-width="3.2"/>` +
    `<rect x="${f(e + 8 + hxo)}" y="${f(hy - 24)}" width="40" height="52" rx="14" fill="${sk}" stroke="${INK}" stroke-width="3.2"/>` +
    `<ellipse cx="${f(e - 22 + hxo)}" cy="${f(hy + 62)}" rx="60" ry="9" fill="#0b0716" opacity="0.28"/>` + [0, 1, 2, 3].map(lobe).join("") +
    `<rect x="${f(e - 2 + hxo)}" y="${f(hy - 62)}" width="18" height="128" rx="9" fill="${sk}" stroke="${INK}" stroke-width="3.2"/></g>` : "";
  // the one eye glint that reads in the hood shade (looks screen-right-down from 8.2 s)
  const gl = g > 200 ? `<ellipse cx="${f(715 + 22 * look)}" cy="${f(770 + 14 * look)}" rx="13" ry="6.5" fill="#f3e9b0" stroke="${INK}" stroke-width="1.6" opacity="0.95"/>` : "";
  const cover = hand + gl;
  const svg = room.svg + (g > 4 ? body : "") + leaf + `<rect x="786" y="450" width="162" height="1500" fill="none"/>` + cover;
  return out(cam(K, 560, 1000, fin(svg, 0.28)), []);
}
// ---------------------------------------------------------------- SHOT 5 (9.30-11.30): end-on Sepp, the open door pale screen-left, Perchta's long SHADOW grows across the floor and up onto his quilt (head touches at 11.0)
// the set is the front-on bedroom at z 1.5 (it cannot give a camera from Leni's foot: ASKED); Sepp's rig sits on the set's pillow; the fist holds the sausage string
const R5 = { x: 815.4, y: 1247.3, z: 1.5 };
const SHADOW5 = "#1b1a3a";
function sepp5(t, o = {}) {
  const r = S.bedroom({ ...R5, zf: 0.001 }, t, { door: 1, latch: 1, footShadow: null }), sp = r.screen.seppPillow;
  const q = P.sepp({ x: sp.x, y: sp.y + 290 * 1.0, k: sp.k, pose: "asleep", light: "moon", key: 1, ...(o.st || {}) }, t);
  return { r, q, sp };
}
export function shot5(x) {
  const t = x.t, u = x.u, K = pushK(u, x.dur, 1.0, 1.06);
  const { r, q } = sepp5(t);
  const grow = E((t - 9.3) / 1.7), Lm = S.LIGHT.moonBed;
  // closer framing (director fix): Sepp's own footboard in the foreground, x 560-1080, y 1300-1700, the quilt rises from it to his chin (the set's footboard is drawn far behind)
  const cell = 52, qid = "sq5";
  const quilt = `<pattern id="${qid}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse" patternTransform="skewX(-4)"><rect width="${cell * 2}" height="${cell * 2}" fill="#8fd0d8"/><rect width="${cell}" height="${cell}" fill="#2f8a9a"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="#2f8a9a"/></pattern>` +
    `<path d="M520,1180 Q640,1130 740,1112 Q840,1092 940,1112 Q1030,1130 1100,1170 V1340 H520 Z" fill="url(#${qid})" stroke="#15111d" stroke-width="4" stroke-linejoin="round"/><path d="M520,1180 Q640,1130 740,1112 Q840,1092 940,1112 Q1030,1130 1100,1170 V1340 H520 Z" fill="#0b0716" opacity="0.18"/>`;
  const foot = `<rect x="560" y="1300" width="560" height="400" fill="${Lm.wood}" stroke="${INK}" stroke-width="4"/><rect x="560" y="1300" width="560" height="40" fill="${Lm.woodS}" stroke="${INK}" stroke-width="3"/><rect x="545" y="1255" width="42" height="460" fill="${Lm.woodS}" stroke="${INK}" stroke-width="4"/><path d="M990,1530 C960,1500 970,1470 990,1480 C1010,1470 1020,1500 990,1530 Z" fill="#2a1a2e" stroke="${INK}" stroke-width="3"/>`;
  // her cast shadow: the long-shadow silhouette laid along the floor, over the footboard and up onto the quilt
  const per = PH.perchta({ x: 0, y: 0, k: 1, pose: "long-shadow", silhouette: { color: SHADOW5, stretch: [1, 1] } }, t);
  // SOL2 R1-18: ONE silhouette. The floor shadow (same long-shadow outline, ground-plane matrix) is clipped at the footboard's base line (screen x XB); the rest of the SAME outline is drawn
  // ON the footboard and then the quilt (same scale, sheared up with the light from the door), so the head shadow exists once (on the quilt, top y 1114) and no rectangle grows.
  const X0 = 0, Y0 = 1690, XB = 600, YB = 1700, TOP = 1114, HS = 186, BW = 3.6, LXF = XB - X0 + (YB - TOP), LX = LXF * grow, A = LX / HS, B = 2.6, C = -0.28;
  const hb = (XB - X0) / A, SH = 0.1, XC = 680;                  // hb = silhouette height (cm) where the floor ends; local y is negative up
  const mat = `matrix(0,${B},${-A},${-C},${X0},${Y0})`;   // x' = X0 + height*A ; y' = Y0 + width*B - height*C
  const fid = "cf5", wid = "cw5";
  const floorPart = grow > 0.02 ? `<g transform="${mat}"><clipPath id="${fid}"><rect x="-300" y="${f(-Math.min(hb, HS))}" width="600" height="${f(Math.min(hb, HS) + 200)}"/></clipPath><g clip-path="url(#${fid})">${per.svg}</g></g>` : "";
  const wallPart = hb < HS ? `<g transform="matrix(${BW},0,${n(-SH * A)},${n(A)},${n(XC - SH * A * hb)},${n(YB + A * hb)})"><clipPath id="${wid}"><rect x="-300" y="-400" width="600" height="${f(400 - hb)}"/></clipPath><g clip-path="url(#${wid})">${per.svg}</g></g>` : "";
  const shadowFloor = grow > 0.02 ? `<g opacity="0.9">${floorPart}${wallPart}</g>` : "";
  const svg = r.svg + q.pillow + q.svg + handsOnly(q.over) + quilt + foot + shadowFloor;
  return out(cam(K, 820, 1150, fin(svg, 0.3)), []);
}

// ---------------------------------------------------------------- SHOT 6 (11.30-14.40): 11.30-12.80 Leni close (eyes over the band), 12.80-14.40 Sepp's pillow insert
export function shot6(x) {
  const t = x.t, u = x.u;
  if (t < 12.8) {
    const toSepp = E((t - 11.6) / 0.2), back = E((t - 12.5) / 0.2), lk = toSepp * (1 - back);   // 6 frames each way
    const swallow = pulse(t, 12.1, 12.35);
    const c = leniClose(t, { quiltUp: 0.85, expr: "L-over-edge", look: lerp(1, 0.45, lk), lookY: 0.8 * lk, blink: blinkAt(t, [13.0]), st: { headNod: 7 * swallow } });
    const K = pushK(t - 11.3, 1.5, 1.04, 1.07);
    const room = S.bedroom({ x: 383, y: 1585, z: 1.22, zf: 0.001 }, t, { door: 1, latch: 1, footShadow: null });
    return out(cam(K, 520, 1150, fin(room.svg + c.svg, 0.3) + dim(0.4)), [camFace(K, 520, 1150, { x: 520, y: 1150, r: 330 })]);
  }
  // insert: Sepp asleep, head 420 px centre (330,1000), fist (about 620,1080) on the pillow with the string; her shadow edge creeps in from screen-left 13.4-14.4
  const K = pushK(t - 12.8, 1.6, 1.0, 1.08), smack = pulse(t, 13.3, 13.45);
  const q = P.sepp({ x: 330, y: 1000 + 54 * 14, k: 14, pose: "asleep", view: -90, light: "moon", key: 1, fistDx: 3.9, fistDy: 6.4, mouth: smack > 0.3 ? "press" : undefined }, t);
  const cell = 9 * 14, qid = "sq6";
  const quilt = `<pattern id="${qid}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse"><rect width="${cell * 2}" height="${cell * 2}" fill="#8fd0d8"/><rect width="${cell}" height="${cell}" fill="#2f8a9a"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="#2f8a9a"/></pattern>` +
    `<path d="M-60,1290 Q150,1170 330,1236 Q560,1210 760,1236 Q980,1200 1140,1290 V2000 H-60 Z" fill="url(#${qid})" stroke="#15111d" stroke-width="4" stroke-linejoin="round"/><path d="M-60,1290 Q150,1170 330,1236 Q560,1210 760,1236 Q980,1200 1140,1290 V2000 H-60 Z" fill="#0b0716" opacity="0.2"/>`;
  const crumb = `<path d="M470,1118 q10,-14 24,-4 q6,12 -8,16 q-12,0 -16,-12 Z" fill="#8a2e22" stroke="${INK}" stroke-width="2.4"/><circle cx="484" cy="1120" r="2.6" fill="#efe6d6"/>`;
  const wall = `<rect width="1080" height="1920" fill="#5a6aa0"/><rect y="0" width="1080" height="1000" fill="#44588a" opacity="0.6"/>`;
  const edge = 380 * E((t - 13.4) / 1.0);                                // shadow edge x
  const shd = t > 13.4 ? `<path d="M-100,-100 H${f(edge - 90)} Q${f(edge + 20)},520 ${f(edge - 30)},1000 Q${f(edge + 40)},1400 ${f(edge - 60)},2100 H-100 Z" fill="#1b1a3a" opacity="0.82"/>` : "";
  const svg = wall + q.pillow + q.svg + quilt + handsOnly(q.over) + crumb + shd;
  return out(cam(K, 620, 1080, fin(svg, 0.3) + dim(0.5)), [camFace(K, 620, 1080, { x: 330, y: 1000, r: 250 })]);
}

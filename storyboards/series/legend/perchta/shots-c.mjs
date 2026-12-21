// Shots 12-17 (43.06-64.46 s): board builder C. Contract: /tmp/claude-0/perchta/BOARD-CONTRACT.md. Spec: SHOT-SPEC.md shots 12-17, FABLE-CHECK.md items 16-17.
// 12 = the S1 wide (sets lib bedroom). 13-17 are drawn on ONE stage in the px of FABLE-CHECK item 17 (the held moment; the sets lib's flat camera cannot give the raked
// view of that item), and every shot is a camera (zoom z about a stage point) over that stage: 13 = x2 on Leni, 14 = x1.37 on Sepp, 15 = x3 on the belly, 16a/b/c, 17 = x2.15.
import { S, P, PH, L, lerp, clamp, n, hash, INK, E, ramp, seg, pulse, breath, blinkAt, fin, out, W, H } from "./pe-kit.mjs";

const LT = S.LIGHT.moonBed, OB = S.OBJ, K6 = 6.3, KL = 12;
const f1 = (v) => Math.round(v * 10) / 10;
const pts = (a) => a.map((p) => f1(p[0]) + "," + f1(p[1])).join(" ");
const poly = (a, fill, ex = "") => `<polygon points="${pts(a)}" fill="${fill}" ${ex}/>`;
const ink = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const mixc = (a, b, u) => L.mix(a, b, u);
let QID = 0;
// camera: stage point (sx, sy) -> frame point (fx, fy) at zoom z
const view = (svg, z, sx, sy, fx = 540, fy = 960) => `<g transform="translate(${f1(fx)},${f1(fy)}) scale(${Math.round(z * 10000) / 10000}) translate(${-sx},${-sy})">${svg}</g>`;
const vpt = (z, sx, sy, fx, fy, p) => ({ x: fx + (p.x - sx) * z, y: fy + (p.y - sy) * z, r: (p.r || 0) * z });
// a stand-in quilt from the rig's quilt data (the sets lib has no quilt function): check mesh 9 cm, band lining
function quilt(r, cols, bottom, o = {}) {
  const q = r.quilt, Ed = r.quiltEdge, id = `qq${QID++}`, [c1, c2] = cols, kk = 9 * (o.k || 8);
  let pp; if (!o.maxX && q.mound && q.mound.length > 6) pp = [...q.mound, ...Ed.slice().reverse()]; else { const t = Ed.slice(1).filter((p) => !o.maxX || p[0] <= o.maxX); pp = [[-300, t[0][1]], ...t, [t[t.length - 1][0], bottom], [-300, bottom]]; }
  const d = "M" + pp.map((p) => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
  let s = `<pattern id="${id}" width="${kk * 2}" height="${kk * 2}" patternUnits="userSpaceOnUse"><rect width="${kk * 2}" height="${kk * 2}" fill="${c2}"/><rect width="${kk}" height="${kk}" fill="${c1}"/><rect x="${kk}" y="${kk}" width="${kk}" height="${kk}" fill="${c1}"/></pattern>`;
  if (o.sleeves) {   // SOL R2 NEW 4 (shot 17): no held band; two separate sleeves, each from its own fist toward its own shoulder (the collar), the lower arms drawn BEFORE the quilt so the quilt masks them; the near one over the far one (ink line between), the far one a shade darker
    const a = r.anchors, tube = (w, T, col) => `<path d="M${f1(w[0])},${f1(w[1] - 26 + 8)} L${f1(T[0])},${f1(T[1])}" stroke="${INK}" stroke-width="80" stroke-linecap="round"/><path d="M${f1(w[0])},${f1(w[1] - 26 + 8)} L${f1(T[0])},${f1(T[1])}" stroke="${col}" stroke-width="72" stroke-linecap="round"/>`;
    s += tube(a.wrR, [a.collar[0] + 6, a.collar[1] - 26 - 10], mixc(q.lining, "#6a78b8", 0.3)) + tube(a.wrL, [a.collar[0] - 24, a.collar[1] - 26 - 10], q.lining);
  }
  s += `<path d="${d}" fill="url(#${id})" ${ink(3.4)}/><path d="${d}" fill="#0b0716" opacity="0.18"/>`;
  if (q.bandPts && !o.sleeves) { const b = "M" + q.bandPts.map((p) => p.join(",")).join(" L"); s += `<path d="${b}" fill="none" stroke="${INK}" stroke-width="${+q.bandWidth + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${b}" fill="none" stroke="${q.lining}" stroke-width="${q.bandWidth}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return s;
}
// Leni's `over` holds her neat braid (it arches across her face in this rig) AND her hands: keep only the hands (a rect round each wrist), the braid stays hidden
const handsOnly = (r) => { const a = r.anchors, c = `lh${QID++}`; return `<clipPath id="${c}">${[a.wrL, a.wrR].map((w) => `<rect x="${f1(w[0] - 70)}" y="${f1(w[1] - 28)}" width="140" height="190"/>`).join("")}</clipPath><g clip-path="url(#${c})">${r.over}</g>`; };

// ---------------------------------------------------------------- THE STAGE (FABLE-CHECK item 17 px)
function wallBack(t) {
  let s = `<rect width="${W}" height="${H}" fill="${LT.wall}"/>`;
  // ceiling underside above the near beam, the beam, wall courses
  s += `<rect x="-400" y="-400" width="${W + 800}" height="650" fill="${LT.ceil}"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${-300 + i * 200},250 L${-700 + i * 330},-400" stroke="${mixc(LT.ceil, "#1a1328", 0.45)}" stroke-width="5"/>`;
  s += `<rect x="-400" y="250" width="${W + 800}" height="84" fill="${LT.beam}" ${ink(4)}/><rect x="-400" y="252" width="${W + 800}" height="9" fill="${LT.beamL}" opacity="0.7"/>`;
  for (let y = 334, i = 0; y < 1300; y += 112, i++) s += `<rect x="-400" y="${y}" width="${W + 800}" height="112" fill="${mixc(LT.wallS, LT.wall, 0.35 + hash(i + 3) * 0.65)}"/><path d="M-400,${y} H${W + 400}" stroke="${LT.wallS}" stroke-width="5"/><path d="M-400,${y + 8} H${W + 400}" stroke="${LT.wallLit}" stroke-width="3" opacity="0.5"/>`;
  // moon blobs on the wall (screen), densest round the window
  s += `<ellipse cx="640" cy="520" rx="420" ry="360" fill="${LT.wallLit}" opacity="0.30" style="mix-blend-mode:screen"/>`;
  // herb bunch on the near beam, x 300
  s += `<path d="M300,334 L300,352" stroke="${INK}" stroke-width="4"/><path d="M280,352 Q300,345 320,352 Q322,420 302,452 Q278,420 280,352 Z" fill="#4a7a56" ${ink(3)}/><path d="M290,370 q10,30 8,60 M308,368 q-4,30 -2,66" stroke="#2f5a42" stroke-width="3" fill="none"/>`;
  // open doorway x 0-380: the pale hall, jamb x 380-420
  s += `<rect x="-60" y="334" width="440" height="930" fill="#8f9bd0"/><linearGradient id="hallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a86c0"/><stop offset="0.55" stop-color="#9aa8dc"/><stop offset="1" stop-color="#c0d2f4"/></linearGradient><rect x="-60" y="334" width="440" height="930" fill="url(#hallg)"/>`;
  s += `<rect x="378" y="334" width="44" height="930" fill="${LT.wood}" ${ink(4)}/><rect x="-60" y="334" width="480" height="26" fill="${LT.woodS}" ${ink(3)}/>`;
  // window x 460-790 y 240-620 with the full bowl on the outer sill at (545, 590)
  s += S.windowPanes(625, 612, 5.5, { t });
  s += `<g>${S.bowl(545, 586, 5.8, { state: "full" })}</g>`;
  s += `<rect x="460" y="404" width="330" height="236" fill="#fff" opacity="0.0"/>`;
  // the darker wall box behind the blade (x 460-790, y 620-900): #5f6fae or darker
  s += `<rect x="440" y="622" width="380" height="300" rx="40" fill="#39477c" opacity="0.85"/>`;
  return s;
}
function floorStage() {
  let s = `<rect x="-400" y="1262" width="${W + 800}" height="${H}" fill="${LT.floor}"/>`;
  s += `<rect x="-400" y="1262" width="${W + 800}" height="10" fill="${LT.floorS}"/>`;
  let y = 1272, i = 0, hgt = 38; while (y < H + 100) { s += `<rect x="-400" y="${y}" width="${W + 800}" height="${hgt}" fill="${mixc(LT.floor, LT.floorS, hash(i + 40) * 0.5)}"/><path d="M-400,${y} H${W + 400}" stroke="${LT.floorS}" stroke-width="4"/>`; for (let j = 0; j < 3; j++) { const x = -400 + hash(i * 3 + j + 7) * 1500; s += `<path d="M${f1(x)},${y} l${f1((hash(i + j) - 0.5) * 12)},${hgt}" stroke="${LT.floorS}" stroke-width="3"/>`; } y += hgt; hgt += 6; i++; }
  // the pale patch from the open door under her (x 300-640, y 1440-1700)
  s += `<path d="M20,1262 L380,1262 L760,1790 L-60,1790 Z" fill="${LT.band}" opacity="0.28" style="mix-blend-mode:screen"/><ellipse cx="470" cy="1570" rx="190" ry="125" fill="#a9b6e6" opacity="0.62" style="mix-blend-mode:screen"/>`;
  return s;
}
// Sepp's bed, end-on at the right: headboard + side rail behind, footboard x 598-1102 y 1352-1743 in front
const seppBack = () => {
  let s = poly([[598, 1352], [745, 880], [790, 880], [700, 1352]], LT.woodS, ink(3)) + poly([[745, 700], [1180, 700], [1180, 1120], [745, 1120]], LT.wood, ink(4));
  s += `<path d="M745,700 Q962,650 1180,700 Z" fill="${LT.woodS}" ${ink(3)}/><path d="M770,760 H1160 M770,815 H1160" stroke="${LT.woodS}" stroke-width="5"/>`;
  return s;
};
const seppFront = (hl = 1) => {
  let s = `<rect x="598" y="1352" width="504" height="391" fill="${LT.wood}" ${ink(4)}/><rect x="598" y="1352" width="504" height="40" fill="${LT.woodS}" opacity="0.55"/><path d="M606,1636 H1100 M606,1500 H1100" stroke="${LT.woodS}" stroke-width="5"/>`;
  s += `<path d="${heart(1090, 1560, 40)}" fill="#1c2a4a" ${ink(3)}/><path d="${heart(1090, 1560, 40)}" fill="none" stroke="#8fa6d8" stroke-width="4" opacity="0.5" transform="translate(0,4)"/>`;
  s += `<rect x="580" y="1330" width="36" height="430" fill="${LT.woodS}" ${ink(4)}/>`;
  return s;
};
const heart = (cx, cy, r) => `M${n(cx)},${n(cy + r * 0.95)} C${n(cx - r * 1.5)},${n(cy + r * 0.1)} ${n(cx - r * 0.95)},${n(cy - r * 1.05)} ${n(cx)},${n(cy - r * 0.35)} C${n(cx + r * 0.95)},${n(cy - r * 1.05)} ${n(cx + r * 1.5)},${n(cy + r * 0.1)} ${n(cx)},${n(cy + r * 0.95)} Z`;
const moonPatch = () => [0, 1].flatMap((i) => [0, 1].map((j) => poly([[730 + i * 145 + j * 12, 1010 + j * 100], [855 + i * 145 + j * 12, 1010 + j * 100], [848 + i * 145 + j * 12, 1100 + j * 100], [722 + i * 145 + j * 12, 1100 + j * 100]], LT.moon, `opacity="0.2" style="mix-blend-mode:screen"`))).join("");
const FOOT = (x, y, k, o = {}) => {   // her goose foot seen from above on the raked floor (the stamp, orange, inked): toes toward the camera, turned 15 deg to screen-left
  const g = PH.gooseShadow({ x: 0, y: 0, k, stretch: o.stretch ?? 0.78, shear: o.shear ?? -0.27, fill: "#e0863f", toes: "down", shank: 0 });
  return `<g transform="translate(${x},${y})"><g stroke="${INK}" stroke-width="${f1(3 / k)}" stroke-linejoin="round">${g}</g></g>`;
};

export const stageAt = (t) => wallBack(t) + floorStage();
const shotOf = (t) => t;
const dim = (a = 0.3) => `<rect width="${W}" height="${H}" fill="#2a3472" opacity="${a}" style="mix-blend-mode:multiply"/>`;
const lerp2 = (a, b, u) => a + (b - a) * u;

// ---------------------------------------------------------------- shared people on the stage
function seppFig(t, o = {}) {
  const r = P.sepp({ x: o.x ?? 925, y: o.y ?? 1215, k: K6, pose: o.pose ?? "stiff", light: "moon", key: 1, ...o.st }, t);
  const cx = o.x ?? 925, sk = o.skew ?? -10;
  const body = r.pillow + r.svg + o.quilt?.(r) + r.over;
  return { r, svg: `<g transform="translate(${cx},1053) skewX(${sk}) translate(${-cx},-1053)">${body}</g>` };
}
const seppQuilt = (r) => quilt(r, [OB.sepp, OB.seppC], 1500, { k: K6 });
// shot 17 only (FIX 10): the two hand groups of r.over, the braid left out (when her head rises it would lie across her mouth)
const handsNoBraid = (r) => { const hs = r.over.match(/<g transform="translate\([-\d.]+,[-\d.]+\) rotate\(180\) scale\([^)]*\)">.*?<\/g>/g) || []; return r.over.slice(0, r.over.indexOf(">") + 1) + hs.join("") + "</g>"; };
function leniFig(t, o = {}) {   // o.sleeves: shot 17's two-sleeve band
  const r = P.leni({ x: o.x ?? 200, y: o.y ?? 1850, k: KL, pose: o.pose ?? "eyes-to-sepp", light: "moon", view: o.view ?? "side", ...o.st }, t);
  // FIX 13: the rig clips her face at the quilt edge and the stand-in quilt sits 26 px lower (to keep her hair clear), which left a strip of wall across the lower face:
  // a complete lower face (jaw/chin ellipse in her skin colour) goes under the rig, then the quilt band and the braid/hands are drawn IN FRONT of it
  const hx = r.anchors.head[0], ey = Math.max(...r.quiltEdge.filter((p) => Math.abs(p[0] - hx) < 30).map((p) => p[1]));
  const chin = `<ellipse cx="${f1(hx + 12)}" cy="${f1(ey - 12)}" rx="50" ry="58" fill="#cdbfe0"/>`;
  return { r, svg: r.pillow + chin + r.svg + `<g transform="translate(0,26)">${quilt(r, [OB.leni, OB.leniC], 2200, { k: KL, maxX: 340, sleeves: o.sleeves })}</g>` + (o.noBraid ? handsNoBraid(r) : handsOnly(r)) };
}


// ---------------------------------------------------------------- the stage with the three actors, parametrised per shot
// perchta: PH.perchta st (stage px, floor y 1500, k 6.3); sepp: { cover: belly-cover edge y | null }
function scene(t, c = {}) {
  QID = 0;
  let s = wallBack(t) + floorStage() + seppBack() + moonPatch();
  // Sepp (quilt-back pose = bare belly dome); a pulled quilt lies over him from edge y `cover` down
  const sr = P.sepp({ x: 925, y: 1215, k: K6, pose: c.seppPose ?? "stiff", light: "moon", key: 1, ...(c.seppSt || {}) }, t);
  let body = sr.pillow + sr.svg + (c.cover == null ? seppQuilt(sr) : seppQuilt(sr) + coverQuilt(c.cover)) + sr.over;
  s += `<g transform="translate(925,1053) skewX(-10) translate(-925,-1053)">${body}</g>`;
  s += seppFront();
  if (c.perchta) {
    const k = c.pk ?? K6, pst = { ...c.perchta }; let px = c.px ?? 314, py = c.py ?? 1500;
    const sg = (pst.yaw ?? 90) < 0 ? -1 : 1;
    if (c.hood) { const m = PH.measure({ x: 0, y: 0, k, ...pst }, t); px = c.hood[0] - m.head.x * k; py = c.hood[1] - m.head.y * k; }
    const hp = (a) => ({ lat: 8, f: sg * (a[0] - px) / k, h: (py - a[1]) / k });
    if (c.handLabs) pst.handL = hp(c.handLabs);
    if (c.handRabs) pst.handR = { ...hp(c.handRabs), lat: -26 };
    const pe = PH.perchta({ x: px, y: py, k, ...pst }, t);
    s += `<clipPath id="pcl"><rect x="-300" y="-300" width="2000" height="${py + 294}"/></clipPath><g clip-path="url(#pcl)">${pe.svg}</g>` + (c.foot ? FOOT(470, 1500, 5.1) : "");
  }
  if (c.leni !== false) { const le = leniFig(t, { pose: c.leniPose ?? "eyes-to-sepp", st: c.leniSt, noBraid: c.noBraid, sleeves: c.sleeves }); s += le.svg; }
  return s;
}
const coverQuilt = (ey) => { const id = `cq${QID++}`, kk = 9 * K6; return `<pattern id="${id}" width="${kk * 2}" height="${kk * 2}" patternUnits="userSpaceOnUse"><rect width="${kk * 2}" height="${kk * 2}" fill="${OB.seppC}"/><rect width="${kk}" height="${kk}" fill="${OB.sepp}"/><rect x="${kk}" y="${kk}" width="${kk}" height="${kk}" fill="${OB.sepp}"/></pattern><path d="M770,${ey} Q925,${ey - 22} 1085,${ey} L1090,1500 L765,1500 Z" fill="url(#${id})" ${ink(3.4)}/><path d="M770,${ey} Q925,${ey - 22} 1085,${ey}" fill="none" stroke="${OB.seppC}" stroke-width="22" stroke-linecap="round" opacity="0.6"/>`; };
const HOLD = { pose: "the-hold", view: "side", bend: 1, crouch: 0.78, headNod: 18, knife: "low", chainOut: 0, handL: { lat: 8, f: 63, h: 52 }, handPoseL: "H6", handR: { lat: -17, f: 14, h: 50 }, handPoseR: "H2", hoodShade: 0.3 };
const dark = (svg) => fin(svg + dim());

// 12: the wide (sets lib), she walks lateral at depth 20-45 cm (no depth drift beyond 1.4 cm per plant), contacts step 45.5 / slap 46.3 / step 47.1
export function shot12(x) {
  const t = x.t, z0 = 0.95, z = z0 * (1 + 0.04 * clamp(x.u / x.dur)), cx = 650, cy = 1090;
  const r = S.bedroom({ x: cx, y: cy, z: z }, t, { door: seg(t, 43.3, 44.9), light: "moonBed", hall: 1 });
  const fr = (p) => ({ x: 540 + (p.x - cx) * z, y: 960 + (p.y - cy) * z });
  let s = r.svg;
  // SOL R2 NEW 2: the walk ends at the slap (46.3, both feet planted, g held 0.8); then 46.45-47.15 she turns on the spot to face Leni's bed (yaw 72 -> -45, head follows) with hands down,
  // her body origin shifted so her weight (the goose) foot stays on its floor point; no reach toward Sepp
  const tw = Math.min(t, 46.3), g = clamp((tw - 45.02) / 1.6, 0, 1.5), A = 60, b = lerp(20, 45, clamp((tw - 45.02) / 2.2));
  const turn = E(seg(t, 46.45, 47.15)), sc = 715 / (715 - b), yawW = 72, yawD = lerp(72, -45, turn), kk = 3.6 * sc * z, bx = 580 + (( -72 + 3.6 * 181) - 580) * sc;
  const sn = (a) => Math.sin(a * Math.PI / 180);
  const adv = A * g * sn(yawW) * 3.6 * sc - 115 + (sn(yawW) - sn(yawD)) * 17.5 * 3.6 * sc;   // set px (FIX 5: her start is 115 px left of the old one, so hood and fist are inside the doorway behind the slab)
  const p = fr({ x: bx + adv, y: 1068 + (1500 - 1068) * sc });
  // FIX 5: she is already standing in the doorway BEHIND the door slab from the first frame; the swinging slab (free edge x2 = hinge + 295 cos a, the door lib's own maths) is what hides her,
  // so the open door reveals her from the right edge leftward; then the shoe steps over the threshold (45.02-45.5) and the goose foot plants (46.3) and the body only moves with the gait
  const dA = seg(t, 43.3, 44.9) * 1.15, x2f = 540 + (432 + 295 * Math.cos(dA) - cx) * z, clipX = lerp(x2f, -400, seg(t, 45.5, 46.3));
  const wgt = t < 45.02 ? 0 : t < 46.0 ? lerp(0, 1.5, seg(t, 45.02, 45.5)) : lerp(1.5, -1.5, seg(t, 46.0, 46.5));   // weight on the shoe as it plants, rolling onto the goose foot as it slaps (46.3)
  const pe = PH.perchta({ x: p.x, y: p.y, k: kk, pose: "comes-in", yaw: yawD, gait: t < 45.02 ? 0 : g, stride: A, bend: 0.45, knife: "low", headTurn: lerp(18, -12, turn), handL: { lat: 17, f: 4 + 6 * turn, h: 70 }, handPoseL: "H1", light: t < 45.2 ? "door" : "moon", hoodShade: 0.6, weight: wgt }, t);
  s += `<clipPath id="pe12c"><rect x="${f1(clipX)}" y="0" width="${W + 800}" height="${H}"/></clipPath><g clip-path="url(#pe12c)">${pe.svg}</g>`;
  // Leni and Sepp on their beds (set slots)
  const ls = r.screen.leniPillow, ss = r.screen.seppPillow;
  const hold = t > 45.5 && t < 47.3;
  const le = P.leni({ x: ls.x + 20, y: ls.y, k: ls.k * 0.95, pose: hold ? "hold-breath" : "bed-pretend", light: "moon", view: "side", breatheT: 1.4 }, t);
  s += le.pillow + le.svg + quilt(le, [OB.leni, OB.leniC], 2000, { k: ls.k * 0.95, maxX: ls.x + 260 }) + handsOnly(le);
  const se = P.sepp({ x: ss.x, y: ss.y + 70, k: ss.k, pose: "asleep", light: "moon" }, t);
  s += se.pillow + se.svg + seppQuilt({ ...se, k: ss.k }) + se.over;
  return out(dark(s), [{ x: p.x, y: p.y - 3 * kk * 40, r: 70 }]);
}
// 13: x2 on Leni: only hood, face and bent shoulders come in; arms hang out of frame. Three sniffs, straightens, turns away to screen-right
export function shot13(x) {
  const t = x.t, u = t - 47.26, z = 2 + 0.1 * (u / 4.2), turn = ramp(t, 50.0, 51.0), up = ramp(t, 49.6, 50.0), mv = seg(t, 50.0, 51.4);
  // FIX 22: two sniffs of 0.5 s (47.70-48.20, 48.50-49.00), each an eased forward dip of head and shoulders (bend, crouch, head bow: the feet stay put) and a recoil
  const sn = [47.7, 48.5].map((a) => E(pulse(t, a, a + 0.5))).reduce((m, v) => Math.max(m, v), 0);
  const yaw = lerp(-90, 90, E(turn));
  const hood = [lerp(335, 760, mv), lerp(1210, 960, up)];
  const pst = { ...HOLD, yaw, view: undefined, bend: lerp(0.9, 0.5, up) + (t < 49.6 ? 0.05 * sn : 0), crouch: lerp(0.7, 0.2, up) + (t < 49.6 ? 0.07 * sn : 0), headNod: lerp(22, 5, up) + (t < 49.6 ? 7 * sn : 0), face: "P-sniff", eyesShut: t < 49.6 ? "crescent" : null, sniff: sn, nostril: sn, knife: "behind", hoodShade: 0.5, gait: t > 50.0 ? ((t - 50) / 1.6) : null, stride: 50 };
  // her feet stay where the 47.26 pose puts them until she straightens (the hood is pinned only after 49.0, eased in), so the dips move head and shoulders, never the floor point
  const base = { ...pst, bend: 0.9, crouch: 0.7, headNod: 22, yaw: -90, gait: null }, m0 = PH.measure({ x: 0, y: 0, k: K6, ...base }, 47.26), m1 = PH.measure({ x: 0, y: 0, k: K6, ...pst }, t);
  const fx = 335 - m0.head.x * K6, fy = 1210 - m0.head.y * K6, hx = hood[0] - m1.head.x * K6, hy = hood[1] - m1.head.y * K6, pin = seg(t, 49.0, 49.6);
  const px = lerp(fx, hx, pin), py = lerp(fy, hy, pin), hd = [px + m1.head.x * K6, py + m1.head.y * K6];
  const c = { px, py, perchta: pst, handLabs: [hd[0] + 40, 2100], handRabs: [hd[0] - 40, 2100], foot: false, leniPose: "eyes-to-sepp", leniSt: { tremble: t > 47.8 && t < 49.8 ? 0.4 : 0, eyeOpen: t > 47.8 && t < 49.8 ? 0.0 : 0.25 } };
  const sc = scene(t, c);
  return out(dark(view(sc, z, 190, 1410, 300, 1250)), [{ x: 300, y: 1250, r: 250 }, { x: 690, y: 800, r: 200 }]);
}
// 14: Sepp's head 220 at (900,820), Perchta hood 300 at (330,650); her left hand H6 pulls the quilt down 52.2-53.4
export function shot14(x) {
  const t = x.t, z = lerp(1.5, 1.58, ramp(t, 51.46, 54.56)), pull = seg(t, 52.2, 53.4), ey = lerp(985, 1255, pull);
  // SOL R2 R1-14: the elbow stays bent (84-98 deg, two fixed segments 35 + 34 cm) in every frame: as the hand travels down the bed her shoulder and body travel with it. She leans in (bend 0.85 -> 1.05,
  // crouch 0.55 -> 0.9) and her weight rolls forward over planted feet (gait 0.3 -> 0.5 = both feet planted, the body moves 10 cm, the feet slide back relative to her at the floor's speed, so nothing slides on the floor)
  const A = 50, g = 0.3 + 0.2 * pull, px = 134 + A * (g - 0.3) * K6, py = 1536.2, pst = { ...HOLD, bend: lerp(0.85, 1.05, pull), crouch: lerp(0.55, 0.9, pull), knife: "behind", face: "P-search", eyeOpen: 0.65, gait: g, stride: A };
  const c = { px, py, perchta: pst, handLabs: [800, ey - 6], cover: ey, seppPose: "stiff", leni: false };
  const sc = scene(t, c), hd = PH.measure({ x: 0, y: 0, k: K6, ...pst }, t).head, hx = px + hd.x * K6, hy = py + hd.y * K6;
  return out(dark(view(sc, z, 955, 850, 900, 820)), [{ x: 900, y: 820, r: 120 }, { x: 900 + (hx - 955) * z, y: 820 + (hy - 850) * z, r: 150 }]);
}
// 15: x2.6 close: whole hood and face left, belly dome bottom-right, head top-right
export function shot15(x) {
  // FIX 21: 54.56-54.96 her head dips from Sepp's cheek to a hand above his belly (hips lower, head bows; feet stay), 54.96-55.32 two small sniff pulses, eyes lift on "Sausage." (L13 word time 54.76)
  const t = x.t, z = lerp(2.6, 2.68, ramp(t, 54.56, 56.26)), dip = seg(t, 54.56, 54.96), sn = Math.max(pulse(t, 54.96, 55.14), pulse(t, 55.14, 55.32)), grin = seg(t, 55.3, 55.7);
  const lift = seg(t, x.WD("L13", "sausage"), x.WD("L13", "sausage") + 0.3), sniff = dip > 0 && t < 55.34 ? Math.max(sn, 0.5 * pulse(t, 54.56, 54.96)) : 0;
  const c = { perchta: { ...HOLD, bend: 1, crouch: lerp(0.78, 1, dip) - 0.03 * E(sn), headNod: lerp(18, 30, dip) + 2 * E(sn), face: "P-sniff", sniff, nostril: sniff, eyeOpen: lerp(0.12, 0.6, lift) + 0.4 * grin, lookY: -0.5 * lift, smile: grin, mouth: grin > 0.3 ? "smile" : "o", knife: "low" }, leni: false, seppSt: { expr: "S-asleep" } };   // FIX 7: Sepp asleep, eyes shut (the shot-6 closed-eye curve)
  const sc = scene(t, c);
  const straw = t > 55.6 ? `<g transform="translate(${lerp(700, 680, ramp(t, 55.6, 56.2))},${lerp(600, 1100, seg(t, 55.6, 56.2))}) rotate(${lerp(-20, 30, ramp(t, 55.6, 56.2))})"><path d="M0,0 L90,8 M6,6 L86,-6" stroke="#f4d35e" stroke-width="7" stroke-linecap="round"/></g>` : "";
  return out(dark(view(sc, z, 842, 992, 480, 1080) + straw), [{ x: 480, y: 800, r: 330 }, { x: 790, y: 700, r: 200 }]);
}
// 16a knife (x1.6 hip up), 16b straw (x1.5, tilt down 60 px), 16c the held moment (item 17, hood centred (745,885))
export function shot16(x) {
  const t = x.t;
  if (t < 58.16) {
    const z = lerp(1.6, 1.66, ramp(t, 56.26, 58.16)), rise = seg(t, 56.4, 57.2);
    const c = { perchta: { ...HOLD, face: "P-verdict", knife: "up", knifeRaise: rise, glint: t > 57.6 ? 0.9 : 0.4, sparkle: pulse(t, 57.5, 57.9) }, handRabs: [600, lerp(1130, 885, rise)] };
    return out(dark(view(scene(t, c), z, 560, 1060, 420, 880)), [{ x: 420 + 185 * z * 0.9, y: 880 - 150, r: 150 }, { x: 1004, y: 1000, r: 110 }]);
  }
  if (t < 59.96) {
    // SOL R2 NEW 7 ("She fills you up with straw"): no falling straw; a clear bunch of straw in her free (left) hand, the fist closed round its middle, stalks out of both ends, held out toward Sepp
    const z = 1.5, ty = 60 * ramp(t, 58.16, 59.96), out1 = E(seg(t, 58.2, 58.7)), bob = 1.2 * Math.sin((t - 58.7) * 2 * Math.PI * 0.8) * out1;
    const hl = { lat: 8, f: lerp(40, 66, out1), h: lerp(66, 82, out1) + bob }, pst = { ...HOLD, bend: 0.6, crouch: 0.3, headNod: 5, face: "P-verdict", knife: "up", knifeRaise: 1, sackTip: 0, spill: 0, strawRate: 0, handL: hl, handPoseL: "H2", handR: { lat: -20, f: 25, h: 120 } };
    // where her closed fist really is: the rig's 2-bone arm (35 + 34 cm, same pole) re-solved here; the fist sits ~4.5 cm past the wrist along the forearm
    const shL = PH.perchta({ x: 314, y: 1500, k: K6, ...pst }, t).K.sh.l, sub = (a, b) => a.map((v, q) => v - b[q]), nrm = (a) => Math.hypot(...a), uv = (a) => a.map((v) => v / nrm(a));
    const T = [hl.lat, hl.f, hl.h], d0 = sub(T, shL), dir0 = uv(d0), Wr = sub(T, dir0.map((v) => v * 7.5)), dW = sub(Wr, shL), dd = Math.min(nrm(dW), 68.95), uu = uv(dW), aa = (35 * 35 - 34 * 34 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, 35 * 35 - aa * aa));
    const pole = [0.55, -0.35, -0.75], pd = pole[0] * uu[0] + pole[1] * uu[1] + pole[2] * uu[2], pp = uv(pole.map((v, q) => v - uu[q] * pd)), El = shL.map((v, q) => v + uu[q] * aa + pp[q] * hh), fa = uv(sub(Wr, El));
    const hx = 314 + (Wr[1] + fa[1] * 4.5) * K6, hy = 1500 - (Wr[2] + fa[2] * 4.5) * K6, ang = -14 + 4 * out1;   // stage px of the fist; the bunch points toward Sepp (screen right), a little up
    const stalks = (() => { let q = [], n = 26, Lh = 17 * K6; for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, v = u * 5.6 * K6, l0 = Lh * (0.84 + 0.16 * hash(i + 11)), l1 = Lh * (0.84 + 0.16 * hash(i + 21)), sp = 0.16 + 0.12 * hash(i + 7), p0 = [-l0, v * (1 + sp * 1.6) + (hash(i + 3) - 0.5) * 5], p1 = [l1, v * (1 + sp * 1.2) + (hash(i + 4) - 0.5) * 5], d = `M${f1(p0[0])},${f1(p0[1])} Q0,${f1(v * 0.8)} ${f1(p1[0])},${f1(p1[1])}`; q.push([d, i]); }
      return q.map(([d]) => `<path d="${d}" stroke="${INK}" stroke-width="5.2" fill="none" stroke-linecap="round"/>`).join("") + q.map(([d, i]) => `<path d="${d}" stroke="${i % 3 === 0 ? "#c9983a" : "#f4d35e"}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join(""); })();
    const bunch = `<g transform="translate(${f1(hx)},${f1(hy)}) rotate(${ang})">${stalks}</g>`;
    const pe = PH.perchta({ x: 314, y: 1500, k: K6, ...pst }, t), cid = "hnd16";
    const hand = `<clipPath id="${cid}"><circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(5.6 * K6)}"/></clipPath><g clip-path="url(#${cid})">${pe.svg}</g>`;
    return out(dark(view(scene(t, { perchta: pst, leni: false }) + bunch + hand, z, 500, 1000, 540, 860 - ty)), [{ x: 700, y: 700, r: 140 }]);
  }
  const u = t - 59.96, links = ramp(t, 60.2, 61.8), z = lerp(1, 1.03, ramp(u, 0, 2.1));
  const c = { hood: [745, 885], foot: true, perchta: { ...HOLD, knife: "up", knifeRaise: 1, chainOut: 0.03 + 0.15 * links, chainSwing: 3, glint: 0.7, face: "P-verdict" }, handLabs: [700, 1175], handRabs: [600, 885] };
  const sc = scene(t, c);
  return out(dark(view(sc, z, 540, 960)), [{ x: 745, y: 885, r: 130 }, { x: 955, y: 850, r: 90 }, { x: 150, y: 1411, r: 140 }]);
}
// 17: Leni close (62.06-63.16), then the window and the full bowl (x2.14 -> 2.3)
export function shot17(x) {
  const t = x.t;
  if (t < 63.16) {
    // FIX 10: 62.1-62.6 her eyes travel to the window (head still); 62.6-63.16 (the cut) her head rises from behind the quilt (the rig's quilt-up value 1 -> 0 lowers the band and
    // the two hands ride it down) and turns into the side profile: one continuous pose, no switch to the-idea
    const z = 2.15, look = lerp(0.4, 1, seg(t, 62.1, 62.6)), rise = seg(t, 62.6, 63.16);
    const sc = scene(t, { leniPose: "eyes-to-sepp", leniSt: { look, lookY: 0.1 * rise, quiltUp: 1 - rise, headTurn: 15 * rise }, perchta: { ...HOLD, bend: 1 }, noBraid: true, sleeves: true });
    return out(dark(view(sc, z, 190, 1410, 540, 1000)), [{ x: 540, y: 1000, r: 280 }]);
  }
  const z = lerp(2.14, 2.3, ramp(t, 63.16, 64.46)), g = pulse(t, 63.9, 64.2);
  const sc = wallBack(t) + `<g transform="translate(560,556) scale(${0.6 + g})" opacity="${g}"><path d="M-8,0 H8 M0,-8 V8 M-5,-5 L5,5 M-5,5 L5,-5" stroke="#fff" stroke-width="2.4"/></g>`;
  return out(dark(view(sc, z, 545, 586, 540, 1150)), []);
}

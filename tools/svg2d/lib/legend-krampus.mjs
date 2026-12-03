// Krampus legend: the PEOPLE as a code-drawn SVG library, prefix KP (Sonnet 5.5 build of Fable's spec, 3 Dec 2026).
// Spec: storyboards/series/legend/krampus/DESIGN-PEOPLE.md sections 0-5 (section 6, the real Krampus, is NOT in this file). Rig units cm, feet at 0, up = -y.
// Shared rules: perchta/DESIGN-PEOPLE.md section 0 (INK outline 1.2, one shade shape, almond eyes, attachedNeck for every neck, hands = attachedArm look "simple").
//
// USAGE   const r = KP.resi({ x, y, k, pose, light, ... }, t);   r.svg is a <g> already placed; r.anchors = px points (see below).
//   KP.resetIds() once per page/frame.  Characters: resi, fini, papa, mama, nikolaus, costumeA, costumeB.  chainBetween(ax,ay,bx,by,k,opts) = the bright steel chain.
//   x, y     px of the floor under the feet (bed poses: the pillow point under the head)      k   px per cm (default 8)      flip  1 | -1
//   light    "warm" | "night" | "hall" (night + amber rim #ffb347 1.5) | "snow" (night + moon rim #bfe0ff 1.3, amber on the house side) | "dawn" (warm, shades 25 % toward #e85d9a)
//   rimSide  -1 | 1 screen side of the amber rim in hall / snow (default 1; moon rim on the other side)      key  -1 | 1 screen side of the key light (shade on the other side, default -1)
//   view     "front" 0 | "3q" 40 | "side" 90 | "back" 180 | degrees (-180..180, + = turns to screen-right). Default: the pose's own.
//   pose     preset (below), default "stand".  Any param below overrides the pose.   hands "mitten" is not used: all hands are the simple look.
// COMMON PARAMS (default): breathe 0..1 (1), hold 0..1 (0, breath held), blink 0..1 (0; 1 = shut), eyeOpen 0..1.45 (1), look -1..1 (0), lookY -1..1 (0),
//   headTurn -60..60 deg (0), headTilt deg (0), headNod deg (0), brow -1..1 (0, + = inner brows up), browY -1..1 (0, + = both raised), talk 0..1 (0), mouth "rest"|"o"|"wide"|"press"|"smile"|"tremble"|{w,h}
//   (rest), blush 0..1 (0), tremble 0..1 (0, 3 Hz 0.5 cm), lean deg (0 in front view; in-plane tilt of the upper body about the hips, + = toward the facing side), light, tear.
// RESI  grip 0..1, wrap 0..2 (wrapped fist: 1 strip, 2 chain turns), plasterShow 0..1 (1), plaitBlow 0..1 (0, plaits blown back 25 deg), capeSway 0..1, cape 0|1, lipBite 0..1, stage ("bed" poses).
//   POSES: stand, bed (shots 1, 2, 5), bed2 (hands H3 on the band), step (6), shy (12), bench (13, 17, 19), door (20, 25), oath (26), oathSink (27), kneelRing (29), yank (30, 31),
//   stairs (32), seat (33-36), seatLook (34), asleepStep (37), asleepSide (38).  Hands: H1 open/rest, H2 grip, H3 grip over an edge, H4 palm, H6 pinch, H7 point, Hc (two fists stacked), Hw (wrap).
// FINI   hide 0..1 (0, one eye + fringe round a hip), lipTremble 0..1.  POSES: stand, hide (6), rigid (8), alone (11), bed (24).
// PAPA   sleeveTug 0..1 (stretches the right sleeve 4, stays 3).  POSES: stand, tugged (17), window (18), kneel (38).
// MAMA   POSES: stand, bed (35; mouth SHUT 3.0 wide, never moves).
// NIKOLAUS  wink 0..1, tug 0..1 (fist snaps back 25), bookOpen 0..1, point 0..1, staff 0|1, book 0|1, chains 0|1.  POSES: stand, door (6), fist (7), wink (8), book (10), final (13, 41).
//   anchors: fist (the left fist, px), ringA, ringB (the two ring ends hanging from the fist), staffTop, bookCentre.  st.chainTo = [{x,y},{x,y}] px targets: the chains go to those points instead of hanging.
// COSTUME A / B  eyesIn -1..1 (eye-hole look), lunge 0..1, freeze 0..1, collarRide cm (0), bellSwing 0..1, tongueFlap 0..1, maskUp 0..1, shake 0..1, bend deg (waist bend, B 40), tool 0|1 (rod for A, basket for B).
//   POSES: stand, lunge (6), tug (8), shake (11 B), maskUp (13 A).   anchors: collar (the chain end), maskCentre, eyeL, eyeR, fist.
// Sizes follow the spec table to the cm (height = skull top; mask costume: mask 34 x 27, standing 3 off the face). Colours: spec tables; NIGHT costume = 35 % toward #3a2466.
// A hand holding a prop: the prop is drawn BEFORE the arm, the arm's hand is attachedArm (look "simple") clipped at the wrist so a cm-sized tube arm joins it. logArm / logHead are called for every arm / head.
import * as L from "./legend.mjs";
import { attachedArm, logArm, logHead, attachedNeck } from "./limbs.mjs";

const INK = L.INK, D = Math.PI / 180, mix = L.mix, hash = L.hash;
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const n = (v) => +(+v).toFixed(2);
const OW = 1.2, IW = 0.7;
let UID = 0;
export function resetIds() { UID = 0; }
const uid = (p) => `kp${p}${UID++}`;

// ---------------------------------------------------------------- colours: [warm fill, warm shade, night fill, night shade]
const T = {
  skin: ["#f3cdb0", "#dba585", "#cdbfe0", "#a394c8"], hairR: ["#a8452a", "#7a2e1e", "#7a3a6e", "#552a5c"], hairP: ["#4a2c22", "#2e1a16", "#3d2a55", "#281b3d"],
  pjR: ["#1fb5a8", "#12867f", "#2aa3b8", "#1b6f92"], pipe: ["#fff0d2", "#e6d2a6", "#cdd9f7", "#a9b6dc"],
  blanket: ["#ffb347", "#d9822b", "#d9865a", "#9c5560"], stripe: ["#d6337a", "#a02260", "#b02f86", "#7a2a70"],
  plaster: ["#3f4fd8", "#2a35a0", "#3f4fd8", "#2a35a0"], pad: ["#fff8ea", "#fff8ea", "#fff8ea", "#fff8ea"],
  finiPj: ["#ffd23f", "#e0a12a", "#e6c86a", "#b3906c"], red: ["#e2453c", "#b8302a", "#b6417c", "#8a2a5c"],
  cardi: ["#1c8a5a", "#136a45", "#1f6f86", "#154f6a"], gown: ["#d6337a", "#a02260", "#a83a8c", "#7a2a70"],
  white: ["#fff8ea", "#e3d2c0", "#dfe6fa", "#aab4e4"], nred: ["#d6242e", "#9c1a2c", "#b02a6a", "#7c1f58"], gold: ["#f2b632", "#c98a1e", "#e0b25a", "#a87a4a"],
  steel: ["#cfd6e4", "#8f9bb4", "#cfd6e4", "#8f9bb4"],
  // not in the spec (picked, listed in the report): trousers, shoes, lips, leather ...
  trouP: ["#7a4aa8", "#563580", "#5a3f8a", "#40306a"], felt: ["#8a6a58", "#664c3e", "#6a5470", "#4c3c58"], cord: ["#7a5236", "#553622", "#5e4458", "#443242"],
  boot: ["#4a3a36", "#322624", "#3a3048", "#2a2238"], jeans: ["#3d5a8c", "#2a4068", "#3d4a86", "#2c3868"], lips: ["#8a4a44", "#8a4a44", "#7a4a6e", "#7a4a6e"],
  suitA: ["#6b3f26", "#472818", null], suitB: ["#cbb48e", "#9c8462", null], maskA: ["#d6342e", "#9c1f2a", null], maskB: ["#8a5230", "#5e3420", null],
  horn: ["#e8d9b8", "#bfae88", null], leather: ["#8a5a34", "#5e3c20", null], brass: ["#f2b632", "#b8841c", null], sneak: ["#f4f1ea", "#cfc8d8", null], tongue: ["#e2453c", "#b8302a", null],
  wicker: ["#e0a24a", "#b87a2a", null], birch: ["#e8e0d0", "#b0a690", null], black: ["#2a2030", "#1a1328", null],
};
let LC = { nm: "warm", dawn: false, rim: [] };   // light context of the figure being drawn
const CST = "#3a2466";
function col(role) {
  const r = T[role]; let f, s;
  if (r[2] == null) { f = LC.nm === "night" ? mix(r[0], CST, 0.35) : r[0]; s = LC.nm === "night" ? mix(r[1], CST, 0.35) : r[1]; }
  else if (LC.nm === "night") { f = r[2]; s = r[3]; } else { f = r[0]; s = r[1]; }
  if (LC.dawn) s = mix(s, "#e85d9a", 0.25);
  return [f, s];
}
function lightCtx(light, rimSide = 1) {
  const nm = light === "warm" || light === "dawn" ? "warm" : "night", rim = [];
  if (light === "hall") rim.push({ col: "#ffb347", w: 1.5, side: rimSide });
  if (light === "snow") { rim.push({ col: "#bfe0ff", w: 1.3, side: -rimSide }); rim.push({ col: "#ffb347", w: 1.0, side: rimSide }); }
  return { nm, dawn: light === "dawn", rim };
}

// ---------------------------------------------------------------- geometry helpers (rig cm, y down on screen)
const cr = (p, i) => p[clamp(i, 0, p.length - 1)];
function sample(pts, m = 8) {   // Catmull-Rom through pts, m samples per segment
  if (pts.length < 3) { const o = []; for (let i = 0; i <= m; i++) o.push([lerp(pts[0][0], pts[1][0], i / m), lerp(pts[0][1], pts[1][1], i / m)]); return o; }
  const o = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < m; j++) {
    const t = j / m, p0 = cr(pts, i - 1), p1 = pts[i], p2 = pts[i + 1], p3 = cr(pts, i + 2), t2 = t * t, t3 = t2 * t;
    o.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
  }
  o.push(pts[pts.length - 1]); return o;
}
const ptsD = (p, close) => "M" + p.map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + (close ? " Z" : "");
const sp = (pts, close) => ptsD(sample(close ? [...pts, pts[0]] : pts, 7), close);
const bbox = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
// a filled, inked shape + optional shade polygon (no outline) + rim of the current light
function shp(d, fill, o = {}) {
  let s = `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${o.w ?? OW}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.shade) s += `<path d="${o.shade}" fill="${o.shadeCol}" stroke="none"/>`;
  if (o.bb && LC.rim.length) for (const r of LC.rim) s += rimOf(d, o.bb, r);
  return s;
}
function rimOf(d, bb, r) {
  const c1 = uid("c"), c2 = uid("h"), side = r.side * (LC.flip ?? 1), [x0, y0, x1, y1] = bb, wd = x1 - x0, cut = side > 0 ? x0 + wd * 0.5 : x0 - 50, cutW = side > 0 ? wd * 0.5 + 50 : wd * 0.5 + 50;
  return `<clipPath id="${c1}"><path d="${d}"/></clipPath><clipPath id="${c2}"><rect x="${n(cut)}" y="${n(y0 - 5)}" width="${n(cutW)}" height="${n(y1 - y0 + 10)}"/></clipPath><g clip-path="url(#${c1})"><g clip-path="url(#${c2})"><path d="${d}" fill="none" stroke="${r.col}" stroke-width="${n(r.w * 2)}" stroke-linejoin="round"/></g></g>`;
}
// a tapered tube along pts with half-widths ws[] (one per control point): returns { d, shade, bb }
function tube(pts, ws, key = -1, caps = [1, 1]) {
  const sm = sample(pts, 8), N = sm.length, cum = [0]; for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
  const kc = pts.map((_, i) => i / (pts.length - 1)), wAt = (u) => { for (let i = 0; i < kc.length - 1; i++) if (u <= kc[i + 1] + 1e-9) return lerp(ws[i], ws[i + 1], (u - kc[i]) / (kc[i + 1] - kc[i])); return ws[ws.length - 1]; };
  const Lp = [], Rp = [], Wd = [];
  for (let i = 0; i < N; i++) {
    const a = sm[Math.max(0, i - 1)], b = sm[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wAt(cum[i] / (cum[N - 1] || 1));
    Lp.push([sm[i][0] + nx * w, sm[i][1] + ny * w]); Rp.push([sm[i][0] - nx * w, sm[i][1] - ny * w]); Wd.push(w);
  }
  const wE = Wd[N - 1], w0 = Wd[0];
  let d = ptsD(Lp) + (caps[1] ? ` A${n(wE)},${n(wE)} 0 0 0 ${n(Rp[N - 1][0])},${n(Rp[N - 1][1])}` : ` L${n(Rp[N - 1][0])},${n(Rp[N - 1][1])}`) + " L" + Rp.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + (caps[0] ? ` A${n(w0)},${n(w0)} 0 0 0 ${n(Lp[0][0])},${n(Lp[0][1])}` : "") + " Z";
  const mL = Lp.reduce((a, p) => a + p[0], 0), mR = Rp.reduce((a, p) => a + p[0], 0), shadeL = key < 0 ? mL > mR : mL < mR, E = shadeL ? Lp : Rp, I = sm.map((p, i) => [lerp(p[0], E[i][0], 0.3), lerp(p[1], E[i][1], 0.3)]);
  const shade = ptsD(E) + " L" + I.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  return { d, shade, bb: bbox([...Lp, ...Rp]), sm };
}
const tubeS = (pts, ws, fill, shadeFill, key, o = {}) => { const t = tube(pts, ws, key, o.caps); return shp(t.d, fill, { shade: t.shade, shadeCol: shadeFill, bb: t.bb, w: o.w }); };
// a torso/garment from a profile [[y, halfWidth, xOff?], ...] top to bottom (rig y), mirrored about the centre line cx; returns {d, shade, bb, L, R}
function body(prof, cx, key = -1, round = 0) {
  const Lp = prof.map(([y, w, o = 0]) => [cx + o - w, y]), Rp = prof.map(([y, w, o = 0]) => [cx + o + w, y]);
  const ls = sample(Lp, 6), rs = sample(Rp, 6), bot = prof[prof.length - 1], sag = round;
  const d = ptsD(ls) + ` Q${n(cx + (bot[2] || 0))},${n(bot[0] + sag)} ${n(rs[rs.length - 1][0])},${n(rs[rs.length - 1][1])} L` + rs.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  const E = key < 0 ? rs : ls, I = E.map(([x, y], i) => [lerp(x, cx, 0.34), y]);
  const shade = ptsD(E) + " L" + I.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  return { d, shade, bb: bbox([...ls, ...rs]), L: ls, R: rs };
}
const bodyS = (prof, cx, fill, shadeFill, key, round, o = {}) => { const b = body(prof, cx, key, round); return shp(b.d, fill, { shade: b.shade, shadeCol: shadeFill, bb: b.bb, w: o.w }); };
const ell = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${o.noInk ? "none" : INK}" stroke-width="${o.w ?? IW}"${o.rot ? ` transform="rotate(${o.rot} ${n(cx)} ${n(cy)})"` : ""}/>`;
const line = (d, col = INK, w = IW, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;

// ---------------------------------------------------------------- faces
// an almond eye (head-local cm): w half-width, h height at open = 1; open 0..1.45 = the lid opening; shut as a line, or as an upward arc (wink)
function eye(x, y, w, h, o = {}) {
  const open = o.open ?? 1, dir = o.dir ?? 1, look = o.look ?? 0, lookY = o.lookY ?? 0, iris = o.iris ?? "#2a1d24", id = uid("e");
  if (open < 0.2) return o.arc
    ? line(`M${n(x - w * dir)},${n(y + 0.3)} Q${n(x)},${n(y - h * 1.5)} ${n(x + w * dir)},${n(y + 0.3)}`, INK, 1.1)
    : line(`M${n(x - w * dir)},${n(y)} Q${n(x)},${n(y + 0.8)} ${n(x + w * dir)},${n(y - 0.3)}`, INK, 1.0);
  const hh = h * Math.min(1.45, Math.max(0.12, open)), top = `M${n(x - w * dir)},${n(y + hh * 0.1)} Q${n(x - w * 0.25 * dir)},${n(y - hh * 1.05)} ${n(x + w * dir)},${n(y - hh * 0.25)}`;
  const shape = `${top} Q${n(x + w * 0.2 * dir)},${n(y + hh * 0.75)} ${n(x - w * dir)},${n(y + hh * 0.1)} Z`, ir = Math.min(w * 0.42, 2.6), ix = x + look * w * 0.42, iy = y - hh * 0.12 + lookY * hh * 0.35;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f3ede6"/><g clip-path="url(#${id})">${dot(ix, iy, ir, iris)}${dot(ix, iy, ir * 0.45, "#0b0710")}${dot(ix + ir * 0.35, iy - ir * 0.35, ir * 0.28, "#fff")}</g>`;
  if (o.hi) s += dot(x + w * 0.55 * dir * -1, y - hh * 0.2, 0.35, "#fff");
  return s + line(`${top} l${n(0.9 * dir)},-0.7`, INK, 1.1);
}
const lipCol = () => col("lips")[0];
function mouthSvg(x, y, hw, S, tm) {
  let m = S.mouth ?? "rest", talk = S.talk ?? 0;
  if (talk > 0.12 && (m === "rest" || m === "smile")) return L.talkMouth(x, y, hw, talk * (0.6 + 0.4 * Math.abs(Math.sin(tm * 11))));
  if (m && typeof m === "object") { const w = m.w / 2, h = m.h; return `<path d="M${n(x - w)},${n(y)} Q${n(x)},${n(y - h * 0.3)} ${n(x + w)},${n(y)} Q${n(x)},${n(y + h * 1.1)} ${n(x - w)},${n(y)} Z" fill="#5a1f30" stroke="${lipCol()}" stroke-width="0.5"/>`; }
  if (m === "o") return `<ellipse cx="${n(x)}" cy="${n(y + 0.8)}" rx="${n(hw * 0.5)}" ry="${n(hw * 0.7)}" fill="#5a1f30" stroke="${lipCol()}" stroke-width="0.5"/>`;
  if (m === "wide") return `<path d="M${n(x - hw)},${n(y)} Q${n(x)},${n(y - 0.6)} ${n(x + hw)},${n(y)} Q${n(x)},${n(y + 4.4)} ${n(x - hw)},${n(y)} Z" fill="#5a1f30"/>`;
  if (m === "press") return line(`M${n(x - hw)},${n(y)} L${n(x + hw)},${n(y)}`, lipCol(), 1.1);
  if (m === "smile") return line(`M${n(x - hw)},${n(y - 0.2)} Q${n(x)},${n(y + 2.2)} ${n(x + hw)},${n(y - 0.2)}`, lipCol(), 0.9);
  if (m === "tremble") { const j = (a) => Math.sin(tm * 18 + a) * 0.35; return line(`M${n(x - hw)},${n(y)} Q${n(x - hw / 2)},${n(y + 0.8 + j(0))} ${n(x)},${n(y)} T${n(x + hw)},${n(y + j(2))}`, lipCol(), 0.9); }
  if (m === "shut") return line(`M${n(x - 1.5)},${n(y)} L${n(x + 1.5)},${n(y)}`, lipCol(), 0.9);
  return line(`M${n(x - hw)},${n(y)} Q${n(x)},${n(y + 0.8)} ${n(x + hw)},${n(y - 0.2 - (S.corner ?? 0))}`, lipCol(), 0.8);
}
// a side-view head path (facing +x, mirror with sg): ry, depth r
function profilePath(rx, ry, sg) {
  const r = rx * 0.94, P = [[-r, -0.1], [-r * 0.92, -0.78], [-r * 0.1, -1.05], [r * 0.78, -0.82], [r * 0.99, -0.3], [r * 1.0, 0.04], [r * 1.26, 0.3], [r * 1.02, 0.42], [r * 0.94, 0.6], [r * 0.82, 0.88], [r * 0.4, 1.0], [-r * 0.34, 0.86], [-r * 0.88, 0.4]].map(([x, y]) => [x * sg, y * ry]);
  return sp(P, true);
}
// the head: origin = the head centre, y down.  C: rx ry chin ew eh eyeCol; hooks C.hairBack / C.hairFront / C.faceExtra ({svg}) ; V = view
function headSvg(C, S, V, tm) {
  const [skF, skS] = col("skin"), { rx, ry } = C, chin = C.chin ?? 1.0, fx = V.fx, sg = V.facing;
  const ctxo = { C, S, V, tm, skF, skS, rx, ry, fx, sg };
  let s = C.hairBack ? C.hairBack(ctxo) : "";
  const front = V.kind === "front" || V.kind === "3q";
  let dPath = V.kind === "side" ? profilePath(rx, ry, sg) : L.headPath(0, 0, rx, ry, V.kind === "back" ? 0 : fx, chin);
  const bb = [-rx * 1.3, -ry * 1.1, rx * 1.3, ry * chin];
  if (front && Math.abs(fx) > 0.25) s += `<path d="M${n(-fx * rx * 0.92)},-2 q${n(-fx * 3.4)},-0.5 ${n(-fx * 3)},4 q${n(fx * 0.3)},2.6 ${n(fx * 3)},2.4 Z" fill="${skF}" stroke="${INK}" stroke-width="${IW}"/>`;
  if (front && Math.abs(fx) <= 0.25 && !C.noEars) s += ell(-rx * 1.0, 1.6, 1.7, 2.6, skF) + ell(rx * 1.0, 1.6, 1.7, 2.6, skF);
  if (V.kind === "side" && !C.noEars) s += ell(-rx * 0.15 * sg, 1.2, 1.6, 2.6, skF);
  s += shp(dPath, skF, { bb, w: OW });
  // shade on the lower side of the face (one shape, no outline): a jaw crescent away from the key light
  const kd = V.key < 0 ? 1 : -1;
  s += `<path d="M${n(kd * rx * 0.5)},${n(-ry * 0.2)} Q${n(kd * rx * 1.06)},${n(ry * 0.4)} ${n(kd * rx * 0.3)},${n(ry * chin * 0.97)} Q${n(kd * rx * 0.84)},${n(ry * 0.5)} ${n(kd * rx * 0.5)},${n(-ry * 0.2)} Z" fill="${skS}" opacity="0.55"/>`;
  if (C.faceBelow) s += C.faceBelow(ctxo);
  if (V.kind === "back") return s + (C.hairFront ? C.hairFront(ctxo) : "");
  const nod = (S.headNod ?? 0) * 0.1, ew = C.ew, eh = C.eh, eyeY = -1.5 + nod, noseY = ry * 0.36 + nod, mY = noseY + (ry * chin - noseY) / 3;
  if (V.kind === "side") {
    const r = rx * 0.94, ex = r * 0.66 * sg, open = S.eyeOpen ?? 1;
    s += eye(ex, eyeY, ew * 0.8, eh, { open: open * (1 - (S.blink ?? 0)), dir: sg, look: (S.look ?? 0) * sg + 0.4, lookY: S.lookY ?? 0, iris: C.iris, arc: S.winkArc }) ;
    s += line(`M${n(ex - 3.4 * sg)},${n(eyeY - eh * 1.2 - 1.2 - (S.browY ?? 0))} L${n(ex + 2 * sg)},${n(eyeY - eh * 1.2 - 1.6 - (S.browY ?? 0) - (S.brow ?? 0) * 0.8)}`, C.browCol ?? col("hairP")[1], 1.1);
    s += mouthSvg(r * 0.78 * sg, mY, rx * 0.15, { ...S, mouth: S.mouth }, tm);
    s += (C.faceExtraSide ? C.faceExtraSide(ctxo) : "") + (C.hairFront ? C.hairFront(ctxo) : "");
    return s;
  }
  const ex = fx * rx * 0.42, open = (S.eyeOpen ?? 1) * (1 - (S.blink ?? 0)), look = (S.look ?? 0) + fx * 0.6, dx = ew * 1.55, brow = S.brow ?? 0, bY = (S.browY ?? 0);
  const farR = fx > 0.3, farL = fx < -0.3, wL = ew * (farL ? 0.82 : 1), wR = ew * (farR ? 0.82 : 1), xL = ex - dx * (farL ? 0.9 : 1) - ew * 0.5, xR = ex + dx * (farR ? 0.9 : 1) + ew * 0.5;
  const cross = S.cross ?? 0, wk = (S.wink ?? 0) > 0.5, ws = S.winkSide ?? C.winkSide ?? 0, eo = { open, look, lookY: S.lookY ?? 0, iris: C.iris, hi: 1 };
  s += `<g class="eyes">${eye(xL, eyeY, wL, eh, { ...eo, look: look + cross, dir: -1, ...(ws < 0 && wk ? { open: 0, arc: 1 } : {}) })}${eye(xR, eyeY, wR, eh, { ...eo, look: look - cross, dir: 1, ...(ws > 0 && wk ? { open: 0, arc: 1 } : {}) })}</g>`;
  const brY = eyeY - eh * 1.15 - 1.5 - bY * 1.2, bc = C.browCol ?? col(C.hairRole ?? "hairP")[1];
  if (!C.noBrows) s += line(`M${n(xL - wL)},${n(brY + brow * 0.2 + 0.4)} L${n(xL + wL * 0.7)},${n(brY - brow * 0.9)}`, bc, 1.1) + line(`M${n(xR - wR * 0.7)},${n(brY - brow * 0.9)} L${n(xR + wR)},${n(brY + brow * 0.2 + 0.4)}`, bc, 1.1);
  s += line(`M${n(ex + fx * 1.5)},${n(eyeY + 3)} q${n(fx * 1.2)},2.2 ${n(-fx * 0.6)},3`, mix(skS, "#8a4a44", 0.4), 0.7);
  if ((S.blush ?? 0) > 0.02) s += `<ellipse cx="${n(ex - 6)}" cy="${n(noseY - 0.5)}" rx="2.2" ry="1.2" fill="#f08a96" opacity="${n(0.5 * S.blush)}"/><ellipse cx="${n(ex + 6)}" cy="${n(noseY - 0.5)}" rx="2.2" ry="1.2" fill="#f08a96" opacity="${n(0.5 * S.blush)}"/>`;
  if (S.tear) s += `<path d="M${n(xL)},${n(eyeY + eh)} q-0.6,2 0,3 q0.6,-1 0,-3 Z" fill="#bfe0ff"/>`;
  const mx = ex + fx * 0.5;
  s += mouthSvg(mx, mY, C.mw ?? rx * 0.2, S, tm);
  if (S.lipBite) s += `<path d="M${n(mx - 1.6)},${n(mY + 0.8)} Q${n(mx)},${n(mY + 2)} ${n(mx + 1.6)},${n(mY + 0.8)}" fill="none" stroke="#f3ede6" stroke-width="0.7"/>`;
  s += (C.faceExtra ? C.faceExtra({ ...ctxo, ex, eyeY, mY, noseY, xL, xR, wL, wR, bY: brY }) : "");
  s += (C.hairFront ? C.hairFront({ ...ctxo, ex, eyeY, brY, mY, noseY, xL, xR, wL, wR }) : "");
  return s;
}

// ---------------------------------------------------------------- arms: cm tube sleeve + cuff + hand (attachedArm look "simple", clipped at the wrist)
const U = 20;   // attachedArm works in units of 1/20 cm so its hand clamp (arm length / 300) never bites
const HPOSE = { rest: "grip", H1: "grip", H2: "grip", H3: "grip", H4: "palm", H6: "pinch", H7: "point", Hc: "grip", Hw: "grip", open: "open", grip: "grip", palm: "palm", point: "point", pinch: "pinch", hold: "hold" };
function ik(Sx, T, a, b, pole) {
  let dx = T[0] - Sx[0], dy = T[1] - Sx[1], d = Math.hypot(dx, dy); const reach = (a + b) * 0.998;
  if (d > reach) { dx *= reach / d; dy *= reach / d; d = reach; }
  d = Math.max(d, Math.abs(a - b) + 0.05);
  const x = (d * d + a * a - b * b) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux, sg = px * pole[0] + py * pole[1] >= 0 ? 1 : -1;
  return { E: [Sx[0] + ux * x + px * h * sg, Sx[1] + uy * x + py * h * sg], W: [Sx[0] + ux * d, Sx[1] + uy * d] };
}
function handSvg(E, W, o) {
  const dx = W[0] - E[0], dy = W[1] - E[1], ang = Math.atan2(dx, -dy) * 180 / Math.PI, pose = HPOSE[o.pose] ?? "grip", sc = o.w * U / 190, cut = 24 * sc;
  const keep = globalThis.__ARMLOG; globalThis.__ARMLOG = null;
  const ar = attachedArm({ root: { x: E[0] * U, y: E[1] * U }, hand: { x: W[0] * U, y: W[1] * U }, scale: sc, sleeve: o.sleeve, skin: o.skin, pose, bar: o.bar ? { d: o.bar.d * U, fill: o.bar.fill } : undefined, look: "simple" });
  globalThis.__ARMLOG = keep;
  const cid = uid("hc");
  return `<g transform="scale(${1 / U})"><clipPath id="${cid}"><rect transform="translate(${n(W[0] * U)},${n(W[1] * U)}) rotate(${n(ang)})" x="-500" y="-800" width="1000" height="${n(800 + cut)}"/></clipPath><g clip-path="url(#${cid})">${ar}</g></g>`;
}
// where a 'hold' fist's bar centre lands: 120 hand units beyond the wrist along the forearm
const holdOff = (w) => 120 * (w * U / 190) / U;
// one whole arm in the upper-body frame.  Returns { svg, E, W, tipPt } ; o: sh (shoulder pt), to (target wrist or grip pt), ua fa, wU wF half-widths, sleeve [f,s], skin [f,s], pose, w (hand width), pole, bar, key, owner, headH headW k midX, cuffCol, holding
function arm(o) {
  let T = o.to, hold = !!(o.pose === "H2" && o.bar) || o.pose === "hold", r;
  if (hold) { r = ik(o.sh, T, o.ua, o.fa, o.pole); for (let i = 0; i < 4; i++) { const dx = r.W[0] - r.E[0], dy = r.W[1] - r.E[1], l = Math.hypot(dx, dy) || 1, off = holdOff(o.w); r = ik(o.sh, [T[0] - dx / l * off, T[1] - dy / l * off], o.ua, o.fa, o.pole); } }
  else r = ik(o.sh, T, o.ua, o.fa, o.pole);
  const { E, W } = r, sl = o.sleeve, sk = o.skin, wu = o.wU, wf = o.wF, wr = o.wW ?? wf * 0.8;
  let s = tubeS([o.sh, E], [wu, (wu + wf) / 2], sl[0], sl[1], o.key, { caps: [1, 0] });
  s += tubeS([E, W], [(wu + wf) / 2, wr], sl[0], sl[1], o.key, { caps: [1, 1] });
  s += ell(E[0], E[1], (wu + wf) / 2 * 0.98, (wu + wf) / 2 * 0.98, sl[0], { noInk: true });
  // cuff band at the wrist
  const dx = W[0] - E[0], dy = W[1] - E[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, cw = wr + 0.5, c0 = [W[0] - ux * 2.6, W[1] - uy * 2.6];
  if (o.cuff !== false) s += `<path d="M${n(c0[0] + nx * cw)},${n(c0[1] + ny * cw)} L${n(W[0] + nx * cw)},${n(W[1] + ny * cw)} L${n(W[0] - nx * cw)},${n(W[1] - ny * cw)} L${n(c0[0] - nx * cw)},${n(c0[1] - ny * cw)} Z" fill="${o.cuffCol ?? mix(sl[0], "#ffffff", 0.18)}" stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round"/>`;
  s += handSvg(E, W, { pose: hold ? "hold" : o.pose, w: o.w, skin: sk[0], sleeve: sl[0], bar: o.bar });
  const u = [ux, uy], tip = [W[0] + ux * o.w * 1.15, W[1] + uy * o.w * 1.15];
  const e = logArm({ owner: o.owner, shoulder: [o.sh[0], o.sh[1]], elbow: [E[0], E[1]], wrist: [W[0], W[1]], k: o.k, headH: o.headH, headW: o.headW, handLen: o.w * 1.4, sleeveW: 2 * wu, cuff: [W[0], W[1]], glove: [W[0], W[1]], midX: o.midX, side: o.side, holding: !!(o.holding || o.bar), fore: 1 });
  if (e && o.under) e.under = true;
  return { svg: s, E, W, tip, u };
}

// ---------------------------------------------------------------- steel chain + ring (links 4 x 2.6, ring 9 across)
const STEEL = ["#cfd6e4", "#8f9bb4"];
function ringSvg(x, y, rot = 0) {
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)})"><circle r="4.5" fill="none" stroke="${INK}" stroke-width="2.4"/><circle r="4.5" fill="none" stroke="${STEEL[0]}" stroke-width="1.4"/><path d="M-3.2,3.2 A4.5,4.5 0 0 0 3.2,3.2" fill="none" stroke="${STEEL[1]}" stroke-width="0.7"/><path d="M-3.4,-2.6 A4.4,4.4 0 0 1 -0.5,-4.4" fill="none" stroke="#fff" stroke-width="0.5" opacity="0.8"/></g>`;
}
function linkSvg(x, y, a, flat) {
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a)})"><rect x="-2" y="${flat ? -1.3 : -0.7}" width="4" height="${flat ? 2.6 : 1.4}" rx="${flat ? 1.3 : 0.7}" fill="${STEEL[0]}" stroke="${INK}" stroke-width="0.6"/>${flat ? `<rect x="-0.9" y="-0.45" width="1.8" height="0.9" rx="0.45" fill="${INK}" opacity="0.6"/>` : `<path d="M-1.4,0 H1.4" stroke="${STEEL[1]}" stroke-width="0.4"/>`}</g>`;
}
// a chain hanging between two points in CM (catenary-ish), ring: 1 = ring at the b end, 2 = ring at the a end, 3 = both, 0 = none
export function chainCm(ax, ay, bx, by, sag = 8, ring = 1) {
  const N = 60, pts = [], c = (u) => 4 * u * (1 - u); for (let i = 0; i <= N; i++) { const u = i / N; pts.push([lerp(ax, bx, u), lerp(ay, by, u) + sag * c(u)]); }
  const cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[N], ringL = ring & 1 ? 4.5 : 0, pitch = 3.2; let s = "", j = 1, i = 0;
  for (let d = ring & 2 ? 4.5 : 0; d <= tot - ringL; d += pitch, i++) { while (j < N && cum[j] < d) j++; const u = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]), x = lerp(pts[j - 1][0], pts[j][0], u), y = lerp(pts[j - 1][1], pts[j][1], u), a = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]) / D; s += linkSvg(x, y, a, i % 2 === 0); }
  const last = pts[N], pre = pts[N - 3], a1 = Math.atan2(last[1] - pre[1], last[0] - pre[0]) / D;
  if (ring & 1) s += ringSvg(last[0] - Math.cos(a1 * D) * 4.5, last[1] - Math.sin(a1 * D) * 4.5);
  if (ring & 2) { const f = pts[0], q = pts[3], a0 = Math.atan2(q[1] - f[1], q[0] - f[0]); s += ringSvg(f[0] + Math.cos(a0) * 4.5, f[1] + Math.sin(a0) * 4.5); }
  return s;
}
// the same in px: chainBetween(ax, ay, bx, by, k, { sag (cm, default 8), ring: 0 | 1 | 2 | 3 })
export function chainBetween(ax, ay, bx, by, k = 8, o = {}) { return `<g transform="scale(${k})">${chainCm(ax / k, ay / k, bx / k, by / k, o.sag ?? 8, o.ring ?? 1)}</g>`; }

// ---------------------------------------------------------------- the generic figure
const VIEWS = { front: 0, "3q": 40, side: 90, back: 180 };
function figure(C, st = {}, t = 0) {
  const pose = st.pose ?? "stand", base = C.poses?.[pose] ? C.poses[pose](st, t, C) : {}, S = { ...C.defaults, ...base, ...st };
  const k = S.k ?? 8, flip = S.flip ?? 1, X0 = S.x ?? 0, Y0 = S.y ?? 0;
  LC = { ...lightCtx(S.light ?? "warm", S.rimSide ?? 1), flip };
  const key = S.key ?? -1, vw = S.view ?? "front", yawDeg = typeof vw === "number" ? vw : VIEWS[vw] ?? 0, yaw = yawDeg * D, cl = Math.cos(yaw), sn = Math.sin(yaw), ay = Math.abs(yawDeg);
  const kind = ay <= 20 ? "front" : ay <= 65 ? "3q" : ay <= 115 ? "side" : "back", facing = yawDeg < 0 ? -1 : 1;
  const ht = S.headTurn ?? 0, fx = kind === "front" || kind === "3q" ? clamp(sn + Math.sin(ht * D) * (kind === "front" ? 1 : 0.8), -1, 1) : 0;
  const V = { kind, fx, facing, key, yaw: yawDeg };
  if (S.bed) return bedFigure(C, S, t, V, k);
  const hip = C.hip, per = S.breathT ?? C.breathT ?? 3.2, br = (S.breathe ?? 1) * (C.breathAmp ?? 0.6) * (S.hold ? 0 : Math.sin(2 * Math.PI * t / per)), wsc = Math.max(0.52, Math.abs(cl));
  const stance = S.stance ?? "stand", ankle = C.ankle ?? 8, hx = C.hipX, ry = C.ry, rx = C.rx;
  let pelvisY = -hip; if (stance === "kneel1") pelvisY = -(hip * 0.5 + 6); else if (stance === "sit") pelvisY = -(hip * 0.5 + hip * 0.12);
  const dy = pelvisY + hip, lean = (S.lean ?? 0) * facing, pivot = [0, -hip];
  const toPx = (p) => { let [x, y] = [p[0], p[1] + dy]; const a = lean * D, dx = x - pivot[0], dyy = y - pivot[1]; x = pivot[0] + dx * Math.cos(a) - dyy * Math.sin(a); y = pivot[1] + dx * Math.sin(a) + dyy * Math.cos(a); return [X0 + flip * k * x, Y0 + k * y]; };
  const [skF, skS] = col("skin"), nearSg = sn === 0 ? 0 : sn > 0 ? -1 : 1;
  const shY = -(C.collar - (C.shDrop ?? 4.5)) - br * 0.3, hy = -(C.h - 1.05 * ry) - br * 0.3 + (S.headNod ?? 0) * 0.08 + (S.headDy ?? 0), hxx = (kind === "front" ? Math.sin(ht * D) * 0.9 : 0) + (S.headDx ?? 0);
  // legs ------------------------------------------------------------------
  const legs = [-1, 1].map((sg) => {
    const near = nearSg === sg, strd = (S.stride ?? 0) * (nearSg ? (near ? 1 : -1) : 0) * facing * Math.abs(sn), lx = sg * hx * cl + strd * 0.0, fwd = (S.kneeFwd ?? C.kneeFwd ?? 0) * facing * Math.abs(sn);
    let hp = [lx, pelvisY], kn, an;
    if (stance === "kneel1" && sg === (S.kneelSide ?? 1)) { kn = [lx, -3]; an = [lx + 0.5, -2.5]; }
    else if (stance === "kneel1") { kn = [lx * 1.1 + fwd, pelvisY + 12]; an = [lx * 1.15, -ankle]; }
    else if (stance === "lunge") { const lead = sg === (S.leadSide ?? -1); kn = [lx * 1.12, -hip * (lead ? 0.44 : 0.5)]; an = [lx * (lead ? 1.2 : 0.9), lead ? -ankle : -ankle - 6]; }
    else if (stance === "sit") { kn = [lx * 1.15 + fwd, -hip * 0.5]; an = [lx * 1.15, -ankle]; }
    else { kn = [lx * 1.02 + fwd + strd * 0.5, -hip * 0.5]; an = [lx + strd, -ankle]; }
    return { sg, hp, kn, an, near, lead: stance === "lunge" && sg === (S.leadSide ?? -1) };
  });
  const px2cm = (q) => [(q[0] - X0) / (flip * k), (q[1] - Y0) / k];
  const ctx = { px2cm, S, t, C, k, key, kind, cl, sn, facing, fx, wsc, br, shY, hip, V, toPx, skF, skS, nearSg, dy, pelvisY, ankle, ry, rx, legs, hc: [hxx, hy] };
  const farFirst = [...legs].sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0));
  let svg = S.shadow === 0 ? "" : `<ellipse cx="0" cy="0.4" rx="${n(C.shW * 0.7 * wsc + 4)}" ry="2" fill="#0a0614" opacity="0.28"/>`;
  svg += C.legsHidden && C.legsHidden(ctx) ? "" : farFirst.map((l) => (C.legSvg ? C.legSvg(ctx, l) : "")).join("");
  // upper body ---------------------------------------------------------------
  const armOf = (sg) => {
    const sp = (sg > 0 ? S.armL : S.armR) ?? {}, shx = sg * cl * (C.shW / 2 - (C.shIn ?? 2.4)) , sh = [shx, shY];
    let to = sp.to ? [sp.to[0] * cl + (sp.to[2] ?? 0) * sn, sp.to[1]] : [sg * (C.shW / 2 + (C.armOut ?? 0.4)) * cl + (sp.dz ?? 0) * sn, shY + (C.ua + C.fa) * 0.97];
    const pole = sp.pole ?? [sg * cl * 0.3 - sn * 0.5, 1], near = nearSg === sg, behind = sp.behind ?? (kind !== "front" && !near);
    const a = arm({ sh, to, ua: C.ua, fa: C.fa, wU: C.armW[0], wF: C.armW[1], wW: C.armW[2], sleeve: C.sleeve(ctx, sg), skin: C.handSkin ? C.handSkin(ctx) : [skF, skS], pose: sp.pose ?? "H1", w: C.hw, pole, bar: sp.bar, key, owner: `${C.id}.${sg > 0 ? "L" : "R"}`, headH: 2.05 * ry, headW: 2 * rx, k, midX: 0, side: kind === "side", holding: sp.holding, under: behind, cuffCol: C.cuffCol?.(ctx), cuff: C.cuff });
    if (C.armOver) a.svg += C.armOver(ctx, sg, a, sp);
    return { ...a, sg, behind, spec: sp };
  };
  const A = { L: armOf(1), R: armOf(-1) }; ctx.A = A;
  const [hxP, hyP] = [hxx, hy], rot = S.headTilt ?? 0, hdr = [A.L, A.R];
  const neck = attachedNeck({ base: { x: S.neckX ?? 0, y: -C.collar - br * 0.3 }, head: { x: hxP, y: hyP }, rot, scale: 1, jaw: ry * (C.chin ?? 1), wTop: C.neckW / 2, wBot: C.neckW / 2 * 1.12, skin: skF, skinS: skS, lw: OW, owner: C.id, headH: 2.05 * ry, headW: 2 * rx, k, view: kind === "side" ? "side" : kind === "back" ? "back" : "front", hidden: !!C.neckHidden });
  const headG = `<g transform="translate(${n(hxP)},${n(hyP)}) rotate(${n(rot)})">${headSvg(C, S, V, t)}</g>`;
  let ub = (C.back ? C.back(ctx) : "") + hdr.filter((a) => a.behind).map((a) => a.svg).join("");
  ub += (C.propsBehind ? C.propsBehind(ctx) : "") + neck + (C.torso ? C.torso(ctx) : "") + (C.mid ? C.mid(ctx) : "") + hdr.filter((a) => !a.behind).map((a) => a.svg).join("") + (C.over ? C.over(ctx) : "") + headG + (C.top ? C.top(ctx) : "");
  svg += `<g transform="translate(0,${n(dy)}) rotate(${n(lean)} 0 ${n(-hip)})">${ub}</g>` + (C.post ? C.post(ctx, toPx) : "");
  const tr = (S.tremble ?? 0) * 0.5 * Math.sin(2 * Math.PI * 3 * t);
  const anchors = { head: toPx([hxx, hy]), mouth: toPx([hxx + (fx * rx * 0.42), hy + ry * 0.58]), eyeL: toPx([hxx - 4.3, hy - 1.5]), eyeR: toPx([hxx + 4.3, hy - 1.5]), collar: toPx([0, -C.collar]), wrL: toPx(A.L.W), wrR: toPx(A.R.W), handL: toPx(A.L.tip), handR: toPx(A.R.tip), elbL: toPx(A.L.E), elbR: toPx(A.R.E), floorY: Y0, ...(C.anchors ? C.anchors(ctx, toPx) : {}) };
  return { svg: `<g class="kp-${C.id}" transform="translate(${n(X0 + tr * k * flip)},${n(Y0)}) scale(${n(flip * k)},${n(k)})">${svg}</g>`, anchors, S };
}
export const wrap = figure;

// ---------------------------------------------------------------- bed poses (a figure lying on its side, seen from the front): origin = the point of the pillow under the head
// head sunk 30 %, tilted 20 deg, neck + collar visible; returns the quilt edge so the sets lib's quilt (or the stand-in) can cover the rest. dir +1 = body to the right of the head.
function bedFigure(C, S, t, V, k) {
  const dir = S.bedDir ?? 1, X0 = S.x ?? 0, Y0 = S.y ?? 0, flip = S.flip ?? 1, ry = C.ry, rx = C.rx, [skF, skS] = col("skin"), key = V.key, per = S.breathT ?? C.breathT ?? 3.2, br = (S.breathe ?? 1) * Math.sin(2 * Math.PI * t / per) * 0.5;
  const sunk = 0.3, rot = -dir * (90 - (S.bedTilt ?? 20)), hc = [0, -ry * (1 - sunk) - 2], a = rot * D;
  const up = [Math.sin(a), -Math.cos(a)], chinAt = [hc[0] - up[0] * ry, hc[1] - up[1] * ry];   // up = the head's up axis in rig space; the chin is the far end of it, toward the body
  const nl = C.neckW * 0.9, nb = [chinAt[0] - up[0] * nl, chinAt[1] - up[1] * nl];
  let svg = "";
  const hd = (C.hairBack ? "" : "");
  const sl = C.sleeve({ S }, 1), shc = [nb[0] - up[0] * 7 * 1, nb[1] - up[1] * 7 - 6];
  svg += `<ellipse cx="${n(shc[0])}" cy="${n(shc[1])}" rx="${n(C.shW * 0.3 + br)}" ry="${n(C.shW * 0.36)}" fill="${sl[0]}" stroke="${INK}" stroke-width="${OW}"/>`;
  const neck = attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hc[0], y: hc[1] }, rot, scale: 1, jaw: ry, wTop: C.neckW / 2, wBot: C.neckW / 2 * 1.1, skin: skF, skinS: skS, lw: OW, owner: C.id, headH: 2.05 * ry, headW: 2 * rx, k, view: "side" });
  svg += neck;
  const V2 = { kind: "3q", fx: 0.2 * -dir, facing: -dir, key, yaw: 0 };
  svg += `<g transform="translate(${n(hc[0])},${n(hc[1])}) rotate(${n(rot)})">${headSvg(C, { ...S, headNod: 0, eyeOpen: S.eyeOpen ?? 0, look: S.look ?? 0 }, V2, t)}</g>`;
  const up0 = S.bandUp ?? 0, lift = 7 + br, base = S.quiltBase ?? 10;
  const edge = [[nb[0] - dir * 2, nb[1] + 5 - up0 * 8], [nb[0] + dir * 3, nb[1] - 6 - up0 * 7], [nb[0] + dir * 15, -(base + lift)], [nb[0] + dir * 38, -base], [nb[0] + dir * 70, -base + 1.5]];
  const px = (p) => [X0 + flip * k * p[0], Y0 + k * p[1]];
  let over = C.bedOver ? C.bedOver({ S, t, C, hc, nb, rot, dir, up, ry, rx, key, br, edge }) : "";
  return { svg: `<g class="kp-${C.id}" transform="translate(${n(X0)},${n(Y0)}) scale(${n(flip * k)},${n(k)})">${C.bedBack ? C.bedBack({ S, t, C, hc, nb, dir, rot }) : ""}${svg}${over}</g>`, anchors: { head: px(hc), mouth: px([hc[0] + up[0] * -4, hc[1] + up[1] * -4]), collar: px(nb), quiltEdge: edge.map(px), quiltY: Math.max(...edge.map(px).map((p) => p[1])), quiltCm: Math.abs(hc[1]) }, S };
}

// ---------------------------------------------------------------- hair helpers
function capHair(o) {   // a cap over the skull: hl = hairline height above the head centre (cm), fx = turn, part: draw a centre parting
  const { rx, ry, fx, hl, fill, shade, key = -1 } = o, cx = fx * rx * 0.3, kd = key < 0 ? 1 : -1, ex = o.out ?? 0.7, sy = o.side ?? 0.22;
  const d = `M${n(-rx - ex)},${n(sy * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + ex)},${n(sy * ry)} L${n(rx * 0.97)},${n(sy * ry + 0.3)} Q${n(rx * 0.84)},${n(-hl)} ${n(cx)},${n(-hl)} Q${n(-rx * 0.84)},${n(-hl)} ${n(-rx * 0.97)},${n(sy * ry + 0.3)} Z`;
  const cid = uid("hc");
  let s = shp(d, fill, { w: 1.0 });
  s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><path clip-path="url(#${cid})" d="M${n(kd * rx * 0.3)},${n(-ry * 1.0)} Q${n(kd * rx * 1.1)},${n(-ry * 0.7)} ${n(kd * rx * 1.0)},${n(sy * ry)} L${n(kd * rx * 0.74)},${n(sy * ry)} Q${n(kd * rx * 0.9)},${n(-ry * 0.6)} ${n(kd * rx * 0.3)},${n(-ry * 0.96)} Z" fill="${shade}"/>`;
  if (o.part) s += line(`M${n(cx)},${n(-hl)} Q${n(cx + 0.6)},${n(-ry * 0.95)} ${n(cx * 1.2)},${n(-ry * 1.02)}`, mix(shade, INK, 0.3), 0.6);
  return s;
}
// the shared plait chain: 4 segments, each lagging 2 frames behind the one above (30 fps), red bobble; start = [x, y] hidden behind the ear, ang = rest angle from straight down (deg, + toward +x)
function plait(start, sg, t, o) {
  const [f, sh] = col(o.role ?? "hairR"), N = 4, segL = o.len / N, A = (o.swing ?? 0) + 2.5, blow = o.blow ?? 0;
  let x = start[0], y = start[1], s = "", ends = [];
  const base = sg * (o.rest ?? 4) + sg * blow * 25, cs = Math.cos(blow * 25 * D);
  for (let j = 0; j < N; j++) {
    const ang = (base + A * Math.sin(2 * Math.PI * 0.8 * (t - 2 * j / 30) + sg * 1.3) + (o.lag ?? 0)) * D, L = segL * (blow ? cs : 1), x2 = x + Math.sin(ang) * L, y2 = y + Math.cos(ang) * L;
    ends.push([x, y, x2, y2]); x = x2; y = y2;
  }
  ends.forEach(([a, b, c, d], j) => { s += `<ellipse cx="${n((a + c) / 2)}" cy="${n((b + d) / 2)}" rx="${n(o.th / 2 * (1 - j * 0.07))}" ry="${n(segL * 0.62)}" transform="rotate(${n(Math.atan2(d - b, c - a) / D - 90)} ${n((a + c) / 2)} ${n((b + d) / 2)})" fill="${f}" stroke="${INK}" stroke-width="${IW}"/><path d="M${n(a)},${n(b)} L${n(c)},${n(d)}" stroke="${sh}" stroke-width="0.5" opacity="0.7"/>`; });
  if (o.bobble) s += dot(x, y + 0.6, 1.6, col("red")[0]) + `<circle cx="${n(x)}" cy="${n(y + 0.6)}" r="1.6" fill="none" stroke="${INK}" stroke-width="0.5"/>`;
  return s;
}
const freck = (cx, cy, r, seed, cnt, c) => Array.from({ length: cnt }, (_, i) => { const a = hash(seed + i * 3.7) * 6.283, d = Math.sqrt(hash(seed + i * 5.1 + 1)) * r; return dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 0.28, c); }).join("");

// ---------------------------------------------------------------- RESI (9)
const sleeveOf = (role) => (ctx, sg) => col(role);
const stdLegs = (role, wts, o = {}) => (ctx, l) => {
  const [f, s] = col(role), t = tubeS([l.hp, l.kn, l.an], wts, f, s, ctx.key, { caps: [1, 0] });
  return t + (o.shoe ? o.shoe(ctx, l) : "");
};
const RESI = {
  id: "resi", h: 132, collar: 103, shW: 28, hip: 62, hipX: 4.6, ua: 21, fa: 21, hw: 7, armW: [2.5, 2.1, 1.7], rx: 10.5, ry: 12.3, ew: 2.8, eh: 2.5, neckW: 6, ankle: 9, breathAmp: 0.6, breathT: 3.2, hairRole: "hairR", iris: "#3a2a22", winkSide: 0,
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: (c) => col("pjR"), cuffCol: () => col("pipe")[0],
  legSvg: (ctx, l) => { const [f, s] = col("pjR"), [sk] = col("pipe"), [rd] = col("red"), sg = l.sg;
    let g = tubeS([l.hp, [(l.hp[0] + l.kn[0]) / 2 + (l.kn[0] - l.hp[0]) * 0.5, (l.hp[1] + l.kn[1]) / 2], l.kn, [l.kn[0] + (l.an[0] - l.kn[0]) * 0.8, l.kn[1] + (l.an[1] - l.kn[1]) * 0.8]], [4.4, 3.8, 3.4, 3.0], f, s, ctx.key, { caps: [1, 0] });
    g += tubeS([[l.an[0], l.an[1] - 2.6], [l.an[0], -2.5]], [2.8, 2.6], sk, mix(sk, "#a394c8", 0.25), ctx.key, { caps: [0, 0] });
    const fw = ctx.kind === "side" ? 1 : 0.5, fxo = ctx.kind === "side" ? ctx.facing * 3 : sg * 0.4;
    g += `<g transform="translate(${n(l.an[0] + fxo)},0)">${shp(`M-4.2,-3.2 Q-4.6,-0.4 -2,0 L${ctx.kind === "side" ? 6.4 * ctx.facing : 4.2},0 Q${ctx.kind === "side" ? 7 * ctx.facing : 5},-1.6 ${ctx.kind === "side" ? 5 * ctx.facing : 3.8},-3.2 Z`, sk, { w: IW })}${ctx.kind === "side" ? "" : `<path d="M-3.6,-1.2 Q0,${n(1 - fw)} 3.6,-1.2 L3.6,0 L-3.6,0 Z" fill="${rd}"/>`}${ctx.kind === "side" ? `<path d="M${n(2.4 * ctx.facing)},-3 Q${n(6.8 * ctx.facing)},-1.8 ${n(5.6 * ctx.facing)},0 L${n(2 * ctx.facing)},0 Z" fill="${rd}"/>` : ""}</g>`;
    return g; },
  torso: (ctx) => {
    const [f, s] = col("pjR"), [pp] = col("pipe"), w = ctx.wsc, b = ctx.br, cx = ctx.kind === "side" ? 0 : 0;
    const prof = [[-103, 6.2 * w], [-100.5, 13.4 * w], [-94, (13 + b * 0.5) * w], [-80, (13.6 + b * 0.4) * w], [-68, 15 * w], [-58, 16 * w]];
    let g = bodyS(prof, cx, f, s, ctx.key, 1.2);
    g += `<path d="M${n(-16 * w)},-59.6 Q0,-57 ${n(16 * w)},-59.6" fill="none" stroke="${pp}" stroke-width="2.6"/><path d="M${n(-16 * w)},-59.6 Q0,-57 ${n(16 * w)},-59.6" fill="none" stroke="${INK}" stroke-width="0.5"/>`;
    if (ctx.kind !== "back") { g += `<path d="M${n(-6.8 * w)},-103.6 Q0,-99.2 ${n(6.8 * w)},-103.6" fill="none" stroke="${INK}" stroke-width="3.8"/><path d="M${n(-6.8 * w)},-103.6 Q0,-99.2 ${n(6.8 * w)},-103.6" fill="none" stroke="${pp}" stroke-width="2.6"/>`;
      if (ctx.kind !== "side") for (const y of [-95, -87.5, -80]) g += `<circle cx="${n(0.4 * w)}" cy="${y}" r="1" fill="${pp}" stroke="${INK}" stroke-width="0.5"/>`; }
    return g; },
  back: (ctx) => ctx.S.cape ? capeBack(ctx) : "",
  over: (ctx) => {
    let g = "", [hx, hy] = ctx.hc; const S = ctx.S, t = ctx.t, sw = (S.plaitSwing ?? 0) + (S.capeSway ?? 0) * 4;
    if (S.cape) g += capeKnot(ctx);
    if (ctx.kind === "back") return g + plaitBack(ctx);
    for (const sg of [-1, 1]) {
      if (ctx.kind === "side" && sg !== ctx.nearSg) continue;
      const x0 = ctx.kind === "side" ? 0.5 * -ctx.facing : sg * (ctx.rx - 1.4) * Math.max(0.55, Math.abs(ctx.cl));
      g += plait([hx + x0 * 0.9 + ctx.fx * -1.5, hy + 5.5], sg, t, { len: 28, th: 4.5, rest: ctx.kind === "side" ? 0 : 3, swing: sw, blow: S.plaitBlow ?? 0, bobble: 1, lag: S.plaitLag ?? 0 });
    }
    return g; },
  hairBack: (c) => c.V.kind === "back" ? "" : "",
  hairFront: (c) => {
    const [hf, hs] = col("hairR");
    if (c.V.kind === "side") return shp(`M${n(-c.rx * 0.94 * c.sg)},${n(0.3 * c.ry)} C${n(-c.rx * 1.2 * c.sg)},${n(-c.ry * 1.6)} ${n(c.rx * 1.2 * c.sg)},${n(-c.ry * 1.55)} ${n(c.rx * 0.98 * c.sg)},${n(-0.35 * c.ry)} Q${n(c.rx * 0.5 * c.sg)},${n(-0.75 * c.ry)} ${n(-c.rx * 0.15 * c.sg)},${n(-0.2 * c.ry)} Q${n(-c.rx * 0.7 * c.sg)},${n(0.35 * c.ry)} ${n(-c.rx * 0.94 * c.sg)},${n(0.3 * c.ry)} Z`, hf, { w: 1.0 });
    if (c.V.kind === "back") return shp(`M${n(-c.rx - 0.7)},${n(0.45 * c.ry)} C${n(-c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx + 0.7)},${n(0.45 * c.ry)} Q0,${n(0.8 * c.ry)} ${n(-c.rx - 0.7)},${n(0.45 * c.ry)} Z`, hf, { w: 1.0 }) + line(`M0,${n(-c.ry)} L0,${n(0.7 * c.ry)}`, hs, 0.6);
    return capHair({ rx: c.rx, ry: c.ry, fx: c.fx, hl: 0.74 * c.ry, fill: hf, shade: hs, key: c.V.key, part: 1 });
  },
  faceExtra: (c) => { const sk = mix(c.skS, "#8a4a2a", 0.45); let s = ""; for (const sg of [-1, 1]) s += freck(c.ex + sg * 5.8, c.mY - 3.2, 2.9, 11 + sg * 7, 6, sk); return s + freck(c.ex, c.eyeY + 0.6, 1.5, 3, 3, sk); },
  faceExtraSide: (c) => freck(c.rx * 0.75 * c.sg, 2.2, 2.4, 5, 6, mix(c.skS, "#8a4a2a", 0.45)),
  poses: {},
};
function plaitBack(ctx) { const [hx, hy] = ctx.hc; return plait([hx - 1.5, hy + 8], 1, ctx.t, { len: 40, th: 5, rest: 0, bobble: 1 }); }
// the amber blanket as a cape: two corners in ONE knot at her chest, hem at h 40
function capeBack(ctx) {
  const [f, s] = col("blanket"), [st] = col("stripe"), sw = (ctx.S.capeSway ?? 0) * 3, w = ctx.wsc, tm = ctx.t;
  const top = -101, hem = -40, hw0 = 14.4 * w, hw1 = 27 * w, wv = (y) => Math.sin(tm * 2.2 + y * 0.12) * (0.6 + sw);
  const L = [[-hw0, top], [-hw0 - 3, -85], [-hw1 + 2 + wv(-62), -62], [-hw1 + wv(-40), hem]], R = [[hw0, top], [hw0 + 3, -85], [hw1 - 2 + wv(-62), -62], [hw1 + wv(-40), hem]];
  const d = ptsD(sample(L, 6)) + ` Q0,${hem + 3} ${n(hw1 + wv(-40))},${hem} L` + sample(R, 6).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
  let g = shp(d, f, { w: OW });
  const kd = ctx.key < 0 ? 1 : -1; g += `<path d="M${n(kd * hw0 * 0.5)},${top} L${n(kd * hw1)},${hem} L${n(kd * hw1 * 0.55)},${hem} L${n(kd * hw0 * 0.1)},${top} Z" fill="${s}" opacity="0.8"/>`;
  for (const y of [-47.5, -52]) g += `<path d="M${n(-(hw1 - 0.2 - (y + 40) * 0.0))},${y} Q0,${n(y + 2.4)} ${n(hw1 - 0.2)},${y}" fill="none" stroke="${st}" stroke-width="1.8"/>`;
  for (let i = -13; i <= 13; i++) g += `<path d="M${n(i * hw1 / 13.6)},${n(hem + 0.6 + (i % 2 ? 0 : 0.3))} l${n(i * 0.05)},2.4" stroke="${mix(f, "#ffffff", 0.2)}" stroke-width="0.5"/>`;
  return g;
}
function capeKnot(ctx) {
  const [f, s] = col("blanket"), kn = [0, -93], w = ctx.wsc; let g = "";
  for (const sg of [-1, 1]) g += tubeS([[sg * 11.4 * w, -101], [sg * 5 * w, -96.5], [0, -93]], [2.2, 2.0, 1.6], f, s, ctx.key, { caps: [1, 1] });
  g += shp(`M-2.6,-93 Q-3,-95.6 0,-96 Q3,-95.6 2.6,-93 Q3.6,-90.6 0,-90.2 Q-3.6,-90.6 -2.6,-93 Z`, f, { w: IW }) + shp(`M-1,-90.6 L-3.6,-85 L-0.6,-86.4 Z M1,-90.6 L3.6,-84.4 L0.6,-86.2 Z`, f, { w: 0.6 });
  return g;
}

// Resi hand overlays: the plaster (blue, X of two strips on the right palm), wrapped fist, chain turns
function plasterOn(W, u, w, mode, show, wrap) {
  if (show <= 0.02) return "";
  const [pf, ps] = col("plaster"), [pad] = col("pad"), c = [W[0] + u[0] * 0.42 * w, W[1] + u[1] * 0.42 * w], ang = Math.atan2(u[0], -u[1]) / D, strip = (a) => `<g transform="rotate(${a})"><rect x="-3.75" y="-1" width="7.5" height="2" rx="0.5" fill="${pf}" stroke="${INK}" stroke-width="0.8"/><path d="M-3.4,-0.4 H3.4" stroke="${ps}" stroke-width="0.4"/></g>`;
  if (mode === "tabs") return `<g opacity="${n(show)}" transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)})"><rect x="${n(-w * 0.5 - 1.1)}" y="-1.6" width="2.6" height="3.4" rx="0.7" fill="${pf}" stroke="${INK}" stroke-width="0.8"/><rect x="${n(w * 0.5 - 1.5)}" y="-1.6" width="2.6" height="3.4" rx="0.7" fill="${pf}" stroke="${INK}" stroke-width="0.8"/></g>`;
  return `<g opacity="${n(show)}" transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)})">${strip(40)}${strip(-40)}<rect x="-1" y="-1" width="2" height="2" fill="${pad}" stroke="${INK}" stroke-width="0.4"/></g>`;
}
function chainTurns(W, u, w, n2) {
  const c = [W[0] + u[0] * 0.5 * w, W[1] + u[1] * 0.5 * w], ang = Math.atan2(u[0], -u[1]) / D; let g = "";
  for (let i = 0; i < n2; i++) { const off = (i - (n2 - 1) / 2) * 3.4; g += `<g transform="translate(${n(c[0])},${n(c[1])}) rotate(${n(ang)}) translate(0,${n(off)})">`; for (let j = 0; j < 9; j++) { const a = (j / 9) * 6.283, x = Math.cos(a) * (w * 0.58 + 0.6), y = Math.sin(a) * 1.5; g += linkSvg(x, y, Math.atan2(Math.cos(a) * 1.5, -Math.sin(a) * (w * 0.58)) / D, j % 2 === 0); } g += "</g>"; }
  return g;
}
RESI.armOver = (ctx, sg, a, sp) => {
  const S = ctx.S; let g = "";
  if (sg === -1) { const pose = sp.pose ?? "H1", mode = pose === "H4" || pose === "H6" ? "palm" : (S.wrap ?? 0) >= 1 ? "tabs" : "off"; if (mode !== "off") g += plasterOn(a.W, a.u, C_HW(RESI), mode, S.plasterShow ?? 1, S.wrap ?? 0); }
  if (sg === -1 && (S.wrap ?? 0) >= 2) g += chainTurns(a.W, a.u, C_HW(RESI), 2);
  return g;
};
const C_HW = (C) => C.hw;
RESI.poses = {
  stand: () => ({}),
  bed: () => ({ bed: true, eyeOpen: 0, stance: "stand" }),
  bed2: () => ({ bed: true, eyeOpen: 1.35, bedHands: 1, bandUp: 1 }),
  step: () => ({ lean: -8, eyeOpen: 1.3, view: "front", armL: { pose: "H3", to: [27, -86] }, armR: { pose: "H1" }, mouth: "rest" }),
  shy: () => ({ eyeOpen: 0.8, look: -0.5, lookY: 0.7, brow: 0.6, lipBite: 1, blush: 0.6, headNod: 8, armR: { pose: "H1", to: [-9, -66], behind: true }, armL: { pose: "H3", to: [8, -66] } }),
  shyPalm: () => ({ eyeOpen: 0.8, look: -0.5, lookY: 0.7, brow: 0.6, lipBite: 1, blush: 0.6, headNod: 8, armR: { pose: "H4", to: [-19, -76] } }),
  shyCover: () => ({ eyeOpen: 0.8, look: -0.5, lookY: 0.7, brow: 0.6, lipBite: 1, blush: 0.6, headNod: 8, wrap: 1, armR: { pose: "H2", to: [-4, -70], holding: 1 }, armL: { pose: "H3", to: [-1, -73], holding: 1 } }),
  bench: (st, t) => ({ view: 150, stance: "kneel1", kneelSide: 1, armL: { pose: "H1", to: [8 + 4 * Math.cos(t * 5), -103 + 4 * Math.sin(t * 5), 2] }, armR: { pose: "H1", to: [-17, -84] } }),
  benchJerk: () => ({ view: 150, stance: "kneel1", lean: -6, eyeOpen: 1.45, mouth: { w: 2.6, h: 2.0 }, armL: { pose: "H6", to: [24, -96, 4] }, armR: { pose: "H1", to: [-17, -84] }, headTurn: 25 }),
  door: () => ({ view: 40, eyeOpen: 1.1, armL: { pose: "H3", to: [15, -95, 6], holding: 1 }, armR: { pose: "H3", to: [20, -95, 6], holding: 1 } }),
  oath: () => ({ cape: 1, eyeOpen: 1.3, headNod: 10, mouth: { w: 2.8, h: 2.2 }, plasterShow: 1, armR: { pose: "H4", to: [-12.5, -150] }, armL: { pose: "H2", to: [1.5, -94], holding: 1 } }),
  oathSink: () => ({ cape: 1, eyeOpen: 1.3, headNod: 10, mouth: { w: 2.8, h: 2.2 }, tremble: 0.7, plasterShow: 1, armR: { pose: "H4", to: [-14, -140] }, armL: { pose: "H2", to: [1.5, -94], holding: 1 } }),
  kneelRing: () => ({ cape: 1, stance: "kneel1", eyeOpen: 1.2, armR: { pose: "H2", to: [-3, -14, 8], holding: 1 }, armL: { pose: "H2", to: [3, -14, 8], holding: 1 }, lean: 6 }),
  yank: () => ({ cape: 1, lean: -25, eyeOpen: 1.3, blink: 0, mouth: { w: 4.6, h: 1.3 }, plaitBlow: 0, armR: { pose: "Hc", to: [-3, -94, 6], holding: 1 }, armL: { pose: "Hc", to: [3, -87, 6], holding: 1 }, chainThrough: 1 }),
  stairs: () => ({ cape: 1, lean: -12, eyeOpen: 1.3, mouth: { w: 4.6, h: 1.3 }, armR: { pose: "Hc", to: [-3, -88, 16], holding: 1 }, armL: { pose: "Hc", to: [3, -80, 16], holding: 1 }, chainThrough: 1 }),
  stairsClose: () => ({ cape: 1, wink: 1, winkSide: -1, plasterShow: 1, wrap: 1, eyeOpen: 1.2, mouth: { w: 4.6, h: 1.3 }, armR: { pose: "H3", to: [-3, -90, 12], holding: 1 }, armL: { pose: "Hc", to: [3, -84, 12], holding: 1 }, chainThrough: 1 }),
  seat: () => ({ cape: 1, stance: "sit", eyeOpen: 1.0, armR: { pose: "H2", to: [-4, -46, 12], holding: 1 }, armL: { pose: "H2", to: [4, -46, 12], holding: 1 }, wrap: 2, plasterShow: 1 }),
  seatLook: () => ({ cape: 1, stance: "sit", headTurn: 60, eyeOpen: 1.1, armR: { pose: "H2", to: [-4, -46, 12], holding: 1 }, armL: { pose: "H1", to: [4, -46, 12], holding: 1 }, wrap: 2, plasterShow: 1 }),
  asleepStep: () => ({ cape: 1, stance: "sit", eyeOpen: 0.5, headNod: 12, armR: { pose: "H2", to: [-4, -46, 12], holding: 1 }, armL: { pose: "H2", to: [4, -46, 12], holding: 1 }, wrap: 2, plasterShow: 1 }),
  asleepSide: () => ({ bed: true, eyeOpen: 0, cape: 1, bedTilt: 8, noBlanket: 1 }),
};
RESI.mid = (ctx) => ctx.S.chainThrough ? `<g>${chainCm(-3, -118, 3, -62, 0, 0)}</g>` : "";
RESI.bedOver = (b) => {
  const [f, s] = col("blanket"), [st] = col("stripe"), E = b.edge, d = b.dir, bot = 16, S = b.S; let g = "";
  const path = sp(E) + ` L${n(E[4][0])},${bot} L${n(E[0][0])},${bot} Z`;
  g += shp(path, f, { w: OW });
  g += `<path d="M${n(E[3][0])},${n(E[3][1] + 1.5)} L${n(E[4][0])},${n(E[4][1] + 1.5)} L${n(E[4][0])},${bot} L${n(E[3][0])},${bot} Z" fill="${s}" opacity="0.55"/>`;
  for (const o of [10, 15]) g += `<path d="M${n(E[4][0] - d * o)},${n(E[4][1] + 1)} L${n(E[4][0] - d * o)},${bot}" stroke="${st}" stroke-width="2.2"/>`;
  for (let i = 0; i < 9; i++) g += `<path d="M${n(E[4][0])},${n(E[4][1] + 2 + i * 1.4)} l${n(d * 2.4)},${n(0.3)}" stroke="${mix(f, "#ffffff", 0.25)}" stroke-width="0.5"/>`;
  { const bd = sp([E[0], E[1], E[2]]); g += `<path d="${bd}" fill="none" stroke="${INK}" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/><path d="${bd}" fill="none" stroke="${mix(f, "#ffffff", 0.14)}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>`; }   // the rolled band curving round the neck
  if (S.bedHands) { const W1 = [E[1][0] - d * 1, E[1][1] - 1], E1 = [W1[0] + d * 10, W1[1] + 8], W2 = [E[0][0] - d * 2, E[0][1] - 2], E2 = [W2[0] + d * 10, W2[1] + 8], sl = col("pjR"); for (const [E_, W_] of [[E2, W2], [E1, W1]]) g += tubeS([E_, W_], [2.2, 1.8], sl[0], sl[1], b.key, { caps: [1, 1] }) + handSvg(E_, W_, { pose: "H3", w: 7, skin: col("skin")[0], sleeve: sl[0] }); }
  return S.noBlanket ? "" : g;
};
export const resi = (st = {}, t = 0) => figure(RESI, st, t);

// ---------------------------------------------------------------- FINI (5)
const star = (x, y, r, fill) => `<path d="${[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5 * 2; return `${i ? "L" : "M"}${n(x + Math.cos(a) * r)},${n(y + Math.sin(a) * r)}`; }).join(" ")} Z" fill="${fill}" stroke="${INK}" stroke-width="0.3" stroke-linejoin="round"/>`;
const FINI = {
  id: "fini", h: 108, collar: 81, shW: 25, hip: 47, hipX: 3.8, ua: 16, fa: 16, hw: 6.5, armW: [2.3, 1.9, 1.55], rx: 10.8, ry: 12, ew: 2.9, eh: 2.9, neckW: 5, ankle: 4, shDrop: 3.8, breathAmp: 0.5, breathT: 3.6, hairRole: "hairP", iris: "#2a1d24", mw: 2.1,
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("finiPj"), cuffCol: () => col("finiPj")[1],
  legSvg: (ctx, l) => { const [f, s] = col("finiPj"), [sk, ss] = col("skin");
    let g = tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 2]], [3.7, 3.2, 2.7], f, s, ctx.key, { caps: [1, 0] });
    g += tubeS([[l.an[0], l.an[1] - 3], [l.an[0], -1.5]], [2.3, 2.1], sk, ss, ctx.key, { caps: [0, 1] });
    const side = ctx.kind === "side", fo = side ? ctx.facing * 2.4 : l.sg * 0.3;
    g += shp(`M${n(l.an[0] - 3.4 + fo)},-2.6 Q${n(l.an[0] - 3.8 + fo)},0 ${n(l.an[0] - 1.4 + fo)},0 L${n(l.an[0] + (side ? 5.4 * ctx.facing : 3.4) + fo)},0 Q${n(l.an[0] + (side ? 6 * ctx.facing : 4) + fo)},-1.6 ${n(l.an[0] + 3 + fo)},-2.6 Z`, sk, { w: IW });
    return g; },
  torso: (ctx) => { const [f, s] = col("finiPj"), [rd] = col("red"), w = ctx.wsc, b = ctx.br;
    const prof = [[-81.5, 5 * w], [-79, 12.2 * w], [-72, (12 + b * 0.4) * w], [-60, (12.6 + b * 0.3) * w], [-49.5, 13.4 * w]];
    let g = bodyS(prof, 0, f, s, ctx.key, 1.2);
    g += `<path d="M${n(-13.4 * w)},-49.4 Q0,-47 ${n(13.4 * w)},-51.6" fill="none" stroke="${s}" stroke-width="1.6"/>`;
    if (ctx.kind !== "back") { g += `<path d="M${n(-5.2 * w)},-81.6 Q0,-78.6 ${n(5.2 * w)},-81.6" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${n(-5.2 * w)},-81.6 Q0,-78.6 ${n(5.2 * w)},-81.6" fill="none" stroke="${s}" stroke-width="1.8"/>`;
      if (ctx.kind !== "side") { g += `<path d="M0.3,-79 L0.5,-49.6" stroke="${s}" stroke-width="0.7"/>`;
        [[-74, 2.2], [-67.6, 2.2], [-61, 2.2], [-54.4, -1.6]].forEach(([y, x], i) => { g += `<circle cx="${n(x * 0.1 + (i === 3 ? -1.6 : 0.4))}" cy="${y}" r="0.95" fill="${rd}" stroke="${INK}" stroke-width="0.45"/>`; });   // buttoned one hole off: the last button sits left of the line
        [[-7, -72], [6, -68], [-6.5, -61], [7.5, -57], [-2.5, -66], [3, -75.5], [-9, -54]].forEach(([x, y]) => { g += star(x * w, y, 1.5, rd); }); } }
    return g; },
  hairFront: (c) => { const [hf, hs] = col("hairP"), rx = c.rx, ry = c.ry, fy = -7.9;
    if (c.V.kind === "side") return shp(`M${n(-rx * 0.96 * c.sg)},${n(0.3 * ry)} C${n(-rx * 1.2 * c.sg)},${n(-ry * 1.6)} ${n(rx * 1.2 * c.sg)},${n(-ry * 1.5)} ${n(rx * 0.98 * c.sg)},${n(fy - 0.5)} L${n(rx * 0.3 * c.sg)},${n(fy)} L${n(-rx * 0.1 * c.sg)},${n(0.0)} L${n(-rx * 0.4 * c.sg)},${n(0.4 * ry)} Z`, hf, { w: 1.0 });
    if (c.V.kind === "back") return shp(`M${n(-rx - 0.7)},${n(0.3 * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + 0.7)},${n(0.3 * ry)} Q0,${n(0.55 * ry)} ${n(-rx - 0.7)},${n(0.3 * ry)} Z`, hf, { w: 1.0 });
    const cx = c.fx * rx * 0.3, nx = 2.5 + cx;
    return shp(`M${n(-rx - 0.7)},${n(0.3 * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + 0.7)},${n(0.3 * ry)} L${n(rx * 0.97)},${n(0.3 * ry)} L${n(rx * 0.9)},-5 L${n(rx * 0.86)},${n(fy - 1.5)} L${n(nx)},${n(fy - 1.5)} L${n(nx)},${n(fy)} L${n(-rx * 0.86)},${n(fy)} L${n(-rx * 0.9)},-5 L${n(-rx * 0.97)},${n(0.3 * ry)} Z`, hf, { w: 1.0 })   // the fringe: 2 above the brows, ONE step notch 1.5 right of centre
      + `<path d="M${n(-rx * 0.3)},${n(-ry * 1.0)} Q${n(-rx * 1.0)},${n(-ry * 0.7)} ${n(-rx * 0.97)},${n(0.3 * ry)} L${n(-rx * 0.7)},${n(0.2 * ry)} Q${n(-rx * 0.8)},${n(-ry * 0.6)} ${n(-rx * 0.3)},${n(-ry * 0.95)} Z" fill="${hs}"/>`.replace(/-rx/g, "-rx").replace("Q${n(-rx","Q${n(-rx"); },
  poses: {
    stand: () => ({}),
    hide: () => ({ view: "3q", headTurn: -25, lean: 6, eyeOpen: 1.2, hide: 1, armL: { pose: "H6", to: [12, -58, 2], holding: 1 }, armR: { pose: "H6", to: [9, -63, 2], holding: 1 } }),
    rigid: () => ({ lean: -10, eyeOpen: 1.45, cross: 0.6, brow: 0.8, mouth: { w: 2.2, h: 1.2 }, armL: { pose: "H1" }, armR: { pose: "H1" } }),
    alone: (st, t) => ({ eyeOpen: 1.2, brow: 0.9, mouth: "tremble", lipTremble: 1, headTurn: 16 * Math.sin(2 * Math.PI * 0.9 * t), hi2: 1, armL: { pose: "H6", to: [7, -48], holding: 1 }, armR: { pose: "H6", to: [-7, -48], holding: 1 } }),
    bed: () => ({ bed: true, eyeOpen: 0, breatheT: 3.6 }),
  },
};
const FINI_BED = (b) => { const [sk] = col("skin"); return ""; };
// ---------------------------------------------------------------- PAPA
const stripesOn = (pts, ws, role, key, offs) => offs.map((o) => tubeS(pts.map((p) => [p[0] + o, p[1]]), ws.map((w) => w * 0.16), mix(col(role)[0], "#ffffff", 0.35), mix(col(role)[0], "#ffffff", 0.35), key, { caps: [0, 0], w: 0.01 })).join("");
const PAPA = {
  id: "papa", h: 181, collar: 147, shW: 42, hip: 93, hipX: 6.4, ua: 30, fa: 30, hw: 10, armW: [3.4, 2.9, 2.4], rx: 10.5, ry: 13.8, ew: 2.7, eh: 2.3, neckW: 8, shDrop: 5.5, ankle: 6, breathAmp: 0.7, hairRole: "hairP", iris: "#2a1d24", mw: 2.4, cuffCol: () => col("pipe")[0],
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("cardi"),
  legSvg: (ctx, l) => { const [f, s] = col("trouP"), [fe, fs] = col("felt"); const pts = [l.hp, l.kn, [l.an[0], l.an[1] - 1]], ws = [5.2, 4.6, 3.9];
    let g = tubeS(pts, ws, f, s, ctx.key, { caps: [1, 0] }) + stripesOn(pts, ws, "trouP", ctx.key, [-1.4, 1.4]);
    const side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    g += shp(`M${n(l.an[0] - 4.4 + fo)},-4 Q${n(l.an[0] - 5.2 + fo)},0 ${n(l.an[0] - 2 + fo)},0 L${n(l.an[0] + (side ? 8 * ctx.facing : 4.6) + fo)},0 Q${n(l.an[0] + (side ? 9 * ctx.facing : 5.4) + fo)},-2.6 ${n(l.an[0] + 4 + fo)},-4 Z`, fe, { w: IW });
    return g; },
  torso: (ctx) => { const [cf, cs] = col("cardi"), [hf, hs] = col("pipe"), w = ctx.wsc, b = ctx.br; let g = "";
    const prof = [[-146, 9 * w], [-143, 20.6 * w], [-130, (19.6 + b * 0.5) * w], [-112, (18.6 + b * 0.4) * w], [-92, 19.6 * w], [-86, 20.2 * w]];
    if (ctx.kind === "front" || ctx.kind === "3q") {
      g += bodyS([[-146, 5.4], [-130, 8], [-110, 8.6], [-90, 9]].map(([y, v]) => [y, v * w]), 0, hf, hs, ctx.key, 0.8);    // the henley, seen in the V
      for (const sg of [-1, 1]) { const a = body(prof, 0, ctx.key, 1.2); }
      const pan = (sg) => { const P = prof.map(([y, v]) => [sg * v, y]), inner = prof.map(([y, v], i) => [sg * (4.4 + i * 0.7) * w, y]); return `M${P.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")} L${inner.slice().reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L")} Z`; };
      for (const sg of [-1, 1]) g += shp(pan(sg), cf, { w: OW });
      g += `<path d="M${n(-20.6 * w)},-130 L${n(-19 * w)},-92 M${n(20.6 * w)},-130 L${n(19 * w)},-92" stroke="${cs}" stroke-width="3" opacity="0.5"/>`.slice(0, 0);
      const lap = (sg) => shp(`M${n(sg * 4)},-146.6 Q${n(sg * 12)},-146 ${n(sg * 14)},-141 L${n(sg * 7.4 * w)},-112 L${n(sg * 4.8 * w)},-112 Q${n(sg * 4.6)},-130 ${n(sg * 4)},-146.6 Z`, cs, { w: IW });
      g += lap(-1) + lap(1);
      for (const y of [-134, -126.5, -119]) g += `<circle cx="${n(0.2 * w)}" cy="${y}" r="0.85" fill="${hf}" stroke="${INK}" stroke-width="0.4"/>`;
      g += `<path d="M${n(-19.6 * w)},-87 Q0,-85 ${n(19.6 * w)},-87" stroke="${cs}" stroke-width="1.4" fill="none"/>`;
    } else g += bodyS(prof, 0, cf, cs, ctx.key, 1.2) + (ctx.kind === "back" ? `<path d="M${n(-8)},-146 Q0,-141 8,-146 L7,-143.6 Q0,-139 -7,-143.6 Z" fill="${cs}"/>` : "");
    return g; },
  armOver: (ctx, sg, a) => { const tug = ctx.S.sleeveTug ?? 0; if (!tug || sg !== (ctx.S.tugArm ?? -1)) return ""; const [f, s] = col("cardi"), p = [a.W, [a.W[0] + a.u[0] * 4 * tug, a.W[1] + a.u[1] * 4 * tug]]; return tubeS(p, [2.5, 2.7], f, s, ctx.key, { caps: [0, 1] }) + `<path d="M${n(p[1][0] - a.u[1] * 2.5)},${n(p[1][1] + a.u[0] * 2.5)} L${n(p[1][0] + a.u[1] * 2.5)},${n(p[1][1] - a.u[0] * 2.5)}" stroke="${col("pipe")[0]}" stroke-width="1.4"/>`; },
  hairFront: (c) => { const [hf, hs] = col("hairP"); const S = c.S;
    if (c.V.kind === "side") return shp(`M${n(-c.rx * 0.94 * c.sg)},${n(0.35 * c.ry)} C${n(-c.rx * 1.2 * c.sg)},${n(-c.ry * 1.6)} ${n(c.rx * 1.2 * c.sg)},${n(-c.ry * 1.55)} ${n(c.rx * 0.98 * c.sg)},${n(-0.4 * c.ry)} Q${n(c.rx * 0.5 * c.sg)},${n(-0.78 * c.ry)} ${n(-c.rx * 0.1 * c.sg)},${n(-0.3 * c.ry)} Q${n(-c.rx * 0.6 * c.sg)},${n(0.05 * c.ry)} ${n(-c.rx * 0.94 * c.sg)},${n(0.35 * c.ry)} Z`, hf, { w: 1.0 });
    if (c.V.kind === "back") return shp(`M${n(-c.rx - 0.7)},${n(0.2 * c.ry)} C${n(-c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx * 1.14)},${n(-c.ry * 1.5)} ${n(c.rx + 0.7)},${n(0.2 * c.ry)} Q0,${n(0.35 * c.ry)} ${n(-c.rx - 0.7)},${n(0.2 * c.ry)} Z`, hf, { w: 1.0 });
    return capHair({ rx: c.rx, ry: c.ry, fx: c.fx, hl: 0.76 * c.ry, fill: hf, shade: hs, key: c.V.key, side: 0.1 }); },
  faceBelow: (c) => { const [hf] = col("hairP"); if (c.V.kind === "side") return ""; const id = uid("st"); return `<clipPath id="${id}"><path d="${L.headPath(0, 0, c.rx, c.ry, c.fx, 1)}"/></clipPath><path clip-path="url(#${id})" d="M${n(-c.rx)},${n(0.2 * c.ry)} Q${n(-c.rx * 0.6)},${n(0.55 * c.ry)} ${n(-3.4)},${n(0.52 * c.ry)} Q0,${n(0.44 * c.ry)} 3.4,${n(0.52 * c.ry)} Q${n(c.rx * 0.6)},${n(0.55 * c.ry)} ${n(c.rx)},${n(0.2 * c.ry)} L${n(c.rx)},${n(c.ry * 1.2)} L${n(-c.rx)},${n(c.ry * 1.2)} Z" fill="${hf}" opacity="0.15"/>`; },
  poses: {
    stand: () => ({}),
    tugged: () => ({ sleeveTug: 1, headNod: 8, lookY: 0.7, eyeOpen: 1.1, armR: { pose: "H1" } }),
    window: (st, t) => ({ view: "front", look: Math.floor(t / 0.5) % 2 ? 0.8 : -0.8, eyeOpen: 1.0, sleeveTug: 0.75, armR: { pose: "H4", to: [-23, -170] }, armL: { pose: "H1" } }),
    windowBed: () => ({ view: "front", look: 0, corner: 0.3, mouth: "rest", armR: { pose: "H4", to: [-23, -170] } }),
    kneel: () => ({ stance: "kneel1", kneelSide: 1, view: "3q", eyeOpen: 1.35, sleeveTug: 0.75, mouth: { w: 2.6, h: 1.6 }, armR: { pose: "H3", to: [-30, -112, 8], holding: 1 }, armL: { pose: "H4", to: [18, -40, 14] } }),
  },
};
// ---------------------------------------------------------------- MAMA
const MAMA = {
  id: "mama", h: 166, collar: 134, shW: 35, hip: 84, hipX: 5.4, ua: 27, fa: 27, hw: 9, armW: [3.1, 2.6, 2.2], rx: 10.25, ry: 12.9, ew: 2.7, eh: 2.4, neckW: 6.5, shDrop: 5, ankle: 6, breathAmp: 0.8, breathT: 4.2, hairRole: "hairR", iris: "#3a2a22", mw: 2.1, cuffCol: () => col("gown")[1],
  defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
  sleeve: () => col("gown"),
  legSvg: (ctx, l) => { const [sk, ss] = col("skin"), [fe] = col("felt"); const side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    return tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 1]], [4.4, 3.4, 2.4], col("gown")[1], col("gown")[1], ctx.key, { caps: [1, 0] }) + tubeS([[l.an[0], l.an[1] - 6], [l.an[0], -1.5]], [2.2, 2], sk, ss, ctx.key, { caps: [0, 1] }) +
      shp(`M${n(l.an[0] - 3.8 + fo)},-3.6 Q${n(l.an[0] - 4.4 + fo)},0 ${n(l.an[0] - 1.6 + fo)},0 L${n(l.an[0] + (side ? 7 * ctx.facing : 4) + fo)},0 Q${n(l.an[0] + (side ? 8 * ctx.facing : 4.8) + fo)},-2.4 ${n(l.an[0] + 3.4 + fo)},-3.6 Z`, fe, { w: IW }); },
  torso: (ctx) => { const [f, s] = col("gown"), w = ctx.wsc, b = ctx.br, [sk, ss] = col("skin");
    const prof = [[-133, 7 * w], [-131, 17.6 * w], [-118, (16 + b * 0.5) * w], [-100, (16.6 + b * 0.4) * w], [-80, 19.5 * w], [-50, 22.5 * w], [-12, 25.8 * w]];
    let g = bodyS(prof, 0, f, s, ctx.key, 2.2);
    if (ctx.kind === "front" || ctx.kind === "3q") { g += shp(`M-5.8,-134 Q0,-129 5.8,-134 L1.6,-112 L-1.6,-112 Z`, sk, { w: IW });
      for (const sg of [-1, 1]) g += shp(`M${n(sg * 4.6)},-134.6 Q${n(sg * 11)},-133.5 ${n(sg * 13)},-128 L${n(sg * 4.4)},-106 L${n(sg * 2.4)},-109 Q${n(sg * 3.4)},-122 ${n(sg * 4.6)},-134.6 Z`, s, { w: IW }); }
    g += `<path d="M${n(-16.8 * w)},-96 Q0,-92.6 ${n(16.8 * w)},-96 L${n(16.8 * w)},-92 Q0,-88.6 ${n(-16.8 * w)},-92 Z" fill="${s}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (ctx.kind === "front" || ctx.kind === "3q") g += shp(`M-1,-93 L-4.4,-82 L-1.8,-84 Z M1,-93 L4.6,-81.4 L1.8,-84 Z`, s, { w: 0.6 }) + dot(0, -93.6, 1.4, s);
    return g; },
  over: (ctx) => { const [hx, hy] = ctx.hc; if (ctx.kind === "back" || ctx.kind === "side") return plait([hx - 1.5 * ctx.facing, hy + 8], 1, ctx.t, { len: 52, th: 5, rest: 0 }); return plait([hx + (ctx.rx - 1.4) * 0.9, hy + 5.5], 1, ctx.t, { len: 44, th: 5, rest: 4, swing: 0, bobble: 0 }); },
  hairFront: (c) => RESI.hairFront({ ...c, rx: c.rx, ry: c.ry, S: c.S }),
  faceExtra: RESI.faceExtra, faceExtraSide: RESI.faceExtraSide,
  poses: { stand: () => ({}), bed: () => ({ bed: true, eyeOpen: 0, mouth: "shut", breatheT: 4.2 }) },
};
MAMA.hairFront = (c) => { const [hf, hs] = col("hairR"); return RESI.hairFront(c); };
for (const C of [FINI, PAPA, MAMA]) C.defaults = { ...C.defaults };
export const fini = (st = {}, t = 0) => figure(FINI, st, t);
export const papa = (st = {}, t = 0) => figure(PAPA, st, t);
export const mama = (st = {}, t = 0) => figure(MAMA, st, t);

// ---------------------------------------------------------------- NIKOLAUS
function crozier(x0, x1) {   // 196 high: foot (x0, 0), pole to h 184, crook 16 across
  const [gf, gs] = col("gold");
  let g = tubeS([[x0, 0], [x1, -184]], [1.2, 1.2], gf, gs, -1, { caps: [1, 0] });
  g += tubeS([[x1, -184], [x1, -190], [x1 + 1.6, -194.4], [x1 + 5.6, -196], [x1 + 9.6, -194.6], [x1 + 12.4, -190.4], [x1 + 11.4, -186]], [1.2, 1.2, 1.15, 1.1, 1.05, 1.0, 0.9], gf, gs, -1, { caps: [0, 1] });
  g += ell(x1 + 0.1, -150, 1.9, 1.0, gf) + ell(x1 + 0.3, -130, 1.7, 0.9, gf) + dot(x0, -1.2, 1.3, gs);
  return g;
}
function goldBook(cx, cy, open, rot = 0) {   // 30 x 22 x 5; open 0 closed slab (22 wide) .. 1 spread (two pages); origin = centre of the bottom edge on the palm
  const [gf, gs] = col("gold"), [cr] = col("white"), [rd] = col("red"), W = 22 + 22 * open, h0 = 30; let g = "";
  g += shp(`M${n(-W / 2 - 1)},-${h0 + 1} L${n(W / 2 + 1)},-${h0 + 1} L${n(W / 2 + 1)},0 L${n(-W / 2 - 1)},0 Z`, gf, { w: OW });
  g += `<path d="M${n(-W / 2 - 1)},0 L${n(W / 2 + 1)},0 L${n(W / 2 + 0.2)},5 L${n(-W / 2 - 0.2)},5 Z" fill="${gs}" stroke="${INK}" stroke-width="${IW}"/>`;   // the 5 thick page block
  if (open > 0.05) {
    for (const sg of [-1, 1]) { g += `<path d="M${n(sg * 0.6)},-${h0 - 1.2} L${n(sg * (W / 2 - 0.6))},-${h0 - 1.2} L${n(sg * (W / 2 - 0.6))},-1.2 L${n(sg * 0.6)},-1.2 Z" fill="${cr}" stroke="${INK}" stroke-width="0.5"/>`;
      for (let i = 0; i < 9; i++) { const y = -(h0 - 4.2) + i * 3.0, w2 = (W / 2 - 3.6) * (0.55 + 0.45 * hash(i * 3 + (sg > 0 ? 1 : 7))); g += `<path d="M${n(sg * 2)},${n(y)} L${n(sg * (2 + w2))},${n(y)}" stroke="#8a7a68" stroke-width="0.6" stroke-dasharray="1.6 0.7"/>`; } }
    g += `<path d="M${n(2.2)},${n(-(h0 - 4.2) + 5 * 3.0)} l-2.4,0.3 l0.7,-1.2" fill="none" stroke="${rd}" stroke-width="0.9" stroke-linecap="round" transform="translate(${n(W / 2 - 6)},0)"/>`;
    g += `<path d="M0,-${h0 - 1} L0,-1" stroke="${INK}" stroke-width="0.7"/>`;
  } else { g += `<path d="M${n(-W / 2 + 3)},${-h0 + 3} L${n(W / 2 - 3)},${-h0 + 3} L${n(W / 2 - 3)},-3 L${n(-W / 2 + 3)},-3 Z" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.7"/><path d="M0,${-h0 + 8} L0,-8 M-4,-19 L4,-19" stroke="${gs}" stroke-width="1.6"/>`; }
  return `<g transform="translate(${n(cx)},${n(cy)}) rotate(${rot})">${g}</g>`;
}
const NIKO = {
  id: "nikolaus", h: 172, collar: 139, shW: 40, hip: 86, hipX: 6.4, ua: 28, fa: 28, hw: 10.5, armW: [3.6, 3.1, 2.7], rx: 10.5, ry: 13.2, ew: 2.5, eh: 1.8, neckW: 7, shDrop: 5.5, ankle: 6, breathAmp: 0.6, breathT: 3.4, iris: "#3a4a5a", browCol: "#cfc6d8", winkSide: -1, kneeFwd: 0, mw: 2.0,
  defaults: { lean: 6, armR: { pose: "H1" }, armL: { pose: "H1" }, glasses: 1 },
  sleeve: () => col("white"), handSkin: () => col("white"), cuffCol: () => col("gold")[0],
  legSvg: (ctx, l) => { const [f, s] = col("cord"), [bf, bs] = col("boot"), [wf] = col("white"), side = ctx.kind === "side", fo = side ? ctx.facing * 3 : l.sg * 0.4;
    return tubeS([[l.hp[0], -30], [l.an[0], -ankle0()], [l.an[0], -4]], [4.4, 3.6, 3.4], f, s, ctx.key, { caps: [0, 0] }) +
      shp(`M${n(l.an[0] - 4.2 + fo)},-6 Q${n(l.an[0] - 5 + fo)},0 ${n(l.an[0] - 2 + fo)},0 L${n(l.an[0] + (side ? 8.4 * ctx.facing : 4.6) + fo)},0 Q${n(l.an[0] + (side ? 9 * ctx.facing : 5.4) + fo)},-3 ${n(l.an[0] + 4.2 + fo)},-6 Z`, bf, { w: IW }) + `<path d="M${n(l.an[0] - 4 + fo)},-4.6 Q${n(l.an[0] + fo)},-2.4 ${n(l.an[0] + 4 + fo)},-5.6 L${n(l.an[0] + 4.2 + fo)},-6.4 L${n(l.an[0] - 4.2 + fo)},-6.4 Z" fill="${wf}" opacity="0.95"/>`; },
  propsBehind: (ctx) => { const S = ctx.S; if (S.staff === 0) return ""; const sx = S.staffX ?? -23.5; return crozier(sx - (S.staffLean ?? 0) * 0.5, sx + (S.staffLean ?? 0) * 0.5); },
  torso: (ctx) => { const [af, as] = col("white"), [cf, cs] = col("nred"), [gf, gs] = col("gold"), w = ctx.wsc, b = ctx.br; let g = "";
    const alb = [[-137, 9.5 * w], [-135.5, 18.4 * w], [-110, (17.6 + b * 0.4) * w], [-80, 19.4 * w], [-40, 22.6 * w], [-8, 25.8 * w]];
    g += bodyS(alb, 0, af, as, ctx.key, 2);
    const cope = [[-140, 11 * w], [-137.5, 21.6 * w], [-120, (21.4 + b * 0.4) * w], [-80, 25 * w], [-40, 27.6 * w], [-22, 29 * w]];
    if (ctx.kind === "front" || ctx.kind === "3q") {
      const pan = (sg) => { const o = cope.map(([y, v]) => [sg * v, y]), inn = cope.map(([y, v], i) => [sg * (3.6 + (i / 5) * 8.4) * w, y]); return { o, inn }; };
      for (const sg of [-1, 1]) { const { o, inn } = pan(sg), d = ptsD(sample(o, 5)) + " L" + sample(inn, 5).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
        g += shp(d, cf, { w: OW, bb: bbox(o) }); const bw = 6 * w, ib = inn.map(([x, y]) => [x + sg * bw, y]);   // the 6 wide gold band down the front edge
        g += shp(ptsD(sample(inn, 5)) + " L" + sample(ib, 5).reverse().map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z", gf, { w: IW }); }
      g += `<path d="M${n(-21 * w)},-137 Q0,-131 ${n(21 * w)},-137 L${n(21 * w)},-133 Q0,-127 ${n(-21 * w)},-133 Z" fill="${gf}" stroke="${INK}" stroke-width="${IW}"/>`;
      g += `<path d="M${n(-27.6 * w)},-41 Q0,-38 ${n(27.6 * w)},-41" stroke="${cs}" stroke-width="0.7" fill="none"/>`;
    } else g += bodyS(cope, 0, cf, cs, ctx.key, 2) + `<path d="M${n(-21 * w)},-137 Q0,-131 ${n(21 * w)},-137" stroke="${gf}" stroke-width="3" fill="none"/>`;
    return g; },
  mid: (ctx) => { const S = ctx.S; let g = ""; if (S.book === 0) return g;
    if ((S.bookMode ?? "under") === "under") { g += goldBook(15.5, -96, 0, 6).replace("<g", "<g opacity=\"1\""); }
    if (S.chains !== 0) { const f = ctx.A.L.W, u = ctx.A.L.u; for (const o of [-1, 1]) g += ringSvg(f[0] + u[0] * 5 + o * 2.2, f[1] + u[1] * 5 - o * 1.2, o * 20); }
    return g; },
  over: (ctx) => { const S = ctx.S; if (S.book === 0 || S.bookMode !== "open") return ""; return goldBook(S.bookX ?? 13, S.bookY ?? -113, S.bookOpen ?? 1, 0); },
  post: (ctx, toPx) => { const S = ctx.S; if (S.chains === 0) return ""; const f = toPx([ctx.A.L.W[0] + ctx.A.L.u[0] * 5, ctx.A.L.W[1] + ctx.A.L.u[1] * 5]), F = ctx.px2cm(f); let g = "";
    const T = S.chainTo ?? [null, null], tug = S.tug ?? 0;
    [-1, 1].forEach((o, i) => { const tg = T[i] ? ctx.px2cm([T[i].x, T[i].y]) : [F[0] + o * 5, F[1] + 26]; g += chainCm(F[0] + o * 1.4, F[1] + 1, tg[0], tg[1], T[i] ? 6 : 4, T[i] ? 0 : 1); });
    return g; },
  anchors: (ctx, toPx) => ({ fist: toPx([ctx.A.L.W[0] + ctx.A.L.u[0] * 5, ctx.A.L.W[1] + ctx.A.L.u[1] * 5]), staffTop: toPx([(ctx.S.staffX ?? -27) + 5, -196]), bookCentre: toPx([ctx.S.bookX ?? 13, (ctx.S.bookY ?? -113) - 15]) }),
  hairBack: (c) => { if (c.V.kind === "front") return ""; const [gf] = col("gold"), [rf] = col("nred"); return shp(`M${n(-c.rx * 0.2 * c.sg - 3)},${n(-c.ry * 1.05)} L${n(-c.rx * 0.9 * c.sg - 3)},${n(c.ry * 1.9)} L${n(-c.rx * 0.9 * c.sg + 2)},${n(c.ry * 1.9)} L${n(-c.rx * 0.2 * c.sg + 2)},${n(-c.ry * 1.05)} Z`, rf, { w: IW }) + `<path d="M${n(-c.rx * 0.9 * c.sg - 3)},${n(c.ry * 1.9)} h5 v1.4 h-5 Z" fill="${gf}"/>`; },
  hairFront: (c) => { const [wf, ws] = col("white"), [rf, rs] = col("nred"), [gf, gs] = col("gold"), rx = c.rx, ry = c.ry, base = -ry * 1.05, S = c.S; let g = "";
    if (c.V.kind === "front" || c.V.kind === "3q") g += capHair({ rx, ry, fx: c.fx, hl: 0.55 * ry, fill: wf, shade: ws, key: c.V.key, side: 0.35 });
    else if (c.V.kind === "back") g += shp(`M${n(-rx - 0.7)},${n(0.5 * ry)} C${n(-rx * 1.14)},${n(-ry * 1.5)} ${n(rx * 1.14)},${n(-ry * 1.5)} ${n(rx + 0.7)},${n(0.5 * ry)} Q0,${n(0.9 * ry)} ${n(-rx - 0.7)},${n(0.5 * ry)} Z`, wf, { w: 1.0 });
    else g += shp(`M${n(-rx * 0.94 * c.sg)},${n(0.45 * ry)} C${n(-rx * 1.2 * c.sg)},${n(-ry * 1.6)} ${n(rx * 1.2 * c.sg)},${n(-ry * 1.55)} ${n(rx * 0.98 * c.sg)},${n(-0.3 * ry)} Q${n(rx * 0.4 * c.sg)},${n(-0.6 * ry)} ${n(-rx * 0.1 * c.sg)},${n(-0.1 * ry)} Q${n(-rx * 0.6 * c.sg)},${n(0.2 * ry)} ${n(-rx * 0.94 * c.sg)},${n(0.45 * ry)} Z`, wf, { w: 1.0 });
    // the mitre: 32 tall (base at the skull top h 172, tip h 204), 24 wide, gold band at the base, gold cross and titulus
    const mw = 12, mt = base - 32, mb = base + 0.4;
    g += shp(`M${-mw},${n(mb)} Q${n(-mw * 0.92)},${n(base - 16)} 0,${n(mt)} Q${n(mw * 0.92)},${n(base - 16)} ${mw},${n(mb)} Z`, rf, { w: OW, shade: `M${n(c.V.key < 0 ? mw : -mw)},${n(mb)} Q${n((c.V.key < 0 ? 1 : -1) * mw * 0.92)},${n(base - 16)} 0,${n(mt)} L0,${n(mb)} Z`, shadeCol: rs, bb: [-mw, mt, mw, mb] });
    g += `<path d="M${-mw},${n(mb)} L${mw},${n(mb)} L${mw},${n(mb - 4.4)} L${-mw},${n(mb - 4.4)} Z" fill="${gf}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (c.V.kind !== "back") g += `<path d="M0,${n(mb - 4.4)} L0,${n(mt + 3)}" stroke="${gf}" stroke-width="2.2"/><path d="M0,${n(base - 20)} v8 M-3,${n(base - 16.6)} h6" stroke="${gf}" stroke-width="1.7" stroke-linecap="square"/>`;
    // glasses
    if (c.V.kind === "front" || c.V.kind === "3q") { const gy = c.eyeY + 3 * (S.overGlasses ?? 0) + 0.2, lr = 4.6, gg = c.S.glasses === 0 ? "" : `<circle cx="${n(c.xL)}" cy="${n(gy)}" r="${lr}" fill="#dfe9ff" fill-opacity="0.18" stroke="${gf}" stroke-width="0.8"/><circle cx="${n(c.xR)}" cy="${n(gy)}" r="${lr}" fill="#dfe9ff" fill-opacity="0.18" stroke="${gf}" stroke-width="0.8"/><path d="M${n(c.xL + lr)},${n(gy)} Q${n(c.ex)},${n(gy - 1.4)} ${n(c.xR - lr)},${n(gy)}" fill="none" stroke="${gf}" stroke-width="0.7"/><path d="M${n(c.xL - lr)},${n(gy)} L${n(-rx - 0.4)},${n(gy - 0.3)} M${n(c.xR + lr)},${n(gy)} L${n(rx + 0.4)},${n(gy - 0.3)}" stroke="${gf}" stroke-width="0.7"/>`; g += gg; }
    return g; },
  faceBelow: (c) => { const [wf, ws] = col("white"), rx = c.rx, ry = c.ry; if (c.V.kind === "back") return "";
    if (c.V.kind === "side") { const sg = c.sg; return shp(`M${n(-rx * 0.5 * sg)},${n(0.1 * ry)} Q${n(rx * 0.7 * sg)},${n(0.3 * ry)} ${n(rx * 1.0 * sg)},${n(0.52 * ry)} Q${n(rx * 1.0 * sg)},${n(ry + 8)} ${n(rx * 0.3 * sg)},${n(ry + 22)} Q${n(-rx * 0.5 * sg)},${n(ry + 8)} ${n(-rx * 0.9 * sg)},${n(0.3 * ry)} Z`, wf, { w: OW }); }
    const fxx = c.fx * rx * 0.4;
    return shp(`M${n(-rx * 0.99)},${n(0.05 * ry)} Q${n(-rx * 1.04)},${n(0.9 * ry)} ${n(-rx * 0.6)},${n(ry + 8)} Q${n(-rx * 0.3 + fxx)},${n(ry + 18)} ${n(fxx)},${n(ry + 22)} Q${n(rx * 0.3 + fxx)},${n(ry + 18)} ${n(rx * 0.6)},${n(ry + 8)} Q${n(rx * 1.04)},${n(0.9 * ry)} ${n(rx * 0.99)},${n(0.05 * ry)} Q${n(rx * 0.7)},${n(0.42 * ry)} ${n(fxx)},${n(0.46 * ry)} Q${n(-rx * 0.7)},${n(0.42 * ry)} ${n(-rx * 0.99)},${n(0.05 * ry)} Z`, wf, { w: OW, shade: `M${n(c.V.key < 0 ? rx : -rx)},${n(0.3 * ry)} Q${n((c.V.key < 0 ? 1 : -1) * rx * 0.6)},${n(ry + 8)} ${n(fxx)},${n(ry + 22)} Q${n((c.V.key < 0 ? 1 : -1) * rx * 0.2)},${n(ry + 6)} ${n((c.V.key < 0 ? 1 : -1) * rx * 0.5)},${n(0.3 * ry)} Z`, shadeCol: ws }); },
  faceExtra: (c) => { const [wf, ws] = col("white"), lift = (c.S.talk ?? 0) * 0.8; let g = "";
    for (const sg of [-1, 1]) { const x = (sg < 0 ? c.xL : c.xR) + sg * (sg < 0 ? c.wL : c.wR) * 0.95; g += `<path d="M${n(x)},${n(c.eyeY + 0.2)} l${n(sg * 1.8)},-0.7 M${n(x)},${n(c.eyeY + 1.2)} l${n(sg * 1.9)},0.3 M${n(x)},${n(c.eyeY + 2.2)} l${n(sg * 1.6)},1.2" stroke="${mix(c.skS, INK, 0.4)}" stroke-width="0.4" fill="none"/>`; }
    const mx = c.ex, my = c.mY - 1.1 - lift; g += shp(`M${n(mx - 6.6)},${n(my + 0.8)} Q${n(mx - 3)},${n(my - 1.8)} ${n(mx)},${n(my - 0.4)} Q${n(mx + 3)},${n(my - 1.8)} ${n(mx + 6.6)},${n(my + 0.8)} Q${n(mx + 3)},${n(my + 1.8)} ${n(mx)},${n(my + 1.1)} Q${n(mx - 3)},${n(my + 1.8)} ${n(mx - 6.6)},${n(my + 0.8)} Z`, wf, { w: 0.7 });   // the moustache is its own shape; talk lifts it 0.8
    return g; },
  poses: {
    stand: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-22.5, -97], holding: 1 }, armL: { pose: "H2", to: [22, -100], holding: 1 } }),
    door: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-22.5, -97], holding: 1 }, armL: { pose: "H2", to: [22, -100], holding: 1 } }),
    fist: () => ({ staff: 0, book: 1, bookMode: "under", armR: { pose: "H1" }, armL: { pose: "H2", to: [24, -103, 8], holding: 1 } }),
    fistTug: () => ({ staff: 0, book: 1, bookMode: "under", tug: 1, armR: { pose: "H1" }, armL: { pose: "H2", to: [20, -92, 8], holding: 1 } }),
    wink: () => ({ staff: 1, book: 1, wink: 1, winkSide: -1, headTilt: 6, armR: { pose: "H2", to: [-22.5, -97], holding: 1 }, armL: { pose: "H2", to: [20, -92, 8], holding: 1 } }),
    book: () => ({ staff: 1, staffX: -28, staffLean: 1.5, book: 1, bookMode: "open", bookOpen: 1, bookX: 15, bookY: -112, overGlasses: 1, headNod: 14, lookY: -0.8, headTilt: 0, armL: { pose: "H4", to: [11, -108, 5] }, armR: { pose: "H7", to: [18, -127, 6], holding: 1 }, chains: 0 }),
    final: () => ({ staff: 1, book: 1, bookMode: "under", armR: { pose: "H2", to: [-22.5, -97], holding: 1 }, armL: { pose: "H2", to: [22, -100], holding: 1 } }),
  },
};
const ankle0 = () => 8;
NIKO.legsHidden = null;
export const nikolaus = (st = {}, t = 0) => figure(NIKO, st, t);

// ---------------------------------------------------------------- the two COSTUME Krampuses (village men in sheepskin + wooden masks)
const MASK_O = [[-12, -14], [-6, -16.6], [0, -17], [6, -16.6], [12, -14], [13.5, -3], [10, 9], [5, 17], [-5, 17], [-10, 9], [-13.5, -3]];
function furScallops(clipD, bb, shadeCol, step = 2.7) {
  const id = uid("fu"); let g = `<clipPath id="${id}"><path d="${clipD}"/></clipPath><g clip-path="url(#${id})" fill="none" stroke="${shadeCol}" stroke-width="0.45" opacity="0.9">`;
  let r = 0; for (let y = bb[1] + 1.5; y < bb[3] + 2; y += 2.3, r++) { let d = ""; for (let x = bb[0] + (r % 2 ? step / 2 : 0); x < bb[2] + 1; x += step) d += `M${n(x)},${n(y)} a${n(step / 2)},${n(step / 2)} 0 0 0 ${n(step)},0 `; g += `<path d="${d}"/>`; }
  return g + "</g>";
}
function cowbell(x, y, ang) {   // brass, 14 tall x 11 wide, hangs from (x, y)
  const [bf, bs] = col("brass");
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(ang)})"><path d="M-1.4,0 L-1.4,1.6 M1.4,0 L1.4,1.6" stroke="${col("leather")[0]}" stroke-width="1.2"/>` + shp(`M-2.6,1.6 L2.6,1.6 L3.6,10 Q5.6,12 5.5,14 L-5.5,14 Q-5.6,12 -3.6,10 Z`, bf, { w: IW, shade: `M1.4,1.6 L2.6,1.6 L3.6,10 Q5.6,12 5.5,14 L2.4,14 Z`, shadeCol: bs }) + `<path d="M-5.5,13.8 L5.5,13.8" stroke="${INK}" stroke-width="0.6"/>` + dot(0, 14.4, 1.2, bs) + `</g>`;
}
function birchRod9(x, y, ang) {   // 9 twigs, 70 long, tied at (x, y) pointing up
  const [bf, bs] = col("birch"); let g = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(ang)})">`;
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 2.6 * D, Lg = 70 - Math.abs(i - 4) * 1.5, ex = Math.sin(a) * Lg, ey = -Math.cos(a) * Lg, b = (hash(i * 3) - 0.5) * 4;
    g += `<path d="M0,0 Q${n(ex * 0.5 + b)},${n(ey * 0.5)} ${n(ex)},${n(ey)}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M0,0 Q${n(ex * 0.5 + b)},${n(ey * 0.5)} ${n(ex)},${n(ey)}" fill="none" stroke="${bf}" stroke-width="0.9" stroke-linecap="round"/><path d="M${n(ex)},${n(ey)} l${n((hash(i) - 0.5) * 3)},-4" stroke="${bf}" stroke-width="0.6"/>`; }
  return g + `<rect x="-2.2" y="-6" width="4.4" height="4" fill="${col("tongue")[0]}" stroke="${INK}" stroke-width="0.6"/></g>`;
}
function basket(x, y, shake, t) {   // honey wicker, 40 wide at the rim, 34 deep, empty; origin = rim centre
  const [wf, ws] = col("wicker"), o = shake * 3 * Math.sin(2 * Math.PI * 4 * t);
  let g = `<g transform="translate(${n(x + o)},${n(y)})">`;
  g += shp(`M-20,0 L-14,34 Q0,37 14,34 L20,0 Z`, wf, { w: OW, shade: `M20,0 L14,34 Q8,35.5 4,36 L10,0 Z`, shadeCol: ws });
  g += `<clipPath id="${uid("bk")}"/>`;
  for (let r = 1; r < 8; r++) g += `<path d="M${n(-20 + r * 0.7)},${n(r * 4.2)} Q0,${n(r * 4.2 + 2)} ${n(20 - r * 0.7)},${n(r * 4.2)}" fill="none" stroke="${r % 2 ? ws : mix(wf, "#ffffff", 0.3)}" stroke-width="0.9"/>`;
  for (let c = -4; c <= 4; c++) g += `<path d="M${n(c * 4.4)},2 L${n(c * 3.2)},34" stroke="${ws}" stroke-width="0.4" opacity="0.7"/>`;
  g += ell(0, 0, 20, 4.6, mix(wf, "#000000", 0.2), { w: OW }) + ell(0, 0.4, 17.8, 3.3, "#3a2410", { w: 0.5 }) + `<path d="M-20,0 A20,4.6 0 0 0 20,0" fill="none" stroke="${mix(wf, "#ffffff", 0.2)}" stroke-width="1.6"/>`;
  return g + `</g>`;
}
function mkCostume(which) {
  const A = which === "A", suit = A ? "suitA" : "suitB", mask = A ? "maskA" : "maskB", C = {
    id: A ? "costumeA" : "costumeB", h: A ? 178 : 170, collar: A ? 145 : 138, shW: A ? 54 : 58, hip: A ? 91 : 85, hipX: A ? 7.2 : 8.6, ua: 30, fa: 29, hw: 12, armW: A ? [4.4, 3.7, 3.3] : [5, 4.3, 3.8], rx: 10.5, ry: 13.4, ew: 2.6, eh: 2.2, neckW: 8, shDrop: 6, ankle: 7, breathAmp: 0.4, breathT: 3.2, hairRole: "hairP", iris: "#3a2a22", kneeFwd: 3, mw: 2.2, mask, suit, noEars: false,
    defaults: { armL: { pose: "H1" }, armR: { pose: "H1" } },
    sleeve: () => col(suit), cuffCol: () => col(suit)[1], handSkin: () => col(suit),
    legSvg: (ctx, l) => { const [f, s] = col(suit), side = ctx.kind === "side", fo = side ? ctx.facing * 3.4 : l.sg * 0.4, sc = l.lead ? 1.25 : 1; let g = "";
      if (A) { const [jf, js] = col("jeans"), [sn] = col("sneak"), [mg] = col("stripe");
        g += tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 6]], [6, 5.2, 4.6], f, s, ctx.key, { caps: [1, 0] }) + tubeS([[l.an[0], l.an[1] - 6.6], [l.an[0], l.an[1] - 1.2]], [3.8, 3.6], jf, js, ctx.key, { caps: [0, 0] });
        g += `<g transform="translate(${n(l.an[0] + fo)},0) scale(${sc})">` + shp(`M-4.6,${n(l.an[1] - 1.2 + 0)} Q-5.2,0 -2,0 L${side ? 9 * ctx.facing : 5.4},0 Q${side ? 10 * ctx.facing : 6.2},-3.2 4.6,${n(l.an[1] - 1.2)} Z`, sn, { w: IW }) + [0, 1, 2].map((i) => `<path d="M${n(-4 + i * 0.1)},${n(-1.2 - i * 1.3)} l2.2,${n(-1.1)}" stroke="${mg}" stroke-width="0.8"/>`).join("") + `<path d="M-2.2,${n(l.an[1] - 0.4)} l1.4,1.2 l1.6,-1.2" stroke="${INK}" stroke-width="0.45" fill="none"/>` + (l.sg === 1 ? `<path d="M1,${n(l.an[1] - 0.4)} q2.6,1.4 2.2,4 q-0.2,1.6 -1.6,2" stroke="${sn}" stroke-width="0.9" fill="none"/><circle cx="1.6" cy="${n(l.an[1] + 6.4)}" r="0.7" fill="#9bb0d8"/>` : "") + `</g>`;
      } else { const [bf, bs] = col("boot");
        g += tubeS([l.hp, l.kn, [l.an[0], l.an[1] - 4]], [7, 6.2, 5.4], f, s, ctx.key, { caps: [1, 0] });
        g += `<g transform="translate(${n(l.an[0] + fo)},0)">` + shp(`M-5.4,${n(l.an[1] - 4)} Q-6,0 -2.4,0 L${side ? 9.6 * ctx.facing : 6},0 Q${side ? 10.4 * ctx.facing : 6.8},-3 5.4,${n(l.an[1] - 4)} Z`, bf, { w: IW }) + `</g>`; }
      return g; },
    back: (ctx) => ctx.S.rod !== 0 && A ? "" : "",
    torso: (ctx) => { const [f, s] = col(suit), w = ctx.wsc, b = ctx.br, [lf, ls] = col("leather"), [br] = col("brass"); let g = "";
      const prof = A ? [[-143, 11 * w], [-141, 26.8 * w], [-126, (22.6 + b * 0.3) * w], [-108, 17.8 * w], [-92, 19 * w]] : [[-136, 12 * w], [-134, 28.8 * w], [-118, (27.6 + b * 0.4) * w], [-100, 26.6 * w], [-86, 25.6 * w]];
      const bd = body(prof, 0, ctx.key, 1.5); g += shp(bd.d, f, { shade: bd.shade, shadeCol: s, bb: bd.bb, w: OW }) + furScallops(bd.d, bd.bb, mix(s, INK, 0.25));
      const by = A ? -100 : -96, bwid = (A ? 18.4 : 26.2) * w;
      g += `<path d="M${n(-bwid)},${by} Q0,${by + 1.2} ${n(bwid)},${by} L${n(bwid)},${by + 9} Q0,${by + 10.2} ${n(-bwid)},${by + 9} Z" fill="${lf}" stroke="${INK}" stroke-width="${IW}"/>`;   // the 9 cm belt
      if (ctx.kind === "front" || ctx.kind === "3q") g += `<rect x="-2.2" y="${by + 2}" width="4.4" height="5.4" rx="0.6" fill="${br}" stroke="${INK}" stroke-width="0.5"/><rect x="-1" y="${by + 3.2}" width="2" height="3" fill="none" stroke="${INK}" stroke-width="0.4"/>`;
      if (ctx.kind === "back") g += `<path d="M0,${A ? -141 : -134} L0,${by}" stroke="${INK}" stroke-width="0.7"/><rect x="-0.9" y="${A ? -139 : -132}" width="1.8" height="3" fill="${br}" stroke="${INK}" stroke-width="0.4"/>`;
      const ang = 30 * (ctx.S.lunge ?? 0) + (ctx.S.bellSwing ?? 0) * 18 * Math.sin(2 * Math.PI * 2 * ctx.t) * (1 - (ctx.S.freeze ?? 0)), bxo = (A ? 11 : 15) * w;
      if (ctx.kind !== "side") { g += cowbell(-bxo, by + 9.2, -ang) + cowbell(bxo, by + 9.2, ang); } else g += cowbell(0, by + 9.2, ang * ctx.facing);
      // dog collar + striped scarf at the neck
      const ride = ctx.S.collarRide ?? 0, cy = -C.collar + 0.6 - ride, [r1] = col("tongue"), [r2] = col("pipe");
      g += `<path d="M${n(-5.6 * Math.max(0.6, w))},${n(cy - 2)} L${n(5.6 * Math.max(0.6, w))},${n(cy - 2)} L${n(5.6 * Math.max(0.6, w))},${n(cy + 1.6)} Q0,${n(cy + 3)} ${n(-5.6 * Math.max(0.6, w))},${n(cy + 1.6)} Z" fill="${lf}" stroke="${INK}" stroke-width="${IW}"/>`;
      const scy = cy - 2; g += `<path d="M${n(-5.8 * Math.max(0.6, w))},${n(scy - 2.4)} L${n(5.8 * Math.max(0.6, w))},${n(scy - 2.4)} L${n(5.8 * Math.max(0.6, w))},${n(scy)} L${n(-5.8 * Math.max(0.6, w))},${n(scy)} Z" fill="${r2}" stroke="${INK}" stroke-width="${IW}"/>` + [-3.6, -1.2, 1.2, 3.6].map((x, i) => `<rect x="${n(x * Math.max(0.6, w) - 0.5)}" y="${n(scy - 2.4)}" width="1.1" height="2.4" fill="${i % 2 ? r1 : r2}"/>`).join("");
      if (ctx.kind === "front" || ctx.kind === "3q") g += `<rect x="-1.4" y="${n(cy - 1.8)}" width="2.8" height="3" rx="0.4" fill="${br}" stroke="${INK}" stroke-width="0.4"/><circle cx="0" cy="${n(cy + 3.3)}" r="1.5" fill="none" stroke="${br}" stroke-width="0.8"/>`;
      return g; },
    propsBehind: (ctx) => { const S = ctx.S; if (S.tool === 0) return ""; const sp = S.armR ?? {}, to = sp.to ?? [-(C.shW / 2 + 0.4), -C.collar + 6 + 0.97 * (C.ua + C.fa)];
      if (A) return birchRod9(to[0] * ctx.cl + (sp.to ? 0 : 0), to[1] + 5, S.rodAng ?? -4);
      return S.basket === 0 || S.shake ? "" : basket(S.basketX ?? to[0] * 0, S.basketY ?? to[1] + 8, 0, ctx.t); },
    mid: (ctx) => !A && ctx.S.shake ? basket(ctx.S.basketX ?? 0, ctx.S.basketY ?? -102, ctx.S.shake, ctx.t) : "",
    hairBack: (c) => { const [f, s] = col(suit), id = uid("hd"); const d = `M-15.4,6 C-17,-12 -9,-22 0,-22.4 C9,-22 17,-12 15.4,6 C14,14 9,17.6 0,18 C-9,17.6 -14,14 -15.4,6 Z`;
      return shp(d, f, { w: OW }) + furScallops(d, [-17, -23, 17, 18], mix(s, INK, 0.25)); },
    hairFront: (c) => { const [hf, hs] = col("hairP"), S = c.S, up = S.maskUp ?? 0; let g = "";
      const hyHead = -(C.h - 1.05 * C.ry), my = -(C.collar + 19) - hyHead;
      if (c.V.kind === "back") { const [f, s] = col(suit); const d = `M-15.4,6 C-17,-12 -9,-22 0,-22.4 C9,-22 17,-12 15.4,6 C14,14 9,17.6 0,18 C-9,17.6 -14,14 -15.4,6 Z`; g += shp(d, f, { w: OW }) + furScallops(d, [-17, -23, 17, 18], mix(s, INK, 0.25)); }
      if (c.V.kind === "front" || c.V.kind === "3q") g += capHair({ rx: c.rx, ry: c.ry, fx: c.fx, hl: 0.76 * c.ry, fill: hf, shade: hs, key: c.V.key });
      return g + maskSvg(C, c, my, up); },
    faceBelow: (c) => A ? "" : "",
    armOver: (ctx, sg, a) => { const [lf] = col("leather"); let g = ""; for (const o of [-1, 0, 1]) { const px = -a.u[1] * o * C.hw * 0.27, py = a.u[0] * o * C.hw * 0.27, tx = a.W[0] + a.u[0] * C.hw * 1.0 + px, ty = a.W[1] + a.u[1] * C.hw * 1.0 + py; g += `<ellipse cx="${n(tx)}" cy="${n(ty)}" rx="1.1" ry="1.7" transform="rotate(${n(Math.atan2(a.u[0], -a.u[1]) / D)} ${n(tx)} ${n(ty)})" fill="${lf}" stroke="${INK}" stroke-width="0.4"/>`; } return g; },
    anchors: (ctx, toPx) => ({ collar: toPx([0, -C.collar + 3.3 - (ctx.S.collarRide ?? 0)]), maskCentre: toPx([0, -(C.collar + 19)]), eyeL: toPx([-4.5, -(C.collar + 19) - 3.6]), eyeR: toPx([4.5, -(C.collar + 19) - 3.6]), fist: toPx(ctx.A.L.W), fistR: toPx(ctx.A.R.W) }),
    poses: {
      stand: () => ({}),
      lunge: () => ({ stance: "lunge", leadSide: -1, lean: 25, lunge: 1, armL: { pose: "H4", to: [32, -172, 16] }, armR: { pose: "H4", to: [-30, -176, 16] }, tool: 0 }),
      tug: () => ({ lean: -6, collarRide: 3, freeze: 1, armL: { pose: "H2", to: [20, -105, 8] }, armR: { pose: "H2", to: [-20, -105, 8] }, tool: 0 }),
      shake: (st, t) => ({ lean: 40, shake: 1, armL: { pose: "H3", to: [19, -100, 14], holding: 1 }, armR: { pose: "H3", to: [-19, -100, 14], holding: 1 }, basketX: 0, basketY: -100, view: "3q" }),
      maskUp: () => ({ maskUp: 1, tool: A ? 1 : 0, armR: { pose: "H2", to: [-27, -92], holding: 1 } }),
    },
  };
  if (A) C.defaults = { armR: { pose: "H2", to: [-27, -92], holding: 1 }, armL: { pose: "H1" }, tool: 1 }; else C.defaults = { armR: { pose: "H2", to: [-30, -92], holding: 1 }, armL: { pose: "H1" }, tool: 1, basketX: -30, basketY: -90 };
  return C;
}
function maskSvg(C, c, my, up) {
  const S = c.S, [mf, ms] = col(C.mask), [hf, hs] = col("horn"), [br] = col("brass"), [lf] = col("leather"), [tg] = col("tongue"), kind = c.V.kind, fx = c.fx, sg = c.sg, mid = mix(mf, ms, 0.4);
  const k = kind === "3q" || (kind === "front" && Math.abs(fx) > 0.05) ? 1 - 0.28 * Math.abs(fx) : 1, xo = fx * 3;
  const freeze = S.freeze ?? 0, flap = (S.tongueFlap ?? 0.3) * (1 - freeze), tAng = flap * 22 * Math.sin(2 * Math.PI * 2 * c.tm), look = S.eyesIn ?? 0, bl = S.blink ?? 0;
  let g = `<g transform="translate(0,${n(my - up * 17)}) rotate(${n(-14 * up)} 0 17)">`;
  const horn = (s1) => { const pts = [[s1 * 8, -14], [s1 * 15, -24], [s1 * 14.4, -34], [s1 * 10.6, -40]]; let h = tubeS(pts, [2.5, 2.0, 1.2, 0.2], hf, hs, c.V.key, { caps: [1, 1] }); for (const u of [0.25, 0.5, 0.75]) { const q = sample(pts, 6)[Math.round(u * 18)]; h += `<path d="M${n(q[0] - 1.8)},${n(q[1])} l3.6,0" stroke="${hs}" stroke-width="0.5"/>`; } return h + dot(s1 * 8.4, -13.2, 0.9, br) + `<circle cx="${n(s1 * 8.4)}" cy="-13.2" r="0.9" fill="none" stroke="${INK}" stroke-width="0.35"/>`; };
  if (kind === "back") { g += horn(-1) + horn(1) + `<path d="M-13.4,-5 L13.4,-5 L13.4,-2 L-13.4,-2 Z" fill="${lf}" stroke="${INK}" stroke-width="0.6"/><rect x="-1.6" y="-5.6" width="3.2" height="4.2" fill="${br}" stroke="${INK}" stroke-width="0.5"/>`; return g + `</g>`; }
  if (kind === "side") {
    const P = [[-9, -15], [1, -17.5], [6, -14], [7.5, -8], [11, 2], [7, 4.6], [8, 9], [5, 17], [-8, 17]].map(([x, y]) => [x * sg, y]);
    g += `<path d="${ptsD(P, true)}" transform="translate(${n(-sg * 0.5)},1)" fill="#0e0818" opacity="0.4"/>` + horn(-sg * 0.5).replace(/-?\d+\.?\d*,/, (m) => m);
    g += `<path d="M${n(-3 * sg)},-5 l${n(-2.2 * sg)},0 M${n(-3 * sg)},3 l${n(-2.2 * sg)},0" stroke="${lf}" stroke-width="2.5"/>` + shp(ptsD(P, true), mf, { w: OW, shade: ptsD([P[0], P[1], P[2], P[8]], true), shadeCol: ms });
    g += `<circle cx="${n(3.2 * sg)}" cy="-4" r="1.6" fill="#0e0818" stroke="${INK}" stroke-width="0.5"/><ellipse cx="${n(3.4 * sg)}" cy="-4" rx="1.1" ry="0.8" fill="#f3ede6"/><circle cx="${n(3.6 * sg)}" cy="-4" r="0.5" fill="#3a2a22"/>`;
    g += `<path d="M${n(6.8 * sg)},9.2 l${n(-3.4 * sg)},-0.3 l0,1.6 l${n(3.2 * sg)},0.3 Z" fill="#2a0f18"/>`;
    g += `<g transform="translate(${n(5 * sg)},9.6) rotate(${n(tAng)})"><rect x="-1.1" y="0" width="2.2" height="14" rx="1" fill="${tg}" stroke="${INK}" stroke-width="0.5"/><circle r="0.6" fill="${br}"/></g>`;
    return g + `</g>`;
  }
  const O = MASK_O.map(([x, y]) => [x * k + xo, y]), cid = uid("mk"), tx = (x) => x * k + xo, poly = (pts) => ptsD(pts.map(([x, y]) => [tx(x), y]), true);
  g += `<path d="${ptsD(O, true)}" transform="translate(0.7,1.1)" fill="#0e0818" opacity="0.45"/>`;   // the 3 cm gap: a dark shadow under the standing-off mask
  for (const s1 of [-1, 1]) g += `<path d="M${n(tx(s1 * 13.2))},-6.5 L${n(tx(s1 * 17.4))},-6 L${n(tx(s1 * 17.4))},-3.6 L${n(tx(s1 * 13.2))},-4 Z M${n(tx(s1 * 12))},2 L${n(tx(s1 * 16.6))},3 L${n(tx(s1 * 16.6))},5.4 L${n(tx(s1 * 12))},4.4 Z" fill="${lf}" stroke="${INK}" stroke-width="0.5"/>`;   // the two 2.5 straps to the buckle behind the hood
  g += horn(-1).replace(/transform="[^"]*"/, "") + horn(1);
  g += `<clipPath id="${cid}"><path d="${ptsD(O, true)}"/></clipPath><path d="${ptsD(O, true)}" fill="${mf}"/><g clip-path="url(#${cid})" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round">`;
  g += `<path d="${poly([[-14, -8], [-3.2, -6.5], [-3.2, 4.6], [-6, 9], [-14, 9]])}" fill="${ms}"/><path d="${poly([[14, -8], [3.2, -6.5], [3.2, 4.6], [6, 9], [14, 9]])}" fill="${mid}"/><path d="${poly([[-3.2, -8], [3.2, -8], [3.2, 4.6], [-3.2, 4.6]])}" fill="${mf}"/>`;
  g += `<path d="${poly([[-14, 4.8], [14, 4.8], [14, 11], [-14, 11]])}" fill="${mid}"/><path d="${poly([[-14, 11], [14, 11], [14, 18], [-14, 18]])}" fill="${ms}"/></g>`;
  g += `<path d="${ptsD(O, true)}" fill="none" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  g += `<path d="${poly([[5, -15.6], [8, -14.4], [11.4, -4], [9.4, -4]])}" fill="#fff" opacity="0.6"/>`;   // the one white gloss stripe
  g += `<path d="M${n(tx(-9.4))},-6.6 Q${n(tx(-5))},-9 ${n(tx(-1.2))},-6.4 M${n(tx(9.4))},-6.6 Q${n(tx(5))},-9 ${n(tx(1.2))},-6.4" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`;
  g += `<path d="M${n(tx(-2))},3.2 l${n(-0.4 * k)},1 M${n(tx(2))},3.2 l${n(0.4 * k)},1" stroke="${INK}" stroke-width="0.7"/>`;
  for (const s1 of [-1, 1]) { const ex = tx(s1 * 4.5), ey = -3.6, hid = uid("eh");   // eye holes 3.2 across, 9 apart; inside, in shadow, a man's eye
    g += `<clipPath id="${hid}"><circle cx="${n(ex)}" cy="${ey}" r="1.6"/></clipPath><circle cx="${n(ex)}" cy="${ey}" r="1.6" fill="#0e0818" stroke="${INK}" stroke-width="0.6"/><g clip-path="url(#${hid})"><ellipse cx="${n(ex)}" cy="${ey}" rx="1.35" ry="${n(0.95 * (1 - bl))}" fill="#d9d2cc"/><circle cx="${n(ex + look * 0.5)}" cy="${ey + 0.05}" r="${n(0.62 * (1 - bl * 0.8))}" fill="#3a2a22"/><circle cx="${n(ex + look * 0.5 + 0.2)}" cy="${n(ey - 0.2)}" r="0.2" fill="#fff"/><rect x="${n(ex - 2)}" y="${n(ey - 2)}" width="4" height="${n(2 * bl + 0.01)}" fill="#1a1020"/></g>`; }
  // painted zigzag teeth
  const mw = 8.6; let tz = `<path d="M${n(tx(-mw))},5.6 L${n(tx(mw))},5.6 L${n(tx(mw))},10.4 L${n(tx(-mw))},10.4 Z" fill="#2a0f18" stroke="${INK}" stroke-width="0.5"/>`;
  for (let i = 0; i < 6; i++) tz += `<path d="M${n(tx(-mw + i * (2 * mw / 6)))},5.6 L${n(tx(-mw + (i + 0.5) * (2 * mw / 6)))},8.2 L${n(tx(-mw + (i + 1) * (2 * mw / 6)))},5.6 Z" fill="#efe6c8"/>`;
  for (let i = 0; i < 5; i++) tz += `<path d="M${n(tx(-mw + 0.7 + i * (2 * mw - 1.4) / 5))},10.4 L${n(tx(-mw + 0.7 + (i + 0.5) * (2 * mw - 1.4) / 5))},8 L${n(tx(-mw + 0.7 + (i + 1) * (2 * mw - 1.4) / 5))},10.4 Z" fill="#efe6c8"/>`;
  g += tz + `<g transform="translate(${n(tx(0))},9.8) rotate(${n(tAng)})"><path d="M-1.8,0 L1.8,0 L1.8,12.6 Q0,14.6 -1.8,12.6 Z" fill="${tg}" stroke="${INK}" stroke-width="0.5"/><circle cx="0" cy="0.9" r="0.7" fill="${br}" stroke="${INK}" stroke-width="0.3"/></g>`;
  return g + `</g>`;
}
const CA = mkCostume("A"), CB = mkCostume("B");
export const costumeA = (st = {}, t = 0) => figure(CA, st, t);
export const costumeB = (st = {}, t = 0) => figure(CB, st, t);
export const CAST = { resi, fini, papa, mama, nikolaus, costumeA, costumeB };

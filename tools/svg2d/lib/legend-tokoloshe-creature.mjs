// The Tokoloshe: THE CREATURE (T4 round 3, Opus, 4 Dec 2026), prefix TC. Code-drawn SVG: a small 2.5D bone rig (spine sections, 2-bone limbs, a flat wedge
// head) projected per view, every part drawn as hand-cut union shapes with ink, shade, tone patches and a moon / lamp rim. Deterministic (hash seeds + t only).
// Spec: storyboards/series/legend/tokoloshe/CREATURE-BRIEF.md v2 + SOL-BUILD-PROMPTS-R2.md 1-4 + director limb answer (arms 11 + 15 + hand 12 u, legs 13 + 16 + foot 8 u).
// Every colour is LK.M (legend-tokoloshe-look.mjs) or a mix of two M keys; no hex here. A RIVER animal (eel, otter, toad, deep-water fish), never a person:
// no nose, lips, brows, chin, ears, whiskers, tongue. Hands = fans: 3 hooked black claw lobes + thumb, one web with 2 torn notches.
//
// USAGE   import * as TC from "./legend-tokoloshe-creature.mjs";   LK.mood(threat) FIRST, TC.resetIds() once per svg (clip ids). u = 1 cm of the creature, px = screen.
//   TC.body(pose, o, t)  full figure -> svg. pose: "crouch" (default stalk, mouth shut, throat pulse) | "hiss" (17: head drops 2 u + pushes 3 u, jaw 30 deg, gills flare,
//        spikes lift) | "drip" (16: crouched, soaked) | "reach" (18: near arm long to the floor ahead, lobes one blade) | "stareup" (21: head up at a bed, top 36 u)
//        | "grip" (22: both hands hooked on a brick ahead, leaning back) | "drag" (24 / 22 jerk: leaning far back, near hand slipping) | "climb" (19: up her low corner,
//        hands hooked at 73 u, shriek) | "jump" (3, 20: in the air, arms thrown up, near hand slapped flat) | "bedclimb" (25: hauling onto the bed, near leg still
//        over the edge) | "frozen" (27: dead still, head tracking up, pupils swell, no breath) | "leap" (29: flat leap, arms first, tail streaming: the hook)
//        o { x, y   screen px of the FLOOR point under the shoulder-blade tips (model origin)
//            k      px per u (3/4 full figure 11 = 484 px hump; hero ~20 + persp)      view "q3" (true 3/4, default) | "side" | "front" | "back"   yaw (deg, overrides view)
//            facing -1 nose to screen-left (default) | 1 nose right (the right flank shows; the rotted patch is on the LEFT flank)   pitch (camera looks down, deg)
//            persp  camera distance in u (0 = flat; hero 17 uses ~70: the head near the lens grows)   vis 0..1 (0 = only drips; < .2 glints: eyes, claw tips;
//            .2-.55 dark silhouette; > .55 colour)   wet 0..1 (drips, beads)   mouth 0 shut | .3 hiss | 1 gape (overrides the pose)   flare 0..1 (gills)
//            light -1 (light from screen-left, default) | 1   rim "moon" (default) | "lamp" | "none"   lamp 0..1 (amber through web, pouch, jaw-corner skin)
//            look [dx, dy] deg (head turn / nod on top of the pose)   pupil 0..1 (27: pinpoint -> 60 %)   gulp -1 off | 0..1 (4: the stone lump down the pouch)
//            tilt / lift / dx (deg / u / u: move the whole body; poses set them)   floor (u, default 0: the floor height the tail and drips land on)
//            hands { n: {...}, f: {...} } / feet: per-limb overrides { w: [x,y,z] wrist/ankle target, world: true (target in floor coords), spread, curl, dir }
//            owner "tok" (armcheck / handcheck names)   shadow true (contact shadow on the floor) }
//        t seconds: breath 1.4 Hz (ribs 0.6 u, throat pouch), drips (one drop each 0.4-0.7 s per source), weed swings 4 frames late, blink every 3.5 s.
//        Model: origin = floor under the blade tips; x toward the tail, y up, z = its left. Crouch: blades 40 u, hump 44, head top ~30, eyes ~26, nose to tail
//        root 74, tail 36 (flat, ragged fin). Logs logArm + logHand once per arm and hand drawn (owner + ".arm.near" / ".arm.far").
//   TC.measure(pose, o, t) -> { box [x0,y0,x1,y1], reedTip [x,y], low (lowest web / claw y), hero (low - reedTip y), headW, eyes [[x,y],[x,y]], hands [[x,y]...] } px.
//   TC.hand(c, st, t)    one hand alone. c { x, y } = the WRIST px. st { k (px/u; frame 0 21 = 252 px), rot (deg, 0 = fingers screen-right, 90 = down), spread 0..1 (0 = one
//        blade, .5 open, 1 slapped flat), curl 0..1 (claws hook; 1 = pressed on a hand), hk 1 | -1 (side the claws curl to on screen), th 1 | -1 (thumb side), arm0 true
//        (frame-0 skin), lamp 0..1, glint 0..1 (moon cut on the claws), vis, reveal 0..1 (wrist -> claw tips: the shot-4 fade), view "top" (from above: claws short,
//        web folded: shot 26), owner, noLog }.  Wrist -> middle claw tip = 12 u.  TC.handTip(c, st) -> [x, y] of the middle claw tip.
//   TC.hands(c, st, t)   shot 26: TC.hand view "top", curl 1: covers her three finger lobes, claws resting and denting her skin, never piercing.
//   TC.arm0(c, st, t)    frame 0 reaching arm from the black (1, 2). c = emergence px (ref 228,1698). st { k 21, pts [[dx,dy] elbow, [dx,dy] wrist] from c, rot (hand, -62),
//        spread .5, curl .3, vis, glint 1, spikes 5, weed 2, beads 3, owner } -> emergence 80 px, elbow 72 -> wrist 36 px, bony elbow knob, hand 12 u * k.
//        TC.arm0Measure(c, st) -> { armPx (emergence -> elbow -> wrist -> claw tip), reachPx (emergence -> highest claw tip), handPx }.
//   TC.eyes(c, st, t)    the eye pair in the dark (2, 7, 27). c = centre between the eyes. st { gap 330, disc 44 (px), socket 88, pupil 0..1, vis, look [dx,dy] px, blink, halo .25 }
//   TC.head(c, st, t)    head close-up (hinge at c): the rig's own head + neck stub. st { k 28, mouth 0 | .3 | 1, flare, gulp, lamp, yaw (deg, 22 = a hair of 3/4 so both
//        eyes read; 0 pure side), facing -1, vis, eye, wet, owner }
//   TC.prints(st, t)     wet prints (8, 10, 14): st { pts [[x, y, deg]] heel centres + travel direction, k (px/u; print 11 x 9 u), squash (floor foreshortening .5), born [t]
//        (bright rim 4 frames after), drag true (tail drag line) }: heel oval, web fan, 3 claw nicks 2 u ahead, toes out 20 deg, 2-3 drip dots. Never a child's foot.
//   TC.dent(st, t)       blanket dent (11-14): st { x, y (haunch dent centre px), k, squash .55, t0 (when it sat: wet patch spreads 2 u/s), fists true, tail true, deg }
//   Details of love: 1 the snapped reed + 3 straight river-weed strips over the left shoulder (swing 4 frames late) 2 the throat pouch (pulses, pulls taut, the
//   stone lump) 3 amber through web, pouch and jaw-corner skin; a bead of water on spike tips. Rotted left flank patch 9 x 5 u with 3 limp strips.
import * as LK from "./legend-tokoloshe-look.mjs";
import { logArm, logHand } from "./limbs.mjs";

const { M, hash, lerp, mix } = LK;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));   // LK.clamp is 0..1 only (one argument): r4 fix, r3 collapsed every secAt to the neck
const TAU = Math.PI * 2, D = Math.PI / 180;
const f1 = (v) => Math.round(v * 10) / 10;
let CID = 0;
export const resetIds = () => { CID = 0; };
const nid = () => "tc" + (CID++);
// ---- vectors
const a3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], s3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], m3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const l3 = (a) => Math.hypot(a[0], a[1], a[2]), n3 = (a) => m3(a, 1 / (l3(a) || 1)), lp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s], lp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ry = (p, th) => { const c = Math.cos(th), s = Math.sin(th); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
const rz = (p, th) => { const c = Math.cos(th), s = Math.sin(th); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
const rot2 = (p, deg) => { const a = deg * D, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-6), 0, 1); return u * u * (3 - 2 * u); };
const sg = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const jit = (s, a) => (hash(s) - 0.5) * 2 * a;
// 2D convex hull (monotone chain)
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const circ = (c, r, n = 12, ph = 0) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * TAU + ph) * r, c[1] + Math.sin(i / n * TAU + ph) * r]);
const bbox = (polys, m = 0) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of polys) for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } return [x0 - m, y0 - m, x1 + m, y1 + m]; };
const sm = (pts, closed = true, ten = 0.35) => LK.smoothPath(pts, closed, ten);
const pl = (pts) => "M" + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L") + "Z";

// ---- frame state: K px/u, IW ink px, DK dark-silhouette stage, RIM light, LAMP
let K = 11, IW = 3, DK = false, RIM = { side: -1, col: "#fff", a: 0.6 }, LAMP = 0, BOX = null;
const C = (k) => DK ? (/T$/.test(k) ? M.peltT : M.pelt) : M[k];
const track = (polys) => { if (!BOX) return; for (const p of polys) for (const q of p) { BOX[0] = Math.min(BOX[0], q[0]); BOX[1] = Math.min(BOX[1], q[1]); BOX[2] = Math.max(BOX[2], q[0]); BOX[3] = Math.max(BOX[3], q[1]); } };
// one painted part: the union of polys, ink outside (stroke-behind), shade base, lit copy toward the light, tone patches, extra, a hard rim crescent on the light side
function grp(polys, o = {}) {
  polys = polys.filter((p) => p && p.length > 2); if (!polys.length) return ""; track(polys);
  const id = nid(), paths = polys.map((p) => `<path d="${o.ten === 0 ? pl(p) : sm(p, true, o.ten ?? 0.35)}"/>`).join(""), w = o.ink ?? IW, bb = bbox(polys, 4);
  let s = `<clipPath id="${id}">${paths}</clipPath>`;
  if (w > 0) s += `<g fill="none" stroke="${M.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${paths}</g>`;
  s += `<g fill="${DK ? M.pelt : (o.shade ?? o.fill)}">${paths}</g><g clip-path="url(#${id})">`;
  if (!DK) {
    const lo = o.lit ?? [-RIM.side * -1 * K * 0.9, -K * 1.1];
    if (o.shade && o.shade !== o.fill) s += `<g fill="${o.fill}" transform="translate(${f1(lo[0])},${f1(lo[1])})">${paths}</g>`;
    if (o.pat) s += LK.patches(bb, o.pat, o.seed ?? 1, o.np ?? 3, o.pa ?? 0.28);
    if (o.extra) s += o.extra();
    if (o.rim !== false && RIM.a > 0) {
      const mid = nid(), rw = o.rimW ?? Math.max(2, K * 0.32);
      s += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}"><rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" fill="#fff"/><g fill="#000" transform="translate(${f1(-RIM.side * rw)},${f1(rw * 0.9)})">${paths}</g></mask>`
        + `<rect x="${f1(bb[0])}" y="${f1(bb[1])}" width="${f1(bb[2] - bb[0])}" height="${f1(bb[3] - bb[1])}" fill="${RIM.col}" opacity="${f1(RIM.a * (o.rimA ?? 1) * 100) / 100}" mask="url(#${mid})"/>`;
    }
  } else if (o.extraDK) s += o.extraDK();
  return s + `</g>`;
}
const lineS = (pts, col, w, o = {}) => `<path d="${sm(pts, false, o.ten ?? 0.4)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.6, w))}" stroke-linecap="round" stroke-linejoin="round"${o.a != null ? ` opacity="${o.a}"` : ""}/>`;
const fillS = (pts, col, o = {}) => `<path d="${o.ten === 0 ? pl(pts) : sm(pts, true, o.ten ?? 0.35)}" fill="${col}"${o.a != null ? ` opacity="${o.a}"` : ""}${o.ink ? ` stroke="${M.ink}" stroke-width="${f1(o.ink)}" stroke-linejoin="round"` : ""}/>`;
const taperS = (pts, w0, w1, col, o = {}) => fillS(LK.taperPts(pts, w0, w1, o.swell ?? 0, o.seed ?? 1), col, { ten: 0.4, ...o });
// a blob (wobbly ellipse) in screen px
const blob = (c, rx, ry, rot, seed, n = 10, j = 0.22) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = 1 + jit(seed + i * 3.1, j); return add(c, rot2([Math.cos(a) * rx * r, Math.sin(a) * ry * r], rot)); });

// ---- camera: yaw about the vertical (0 = side, left flank to the viewer, nose screen-left), pitch looks down, optional perspective
function camera(o) {
  const th = o.yaw * D, cp = Math.cos(o.pitch * D), sp = Math.sin(o.pitch * D), k = o.k, ds = o.persp || 0;
  const raw = (p) => { const q = ry(p, th); const z = q[2] * cp + q[1] * sp, s = ds ? ds / Math.max(ds * 0.35, ds - z) : 1; return [q[0] * k * s, -(q[1] * cp - q[2] * sp) * k * s, z, s]; };
  const a = o.anchor ? raw(o.anchor) : [0, 0];
  const P = (p) => { const r = raw(p); return [o.x + r[0] - a[0], o.y + r[1] - a[1], r[2], r[3]]; };
  const V = (p, v) => { const A = P(p), B = P(a3(p, v)); return [B[0] - A[0], B[1] - A[1]]; };   // a direction at a point, px per u
  return { P, V, k };
}

// ---- the 2-bone limb solver (in body space): root, target, lengths, pole = the side the joint bends to
function ik(root, target, l1, l2, pole) {
  let d = s3(target, root), L = l3(d); const mx = (l1 + l2) * 0.995, mn = Math.abs(l1 - l2) + 0.5;
  if (L > mx) { d = m3(n3(d), mx); L = mx; } if (L < mn) { d = m3(n3(d), mn); L = mn; }
  const dn = n3(d), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = n3(s3(pole, m3(dn, d3(pole, dn))));
  return { j: a3(a3(root, m3(dn, a)), m3(p, h)), end: a3(root, d) };
}

// =====================================================================  THE HAND (fan: narrow palm, thumb lobe, 3 long lobes with knobbed knuckles + hooked black claws, one web)
// hand-local u: a along the fingers, b to the side, c out of the back of the hand (curl bends toward -c). Axes ex, ey, ez = screen px per u.
function handParts(W, ex, ey, ez, o = {}) {
  const sp = o.spread ?? 0.5, cu = o.curl ?? 0.3, sz = o.size ?? 1, th = o.th ?? 1, foot = o.foot;
  const S = (p) => [W[0] + (ex[0] * p[0] + ey[0] * p[1] + ez[0] * p[2]) * sz, W[1] + (ex[1] * p[0] + ey[1] * p[1] + ez[1] * p[2]) * sz];
  const kk = Math.max(Math.hypot(...ex), Math.hypot(...ey), Math.hypot(...ez) * 0.7) * sz;
  const LL = foot ? [6.8, 7.8, 6.8] : [7.2, 8, 7], base = foot ? 3.4 : 3.6, lobes = [];   // fix 1: feet as big as the hand (12 u)
  for (let i = 0; i < 3; i++) {
    const ang = (i - 1) * (0.13 + sp * 0.36) * th + jit(o.seed ?? 3 + i, 0.03), dp = [Math.cos(ang), Math.sin(ang), 0], body = LL[i] - (foot ? 1.1 : 1.5);
    const segs = [0.42, 0.33, 0.25].map((f) => f * body), pts = [[base, (i - 1) * 1.45 * th * (0.7 + sp * 0.3), 0]]; let Phi = 0, P = pts[0];
    for (let j = 0; j < 3; j++) { Phi += cu * (j === 0 ? 0.25 : 0.42) + (o.lift ?? 0) * (j === 0 ? -0.3 : 0); const d = a3(m3(dp, Math.cos(Phi)), [0, 0, -Math.sin(Phi)]); P = a3(P, m3(d, segs[j])); pts.push(P); }
    const claw = [P]; let Q = P, Ph = Phi; const cl = foot ? 1.1 : 1.5;
    for (let j = 0; j < 3; j++) { Ph += 0.42 + cu * 0.35; const d = a3(m3(dp, Math.cos(Ph)), [0, 0, -Math.sin(Ph)]); Q = a3(Q, m3(d, cl / 3)); claw.push(Q); }
    lobes.push({ c: pts, claw, S: pts.map(S), Sc: claw.map(S) });
  }
  // thumb (a short opposed lobe near the wrist, on the th side, curls under on reach) + its 1 u claw
  const ta = -(0.95 + sp * 0.35) * th, tb = [1.3, -1.3 * th, 0], td = [Math.cos(ta), Math.sin(ta), -0.25 - cu * 0.5], tl = foot ? 2.2 : 3.6;
  const T1 = a3(tb, m3(n3(td), tl * 0.55)), T2 = a3(T1, m3(n3(a3(td, [0.4, 0.2 * th, -0.4])), tl * 0.45));
  const tcl = [T2, a3(T2, m3(n3(a3(td, [0.8, 0.6 * th, -1])), 0.5)), a3(T2, m3(n3(a3(td, [0.3, 1.2 * th, -1.6])), 1.0))];
  const thumb = { S: [tb, T1, T2].map(S), Sc: tcl.map(S) };
  const palm = [[0, -1.25, 0], [0, 1.25, 0], [base - 0.6, 2.0 * (0.85 + sp * 0.2), 0], [base + 0.3, 0.4, 0.2], [base + 0.3, -0.4, 0.2], [base - 0.6, -2.0 * (0.85 + sp * 0.2), 0]].map(S);
  // web: palm -> each lobe to 2/3 of its body, free edge sagging toward the palm with 2 torn notches
  const at = (lb, u) => { const p = lb.c, n = p.length - 1, x = u * n, i = Math.min(n - 1, Math.floor(x)); return lp3(p[i], p[i + 1], x - i); };
  const wu = o.arm0 ? 0.6 : 0.68;   // R2-C C4: arm0 web = 60 % of the finger
  const w = [], ctr = [base * 0.75, 0, 0], sag = (p, s) => lp3(p, ctr, o.arm0 ? s * 0.2 : s);   // arm0: the free edge hangs only a little, so the web stays visible between the fingers
  w.push(at(lobes[0], 0.05), at(lobes[0], wu));
  const m01 = lp3(at(lobes[0], wu), at(lobes[1], wu), 0.5), m12 = lp3(at(lobes[1], wu), at(lobes[2], wu), 0.5);
  w.push(sag(lp3(at(lobes[0], wu), m01, 0.5), 0.12), sag(m01, 0.22), sag(m01, 0.36), sag(lp3(m01, at(lobes[1], wu), 0.45), 0.15));
  w.push(at(lobes[1], wu + 0.02), sag(lp3(at(lobes[1], wu), m12, 0.4), 0.12), sag(m12, 0.18), sag(lp3(m12, at(lobes[2], wu), 0.35), 0.3), sag(lp3(m12, at(lobes[2], wu), 0.6), 0.12));
  w.push(at(lobes[2], wu), at(lobes[2], 0.05));
  return { S, kk, lobes, thumb, palm, web: w.map(S), tip: lobes[1].Sc[3], knuckle: S([base, 0, 0]) };
}
function handSvg(W, ex, ey, ez, o = {}) {
  const g = handParts(W, ex, ey, ez, o), kk = g.kk, top = o.view === "top", armK = o.arm0;
  const fill = armK ? "arm0" : "slate", shade = armK ? "arm0T" : "slateT", webC = armK ? "web0" : "web", webT = armK ? "web0T" : "webT";
  const lw = (top ? 1.15 : 1.35) * kk, polys = [g.palm];
  g.lobes.forEach((lb, i) => { polys.push(LK.taperPts(lb.S, lw * (i === 1 ? 1.05 : 0.95), 0.62 * kk, 0.1 * kk, 11 + i)); lb.S.slice(1, 3).forEach((p, j) => polys.push(circ(p, (0.78 - j * 0.12) * kk, 9, i))); });
  polys.push(LK.taperPts(g.thumb.S, 1.15 * kk, 0.6 * kk, 0, 7), circ(g.thumb.S[1], 0.7 * kk, 8));
  let s = "";
  // web (behind the lobes), thin and dark-veined; amber when the lamp is behind it
  if (!DK) {
    const wc = armK ? mix(mix(M.hinge, M.amberRim, 0.4), M.amberRim, LAMP * 0.3) : mix(C(webC), M.amberRim, LAMP * 0.55);   // R2-C C4: frame-0 web = lamp key (#b5572a ~ hinge + amberRim), no new hex
    s += fillS(g.web, wc, { ten: 0.25, ink: Math.max(1.2, IW * 0.6) });
    s += g.lobes.slice(0, 2).map((lb, i) => lineS([lp2(lb.S[0], g.lobes[i + 1].S[0], 0.5), lp2(lb.S[1], g.lobes[i + 1].S[1], 0.5), lp2(lb.S[2], g.lobes[i + 1].S[2], 0.45)], mix(C(webT), M.ink, 0.3), Math.max(1, kk * 0.12), { a: 0.7 })).join("");
  } else s += fillS(g.web, M.peltT, { ten: 0.25 });
  s += grp(polys, { fill: C(fill), shade: C(shade), seed: 41, pat: [M.bruise, C(shade)], np: 2, pa: 0.3, lit: [-RIM.side * -0.35 * kk, -0.35 * kk], rimW: Math.max(1.5, kk * 0.22) });
  // claws: black hooks with a moon glint on the outer curve
  const claws = g.lobes.map((lb) => lb.Sc).concat([g.thumb.Sc]);
  claws.forEach((cl, i) => {
    const w0 = (i === 3 ? 0.5 : 0.62) * kk;
    s += fillS(LK.taperPts(cl, w0, 0.06 * kk, 0, 3 + i), M.claws, { ten: 0.45, ink: Math.max(1, IW * 0.5) });
    if ((o.glint ?? 0.8) > 0) s += lineS(cl.slice(0, 3).map((p, j) => add(p, mul(sub(cl[1], cl[0]), 0).map((v) => v - (j ? 0 : 0)))).map((p) => add(p, [-0.12 * kk, -0.12 * kk])), RIM.col === M.amberRim ? M.amberRim : M.moonCut, Math.max(0.8, kk * 0.09), { a: f1((o.glint ?? 0.8) * 0.8 * 10) / 10 });
  });
  // R2-C C4: 3 drips off the claw tips of the frame-0 hand (bead colours), one cycle .55 s each, staggered
  if (armK && !DK) g.lobes.forEach((lb, i) => { const ph = ((o.t ?? 0) / 0.55 + i * 0.33) % 1, y = ph * ph * kk * 3.2, q = lb.Sc[3], r = Math.max(2, kk * 0.17);
    s += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1] + kk * 0.5 + y)}" rx="${f1(r * 0.75)}" ry="${f1(r * 1.6)}" fill="${M.bead}" opacity="${f1(0.9 * (1 - ph ** 3))}"/><ellipse cx="${f1(q[0] - r * 0.2)}" cy="${f1(q[1] + kk * 0.35 + y)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.5)}" fill="${M.beadT}" opacity="${f1(1 - ph ** 3)}"/>`; });
  return { s, g };
}
const handAxes = (k, rot, th, view) => { const a = rot * D; const ex = [Math.cos(a) * k, Math.sin(a) * k], ey = [-Math.sin(a) * k * th, Math.cos(a) * k * th]; return { ex: view === "top" ? mul(ex, 0.92) : ex, ey, ez: view === "top" ? [0, 0] : [Math.sin(a) * k * 0.25 * th, -Math.cos(a) * k * 0.25 * th] }; };
export function handTip(c, st = {}) { const A = handAxes(st.k ?? 21, st.rot ?? 0, st.th ?? 1, st.view); return handParts([c.x, c.y], A.ex, A.ey, A.ez, st).tip; }
export function hand(c = {}, st = {}, t = 0) {
  const k = st.k ?? 21; K = k; IW = clamp(k * 0.2, 2.5, 4.5); setLight(st); LAMP = st.lamp ?? 0;
  const A = handAxes(k, st.rot ?? 0, st.th ?? 1, st.view), W = [c.x, c.y], vis = st.vis ?? 1;
  if (vis <= 0) return "";
  DK = vis < 0.55; const r = handSvg(W, A.ex, A.ey, A.ez, { ...st, seed: 5, t }); DK = false;
  let s = r.s;
  if (vis < 0.2) s = `<g opacity="${f1(vis / 0.2 * 10) / 10}">${s}</g>`;
  if (st.reveal != null && st.reveal < 1) {   // shot 4 fade: the hand goes from the wrist to the claw tips; the wet glints hang a moment as a cluster
    const id = nid(), d = sub(r.g.tip, W), L = Math.hypot(...d) * 1.15, u = mul(d, 1 / (L || 1)), q = add(W, mul(d, st.reveal * 1.15)), n = [-u[1], u[0]];
    const big = 4000, poly = [add(q, mul(n, big)), add(add(q, mul(n, big)), mul(u, big)), add(add(q, mul(n, -big)), mul(u, big)), add(q, mul(n, -big))];
    s = `<clipPath id="${id}"><path d="${pl(poly)}"/></clipPath><g clip-path="url(#${id})">${s}</g>` + r.g.lobes.map((lb, i) => `<circle cx="${f1(lb.Sc[2][0])}" cy="${f1(lb.Sc[2][1] + (1 - st.reveal) * k * 1.5 * i)}" r="${f1(k * 0.22)}" fill="${M.beadT}" opacity=".8"/>`).join("");
  }
  if (!st.noLog) logHand({ owner: st.owner ?? "tok.hand", wrist: W, tip: r.g.tip, grip: r.g.knuckle, pose: st.view === "top" ? "rest" : "open", k: 1, arm: true, cover: "a creature fan hand: its wrist runs off as the forearm in the shot", headH: 9 * k, big: true });
  return s;
}
export const hands = (c, st = {}, t = 0) => hand(c, { view: "top", curl: 1, spread: 0.45, ...st }, t);

// =====================================================================  THE EYES (in the dark: 2, 7, 27)
export function eyes(c = {}, st = {}, t = 0) {
  const gap = st.gap ?? 330, disc = st.disc ?? 44, sock = st.socket ?? 88, vis = st.vis ?? 1, pu = st.pupil ?? 0, lk = st.look ?? [0, 0];
  if (vis <= 0) return "";
  const blink = st.blink !== false && ((t + 0.7) % 3.5) < 0.1;
  let s = "";
  [-1, 1].forEach((sd, i) => {
    const e = [c.x + sd * gap / 2, c.y + (i ? 3 : 0)];
    s += fillS(blob([e[0], e[1] + disc * 0.06], sock * 0.55, sock * 0.36, sd * 8, 71 + i, 11, 0.12), M.socket, { a: Math.min(1, vis * 1.2) });
    s += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(disc * 0.75)}" fill="${M.eye}" opacity="${f1((st.halo ?? 0.25) * vis * 100) / 100}"/>`;
    s += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(disc / 2)}" fill="${M.eye}" opacity="${f1(Math.min(1, vis * 1.4) * 100) / 100}"/>`;
    s += `<circle cx="${f1(e[0] + lk[0])}" cy="${f1(e[1] + lk[1])}" r="${f1(disc / 2 * lerp(0.16, 0.6, pu))}" fill="${M.pupil}"/>`;
    if (blink) s += `<ellipse cx="${f1(e[0] - sd * disc * 0.1)}" cy="${f1(e[1])}" rx="${f1(disc * 0.42)}" ry="${f1(disc * 0.5)}" fill="${M.slateT}" opacity=".85"/>`;
  });
  return s;
}

// =====================================================================  THE RIG: body sections, head, limbs per pose
// spine sections in body u: [x, y centre, half width (z), up, down]; then the tail is laid in floor space from the root
// r4: chest deep, belly sagging between the legs (down 9-11 u mid-body), spine arching to the hips, flank tapering into a slim tail root
// fix 1 (Fable 5): the standing body sits LOW: belly 8-10 u off the floor (was ~22), shoulders hunched above a low neck, a wide flat croc body
const SPINE = [[-2.5, 14.5, 4.4, 4.0, 4.0], [1.5, 17, 5.4, 4.8, 5.0], [6, 19.5, 8.4, 7.4, 8.0], [13, 19.8, 7.6, 7.6, 9.6], [21, 20.2, 6.4, 8.0, 10.6], [29, 20.6, 5.8, 8.4, 10.6], [37, 20.4, 6.2, 9.8, 8.6], [45, 17.8, 5.0, 7.4, 6.4], [53.5, 11.5, 2.8, 3.4, 3.4]];
const TAIL = [[7, -7, 2], [16, -9.5, 5.5], [26, -10, 9.5], [35, -10.2, 11.5]];   // from the tail root, floor space (u); tail tip ~3 u up
// head sections, hinge-local: [a (toward the snout), half width, top, bottom]; jaw sections [a, half width, depth]. r4: long slender pike snout, upper jaw overbites
const HEADS = [[-3.6, 4.8, 4.4, -2.2], [-0.6, 5.8, 5.4, -0.5], [3.0, 6.0, 5.6, -0.3], [6.5, 4.9, 4.0, -0.3], [10, 3.7, 2.9, -0.3], [13, 2.9, 2.2, -0.2], [15.6, 2.2, 1.6, -0.1], [17.2, 1.3, 1.0, 0], [17.8, 0.5, 0.5, 0.1]];
const JAWS = [[-0.8, 5.0, 3.0], [3, 5.2, 2.7], [7, 4.4, 2.1], [10.5, 3.3, 1.6], [13.5, 2.4, 1.2], [15.6, 1.5, 0.8], [16.3, 0.7, 0.5]];
const MW = [[-0.8, 5.2], [3, 5.5], [7, 4.6], [10.5, 3.5], [13.5, 2.6], [15.6, 1.8], [16.8, 0.9], [17.4, 0.4]];   // mouth-line half width along a
const mw = (a) => { for (let i = 0; i < MW.length - 1; i++) if (a <= MW[i + 1][0]) return lerp(MW[i][1], MW[i + 1][1], clamp((a - MW[i][0]) / (MW[i + 1][0] - MW[i][0]))); return MW[MW.length - 1][1]; };
const EYE_A = 3.0, EYE_B = 3.6, EYE_C = 5.5;
// Catmull-Rom densified sections (4 per span): the torso outline becomes one curved tube instead of straight hull planes
const cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
function fine(S, per = 4) {
  const out = [];
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < per; j++) {
    const u = j / per, A = S[Math.max(0, i - 1)], B = S[i], C2 = S[i + 1], E = S[Math.min(S.length - 1, i + 2)];
    const c = [0, 1, 2].map((d) => cr(A.c[d], B.c[d], C2.c[d], E.c[d], u)), c2 = [0, 1, 2].map((d) => cr(A.c[d], B.c[d], C2.c[d], E.c[d], u + 0.02));
    const sc = (key) => Math.max(0.3, cr(A[key], B[key], C2[key], E[key], u));
    out.push({ c, tan: n3(s3(c2, c)), hw: sc("hw"), up: sc("up"), dn: sc("dn") });
  }
  out.push(S[S.length - 1]); return out;
}
function base() {
  return {
    tilt: 0, pivot: [0, 0, 0], lift: 0, dx: 0, spine: SPINE.map((r) => r.slice()), tail: TAIL.map((r) => r.slice()),
    head: { pitch: 20, yaw: 0, drop: 0, push: 0 }, mouth: 0, flare: 0, spikes: 0, pupil: 0, breath: 1,
    // fix 1: roots low on the flank, hands / feet planted far out to the side so elbows and knees stick OUT (sprawl, not stilts)
    arms: { n: { root: [6.5, 18, 8], w: [-4, 2.2, 19], pole: [0.5, 0, 1], dir: [-1, -0.1, -0.35], spread: 0.65, curl: 0.35 },
            f: { root: [6.5, 18, -8], w: [-2, 2.2, -19], pole: [0.5, 0, -1], dir: [-1, -0.1, 0.35], spread: 0.6, curl: 0.35 } },
    legs: { n: { root: [43, 14, 6.5], w: [51, 2.0, 18], pole: [-0.5, -0.3, 1], dir: [-0.85, -0.08, 0.5], spread: 0.9, curl: 0.2 },
            f: { root: [43, 14, -6.5], w: [50, 2.0, -18], pole: [-0.5, -0.3, -1], dir: [-0.85, -0.08, -0.5], spread: 0.85, curl: 0.2 } },
  };
}
export const EDGE_X = -10;   // fix 9: world x of the bed edge for climb / jump (u, floor space)
const POSES = {
  crouch: (p) => p,
  drip: (p) => { p.head.pitch = 36; p.head.drop = 0.5; return p; },
  // fix 1 (Fable 1): the hero as look-3: chest 6-8 u off the floor, shoulders hunched over it, head the lowest + nearest point, mouth open, elbows wide
  hiss: (p) => { p.head.drop = -1.5; p.head.push = 4; p.head.pitch = -12; p.head.yaw = 24; p.mouth = 0.5; p.flare = 1; p.spikes = 1;
    [[0, -5.5], [1, -4.5], [2, -4], [3, -3], [4, -1.5]].forEach(([i, d]) => { p.spine[i][1] += d; });
    p.arms.n.root[1] -= 3; p.arms.f.root[1] -= 3; p.arms.n.w = [-8, 2, 21]; p.arms.f.w = [-6, 2, -21]; p.arms.n.spread = p.arms.f.spread = 0.9; p.arms.n.curl = p.arms.f.curl = 0.5;
    p.tail = [[4, -7, 6], [9, -9.5, 14], [13, -10, 23], [16, -10.2, 32]]; return p; },
  reach: (p) => { p.head.pitch = 28; p.head.push = 2; p.arms.n.w = [-22, 3, 5]; p.arms.n.pole = [0.3, 1, 0.4]; p.arms.n.dir = [-1, -0.08, -0.05]; p.arms.n.spread = 0.08; p.arms.n.curl = 0.15;
    p.arms.f.w = [-1, 2.4, -9.5]; p.spine[2][1] -= 1.5; p.spine[1][1] -= 1.5; p.spine[0][1] -= 2; return p; },
  stareup: (p) => { p.head.pitch = -18; p.head.drop = -3; p.spine[0][1] += 5; p.spine[0][0] += 1.5; p.spine[1][1] += 3; return p; },
  grip: (p) => { p.tilt = 8; p.pivot = [45, 0, 0]; p.head.pitch = 40; p.head.drop = 1;
    p.arms.n = { ...p.arms.n, w: [-16, 7, 5], world: true, dir: [-1, -0.9, -0.1], spread: 0.35, curl: 1, pole: [1, 0.6, 0.6] };
    p.arms.f = { ...p.arms.f, w: [-15, 7, -5], world: true, dir: [-1, -0.9, 0.1], spread: 0.35, curl: 1, pole: [1, 0.6, -0.6] }; p.legs.n.w = [50, 6, 10]; p.legs.f.w = [49, 6, -10]; return p; },
  drag: (p) => { p = POSES.grip(p); p.tilt = 14; p.dx = 4; p.head.pitch = 46; p.arms.n.w = [-13, 10, 6]; p.arms.n.curl = 0.5; p.arms.n.spread = 0.7; p.mouth = 0.15; p.legs.n.w = [57, 6, 11]; return p; },
  // fix 9 (Fable 9): climb + jump read as one diagonal: body axis 42 deg up toward the bed edge (tilt < 0 = head UP), pivot at the hips, hind feet on the floor.
  // The bed edge is at world x EDGE_X (the sheet places the mattress there with TC.project): climb = both hands hook the 73 u low-corner edge, head at the
  // edge, shriek; jump = on its toes, the near hand slapped flat on the mattress side a hand short of the 84 u top, head straining up at the edge.
  climb: (p) => { p.tilt = -42; p.pivot = [43, 14, 0]; p.lift = 12; p.dx = -25; p.head.pitch = 6; p.head.drop = -4; p.head.push = -1; p.mouth = 0.55; p.flare = 0.8; p.spikes = 1;
    p.arms.n = { ...p.arms.n, w: [EDGE_X + 1.2, 66, 4], world: true, dir: [-0.45, 1, -0.05], spread: 0.55, curl: 1, pole: [0.6, -0.3, 1] };
    p.arms.f = { ...p.arms.f, w: [EDGE_X + 1.2, 65, -5], world: true, dir: [-0.45, 1, 0.05], spread: 0.5, curl: 1, pole: [0.6, -0.3, -1] };
    p.legs.n = { ...p.legs.n, w: [22, 1.5, 13], world: true, dir: [-0.8, -0.1, 0.5], spread: 0.9, curl: 0.2, pole: [-0.2, 0.3, 1] };
    p.legs.f = { ...p.legs.f, w: [26, 1.5, -12], world: true, dir: [-0.8, -0.1, -0.5], spread: 0.85, curl: 0.2, pole: [-0.2, 0.3, -1] };
    p.tail = [[5, -8, 2], [10, -14, 5], [17, -17, 9], [25, -18, 12]]; return p; },
  jump: (p) => { p.tilt = -44; p.pivot = [43, 14, 0]; p.lift = 15; p.dx = -25; p.head.pitch = 2; p.head.drop = -4; p.head.push = -1; p.mouth = 0.3; p.spikes = 1;
    p.arms.n = { ...p.arms.n, w: [EDGE_X + 1.5, 61, 5], world: true, dir: [-0.08, 1, 0], spread: 1, curl: 0.05, pole: [0.6, -0.4, 1] };
    p.arms.f = { ...p.arms.f, w: [EDGE_X + 6, 46, -8], world: true, dir: [-0.6, 0.8, -0.1], spread: 0.7, curl: 0.4, pole: [0.6, -0.4, -1] };
    p.legs.n = { ...p.legs.n, w: [21, 3.5, 12], world: true, dir: [-0.5, -0.85, 0.3], spread: 0.6, curl: 0.5, pole: [-0.3, 0.2, 1] };
    p.legs.f = { ...p.legs.f, w: [25, 3.5, -11], world: true, dir: [-0.5, -0.85, -0.3], spread: 0.6, curl: 0.5, pole: [-0.3, 0.2, -1] };
    p.tail = [[5, -8, 2], [10, -14, 5], [17, -17, 9], [25, -18, 12]]; return p; },
  bedclimb: (p) => { p.head.pitch = 26; p.head.push = 2; p.spine[2][1] -= 1; p.mouth = 0;
    p.arms.n = { ...p.arms.n, w: [-14, 2.6, 8], dir: [-1, -0.3, -0.1], curl: 0.9, spread: 0.4, pole: [1, 0.8, 0.6] }; p.arms.f.w = [-10, 2.6, -8]; p.arms.f.curl = 0.9;
    p.legs.n = { ...p.legs.n, w: [58, -14, 8], dir: [-0.2, -1, 0.2], spread: 0.5, curl: 0.8, pole: [-1, -0.2, 0.5] };
    p.tail = [[6, -8, 1], [9, -17, 2], [10, -26, 3], [9, -34, 3]]; p.tailFree = true; return p; },
  frozen: (p) => { p.head.pitch = 6; p.head.drop = -2; p.spine[0][1] += 3; p.spine[1][1] += 2; p.pupil = 1; p.breath = 0; return p; },
  leap: (p) => { p.tilt = -4; p.pivot = [20, 30, 0]; p.lift = 18; p.head.pitch = 6; p.mouth = 0.2; p.spikes = 1.4;
    p.arms.n = { ...p.arms.n, w: [-30, 28, 6], dir: [-1, -0.25, 0], spread: 0.25, curl: 0.4, pole: [0, 1, 0.5] };
    p.arms.f = { ...p.arms.f, w: [-27, 31, -6], dir: [-1, -0.2, 0], spread: 0.2, curl: 0.4, pole: [0, 1, -0.5] };
    p.legs.n = { ...p.legs.n, w: [72, 26, 4], dir: [1, -0.4, 0.1], spread: 0.3, pole: [-0.2, -1, 0.4] }; p.legs.f = { ...p.legs.f, w: [70, 23, -4], dir: [1, -0.4, -0.1], spread: 0.3, pole: [-0.2, -1, -0.4] };
    p.tail = [[8, 3, 0], [17, 7, 1], [26, 13, 2], [34, 20, 2]]; p.tailFree = true; return p; },
};
const VIEW = { side: [0, 3], q3: [42, 11], front: [90, 12], back: [-90, 12] };
function setLight(o) { RIM = { side: o.light ?? -1, col: o.rim === "lamp" ? M.amberRim : M.moonCut, a: o.rim === "none" ? 0 : (o.rim === "lamp" ? 0.75 : 0.6) }; }

// build the model (body space -> floor space) and the camera
function rig(pose, o, t) {
  const p = (POSES[pose] ?? POSES.crouch)(base());
  if (o.mouth != null) p.mouth = o.mouth; if (o.flare != null) p.flare = o.flare; if (o.pupil != null) p.pupil = o.pupil;
  for (const k of ["tilt", "lift", "dx"]) if (o[k] != null) p[k] = o[k];
  for (const [grpK, src] of [["arms", o.hands], ["legs", o.feet]]) if (src) for (const s of ["n", "f"]) if (src[s]) p[grpK][s] = { ...p[grpK][s], ...src[s] };
  const br = p.breath * Math.sin(t * TAU * 1.4), tl = p.tilt * D, piv = p.pivot, fl = o.floor ?? 0;
  const T = (q) => a3(a3(rz(s3(q, piv), tl), piv), [p.dx, p.lift + fl, 0]), Tv = (v) => rz(v, tl);
  const Ti = (q) => a3(rz(s3(s3(q, [p.dx, p.lift + fl, 0]), piv), -tl), piv);
  // spine sections (floor space), breath on the rib sections
  const secs = p.spine.map((r, i) => { const rb = i >= 3 && i <= 5 ? 1 + 0.035 * br : 1; return { b: [r[0], r[1], 0], hw: r[2] * rb, up: r[3], dn: r[4] * rb }; });
  secs.forEach((s, i) => { s.c = T(s.b); const a = secs[Math.max(0, i - 1)].b, b = secs[Math.min(secs.length - 1, i + 1)].b; s.tan = n3(Tv(s3(b, a))); });
  // tail: from the root in floor space, kept on / above the floor (a dragged eel tail), 6 u deep at the root -> a thin tip, a ragged fin along the top
  const root = secs[secs.length - 1].c; let prev = root; const tailP = [];
  p.tail.forEach((d, i) => { const sw = Math.sin(t * 2.1 + i * 0.9) * 0.25 * i; let q = a3(root, [d[0], d[1], d[2] + sw]); if (q[1] < fl + 1.3 && !p.tailFree) q[1] = fl + 1.3 + i * 0.15; if (q[1] < fl + 1) q[1] = fl + 1; tailP.push(q); prev = q; });
  const TW = [[2.1, 3.4, 3.4], [1.6, 2.7, 2.6], [1.15, 2.0, 1.9], [0.75, 1.3, 1.2], [0.35, 0.6, 0.6]];
  const tailS = tailP.map((c, i) => ({ c, hw: TW[i + 1][0], up: TW[i + 1][1], dn: TW[i + 1][2] }));
  [secs[secs.length - 1], ...tailS].forEach((s, i, A) => { if (i === 0) return; s.tan = n3(s3(A[Math.min(A.length - 1, i + 1)].c, A[i - 1].c)); });
  // head frame (body space, then tilted): F forward, U up, L its left
  const H = p.head, hp = (H.pitch + (o.look?.[1] ?? 0)) * D, hy = (H.yaw + (o.look?.[0] ?? 0)) * D;
  const Fb = ry([-Math.cos(hp), -Math.sin(hp), 0], hy), Ub = ry([-Math.sin(hp), Math.cos(hp), 0], hy);
  const F = n3(Tv(Fb)), U = n3(Tv(Ub)), L = x3(U, F);
  const s0 = secs[0], hingeB = a3(a3(a3(s0.b, m3(Fb, 3.6)), m3(Ub, -1.0)), [-H.push, -H.drop, 0]);
  const head = { hinge: T(hingeB), F, U, L, mouth: p.mouth, flare: p.flare, pupil: p.pupil, br };
  // limbs: IK in body space, then to floor space
  const limbs = [];
  for (const [grpK, l1, l2] of [["arms", 11, 15], ["legs", 13, 16]]) for (const sd of ["n", "f"]) {
    const L0 = p[grpK][sd], rootB = L0.root, tgt = L0.world ? Ti(L0.w) : L0.w, s = ik(rootB, tgt, l1, l2, L0.pole);
    const dirW = n3(L0.world ? L0.dir : Tv(L0.dir)), side = sd === "n" ? 1 : -1;
    // the fan plane: forward dir, side axis across it tilted up so the spread reads, back of the hand up
    let sideAx = n3(x3([0, 1, 0], dirW)); if (l3(x3([0, 1, 0], dirW)) < 0.2) sideAx = [0, 0, 1];
    sideAx = n3(a3(sideAx, [0, (grpK === "legs" && !L0.world && L0.w[1] < 4 ? 0.12 : 0.55) * side, 0])); const back = n3(x3(dirW, sideAx));   // r4: feet planted flat
    limbs.push({ kind: grpK, sd, root: T(rootB), j: T(s.j), end: T(s.end), dir: dirW, sideAx: m3(sideAx, side), back: d3(back, [0, 1, 0]) < 0 ? m3(back, -1) : back, spread: L0.spread, curl: L0.curl, th: -side });
  }
  return { p, secs, tailS, head, limbs, T, br };
}

// projected ring of a section: centre c, tangent, half width, up / down; pw > 2 = boxier
function ring(c, tan, hw, up, dn, cam, n = 14, pw = 2) {
  let N = x3(x3(tan, [0, 1, 0]), tan); if (l3(N) < 0.1) N = [1, 0, 0]; N = n3(N); if (N[1] < 0) N = m3(N, -1);
  const Z = n3(x3(tan, N)), e = 2 / pw;
  return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, sn = Math.sin(a), cs = Math.cos(a); return cam.P(a3(a3(c, m3(N, (sn >= 0 ? up : dn) * sg(sn, e))), m3(Z, hw * sg(cs, e)))); });
}
const secPt = (s, ang, f = 1) => { let N = x3(x3(s.tan, [0, 1, 0]), s.tan); N = n3(l3(N) < 0.1 ? [1, 0, 0] : N); if (N[1] < 0) N = m3(N, -1); const Z = n3(x3(s.tan, N)), sn = Math.sin(ang), cs = Math.cos(ang); return a3(a3(s.c, m3(N, (sn >= 0 ? s.up : s.dn) * sn * f)), m3(Z, s.hw * cs * f)); };
const secAt = (secs, u) => { const i = clamp(Math.floor(u), 0, secs.length - 2), w = clamp(u - i, 0, 1), A = secs[i], B = secs[i + 1]; return { c: lp3(A.c, B.c, w), tan: n3(lp3(A.tan, B.tan, w)), hw: lerp(A.hw, B.hw, w), up: lerp(A.up, B.up, w), dn: lerp(A.dn, B.dn, w) }; };

// ---- head drawing (hinge-local a, b, c -> floor space via F, U, L); mouth opens the jaw about the hinge and lifts the skull
function headSvg(h, cam, o, t, out) {
  const mo = h.mouth, ja = (mo <= 0.3 ? mo / 0.3 * 30 : 30 + (mo - 0.3) / 0.7 * 48) * D, ua = (mo <= 0.3 ? 0 : (mo - 0.3) / 0.7 * 24) * D;
  const W = (a, b, c, up = true) => { const r = up ? ua : -ja, ca = Math.cos(r), sa = Math.sin(r); const A = a * ca - b * sa, B = a * sa + b * ca; return a3(a3(a3(h.hinge, m3(h.F, A)), m3(h.U, B)), m3(h.L, c)); };
  const vis = (cs) => { const nW = a3(m3(h.U, 0.45), m3(h.L, cs * 0.9)); return ry(nW, cam.yaw * D)[2] > -0.12; };
  const sideN = ry(h.L, cam.yaw * D)[2] >= 0 ? 1 : -1;   // the head side toward the viewer
  const pr = (q) => cam.P(q);
  const upRings = HEADS.map(([a, hw, tp, bt]) => Array.from({ length: 14 }, (_, i) => { const an = i / 14 * TAU, sn = Math.sin(an), cs = Math.cos(an); return pr(W(a, sn >= 0 ? tp * sg(sn, 0.66) : -bt * sg(sn, 0.66) * -1, hw * sg(cs, 0.66))); }));
  const jawRings = JAWS.map(([a, hw, dp]) => Array.from({ length: 12 }, (_, i) => { const an = i / 12 * TAU, sn = Math.sin(an), cs = Math.cos(an); return pr(W(a, sn >= 0 ? 0.15 * sn : dp * sn, hw * sg(cs, 0.7), false)); }));
  const shell = (R) => R.slice(0, -1).map((r, i) => hull(r.concat(R[i + 1])));
  let s = "";
  // throat pouch: slack sac under the jaw back, pulses with breath, pulls taut on a wide gape; the stone lump travels down it
  const sag = lerp(1.2 + 0.35 * h.br, 0.4, ss(0.2, 0.9, mo)), pc = mix(mix(C("slate"), M.eye, 0.16), M.amberRim, LAMP * 0.5);
  const pouch = [W(-2.5, -2.2, 0, false), W(1, -2.8 - sag, 0, false), W(5, -2.8 - sag * 0.8, 0, false), W(9, -1.8, 0, false)];
  const pouchP = hull(pouch.flatMap((q, i) => circ(pr(q), (i === 0 ? 2.6 : i === 3 ? 1.6 : 2.2) * K * pr(q)[3], 10)));
  out.drips.push({ p: W(12, -1.3, 0, false), d: 0.4 }, { p: W(3, -3.2 - sag, 0, false), d: 0.5 });   // r4: jaw drips
  s += grp([pouchP], { fill: pc, shade: mix(pc, M.slateT, 0.45), seed: 61, rimA: 0.5, extra: () => [0, 1, 2].map((i) => lineS([pr(W(-1 + i * 2.5, -2.4, (i - 1) * 2, false)), pr(W(1.5 + i * 2.2, -3.2 - sag * 0.6, (i - 1) * 2.4, false)), pr(W(4 + i * 1.6, -3.4 - sag * 0.5, (i - 1) * 2, false))], M.bruise, Math.max(1, K * 0.12), { a: 0.75 })).join("")
    + (o.gulp != null && o.gulp >= 0 ? fillS(circ(pr(W(lerp(7, -3, o.gulp), -3 - sag * 0.6, 0, false)), K * 1.6, 10), M.stoneMT, { a: 0.85 }) : "") });
  // gill frills behind the hinge (3 a side), flared = dark red membranes fanned back
  // r4: one pink fin frill a side behind the jaw hinge (Sol): 6 bony rays fanned back, scalloped web between; folded narrow at rest, fanned wide on flare
  const gillSvg = (front) => { let g = ""; for (const cs of [-1, 1]) { if (!vis(cs) || (cs === sideN) !== front) continue;
    const fl = h.flare, n = 6, base = [], tips = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), b0 = lerp(3.0, -2.4, u), a0 = -1.0 - 0.5 * Math.sin(u * Math.PI), th = lerp(lerp(28, 58, fl), lerp(-22, -48, fl), u) * D, Lr = (2.2 + 3.2 * fl) * (1 - 0.25 * Math.abs(u - 0.4));
      base.push(W(a0, b0, cs * (4.9 - 0.4 * u))); tips.push(W(a0 - Math.cos(th) * Lr, b0 + Math.sin(th) * Lr, cs * (5.2 + fl * 1.6))); }
    const B = base.map((q) => pr(q).slice(0, 2)), T = tips.map((q) => pr(q).slice(0, 2)), edge = [];
    T.forEach((q, i) => { edge.push(q); if (i < n - 1) edge.push(lp2(lp2(q, T[i + 1], 0.5), lp2(B[i], B[i + 1], 0.5), 0.28)); });
    const P = [...edge, ...B.slice().reverse()];
    g += fillS(P, DK ? M.peltT : mix(mix(M.gills, M.flank, 0.4), M.eye, 0.12), { ten: 0.25, ink: Math.max(1.2, IW * 0.6) });
    if (!DK) { g += fillS([...B.slice().reverse(), ...B.map((q, i) => lp2(q, T[i], 0.35))], mix(M.gills, M.gillsT, 0.5), { a: 0.6, ten: 0.3 });
      T.forEach((q, i) => { g += lineS([B[i], lp2(B[i], q, 0.55), q], M.gillsT, Math.max(0.8, K * 0.14)); }); }
  } return g; };
  s += gillSvg(false);
  // lower jaw shell
  s += grp(shell(jawRings), { fill: C("slate"), shade: C("slateT"), seed: 62, pat: [M.bruise], np: 2, pa: 0.4, ten: 0.3 });
  // mouth interior (any opening): rims hull, dark wine throat, black gums, jaw-corner skin stretched and veined
  const RA = [-0.5, 2, 5, 8, 11, 13.5, 15.8], upRim = (cs) => RA.map((a) => W(a, -0.2, cs * mw(a) * 1.02)), loRim = (cs) => RA.map((a) => W(Math.min(a, 15.6), 0.1, cs * mw(a) * 0.94, false));
  if (mo > 0.02) {
    const inn = hull([...upRim(1), ...upRim(-1), ...loRim(1), ...loRim(-1)].map((q) => pr(q).slice(0, 2))); out.mouthH = Math.max(...inn.map((q) => q[1])) - Math.min(...inn.map((q) => q[1]));
    s += fillS(inn, M.gape, { ten: 0.2, ink: IW * 0.7 }) + fillS(hull([W(-0.5, -0.5, 2.5), W(-0.5, -0.5, -2.5), W(4, -1, 0, false), W(1, 0.6, 0)].map((q) => pr(q).slice(0, 2))), mix(M.gapeT, M.gills, 0.35), { a: 0.9 });
    for (const cs of [-1, 1]) { if (!vis(cs)) continue; const g1 = upRim(cs).map((q) => pr(q).slice(0, 2)), g2 = loRim(cs).map((q) => pr(q).slice(0, 2)); s += lineS(g1, M.gums, K * 0.7) + lineS(g2, M.gums, K * 0.7); }
    if (mo > 0.5) for (const cs of [-1, 1]) { if (!vis(cs)) continue; const cn = [pr(W(-0.6, 0, cs * 5.2)), pr(W(2.8, -0.2, cs * 5.9)), pr(W(2.6, 0.2, cs * 5.7, false))].map((q) => q.slice(0, 2));
      s += fillS(cn, DK ? M.pelt : mix(mix(M.hinge, M.amberRim, LAMP * 0.6), M.hingeT, 0.2), { ten: 0.2, ink: IW * 0.5 }) + (DK ? "" : lineS([cn[0], lp2(cn[1], cn[2], 0.5)], M.hingeT, K * 0.1) + lineS([lp2(cn[0], cn[1], 0.4), lp2(cn[0], cn[2], 0.7)], M.hingeT, K * 0.08)); }
    if (mo > 0.6) [3, 6.5, 9.5].forEach((a, i) => { s += lineS([pr(W(a, -0.2, (i - 1) * 3)), pr(W(a + 0.4, 0.1, (i - 1) * 3, false))].map((q) => q.slice(0, 2)), M.beadT, Math.max(1, K * 0.09), { a: 0.55 }); });
  }
  // upper head shell (skull + snout), bony brow ridges, sockets, nostrils, mouth line
  const brow = (cs) => [pr(W(EYE_A - 1.6, EYE_B + 1.0, cs * 4.4)), pr(W(EYE_A + 1.4, EYE_B + 1.15, cs * 4.9)), pr(W(EYE_A + 1.9, EYE_B + 0.8, cs * 5.4)), pr(W(EYE_A - 1.8, EYE_B + 0.5, cs * 5.3))].map((q) => q.slice(0, 2));
  s += grp(shell(upRings), { fill: C("slate"), shade: C("slateT"), seed: 63, pat: [M.bruise, M.heroShade], np: 3, pa: 0.45, ten: 0.3, extra: () => {
    let e = "";
    // bruise blotches on the skull and a hard shade wedge on the far half (lit as a rim)
    e += fillS(blob(pr(W(7, 3.6, -1.8)).slice(0, 2), K * 2.8, K * 1.6, 10, 64), M.bruise, { a: 0.85 }) + fillS(blob(pr(W(-1.5, 4.4, 2.6)).slice(0, 2), K * 2.2, K * 1.5, -10, 65), M.bruise, { a: 0.8 }) + fillS(blob(pr(W(12.5, 2.0, 1.2)).slice(0, 2), K * 1.4, K * 0.9, 5, 67), M.bruise, { a: 0.75 });
    e += fillS(hull([W(-3.6, 4.6, -sideN * 4.8), W(15, 1.3, -sideN * 2.2), W(17.4, 0.5, -sideN * 0.9), W(-3.6, -2, -sideN * 4.8), W(6, -0.3, -sideN * 5.6)].map((q) => pr(q).slice(0, 2))), M.heroShade, { a: 0.32 });
    return e; } });
  for (const cs of [-1, 1]) if (vis(cs)) s += fillS(blob(pr(W(EYE_A, EYE_B - 0.1, cs * EYE_C)).slice(0, 2), K * 1.25, K * 0.95, 0, 66 + cs, 9, 0.15), C("socket"));
  // r4: no brow ridge (care rule: never a brow); the socket alone sets the eye
  for (const cs of [-1, 1]) s += lineS([pr(W(16.4, 1.15, cs * 0.9)), pr(W(17.0, 0.9, cs * 0.7))].map((q) => q.slice(0, 2)), M.ink, Math.max(1.2, K * 0.18));
  if (mo <= 0.02) for (const cs of [-1, 1]) if (vis(cs)) s += lineS([17.6, 15.6, 13, 10, 7, 4, 1, -1.4].map((a) => pr(W(a, a < -1 ? 0.3 : -0.1, cs * (a < -1 ? mw(-0.8) * 0.98 : mw(a) * 1.02))).slice(0, 2)), M.ink, IW * 0.8, { ten: 0.3 });
  // r4: the mane starts on the skull: 5 black spikes along the crown, lying back toward the neck
  for (let i = 0; i < 5; i++) { const a = 1.8 - i * 1.3, tp = lerp(5.5, 4.4, i / 4), L = 1.8 + i * 0.55 + 0.6 * hash(i * 9 + 4) + h.flare * 0.8, b0 = W(a, tp * 0.96, (i % 2 ? 0.5 : -0.5)), tip = W(a - L * 0.85, tp + L * 0.55, (i % 2 ? 0.7 : -0.7));
    s += fillS(LK.taperPts([b0, lp3(b0, tip, 0.5), tip].map((q) => pr(q).slice(0, 2)), K * 0.9, K * 0.1, K * 0.15, 6 + i), i % 2 ? C("peltT") : C("pelt"), { ink: Math.max(1, IW * 0.5), ten: 0.45 }); }
  s += gillSvg(true);
  // needle teeth: lower row stands outside the shut mouth; open: both rows, thin, uneven, a little hooked inward, front lower ones longest
  const tooth = (b0, dir, len, w, seed) => { const tip = add(b0, mul(dir, len)), n = [-dir[1], dir[0]], hk = mul(n, len * 0.12 * (hash(seed) > 0.5 ? 1 : -1));
    return fillS([add(b0, mul(n, w / 2)), add(lp2(b0, tip, 0.6), add(mul(n, w * 0.22), hk)), add(tip, hk), add(lp2(b0, tip, 0.6), add(mul(n, -w * 0.22), hk)), add(b0, mul(n, -w / 2))], hash(seed + 1) > 0.4 ? M.teeth : M.teethT, { ten: 0.15, ink: Math.max(0.8, IW * 0.4) }); };
  // r4: teeth along the WHOLE mouth line (hinge -> snout tip); shut: the upper row hangs over the lower jaw (overbite), the lower row stands up between
  const rowSvg = (up, cs) => { let r = ""; const n = up ? 14 : 12, shut = mo <= 0.02;
    for (let i = 0; i < n; i++) { const a = lerp(up ? 0.2 : 0.6, up ? 16.6 : 15.4, i / (n - 1)) + jit(i * 7 + (up ? 3 : 9), 0.3) + (up ? 0 : 0.6), cc = mw(a) * (up ? 1.0 : 0.92);
      const L = (shut ? (up ? 1.7 : 1.3) : (up ? 1.6 : 1.8)) * (0.65 + 0.55 * hash(i * 5 + cs + (up ? 2 : 0))) * (up ? lerp(0.85, 1.15, Math.sin(i / (n - 1) * Math.PI)) : lerp(0.8, 1.25, i / n));
      const b0 = up ? W(a, -0.3, cs * cc * 0.96) : W(a, -0.1, cs * cc * 0.96, false), b1 = up ? W(a, -1.3, cs * cc * 0.9) : W(a, 1, cs * cc * 0.9, false);
      const P0 = pr(b0), P1 = pr(b1), dv = sub(P1, P0), dl = Math.hypot(...dv) || 1, ww = K * (0.42 + 0.2 * hash(i * 3 + cs)) * P0[3];
      r += tooth(P0.slice(0, 2), mul(dv, 1 / dl), L * K * P0[3], ww, i * 13 + cs * 5 + (up ? 1 : 0)); }
    return r; };
  for (const cs of [-sideN, sideN]) { if (!vis(cs)) continue; if (mo > 0.02) s += rowSvg(true, cs) + rowSvg(false, cs); else s += rowSvg(false, cs) + rowSvg(true, cs); }
  // eyes: small round lidless discs, pinpoint pupils, faint halo; never slant
  const blink = ((t + 0.7) % 3.5) < 0.1;
  for (const cs of [-1, 1]) { if (!vis(cs) || o.eye === false) continue; const E = pr(W(EYE_A, EYE_B, cs * EYE_C)), r = 0.95 * K * E[3], e2 = E.slice(0, 2); out.eyes.push(e2);
    // r4 (Sol): small, a thin pale ring round a pinpoint black pupil; the glinting discs are TC.eyes (2, 7, 27) only
    s += `<circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="${f1(r * 0.62)}" fill="${mix(M.eye, M.socket, 0.25)}" stroke="${M.ink}" stroke-width="${f1(Math.max(1, IW * 0.4))}"/><circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="${f1(r * 0.5)}" fill="none" stroke="${M.eye}" stroke-width="${f1(Math.max(0.8, r * 0.14))}"/><circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="${f1(Math.max(1.2, r * lerp(0.17, 0.45, h.pupil)))}" fill="${M.pupil}"/>`;
    if (blink) s += `<ellipse cx="${f1(E[0])}" cy="${f1(E[1])}" rx="${f1(r * 1.05)}" ry="${f1(r * 1.05)}" fill="${C("slateT")}"/>`; }
  out.chin = pr(W(13, -1.4, 0, false)); out.headW = dist(pr(W(EYE_A, 0, 6.2)), pr(W(EYE_A, 0, -6.2)));
  return s;
}

// ---- limb drawing: bony tapered segments, an angular knob at the elbow / knee, forearm fringe, the fan at the end
function limbSvg(L, cam, o, out, owner) {
  const arm = L.kind === "arms", far = L.sd === "f", R = cam.P(L.root), J = cam.P(L.j), E = cam.P(L.end), k = K;
  // r4: muscular limb = ONE curved outline per segment pair: thick upper arm / thigh, a bony elbow / knee point on the outside of the bend (no cap),
  // a crease inside, the forearm / shin swelling below the joint and tapering to a thin wrist / ankle
  const r0 = (arm ? 3.1 : 3.9) * k * R[3], w1 = (arm ? 2.55 : 3.2) * k * lerp(R[3], J[3], 0.4), rj = (arm ? 1.35 : 1.7) * k * J[3], wf = (arm ? 1.75 : 2.0) * k * lerp(J[3], E[3], 0.22), re = (arm ? 0.8 : 1.0) * k * E[3];   // fix 1: muscular, ~1.3x r4
  const u2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }, d1 = u2(sub(J, R)), d2 = u2(sub(E, J)), n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]], nj = u2(add(n1, n2));
  const bend = add(sub(J, R), sub(J, E)), bl = Math.hypot(...bend), bo = bl > 0.15 * k ? mul(bend, 1 / bl) : nj, outer = (nj[0] * bo[0] + nj[1] * bo[1]) >= 0 ? 1 : -1;
  const sideP = (s) => { const o1 = s === outer, P = [add(R, mul(n1, s * r0)), add(lp2(R, J, 0.4), mul(n1, s * w1 * (o1 ? 1.06 : 0.96))), add(lp2(R, J, 0.78), mul(n1, s * lerp(w1, rj, 0.6)))];
    if (o1) P.push(add(J, mul(nj, s * rj * 1.05)), add(J, mul(bo, rj * 1.55)), add(lp2(J, E, 0.08), mul(n2, s * rj * 1.1)));
    else P.push(add(J, mul(bo, -rj * 0.62)));
    P.push(add(lp2(J, E, 0.24), mul(n2, s * wf * (o1 ? 1.05 : 0.95))), add(lp2(J, E, 0.62), mul(n2, s * lerp(wf, re, 0.55))), add(E, mul(n2, s * re))); return P; };
  const outline = [...sideP(1), add(E, mul(d2, re * 0.5)), ...sideP(-1).reverse(), add(R, mul(d1, -r0 * 0.75))];
  const polys = [outline];
  let fr = "";
  if (arm && !DK) {   // a short wet fringe off the back of the forearm
    const nrm = [-(E[1] - J[1]), E[0] - J[0]], nl = Math.hypot(...nrm) || 1, side = d3([nrm[0], nrm[1], 0], [bo[0], bo[1], 0]) > 0 ? 1 : -1, nn = mul(nrm, side / nl);
    for (let i = 0; i < 4; i++) { const b = lp2(J, E, 0.15 + i * 0.17), tip = add(add(b, mul(nn, k * (1.6 - i * 0.2))), mul(sub(E, J), 0.12)); fr += fillS([add(b, mul(sub(E, J), -0.04)), tip, add(b, mul(sub(E, J), 0.07))], M.pelt, { ten: 0, ink: Math.max(1, IW * 0.4) }); }
  }
  const fill = far ? C("farLimb") : C("slate"), shade = far ? C("farLimbT") : C("slateT");
  const muscle = () => { const ow = outer;   // r4: muscle contours: the biceps / thigh split, the forearm / shin swell line, a shade under the joint
    return lineS([add(lp2(R, J, 0.18), mul(n1, ow * w1 * 0.35)), add(lp2(R, J, 0.5), mul(n1, -ow * w1 * 0.05)), add(lp2(R, J, 0.82), mul(n1, -ow * rj * 0.45))], M.heroShade, Math.max(1, K * 0.22), { a: 0.7 })
      + lineS([add(lp2(J, E, 0.12), mul(n2, -ow * wf * 0.5)), add(lp2(J, E, 0.35), mul(n2, -ow * wf * 0.15)), add(lp2(J, E, 0.6), mul(n2, ow * re * 0.2))], M.heroShade, Math.max(0.8, K * 0.16), { a: 0.6 })
      + fillS([add(J, mul(bo, -rj * 0.62)), add(lp2(J, E, 0.2), mul(n2, -ow * wf * 0.9)), add(lp2(J, E, 0.3), mul(n2, -ow * wf * 0.4)), add(J, mul(bo, rj * 0.2)), add(lp2(R, J, 0.75), mul(n1, -ow * w1 * 0.4))], M.heroShade, { a: 0.45 }); };
  let s = fr + grp(polys, { fill, shade, seed: arm ? 71 : 72, pat: [M.bruise, shade], np: 2, pa: far ? 0.2 : 0.42, rimA: far ? 0.4 : 1, ten: 0.38, extra: () => far ? "" : fillS(blob(lp2(R, J, 0.35), w1 * 0.8, w1 * 0.5, 30, 73 + (arm ? 1 : 0)), M.bruise, { a: 0.8 }) + muscle() });
  // the fan
  const dir = L.dir, sz = 1;   // fix 1: feet = splayed webbed fans 12 u, flat
  const ex = cam.V(L.end, dir), ey = cam.V(L.end, L.sideAx), ez = cam.V(L.end, L.back);
  DK = DK || far && false;
  const h = handSvg(E.slice(0, 2), ex, ey, ez, { spread: L.spread, curl: L.curl, th: L.th, size: sz, foot: !arm, glint: far ? 0.3 : 0.9, seed: arm ? 5 : 9, lamp: LAMP });
  s += h.s; out.hands.push({ id: `${L.kind}.${L.sd}`, tip: h.g.tip, low: Math.max(...h.g.web.map((q) => q[1]), ...h.g.lobes.map((lb) => lb.Sc[3][1])), claws: h.g.lobes.map((lb) => lb.Sc[3]) });
  out.drips.push({ p: L.j, d: 1 }, { p: L.end, d: 0.4, px: h.g.tip });
  if (arm) {
    const hh = 9 * k;
    logArm({ owner: `${owner}.arm.${far ? "far" : "near"}`, shoulder: R.slice(0, 2), elbow: J.slice(0, 2), wrist: E.slice(0, 2), k: 1, headH: hh, headW: 17 * k, handLen: 12 * k * E[3], sleeveW: 2.4 * k, cuff: E.slice(0, 2), glove: E.slice(0, 2), side: true, holding: false, fore: 1, edge: false });
    logHand({ owner: `${owner}.arm.${far ? "far" : "near"}`, wrist: E.slice(0, 2), tip: h.g.tip, grip: h.g.knuckle, pose: L.curl > 0.8 ? "hook" : "open", k: 1, headH: hh, big: true });
  }
  return s;
}

// ---- the full figure
function figure(pose, o, t) {
  const R = rig(pose, o, t), view = o.view ?? "q3", fc = o.facing ?? -1, V0 = VIEW[view] ?? VIEW.q3;
  let yaw = o.yaw ?? V0[0]; if (fc > 0) yaw = 180 - yaw;
  const cam = camera({ x: o.x ?? 0, y: o.y ?? 0, k: K, yaw, pitch: o.pitch ?? V0[1], persp: o.persp ?? 0, anchor: o.anchor }); cam.yaw = yaw;
  const out = { eyes: [], hands: [], drips: [], reedTip: null, chin: null, headW: 0 };
  const depth = (q) => cam.P(q)[2], parts = [];
  const { secs, tailS, head } = R, all = [...secs, ...tailS];
  const nearZ = ry([0, 0, 1], yaw * D)[2] >= 0 ? 1 : -1;   // which flank faces the viewer: 1 = its left
  // torso + neck + tail: union of section hulls, blades as bony wedges
  const rings = fine(all).map((s) => ring(s.c, s.tan, s.hw, s.up, s.dn, cam, 16, 2));
  const tpolys = rings.slice(0, -1).map((r, i) => hull(r.concat(rings[i + 1]).map((q) => q.slice(0, 2))));
  const blade = (cs) => { const s2 = secs[2]; return hull([[-2.5, 0.9, 0.55], [4.5, 0.95, 0.55], [1.5, 0.92, 0.95], [2.2, 1.0 + 3.4 / s2.up, 0.62]].map(([dx, fu, fz]) => cam.P(a3(a3(s2.c, m3(s2.tan, dx)), a3(m3([0, 1, 0], s2.up * fu * (fu > 1 ? 1 : 0.98)), m3([0, 0, 1], cs * s2.hw * fz))))).map((q) => q.slice(0, 2))); };
  tpolys.push(blade(1), blade(-1));
  // hip / haunch bone corners
  const torsoExtra = () => {
    let e = "";
    // bruise blotches (5-7, large, on the back and flanks), the near flank only
    Array.from({ length: 11 }, (_, i) => { const u = 1.0 + i * 0.8 + jit(i * 17 + 2, 0.25), sz = u > 8 ? 0.55 : 1;   // r4: seeded dark purple blotches, back + flank + tail
      return [u, 0.25 + 1.0 * hash(i * 13 + 5), (2.0 + 2.2 * hash(i * 7 + 1)) * sz, (1.3 + 1.2 * hash(i * 11 + 3)) * sz]; }).forEach(([u, ang, rx, ry2], i) => {
      const s = secAt(all, u), q = cam.P(secPt(s, ang, 0.96 + 0.0 * i)), q2 = cam.P(secPt(s, Math.PI - ang, 0.96)), pick = depth(secPt(s, ang)) > depth(secPt(s, Math.PI - ang)) ? q : q2;
      e += fillS(blob(pick.slice(0, 2), rx * K * pick[3], ry2 * K * pick[3], i * 23, 80 + i, 10, 0.25), M.bruise, { a: 0.82 });
    });
    // ribs: 6 arcs a side on the sunken waist, the near side; shade line + lit line behind
    for (let i = 0; i < 7; i++) { const u = 2.4 + i * 0.36, s = secAt(all, u), angs = [0.85, 0.4, -0.05, -0.45, -0.75].map((a, j) => a + (j - 2) * 0.04 * i), sideA = nearZ > 0 ? 1 : -1;
      const pts = angs.map((a) => cam.P(secPt(s, sideA > 0 ? a : Math.PI - a, 1.0)).slice(0, 2)), bpts = angs.map((a) => cam.P(secPt({ ...s, c: a3(s.c, m3(s.tan, 0.7)) }, sideA > 0 ? a : Math.PI - a, 1.0)).slice(0, 2));
      e += lineS(pts, M.heroShade, K * (0.7 - i * 0.04), { a: 0.9 }) + lineS(bpts.slice(0, 4), mix(C("slate"), M.moonCut, 0.25), K * 0.3, { a: 0.55 }); }
    // the rotted flank patch on the LEFT flank (9 x 5 u), bare mottled skin with 3 rib lines, 3 limp strips hanging straight
    const fs = secAt(all, 5.9), fc3 = secPt(fs, 0.25, 1), fv = depth(fc3) > depth(fs.c) - 0.5;
    if (fv) { const P = cam.P(fc3), ax = cam.V(fc3, fs.tan), ay = cam.V(fc3, [0, 1, 0]); const pt = (a, b) => add(P, add(mul(ax, a), mul(ay, b)));
      const patch = Array.from({ length: 11 }, (_, i) => { const an = i / 11 * TAU, r = 1 + jit(91 + i, 0.25); return pt(Math.cos(an) * 4.5 * r, Math.sin(an) * 2.5 * r); });
      e += fillS(patch, M.flank, { ink: IW * 0.6, ten: 0.3 }) + fillS(patch.map((q) => lp2(q, P, 0.35)).map((q, i) => add(q, [jit(i, K * 0.3), jit(i + 9, K * 0.3)])), M.flankT, { a: 0.5 });
      [[-2.3, 2.0, 0.3], [-0.3, 2.3, -0.4], [1.9, 1.7, 0.35]].forEach(([a, hh, cv], i) => { const h = hh * 0.9;   // R2-C C10: 3 rib lines across the bare patch (replaces the 4 holes), uneven
        e += lineS([pt(a - cv * 0.5, h), pt(a + cv, h * 0.1), pt(a - cv * 0.3, -h)], mix(M.flankT, M.socket, 0.45), Math.max(1.2, K * 0.16), { a: 0.75 }) + lineS([pt(a + 0.25, h * 0.9), pt(a + cv + 0.25, h * 0.1), pt(a - cv * 0.3 + 0.25, -h * 0.9)], mix(M.flank, M.eye, 0.3), Math.max(0.8, K * 0.08), { a: 0.5 }); });
      [-2.6, 0, 2.4].forEach((a, i) => { const b0 = pt(a, -2.2), L = (3 + i % 2 * 1.5) * K; e += taperS([b0, add(b0, [0, L * 0.5]), add(b0, [jit(i, K * 0.3), L])], K * 0.9, K * 0.3, M.flankT, { ink: IW * 0.4 }); });
    }
    // belly shade + pale veined belly sliver along the bottom
    e += lineS(all.slice(2, 8).map((s) => cam.P(secPt(s, -Math.PI / 2 + (nearZ > 0 ? 0.35 : -0.35) * 0 , 0.98)).slice(0, 2)), mix(C("slate"), M.eye, 0.25), K * 1.1, { a: 0.5 });
    // tail: bruise band and a shadow along the lower edge
    e += lineS(tailS.map((s) => cam.P(secPt(s, -Math.PI / 2, 0.8)).slice(0, 2)), M.heroShade, K * 0.8, { a: 0.6 });
    return e;
  };
  const tDepth = secs.reduce((a, s) => a + depth(s.c), 0) / secs.length;
  parts.push({ z: tDepth, svg: () => grp(tpolys, { fill: C("slate"), shade: C("slateT"), seed: 81, pat: [M.bruise, M.heroShade, C("slate")], np: 4, pa: 0.3, ten: 0.4, extra: torsoExtra }) + maneSvg() });
  // the mane: one slick strip of black wet spikes from behind the skull to the hips, lying back; beads on some tips
  const maneSvg = () => {
    let e = ""; const lift = R.p.spikes;
    const strip = []; for (let u = 0; u <= 7.2; u += 0.4) { const s = secAt(all, u); strip.push(hull([secPt(s, Math.PI / 2, 1.04), secPt(s, Math.PI / 2 - 0.5, 0.97), secPt(s, Math.PI / 2 + 0.5, 0.97), secPt(secAt(all, u + 0.4), Math.PI / 2, 1.04), secPt(secAt(all, u + 0.4), Math.PI / 2 - 0.5, 0.97), secPt(secAt(all, u + 0.4), Math.PI / 2 + 0.5, 0.97)].map((q) => cam.P(q).slice(0, 2)))); }
    const locks = [];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 27; i++) {   // r4: skull to hip (u 0 -> 7.4), long wet black spikes, tallest over the shoulders
      const u = 0.05 + i * 0.27 + row * 0.13, s = secAt(all, u), zz = (row ? -1 : 1) * 0.35 * (hash(i * 3 + row) - 0.2), b = secPt(s, Math.PI / 2 + zz, 0.97);
      const bell = 1 + 1.0 * Math.exp(-((u - 1.8) ** 2) / 1.4) + 0.45 * Math.exp(-((u - 6) ** 2) / 1.5), L = (3.0 + 2.8 * hash(i * 7 + row * 3)) * bell * (row ? 0.8 : 1) * (u > 7 ? 0.6 : 1) + lift * 1.2;
      let N = x3(x3(s.tan, [0, 1, 0]), s.tan); N = n3(l3(N) < 0.1 ? [0, 1, 0] : N); if (N[1] < 0) N = m3(N, -1);
      const d = n3(a3(m3(s.tan, 1), m3(N, 0.85 + 0.5 * hash(i + 31) + lift * 0.35))), side = m3(x3(s.tan, N), (hash(i * 5 + row) - 0.5) * 0.7);
      const m1 = a3(b, m3(a3(d, side), L * 0.55)), tip = a3(m1, m3(n3(a3(d, m3(N, -0.45))), L * 0.5));
      locks.push({ z: depth(b) + row * -0.01, row, P: [b, m1, tip].map((q) => cam.P(q).slice(0, 2)), w: (0.75 + 0.55 * hash(i * 11)) * K, tip });
    }
    locks.sort((a, b) => a.z - b.z);
    e += grp(strip, { fill: C("pelt"), shade: C("peltT"), seed: 87, rimA: 0.5, ink: IW });
    e += locks.map((l) => fillS(LK.taperPts(l.P, l.w, K * 0.12, K * 0.2, 5), l.row ? C("peltT") : C("pelt"), { ink: Math.max(1, IW * 0.55), ten: 0.45 })
      + (DK ? "" : lineS(l.P.slice(0, 2).map((q) => add(q, [RIM.side * K * 0.2, -K * 0.2])), RIM.col, Math.max(0.8, K * 0.12), { a: 0.45 }))).join("");
    if ((o.wet ?? 1) > 0 && !DK) locks.filter((l, i) => i % 7 === 3).forEach((l) => { e += `<circle cx="${f1(l.P[2][0])}" cy="${f1(l.P[2][1] + K * 0.25)}" r="${f1(Math.max(1.4, K * 0.32))}" fill="${M.bead}"/><circle cx="${f1(l.P[2][0] - K * 0.1)}" cy="${f1(l.P[2][1] + K * 0.15)}" r="${f1(Math.max(0.6, K * 0.1))}" fill="${M.beadT}"/>`; out.drips.push({ p: l.tip, d: 0.3 }); });
    return e;
  };
  // the reed (snapped, stained, caught behind the left shoulder) + 3 straight river-weed strips over the left shoulder
  const loveSvg = () => {
    let e = ""; const s3a = secAt(all, 2.7), rb = secPt(s3a, Math.PI / 2 - 0.35, 1.0), rd = n3(a3(a3(m3(s3a.tan, 0.55), [0, 1, 0]), [0, 0, 0.15]));
    const rt = a3(rb, m3(rd, 14)), RB = cam.P(rb), RT = cam.P(rt); out.reedTip = RT.slice(0, 2);
    const dv = sub(RT, RB), n = mul([-dv[1], dv[0]], 1 / (Math.hypot(...dv) || 1));
    e += taperS([RB, lp2(RB, RT, 0.5), RT].map((q) => q.slice(0, 2)), K * 1.0, K * 0.8, C("creatureReed"), { ink: IW * 0.7 });
    if (!DK) e += lineS([lp2(RB, RT, 0.1), lp2(RB, RT, 0.95)].map((q) => add(q, mul(n, K * 0.22))), M.creatureReedT, K * 0.25) + [0.3, 0.62].map((u) => lineS([add(lp2(RB, RT, u), mul(n, -K * 0.5)), add(lp2(RB, RT, u), mul(n, K * 0.5))], M.creatureReedT, K * 0.2)).join("");
    e += fillS([add(RT, mul(n, K * 0.5)), add(add(RT, mul(dv, 0.06)), mul(n, K * 0.1)), add(add(RT, mul(dv, 0.035)), mul(n, -K * 0.2)), add(add(RT, mul(dv, 0.07)), mul(n, -K * 0.45)), add(RT, mul(n, -K * 0.5))], C("creatureReedT"), { ten: 0, ink: IW * 0.5 });
    const sw = Math.sin((t - 0.13) * TAU * 1.4) * 0.35;
    [[0.9, 7], [1.6, 10], [2.3, 13], [3.0, 8], [4.3, 11], [5.4, 9], [6.5, 7]].forEach(([u, L], i) => { const s = secAt(all, u), b = secPt(s, Math.PI / 2 - 0.4, 1.02), B = cam.P(b), E = cam.P(a3(b, [sw * (i + 1) * 0.3, -L, 0]));
      e += taperS([B, add(lp2(B, E, 0.35), [K * 0.5 * (i % 2 ? 1 : -1), 0]), add(lp2(B, E, 0.7), [-K * 0.45 * (i % 2 ? 1 : -1), 0]), E].map((q) => q.slice(0, 2)), K * (1.0 + hash(i) * 0.4), K * 0.35, i % 2 ? C("creatureWeedT") : C("creatureWeed"), { ink: Math.max(1, IW * 0.5), seed: i }); out.drips.push({ p: a3(b, [0, -L, 0]), d: 0.5 }); });
    return e;
  };
  const leftZ = depth(secPt(secAt(all, 2.5), 0, 1)) - depth(secAt(all, 2.5).c);
  parts.push({ z: tDepth + (leftZ > 0 ? 0.6 : -0.6), svg: loveSvg });
  // head
  parts.push({ z: depth(head.hinge) + 1.5, svg: () => headSvg(head, cam, o, t, out) });
  // limbs
  R.limbs.forEach((L) => parts.push({ z: (depth(L.root) + depth(L.j) + depth(L.end)) / 3 + (L.kind === "legs" ? 0.2 : 0), svg: () => limbSvg(L, cam, o, out, o.owner ?? "tok") }));
  parts.sort((a, b) => a.z - b.z);
  // contact shadow on the floor
  let sh = "";
  if (o.shadow !== false && R.p.lift < 6 && R.p.tilt < 30) { const c1 = cam.P([20 + R.p.dx, o.floor ?? 0, 0]); sh = `<ellipse cx="${f1(c1[0])}" cy="${f1(c1[1])}" rx="${f1(42 * K * Math.max(0.45, Math.abs(Math.cos(yaw * D))) + 14 * K)}" ry="${f1(8 * K * Math.max(0.35, Math.sin(cam.pitch ?? 0.2)))}" fill="${M.ink}" opacity=".35"/>`; }
  out.drips.push({ p: tailS[tailS.length - 1].c, d: 0.6 }, { p: secPt(tailS[1], -Math.PI / 2, 1), d: 0.5 });
  [2.6, 3.6, 4.6, 5.6].forEach((u) => out.drips.push({ p: secPt(secAt(all, u), -Math.PI / 2, 0.98), d: 0.5 }));   // r4: the belly drips
  return { cam, parts, out, sh, R };
}
// drips: one drop every .4-.7 s per source, falling to the floor below it; a 1 u dark dot where it lands. Still: 8-12 drops.
function dripSvg(cam, srcs, t, floor = 0) {
  let s = "";
  srcs.forEach((d, i) => {
    const A = d.px ? [...d.px, 0, 1] : cam.P(d.p), F = cam.P([d.p[0], floor, d.p[2]]), P = 0.4 + 0.3 * hash(i * 7.3 + 1), u = ((t + hash(i * 3.1) * P) % P) / P, sc = A[3] ?? 1;
    const r = Math.max(1.5, K * 0.35 * sc);
    if (u < 0.55) { const y = lerp(A[1], F[1], (u / 0.55) ** 2); if (y < F[1] - r) s += `<ellipse cx="${f1(A[0])}" cy="${f1(y)}" rx="${f1(r * 0.75)}" ry="${f1(r * 1.5)}" fill="${M.bead}" opacity=".85"/><ellipse cx="${f1(A[0] - r * 0.2)}" cy="${f1(y - r * 0.4)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.5)}" fill="${M.beadT}"/>`; }
    else s += `<circle cx="${f1(A[0])}" cy="${f1(A[1] + r * (u - 0.55) * 1.5)}" r="${f1(r * (0.4 + (u - 0.55)))}" fill="${M.bead}" opacity=".8"/>`;
    s += `<ellipse cx="${f1(F[0] + jit(i * 5, K))}" cy="${f1(F[1] + jit(i * 9, K * 0.2))}" rx="${f1(K * 0.55 * sc)}" ry="${f1(K * 0.22 * sc)}" fill="${M.puddleT}" opacity=".9"/>`;
  });
  return s;
}
let LAST = null;
export function body(pose = "crouch", o = {}, t = 0) {
  K = o.k ?? 11; IW = clamp(K * 0.26, 2, 4.5); setLight(o); LAMP = o.lamp ?? 0; BOX = [1e9, 1e9, -1e9, -1e9];
  const vis = o.vis ?? 1, wet = o.wet ?? 1;
  DK = vis < 0.55; const F = figure(pose, o, t);
  let s = vis >= 0.2 ? F.sh : "", art = F.parts.map((p) => p.svg()).join("");
  DK = false;
  if (vis >= 0.2) s += art;
  else if (vis > 0) {   // glints only: eyes and claw tips
    const a = f1(vis / 0.2 * 100) / 100;
    s += F.out.eyes.map((e) => `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(K * 1.5)}" fill="${M.eye}" opacity="${a * 0.25}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(K * 0.95)}" fill="${M.eye}" opacity="${a}"/>`).join("");
    s += F.out.hands.flatMap((h) => h.claws).map((c) => `<path d="M${f1(c[0] - K * 0.6)},${f1(c[1] - K * 0.8)} q${f1(K * 0.7)},${f1(K * 0.2)} ${f1(K * 0.6)},${f1(K * 0.9)}" stroke="${M.moonCut}" stroke-width="${f1(Math.max(1, K * 0.15))}" fill="none" opacity="${a}"/>`).join("");
  }
  if (wet > 0) s += dripSvg(F.cam, F.out.drips.filter((d, i) => i % (wet < 0.5 ? 2 : 1) === 0), t, o.floor ?? 0);
  LAST = { box: BOX.slice(), mouthH: F.out.mouthH ?? 0, reedTip: F.out.reedTip, low: Math.max(...F.out.hands.map((h) => h.low)), headW: F.out.headW, eyes: F.out.eyes, hands: F.out.hands.map((h) => h.tip), tips: Object.fromEntries(F.out.hands.map((h) => [h.id, h.tip])), chin: F.out.chin };
  LAST.hero = LAST.reedTip ? LAST.low - LAST.reedTip[1] : 0; BOX = null;
  return s;
}
export function measure(pose = "crouch", o = {}, t = 0) { const save = CID; const g = globalThis.__ARMLOG, h = globalThis.__HANDLOG; globalThis.__ARMLOG = globalThis.__HANDLOG = undefined; body(pose, o, t); globalThis.__ARMLOG = g; globalThis.__HANDLOG = h; CID = save; return LAST; }
export const last = () => LAST;
// fix 9: a world point (u, floor space) -> screen px through the same camera body() uses (place a bed edge where the rig's hands reach)
export function project(o, q) { const V0 = VIEW[o.view ?? "q3"] ?? VIEW.q3; let yaw = o.yaw ?? V0[0]; if ((o.facing ?? -1) > 0) yaw = 180 - yaw;
  return camera({ x: o.x ?? 0, y: o.y ?? 0, k: o.k ?? 11, yaw, pitch: o.pitch ?? V0[1], persp: o.persp ?? 0, anchor: o.anchor }).P(q).slice(0, 2); }

// =====================================================================  HEAD CLOSE-UP (the rig's own head + a neck stub, hinge at c)
export function head(c = {}, st = {}, t = 0) {
  K = st.k ?? 28; IW = clamp(K * 0.16, 3, 4.5); setLight(st); LAMP = st.lamp ?? 0;
  const R = rig("crouch", { mouth: st.mouth ?? 0, flare: st.flare ?? (st.mouth > 0.2 ? 1 : 0) }, t), H = R.head, yaw0 = st.yaw ?? 22;
  H.F = [-1, 0, 0]; H.U = [0, 1, 0]; H.L = [0, 0, 1]; H.hinge = [0, 0, 0];
  let yaw = yaw0; if ((st.facing ?? -1) > 0) yaw = 180 - yaw;
  const cam = camera({ x: c.x, y: c.y, k: K, yaw, pitch: st.pitch ?? 6 }); cam.yaw = yaw;
  const vis = st.vis ?? 1; if (vis <= 0) return "";
  DK = vis < 0.55;
  // neck stub behind the skull with its mane
  const secs = [[-3, 1.2, 5.4, 4.8, 5], [-8, 0.5, 6.2, 6, 6.5], [-14, -0.5, 8, 8, 9], [-21, -1, 9, 9, 10]].map(([x, y, hw, up, dn]) => ({ c: [-x, y, 0], hw, up, dn, tan: [1, 0, 0] }));
  const rings = secs.map((s) => ring(s.c, s.tan, s.hw, s.up, s.dn, cam, 14));
  let s = grp(rings.slice(0, -1).map((r, i) => hull(r.concat(rings[i + 1]).map((q) => q.slice(0, 2)))), { fill: C("slate"), shade: C("slateT"), seed: 101, pat: [M.bruise, M.heroShade], np: 3, pa: 0.35, extra: () => fillS(blob(cam.P([9, 4, 4]).slice(0, 2), K * 3, K * 2, 0, 102), M.bruise, { a: 0.8 }) });
  for (let i = 0; i < 14; i++) { const x = 2 + i * 1.5, b = [x, lerp(5.4, 8.5, i / 13) + 0.4, (i % 2 ? -1 : 1) * 1.2], L = 3.2 + 2.5 * hash(i * 3) + (st.mouth > 0.2 ? 1 : 0);
    const P = [b, a3(b, [L * 0.55, L * 0.55, 0]), a3(b, [L * 1.05, L * 0.3, 0])].map((q) => cam.P(q).slice(0, 2)); s += fillS(LK.taperPts(P, K * (1.5 + hash(i) * 0.6), K * 0.12, K * 0.2, i), i % 2 ? C("peltT") : C("pelt"), { ink: IW * 0.55 }); }
  [[4, 10], [6.5, 14], [9, 8]].forEach(([x, L], i) => { const B = cam.P([x, 5.5, 5]), E = cam.P([x + 0.4, 5.5 - L, 5.5]); s += taperS([B, lp2(B, E, 0.5), E].map((q) => q.slice(0, 2)), K * 1.1, K * 0.4, i % 2 ? C("creatureWeedT") : C("creatureWeed"), { ink: IW * 0.5 }); });
  const out = { eyes: [], hands: [], drips: [] };
  s += headSvg({ ...H, mouth: st.mouth ?? 0, flare: st.flare ?? (st.mouth > 0.2 ? 1 : 0), pupil: st.pupil ?? 0, br: Math.sin(t * TAU * 1.4) }, cam, { gulp: st.gulp, eye: st.eye }, t, out);
  DK = false;
  if ((st.wet ?? 1) > 0) s += dripSvg(cam, [{ p: [-11, -1.5, 0], d: 1 }, { p: [-6, -3, 2], d: 1 }, { p: [4, -4, 3], d: 1 }, { p: [-2, -5.5, -1], d: 1 }].map((d) => ({ ...d })), t, -14);
  LAST = { eyes: out.eyes, headW: out.headW, chin: out.chin, gape: (() => { const ja = (st.mouth ?? 0) <= 0.3 ? 0 : 0; return ja; })() };
  return st.vis != null && vis < 0.2 ? `<g opacity="${f1(vis / 0.2 * 10) / 10}">${s}</g>` : s;
}

// =====================================================================  FRAME-0 ARM (1, 2): from the black, bent elbow, bony knob, wet, the hand opening at the top
export function arm0(c = {}, st = {}, t = 0) {
  const k = st.k ?? 21; K = k; IW = 4.5; setLight({ light: 1, ...st }); LAMP = 0;
  const pts = st.pts ?? [[81, -166], [253, -296]], Cc = [c.x, c.y], E = add(Cc, pts[0]), W = add(Cc, pts[1]), rot = st.rot ?? -62, vis = st.vis ?? 1;
  if (vis <= 0) return "";
  const yo = [[0, 10], [0.8, 4], [1.55, 0], [2.5, 2], [4, 2]], tr = (keys, x) => { for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], x)); return keys[keys.length - 1][1]; };
  const dy = st.still ? 0 : tr(yo, t), Wt = add(W, [0, dy]), Et = add(E, [0, dy * 0.5]);
  DK = vis < 0.55;
  const bend = sub(add(sub(Et, Cc), sub(Et, Wt)), [0, 0]), bo = mul(bend, 1 / (Math.hypot(...bend) || 1));
  const polys = [hull(circ(Cc, 42).concat(circ(lp2(Cc, Et, 0.5), 37), circ(Et, 34))), hull(circ(Et, 34).concat(circ(lp2(Et, Wt, 0.45), 26), circ(Wt, 18))),
    hull(circ(add(Et, mul(bo, 16)), 30, 9).concat([add(Et, mul(bo, 58))])), circ(Wt, 21, 10)];
  let s = "";
  const sw = Math.sin(t * 2.2) * 3;
  [[-30, 120], [10, 150]].forEach(([x, L], i) => { const B = add(Cc, [x, -18 + i * 8]); s += taperS([B, add(B, [sw * (i ? 1 : -1), L * 0.5]), add(B, [sw * (i ? 1 : -1) * 1.5, L])], 16, 6, i ? C("creatureWeedT") : C("creatureWeed"), { ink: 2.5 }); });
  s += grp(polys, { fill: C("arm0"), shade: C("arm0T"), seed: 111, pat: [M.bruise, C("arm0T")], np: 3, pa: 0.3, rimW: 7, lit: [k * 0.5, -k * 0.7], extra: () => [[0.3, 0.2, 34, 18], [0.62, -0.1, 30, 14], [0.8, 0.25, 22, 11]].map(([u, off, rx, ryy], i) => { const P = u < 0.5 ? lp2(Cc, Et, u * 2) : lp2(Et, Wt, (u - 0.5) * 2); return fillS(blob(add(P, mul(bo, off * 40)), rx, ryy, -40 + i * 20, 112 + i), M.bruise, { a: 0.85 }); }).join("") + lineS([add(Et, mul(bo, -8)), add(Et, mul(bo, 40))], M.ink, 2.4) + lineS([lp2(Et, Wt, 0.2), lp2(Et, Wt, 0.7)].map((q) => add(q, mul([-bo[1], bo[0]], 0))), mix(C("arm0"), M.moonCut, 0.5), 3, { a: 0.6 }) });
  // pelt spikes at the emergence (five)
  for (let i = 0; i < (st.spikes ?? 5); i++) { const B = add(Cc, [-40 + i * 20, -10 - (i % 2) * 14]), L = 26 + hash(i * 3 + 2) * 30; s += fillS(LK.taperPts([B, add(B, [L * 0.2, -L * 0.6]), add(B, [L * 0.65, -L])], 20, 2, 4, i), C("pelt"), { ink: 2.5 }); }
  // moon cut along the top of the forearm + wrist (crispest edge)
  if (!DK) s += lineS([lp2(Et, Wt, 0.1), lp2(Et, Wt, 0.55), Wt].map((q, i) => add(q, mul([bo[1], -bo[0]], -(30 - i * 9) * 0.85))), M.moonCut, 6, { a: 0.85 * (st.glint ?? 1) });
  DK = false;
  const hs = hand({ x: Wt[0], y: Wt[1] }, { k, rot: rot + (t > 1.55 ? -4 * ss(1.55, 2, t) : 0), spread: st.spread ?? 0.5, curl: st.curl ?? 0.3, th: 1, arm0: true, glint: st.glint ?? 1, vis, light: 1, noLog: true, ...(st.hand ?? {}) }, t);
  s += hs;
  // beads on the forearm
  if (vis >= 0.2) for (let i = 0; i < (st.beads ?? 3); i++) { const P = add(lp2(Et, Wt, 0.2 + i * 0.3), [jit(i, 8), 20 + ((t * 40 + i * 37) % 60)]); s += `<ellipse cx="${f1(P[0])}" cy="${f1(P[1])}" rx="4" ry="9" fill="${M.bead}" opacity=".85"/><ellipse cx="${f1(P[0] - 1)}" cy="${f1(P[1] - 3)}" rx="1.3" ry="3" fill="${M.beadT}"/>`; }
  const tip = handTip({ x: Wt[0], y: Wt[1] }, { k, rot, spread: st.spread ?? 0.5, curl: st.curl ?? 0.3, th: 1 });
  logArm({ owner: st.owner ?? "tok.arm0", shoulder: Cc, elbow: Et, wrist: Wt, k: 1, headH: 9 * k, headW: 17 * k, handLen: 12 * k, sleeveW: 84, cuff: Wt, glove: Wt, side: true, holding: false, fore: 1, edge: true });
  logHand({ owner: st.owner ?? "tok.arm0", wrist: Wt, tip, grip: add(Wt, rot2([3.6 * k, 0], rot)), pose: "open", k: 1, headH: 9 * k, big: true });
  return vis < 0.2 ? `<g opacity="${f1(vis / 0.2 * 10) / 10}">${s}</g>` : s;
}
export function arm0Measure(c = {}, st = {}) {
  const k = st.k ?? 21, pts = st.pts ?? [[81, -166], [253, -296]], Cc = [c.x, c.y], E = add(Cc, pts[0]), W = add(Cc, pts[1]);
  const A = handAxes(k, st.rot ?? -62, 1), g = handParts(W, A.ex, A.ey, A.ez, { spread: st.spread ?? 0.5, curl: st.curl ?? 0.3, th: 1 });
  const hi = g.lobes.map((lb) => lb.Sc[3]).concat([g.tip]).reduce((a, b) => b[1] < a[1] ? b : a);
  return { armPx: Math.round(dist(Cc, E) + dist(E, W) + dist(W, g.tip)), reachPx: Math.round(dist(Cc, hi)), handPx: Math.round(dist(W, g.tip)), forearmPx: Math.round(dist(E, W)) };
}

// =====================================================================  INVISIBLE TRACES: wet prints (8, 10, 14) and the blanket dent (11-14)
export function prints(st = {}, t = 0) {
  const k = st.k ?? 14, sq = st.squash ?? 0.5, P = st.pts ?? [], born = st.born ?? [];
  let s = "", prev = null;
  P.forEach(([x, y, deg], i) => {
    const toe = (deg ?? 0) + (i % 2 ? 20 : -20), M2 = (a, b) => { const r = rot2([a * k, b * k], toe); return [x + r[0], y + r[1] * sq]; };
    if (st.drag !== false && prev) s += lineS([add(prev, [0, 2 * k * sq]), lp2(add(prev, [0, 2 * k * sq]), [x, y], 0.5).map((v, j) => v + (j ? jit(i, k * 0.6) * sq : 0)), [x, y]], M.printsT, k * 0.5, { a: 0.7 });
    const heel = blob(M2(1.5, 0), k * 2.2, k * 1.9 * sq, toe, 140 + i, 10, 0.1), fan = [M2(2.5, -2.2), M2(6.5, -4.4), M2(8, -2.4), M2(9, 0), M2(8, 2.4), M2(6.5, 4.4), M2(2.5, 2.2)];
    const rimOn = born[i] != null && t >= born[i] && t < born[i] + 4 / 30;
    s += fillS(fan, M.prints, { ten: 0.3 }) + fillS(heel, M.prints) + fillS(blob(M2(4, 0), k * 2.2, k * 1.4 * sq, toe, 150 + i), M.printsT, { a: 0.6 });
    [-3.4, 0, 3.4].forEach((b, j) => { const A = M2(9.2 + (j === 1 ? 0.6 : 0), b * 1.1), B = M2(11.2 + (j === 1 ? 0.6 : 0), b * 1.25); s += lineS([A, B], M.printsT, k * 0.55); });
    s += lineS(fan.concat([heel[3], heel[5]]).slice(0, 7), rimOn ? M.moonCut : M.printsRim, rimOn ? k * 0.4 : k * 0.22, { a: rimOn ? 0.95 : 0.6 });
    [0, 1, 2].slice(0, 2 + (i % 2)).forEach((j) => { const D2 = M2(-2 + j * 3, (j % 2 ? -1 : 1) * 6.5); s += `<ellipse cx="${f1(D2[0])}" cy="${f1(D2[1])}" rx="${f1(k * 0.55)}" ry="${f1(k * 0.55 * sq)}" fill="${M.printsT}"/>`; });
    prev = [x, y];
  });
  return s;
}
export function dent(st = {}, t = 0) {
  const k = st.k ?? 10, sq = st.squash ?? 0.55, x = st.x ?? 540, y = st.y ?? 1000, el = Math.max(0, t - (st.t0 ?? 0)), r = (a, b) => { const q = rot2([a * k, b * k * sq], st.deg ?? 0); return [x + q[0], y + q[1]]; };
  let s = "";
  const wet = 15 + el * 2;   // the wet patch spreads 2 u a second
  s += fillS(blob([x, y], wet * k * 0.75, wet * k * 0.5 * sq, st.deg ?? 0, 160, 12, 0.12), M.ink, { a: 0.15 });
  // 4 fold wedges pulling toward the dent
  [[-24, -12], [22, -13], [-20, 14], [25, 12]].forEach(([a, b], i) => { const A = r(a, b), B = r(a * 0.45, b * 0.45); const n = mul([-(B[1] - A[1]), B[0] - A[0]], 1 / (dist(A, B) || 1)); s += fillS([add(A, mul(n, k * 1.3)), B, add(A, mul(n, -k * 1.3))], M.ink, { a: 0.28, ten: 0 }) + lineS([add(A, mul(n, k * 1.1)), B], M.moonCut, k * 0.25, { a: 0.18 }); });
  // the narrow haunch dent 30 x 22 u, 5-6 u deep: shade crescent + lit lip
  s += fillS(blob(r(0, 0), 15 * k, 11 * k * sq, st.deg ?? 0, 161, 12, 0.08), M.ink, { a: 0.32 }) + fillS(blob(r(-1.5, 1.5), 11 * k, 7.5 * k * sq, st.deg ?? 0, 162, 12, 0.1), M.ink, { a: 0.22 });
  s += lineS([r(-14, 3), r(-8, 10), r(4, 11.5), r(13, 6)], M.moonCut, k * 0.45, { a: 0.22 });
  if (st.fists !== false) [[-9, -15], [9, -16]].forEach(([a, b], i) => { s += fillS(blob(r(a, b), 3.6 * k, 3 * k * sq, 0, 170 + i), M.ink, { a: 0.3 }); });
  if (st.tail !== false) s += lineS([r(15, 2), r(26, 6), r(36, 4), r(44, -2)], M.ink, 4 * k * sq * 1.2, { a: 0.26 }) + lineS([r(15, 4), r(26, 8.2), r(36, 6.2), r(44, 0)], M.moonCut, k * 0.3, { a: 0.15 });
  for (let i = 0; i < 6; i++) { const D2 = r(-18 + hash(i * 3) * 40, -14 + hash(i * 5) * 28); s += `<ellipse cx="${f1(D2[0])}" cy="${f1(D2[1])}" rx="${f1(k * 0.6)}" ry="${f1(k * 0.6 * sq)}" fill="${M.ink}" opacity=".35"/>`; }
  return s;
}

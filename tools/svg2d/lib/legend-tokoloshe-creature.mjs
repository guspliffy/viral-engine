// The Tokoloshe: THE CREATURE (T4 round 2, 4 Dec 2026), prefix TC. Code-drawn 2D SVG (hand-cut paths per view, no 3D rig), deterministic (hash seeds + t only).
// Spec: storyboards/series/legend/tokoloshe/CREATURE-BRIEF.md v2 + SOL-BUILD-PROMPTS-R2.md section 1-2. Every colour is LK.M (legend-tokoloshe-look.mjs); no hex here.
// A RIVER animal (eel, otter, toad, deep-water fish): never a person. No nose, lips, brows, chin, ears, whiskers. Hands = fans: 3 hooked black claw lobes + thumb, one web with 2 notches.
//
// USAGE   import * as TC from "./legend-tokoloshe-creature.mjs";   TC.resetIds() once per svg (clip ids), LK.mood(threat) FIRST. Units: u = 1 cm of the creature; px = screen.
//   TC.body(pose, o, t)  full figure. pose "crouch" (default, mouth shut, head level, throat pulse) | "hiss" (mouth 30 deg, gills flare, spikes lift).
//        o { x, y (screen px of the floor point under the shoulder blades), k (px per u; 3/4 front full figure 11, side sheet 5.5), facing -1 (left, default) | 1 (right),
//            view "q3" (true 3/4, default) | "side" | "front" | "back", vis 0..1 (0 = only drips; < .2 glints (eyes, claw tips, wet slivers); .2-.55 dark silhouette; > .55 colour),
//            wet 1 (0..1: drips, glints), mouth 0..1 (0 shut, .3 hiss, 1 gape), look 1 (0 none) , owner "tok" }  t seconds (breath 1.4 Hz, throat, tail, drips)
//        Origin: x = under the blade tips, floor y; side view runs nose x-28 u .. tail tip x+80 u (facing -1). Hump 44 u, blades 40, knee 38, head top 28, eyes 25.
//        Arms 11 + 15 u + hand 12 u (planted: wrist ~12 u up); legs 13 + 16 u; tail 36 u flat. Logs logArm + logHand once per arm and hand (owner + ".arm.near" ...).
//   TC.hand(c, st, t)    one hand. c { x, y } = the WRIST in screen px. st { k (px/u; frame 0 21 = 252 px), rot (deg, 0 = fingers point screen-right, 90 = down), spread 0..1 (0 = one blade,
//        .5 = open, 1 = slapped flat), curl 0..1 (claws hook harder; 1 = pressed on a hand), hk 1 | -1 (side the claws curl to), th 1 | -1 (thumb side), arm0 true (frame-0 skin: arm0 / web0),
//        lamp 0..1 (web glows amber), glint 0..1 (moon cut on claws + knuckle edge), vis 0..1 (stages as body), reveal 0..1 (wrist -> claw tips, the shot-4 fade), wet 1, view "top" (claws
//        short, web folded: the shot-26 hand), owner, noLog }   Length wrist -> middle claw tip = 12 u.  TC.handTip(c, st) -> [x, y] of the middle claw tip.
//   TC.arm0(c, st, t)    the frame-0 reaching arm from the black. c = emergence point (ref (228,1698)). st { k 21, pts [[x,y] elbow, wrist] screen px offsets from c (default the ref), rot (hand
//        angle, -62), spread .55, vis, glint 1, spikes 5, weed 2, beads 3 } -> arm 72 px at the emergence to 36 px at the wrist, pelt spikes, weed, a hand of 12 u * k.
//   TC.eyes(c, st, t)    the eye pair in the dark. c = centre between the eyes. st { gap 330 px, disc 44 (diameter px), socket 88 (px), pupil 0..1 (0 = pinpoint 16 %, 1 = 60 % swell, shot 27),
//        vis, look [dx, dy] px, blink true (membrane slides across 3 frames every 3.5 s), halo .25 }
//   TC.head(c, st, t)    side head close-up (hinge at c). st { k 28, mouth 0 shut | .3 hiss | 1 gape (17 u tall), gulp -1..1 (-1 = off, 0..1 stone travels down the pouch), facing -1, flare 0..1 (gills),
//        lamp 0..1 (thin skin glows), vis, eye true (draw the eye), wet 1, owner }
//   TC.hands(c, st, t)   (shot 26) = TC.hand with view "top" + curl 1 (claws resting on skin, never piercing). TC.measure(c, st) -> screen boxes for the checks of the sheets.
//   Details of love: 1 the snapped reed + 3 river-weed strips over the left shoulder (swing 4 frames late) 2 the throat pouch (pulses, pulls taut, the stone lump) 3 amber light through the web,
//   pouch and jaw-corner skin, one bead of water on every spike tip. The rotted left flank patch (9 x 5 u, 3 limp strips) is drawn in side / q3 / back.
import * as LK from "./legend-tokoloshe-look.mjs";
import { logArm, logHand } from "./limbs.mjs";

const { M, hash, lerp, clamp, mix } = LK;
const TAU = Math.PI * 2;
const f1 = (v) => Math.round(v * 10) / 10;
let CID = 0;
export const resetIds = () => { CID = 0; };
const nid = () => "tc" + (CID++);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
const lp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dirA = (a) => [Math.cos(a), Math.sin(a)];
const rotp = (p, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const sm = (pts, closed = true, ten = 0.5) => LK.smoothPath(pts, closed, ten);
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-6), 0, 1); return u * u * (3 - 2 * u); };
const sub1 = (pts, i, j) => pts.slice(i, j);
// map u -> screen px:  o origin px, kx / ky px per u (negative kx = mirrored), rot deg about o (applied first, in u)
const mk = (ox, oy, kx, ky, rot = 0) => (p) => { const q = rot ? rotp(p, rot) : p; return [ox + q[0] * kx, oy + q[1] * ky]; };
// a point on a polyline at u 0..1 of its length
function along(pl, u) { let tot = 0; const L = []; for (let i = 1; i < pl.length; i++) { L.push(dist(pl[i - 1], pl[i])); tot += L[i - 1]; } let d = u * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const w = clamp(d / (L[i] || 1), 0, 1); return { p: lp2(pl[i], pl[i + 1], w), t: sub(pl[i + 1], pl[i]) }; } d -= L[i]; } return { p: pl[0], t: [1, 0] }; }

// ---- colour access: DK = dark silhouette stage (everything the pelt colour)
let DK = false, K = 10;
const col = (k) => DK ? M.pelt : M[k];
const iw = () => clamp(K * 0.28, 1.5, 3);     // ink width px: 3 px at k >= 11, thinner on small figures
// painted part: pts in u, map m; kf lit key, kt tone key
function part(m, pts, kf, kt, o = {}) {
  const P = pts.map(m);
  if (DK) return LK.paint(P, { id: nid(), fill: M.pelt, ink: o.ink ?? iw(), seed: o.seed ?? 1, ten: o.ten ?? 0.4 });
  return LK.paint(P, { id: nid(), fill: M[kf], shade: M[kt], rim: o.rim, rimW: o.rimW ?? 0, side: o.side ?? 1, off: o.off ?? clamp(K * 0.18, 1, 3), cols: o.cols ?? (o.np === 0 ? undefined : [M[kt], M[kf]]),
    np: o.np ?? 2, pa: o.pa ?? 0.3, seed: o.seed ?? 1, ink: o.ink ?? iw(), kd: 0.25, ten: o.ten ?? 0.4, extra: o.extra });
}
const flat = (m, pts, c, o = {}) => `<path d="${sm(pts.map(m), true, o.ten ?? 0.35)}" fill="${c}"${o.a ? ` opacity="${o.a}"` : ""}/>`;
const line = (m, pts, c, w, o = {}) => `<path d="${sm(pts.map(m), false, o.ten ?? 0.4)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${o.a ? ` opacity="${o.a}"` : ""}/>`;
const strokeW = (u) => Math.max(1, u * K);
const ell = (c, rx, ry, rot = 0, N = 12) => Array.from({ length: N }, (_, i) => add(c, rotp([Math.cos(i / N * TAU) * rx, Math.sin(i / N * TAU) * ry], rot)));
const limbPts = (cl, w0, w1, swell = 0, seed = 1) => LK.taperPts(cl, w0, w1, swell, seed);

// ---- staged visibility: glints (always the wet slivers + eyes), dark silhouette, colour
function staged(vis, fn, glint) {
  if (vis <= 0) return "";
  let s = "";
  if (vis > 0.2) s += `<g opacity="${f1(clamp((vis - 0.2) / 0.1, 0, 1) * 10) / 10}">${(DK = true, fn(true))}</g>`;
  if (vis > 0.55) s += `<g opacity="${Math.round(clamp((vis - 0.55) / 0.2, 0, 1) * 100) / 100}">${(DK = false, fn(false))}</g>`;
  DK = false;
  if (glint) s += `<g opacity="${Math.round(clamp(vis / 0.2, 0, 1) * 100) / 100}">${glint()}</g>`;
  return s;
}

// ---- wet: seeded drips (one drop every .4-.7 s per source), 1 u dark dot where it lands
function drips(m, srcs, t, seed, floorY = 0) {
  let s = "";
  srcs.forEach((p, i) => {
    const per = 0.4 + 0.3 * hash(seed + i * 5.1), ph = hash(seed + i * 9.7) * per, tt = ((t + ph) % per + per) % per, hang = per * 0.45, n0 = Math.floor((t + ph) / per);
    const dy = floorY - p[1];
    if (dy < 2) return;
    const fall = Math.sqrt(2 * dy / 420);         // 420 u/s^2: a drop from 30 u lands in .38 s
    const tf = tt - hang;
    let q, r = 0.2;
    if (tf < 0) { q = [p[0], p[1] + 0.35 * (tt / hang)]; r = 0.14 + 0.1 * (tt / hang); }
    else if (tf < fall) { q = [p[0] + 0.1 * hash(seed + n0 + i), p[1] + 0.35 + 0.5 * 420 * tf * tf]; }
    else if (tf < fall + 0.12) { const a = (tf - fall) / 0.12; s += `<ellipse cx="${f1(m([p[0], floorY])[0])}" cy="${f1(m([p[0], floorY])[1])}" rx="${f1((0.6 + a) * K * 0.5)}" ry="${f1((0.25 + 0.2 * a) * K * 0.5)}" fill="${M.puddleT}" opacity="${f1(0.9 - a * 0.5)}"/>`; return; }
    else return;
    const c = m(q), rr = Math.max(1.2, r * K * 0.9);
    s += `<path d="M${f1(c[0])},${f1(c[1] - rr * 1.9)} Q${f1(c[0] + rr)},${f1(c[1] - rr * 0.1)} ${f1(c[0])},${f1(c[1] + rr)} Q${f1(c[0] - rr)},${f1(c[1] - rr * 0.1)} ${f1(c[0])},${f1(c[1] - rr * 1.9)}Z" fill="${M.bead}"/><circle cx="${f1(c[0] - rr * 0.25)}" cy="${f1(c[1] - rr * 0.2)}" r="${f1(Math.max(0.6, rr * 0.28))}" fill="${M.beadT}"/>`;
  });
  return s;
}
// hard wet glint slivers along an edge polyline (px thin, moon cut at .7)
const glints = (m, polys, w = 1.6, a = 0.75) => polys.map((pl) => line(m, pl, M.moonCut, w, { a, ten: 0.3 })).join("");
// a standing water bead + glint on a tip (love detail 3)
const bead = (m, p, r = 0.3) => { const c = m(p), rr = Math.max(1.4, r * K); return `<circle cx="${f1(c[0])}" cy="${f1(c[1] + rr)}" r="${f1(rr)}" fill="${M.bead}"/><circle cx="${f1(c[0] - rr * 0.3)}" cy="${f1(c[1] + rr * 0.7)}" r="${f1(Math.max(0.6, rr * 0.3))}" fill="${M.beadT}"/>`; };

// =====================================================================  THE HAND (one fan silhouette, hand space: wrist 0,0, fingers along +x, 12 u to the middle claw tip)
const LOBE_L = [7.1, 7.9, 6.8];
function handGeo(o) {
  const s = o.spread ?? 0.5, curl = o.curl ?? 0.3, hk = o.hk ?? 1, th = o.th ?? 1, top = o.view === "top", len = o.len ?? 1;
  const lobes = [0, 1, 2].map((i) => {
    const a = (i - 1) * (0.05 + 0.42 * s) * (i === 1 ? 1 : 1), B = [4.2 * len, (i - 1) * (0.55 + 0.95 * s) * 0.9];
    const L = (LOBE_L[i] - (top ? 0.6 : 0) - 1.5) * len, pos = [B];
    let ang = a;
    for (let j = 1; j <= 3; j++) { ang += hk * curl * (j === 3 ? 0.42 : 0.12) + (i - 1) * 0.02 * s; pos.push(add(pos[j - 1], mul(dirA(ang), L / 3))); }
    const tip = pos[3], clLen = top ? 1.1 : 1.5, c1 = add(tip, mul(dirA(ang + hk * 0.55), clLen * 0.55)), c2 = add(c1, mul(dirA(ang + hk * 1.35), clLen * 0.55));
    return { pos, ang, tip, claw: [tip, c1, c2] };
  });
  const tB = [2.0 * len, th * 1.45], tA = th * (1.05 - 0.35 * (1 - s)), tp = [tB, add(tB, mul(dirA(tA), 2)), add(tB, mul(dirA(tA + th * hk * 0.15), 3.4))];
  const thumb = { pos: tp, claw: [tp[2], add(tp[2], mul(dirA(tA + th * 0.9), 0.55)), add(tp[2], mul(dirA(tA + th * 1.6), 0.9))] };
  return { lobes, thumb, th, hk, s, curl, top };
}
function handSvg(m, o, g) {
  const keyF = o.arm0 ? "arm0" : "slate", keyT = keyF + "T", wf = o.arm0 ? "web0" : "web", wt = wf + "T", lamp = o.lamp ?? 0, { lobes, thumb, th, top } = g, seed = o.seed ?? 3;
  const wp = lobes.map((l) => l.pos[2]);                       // lobe points at 2/3 of the length: where the web ends
  const thI = th > 0 ? 2 : 0, fold = top ? 0.7 : 1;
  const tw = lerp(thumb.pos[0][0] * 0, 0, 0) || thumb.pos[1];
  const edge = [];
  const pairs = [[0, 1], [1, 2]];
  const seq = th > 0 ? [0, 1, 2] : [2, 1, 0];
  const wb = [[0, th > 0 ? -1.2 : 1.2]];
  const free = [];
  for (let q = 0; q < 2; q++) {
    const a = wp[seq[q]], b = wp[seq[q + 1]], mid = lp2(a, b, 0.5), back = sub(lobes[1].pos[0], mid), bl = Math.hypot(back[0], back[1]) || 1, nrm = mul(back, 1 / bl);
    const notch = add(mid, mul(nrm, (1.5 + 0.5 * hash(seed + q)) * fold));
    free.push(a, add(lp2(a, b, 0.3), mul(nrm, 0.6 * fold)), add(lp2(a, b, 0.42), mul(nrm, 0.5)), notch, add(lp2(a, b, 0.6), mul(nrm, 0.7)), add(lp2(a, b, 0.78), mul(nrm, 0.3)));
  }
  free.push(wp[seq[2]]);
  const thWeb = lp2(thumb.pos[0], thumb.pos[2], 0.55), outer = wp[seq[2]];
  const webPts = th > 0 ? [[0, -1.0], ...free, add(lp2(outer, thWeb, 0.45), [0, 0]), thWeb, thumb.pos[0], [0, 1.0]] : [[0, 1.0], ...free, lp2(outer, thWeb, 0.45), thWeb, thumb.pos[0], [0, -1.0]];
  let s = "";
  // 1 web (one flat shape), lamp light through it
  if (DK) s += part(m, webPts, wf, wt, { ten: 0.14, seed });
  else {
    const wc = lamp > 0 ? mix(M[wf], M.amberRim, 0.45 * lamp) : M[wf], wc2 = lamp > 0 ? mix(M[wt], M.amberRimT, 0.4 * lamp) : M[wt];
    const cx = webPts.reduce((a, p) => add(a, p), [0, 0]).map((v) => v / webPts.length);
    const veins = lobes.map((l) => line(m, [add(l.pos[0], [-0.4, 0]), l.pos[1], l.pos[2]], M[wt], Math.max(0.8, K * 0.07), { a: 0.7, ten: 0.2 })).join("") + line(m, [cx, wp[1]], M[wt], Math.max(0.8, K * 0.06), { a: 0.6 });
    s += LK.paint(webPts.map(m), { id: nid(), fill: wc, shade: wc2, rim: o.rim, rimW: o.rim ? clamp(K * 0.15, 1, 2.5) : 0, side: 1, off: clamp(K * 0.15, 1, 2.5), cols: [wc2], np: 1, pa: 0.4, seed, ink: iw(), ten: 0.14, extra: veins });
  }
  // 2 palm + lobes + thumb (slate), claws (black)
  const palm = [[-0.2, -0.95], [2.2, -1.5], [4.6, -1.6], [5.2, 0], [4.6, 1.6], [2.2, 1.5], [-0.2, 0.95]];
  const lw = [1.55, 0.7];
  const order = o.hk < 0 ? [0, 1, 2] : [2, 1, 0];
  lobes.forEach((l, i) => { s += part(m, LK.taperPts(l.pos, lw[0] * (i === 1 ? 1.05 : 1), lw[1], 0.1, seed + i), keyF, keyT, { np: 1, seed: seed + i, ten: 0.4, rim: o.glint ? M.moonCut : undefined, rimW: o.glint ? clamp(K * 0.16, 1, 3) : 0, off: clamp(K * 0.14, 1, 2.2) }); });
  s += part(m, LK.taperPts(thumb.pos, 1.5, 0.7, 0.1, seed + 9), keyF, keyT, { np: 1, seed: seed + 9, ten: 0.4 });
  s += part(m, palm, keyF, keyT, { np: 1, seed: seed + 5, ten: 0.45, rim: o.glint ? M.moonCut : undefined, rimW: o.glint ? clamp(K * 0.18, 1, 3) : 0 });
  const claws = lobes.map((l) => l.claw).concat([thumb.claw]);
  claws.forEach((c, i) => {
    const wd = i === 3 ? 0.5 : 0.78, P = LK.taperPts(c, wd, 0.06, 0, seed + i);
    s += `<path d="${sm(P.map(m), true, 0.3)}" fill="${DK ? M.pelt : M.claws}" stroke="${DK ? M.pelt : M.clawsT}" stroke-width="${f1(Math.max(0.8, K * 0.05))}" stroke-linejoin="round"/>`;
    if (o.glint && !DK) s += line(m, [c[0], c[1], c[2]].map((p, j) => add(p, [0.05, -0.18 * (j + 1) * (o.hk ?? 1)])), M.moonCut, Math.max(1, K * 0.09), { a: 0.9 * o.glint, ten: 0.3 });
  });
  return s;
}
function handGlints(m, g, o) {
  // wet glint slivers + the claw tips only (the glint stage of vis)
  let s = ""; const all = g.lobes.map((l) => l.claw).concat([g.thumb.claw]);
  all.forEach((c, i) => { s += `<path d="${sm([c[0], c[1], c[2]].map(m), false, 0.3)}" fill="none" stroke="${M.moonCut}" stroke-width="${f1(Math.max(1.4, K * 0.1))}" stroke-linecap="round" opacity="${0.85}"/>`; });
  s += g.lobes.map((l) => bead(m, add(l.pos[2], [0, 0.3]), 0.2)).join("");
  return s;
}
export function handTip(c, st = {}) { const m = mk(c.x, c.y, (st.k ?? 21) * (st.flip ? -1 : 1), st.k ?? 21, st.rot ?? 0); const g = handGeo(st); return m(g.lobes[1].claw[2]); }
export function hand(c = {}, st = {}, t = 0) {
  K = st.k ?? 21; const vis = st.vis ?? 1, rot = st.rot ?? 0, m = mk(c.x, c.y, K * (st.flip ? -1 : 1), K, rot), g = handGeo(st), tipU = g.lobes[1].claw[2];
  let s = "";
  const body = () => handSvg(m, st, g);
  let inner = staged(vis, body, () => handGlints(m, g, st));
  if (st.reveal != null && st.reveal < 1) {                       // wrist -> claw tips: a clip that grows along the hand
    const r = st.reveal, id = nid(), a = m([-2, -8]), b = m([-2 + 16 * r, -8]), c2 = m([-2 + 16 * r, 8]), d = m([-2, 8]);
    inner = `<clipPath id="${id}"><path d="M${a.map(f1)}L${b.map(f1)}L${c2.map(f1)}L${d.map(f1)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
    if (r > 0.9) s += `<g opacity="${f1((1 - r) * 10)}">${handGlints(m, g, st)}</g>`;
  }
  s += inner;
  if ((st.wet ?? 1) > 0 && vis > 0.2) s += drips(m, [g.lobes[0].claw[2], g.lobes[1].claw[2], g.lobes[2].claw[2]].map((p) => add(p, [0, 0])), t, (st.seed ?? 3) * 7, 40);
  if (!st.noLog) logHand({ owner: st.owner ?? "tok.hand", wrist: [c.x, c.y], tip: m(tipU), grip: m([8, 0]), pose: st.view === "top" ? "grip" : (st.spread ?? 0.5) < 0.2 ? "point" : "open", k: 1, arm: true, headH: 9 * K, big: !!st.big });
  return s;
}
export const hands = (c, st, t) => hand(c, { view: "top", curl: 1, spread: 0.55, ...st }, t);

// =====================================================================  THE EYES (in the dark: 2, 7, 27)
export function eyes(c = {}, st = {}, t = 0) {
  const vis = st.vis ?? 1, gap = st.gap ?? 330, D = st.disc ?? 44, so = st.socket ?? 88, pu = st.pupil ?? 0, look = st.look ?? [0, 0], halo = st.halo ?? 0.25;
  if (vis <= 0) return "";
  const per = 3.5, ph = ((t + (st.phase ?? 0)) % per + per) % per, bl = ph < 0.1 ? Math.sin(ph / 0.1 * Math.PI) : 0;   // membrane slides sideways over 3 frames
  let s = `<g opacity="${f1(clamp(vis / 0.2, 0, 1) * 10) / 10}">`;
  [-1, 1].forEach((sd, i) => {
    const cx = c.x + sd * gap / 2, cy = c.y, r = D / 2, pr = r * lerp(0.16, 0.6, clamp(pu, 0, 1)), id = nid();
    s += `<ellipse cx="${f1(cx)}" cy="${f1(cy + r * 0.12)}" rx="${f1(so / 2)}" ry="${f1(so * 0.36)}" fill="${M.socket}"/>`;
    s += `<path d="M${f1(cx - so * 0.42)},${f1(cy - r * 1.18)} Q${f1(cx)},${f1(cy - r * 1.62)} ${f1(cx + so * 0.42)},${f1(cy - r * 1.18)}" fill="none" stroke="${M.slateT}" stroke-width="${f1(Math.max(2, r * 0.22))}" stroke-linecap="round" opacity=".8"/>`;
    s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 1.5)}" fill="${M.eye}" opacity="${halo}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${M.eye}"/>`;
    s += `<circle cx="${f1(cx + look[0])}" cy="${f1(cy + look[1])}" r="${f1(pr)}" fill="${M.pupil}"/>`;
    if (bl > 0) s += `<clipPath id="${id}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/></clipPath><rect clip-path="url(#${id})" x="${f1(cx - r + (bl - 1) * 2 * r * sd * 0 + (sd * (1 - bl) * r * 2) * 0 - r * 2 * (1 - bl))}" y="${f1(cy - r)}" width="${f1(r * 2)}" height="${f1(r * 2)}" fill="${M.stoneMCap}" opacity=".85"/>`;
  });
  return s + "</g>";
}

// =====================================================================  THE HEAD (hinge at the local origin, snout to -x, 16 u long, 9 u tall, mouth line 4 u past the eye)
const HEAD_UP = [[-16, 0.5], [-15.6, -2], [-10, -4.2], [-5, -6.8], [-0.8, -7.3], [2.4, -5.5], [2.8, -2], [1, 0]];
const HEAD_LO = [[-16, 0.5], [-14, 2.6], [-8, 3.8], [-2, 3.5], [1, 1.6], [1, 0]];
const EYE = [-6.4, -4.4];
function toothRow(m, base, n, seed, up, o = {}) {
  // needles stand off the jaw edge polyline `base` (u), up = -1 stand up (lower row closed), +1 hang down (upper row), lengths 1-2 u, a little hooked inward, front ones longest
  let s = "";
  for (let i = 0; i < n; i++) {
    const u = (i + 0.4 + 0.3 * hash(seed + i)) / (n + 0.2), a = along(base, u), tl = Math.hypot(a.t[0], a.t[1]) || 1, nx = [-a.t[1] / tl, a.t[0] / tl];
    const L = (o.min ?? 1) + (o.max ?? 1.9) * (1 - u) * 0.8 * (0.7 + 0.6 * hash(seed + i * 3)), w = 0.28 + 0.2 * hash(seed + i * 7), dir = o.dir ?? (up < 0 ? [0, -1] : [0, 1]);
    const p0 = a.p, tip = add(add(p0, mul(dir, L)), [-0.18 * L * (o.hook ?? 1), 0]), mid = add(add(p0, mul(dir, L * 0.5)), [-0.05 * L, 0]);
    const pa = add(p0, mul([a.t[0] / tl, a.t[1] / tl], w)), pb = add(p0, mul([a.t[0] / tl, a.t[1] / tl], -w));
    s += `<path d="M${pa.map(m).map(f1)} L${mid.map(m).map(f1)} L${tip.map(m).map(f1)} L${pb.map(m).map(f1)}Z" fill="${DK ? M.pelt : M.teeth}" stroke="${DK ? M.pelt : M.teethT}" stroke-width="${f1(Math.max(0.7, K * 0.05))}" stroke-linejoin="round"/>`;
  }
  return s;
}
// head in u at the hinge (origin); `mapH` maps head-local u -> screen. o { mouth, flare, lamp, gulp, eye, lift, breath, side:"3q"|undefined, t }
function headSvg(mapH, o, t = 0) {
  const mouth = o.mouth ?? 0, ang = mouth * 56, up = mouth * 9, flare = o.flare ?? mouth, lamp = o.lamp ?? 0.4, seed = o.seed ?? 5, gulp = o.gulp ?? -1;
  const mU = (p) => mapH(rotp(p, up)), mL = (p) => mapH(rotp(p, -ang)), upper = HEAD_UP, lower = HEAD_LO;
  const lo = (p) => rotp(p, -ang), uu = (p) => rotp(p, up);
  let s = "";
  // gill membranes (hiss / gape): fan behind the hinge, dark red
  if (flare > 0.05) {
    const f = flare, fan = [[1.6, -3.4], [3 + 4 * f, -5.2 - 2 * f], [3.8 + 4.6 * f, -1.8], [3.2 + 3.8 * f, 1.8 + 2 * f], [1.6, 1.4]].map((p) => rotp(p, 0));
    s += part(mapH, fan, "gills", "gillsT", { np: 1, seed: seed + 3, ten: 0.2 });
  }
  // pouch: the slack thin veined sac under the jaw, hangs like wet cloth, pulses, pulls smooth when the jaw drops
  const pulse = 0.12 * Math.sin(t * 1.4 * TAU), slack = 1 - ss(0, 0.8, mouth), drop = (3.4 + 0.8 * pulse) * slack + 0.4;
  const pouch = [[-12.5, 2.6], [-9, 2.6 + drop * 0.7], [-5.5, 3.2 + drop], [-2, 3 + drop * 0.55], [1.2, 1.9]].map((p) => rotp(p, -ang * (1 - slack) * 0.55));
  const pc = (DK ? M.pelt : mix(M.slate, M.web, 0.5)), pt2 = (DK ? M.pelt : mix(M.slateT, M.webT, 0.5));
  s += LK.paint(pouch.map(mapH), { id: nid(), fill: DK ? M.pelt : mix(pc, M.amberRim, 0.3 * lamp), shade: pt2, side: 1, off: clamp(K * 0.12, 1, 2), np: 0, ink: iw(), seed: seed + 2, ten: 0.45,
    extra: DK ? "" : [0.3, 0.55, 0.8].map((u, i) => line(mapH, [lp2(pouch[0], pouch[1], u * 0.8), lp2(pouch[2], pouch[3], u)], M.webT, Math.max(0.8, K * 0.05), { a: 0.7 })).join("") });
  if (gulp >= 0) {
    const g = along([[-8, 3], [-5, 3.4 + drop * 0.6], [-1, 3 + drop * 0.4], [2.5, 3.2]], clamp(gulp, 0, 1)).p, gc = mapH(g);
    s += `<ellipse cx="${f1(gc[0])}" cy="${f1(gc[1])}" rx="${f1(1.3 * K)}" ry="${f1(0.95 * K)}" fill="${M.stoneM}" stroke="${M.ink}" stroke-width="${f1(iw() * 0.6)}"/><ellipse cx="${f1(gc[0] - 0.3 * K)}" cy="${f1(gc[1] - 0.3 * K)}" rx="${f1(0.4 * K)}" ry="${f1(0.22 * K)}" fill="${M.stoneMCap}"/>`;
  }
  // gape interior: wedge between the jaws + dark wine throat + grey tongue strip + thin veined corner skin
  if (mouth > 0.04) {
    const wedge = [uu([-16, 0.5]), uu([-9, -0.5]), uu([-3, -0.8]), [1.4, 0], lo([-3, 0.8]), lo([-9, 0.7]), lo([-16, 0.5])];
    s += `<path d="${sm(wedge.map(mapH), true, 0.2)}" fill="${DK ? M.pelt : M.gape}" stroke="${M.ink}" stroke-width="${f1(iw() * 0.7)}"/>`;
    if (!DK) {
      s += `<path d="${sm([[ -1.5, -0.5], [-8, 0], [-12, 0.2], [-6, 1.2], [-1, 1.6]].map((p) => mapH(rotp(p, -ang * 0.45))), true, 0.3)}" fill="${M.gapeT}"/>`;
      s += line(mapH, [lo([-13, 0.7]), lo([-8, 0.4]), lo([-3, 0.6])].map((p, i) => rotp(p, -ang * 0 + (i - 1) * 0.0)).map((p) => add(p, [0, -0.1])), mix(M.slate, M.gape, 0.55), Math.max(2, K * 0.5), { a: 0.9, ten: 0.3 });
      for (let i = 0; i < 3; i++) { const x = -12 + i * 4.6 + 1.2 * hash(seed + i), a = uu([x, -0.4]), b = lo([x + 0.5, 0.4]); s += `<path d="M${mapH(a).map(f1)}L${mapH(b).map(f1)}" stroke="${M.moonCut}" stroke-width="${f1(Math.max(1, K * 0.07))}" opacity=".55" fill="none"/>`; }
      const corner = [uu([-0.6, -0.1]), uu([2.9, -1.6]), uu([3.4, 0.3]), lo([3.4, 0.6]), lo([2.2, 3.6]), lo([-0.5, 0.2])].map(mapH);
      s += `<path d="${sm(corner, true, 0.25)}" fill="${mix(M.web, M.amberRim, 0.35 * lamp)}" opacity="${f1(0.9 * ss(0.1, 0.5, mouth) * 10) / 10}" stroke="${M.webT}" stroke-width="${f1(iw() * 0.5)}"/>`;
    }
  }
  // lower jaw (rotates about the hinge), then the upper skull
  const loP = HEAD_LO.map(lo), upP = HEAD_UP.map(uu);
  s += part(mapH, loP, "slate", "slateT", { seed: seed + 1, ten: 0.35, np: 1 });
  if (mouth > 0.04) s += toothRow(mapH, [lo([-15.4, 0.4]), lo([-8, 0.2]), lo([-1.5, 0.2])], 12, seed + 20, -1, { max: 2.4, min: 1.3, dir: rotp([0, -1], -ang) });
  s += part(mapH, upP, "slate", "slateT", { seed: seed + 7, ten: 0.35, np: 2, cols: [M.bruise, M.slateT], pa: 0.45, rim: M.moonCut, rimW: 0 });
  if (mouth > 0.04) s += toothRow(mapH, [uu([-15.6, 0.6]), uu([-8, 0.1]), uu([-1.5, 0.1])], 14, seed + 40, 1, { max: 2.2, min: 1.2, dir: rotp([0, 1], up) });
  else {
    s += line(mapH, [[-16, 0.5], [-8, 0.15], [0, 0]], M.ink, Math.max(1.4, K * 0.1), { ten: 0.1 });                 // one straight mouth line, edge to edge
    s += toothRow(mapH, [[-15.2, 0.15], [-9, -0.05], [-3.5, -0.1]], 6, seed + 11, -1, { max: 1.5, min: 1.1, hook: 0 });   // lower needles stand up OUTSIDE the closed upper edge
  }
  if (!DK) {
    // nostril slits on top of the snout tip, flat bony ridge over a dark socket, three gill slits behind the hinge (flaring dark red when it hisses)
    s += `<path d="${sm([[-14.2, -1.6], [-13.3, -2.1]].map(uu).map(mapH), false, 0.1)}" stroke="${M.ink}" stroke-width="${f1(Math.max(1.2, K * 0.09))}" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="${f1(mapH(uu([EYE[0], EYE[1] + 0.2]))[0])}" cy="${f1(mapH(uu([EYE[0], EYE[1] + 0.2]))[1])}" rx="${f1(2 * K)}" ry="${f1(1.35 * K)}" fill="${M.socket}"/>`;
    s += line(mapH, [[-8.6, -5.3], [-6.4, -6.0], [-4.2, -5.4]].map(uu), M.slateT, Math.max(1.5, K * 0.16), { a: 0.9 });
    [0, 1, 2].forEach((i) => { s += line(mapH, [[1.0 + i * 0.5, -5.6 + i * 1.6], [1.9 + i * 0.5, -4.9 + i * 1.6], [1.5 + i * 0.5, -3.6 + i * 1.6]], flare > 0.3 ? M.gills : M.ink, Math.max(1.2, K * 0.08), { a: 0.9 }); });
  }
  return s;
}
// the eye drawn on top of any stage (the eye is always there when vis > 0)
function eyeSvg(mapH, o, mouth = 0) {
  const e = rotp(EYE, mouth * 9), c = mapH(e), r = 0.95 * K, pu = o.pupil ?? 0;
  return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * 1.5)}" fill="${M.eye}" opacity=".25"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${M.eye}"/><circle cx="${f1(c[0] - 0.05 * K)}" cy="${f1(c[1])}" r="${f1(Math.max(1, r * lerp(0.16, 0.6, pu)))}" fill="${M.pupil}"/>`;
}
export function head(c = {}, st = {}, t = 0) {
  K = st.k ?? 28; const fc = st.facing ?? -1, mapH = mk(c.x, c.y, K * (fc < 0 ? 1 : -1), K, st.tilt ?? 0), vis = st.vis ?? 1, mouth = st.mouth ?? 0;
  let s = staged(vis, () => headSvg(mapH, st, t), () => (st.eye === false ? "" : eyeSvg(mapH, st, mouth)));
  if (vis >= 0.2 && st.eye !== false) s += eyeSvg(mapH, st, mouth);
  if ((st.wet ?? 1) > 0 && vis > 0.2) s += drips(mapH, [[-12, 4], [-7, 4.5], [-3, 4.4]].map((p) => rotp(p, -mouth * 56 * 0.5)), t, 71, 36);
  return s;
}

// =====================================================================  THE FRAME-0 ARM (from the black, 1-2)
export function arm0(c = {}, st = {}, t = 0) {
  K = st.k ?? 21; const vis = st.vis ?? 1;
  const E = add([c.x, c.y], st.elbow ?? [81, -166]), W = add([c.x, c.y], st.wrist ?? [253, -296]), rot = st.rot ?? -58;
  const spk = st.spikes ?? 5, wd = st.weed ?? 2, seed = st.seed ?? 11;
  const m = mk(0, 0, 1, 1), A = [c.x, c.y], dir = (a, b) => { const d = sub(b, a), l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
  const wob = (t * 0.9), bend = (a, b, k) => lp2(a, b, 0.5);
  const body = () => {
    let s = "";
    const upper = LK.taperPts([A, add(A, mul(sub(E, A), 0.5)), E], 72, 56, 6, seed), fore = LK.taperPts([E, lp2(E, W, 0.5), W], 54, 36, 5, seed + 3);
    // pelt spikes + weed at the emergence, behind the arm (straight, wet, never wavy)
    for (let i = 0; i < spk; i++) { const u = (i + 0.5) / spk, b = add(A, [-22 + u * 40, 10 - u * 14]), L = 20 + 33 * hash(seed + i * 3), tip = add(b, [-L * 0.8, -L * 0.45 * (0.5 + hash(seed + i))]);
      s += `<path d="${sm([add(b, [0, -9]), tip, add(b, [8, 6])], true, 0.1)}" fill="${DK ? M.pelt : (i % 2 ? M.peltT : M.pelt)}" stroke="${M.ink}" stroke-width="2"/>`; }
    for (let i = 0; i < wd; i++) { const b = add(A, [6 + i * 22, -14 - i * 12]), L = 70 + 40 * hash(seed + 31 + i); s += `<path d="${sm([b, add(b, [-3, L * 0.5]), add(b, [-2, L])], false, 0.2)}" fill="none" stroke="${DK ? M.pelt : (i ? M.creatureWeedT : M.creatureWeed)}" stroke-width="${6 + i * 2}" stroke-linecap="round"/>`; }
    const cols = [M.bruise, M.arm0T];
    s += part(m, upper, "arm0", "arm0T", { seed, cols, np: 3, pa: 0.45, ten: 0.4, rim: st.glint === 0 ? undefined : M.moonCut, rimW: 4 * (st.glint ?? 1), off: 3 });
    s += `<circle cx="${f1(E[0])}" cy="${f1(E[1])}" r="${f1(1.55 * K)}" fill="${DK ? M.pelt : M.arm0}" stroke="${M.ink}" stroke-width="3"/>`;
    s += part(m, fore, "arm0", "arm0T", { seed: seed + 3, cols, np: 2, pa: 0.4, ten: 0.4, rim: M.moonCut, rimW: 4 * (st.glint ?? 1), off: 3 });
    // forearm fringe: short pelt strips hanging straight off the back of the forearm
    for (let i = 0; i < 3; i++) { const p = lp2(E, W, 0.25 + i * 0.22), q = add(p, [-6, 8]); s += `<path d="${sm([add(p, [0, 4]), add(q, [-2, 24 + 10 * i]), add(q, [5, 6])], true, 0.1)}" fill="${DK ? M.pelt : M.pelt}" stroke="${M.ink}" stroke-width="1.5"/>`; }
    return s;
  };
  let s = staged(vis, () => body(), () => "") ;
  // the hand grows out of the wrist: the same fan as every other hand, arm0 skin, moon cut on the knuckles and the hooks
  s += hand({ x: W[0], y: W[1] }, { k: K, rot, spread: st.spread ?? 0.55, curl: st.curl ?? 0.35, hk: st.hk ?? -1, th: st.th ?? 1, arm0: true, glint: st.glint ?? 1, vis, lamp: st.lamp ?? 0.25, owner: "tok.arm0", noLog: true, wet: 0, seed: seed + 7, reveal: st.reveal }, t);
  if (vis > 0.2) { [E, lp2(E, W, 0.6)].forEach((p, i) => { s += bead(mk(0, 0, 1, 1), add(p, [10 + i * 8, 22]), 0.28); }); s += drips(mk(0, 0, 1, 1), [add(E, [8, 26]), handTip({ x: W[0], y: W[1] }, { k: K, rot, spread: st.spread ?? 0.55, curl: st.curl ?? 0.35, hk: st.hk ?? -1 })].map((p) => [p[0], p[1]]), t, 91, c.y + 120); }
  const g = handGeo({ spread: st.spread ?? 0.55, curl: st.curl ?? 0.35, hk: st.hk ?? -1 }), tip = mk(W[0], W[1], K, K, rot)(g.lobes[1].claw[2]);
  logArm({ owner: "tok.arm0", shoulder: [c.x, c.y], elbow: E, wrist: W, k: 1, headH: 9 * K, headW: 17 * K, handLen: 12 * K, sleeveW: 72, cuff: W, glove: W, midX: c.x, side: true, holding: false, fore: 1, edge: false });
  logHand({ owner: "tok.arm0", wrist: W, tip, grip: mk(W[0], W[1], K, K, rot)([8, 0]), pose: "open", k: 1, arm: true, headH: 9 * K });
  return s;
}

// =====================================================================  THE FULL FIGURE (turnaround views)
const SIDE = {
  back: [[-8, -33], [-3, -40], [3, -37], [10, -43], [18, -44], [27, -41], [35, -38], [42, -33], [46, -27]],        // the spine line (hump 44, blades 40)
  torso: [[-12, -24], [-8, -33], [-3, -40], [3, -37], [10, -43], [18, -44], [27, -41], [35, -38], [42, -33], [46, -26], [46, -19], [40, -15], [33, -15.5], [24, -22], [14, -26], [5, -22], [-3, -19], [-10, -19]],
  tail: [[44, -22], [54, -12], [65, -5.5], [75, -4], [80.5, -8]],
};
function fig(view, o, t) {
  const K0 = K, m0 = mk(o.x, o.y, (o.facing > 0 ? -1 : 1) * K, K), mouth = o.mouth ?? 0, hiss = o.pose === "hiss", wet = o.wet ?? 1, owner = o.owner ?? "tok";
  const q3 = view === "q3", xs = q3 ? 0.8 : 1;
  const m = q3 ? (p) => m0([p[0] * xs + (p[1] < -10 ? 0 : 0), p[1]]) : m0;
  const sh = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  const br = Math.sin(t * 1.4 * TAU) * 0.6, th = Math.sin(t * 1.4 * TAU), sw = Math.sin(t * 1.1 - 0.5), wsw = Math.sin(t * 1.3 - 0.5 * 0.13);
  const arm = (dx, dy, far) => {
    const S = sh([-4, -22], dx, dy), E = sh([3.5, -29.5], dx + (q3 && !far ? 1 : 0), dy), Wr = sh([-9.5, -13.5], dx, dy), rot = 128;
    const kf = far ? "farLimb" : "slate", kt = far ? "farLimbT" : "slateT";
    let s = part(m, limbPts([S, lp2(S, E, 0.5), E], 2.6, 2.1, 0, 21), kf, kt, { np: 1, seed: 21 });
    s += part(m, ell(E, 1.5, 1.4, 0, 10), kf, kt, { np: 0, seed: 22 });
    s += part(m, limbPts([E, lp2(E, Wr, 0.5), Wr], 2.0, 1.5, 0, 23), kf, kt, { np: 1, seed: 23 });
    if (!far && !DK) for (let i = 0; i < 3; i++) { const p = lp2(E, Wr, 0.3 + i * 0.2); s += part(m, [add(p, [0.6, 0.2]), add(p, [0.9 + 0.2 * i, 3.2]), add(p, [-0.1, 0.6])], "pelt", "peltT", { np: 0, ink: 1, seed: 24 + i, ten: 0.1 }); }
    const hs = far ? 0.88 : 1, hm = (p) => m(add(Wr, rotp(mul(p, hs), rot)));
    const g = handGeo({ spread: 0.62, curl: 0.35, hk: -1, th: -1 });
    const hh = DK ? () => handSvg(hm, { hk: -1, spread: 0.62, curl: 0.35, th: -1, seed: far ? 8 : 3 }, g) : () => handSvg(hm, { hk: -1, spread: 0.62, curl: 0.35, th: -1, seed: far ? 8 : 3, arm0: false }, g);
    s += hh();
    if (!far) { logArm({ owner: owner + ".arm.near", shoulder: m(S), elbow: m(E), wrist: m(Wr), k: 1, headH: 9 * K, headW: 17 * K, handLen: 12 * K, sleeveW: 2.4 * K, cuff: m(Wr), glove: m(Wr), midX: m([0, 0])[0], side: true, holding: false, fore: 1, edge: false });
      logHand({ owner: owner + ".arm.near", wrist: m(Wr), tip: hm(g.lobes[1].claw[2]), grip: hm([8, 0]), pose: "open", k: 1, arm: true, headH: 9 * K }); }
    return s;
  };
  const leg = (dx, far) => {
    const hip = [40 + dx, -26], knee = [25 + dx, -35], ank = [33 + dx, -19.5], fw = [32 + dx, -12.5], kf = far ? "farLimb" : "slate", kt = far ? "farLimbT" : "slateT";
    let s = part(m, limbPts([hip, lp2(hip, knee, 0.5), knee], 7, 2.8, 1, 31), kf, kt, { np: 1, seed: 31 });
    s += part(m, limbPts([knee, lp2(knee, ank, 0.5), ank], 2.3, 1.5, 0, 32), kf, kt, { np: 0, seed: 32 });
    s += part(m, limbPts([ank, fw], 1.5, 1.3, 0, 33), kf, kt, { np: 0, seed: 33 });
    const hm = (p) => m(add(fw, rotp(mul(p, 0.9), 98))), g = handGeo({ spread: 0.5, curl: 0.2, hk: -1, th: -1, len: 0.92 });
    return s + handSvg(hm, { hk: -1, spread: 0.5, curl: 0.2, th: -1, seed: far ? 9 : 4 }, g);
  };
  const tailPts = SIDE.tail.map((p, i) => [p[0] * (q3 ? 0.62 : 1) + (q3 ? 3 : 0), p[1] + (q3 ? i * 0.9 : 0) + sw * 0.35 * i]);
  const build = () => {
    let s = "";
    const farDx = q3 ? 6.5 : -2.5, farDy = q3 ? -2.2 : -0.3;
    s += arm(farDx + 5, farDy, true) + leg(q3 ? 4 : 3.5, true);
    // tail: a flat eel ribbon with a ragged 1.5 u fin along the top
    const tp = LK.taperPts(tailPts, 6, 0.8, 0.3, 41);
    s += part(m, tp, "slate", "slateT", { np: 2, seed: 41, ten: 0.35 });
    if (!DK) { for (let i = 0; i < 6; i++) { const a = along(tailPts, 0.04 + (i + 0.5) / 6 * 0.6), tp2 = a.p, w = 3.0 * (1 - i / 7), base = add(tp2, [0, -w * 0.95]); s += `<path d="${sm([add(base, [-0.8, 0.2]), add(base, [0.2, -1.6 - hash(40 + i) * 0.9]), add(base, [0.9, 0.3])].map(m), true, 0.05)}" fill="${M.pelt}"/>`; } }
    // torso with bruises, 6 rib arcs, belly veins, the rotted left flank patch (9 x 5 u) and three limp strips
    const bruise = [[-4, -33, 2.8, 1.8], [8, -37, 3.2, 2], [20, -39, 3.6, 2.2], [31, -35, 2.8, 1.8], [38, -27, 2.4, 3], [14, -30, 3, 1.8], [-8, -26, 2.2, 1.4]];
    let ex = "";
    if (!DK) {
      ex += bruise.map(([x, y, rx, ry], i) => `<path d="${sm(ell([x * xs, y], rx * xs, ry, i * 30, 9).map(m0), true, 0.5)}" fill="${M.bruise}" opacity=".85"/>`).join("");
      const ribs = [8, 12.5, 17, 21.5, 26, 30.5].map((x, i) => { const a = [x * xs, -34 + 2 * Math.abs(i - 2) * 0 - (i === 0 ? 3 : 0)], b = [(x + 1.6 + br * 0.15) * xs, -29 - i * 0.2], c2 = [(x - 0.4 + br * 0.4) * xs, -23.8 - i * 0.5 + br * 0.3]; return line(m0, [a, b, c2], M.slateT, Math.max(1.2, K * 0.11), { a: 0.9, ten: 0.5 }); }).join("");
      ex += ribs;
      ex += [0, 1].map((i) => line(m0, [[(8 + i * 6) * xs, -24.5], [(13 + i * 6) * xs, -26.2], [(18 + i * 6) * xs, -24.5]], M.bruise, Math.max(1, K * 0.07), { a: 0.6 })).join("");
      const fl = ell([23 * xs, -30.5], 4.5 * xs, 2.5, -12, 11);
      ex += `<path d="${sm(fl.map(m0), true, 0.45)}" fill="${M.flank}" stroke="${M.flankT}" stroke-width="${f1(Math.max(1, K * 0.08))}"/>` + [[21, -31], [23.5, -29.6], [25, -31.4], [22.5, -32]].map(([x, y], i) => `<circle cx="${f1(m0([x * xs, y])[0])}" cy="${f1(m0([x * xs, y])[1])}" r="${f1(Math.max(1.2, K * (0.22 + 0.06 * i)))}" fill="${M.flankT}" opacity=".8"/>`).join("");
    }
    s += part(m, SIDE.torso.map((p) => [p[0], p[1]]), "slate", "slateT", { seed: 51, np: 3, pa: 0.28, extra: ex, ten: 0.4, off: clamp(K * 0.2, 1, 3.5) });
    if (!DK) for (let i = 0; i < 3; i++) { const b = [(20.5 + i * 2.2) * xs, -28.1]; s += `<path d="${sm([add(b, [-0.3, 0]), add(b, [0.1 * Math.sin(t * 2 + i), 3.2 + i * 0.5]), add(b, [0.5, 0])].map(m), false, 0.1)}" fill="none" stroke="${M.flank}" stroke-width="${f1(Math.max(1.2, K * 0.16))}" stroke-linecap="round"/>`; }
    // dorsal pelt: ONE slick strip from behind the skull down the spine to the tail root, 10 wet spikes lying back and down
    const bk = SIDE.back.map((p) => [p[0] * xs, p[1]]);
    const strip = [...bk.map((p) => add(p, [0, -0.9])), ...bk.slice().reverse().map((p) => add(p, [0, 1.5]))];
    s += part(m, strip, "pelt", "peltT", { np: 0, ink: Math.max(1, iw() * 0.6), ten: 0.3, seed: 52 });
    const NS = 10, lift = hiss ? 1 : 0, tips = [];
    for (let i = 0; i < NS; i++) {
      const a = along(bk, (i + 0.3) / (NS - 0.2)), L = (2.2 + 1.4 * hash(60 + i) + lift) * (i > 7 ? 0.8 : 1), b = a.p, root = add(b, [0, -0.9]);
      const tip = add(root, [L * 0.82 * Math.abs(q3 ? 0.9 : 1), L * 0.35 - lift * 0.9 - 0.2]), tp3 = [add(root, [-1.0, 0.2]), tip, add(root, [1.0, 0.9])];
      s += `<path d="${sm(tp3.map(m), true, 0.05)}" fill="${DK ? M.pelt : (i % 3 ? M.pelt : M.peltT)}" stroke="${M.ink}" stroke-width="${f1(Math.max(0.8, iw() * 0.5))}" stroke-linejoin="round"/>`;
      tips.push(tip);
    }
    if (!DK) {
      // love detail 1: the snapped reed (14 u) caught behind the left shoulder + 3 limp weed strips, swinging 4 frames late; detail 3: a bead on three spike tips
      const r0 = [6 * xs, -38], r1 = [9.8 * xs, -52], a2 = r1; s += `<path d="${sm([r0, lp2(r0, r1, 0.5), r1].map(m), false, 0.1)}" fill="none" stroke="${M.creatureReed}" stroke-width="${f1(Math.max(2, K * 0.9))}" stroke-linecap="butt"/><path d="${sm([add(r0, [0.2, 0]), r1].map(m), false, 0.1)}" fill="none" stroke="${M.creatureReedT}" stroke-width="${f1(Math.max(1, K * 0.28))}"/>`;
      s += `<path d="M${m(add(r1, [-0.6, -0.1])).map(f1)} L${m(add(r1, [0.7, -0.6])).map(f1)}" stroke="${M.creatureReedT}" stroke-width="${f1(Math.max(1.5, K * 0.5))}"/>`;
      [[2, 7.5, 9, 0], [5, 8.4, 6.5, 1], [8.5, 9.4, 8, 2]].forEach(([x, , L, i]) => { const b = [x * xs + 2, -39 + i * 1.2], sw2 = 0.35 * Math.sin(t * 2.2 - 0.6 + i); s += `<path d="${sm([b, add(b, [sw2 * 0.5, L * 0.5]), add(b, [sw2, L])].map(m), false, 0.2)}" fill="none" stroke="${i % 2 ? M.creatureWeedT : M.creatureWeed}" stroke-width="${f1(Math.max(1.6, K * 0.22))}" stroke-linecap="round"/>`; });
      [1, 4, 8].forEach((i) => { s += bead(m, add(tips[i], [0, 0]), 0.26); });
    }
    s += part(m, [[30, -35], [38, -37.5], [45, -31], [45, -20], [38, -15.5], [31, -19], [27, -27]], "slate", "slateT", { np: 1, seed: 53, ten: 0.4 });
    s += leg(0, false);
    // head over the neck, hinge at (-8,-19): the head hangs LOWER than the blades, pushed forward
    const hh = [-8 + (hiss ? -3 : 0), -19 + (hiss ? 2 : 0)], mapH = (p) => m(add(hh, mul(p, 1)));
    s += headSvg(q3 ? (p) => m(add(hh, [p[0] * 0.92, p[1]])) : mapH, { mouth: hiss ? 0.3 : mouth, flare: hiss ? 1 : 0, lamp: 0.4, seed: 5 }, t);
    if (q3 && !DK) {      // the far side of the wedge: the far cheek and the far eye at the far top corner
      const fc = [[-6, -6], [-1, -8.2], [3.5, -6.6], [2, -5]].map((p) => m(add(hh, p))); s += `<path d="${sm(fc, true, 0.3)}" fill="${M.farLimb}" stroke="${M.ink}" stroke-width="${f1(iw() * 0.8)}"/>`;
    }
    s += arm(7, 0, false);
    return s;
  };
  const gl = () => {
    const hh = [-8 + (hiss ? -3 : 0), -19 + (hiss ? 2 : 0)], e1 = m(add(hh, rotp(EYE, (hiss ? 0.3 : mouth) * 9))), r = 0.95 * K, rr = Math.max(1.5, r);
    let s = `<circle cx="${f1(e1[0])}" cy="${f1(e1[1])}" r="${f1(rr * 1.5)}" fill="${M.eye}" opacity=".25"/><circle cx="${f1(e1[0])}" cy="${f1(e1[1])}" r="${f1(rr)}" fill="${M.eye}"/><circle cx="${f1(e1[0] - 0.05 * K)}" cy="${f1(e1[1])}" r="${f1(Math.max(0.8, rr * 0.18))}" fill="${M.pupil}"/>`;
    if (q3) { const e2 = m(add(hh, [-2.5, -6.7])); s += `<circle cx="${f1(e2[0])}" cy="${f1(e2[1])}" r="${f1(rr * 0.85)}" fill="${M.eye}"/><circle cx="${f1(e2[0] - 0.05 * K)}" cy="${f1(e2[1])}" r="${f1(Math.max(0.8, rr * 0.16))}" fill="${M.pupil}"/>`; }
    // claw tips (moon cut) + wet slivers
    s += glints(m, [[[-12, -33], [-8.5, -37.5], [-3.5, -40.5]], [[8, -42.5], [14, -45], [22, -44.5]], [[-26, -18], [-20, -21.5], [-14, -25.5]]], Math.max(1.2, K * 0.12));
    return s;
  };
  const drip = () => wet > 0 ? drips(m, [[-22, -12], [-12, -14], [4, -29.5], [8, -32], [-24, -2.5], [-14, -1], [31, -6], [80, -8], [30, -37]], t, 17) : "";
  return { build, gl, drip, m };
}
// front and back are their own drawings (the brief's turnaround): a low wide triangle, and the spine strip from behind
function figFB(view, o, t) {
  const m = mk(o.x, o.y, (o.facing > 0 ? -1 : 1) * K, K), owner = o.owner ?? "tok", back = view === "back", br = Math.sin(t * 1.4 * TAU) * 0.6;
  const build = () => {
    let s = "";
    const armF = (sd, far) => { const S = [sd * 8, -31], E = [sd * 16.5, -34], Wr = [sd * 12.5, -13]; let q = part(m, limbPts([S, E, Wr], 2.4, 1.6, 0.4, 70 + sd), far ? "farLimb" : "slate", far ? "farLimbT" : "slateT", { np: 1, seed: 70 + sd });
      q += part(m, ell(E, 1.5, 1.4, 0, 10), "slate", "slateT", { np: 0, seed: 71 });
      const hm = (p) => m(add(Wr, rotp(mul(p, 0.8), 90 - sd * 14))), hg = handGeo({ spread: 0.6, curl: 0.3, hk: sd, th: -sd });
      q += handSvg(hm, { hk: sd, spread: 0.6, curl: 0.3, th: -sd, seed: 6 + sd }, hg);
      logArm({ owner: owner + (sd < 0 ? ".arm.L" : ".arm.R"), shoulder: m(S), elbow: m(E), wrist: m(Wr), k: 1, headH: 9 * K, headW: 17 * K, handLen: 12 * K, sleeveW: 2.4 * K, cuff: m(Wr), glove: m(Wr), midX: m([0, 0])[0], side: false, holding: false, fore: 0.8, edge: false });
      logHand({ owner: owner + (sd < 0 ? ".arm.L" : ".arm.R"), wrist: m(Wr), tip: hm(hg.lobes[1].claw[2]), grip: hm([8, 0]), pose: "open", k: 1, arm: true, headH: 9 * K });
      return q; };
    const legB = (sd) => { const hip = [sd * 11, -22], kn = [sd * 20, -30], ft = [sd * 14, -6]; let q = part(m, limbPts([hip, kn, ft], 5, 1.8, 0.5, 80 + sd), "slate", "slateT", { np: 1, seed: 80 + sd });
      const hm = (p) => m(add(ft, rotp(mul(p, 0.8), 90 + sd * 18))), hg = handGeo({ spread: 0.5, curl: 0.15, hk: sd, th: sd, len: 0.9 });
      return q + handSvg(hm, { hk: sd, spread: 0.5, curl: 0.15, th: sd, seed: 4, arm0: false }, hg); };
    const tail = back ? [[0, -18], [3, -10], [8, -5], [15, -3]] : [[8, -10], [16, -5], [26, -3], [34, -5]];
    s += part(m, LK.taperPts(tail, 5.5, 0.8, 0.2, 90), "slate", "slateT", { np: 1, seed: 90, ten: 0.35 });
    s += legB(-1) + legB(1);
    const tor = back ? [[-9.5, -40], [-4, -44], [0, -45], [4, -44], [9.5, -40], [12, -30], [8, -22], [11, -14], [6, -12], [0, -16], [-6, -12], [-11, -14], [-8, -22], [-12, -30]] : [[-9, -30], [-8.5, -40], [-3, -44.5], [3, -44.5], [8.5, -40], [9, -30], [6, -20], [0, -17], [-6, -20]];
    let ex = "";
    if (!DK) {
      ex = [[-5, -38, 2.4, 1.6], [4, -36, 2.8, 1.8], [0, -29, 3, 1.6]].map(([x, y, rx, ry], i) => `<path d="${sm(ell([x, y], rx, ry, i * 25, 9).map(m), true, 0.5)}" fill="${M.bruise}" opacity=".85"/>`).join("");
      if (back) { ex += `<path d="${sm(ell([-6.5, -27], 2.6, 4.6, 8, 11).map(m), true, 0.45)}" fill="${M.flank}" stroke="${M.flankT}" stroke-width="${f1(Math.max(1, K * 0.08))}"/>` + [0, 1, 2].map((i) => line(m, [[-8.2 + i * 1.6, -23], [-8.2 + i * 1.6, -19.5 - i * 0.4]], M.flank, Math.max(1.2, K * 0.15), { a: 1 })).join(""); }
      
    }
    s += part(m, tor, "slate", "slateT", { np: 2, extra: ex, seed: 95, ten: 0.4 });
    if (back) {
      const strip = [[-1.1, -45], [1.1, -45], [1.4, -30], [1.1, -19], [-1.1, -19], [-1.4, -30]];
      s += part(m, strip, "pelt", "peltT", { np: 0, ink: Math.max(1, iw() * 0.6), seed: 96 });
      for (let i = 0; i < 9; i++) { const y = -43.5 + i * 2.7, L = 1.6 + hash(96 + i), sd = i % 2 ? 1 : -1; s += `<path d="${sm([[sd * 1.2, y - 0.8], [sd * (1.2 + L), y + 1.1], [sd * 1.2, y + 1.2]].map(m), true, 0.05)}" fill="${M.pelt}" stroke="${M.ink}" stroke-width="${f1(Math.max(0.8, iw() * 0.5))}"/>`; }
      s += `<path d="${sm([[-7.5, -38], [-10.8, -52]].map(m), false, 0.1)}" fill="none" stroke="${M.creatureReed}" stroke-width="${f1(Math.max(2, K * 0.9))}"/>`;
      [[-5.5, 8], [-7.5, 6], [-9, 7.5]].forEach(([x, L], i) => { s += `<path d="${sm([[x, -38 + i], [x, -38 + i + L]].map(m), false, 0.1)}" fill="none" stroke="${i % 2 ? M.creatureWeedT : M.creatureWeed}" stroke-width="${f1(Math.max(1.6, K * 0.22))}" stroke-linecap="round"/>`; });
      [[-12, -31, 8, -2], [12, -31, 8, 2]].forEach(([x]) => { /* blade wedges */ s += part(m, [[x * 0.65, -39], [x * 0.9, -45], [x * 0.5, -42]], "slateT", "bruise", { np: 0, ink: iw() * 0.6, seed: 97 }); });
      [-1, 1].forEach((sd) => { s += `<path d="${sm(ell([sd * 13, -5.5], 3, 1.1, 0, 8).map(m), true, 0.4)}" fill="${DK ? M.pelt : M.web}" opacity=".9"/>`; });   // pale soles
      return s + armF(-1, true) + armF(1, false);
    }
    // front: the blades above the head line, the head sunk below them, eyes at the outer top corners, mouth line edge to edge, pouch under the jaw
    const hd = [[-8.5, -7.5], [-6.5, -11], [0, -12], [6.5, -11], [8.5, -7.5], [5.5, -2], [0, -0.5], [-5.5, -2]].map((p) => add(p, [0, -9]));
    const jaw = [[-8, -8], [8, -8], [5.5, -2.5], [0, -1], [-5.5, -2.5]];
    s += part(m, [[-4.5, -12], [0, -4.5], [4.5, -12]], "web", "webT", { np: 0, seed: 98, ink: iw() * 0.7, ten: 0.4 });
    s += part(m, hd, "slate", "slateT", { np: 2, seed: 99, ten: 0.35, cols: [M.bruise, M.slateT], pa: 0.4 });
    if (!DK) {
      s += line(m, [[-7.6, -17.4], [0, -17.2], [7.6, -17.4]], M.ink, Math.max(1.4, K * 0.1), { ten: 0.1 });
      for (let i = 0; i < 6; i++) { const x = -6.5 + i * 2.6, b = [x, -17.3], tp = [x + 0.1, -18.8 - 0.4 * hash(i)], q = [[x - 0.3, -17.2], tp, [x + 0.3, -17.2]]; s += `<path d="${sm(q.map(m), true, 0.05)}" fill="${M.teeth}" stroke="${M.teethT}" stroke-width="${f1(Math.max(0.7, K * 0.05))}"/>`; }
      [-1, 1].forEach((sd) => { s += line(m, [[sd * 0.5, -20.6], [sd * 1.5, -20.9]], M.ink, Math.max(1.2, K * 0.08)); s += line(m, [[sd * 5.2, -19.6], [sd * 7.2, -19.2]], M.slateT, Math.max(1.5, K * 0.14), { a: 0.9 }); });
    }
    return s + armF(-1, true) + armF(1, false);
  };
  const gl = () => {
    let s = ""; const r = Math.max(1.5, 0.95 * K);
    [-1, 1].forEach((sd) => { const e = m([sd * 6.4, -17.9]); s += `<ellipse cx="${f1(e[0])}" cy="${f1(e[1] + r * 0.1)}" rx="${f1(r * 2.1)}" ry="${f1(r * 1.4)}" fill="${M.socket}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(r * 1.5)}" fill="${M.eye}" opacity=".25"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(r)}" fill="${M.eye}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(Math.max(0.8, r * 0.18))}" fill="${M.pupil}"/>`; });
    return s;
  };
  const drip = () => drips(m, [[-14, -12], [0, -7], [14, -12], [34, -5]], t, 23);
  return { build, gl, drip, m };
}

export function body(pose = "crouch", o = {}, t = 0) {
  K = o.k ?? 11; const view = o.view ?? "q3", vis = o.vis ?? 1, oo = { ...o, pose, facing: o.facing ?? -1, x: o.x ?? 0, y: o.y ?? 0 };
  const F = (view === "front" || view === "back") ? figFB(view, oo, t) : fig(view, oo, t);
  const hasEyes = view !== "back";
  let s = staged(vis, F.build, hasEyes ? F.gl : () => "");
  if (vis >= 0.2 && hasEyes) s += F.gl();
  if (vis >= 0.2 && (o.wet ?? 1) > 0) s += F.drip();
  if (vis > 0 && vis < 0.2) s += F.drip();
  if (vis <= 0 && (o.wet ?? 1) > 0) s += F.drip();         // invisible = everything gone, its water stays
  return s;
}
export function measure(c = {}, st = {}) {
  const k = st.k ?? 11, fc = st.facing ?? -1, f = (x) => c.x + (fc < 0 ? 1 : -1) * x * k;
  return { hump: c.y - 44 * k, blades: c.y - 40 * k, headTop: c.y - 28 * k, tip: f(-28), tail: f(80.5), width: Math.abs(f(80.5) - f(-28)), height: 44 * k, handPx: 12 * k };
}

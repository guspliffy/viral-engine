// Lake Bodom true-crime short, Hinterkaifeck restyle: the 2004 rooms of kit part B8 (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md S9, S10, S11 + camera rows 6, 29, 30, 31).
// SOLID LIT pinhole-3D rooms (every part a polygon volume in metres, cel-toned in 5 flat bands by the state's lights, hard light pools, hard cast shadows), the Hinterkaifeck way.
// NO LETTERING. Deterministic: seeds + t only. Imports crime-bodom-sets3.mjs and the props lib (read only). People are PLACEHOLDER grey cards at true scale until the people lib lands.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every set is  fn(K, t, o) -> SVG body (no <svg> wrapper; put DEPTH_DEFS in <defs>)  for K = mkCam(...) or a camera from camKeys. Metres, y up; looking +z puts +x on screen RIGHT, looking -z puts +x LEFT.
//   lab(K, t, o)      S9 LAB 2004 (shot 29), light LAB.     Bench x -0.9..0.9, z -0.375..0.375, top y 0.92 (#eef2f4); back wall z 1.4; the lamp head (-0.15, 1.45, 0.12) throws the pool.
//        o {swab [0..1: 0 held 0.22 m over the toe, 1 the tip on the shoe lace; the sheet drives it to touch at 2.6 s], lamp [1, 0 = out], seed}
//        Contents: kraft paper (#c49a68; creases, torn +x edge) at z 0.05 with the EVIDENCE shoe pair (props lib) toes +x, heels at x -0.18; rack of 6 blue-capped tubes (x 0.30..0.54, z -0.2..-0.12);
//        steel tray + tweezers + dish (x -0.88..-0.60); microscope (0.6, 0.92, 0.25); grey angle lamp clamped (-0.7, 0.92, 0.35); shelves with unlabelled jars on the back wall.
//   doorway(K, t, o)  S10 DOORWAY 2004 (shot 30), light STAIR. Door plane z 0 (opening x -0.45..0.45, h 2.05); the camera stands in the stairwell (z > 0) looking -z (+x is screen LEFT, the frosted window x -1.4 is screen RIGHT);
//        the hall is z < 0 (x -1.0..1.0, z -3.6..0): warm pendant (0.25, 2.1, -1.6), coat + hanging sleeve on the end wall, shoe rack. The leaf is hinged on x +0.45 and stands open 80 deg into the hall.
//        o {cards [true: grey placeholder Nils standing at the threshold (0, 0, 0), 1.78 m], cuff [0..1 shut: k of the cuffs], cuffSince [s since shut, 2 px recoil], cuffP [world point, default (0, 0.98, 0.14)]}
//   court(K, t, o)    S11 COURTROOM 2004 (shots 6 + 31), light COURT. x -4.5..4.5, z -6..6, y 0..3.4; herringbone birch parquet with a worn path from the corridor door to Nils's chair; dais 0.2 m z 5.0..6.0;
//        judges' table #e0c48c top y 1.15; three blue high-backed chairs; carafe, glasses, gooseneck mic, blank blue folders; gavel block at (0.15, 1.15, 5.1); Nils's chair (-1.3, 0, 0.6) facing +z;
//        three tall windows in the left wall (z -3..-1.2, 0.1..1.9, 3.2..5.0) with white blinds, whose slat stripes lie on the parquet; corridor door in the far wall x 2.2..3.1.
//        o {door [0..1: the corridor door swings open and its hard shaft #fff6dc lands on the parquet; 31 drives it from 2.4 s], gavel [lift deg 0..65: 0 = head on the block], cards [true: grey placeholders:
//        Nils seated + his shins, three judges standing on the dais], lamp [1]}
//   shotFrame(shot, t, o) -> { K, svg }  shot 6 | 29 | 30 | 31 with its camera keys (CAMS), its drivers and the placeholders. o.s = real shot length / spec length [1], o.sway [1].
//   CAMS[shot] = { dur, state, keys }   (the director's rows, typed in; hero shots 6 and 30). camera(shot, s, t, o) -> K.   gavelLift(t, s) -> degrees (shot 6: held up 55 deg, down on the block at 2.2 s).
//   doorAt(t, s) -> 0..1 (shot 31: opens from 2.4 s over 0.5 s).  swabAt(t, s) -> 0..1 (shot 29: touches at 2.6 s).  cuffAt(t, s) -> { k, since } (shot 30: the ratchet shuts at 0.8 s over 0.15 s).
import { n, mix, clamp, lerp, ink, shape, pp, ell, glint, motes, tube } from "./oldcel.mjs";
import { P3, toCam, proj, pth, vsub, vadd, vdot, vnorm, vcross, cen, h2, card, onScr } from "./oldcel3d.mjs";
import * as S from "./crime-bodom-sets3.mjs";
import { dim, seated, wainscot } from "./crime-hk-rooms.mjs";
import { HK } from "./crime-hk.mjs";
import { drawCast, castSet, castMember, cuffsSvg, officerHand } from "./crime-bodom-hk-cast.mjs";
import { stand, reach, joints, propOf } from "./kit.mjs";
const { LIGHT, lights, bin, camKeys, castHull, cylinder, faceL, boxL, litPlane, ink3, tone, lum, band, TH, grade } = S;
const PR = await import("./bodom-s3-props.mjs").catch(() => ({}));   // cuffs, gavel, shoe: the props builder's file (placeholders drawn here when a prop is not in it yet)
const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos, UP = [0, 1, 0];
const INK = "#2a1a20";
let ID = 0; const uid = (p) => `b8${p}${ID++}`;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ================================================================ cameras (the director's rows, section 7)
export const CAMS = {
  6: { dur: 2.8, state: "COURT", keys: [
    { at: 0, C: [-1.3, 0.30, 0.05], T: [-1.3, 0.15, 0.85], f3: 1100 }, { at: 1.3, C: [-1.3, 0.30, 0.07], T: [-1.3, 0.15, 0.85], f3: 1100 },
    { at: 2.8, C: [0.0, 1.45, 4.05], T: [0.15, 1.2, 5.1], f3: 2600 }] },   // B8 fix: pushed in from 3.1 m to 1.1 m so the gavel head reads ~250 px (was ~90 px)
  29: { dur: 6.6, state: "LAB", keys: [
    { at: 0, C: [-0.9, 1.45, -1.1], T: [0, 0.95, 0.1], f3: 1000 }, { at: 2.5, C: [0, 1.55, -0.45], T: [0, 0.93, 0.05], f3: 1050 },
    { at: 6.6, C: [0.18, 1.15, -0.38], T: [0.05, 0.93, 0.08], f3: 1300 }] },
  30: { dur: 2.4, state: "STAIR", keys: [
    { at: 0, C: [0.12, 1.28, 1.25], T: [0, 1.45, 0], f3: 1300 }, { at: 2.4, C: [0.08, 1.32, 0.98], T: [0, 1.45, 0], f3: 1350 }] },
  31: { dur: 6.0, state: "COURT", keys: [
    { at: 0, C: [-2.6, 1.45, -1.6], T: [1.5, 1.55, 4.6], f3: 1050 }, { at: 2.6, C: [-2.1, 1.38, -0.9], T: [1.6, 1.5, 4.6], f3: 1200 },
    { at: 6.0, C: [-2.0, 1.3, -0.7], T: [1.5, 1.3, 4.6], f3: 1300 }] },   // B8 fix: axis turned toward the door so Nils (left) no longer hides its shaft
};
export const camera = (shot, s, t, o = {}) => camKeys(CAMS[shot].keys, s, t, o);
export const gavelLift = (t, s = 1) => (t < 2.1 * s ? 55 : 55 * (1 - clamp((t - 2.1 * s) / (0.1 * s))));          // shot 6: held up, lands on the block at 2.2 s
export const doorAt = (t, s = 1) => ease((t - 2.4 * s) / (0.5 * s));                                               // shot 31: the door opens from 2.4 s over 0.5 s
export const swabAt = (t, s = 1) => ease((t - 1.9 * s) / (0.7 * s));                                               // shot 29: the swab tip touches at 2.6 s
export const cuffAt = (t, s = 1) => ({ k: clamp((t - 0.8 * s) / 0.15), since: Math.max(0, t - 0.95 * s) });        // shot 30: ratchet shuts 0.8 -> 0.95 s ("click 0.8 s")

// ================================================================ small kit
const Zq = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const Xq = (x, y0, y1, z0, z1) => [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];
const Yq = (y, x0, x1, z0, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
const ring3 = (c, r, y, N = 16) => Array.from({ length: N }, (_, i) => [c[0] + cos(i / N * TAU) * r, y, c[2] + sin(i / N * TAU) * r]);
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// a thick rod through world points (screen stroke with an ink edge); wM = its width in metres
function rod(K, pts, wM, col, o = {}) {
  const q = pts.map((p) => ({ c: toCam(K, p), s: proj(K, p) })); if (q.some((x) => x.c[2] < 0.26 || !x.s)) return "";
  const z = q.reduce((a, x) => a + x.c[2], 0) / q.length, w = clamp(wM * K.f3 / z, 1.4, 70), d = pth(q.map((x) => x.s));
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w + (o.edge ?? 3.2))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + (o.hl ? `<path d="${d}" fill="none" stroke="${o.hl}" stroke-width="${n(Math.max(1.2, w * 0.25))}" stroke-linecap="round" transform="translate(${n(-w * 0.22)} ${n(-w * 0.1)})" opacity="0.85"/>` : "");
}
// a lit lathe: profile [[y, r], ...] bottom -> top about the vertical axis at base; round things (jars, glasses, caps, legs, lamp head, shade, vase)
function lathe(K, Ls, base, prof, col, seed, o = {}) {
  const N = o.facets ?? 14, rot = o.rot ?? 0, w = o.w ?? 2.2;
  const rings = prof.map(([y, r]) => Array.from({ length: N }, (_, j) => { const a = rot + j / N * TAU; return [base[0] + cos(a) * r, base[1] + y, base[2] + sin(a) * r]; }));
  const vis = [], fac = [];
  for (let j = 0; j < N; j++) { const am = rot + (j + 0.5) / N * TAU, nr = [cos(am), 0, sin(am)]; vis[j] = vdot(nr, vsub(K.C, [base[0] + nr[0] * prof[0][1], base[1], base[2] + nr[2] * prof[0][1]])) > 0; }
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < N; j++) {
    if (!vis[j]) continue; const j2 = (j + 1) % N, am = rot + (j + 0.5) / N * TAU, P = [rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]], q = P3(K, P); if (!q) continue;
    const c = o.cols ? o.cols[i] || col : col, c2 = tone(Ls, c, P, [cos(am), 0, sin(am)]);
    fac.push([toCam(K, cen(P))[2], `<path d="${pth(q)}Z" fill="${c2}" stroke="${c2}" stroke-width="1.2" stroke-linejoin="round"/>`]);
  }
  let s = fac.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
  const top = rings[rings.length - 1];
  if (K.C[1] > base[1] + prof[prof.length - 1][0] && prof[prof.length - 1][1] > 0.002 && !o.open) s += faceL(K, Ls, top, UP, o.topCol || col, seed + 40, { w });
  for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; if (vis[j] !== vis[j2]) s += ink3(K, rings.map((r) => r[j2]), { w, seed: seed + j }); }
  for (let i = 0; i < prof.length; i++) {
    const last = i === 0 || i === prof.length - 1 || Math.abs(prof[i][1] - prof[i - 1][1]) > 0.004; if (!last) continue;
    const arc = rings[i].filter((_, j) => vis[j] || vis[(j + N - 1) % N]); if (arc.length > 1 && (i > 0 || K.C[1] > base[1])) s += ink3(K, arc, { w: w * 0.85, seed: seed + 60 + i });
  }
  if (o.hl) { const a = Math.atan2(K.C[2] - base[2], K.C[0] - base[0]) + o.hl, r0 = prof[Math.floor(prof.length / 2)][1] * 0.8; for (let k = 0; k < 2; k++) { const aa = a + k * 0.26, ys = prof.map(([y, r]) => [base[0] + cos(aa) * r * 0.82, base[1] + y, base[2] + sin(aa) * r * 0.82]).slice(1, -1); if (r0 > 0) s += ink3(K, ys, { w: 2.4 - k * 0.8, col: "#ffffff", op: 0.85 - 0.3 * k, seed: seed + 80 + k }); } }
  return s;
}
const cylPts = (c, r, y0, y1, N = 8) => ring3(c, r, y0, N).concat(ring3(c, r, y1, N));
const boxPts = (a, b) => { const v = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) v.push([x, y, z]); return v; };
const litK = (Ls, p) => clamp(0.35 + lum(Ls, p, null) * 0.9, 0.3, 1);
const Z = (K, p) => toCam(K, p)[2];

// ---------------------------------------------------------------- the HK people (cast lib: drawCast / kit stand), one flat card each, 1 card px = 1 screen px (k = 1: the cast's ink scales from the head)
const sstp = (a, b, u) => ease((u - a) / (b - a));
const softLit = (svg, Ls, p) => dim(svg, 0.72 + 0.28 * litK(Ls, p));   // faces stay pink: a mild brightness only (the cast's own light state does the tint)
const card1 = (K, pos, build, o = {}) => { const d = Z(K, pos); if (d < 0.45) return null; return card(K, pos, d / K.f3, build, o); };
// the contact shadow of a foot / shoe / chair-less stance: a flat ellipse on the floor plane y, rx / rz metres, hard-edged
const floorShadow = (K, c, rx, rz, y, op = 0.34) => { const q = P3(K, Array.from({ length: 16 }, (_, i) => [c[0] + cos(i / 16 * TAU) * rx, y + 0.002, c[2] + sin(i / 16 * TAU) * rz])); return q ? `<path d="${pth(q)}Z" fill="#1c1a28" opacity="${op}"/>` : ""; };
// Nils 62 seen from BEHIND, drawn over the cast head (the cast's back view is a flat slab): a round head, a pink scalp with thin grey-white hair round the sides and the nape, two ears,
// a neck with a shirt collar. c = the head centre in card px, HD = head px. bow 0..1 = the head bows: it drops, foreshortens and tips (the neck shows less).
function backHead(c, HD, bow, t) {
  // Fable check 2 fix 8: the back of the head is ALL grey hair #a9a9a6 (no pink scalp, no ear cups, no pale collar band: it read as headphones + a neck brace); a short neck, a 14 px collar strip
  // Jonny 3 Dec 22:22 Berlin (court, sec 93): the head was too big and not attached: 0.62 x, anchored at the collar line so the neck meets the jacket
  const hh0 = HD / 2.08, hh = 0.62 * hh0, drop = 1.3 * 1.1 * (hh0 - hh), SK = "#e08a82", SKS = mix(SK, "#7a3e24", 0.22), HR = "#a9a9a6", HRS = mix(HR, "#4a4a50", 0.3), INKc = "#170b08", W = Math.max(3, 0.023 * HD), sd = 6050;
  const P = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] * hh, a[i + 1] * hh]); return r; };
  const dy = 0.06 * bow * hh, sy = 1 - 0.1 * bow, tip = 5 * bow + 1.2 * sin(t * 0.37), strip = 14 / 1.1;
  let g = `<g transform="translate(${n(c[0])} ${n(c[1] + dy + drop)}) rotate(${n(tip)}) scale(1.1 ${n(1.1 * sy)})">`;
  g += tube(P(0, 0.7, 0, 1.3), [0.5 * hh, 0.62 * hh], SK, { col: INKc, w: W, seed: sd });                                                       // a short neck (narrower than the skull)
  g += shape([[-0.5 * hh, 1.3 * hh - strip * 0.2], [0.5 * hh, 1.3 * hh - strip * 0.2], [0.55 * hh, 1.3 * hh + strip], [-0.55 * hh, 1.3 * hh + strip]], "#e6e2d6", { col: INKc, w: W * 0.7, seed: sd + 1 })   // the shirt collar: ONE 14 px strip
    + shape(P(-0.55, 1.34, 0.55, 1.34, 0.7, 1.5, -0.7, 1.5), "#343a44", { col: INKc, w: W * 0.8, seed: sd + 2 }).replace(/^/, "");
  for (const sg of [-1, 1]) g += shape(ell(sg * 0.86 * hh, 0.14 * hh, 0.15 * hh, 0.26 * hh, 10), sg > 0 ? SKS : SK, { col: INKc, w: W * 0.7, seed: sd + 3 + sg });   // the ears: small slivers, tucked in
  g += shape(ell(0, -0.04 * hh, 0.86 * hh, 1.02 * hh, 20), HR, { col: INKc, w: W, seed: sd + 5 });                                              // the round head, all hair
  g += `<path d="${P(0.3, -1.0, 0.62, -0.78, 0.82, -0.3, 0.76, 0.5, 0.5, 0.9, 0.4, 0.6, 0.62, 0.0, 0.5, -0.5).map((q, i) => (i ? "L" : "M") + n(q[0]) + "," + n(q[1])).join("")}Z" fill="${HRS}" opacity="0.5"/>`;   // the shade side (light from the window on the left)
  for (let i = 0; i < 7; i++) g += ink(P(-0.66 + i * 0.22, 0.0, -0.6 + i * 0.2, -0.46 - 0.07 * (i % 2), -0.5 + i * 0.16, -0.86), { col: HRS, w: W * 0.4, seed: sd + 10 + i, taper: 0.3, op: 0.8 });   // hair strands
  return g + "</g>";
}
// a cast person: pos = the floor point under the feet (or, with o.seat, the PELVIS point: the card is clipped just under it, the chair hides the rest)
// o { hd: head height px on screen | H: metres [1.75], t, contra, blinks, yaw, head {yaw, nod, tilt}, face, e, outfit, light, seat, pose(kpx) -> pose, extra(Jp, kpx) -> svg in card px, owner, hip }
// back view with backHead: the cast's own neck + head (the last two groups inside the kit figure: <g class="neck"> then the head group) are cut out,
// so only backHead's head shows (Jonny 3 Dec 22:22 Berlin: the head was not attached)
function stripHead(fig, on) { if (!on) return fig; const i = fig.lastIndexOf('<g class="neck"'); return i < 0 ? fig : fig.slice(0, i) + "</g>"; }
function person(K, Ls, id, pos, o = {}) {
  const d = Z(K, pos); if (d < 0.45) return null;
  const set = castSet(id), kpx = o.hd ? o.hd / (propOf(set).headK ?? 2.1) : (o.H ?? 1.75) / 7.5 * K.f3 / d, owner = o.owner ?? id;
  const pose = o.pose ? o.pose(kpx) : stand(o.t ?? 0, { contra: o.contra ?? 1, blinks: o.blinks }, set);
  if (o.head) pose.head = { ...(pose.head ?? {}), ...o.head };
  const at = { x: 0, y: 0, k: kpx, yaw: o.yaw ?? 0, owner }, ch = castMember(id, { owner, outfit: o.outfit, light: o.light }), Jp = joints(ch, pose, at).Jp;
  const anc = o.seat ? Jp.pelvis : [0, 0], cid = uid("pc");
  const c = card1(K, pos, () => {
    const fig = stripHead(drawCast(id, pose, at, { face: o.face ?? "rest", e: o.e, outfit: o.outfit, light: o.light }), !!o.backHead) + (o.backHead ? backHead(Jp.head, o.backHead.hd ?? kpx * 2.1, o.backHead.bow ?? 0, o.t ?? 0) : "") + (o.extra ? o.extra(Jp, kpx) : "");
    const body = `<g transform="translate(${n(-anc[0])} ${n(-anc[1])})">${fig}</g>`;
    return o.seat ? `<clipPath id="${cid}"><rect x="-4000" y="-8000" width="8000" height="${n(8000 + (o.below ?? 0))}"/></clipPath><g clip-path="url(#${cid})">${body}</g>` : body;
  });
  return c ? { z: c.z, svg: softLit(c.svg, Ls, [pos[0], pos[1] + 1.0, pos[2]]), Jp, kpx } : null;
}
// Nils 62 from behind: thin ankle, grey sock, black lace-up (back view; the cast's oldShoe is a side view): u px per metre, origin = the floor under the ankle.
// lift 0..1 = the heel rises (0.03 m), turn 0..1 = the foot turns in (the toe shows past the heel, the heel steps out)
function backShoe(u, o = {}) {
  const lift = o.lift ?? 0, turn = o.turn ?? 0, sd = o.seed ?? 6100, C = "#1e1a1c", SOCK = "#8a8f96", TR = "#343a44", m = (v) => v * u, dx = -turn * m(0.012), dy = -lift * m(0.03);
  let s = tube([[dx * 0.4, dy - m(0.1)], [dx * 0.2, m(-0.26)]], [m(0.054), m(0.062)], SOCK, { col: "#170b08", w: 3, seed: sd + 1 });   // thin ankle in a grey sock
  s += tube([[dx * 0.2, m(-0.2)], [0, m(-0.62)]], [m(0.098), m(0.118)], TR, { col: "#170b08", w: 3, seed: sd });                             // the trouser leg up under the seat (its hem over the sock)
  if (turn > 0.02) s += shape([[m(0.03), m(-0.005)], [m(0.03 + 0.06 * turn), m(-0.02)], [m(0.034 + 0.07 * turn), m(-0.045)], [m(0.02), m(-0.07)]], C, { col: "#170b08", w: 3, seed: sd + 2 });   // the toe, past the heel
  const hx = dx, hy = dy;
  s += shape([[hx - m(0.052), hy], [hx - m(0.056), hy - m(0.03)], [hx - m(0.05), hy - m(0.07)], [hx - m(0.032), hy - m(0.094)], [hx + m(0.032), hy - m(0.094)], [hx + m(0.05), hy - m(0.07)], [hx + m(0.056), hy - m(0.03)], [hx + m(0.052), hy]], C, { col: "#170b08", w: 3, seed: sd + 3 });
  s += ink([[hx - m(0.056), hy - m(0.012)], [hx, hy - m(0.01)], [hx + m(0.056), hy - m(0.012)]], { col: "#3a3438", w: 3, seed: sd + 4 }) + ink([[hx + m(0.014), hy - m(0.074)], [hx + m(0.032), hy - m(0.056)]], { col: "#5a5660", w: 3, seed: sd + 5 });   // sole line, one sheen
  return s;
}
// frame-level screen guard for fills drawn straight on the screen
const lampDisc = (K, p, r, col) => { const q = proj(K, p), c = toCam(K, p); if (!q || c[2] < 0.3) return ""; return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r * K.f3 / c[2])}" fill="${col}" stroke="${INK}" stroke-width="3"/>`; };

// ================================================================ S9 LAB 2004 (shot 29)
const BT = 0.92, PT = 0.924;
export function lab(K, t, o = {}) {
  ID = 0; const Nm = "LAB", Ls = lights(Nm, { lamp: o.lamp ?? 1 }), B = bin(K), LsW = Ls.map((L) => ({ ...L, k: L.k * 0.4 })), head = [-0.15, 1.45, 0.12]; let s = `<rect width="1080" height="1920" fill="${LIGHT.LAB.dark}"/>`;
  // shell: vinyl floor, walls, ceiling with the tube fixture
  s += litPlane(K, LsW, Yq(0, -2.6, 2.6, -2.6, 1.4), UP, "#b8b4ac", 101) + litPlane(K, LsW, Zq(-2.6, 2.6, 0, 3, 1.4), [0, 0, -1], "#b8c8d8", 102) + litPlane(K, LsW, Zq(-2.6, 2.6, BT, 1.3, 1.395), [0, 0, -1], "#dfe8ee", 103)
    + litPlane(K, LsW, Xq(-2.6, 0, 3, -2.6, 1.4), [1, 0, 0], "#b8c8d8", 104) + litPlane(K, LsW, Xq(2.6, 0, 3, 1.4, -2.6), [-1, 0, 0], "#b8c8d8", 105) + litPlane(K, LsW, Yq(3, -2.6, 2.6, 1.4, -2.6), [0, -1, 0], "#cdd6de", 106);
  { const d = []; for (let x = -1.8; x <= 1.81; x += 0.15) d.push([[x, BT, 1.395], [x, 1.3, 1.395]]); for (let y = BT; y <= 1.301; y += 0.095) d.push([[-1.8, y, 1.395], [1.8, y, 1.395]]); for (const [a, b] of d) s += ink3(K, [a, b], { w: 1.4, col: "#9ab0c4", op: 0.7 }); }
  s += boxL(K, Ls, [-0.7, 2.76, 0.62], [0.7, 2.82, 1.78], "#eef2f4", 107, { w: 2.2 });                                // the tube fixture over (0, 2.8, 1.2)
  // shelves on the back wall: boards, unlabelled jars and bottles
  for (const [y, k] of [[1.55, 0], [1.95, 1]]) {
    s += boxL(K, Ls, [-1.7, y, 1.2], [1.7, y + 0.03, 1.4], "#d8c8a8", 120 + k, { w: 2.4 });
    for (let i = 0; i < 9; i++) { const x = -1.55 + i * 0.37 + 0.06 * h2(i, k, 3), hh = 0.14 + 0.1 * h2(i, k, 4), cc = ["#e8f0f4", "#c4803a", "#9ab8a0", "#d8dce0"][(i + k) % 4]; B.add([x, y + 0.1, 1.3], lathe(K, Ls, [x, y + 0.03, 1.3], [[0, 0.045], [hh * 0.8, 0.05], [hh * 0.86, 0.03], [hh, 0.03]], cc, 130 + i + k * 10, { w: 1.8, hl: 0.5 })); }
  }
  // bench: cabinet with drawers, top slab, splash-back
  s += boxL(K, Ls, [-0.88, 0, -0.34], [0.88, BT - 0.03, 0.34], "#c8d2da", 140, { w: 2.8 });
  for (let i = 0; i < 3; i++) { const x0 = -0.86 + i * 0.5733, x1 = x0 + 0.56; if (K.C[2] < -0.34) { s += ink3(K, [[x0 + 0.01, 0.14, -0.342], [x1 - 0.01, 0.14, -0.342], [x1 - 0.01, 0.82, -0.342], [x0 + 0.01, 0.82, -0.342], [x0 + 0.01, 0.14, -0.342]], { w: 2, col: "#6a7884", op: 0.8 }); s += boxL(K, Ls, [(x0 + x1) / 2 - 0.07, 0.72, -0.37], [(x0 + x1) / 2 + 0.07, 0.745, -0.342], "#d8dee6", 150 + i, { w: 1.8 }); } }
  s += litPlane(K, Ls, Yq(BT, -0.9, 0.9, -0.375, 0.375), UP, "#eef2f4", 160) + litPlane(K, Ls, Zq(-0.9, 0.9, BT - 0.03, BT, -0.375), [0, 0, -1], "#e6ecf0", 161) + litPlane(K, Ls, Xq(-0.9, BT - 0.03, BT, -0.375, 0.375), [-1, 0, 0], "#dfe6ea", 162) + litPlane(K, Ls, Xq(0.9, BT - 0.03, BT, 0.375, -0.375), [1, 0, 0], "#dfe6ea", 163);
  for (let z = -0.25; z < 0.38; z += 0.5) s += ink3(K, [[-0.9, BT + 0.001, z], [0.9, BT + 0.001, z]], { w: 1.4, col: "#aebac4", op: 0.8 });
  // kraft paper: a polygon with a torn +x edge, creases
  const paper = [[-0.55, PT, -0.30], [0.05, PT, -0.30], [0.2, PT, -0.29], [0.24, PT, -0.2], [0.21, PT, -0.1], [0.26, PT, 0.0], [0.22, PT, 0.1], [0.27, PT, 0.2], [0.23, PT, 0.33], [-0.1, PT, 0.34], [-0.55, PT, 0.34]];
  s += litPlane(K, Ls, paper, UP, "#c49a68", 170, { w: 2.6 });
  for (const [a, b] of [[[-0.4, -0.30], [-0.36, 0.34]], [[-0.1, -0.30], [-0.14, 0.34]], [[-0.55, 0.05], [0.2, 0.06]]]) s += ink3(K, [[a[0], PT + 0.001, a[1]], [(a[0] + b[0]) / 2, PT + 0.001, (a[1] + b[1]) / 2 + 0.01], [b[0], PT + 0.001, b[1]]], { w: 1.6, col: "#7a5a38", op: 0.6, taper: 0.4 });
  s += ink3(K, [[0.2, PT + 0.001, -0.29], [0.24, PT + 0.001, -0.2], [0.21, PT + 0.001, -0.1], [0.26, PT + 0.001, 0.0], [0.22, PT + 0.001, 0.1], [0.27, PT + 0.001, 0.2], [0.23, PT + 0.001, 0.33]], { w: 2.4, col: "#f0d8a8", op: 0.8 });   // the torn edge's pale fibre line
  // hard cast shadows from the lamp head on the bench
  const sh = (verts) => castHull(K, Nm, verts, { from: head, y: PT, ground: "#eef2f4" });
  s += sh(cylPts([0.4, 0, -0.16], 0.011, PT, PT + 0.12)) + sh(boxPts([0.29, PT, -0.2], [0.54, PT + 0.05, -0.12])) + sh(boxPts([0.5, PT, 0.12], [0.7, PT + 0.34, 0.38])) + sh(boxPts([-0.88, PT, -0.32], [-0.6, PT + 0.03, 0.04]));
  // the contents (depth sorted)
  { // rack + tubes
    B.add([0.42, PT + 0.02, -0.16], boxL(K, Ls, [0.29, PT, -0.2], [0.54, PT + 0.05, -0.12], "#c89a5a", 180, { w: 2 }));
    for (let i = 0; i < 6; i++) { const x = 0.315 + 0.04 * i; B.add([x, PT + 0.1, -0.16], lathe(K, Ls, [x, PT + 0.05, -0.16], [[0, 0.011], [0.09, 0.011], [0.09, 0.0125], [0.11, 0.0125]], "#eef4f8", 190 + i, { w: 1.6, facets: 10, cols: ["#eef4f8", "#eef4f8", "#2a4a9a"], hl: 0.45 })); }
  }
  { // steel tray, tweezers, dish
    const x0 = -0.88, x1 = -0.6, z0 = -0.32, z1 = 0.04, steel = "#d8dee6";
    B.add([-0.74, PT, -0.14], boxL(K, Ls, [x0, PT, z0], [x1, PT + 0.012, z1], steel, 200, { w: 2 }) + boxL(K, Ls, [x0, PT + 0.012, z0], [x1, PT + 0.03, z0 + 0.012], steel, 201, { w: 1.6 }) + boxL(K, Ls, [x0, PT + 0.012, z1 - 0.012], [x1, PT + 0.03, z1], steel, 202, { w: 1.6 })
      + boxL(K, Ls, [x0, PT + 0.012, z0], [x0 + 0.012, PT + 0.03, z1], steel, 203, { w: 1.6 }) + boxL(K, Ls, [x1 - 0.012, PT + 0.012, z0], [x1, PT + 0.03, z1], steel, 204, { w: 1.6 })
      + rod(K, [[-0.82, PT + 0.016, -0.26], [-0.7, PT + 0.016, -0.2], [-0.64, PT + 0.016, -0.16]], 0.007, "#e8ecf2", { hl: "#ffffff" }) + rod(K, [[-0.82, PT + 0.016, -0.24], [-0.7, PT + 0.016, -0.19], [-0.64, PT + 0.016, -0.16]], 0.005, "#c8d0d8")
      + lathe(K, Ls, [-0.72, PT + 0.012, -0.04], [[0, 0.04], [0.012, 0.04], [0.012, 0.037]], "#e8f2f8", 205, { w: 1.6, facets: 16, hl: 0.4 }));
  }
  { // microscope (dark enamel)
    const mx = 0.6, mz = 0.25, dk = "#2a2e38";
    B.add([mx, PT + 0.15, mz], boxL(K, Ls, [mx - 0.08, BT, mz - 0.11], [mx + 0.08, BT + 0.03, mz + 0.11], dk, 210, { w: 2 }) + boxL(K, Ls, [mx - 0.025, BT + 0.03, mz + 0.06], [mx + 0.025, BT + 0.3, mz + 0.11], "#32363f", 211, { w: 2 })
      + boxL(K, Ls, [mx - 0.05, BT + 0.07, mz - 0.07], [mx + 0.05, BT + 0.085, mz + 0.06], "#42464f", 212, { w: 1.8 }) + rod(K, [[mx, BT + 0.31, mz + 0.06], [mx, BT + 0.2, mz - 0.01], [mx, BT + 0.12, mz - 0.03]], 0.036, "#3a3e48", { hl: "#8a929e" })
      + lathe(K, Ls, [mx, BT + 0.31, mz + 0.06], [[0, 0.016], [0.04, 0.014]], "#2a2e38", 213, { w: 1.6, facets: 10 }));
  }
  { // the grey angle lamp: clamp, gooseneck, head over the paper
    const arm = [[-0.7, BT + 0.05, 0.35], [-0.7, 1.2, 0.38], [-0.62, 1.5, 0.3], [-0.42, 1.62, 0.2], [-0.24, 1.58, 0.15]];
    B.add([-0.4, 1.4, 0.3], boxL(K, Ls, [-0.76, BT, 0.29], [-0.64, BT + 0.05, 0.41], "#8a929e", 220, { w: 2 }) + rod(K, arm, 0.014, "#9aa2ae", { hl: "#d8dee6" }) + lathe(K, Ls, [head[0], 1.40, head[2]], [[0, 0.10], [0.05, 0.085], [0.12, 0.04], [0.14, 0.03]], "#8a929e", 221, { w: 2.4, facets: 16, cols: ["#8a929e", "#8a929e", "#8a929e"], topCol: "#8a929e" }));
    s += lampDisc(K, [head[0], 1.395, head[2]], 0.012, "#fff6d8") && "";
  }
  // the shoes (props lib) on the paper: heels at x -0.18, toes +x, a hand apart in z
  const shoes = [];
  for (const [side, z] of [["L", 0.15], ["R", -0.04]]) {
    if (PR.shoe) { const r = PR.shoe(K, Nm, "EVIDENCE", [-0.18, PT, z], { side, yaw: side === "L" ? 0.05 : -0.04, t, lamp: o.lamp }); if (r) { s += r.shadow || ""; B.put(r.z ?? Z(K, [-0.16, PT + 0.05, z]), r.svg); shoes.push(r);
      if (side === "L" && r.pts && r.pts.lace) {   // B8 fix: the knot must read: a chunky ink-outlined lace knot + two tails, drawn over the props lib's 8 mm lump (colour = the evidence lace)
        const q = proj(K, r.pts.lace), zz = Z(K, r.pts.lace);
        if (q && zz > 0.2) { const u = K.f3 / zz, kr = clamp(0.017 * u, 5, 60), lc = "#c4b89a", ln = "#2a1a12", x = n(q[0]), y = n(q[1]), tl = kr * 2.3;
          B.put(zz - 0.06, `<g stroke="${ln}" stroke-width="${n(clamp(0.003 * u, 2, 6))}" stroke-linejoin="round" stroke-linecap="round"><path d="M${x},${y}q${n(-tl * 0.5)},${n(-tl * 0.5)} ${n(-tl * 0.95)},${n(-tl * 0.2)}q${n(-tl * 0.1)},${n(tl * 0.45)} ${n(tl * 0.9)},${n(tl * 0.22)}Z" fill="${lc}"/><path d="M${x},${y}q${n(tl * 0.3)},${n(-tl * 0.6)} ${n(tl * 0.8)},${n(-tl * 0.5)}q${n(tl * 0.1)},${n(tl * 0.5)} ${n(-tl * 0.75)},${n(tl * 0.5)}Z" fill="${lc}"/><ellipse cx="${x}" cy="${y}" rx="${n(kr)}" ry="${n(kr * 0.8)}" fill="#d8ceb0"/></g>`); } } } }
    else { const x0 = -0.18, P0 = [x0, PT, z - 0.05], P1 = [x0 + 0.28, PT + 0.11, z + 0.05]; s += sh(boxPts(P0, P1)); B.add([x0 + 0.14, PT + 0.05, z], boxL(K, Ls, P0, [x0 + 0.28, PT + 0.07, z + 0.05], "#4a3828", 230 + (z > 0 ? 1 : 0), { w: 2.4 }) + boxL(K, Ls, [x0 + 0.02, PT + 0.07, z - 0.045], [x0 + 0.2, PT + 0.11, z + 0.045], "#5a4430", 232 + (z > 0 ? 1 : 0), { w: 2 })); }
  }
  // the swab: a white stick with a cotton tip, from over the toe down to the lace (tip touches at u = 1)
  if (o.swab != null) {
    const u = clamp(o.swab), tip = [-0.05, PT + 0.075, 0.13 + 0.0 * u], hov = [tip[0] + 0.02, tip[1] + 0.22, tip[2] - 0.03], p0 = [lerp(hov[0], tip[0], u), lerp(hov[1], tip[1], u), lerp(hov[2], tip[2], u)], end = [p0[0] + 0.1, p0[1] + 0.2, p0[2] - 0.04];
    B.add(p0, rod(K, [end, p0], 0.0035, "#f4f4f0", { hl: "#ffffff" }) + rod(K, [vadd(p0, vnorm(vsub(end, p0)), 0.012), p0], 0.0085, "#fffaf0", { edge: 2.4 }));
  }
  s += B.out();
  // detail 3: the lamp catching the tube caps and the tray rim (hard glints, still)
  for (const p of [[0.315 + 0.04 * 2, PT + 0.158, -0.16], [0.315 + 0.04 * 5, PT + 0.158, -0.16], [-0.62, PT + 0.03, -0.1]]) { const q = proj(K, p), z = Z(K, p); if (q && z > 0.3 && o.lamp !== 0) s += glint(q[0], q[1], clamp(0.012 * K.f3 / z, 6, 20), "#fff8e2"); }
  // the lamp cone: a hard flat shaft from the head to the pool r 0.5, dust motes in it
  if ((o.lamp ?? 1) > 0) {
    const rimP = ring3(head, 0.095, 1.40, 12).map((p) => proj(K, p)), poolP = ring3([-0.15, 0, 0.12], 0.5, PT + 0.002, 20).map((p) => proj(K, p));
    if (rimP.every(Boolean) && poolP.every(Boolean)) { const hp = hull(rimP.concat(poolP)); s += `<path d="${pth(hp)}Z" fill="#fff0c8" opacity="0.16"/>`; const xs = hp.map((p) => p[0]), ys = hp.map((p) => p[1]); s += motes(t, 29, 16, { x0: Math.min(...xs), y0: Math.min(...ys), w: Math.max(80, Math.max(...xs) - Math.min(...xs)), h: Math.max(80, Math.max(...ys) - Math.min(...ys)), col: "#fff4dc" }); }
  }
  return s + grade(K, Nm, { Ls });
}

// ================================================================ S10 DOORWAY 2004 (shot 30)
export function doorway(K, t, o = {}) {
  ID = 0; const Nm = "STAIR", Ls = lights(Nm), B = bin(K), pend = [0.25, 2.1, -1.6], HX = 0.45, A80 = 80 * PI / 180; let s = `<rect width="1080" height="1920" fill="${LIGHT.STAIR.dark}"/>`;
  // ---- the hall (z < 0), drawn first: it is seen only through the opening
  const HW = 1.0, HZ = -3.6, HH = 2.5, WALL = "#f0d6a4";
  s += litPlane(K, Ls, Yq(0, -HW, HW, HZ, 0), UP, "#c89a68", 301) + litPlane(K, Ls, Yq(HH, -HW, HW, HZ, 0), [0, -1, 0], "#fff0d0", 302) + litPlane(K, Ls, Xq(HW, 0, HH, 0, HZ), [-1, 0, 0], "#f8e6c0", 303) + litPlane(K, Ls, Xq(-HW, 0, HH, HZ, 0), [1, 0, 0], WALL, 304) + litPlane(K, Ls, Zq(HW, -HW, 0, HH, HZ), [0, 0, 1], "#f6e4bc", 305);
  for (let i = 0; i <= 14; i++) { const x = -HW + i * 2 * HW / 14; s += ink3(K, [[x, 0.002, 0], [x, 0.002, HZ]], { w: 1.8, col: "#8a6038", op: 0.55 }); }
  s += litPlane(K, Ls, Zq(HW, -HW, 0, 0.9, HZ + 0.004), [0, 0, 1], "#d8b484", 306, { line: false });                          // dado on the end wall
  s += ink3(K, [[-HW, 0.9, HZ + 0.006], [HW, 0.9, HZ + 0.006]], { w: 2.2, col: "#8a6038" }) + ink3(K, [[-HW, 0.0, HZ + 0.006], [HW, 0.0, HZ + 0.006]], { w: 3.2, col: INK, op: 0.7 });
  // end wall: peg rail, a coat on a peg with a sleeve that hangs free, a hat, a console with a vase
  { const Zw = HZ + 0.02; s += boxL(K, Ls, [-0.6, 1.6, HZ], [0.6, 1.66, HZ + 0.06], "#8a6038", 310, { w: 2.2 });
    for (const x of [-0.45, -0.1, 0.3]) s += boxL(K, Ls, [x - 0.012, 1.58, HZ + 0.06], [x + 0.012, 1.62, HZ + 0.12], "#d8b060", 311 + Math.round(x * 10), { w: 1.4 });
    const coat = [[-0.5, 1.58], [-0.55, 1.5], [-0.66, 1.42], [-0.7, 1.1], [-0.7, 0.55], [-0.2, 0.55], [-0.2, 1.1], [-0.3, 1.42], [-0.4, 1.5], [-0.44, 1.58]].map(([x, y]) => [x + 0.0, y, Zw + 0.03]);
    s += faceL(K, Ls, coat, [0, 0, 1], "#3a5a4a", 320, { w: 2.6 }) + faceL(K, Ls, [[-0.7, 1.1, Zw + 0.05], [-0.62, 1.1, Zw + 0.05], [-0.6, 0.62, Zw + 0.09], [-0.68, 0.6, Zw + 0.09]], [0, 0, 1], "#32503f", 321, { w: 2.2 });   // the hanging sleeve
    s += ink3(K, [[-0.5, 1.42, Zw + 0.035], [-0.5, 0.6, Zw + 0.035]], { w: 1.6, col: "#24382e", op: 0.7 }) + faceL(K, Ls, [[0.18, 1.6, Zw + 0.05], [0.42, 1.6, Zw + 0.05], [0.4, 1.46, Zw + 0.05], [0.2, 1.46, Zw + 0.05]], [0, 0, 1], "#8a3a2a", 322, { w: 2.2 });
    s += boxL(K, Ls, [0.15, 0, HZ + 0.02], [0.6, 0.62, HZ + 0.3], "#8a6038", 323, { w: 2.6 }); B.add([0.38, 0.8, HZ + 0.16], lathe(K, Ls, [0.38, 0.62, HZ + 0.16], [[0, 0.05], [0.07, 0.07], [0.15, 0.04], [0.19, 0.05]], "#7a9ac8", 324, { w: 1.8, hl: 0.5 }) + rod(K, [[0.38, 0.8, HZ + 0.16], [0.33, 0.98, HZ + 0.16], [0.29, 1.1, HZ + 0.16]], 0.008, "#4a7a3a", { edge: 2 }));
    s += faceL(K, Ls, Zq(0.7, 0.3, 1.1, 1.4, Zw), [0, 0, 1], "#9ac0d8", 325, { w: 5 }); }
  // the shoe rack on the hall's right wall (x -1.0): 2 shelves, 3 shoes
  { const x0 = -HW, x1 = -0.7, z0 = -1.5, z1 = -0.7;
    s += boxL(K, Ls, [x0, 0.0, z0], [x1, 0.04, z1], "#7a5632", 330, { w: 2 }) + boxL(K, Ls, [x0, 0.3, z0], [x1, 0.34, z1], "#7a5632", 331, { w: 2 }) + boxL(K, Ls, [x0, 0.0, z0], [x0 + 0.03, 0.34, z1], "#6a4a2a", 332, { w: 2 }) + boxL(K, Ls, [x1 - 0.03, 0.0, z0], [x1, 0.34, z0 + 0.03], "#6a4a2a", 333, { w: 2 });
    for (const [x, y, z, c] of [[-0.97, 0.04, -1.4, "#2a2a30"], [-0.97, 0.04, -1.1, "#6a3a2a"], [-0.95, 0.34, -1.3, "#3a4a5a"]]) B.add([x + 0.1, y + 0.04, z], boxL(K, Ls, [x, y, z - 0.05], [x + 0.26, y + 0.05, z + 0.05], c, 340 + Math.round(z * 10), { w: 2 }) + boxL(K, Ls, [x + 0.02, y + 0.05, z - 0.045], [x + 0.14, y + 0.1, z + 0.045], mix(c, "#ffffff", 0.08), 345 + Math.round(z * 10), { w: 1.8 })); }
  // the pendant (in frame behind his head): cord, lathe shade, a hard hot bulb disc
  B.add(pend, rod(K, [[pend[0], HH, pend[2]], [pend[0], pend[1] + 0.12, pend[2]]], 0.006, "#2a2a30", { edge: 2 }) + lathe(K, Ls, [pend[0], pend[1] - 0.12, pend[2]], [[0, 0.17], [0.05, 0.14], [0.17, 0.05], [0.24, 0.02]], "#f4f0e0", 350, { w: 2.6, facets: 16, topCol: "#f4f0e0" }) + lampDisc(K, [pend[0], pend[1] - 0.13, pend[2]], 0.045, "#fff2c0"), -0.3);
  // the door leaf, hinged on x +0.45, open 80 deg into the hall: leaf direction f, outer-face normal nO (toward -x; the stairwell face with peephole + handle)
  { const f = [-cos(A80), 0, -sin(A80)], nO = [-sin(A80), 0, cos(A80)], LW = 0.9, LH = 2.0, TH2 = 0.04, hp = [HX, 0, 0];
    const Pt = (u, y, side) => vadd(vadd(vadd(hp, f, u * LW), UP, y), nO, side * TH2 / 2), V = "#d6b47a", V2 = "#c9a266";
    const leaf = [faceL(K, Ls, [Pt(0, 0, 1), Pt(1, 0, 1), Pt(1, LH, 1), Pt(0, LH, 1)], nO, V, 360, { w: 3 }), faceL(K, Ls, [Pt(0, 0, -1), Pt(0, LH, -1), Pt(1, LH, -1), Pt(1, 0, -1)], nO.map((v) => -v), V, 361, { w: 3 }), faceL(K, Ls, [Pt(1, 0, 1), Pt(1, 0, -1), Pt(1, LH, -1), Pt(1, LH, 1)], f, V2, 362, { w: 3 }), faceL(K, Ls, [Pt(0, LH, 1), Pt(1, LH, 1), Pt(1, LH, -1), Pt(0, LH, -1)], UP, V2, 363, { w: 2.4 })];
    let g = leaf.join("");
    for (const [a0, a1, b0, b1] of [[0.13, 0.87, 0.14, 0.9], [0.13, 0.87, 1.05, 1.88]]) g += faceL(K, Ls, [Pt(a0, b0, 1.4), Pt(a1, b0, 1.4), Pt(a1, b1, 1.4), Pt(a0, b1, 1.4)], nO, "#dcba82", 364 + Math.round(b0 * 10), { w: 2 });   // raised panels
    for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.105; g += ink3(K, [Pt(u, 0.05, 1.05), Pt(u + 0.015 * (h2(i, 3) - 0.5), 1.0, 1.05), Pt(u + 0.02 * (h2(i, 4) - 0.5), 1.95, 1.05)], { w: 1.5, col: "#9a7640", op: 0.55, taper: 0.5, seed: 370 + i }); }   // veneer grain
    // peephole: a brass ring and a dark eye; the handle: lever + rose
    const pe = Pt(0.5, 1.55, 1.1), pr = (r, y) => Array.from({ length: 14 }, (_, i) => vadd(vadd(pe, f, cos(i / 14 * TAU) * r), UP, sin(i / 14 * TAU) * r));
    g += faceL(K, Ls, pr(0.022, 0), nO, "#e8c878", 380, { w: 2.4, line: true }) + faceL(K, Ls, pr(0.008, 0), nO, "#1c1a28", 381, { w: 1, line: false }) + ink3(K, pr(0.03, 0).concat([pr(0.03, 0)[0]]), { w: 1.6, col: "#a8843a" });
    const hb = Pt(0.88, 1.0, 1.1), he = Pt(0.66, 0.99, 1.1); g += rod(K, [hb, he], 0.016, "#d8aa4a", { hl: "#fff0b0" }) + faceL(K, Ls, Array.from({ length: 12 }, (_, i) => vadd(vadd(hb, f, cos(i / 12 * TAU) * 0.03), UP, sin(i / 12 * TAU) * 0.03)), nO, "#d8aa4a", 382, { w: 2.2 });
    B.add(Pt(0.5, 1.0, 0), g);
  }
  // ---- the stairwell wall (z = 0) with the opening, drawn OVER the hall
  const SW = 1.4, SH = 2.8, WH = "#ece8dc", GR = "#a8c8b0";
  const wpieces = [[0.45, SW], [-SW, -0.45]];
  for (const [xa, xb] of wpieces) { s += litPlane(K, Ls, Zq(xa, xb, 0, 1.1, 0.0), [0, 0, 1], GR, 400 + Math.round(xa * 10), { w: 2.6 }) + litPlane(K, Ls, Zq(xa, xb, 1.1, SH, 0.0), [0, 0, 1], WH, 410 + Math.round(xa * 10), { w: 2.6 }); }
  s += litPlane(K, Ls, Zq(-0.45, 0.45, 2.05, SH, 0.0), [0, 0, 1], WH, 420, { w: 2.6 });
  s += ink3(K, [[SW, 1.1, 0.004], [0.45, 1.1, 0.004]], { w: 3, col: "#6a8a72" }) + ink3(K, [[-0.45, 1.1, 0.004], [-SW, 1.1, 0.004]], { w: 3, col: "#6a8a72" });   // the dado cap
  // side walls, back wall, ceiling, terrazzo floor (stairwell z 0..4)
  s += litPlane(K, Ls, Xq(SW, 0, 1.1, 0, 4), [-1, 0, 0], GR, 430) + litPlane(K, Ls, Xq(SW, 1.1, SH, 0, 4), [-1, 0, 0], WH, 431) + litPlane(K, Ls, Xq(-SW, 0, 1.1, 4, 0), [1, 0, 0], GR, 432) + litPlane(K, Ls, Xq(-SW, 1.1, SH, 4, 0), [1, 0, 0], WH, 433)
    + litPlane(K, Ls, Zq(SW, -SW, 0, SH, 4), [0, 0, -1], WH, 434) + litPlane(K, Ls, Yq(SH, -SW, SW, 0, 4), [0, -1, 0], "#f4f2ea", 435) + litPlane(K, Ls, Yq(0, -SW, SW, 0, 4), UP, "#b8b4ac", 436, { w: 2.6 });
  // the frosted window in the right wall (x -1.4; screen right): 3 x 3 panes
  { const x = -SW + 0.004, z0 = 0.7, z1 = 1.9, y0 = 1.2, y1 = 2.4; s += boxL(K, Ls, [-SW - 0.0, y0 - 0.05, z0 - 0.05], [-SW + 0.06, y1 + 0.05, z1 + 0.05], "#f6f6f2", 440, { w: 2.2, skip: ["left"] });
    s += faceL(K, Ls, Xq(x + 0.058, y0, y1, z0, z1), [1, 0, 0], "#eef6ff", 441, { w: 2.4, flat: true });
    for (let i = 1; i < 3; i++) { const z = z0 + i * (z1 - z0) / 3, y = y0 + i * (y1 - y0) / 3; s += ink3(K, [[x + 0.059, y0, z], [x + 0.059, y1, z]], { w: 3, col: "#c8ccc4" }) + ink3(K, [[x + 0.059, y, z0], [x + 0.059, y, z1]], { w: 3, col: "#c8ccc4" }); } }
  // terrazzo chips on the floor + dado speckle (detail 2): small hand-cut flats, grouped by colour
  { const cols = ["#8a8a98", "#d8d0c0", "#7a8aa0", "#c8b0a0"], G = cols.map(() => ""); for (let i = 0; i < 260; i++) { const x = -SW + 0.05 + (2 * SW - 0.1) * h2(i, 1, 40), z = 0.05 + 3.9 * h2(i, 2, 40), c = toCam(K, [x, 0, z]); if (c[2] < 0.4 || c[2] > 5) continue; const a = h2(i, 3, 40) * TAU, r = 0.012 + 0.016 * h2(i, 4, 40), q = P3(K, [[x + cos(a) * r, 0.002, z + sin(a) * r], [x + cos(a + 2.1) * r * 0.7, 0.002, z + sin(a + 2.1) * r * 0.7], [x + cos(a + 4.0) * r * 0.9, 0.002, z + sin(a + 4.0) * r * 0.9]]); if (q && onScr(q, 20)) G[i % 4] += `<path d="${pth(q)}Z"/>`; }
    s += cols.map((c, i) => `<g fill="${c}" opacity="0.8">${G[i]}</g>`).join("");
    let sp = ""; for (let i = 0; i < 80; i++) { const x = 0.5 + 0.88 * h2(i, 5, 41) * (i % 2 ? 1 : -1.0), y = 0.04 + 1.0 * h2(i, 6, 41), q = proj(K, [x, y, 0.006]); if (q && Z(K, [x, y, 0]) > 0.4) sp += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.011 * K.f3 / Z(K, [x, y, 0]), 1.2, 5))}"/>`; } s += `<g fill="#6a8a72" opacity="0.5">${sp}</g>`; }
  // door frame (white casing) around the opening, on the stairwell side
  s += boxL(K, Ls, [0.45, 0, -0.04], [0.56, 2.15, 0.05], "#f6f6f2", 450, { w: 2.6 }) + boxL(K, Ls, [-0.56, 0, -0.04], [-0.45, 2.15, 0.05], "#f6f6f2", 451, { w: 2.6 }) + boxL(K, Ls, [-0.56, 2.05, -0.04], [0.56, 2.16, 0.05], "#f6f6f2", 452, { w: 2.6 });
  // the bristle doormat (detail 3) on the stairwell side of the threshold
  { const x0 = -0.4, x1 = 0.4, z0 = 0.16, z1 = 0.62, m = boxL(K, Ls, [x0, 0, z0], [x1, 0.022, z1], "#6a4a2a", 460, { w: 2.2 }); let br = ""; for (let i = 0; i < 90; i++) { const x = lerp(x0 + 0.02, x1 - 0.02, h2(i, 1, 60)), z = lerp(z0 + 0.02, z1 - 0.02, h2(i, 2, 60)), a = proj(K, [x, 0.022, z]), b = proj(K, [x + 0.004 * (h2(i, 3, 60) - 0.5), 0.036, z]), c = Z(K, [x, 0, z]); if (a && b && c > 0.4) br += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; }
    B.add([0, 0.01, 0.4], m + `<path d="${br}" stroke="#a88858" stroke-width="2" stroke-linecap="round" fill="none"/>`); }
  // old Nils on the threshold (HK cast "cuffed" outfit, wrists held forward), the steel cuffs on both wrists, the officer = a sleeve + hand from frame left (spec 30)
  if (o.cards !== false) {
    const ck = o.cuff ?? 0, since = o.cuffSince ?? 0, np = [-0.2, 0, -0.45], ss = o.s ?? 1;
    const look = t < 0.9 * ss ? { lid: 0.5, brow: -0.1, mouth: "tight", look: [0.4, 0.2] } : t < 1.3 * ss ? { lid: 0.5, brow: 0.2, mouth: "line", look: [0, 0.8] } : { lid: 0.62, brow: -0.2, mouth: "tight", look: [0.5, -0.35] };   // looks at the officer, down at the cuffs (0.9), then lifts past the lens (1.3), lids heavy
    const nils = person(K, Ls, "nils62", np, { H: 1.62, t, yaw: 0, outfit: "cuffed", light: "lab", contra: -1, blinks: [1.5], face: "cuffed", e: look,
      head: { yaw: 3 * sin(t * 0.9), nod: 4 + 3 * sin(t * 0.5) },
      pose: () => { const b = stand(t, { contra: -1, blinks: [1.5] }, "hkElder"), P = propOf("hkElder"), hold = (S, sd, base) => reach(t, { hand: S, base, t0: -9, dur: 0.1, lean: 8, target: [sd * 0.3, P.hip + 0.75 - 0.012 * 0, 1.25] }, "hkElder");   // both wrists held forward at the belt, side by side
        return hold("R", -1, hold("L", 1, b)); },
      extra: (J, k) => {
        const wl = [J.wristL[0], J.wristL[1] + ck * 0 - 3 * Math.sin(PI * clamp((t - 0.63 * ss) / 0.3))], wr = [J.wristR[0], J.wristR[1] - 3 * Math.sin(PI * clamp((t - 0.63 * ss) / 0.3))], rec = since > 0 && since < 0.1 ? 2 * (1 - since / 0.1) : 0;
        const cu = ck > 0 ? cuffsSvg([wl[0] + rec, wl[1]], [wr[0] - rec, wr[1]], k) : cuffsSvg(wl, wl, k) + `<path d="M${n(wl[0])},${n(wl[1] + 0.07 * k)}Q${n(wl[0] - 0.5 * k)},${n(wl[1] + 0.5 * k)} ${n(wr[0] - 0.2 * k)},${n(wr[1] + 0.35 * k)}" stroke="#aeb4b8" stroke-width="${n(0.05 * k)}" fill="none" stroke-linecap="round"/>`;
        const mid = [(wl[0] + wr[0]) / 2, (wl[1] + wr[1]) / 2], hnd = officerHand({ grip: [mid[0] - 0.45 * k, mid[1] + 0.42 * k], ang: 70, w: 0.95 * k, owner: "officer.hand" });
        return cu + hnd;
      } });
    if (nils) { s += floorShadow(K, np, 0.3, 0.16, 0, 0.36); B.put(nils.z, nils.svg); }
  }
  s += B.out();
  { const q = proj(K, pend); if (q) s += ""; }
  return s + motes(t, 30, 12, { x0: 300, y0: 500, w: 500, h: 700, col: "#ffe8b8" }) + grade(K, Nm, { Ls });
}

// ================================================================ S11 COURTROOM 2004 (shots 6, 31)
// herringbone parquet (copied from the old sets lib), blocks 7 x 28 cm, toned per block by the lights, worn blocks lighter along the path to the stand
function parquetL(K, Ls, x0, x1, z0, z1, o = {}) {
  const w = 0.07, R2 = (o.R ?? 7) ** 2, base = o.col || "#d8b888", dk = "#b8946a", G = new Map(), path = o.path || [];
  const worn = (x, z) => { for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d < 0.42) return 1; } return 0; };
  const I0 = Math.floor(x0 / w), I1 = Math.ceil(x1 / w), J0 = Math.floor(z0 / w), J1 = Math.ceil(z1 / w);
  for (let j = J0; j < J1; j++) for (let i = I0; i < I1; i++) {
    const d = (((i - j) % 8) + 8) % 8; let bw, bh; if (d === 0) { bw = 4; bh = 1; } else if (d === 7) { bw = 1; bh = 4; } else continue;
    const xa = i * w, za = j * w, xb = xa + bw * w, zb = za + bh * w; if ((xa - K.C[0]) ** 2 + (za - K.C[2]) ** 2 > R2 || xb > x1 + 1e-6 || zb > z1 + 1e-6 || xa < x0 - 1e-6 || za < z0 - 1e-6) continue;
    const P = P3(K, [[xa, 0.001, za], [xb, 0.001, za], [xb, 0.001, zb], [xa, 0.001, zb]]); if (!P || !onScr(P, 4)) continue;
    const xm = (xa + xb) / 2, zm = (za + zb) / 2, e = lum(Ls, [xm, 0.3, zm], UP), bi = e > TH[3] ? 4 : e > TH[2] ? 3 : e > TH[1] ? 2 : e > TH[0] ? 1 : 0, wn = worn(xm, zm), v = Math.floor(h2(i, j, 5) * 2.99), key = bi * 10 + wn * 3 + v;
    if (!G.has(key)) { const vc = wn ? [mix(base, "#fff0d0", 0.22), mix(base, "#fff0d0", 0.12), base][v] : [base, mix(base, dk, 0.2), mix(base, dk, 0.42)][v], c = band(vc, e, Ls); G.set(key, { c, d: [] }); }
    G.get(key).d.push(pth(P) + "Z");
  }
  return [...G.entries()].sort((a, b) => a[0] - b[0]).map(([, g]) => `<path d="${g.d.join("")}" fill="${g.c}" stroke="${mix(g.c, "#1c1a28", 0.4)}" stroke-width="0.9" stroke-linejoin="round"/>`).join("");
}
export function court(K, t, o = {}) {
  ID = 0; const Nm = "COURT", dr = clamp(o.door ?? 0), Ls = lights(Nm, { lamp: o.lamp ?? 1, door: dr > 0 }), B = bin(K); let s = `<rect width="1080" height="1920" fill="#e8dcc0"/>`;
  for (const L of Ls) if (L.pos[2] > 6) L.k *= ease(dr);                                                           // the corridor door's light rises with the door
  const WIN = [[-3.0, -1.2], [0.1, 1.9], [3.2, 5.0]], WY0 = 0.8, WY1 = 3.0, XW = -4.5, WP = "#e6c898", WD = "#c8a468", win = Ls.find((L) => L.pos[0] < -4)?.pos || [-4.6, 2.4, 0];
  // floor: seams colour, then the parquet blocks, the worn path, the blind stripes and the corridor shaft
  s += `<path d="${pth(P3(K, Yq(0, -4.5, 4.5, -6, 6)) || [[0, 0]])}Z" fill="${mix("#b8946a", "#1c1a28", 0.4)}"/>`;
  s += parquetL(K, Ls, -4.5, 4.5, -6, 6, { R: 7.5, path: [[2.65, 5.7], [2.2, 4.2], [0.6, 2.6], [-0.6, 1.4], [-1.3, 0.9]] });
  { const Dn = vnorm([0.8, -0.5, 0.18]), stripes = []; for (const [z0, z1] of WIN) for (let k = 0; k < 8; k++) { const ya = 0.9 + k * 0.27, yb = ya + 0.09, fl = (y, z) => [XW + Dn[0] * y / -Dn[1], 0.003, z + Dn[2] * y / -Dn[1]]; stripes.push(P3(K, [fl(ya, z0), fl(ya, z1), fl(yb, z1), fl(yb, z0)])); }
    s += `<g fill="#fff6dc" opacity="0.30">${stripes.filter(Boolean).map((q) => `<path d="${pth(q)}Z"/>`).join("")}</g>`;
    if (dr > 0) { const q = P3(K, [[2.2, 0.004, 6], [3.1, 0.004, 6], [1.9, 0.004, 2.4], [0.5, 0.004, 2.4]]); if (q) s += `<path d="${pth(q)}Z" fill="#fff6dc" opacity="${n(0.55 * ease(dr))}"/>`; } }
  // walls (lit planes with pools), ceiling with beams
  s += litPlane(K, Ls, Zq(-4.5, 4.5, 0, 3.4, 6), [0, 0, -1], WP, 501) + litPlane(K, Ls, Xq(XW, 0, 3.4, -6, 6), [1, 0, 0], "#ece4d0", 502) + litPlane(K, Ls, Xq(4.5, 0, 3.4, 6, -6), [-1, 0, 0], "#e6dcc6", 503) + litPlane(K, Ls, Zq(4.5, -4.5, 0, 3.4, -6), [0, 0, 1], "#e6dcc6", 504) + litPlane(K, Ls, Yq(3.4, -4.5, 4.5, 6, -6), [0, -1, 0], "#f0eadb", 505);
  s += wainscot(K, Ls, [XW, 0, -6], [0, 0, 1], 12, [1, 0, 0], 1.0, "#d0b080", 510, { rail: "#a88858" }) + wainscot(K, Ls, [4.5, 0, 6], [0, 0, -1], 12, [-1, 0, 0], 1.0, "#c8a874", 511, { rail: "#a88858" });
  for (let i = 0; i < 70; i++) { const x = -4.5 + 0.13 * i; s += ink3(K, [[x, 1.0, 5.995], [x, 3.4, 5.995]], { w: 1.6, col: WD, op: 0.75 }); }                      // birch slats on the far wall
  s += boxL(K, Ls, [-4.5, 0, 5.9], [4.5, 0.2, 6], "#8a6a42", 512, { w: 2.2 });                                         // skirting
  for (const z of [-3.2, 0.4, 4.0]) s += boxL(K, Ls, [-4.5, 3.18, z], [4.5, 3.4, z + 0.22], "#c8a468", 520 + Math.round(z * 2), { w: 2.2 });
  // windows: bright outside, white blinds (slats open), frames
  for (const [z0, z1] of WIN) {
    s += faceL(K, Ls, Xq(XW + 0.01, WY0, WY1, z0, z1), [1, 0, 0], "#f6f8fa", 530 + Math.round(z0 * 3), { w: 3, flat: true });
    for (let k = 0; k < 8; k++) { const y = WY0 + 0.06 + k * 0.27; s += faceL(K, Ls, [[XW + 0.04, y, z0 + 0.02], [XW + 0.04, y, z1 - 0.02], [XW + 0.1, y + 0.1, z1 - 0.02], [XW + 0.1, y + 0.1, z0 + 0.02]], [1, 0.3, 0], "#fffdf8", 540 + k, { w: 1.4 }); }
    s += boxL(K, Ls, [XW, WY0 - 0.08, z0 - 0.08], [XW + 0.1, WY0, z1 + 0.08], "#f6f4ee", 560, { w: 2 }) + boxL(K, Ls, [XW, WY1, z0 - 0.08], [XW + 0.1, WY1 + 0.08, z1 + 0.08], "#f6f4ee", 561, { w: 2 }) + boxL(K, Ls, [XW, WY0, z0 - 0.08], [XW + 0.1, WY1, z0], "#f6f4ee", 562, { w: 2 }) + boxL(K, Ls, [XW, WY0, z1], [XW + 0.1, WY1, z1 + 0.08], "#f6f4ee", 563, { w: 2 });
  }
  // the corridor door (far wall x 2.2..3.1, hinge on x 3.1): closed leaf, or open into the room with the bright opening behind
  { const DX0 = 2.2, DX1 = 3.1, ZW = 5.99, ang = dr * 1.1;
    if (dr > 0) s += faceL(K, Ls, Zq(DX0, DX1, 0, 2.4, ZW), [0, 0, -1], "#fff6dc", 570, { w: 3, flat: true });
    s += boxL(K, Ls, [DX0 - 0.08, 0, 5.94], [DX0, 2.48, 6], "#f6f4ee", 571, { w: 2.2 }) + boxL(K, Ls, [DX1, 0, 5.94], [DX1 + 0.08, 2.48, 6], "#f6f4ee", 572, { w: 2.2 }) + boxL(K, Ls, [DX0 - 0.08, 2.4, 5.94], [DX1 + 0.08, 2.48, 6], "#f6f4ee", 573, { w: 2.2 });
    const le = [DX1 - 0.9 * cos(ang), DX1 > 0 ? ZW - 0.9 * sin(ang) : 0]; const lf = [[DX1, 0, ZW], [le[0], 0, le[1]], [le[0], 2.4, le[1]], [DX1, 2.4, ZW]], nl = vnorm([sin(ang), 0, -cos(ang)]);
    B.add([(DX1 + le[0]) / 2, 1.2, (ZW + le[1]) / 2], faceL(K, Ls, lf, ang < 0.02 ? [0, 0, -1] : nl, "#c9a266", 574, { w: 3 }) + (ang < 0.02 ? ink3(K, [[DX0 + 0.12, 1.05, ZW - 0.01], [DX0 + 0.14, 1.05, ZW - 0.01]], { w: 7, col: "#d8aa4a" }) : ""));
    if (dr > 0) { const sh = [[2.2, 2.4, 5.98], [3.1, 2.4, 5.98], [1.9, 0.004, 2.4], [0.5, 0.004, 2.4]].map((p) => proj(K, p)); if (sh.every(Boolean)) B.put(Z(K, [1.8, 1.5, 4.2]) + 0.5, `<path d="${pth(hull(sh))}Z" fill="#fff6dc" opacity="${n(0.2 * ease(dr))}"/>`); } }
  // dais, judges' table (birch slats), three blue high-backed chairs
  s += boxL(K, Ls, [-3.4, 0, 5.0], [3.4, 0.2, 6.0], "#b89868", 580, { w: 2.4 });
  s += boxL(K, Ls, [-1.95, 0.2, 5.0], [1.95, 1.11, 5.5], "#e0c48c", 581, { w: 2.4 }) + boxL(K, Ls, [-2.05, 1.11, 4.95], [2.05, 1.15, 5.55], "#e0c48c", 582, { w: 2.6 });
  for (let x = -1.9; x < 1.95; x += 0.14) s += ink3(K, [[x, 0.26, 4.998], [x, 1.08, 4.998]], { w: 1.4, col: "#a88858", op: 0.75 });
  for (const x of [-1.25, 0, 1.25]) { const cz = 5.93, arch = [[x - 0.27, 0.65, cz], [x - 0.27, 1.3, cz], ...Array.from({ length: 7 }, (_, i) => { const a = PI - i / 6 * PI; return [x + 0.27 * cos(a), 1.3 + 0.27 * sin(a), cz]; }), [x + 0.27, 0.65, cz]];
    B.add([x, 0.9, 5.85], boxL(K, Ls, [x - 0.27, 0.2, 5.58], [x - 0.24, 0.62, 5.62], "#3a3a44", 590, { w: 1.6 }) + boxL(K, Ls, [x + 0.24, 0.2, 5.58], [x + 0.27, 0.62, 5.62], "#3a3a44", 591, { w: 1.6 }) + boxL(K, Ls, [x - 0.27, 0.58, 5.55], [x + 0.27, 0.65, 5.95], "#2e4a8a", 592 + Math.round(x * 4), { w: 2.4 }) + faceL(K, Ls, arch, [0, 0, -1], "#2e4a8a", 596 + Math.round(x * 4), { w: 2.6 })); }
  // table top: carafe (window reflections), glasses, wet rings, gooseneck mic, blank blue folders, the gavel block's worn ring
  const T = 1.15;
  B.add([-0.7, T + 0.1, 5.2], lathe(K, Ls, [-0.7, T, 5.2], [[0, 0.05], [0.03, 0.055], [0.12, 0.045], [0.16, 0.025], [0.24, 0.022]], "#d4ecf8", 600, { w: 2, facets: 14, hl: 0.5, cols: ["#c4e0ee", "#d4ecf8", "#d4ecf8", "#e4f4fc"] }));
  for (const [x, z] of [[-0.52, 5.28], [-0.45, 5.12]]) B.add([x, T + 0.04, z], lathe(K, Ls, [x, T, z], [[0, 0.024], [0.09, 0.03]], "#e4f2fa", 610 + Math.round(x * 20), { w: 1.8, facets: 12, hl: 0.5, open: true }));
  for (const [x, z, r] of [[-0.3, 5.3, 0.04], [0.9, 5.2, 0.032], [-0.62, 5.08, 0.03]]) s += ink3(K, ring3([x, 0, z], r, T + 0.002, 14).concat([[x + r, T + 0.002, z]]), { w: 1.6, col: "#a88858", op: 0.7 });
  s += ink3(K, ring3([0.15, 0, 5.1], 0.085, T + 0.002, 18).concat([[0.235, T + 0.002, 5.1]]), { w: 2.2, col: "#9a7a48", op: 0.8 });
  B.add([0.6, T + 0.1, 5.2], lathe(K, Ls, [0.6, T, 5.2], [[0, 0.06], [0.014, 0.06], [0.014, 0.015], [0.03, 0.012]], "#2a2a30", 620, { w: 1.8, facets: 14 }) + rod(K, [[0.6, T + 0.03, 5.2], [0.6, T + 0.22, 5.2], [0.57, T + 0.33, 5.17], [0.5, T + 0.34, 5.13]], 0.009, "#8a929e", { hl: "#e8ecf2" }) + lathe(K, Ls, [0.5, T + 0.30, 5.13], [[0, 0.012], [0.045, 0.014]], "#2a2a30", 621, { w: 1.4, facets: 8 }));
  s += boxL(K, Ls, [-1.6, T, 5.05], [-1.15, T + 0.018, 5.4], "#3a5a9a", 630, { w: 2 }) + boxL(K, Ls, [-1.57, T + 0.018, 5.08], [-1.12, T + 0.034, 5.43], "#4a6ab0", 631, { w: 2 }) + boxL(K, Ls, [1.15, T, 5.1], [1.6, T + 0.02, 5.45], "#3a5a9a", 632, { w: 2 });
  { const g = PR.gavel ? PR.gavel(K, Nm, [0.15, T, 5.1], { yaw: 0.1, lift: o.gavel ?? 0 }) : null;
    if (g) { s += g.shadow || ""; B.put(g.z ?? Z(K, [0.15, T + 0.05, 5.1]), g.svg); } else { const lf = (o.gavel ?? 0) * PI / 180; B.add([0.15, T + 0.05, 5.1], lathe(K, Ls, [0.15, T, 5.1], [[0, 0.062], [0.04, 0.062]], "#9a6a3a", 640, { w: 2, facets: 14 }) + boxL(K, Ls, [0.1, T + 0.04 + 0.04 * sin(lf), 5.07], [0.2, T + 0.09 + 0.04 * sin(lf), 5.13], "#d8a868", 641, { w: 2 })); } }
  // Nils's chair (-1.3, 0, 0.6) facing +z: four turned legs, seat, a back at the -z side; hard shadows from the window light
  { const cx = -1.3, cz = 0.6, wood = "#c8a468", legs = [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]];
    const Dn = vnorm([0.8, -0.5, 0.18]);                                                                          // the light the blinds let in (same direction as the floor stripes)
    s += castHull(K, Nm, boxPts([cx - 0.23, 0.43, cz - 0.23], [cx + 0.23, 0.47, cz + 0.23]), { dir: Dn, y: 0, ground: "#d8b888", op: 0.5 }) + castHull(K, Nm, boxPts([cx - 0.23, 0.47, cz - 0.23], [cx + 0.23, 0.95, cz - 0.19]), { dir: Dn, y: 0, ground: "#d8b888", op: 0.5 });
    for (const [dx, dz] of legs) s += castHull(K, Nm, boxPts([cx + dx - 0.02, 0, cz + dz - 0.02], [cx + dx + 0.02, 0.43, cz + dz + 0.02]), { dir: Dn, y: 0, ground: "#d8b888", op: 0.5 });
    for (const [dx, dz] of legs) B.add([cx + dx, 0.2, cz + dz], lathe(K, Ls, [cx + dx, 0, cz + dz], [[0, 0.016], [0.1, 0.024], [0.18, 0.016], [0.28, 0.022], [0.43, 0.017]], wood, 650 + Math.round(dx * 10 + dz * 5), { w: 1.8, facets: 10 }));
    B.add([cx, 0.45, cz], boxL(K, Ls, [cx - 0.23, 0.43, cz - 0.23], [cx + 0.23, 0.47, cz + 0.23], wood, 660, { w: 2.4 }) + boxL(K, Ls, [cx - 0.22, 0.47, cz - 0.23], [cx - 0.19, 0.95, cz - 0.2], wood, 661, { w: 2 }) + boxL(K, Ls, [cx + 0.19, 0.47, cz - 0.23], [cx + 0.22, 0.95, cz - 0.2], wood, 662, { w: 2 }) + boxL(K, Ls, [cx - 0.22, 0.62, cz - 0.23], [cx + 0.22, 0.92, cz - 0.21], "#b89258", 663, { w: 2 }));
    s += castHull(K, Nm, boxPts([-2.05, 0.2, 5.0], [2.05, 1.15, 5.55]), { dir: vnorm([0.8, -0.5, 0.18]), y: 0.2, ground: "#b89868", op: 0.5 }); }
  // the people (HK cast): Nils 62 seated from behind + his ankles, three judges. Shot 6: judges seated; shot 31: ALREADY STANDING (D6), Nils's head bows on "free", lifts to the door light later.
  if (o.cards !== false) {
    const sh = o.shot ?? 6, ss = o.s ?? 1, bow = sh === 31 ? sstp(1.0, 1.8, t) * (1 - 0.5 * sstp(4.3, 5.1, t)) : 0;
    const ny = sh === 31 ? -150 : 180;                                                                                // yaw: back to the lens (31: seen over his left shoulder, he faces the bench)
    const nils = person(K, Ls, "nils62", [-1.3, 0.49, 0.58], { H: 1.7, t, seat: true, backHead: { bow }, yaw: ny, outfit: "suit", light: "morning", contra: -1, blinks: [],
      head: { yaw: 2.5 * sin(t * 0.6), nod: 3 * sin(t * 0.45 + 1) + 30 * bow, tilt: 1.2 * sin(t * 0.37) },
      pose: () => { const p = stand(t, { contra: -1, blinks: [] }, "hkElder"); p.pitch = (p.pitch ?? 0) + 10 * bow; return p; } });
    if (nils) { B.put(nils.z, nils.svg); }
    // ankles + shoes, seen from behind (spec 6: right heel lifts a little 0.4-0.9, the left foot turns in 1.3-1.6; the heel flinches again on the gavel, out of frame)
    for (const [x, right] of [[-1.42, 0], [-1.18, 1]]) {
      const fp = [x, 0, 0.98], d = Z(K, fp), lift = right ? Math.sin(PI * clamp((t - 0.4) / 0.5)) * 0.9 : 0, turn = right ? 0 : sstp(1.3, 1.6, t);
      const c = d > 0.45 ? card1(K, fp, () => backShoe(K.f3 / d, { lift, turn, seed: 6100 + right * 10 })) : null;
      if (c) { s += floorShadow(K, fp, 0.1, 0.07, 0, 0.4); B.put(c.z, softLit(c.svg, Ls, [x, 0.3, 0.98])); }
    }
    const judges = [["judgeM60", -1.25], ["judgeW", 0], ["judgeM40", 1.25]];
    judges.forEach(([id, x], i) => {
      const standing = sh === 31, pos = standing ? [x, 0.2, 5.8] : [x, 0.69, 5.8];
      const j = person(K, Ls, id, pos, { H: standing ? 1.86 - 0.04 * (i % 2) : 1.74 - 0.03 * (i % 2), t: t + i * 0.9, seat: !standing, yaw: (i - 1) * -6, light: "morning", contra: i % 2 ? 1 : -1, blinks: [1.1 + i * 0.7, 3.4 + i * 0.5],
        head: { yaw: (i - 1) * 8 * -1 + 2 * sin(t * 0.5 + i * 2), nod: 2 + 2 * sin(t * 0.4 + i) } });
      if (j) { if (standing) s += floorShadow(K, [x, 0.2, 5.8], 0.2, 0.12, 0.2, 0.4); B.put(j.z, j.svg); }
    });
  }
  s += B.out();
  s += motes(t, 31, 22, { x0: 100, y0: 300, w: 900, h: 1300, col: "#fffaf0" });
  return s + grade(K, Nm, { Ls });
}

// ================================================================ the four shots as the sheet scene draws them
export function shotFrame(shot, t, o = {}) {
  const s = o.s ?? 1, K = camera(shot, s, t, { sway: o.sway ?? 1 });
  if (shot === 29) return { K, svg: lab(K, t, { swab: swabAt(t, s), ...o }) };
  if (shot === 30) { const c = cuffAt(t, s); return { K, svg: doorway(K, t, { cuff: c.k, cuffSince: c.since, ...o }) }; }
  if (shot === 6) return { K, svg: court(K, t, { gavel: gavelLift(t, s), shot: 6, ...o }) };
  return { K, svg: court(K, t, { door: doorAt(t, s), gavel: 0, shot: 31, ...o }) };
}

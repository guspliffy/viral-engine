// Folklore stock: identity LAYERS drawn over a stock person (from Rawhead and Bloody Bones, 10 Dec 2026; Fable DESIGN + FABLE-CHECK 10 / 13 there).
// The stock body files stay untouched: a layer re-runs the figure's solve for geometry (its log entries are cut off again) and draws on top.
//   import { drawLayered, headInBed, LAYERS } from "./folklore/stock/layers.mjs";
//   const p = preset("boy-nightshirt");               // presets.mjs sets p.layers; or by hand: p.layers = ["toes", "freckles6"]
//   resetIds();                                       // once per frame
//   svg += drawLayered(p, pose, { x, y, k, yaw, on: "floor" });   // = drawStock + the layers (same signature, same logs); no layers = drawStock
//   svg += headInBed(t, { person: p, x, y, k, dir, door }); // a head on the pillow under a quilt (no body, no arms)
// Layers (all need k >= 70 unless named; schoolHat + randoseru draw from k 12, sailorCollar from k 25, candyCheek k >= 120; o.cheek is the girl's OWN side):
//   freckles6         child/any: 6 freckles per cheek over the blush (4 px at k 150), k >= 100, front + 3/4 only.
//   spikes            any (made for child hair "spiky"): 5 hair spikes breaking the crown by 0.085 hh, seeded lean.
//   nightshirtClosed  child garment nightshirt: the skirt repainted closed (no flap lines), 3 fold lines in topS, trim in c.accent (6 px) at neck,
//                     cuffs and hem, a 0.33 hh neck slit (front views); arms masked so nothing crosses a sleeve.
//   toes              any bare-footed person (shoe = skin): 4 toe ticks 0.05 hh + a heel curve in skinS, only at k >= 150.
//   strawHat          any (El Silbon girl, 11 Dec): wide straw hat; pose.hat / person.hat "on" (brim 0.10 above the brows) | "back" (disc on her back, crown out,
//                     string a V on the chest; behind the body in front / 3/4) | "off"; keys straw, strawS, string; draws from k 12.
//   plaitFront        child hair plait (girl-llano): the plait over the NEAR shoulder in front + 3/4 views (head |yaw| <= 70), 1.0 hh, gold bow 0.12 (key tie); the stock
//                     behind-the-torso plait is dropped in those views; profile / back unchanged. pose.plait (deg) swings it. Draws from k 25.  (FABLE-CHECK 12, 11 Dec)
//   shawlCross        woman (Mother Leeds, Jersey Devil K2): triangular shawl worn crossed over the chest (cape + two panels crossing 0.6 hh under the neck, pointed ends at the hips, 4 fringe
//                     strokes each); from behind one drape with a knot at the waist. Keys shawl / shawlS. From k 70. Arms and head masked.
//   wool              elder garment robe: the shawl knitted (5 rows of leaf-V stitches 0.10 hh, a lit and a shade patch, fringe of 14 strokes).
//   Painted Skin (K2, 11 Dec 2026; k gates are inside each layer): crossCollar, hairPin, beltGourd, backSword, rags, splitCorner (pose.split), greenWrist (pose.sleeveBack, pose.sleeveArm): see the block
//                     "Painted Skin look" below and the README section (X2: hairPin on hair loops = horizontal through both loop bases; splitCorner = a wedge with 3 teeth,
//                     greenWrist rim 0.04 with 3 waves + a curled flap + 2 nail-tips 0.10); colour keys collar, pin, gourd, cord, sheath, hilt, rope, patch, smudge, green, cream, nail.
// headInBed(t, st): the person's head rolled 75 deg on a pillow, the quilt collar rising from the chin to the nose line in fear.
//   st: person (required), x, y = head centre px, k (150), dir +1 | -1 (chin to screen left / right), door +1 | -1 (turns toward screen down / up),
//   turn (deg <= 25), turnAt (0.3 s), turnDur (0.6), rise (1.6 s), riseDur (0.5), look, quilt { a, b, c, shade, ink }, cover (false = edge +
//   knuckles only), expr, breath (0.006 hh). The person's freckles6 / spikes layers are drawn on the head too.
//   L1 (11 Dec 2026, Painted Skin): the face ctx carries sp (= def.faceSpec(id)), so man head `scholar` (Wang) needs no local wrapper.
//   st.eyes "open" | "closed" (sets expr.blink 0 | 1), st.quiltUp 0..1 (a fixed quilt edge: 0 = under the chin, 1 = the nose line; replaces the rise).
//   st.body = true | { to: [x, y] (screen point of the feet end on the quilt top), kTo (px per hh there, perspective; default k), len (5.4 hh when no `to`) }:
//     the SLEEPER: a body-length quilt lump (shoulders 0.84, hips 0.66, knees 0.46, rounded feet end) in the quilt's own colours (quilt.a body,
//     shade folds, cream turn-down 0.2 at the chin, 3 gold scrolls), no patchwork collar, no knuckles. With `to` the head's roll follows the body
//     (neck axis toward the feet: computed, `dir` is not used); wide = [ridge, mattress side] half-width factors (default [1, 0.5]); quilt.a alone derives the shade.
//     Default colours = the Painted Skin bedroom quilt (#6a4a7a, cream #f4ead8, gold #c9a24a).
// Deterministic: seeded, no Math.random, no wall clock.
import { drawStock, headScaled, _internal as stockInternal } from "./stock.mjs";
import { FINE, seatOf } from "./draw.mjs";
import { fineOf } from "./fine.mjs";
import { project as kitProject } from "../../kit/skeleton.mjs";
import { INK, n, D2R, clamp, lerp, sgn, mix, shadeOf, uid, smoothD, pathD, shape, line, ellipse, lineW, inkW, hull, P2, headFrame, headLocal, toScreen,
  faceSvg, earSvg, exprOf, bodyFrame, skirtPts, poly, tube, mitten, drawMitten } from "./draw.mjs";
import { logHead, logArm, logHand } from "../../limbs.mjs";
import { braidTube, braidSwing } from "./child.mjs";
import { tubeOutline } from "../../folklimbs.mjs";

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, d) => ease((t - a) / d);
const hash = (i, s = 0) => { const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

const SHAWL = { W: 0.74, D: 0.44, W2: 0.8, D2: 0.5, bot: 0.59, front: 0.8, back: 0.64, capLen: 0.62 };   // = elder.mjs SHAWL
const inPoly = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
const lowEdge = (q, x) => { let y = null; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const yy = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); if (y == null || yy > y) y = yy; } } return y; };

// run the figure's solve again for geometry only; its log entries are cut off

// ------------------------------------------------------------------------------------------------ Black-Eyed children (K1, 21 Dec 2026): June's braid, Sam's tail
// braidFront: child hair "sideBraid" (preset girl-june). In front / 3/4 / profile views (head |yaw| <= 100, not the back) ONE thick braid (5 lobes, V strands, a coral tie, key tie) hangs
// over the NEAR shoulder onto the chest, to 1.0 hh below the neck, 0.21 -> 0.13 wide; the hair slot's behind-the-torso braid is dropped in those views (drawLayered hands the figure a
// person whose def.hair drops hair.back); from behind it hangs down the back from the nape (hair slot). Near shoulder = screen LEFT in front and for yaw > 0, screen right for yaw < -4.
// pose.plait (deg) swings it. Arms and head mask it. Draws from k 25.
const braidShown = (F) => !F.back && Math.abs(F.yaw) <= 100;
const BRAID_ROWS = [[-0.12, 0.2, 0.05], [0.05, 0.28, 0.1], [0.3, 0.32, 0.14], [0.6, 0.33, 0.17], [0.82, 0.32, 0.17], [1.0, 0.3, 0.15]];   // [depth below the neck, lateral hh, forward hh]
function braidFront(person, G, c) {
  const { R, k, pose } = G; if (k < 25) return "";
  const F = headOf(person, G); if (!braidShown(F)) return "";
  const P = person.fig.P, B = bodyFrame(R, k, P), sd = F.yaw < -4 ? 1 : -1, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), sw = braidSwing({ R, pose }, k), N = 10, ctr = [];
  let along = 0, prev = null;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * (BRAID_ROWS.length - 1), j = Math.min(BRAID_ROWS.length - 2, Math.floor(t)), u = t - j, a = BRAID_ROWS[j], b = BRAID_ROWS[j + 1];
    const q = B.at(lerp(a[0], b[0], u), sd * lerp(a[1], b[1], u) * cY + lerp(a[2], b[2], u) * sY);
    if (prev) along += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q;
    ctr.push([q[0] + Math.sin(sw * Math.pow(i / N, 1.3)) * along, q[1]]);
  }
  const g = braidTube(ctr, c, k).s, [mk, mid] = maskOf(armHoles(R, k, P, Math.abs(sY) < 0.3, 0.12) + headHole(person, G, c));
  return mk + `<g mask="url(#${mid})">${g}</g>`;
}
const withoutBackBraid = (person) => ({ ...person, def: { ...person.def, hair: (F, c, ctx) => { const h = person.def.hair(F, c, ctx); return braidShown(F) ? { ...h, back: "" } : h; } } });
// dinoTail: Sam's stuffed tail (person boy-sam): 0.55 hh long, green (key top) with a shade side, 3 orange spikes (key dino) on the top edge, 2 seams, a curl up at the tip. It is sewn to the
// suit's lower back (torso frame: moves with trunk, kneel, sit), points back, sags a little and curls up; from behind it is end-on (a green blob over the seat with 3 orange spikes above it
// and the tip curling to one side). It sways: pose.lag (hh, sideways at the tip), else 0.16 x run x stride. BEHIND the body in front / 3/4 / profile views (BACK_LAYERS), over it from behind.
// Draws from k 25 (shapes only below k 60).
const TAIL = { d: 1.45, z: -0.3, off: [[0, 0], [0.15, 0.06], [0.3, 0.12], [0.42, 0.14], [0.47, 0.1]], w: [0.27, 0.25, 0.21, 0.17, 0.12], curl: 0.26 };   // [back hh, down hh]
function tailGeo(person, G) {
  const b = bodyBits(person, G), { B, cY, sY, R, k } = b, pose = G.pose, Pp = R.P ?? {}, run = pose.cloth?.run ?? 0, stride = Pp.ankleL && Pp.ankleR ? clamp((Pp.ankleL[0] - Pp.ankleR[0]) / (0.5 * k), -1, 1) : 0;
  const lag = pose.lag ?? 0.16 * run * stride, pts = TAIL.off.map(([bk, dn], i) => { const t = i / 4, X = TAIL.curl * Math.pow(t, 1.5) + lag * Math.pow(t, 1.5), Z = TAIL.z - bk, d = TAIL.d + dn - (run > 0 ? 0.05 * run * t : 0); return { d, X, Z, p: B.at(d, X * cY + Z * sY) }; });
  return { b, pts, at3: (d, X, Z) => B.at(d, X * cY + Z * sY) };
}
function tailSvg(person, G, c) {
  const { b, pts, at3 } = tailGeo(person, G), k = b.k; if (k < 25) return "";
  const ctr = pts.map((q) => q.p), W = TAIL.w.map((w) => w * k);
  let s = tube(ctr, W, c.top, c.topS, k);
  if (k >= 60) for (const i of [1.5, 2.5]) {   // seams across the tail
    const t = Math.floor(i), u = i - t, a = pts[t].p, e = pts[t + 1].p, m = [lerp(a[0], e[0], u), lerp(a[1], e[1], u)], dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(W[t], W[t + 1], u) * 0.42;
    s += line([[m[0] - dy / l * w, m[1] + dx / l * w], [m[0] + dy / l * w, m[1] - dx / l * w]], c.topS, lineW(k) * 1.1);
  }
  for (const i of [1, 2, 3]) {   // three orange spikes on the top edge (toward the head along the torso axis), points in 3D so they turn with the tail
    const q = pts[i], top = at3(q.d - TAIL.w[i] * 0.42, q.X, q.Z), tip = at3(q.d - TAIL.w[i] * 0.42 - 0.18, q.X, q.Z), dx = tip[0] - top[0], dy = tip[1] - top[1], l = Math.hypot(dx, dy) || 1, bw = 0.06 * k;
    const sp = [[top[0] - dy / l * bw, top[1] + dx / l * bw], tip, [top[0] + dy / l * bw, top[1] - dx / l * bw]];
    s += `<path d="M${n(sp[0][0])},${n(sp[0][1])} L${n(sp[1][0])},${n(sp[1][1])} L${n(sp[2][0])},${n(sp[2][1])} Z" fill="${c.dino}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.022 * k))}" stroke-linejoin="round"/>`;
  }
  return s;
}
function dinoTailOver(person, G, c) { const { R } = G; return Math.cos((R.Y ?? 0) * D2R) < -0.1 ? tailSvg(person, G, c) : ""; }
function dinoTailUnder(person, G, c) { const { R } = G; return Math.cos((R.Y ?? 0) * D2R) < -0.1 ? "" : tailSvg(person, G, c); }
function geometry(person, pose0, at) {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((a) => (Array.isArray(globalThis[a]) ? globalThis[a].length : -1));
  const def = person.def, at2 = { ...at, k: at.k ?? 100, on: undefined, ...(FINE.on ? { soft: true } : {}) }, pose = def.pose ? def.pose(pose0, at2) : pose0;
  const R = seatOf(person.fig.solve(pose, at2), pose, at2);
  names.forEach((a, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[a])) globalThis[a].length = keep[i]; });
  return { R, k: at2.k, pose, hipRest: (at2.y ?? 0) - (person.fig.P.hip - person.fig.P.ankle) * at2.k };
}
function toeTicks(person, G, c) {
  const { R, k } = G; let s = "";
  if (k < 150) return s;
  for (const S of ["L", "R"]) {
    const foot = R.parts.find((p) => p.name === "foot" + S), to = R.P["toe" + S], ba = R.P["ball" + S], he = R.P["heel" + S];
    if (!foot || !to || !ba || !he) continue;
    let fx = to[0] - ba[0], fy = to[1] - ba[1]; const fl = Math.hypot(fx, fy);
    if (fl < 0.05 * k) { fx = Math.cos(((R.Y ?? 0) - 90) * D2R) * 0 + 1; fy = 0; } else { fx /= fl; fy /= fl; }
    const nx = -fy, ny = fx, near = foot.outline.filter((q) => Math.hypot(q[0] - to[0], q[1] - to[1]) < 0.2 * k);
    let lo = -0.04 * k, hi = 0.04 * k;
    if (near.length > 2) { const pr = near.map((q) => (q[0] - to[0]) * nx + (q[1] - to[1]) * ny); lo = Math.min(...pr); hi = Math.max(...pr); }
    const w = hi - lo, L = 0.05 * k;
    for (let i = 0; i < 4; i++) {
      const u = lo + w * (0.14 + 0.24 * i), bx = to[0] + nx * u - fx * 0.012 * k, by = to[1] + ny * u - fy * 0.012 * k;
      s += line([[bx, by], [bx - fx * L, by - fy * L]], c.skinS, lineW(k) * 1.1);
    }
    const hb = [he[0] + fx * 0.03 * k, he[1] - 0.05 * k];
    s += line([[hb[0] + fx * 0.02 * k, hb[1] - 0.09 * k], [hb[0] - fx * 0.05 * k, hb[1]], [hb[0] - fx * 0.03 * k, hb[1] + 0.07 * k]], c.skinS, lineW(k) * 1.2, { smooth: true });
  }
  return s;
}
function wool(person, G, c) {
  const { R, k, pose } = G, P = person.fig.P;
  if (k < 70 || person.kind !== "elder" || person.id.garment !== "robe") return "";
  const B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), g = SHAWL;
  const X = (W, D, th) => W * Math.sin(th) * cY + D * Math.cos(th) * sY;
  const dF = g.bot + (g.front - g.bot) * clamp((cY + 0.5) / 0.5), dB = g.bot + (g.back - g.bot) * clamp((0.5 - cY) / 0.5), pts = [];
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * 2 * Math.PI, cc = Math.cos(th), dd = g.bot + (cc > 0 ? dF - g.bot : dB - g.bot) * cc * cc;
    pts.push(B.at(-0.05, X(0.19, 0.17, th)), B.at(0.13, X(g.W, g.D, th)), B.at(dd, X(g.W2, g.D2, th)));
  }
  const hl = hull(pts), cid = uid("wl"), mid = uid("wm"), front = Math.abs(sY) < 0.3, aw = P.armW * k;
  // mask: the near arms below the cape's own cap (stock draws the cape over the arm root, capLen) so stitches never cross a sleeve
  let hole = "";
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((p) => p.name === "arm" + S);
    if (!arm || (!front && R.far(arm))) continue;
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), m = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / m, (el[1] - sh[1]) / m];
    const a = [sh[0] + u[0] * g.capLen * k, sh[1] + u[1] * g.capLen * k];
    hole += `<path d="${smoothD(tubeOutline([a, el, wr], [aw * 1.4, aw * 1.3, aw * 1.1]), true, 0.2)}" fill="#000"/>`;
  }
  const mask = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="20000" height="20000"><rect x="-5000" y="-5000" width="20000" height="20000" fill="#fff"/>${hole}</mask>`;
  // soft knitted wool (FABLE-CHECK 10): 5 rows of V / leaf stitches 0.10 hh, one light patch on the lit shoulder, one shade patch, a fringe of 14 strokes
  const col = c.shawlS ?? shadeOf(c.shawl), lw = Math.max(1.4, 0.03 * k), v = 0.10 * k;
  const dMax = dF - 0.06, d0 = 0.22, dRow = (dMax - d0) / 4, sx = 0.17;
  const blob = (d, o, rx, ry, rot, fill, op) => { const q = B.at(d, o); return `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(rx * k)}" ry="${n(ry * k)}" transform="rotate(${rot} ${n(q[0])} ${n(q[1])})" fill="${fill}" opacity="${op}"/>`; };
  let st = "";
  for (let r = 0; r < 5; r++) {
    const d = d0 + r * dRow;
    for (let o = -1.0 + (r % 2) * sx / 2; o <= 1.0; o += sx) {
      const p = B.at(d, o);
      if (!inPoly([p[0], p[1]], hl) || !inPoly([p[0] - v * 0.6, p[1] - v * 0.5], hl) || !inPoly([p[0] + v * 0.6, p[1] + v * 0.5], hl)) continue;
      // a leaf-V: two curved strokes meeting at the bottom point, 0.10 hh wide and tall
      st += `M${n(p[0] - v * 0.42)},${n(p[1] - v * 0.5)} Q${n(p[0] - v * 0.3)},${n(p[1] + v * 0.1)} ${n(p[0])},${n(p[1] + v * 0.5)} Q${n(p[0] + v * 0.3)},${n(p[1] + v * 0.1)} ${n(p[0] + v * 0.42)},${n(p[1] - v * 0.5)} `;
    }
  }
  const lit = blob(0.3, -0.5, 0.3, 0.13, -12, "#b4b0a8", 0.9), shade = blob(0.52, 0.5, 0.34, 0.14, 10, col, 0.5);
  let out = `${mask}<clipPath id="${cid}"><path d="${pathD(hl)}"/></clipPath><g mask="url(#${mid})"><g clip-path="url(#${cid})">${lit}${shade}<path d="${st}" fill="none" stroke="${col}" stroke-width="${n(lw)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  // fringe: 14 strokes 0.12 hh long, 6 px wide (thinner at small k), on the lower edge of the hull
  const xs = hl.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), fw = clamp(0.04 * k, 2.5, 6);
  let fr = "";
  for (let i = 0; i < 14; i++) {
    const x = lerp(x0 + 0.04 * (x1 - x0), x1 - 0.04 * (x1 - x0), i / 13), y = lowEdge(hl, x);
    if (y == null) continue;
    const L = 0.12 * k * (0.9 + 0.2 * hash(i, 3)), lean = (hash(i, 7) - 0.5) * 0.03 * k;
    fr += `M${n(x)},${n(y - 0.02 * k)} Q${n(x + lean * 0.5)},${n(y + L * 0.5)} ${n(x + lean)},${n(y + L)} `;
  }
  out += `<path d="${fr}" fill="none" stroke="${INK}" stroke-width="${n(fw + 2.2)}" stroke-linecap="round"/><path d="${fr}" fill="none" stroke="${c.shawl}" stroke-width="${n(fw)}" stroke-linecap="round"/><path d="${fr}" fill="none" stroke="${col}" stroke-width="${n(Math.max(0.8, fw * 0.18))}" stroke-linecap="round" opacity="0.7"/></g>`;
  return out;
}
// Tom's identity layer (FABLE-CHECK 13): freckles over the blush (6 per cheek, 4 px at k 150), 5 hair spikes breaking the crown by 0.08 hh,
// and the CLOSED nightshirt: the stock skirt polygon is repainted (hides the two flap lines), arms masked out, then 3 fold lines #cfc3a8,
// one 0.33 hh neck slit (6 cm of a 18 cm head), trim #6f8fb0 6 px at neck, cuffs and hem.
const FRECK = [[0.17, 0.06], [0.24, 0.05], [0.30, 0.08], [0.20, 0.11], [0.27, 0.13], [0.33, 0.12]];
function freckles(F, k, nodY = 0) {
  let s = "";
  const fx = (x) => F.fcx + x * F.cf;
  for (const side of [-1, 1]) {
    if (side !== F.f && F.as > 0.6) continue;
    for (const [dx, dy] of FRECK) s += ellipse(F.p(fx(side * dx), dy + nodY), Math.max(1.2, 4 / 2 * k / 150), Math.max(1.2, 4 / 2 * k / 150), "#c98a6a");
  }
  return s;
}
function spikes(F, c, k) {
  const vol = 1.1, rx = F.rx * vol, ry = 1.05 * F.ry * vol, H = 0.085, hw = 0.06;
  let s = "";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.4, cx = Math.cos(a), sn = Math.sin(a), base = [rx * cx, ry * sn], nrm = [cx / rx, sn / ry], nl = Math.hypot(...nrm), u = [nrm[0] / nl, nrm[1] / nl], t = [-u[1], u[0]];
    const lean = (i - 2) * 0.03 + (hash(i, 5) - 0.5) * 0.04, tip = [base[0] + u[0] * H + t[0] * lean, base[1] + u[1] * H + t[1] * lean];
    const b0 = [base[0] - t[0] * hw - u[0] * 0.035, base[1] - t[1] * hw - u[1] * 0.035], b1 = [base[0] + t[0] * hw - u[0] * 0.035, base[1] + t[1] * hw - u[1] * 0.035];
    const tri = toScreen(F, [b0, tip, b1]);
    s += `<path d="${pathD(tri)}" fill="${c.hair}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.026 * k))}" stroke-linejoin="round"/>`;
  }
  // cover the cap outline between the spike bases with the hair colour, so each spike grows out of the hair
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.4, base = [rx * Math.cos(a), ry * Math.sin(a)];
    s += ellipse(F.p(base[0], base[1] + 0.02), Math.max(1.5, 0.045 * k), Math.max(1.5, 0.03 * k), c.hair);
  }
  return s;
}
const headOf = (person, G) => headFrame(...headScaled(person, G.R, G.k), person.def.heads[person.id.head]);   // headScale: Black-Eyed K1, opt-in (stock.mjs)
function frecklesLayer(person, G) {
  const { k, pose } = G; if (k < 100) return "";
  const F = headOf(person, G), ex = exprOf(pose);
  return F.back ? "" : freckles(F, k, clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ex.up ?? 0) * 0.06);
}
function spikesLayer(person, G, c) { return G.k < 70 ? "" : spikes(headOf(person, G), c, G.k); }
function nightshirtClosed(person, G, c) {
  const { R, k, pose } = G, P = person.fig.P, id = person.id;
  if (k < 70 || person.kind !== "child" || id.garment !== "nightshirt") return "";
  let out = "";
  const B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), front = Math.abs(sY) < 0.3, aw = P.armW * k, tw = clamp(0.05 * k, 3, 6);
  const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, cloth: pose.cloth, ...(c.hemLong ? { floor: Number(c.hemLong) } : {}) });   // hemLong: child.mjs
  let hole = "", cuffs = "";
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((q) => q.name === "arm" + S);
    if (!arm || (!front && R.far(arm))) continue;
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), m = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / m, (wr[1] - el[1]) / m];
    hole += `<path d="${smoothD(tubeOutline([sh, el, wr, [wr[0] + u[0] * 0.2 * k, wr[1] + u[1] * 0.2 * k]], [aw * 1.5, aw * 1.3, aw * 1.15, aw * 1.5]), true, 0.2)}" fill="#000"/>`;
    // cuff: a band across the forearm just before the hand
    const cp = [wr[0] - u[0] * 0.04 * k, wr[1] - u[1] * 0.04 * k], nx = [-u[1], u[0]], hw = aw * 0.62;
    cuffs += line([[cp[0] - nx[0] * hw, cp[1] - nx[1] * hw], [cp[0] + nx[0] * hw, cp[1] + nx[1] * hw]], INK, tw + 2.2) + line([[cp[0] - nx[0] * hw, cp[1] - nx[1] * hw], [cp[0] + nx[0] * hw, cp[1] + nx[1] * hw]], c.accent, tw);
  }
  const mid = uid("nm");
  out += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="20000" height="20000"><rect x="-5000" y="-5000" width="20000" height="20000" fill="#fff"/>${hole}</mask><g mask="url(#${mid})">`;
  out += poly(pts, c.top, c.topS, k, { tension: 0.25, band: 0.3 });
  // 3 fold lines from the chest to just above the hem (the stock lines 0.35 / 0.65 are painted over)
  const lo = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  for (const [u, sw] of [[0.22, -0.012], [0.5, 0.01], [0.78, -0.008]]) {
    const a = lo(pts[1], pts[9], u), b = lo(pts[4], pts[6], u < 0.5 ? 0.12 : u > 0.6 ? 0.88 : 0.5), a2 = lo(a, b, 0.1), b2 = lo(a, b, 0.86), m2 = lo(a, b, 0.5);
    out += line([a2, [m2[0] + sw * k, m2[1]], b2], c.topS, Math.max(1.3, 0.022 * k), { smooth: true });
  }
  // hem trim, a little above the hem edge
  const hem = [pts[3], pts[4], pts[5], pts[6], pts[7]].map((q) => [q[0], q[1] - tw * 0.8]);
  out += line(hem, c.accent, tw, { smooth: true });
  out += `</g>` + cuffs;
  // neck: the round trim at 6 px and the short slit (front views)
  const nk = [B.at(-0.02, -B.wid(0.19, 0.16)), B.at(0.07, 0), B.at(-0.02, B.wid(0.19, 0.16))];
  out += line(nk, INK, tw + 2.2, { smooth: true }) + line(nk, c.accent, tw, { smooth: true });
  if (cY > 0.25) {
    const f0 = B.at(0.07, sY * 0.12), f1 = B.at(0.07 + 0.33, sY * 0.12);
    out += line([f0, f1], INK, Math.max(2, 0.03 * k)) + line([f0, f1], c.topS, Math.max(1, 0.012 * k));
  }
  return out;
}
// ------------------------------------------------------------------------------------------------ school look (Kuchisake, 10 Dec 2026)
// schoolHat, randoseru, sailorCollar, candyCheek: made for preset "girl-school" (child), work on any child / elder body. Colour keys (all optional):
// hat #f2c21f hatS #c9971a | pack #d2243c packS #a01829 brass #d9a441 | collar #f4f2ec collarS #d6d0c4 (+ stripe = c.top, else navy) | cheekBlush.
const SCHOOL = { hat: "#f2c21f", hatS: "#c9971a", pack: "#d2243c", packS: "#a01829", brass: "#d9a441", collar: "#f4f2ec", collarS: "#d6d0c4", stripe: "#27306b" };
const sc = (c, key) => c[key] ?? SCHOOL[key];
const maskOf = (hole) => { const id = uid("sm"); return [`<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="20000" height="20000"><rect x="-5000" y="-5000" width="20000" height="20000" fill="#fff"/>${hole}</mask>`, id]; };
// the near arms (from 0.18 hh below the shoulder) and optionally the head + hair as mask holes, so a flat layer never crosses a sleeve, hand or face
function armHoles(R, k, P, front, from = 0.18) {
  let hole = ""; const aw = P.armW * k;
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((q) => q.name === "arm" + S);
    if (!arm || (!front && R.far(arm))) continue;
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), m = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / m, (el[1] - sh[1]) / m];
    const a = [sh[0] + u[0] * from * k, sh[1] + u[1] * from * k];
    hole += `<path d="${smoothD(tubeOutline([a, el, wr, [wr[0] + (wr[0] - el[0]) * 0.25, wr[1] + (wr[1] - el[1]) * 0.25]], [aw * 1.4, aw * 1.3, aw * 1.15, aw * 1.4]), true, 0.2)}" fill="#000"/>`;
  }
  return hole;
}
function headHole(person, G, c) {
  const { R, k, pose } = G, def = person.def, id = person.id, F = headOf(person, G), ex = exprOf(pose);
  const hs = toScreen(F, headLocal(F, { grow: 1.02 })); let h = `<path d="${smoothD(hs, true, 0.35)}" fill="#000"/>`;
  const hair = def.hair(F, c, { k, id, pose, e: ex, owner: person.owner, c, R });
  if (hair.cap) h += `<path d="${smoothD(toScreen(F, hair.cap), true, 0.3)}" fill="#000"/>`;
  return h;
}
const BOB = 0.04;   // randoseru bob in a run, hh (DESIGN 2)
// the pack's vertical bob: the pack lags the trunk by about a frame, so in a run it rides against the trunk's bounce, +-0.04 hh (pose has no clock:
// the trunk bounce = the pelvis height against its standing height, +-0.15 hh in the stock run; weight = pose.cloth.run; pose.packBob (hh) overrides)
function packBob(G) {
  const { R, k, pose } = G, P = R.P && R.torso ? R : null; if (pose.packBob != null) return pose.packBob * k;
  const run = clamp(pose.cloth?.run ?? 0); if (!run || !P || G.hipRest == null) return 0;
  const b = (R.torso.pelvis[1] - G.hipRest) / k;
  return -BOB * k * run * clamp(b / 0.15, -1, 1);
}
function schoolHat(person, G, c) {
  const { k } = G; if (k < 12 || person.kind !== "child") return "";
  const F = headOf(person, G), hw = person.def.heads[person.id.head].w / 0.88, R = 0.594 * hw, dw = R - 0.16, H = 0.34, ryb = 0.04, ryo = 0.05;   // 1.35 x head wide, brim 0.16 deep, dome 0.34 high
  const sag = 0.16 * Math.tan(25 * D2R), c0 = -0.54, g = (x) => Math.exp(-((x / 0.28) ** 2));   // brim slopes down 25 deg; front edge (with the dips) lands at -0.40 = 0.10 above the brows (-0.29... -0.30)
  const edge = [], dome = [], cres = [];
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 2 * Math.PI, sn = Math.sin(a); edge.push([R * Math.cos(a), c0 + sag + ryo * sn + (sn > 0 ? 0.02 * (g(a - Math.PI / 3) + g(a - 2 * Math.PI / 3)) : 0)]); }
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; dome.push([dw * Math.cos(a), c0 - H * Math.sin(a)]); }
  for (let i = 0; i <= 12; i++) { const b = Math.PI - (i / 12) * Math.PI; dome.push([dw * Math.cos(b), c0 + ryb * Math.sin(b)]); }
  for (let i = 0; i <= 12; i++) { const b = Math.PI - (i / 12) * Math.PI; cres.push([dw * Math.cos(b), c0 + ryb * Math.sin(b)]); }
  for (let i = 12; i >= 0; i--) { const b = Math.PI - (i / 12) * Math.PI; cres.push([dw * Math.cos(b), c0 + ryb * Math.sin(b) + 0.035 * Math.sin(b)]); }
  const es = toScreen(F, edge), ds = toScreen(F, dome), cs = toScreen(F, cres), hat = sc(c, "hat"), hatS = sc(c, "hatS"), lw = Math.max(1, 0.02 * k);
  let s = "";
  if (F.back && person.id.hair !== "bob") {   // bowl hair to the jaw seen from behind (the stock bowl cap stops at the ears): the head contour above 0.3, in hair colour
    const hp = headLocal(F, { grow: 1.03 }).filter((q) => q[1] <= 0.3), hs = toScreen(F, hp);
    s += shape(smoothD(hs, true, 0.2), hs, c.hair, c.hairS, k, { band: 0.3 });
  }
  if (!F.back && k >= 40) {   // white elastic chin strap 0.012 along the head outline (ear height to under the chin)
    const hl = headLocal(F, { grow: 1.07 }), lo = hl.filter((q) => q[1] >= -0.05), ord = [...lo.filter((q) => q[0] * F.f >= 0 || q[1] > 0.3)];
    const sp = lo.slice().sort((p, q) => under(p) - under(q)), pts = toScreen(F, sp), w = Math.max(1.5, 0.012 * k);
    s += line(pts, INK, w + 1.6, { smooth: true }) + line(pts, sc(c, "collar"), w, { smooth: true });
  }
  s += shape(smoothD(es, true, 0.4), es, hat, null, k, { band: 0 });
  s += `<path d="${smoothD(cs, true, 0.3)}" fill="${hatS}"/>`;
  s += shape(smoothD(ds, true, 0.3), ds, hat, null, k, { band: 0 });
  if (k >= 40) {   // 6 gore seams from the 0.04 top button (head-fixed longitudes, turned with the yaw)
    const yw = F.yaw * D2R, sw = Math.max(1, 0.014 * k);
    for (let i = 0; i < 6; i++) {
      const lam = (30 + 60 * i) * D2R + yw, z = Math.cos(lam); if (z < 0.05) continue;
      const pts = []; for (let j = 0; j <= 8; j++) { const th = (j / 8) * (Math.PI / 2); pts.push([dw * Math.sin(th) * Math.sin(lam), c0 - H * Math.cos(th) + ryb * Math.sin(th) * z]); }
      s += line(toScreen(F, pts), hatS, sw, { smooth: true });
    }
    s += ellipse(F.p(0, c0 - H + 0.005), 0.04 * k * 0.5 + 1, 0.025 * k + 0.5, hatS, { stroke: INK, sw: Math.max(1, 0.012 * k) });
    s += line(toScreen(F, [[-dw * 0.8, c0 - 0.1], [-dw * 0.5, c0 - 0.22], [-dw * 0.1, c0 - 0.29]]), mix(hat, "#ffffff", 0.45), Math.max(1.5, 0.03 * k), { smooth: true });
  }
  return s;
}
// the pack: 8 box corners (X lateral +-0.4, Z toward the back 0.22 .. 0.72, d 0.12 .. 1.07 below the neck) projected with the body yaw
function packHull(R, k, B, G, Zs = [0.3, 0.9]) {
  const Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), dy = packBob(G), pts = [];
  for (const d of [0.12, 1.07]) for (const X of [-0.4, 0.4]) for (const Z of Zs) { const q = B.at(d, X * cY - Z * sY); pts.push([q[0], q[1] + dy]); }
  return hull(pts);
}
function packBody(person, G, c, back) {
  const { R, k } = G, P = person.fig.P, B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), dy = packBob(G);
  const hl = packHull(R, k, B, G); let s = poly(hl, sc(c, "pack"), sc(c, "packS"), k, k >= 40 ? { smooth: false, band: 0.3 } : { tension: 0.12, band: 0.3 });
  if (cY < -0.1) {   // the back face towards us: flap to the bottom, one brass clasp
    const wX = 0.4, face = (d, X) => { const q = B.at(d, X * cY - 0.9 * sY); return [q[0], q[1] + dy]; };
    const fl = [face(0.2, -wX * 0.82), face(0.2, wX * 0.82), face(1.0, wX * 0.82), face(1.0, -wX * 0.82)];
    s += poly(fl, sc(c, "pack"), null, k, { tension: 0.1, w: Math.max(1.2, 0.02 * k) });
    s += line([face(0.33, -wX * 0.7), face(0.33, wX * 0.7)], sc(c, "packS"), Math.max(1.2, 0.02 * k));
    const cl = [face(0.66, -0.07), face(0.66, 0.07), face(0.86, 0.07), face(0.86, -0.07)];
    s += poly(cl, sc(c, "brass"), null, k, { tension: 0.1, w: Math.max(1.2, 0.02 * k) });
    if (k >= 70) s += ellipse(face(0.76, 0), 0.012 * k, 0.012 * k, INK);
  } else if (k >= 70) {   // side panel: a shade line where the flap edge turns
    const a = B.at(0.2, -sY * 0.55), b = B.at(1.0, -sY * 0.55);
    s += line([[a[0], a[1] + dy], [b[0], b[1] + dy]], sc(c, "packS"), Math.max(1.2, 0.02 * k));
  }
  return s;
}
function randoseruUnder(person, G, c) { const { R, k } = G; return k < 12 || Math.cos((R.Y ?? 0) * D2R) < -0.1 ? "" : packBody(person, G, c, true); }
function randoseru(person, G, c) {
  const { R, k } = G, P = person.fig.P; if (k < 12) return "";
  const B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), front = Math.abs(sY) < 0.3;
  if (cY < -0.1) return packBody(person, G, c, false);
  // two chest straps (front + 3/4 + profile), the near arms masked so no strap crosses a sleeve
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.12)), sw = Math.max(2.5, 0.075 * k);
  let st = "";
  for (const sd of [-1, 1]) {
    const pts = [[0.2, -0.02, -0.02], [0.22, 0.3, -0.2], [0.24, 0.72, -0.2]].map(([X, d, Z]) => { const q = B.at(d, sd * X * cY - Z * sY); return q; });
    st += line(pts, INK, sw + 2.4, { smooth: true }) + line(pts, sc(c, "pack"), sw, { smooth: true });
  }
  return mk + `<g mask="url(#${mid})">${st}</g>`;
}
function sailorCollar(person, G, c) {
  const { R, k } = G, P = person.fig.P; if (k < 25) return "";
  const B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), front = Math.abs(sY) < 0.3, backV = cY < -0.25, nw = B.wid(0.15, 0.14), sw = B.wid(0.42, 0.28);
  const fr = (d, D) => B.at(d, sY * D * 0.95), lw = Math.max(1.2, 0.02 * k), st = Math.max(1.5, 0.03 * k), col = sc(c, "collar"), strp = person.colours.stripe ?? c.top ?? SCHOOL.stripe;
  const NL = B.at(-0.03, -nw), NR = B.at(-0.03, nw), SL = B.at(0.07, -sw), SR = B.at(0.07, sw);
  const flap = (pts, fill) => `<path d="${pathD(pts)}" fill="${fill}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
  let s = "";
  if (backV) {   // from behind: one flat square flap 0.30 deep, the stripe along its lower edge
    const BL = B.at(0.3, -sw * 0.92), BR = B.at(0.3, sw * 0.92);
    s += flap([NL, SL, BL, BR, SR, NR], col);
    s += line([B.at(0.1, -(sw - 0.04)), B.at(0.26, -(sw * 0.92 - 0.04)), B.at(0.26, sw * 0.92 - 0.04), B.at(0.1, sw - 0.04)], strp, st);
  } else {   // front / 3/4 / profile: two flat flaps, V opening to 0.30 below the chin (0.38 below the neck), stripe 0.04 inside the lower edge
    const BL = B.at(0.27, -sw * 0.92), BR = B.at(0.27, sw * 0.92), T = fr(0.38, 0.26);
    s += flap([NL, SL, BL, T], col) + flap([NR, SR, BR, T], col);
    s += line([B.at(0.11, -(sw - 0.04)), B.at(0.23, -(sw * 0.92 - 0.04)), fr(0.33, 0.24), B.at(0.23, sw * 0.92 - 0.04), B.at(0.11, sw - 0.04)], strp, st, { smooth: true });
  }
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.16) + headHole(person, G, c));
  let out = mk + `<g mask="url(#${mid})">${s}</g>`;
  // white cuff band 0.06 at each sleeve end (near arms)
  const aw = P.armW * k;
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((q) => q.name === "arm" + S);
    if (!arm || (!front && R.far(arm))) continue;
    const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), m = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / m, (wr[1] - el[1]) / m], nx = [-u[1], u[0]], h = aw * 0.62;
    const p1 = [wr[0] - u[0] * 0.1 * k, wr[1] - u[1] * 0.1 * k], p2 = [wr[0] - u[0] * 0.04 * k, wr[1] - u[1] * 0.04 * k];
    out += flap([[p1[0] - nx[0] * h, p1[1] - nx[1] * h], [p2[0] - nx[0] * h, p2[1] - nx[1] * h], [p2[0] + nx[0] * h, p2[1] + nx[1] * h], [p1[0] + nx[0] * h, p1[1] + nx[1] * h]], col);
  }
  return out;
}
function candyCheek(person, G, c) {
  const { k, pose } = G, side = person.cheek ?? "right"; if (k < 120 || side === "off") return "";
  const F = headOf(person, G); if (F.back) return "";
  // ANATOMICAL: o.cheek is the girl's OWN right / left cheek. Her right is screen-left when she faces us, screen-right in profile facing right
  // (right vector = (-cos yaw, sin yaw) in screen-x / depth); a yaw flip moves it to the far side (hidden), never mirrors it.
  const own = side === "left" ? -1 : 1, yw = F.yaw * D2R, cYw = Math.cos(yw), depth = own * Math.sin(yw) + 0.25 * cYw;
  if (depth < 0.1) return "";
  const sd = Math.abs(cYw) > 0.2 ? -own * Math.sign(cYw) : F.f;
  // on the face outline (the bob's inner edge, fcx +- 0.33 cf), centre 0.18 below the eye line (-0.06), 0.12 hh bump, the blush disc on it
  const ny = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (exprOf(pose).up ?? 0) * 0.06, cx = F.fcx + sd * 0.33 * F.cf, cyy = 0.12 + ny;
  const p = F.p(cx + sd * 0.03, cyy), p2 = F.p(cx - sd * 0.05, cyy), rx = 0.09 * k, ry = 0.08 * k;
  let s = `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${c.skin}" stroke="${INK}" stroke-width="${n(inkW(k))}"/>`;
  s += `<ellipse cx="${n(p2[0])}" cy="${n(p2[1])}" rx="${n(rx * 0.95)}" ry="${n(ry * 0.9)}" fill="${c.skin}"/>`;
  s += ellipse(F.p(cx + sd * 0.01, cyy + 0.01), 0.055 * k, 0.045 * k, c.blush ?? "#e98a8a", { op: 0.55 });
  return s;
}
// back views (head yaw beyond 120): a continuous neck from the back of the head to the collar, drawn behind head, hair and dress top, so a
// forward-leaning run never opens a gap of background between the bob and the collar
function napeUnder(person, G, c) {
  const { R, k } = G; if (k < 12) return "";
  const F = headOf(person, G); if (!F.back) return "";
  const B = bodyFrame(R, k, person.fig.P), a = F.p(-0.2, 0.3), b = F.p(0.2, 0.3), q = [B.at(0.12, -0.21), B.at(0.12, 0.21)];
  return `<path d="${pathD([a, b, q[1], q[0]])}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.02 * k))}" stroke-linejoin="round"/>`;
}
// ------------------------------------------------------------------------------------------------ Painted Skin look (K2, 11 Dec 2026)
// crossCollar, hairPin, beltGourd, backSword, rags, splitCorner, greenWrist: made for the presets scholar-blue, wife-pine, taoist-grey, beggar-rags,
// girl-loops, servant-brown (DESIGN 2-3). Colour keys (all optional): collar #f4ead8 collarS | pin #8a5a34 pinBead | gourd #c98a3a gourdS cord #b5432e |
// sheath #3b2a26 hilt #7a3a2a brass #d9a441 cord | rope #a08a5c patch #5c6a6e smudge #7a5c44 (top / topS = the cloth) | green #4f7f52 greenS #355a3d cream #f4ead8.
// Side convention (like randoseru): X > 0 is the wearer's LEFT (screen-right facing us), Z > 0 is behind; point = B.at(d, X * cos(yaw) - Z * sin(yaw)).
const PS = { collar: "#f4ead8", collarS: "#d9cbb2", pin: "#8a5a34", pinBead: "#d9c9a0", gourd: "#c98a3a", gourdS: "#9c6628", cord: "#b5432e", sheath: "#3b2a26", hilt: "#7a3a2a",
  brass: "#d9a441", rope: "#a08a5c", ropeS: "#7c6a44", patch: "#5c6a6e", smudge: "#7a5c44", green: "#4f7f52", greenS: "#355a3d", cream: "#f4ead8", nail: "#1e1a22" };
const pc = (c, key) => c[key] ?? PS[key];
const bodyBits = (person, G) => { const { R, k } = G, P = person.fig.P, B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R; return { R, k, P, B, cY: Math.cos(Y), sY: Math.sin(Y), front: Math.abs(Math.sin(Y)) < 0.3 }; };
const ptX = (b, d, X, Z = 0) => b.B.at(d, X * b.cY - Z * b.sY);
const nearArms = (R, front) => ["L", "R"].map((S) => ({ S, arm: R.parts.find((q) => q.name === "arm" + S) })).filter((a) => a.arm && (front || !R.far(a.arm)));

// a collar band that crosses to the right, reads as a "y" from the viewer: one lapel from the neck on the viewer's left runs down across the chest to
// the viewer's right side seam, the other short lapel from the neck on the viewer's right meets it 0.4 hh down. Back views: a plain band round the nape.
function crossCollar(person, G, c) {
  const b = bodyBits(person, G), { R, k, B, P, cY, sY, front } = b; if (k < 25) return "";
  const nw = B.wid(0.15, 0.14), sw = B.wid(0.36, 0.26), col = pc(c, "collar"), w = Math.max(2.5, 0.09 * k), ink = Math.max(1.2, 0.022 * k);
  const fr = (d, D) => B.at(d, sY * D * 0.95);
  const NL = B.at(-0.02, -nw), NR = B.at(-0.02, nw);
  const stroke = (pts, sm = true) => line(pts, INK, w + 2 * ink, { smooth: sm }) + line(pts, col, w, { smooth: sm });
  let s;
  if (cY < -0.25) { if (person.fine && person.id.hair === "loops") return ""; s = stroke([NL, B.at(0.07, 0), NR]); }   // nape band: a shallow curve (under the long loose hair it is hidden)
  else {
    const X = fr(0.4, 0.2), E = B.at(0.95, sw * 0.9 * (1 - Math.abs(sY) * 0.4) + sY * 0.2);
    // the long lapel is drawn first, the short one tucks into it (its end stops 0.03 short, no cross-over)
    s = stroke([NL, B.at(0.15, -nw * 0.5 + sY * 0.1), X, lerp2(X, E, 0.5), E]) + stroke([NR, B.at(0.18, nw * 0.45 + sY * 0.06), fr(0.36, 0.2)]) + line([NL, B.at(0.15, -nw * 0.5 + sY * 0.1), X, lerp2(X, E, 0.5), E], col, w, { smooth: true });
  }
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.16) + headHole(person, G, c) + beardHole(person, G));
  return mk + `<g mask="url(#${mid})">${s}</g>`;
}
// the elder's `longbeard` (K1, elder.mjs) hangs over the collar: its outline (the `lower` part) as a mask hole, so a collar band is never drawn across the beard
function beardHole(person, G) {
  if (person.id.face !== "longbeard") return "";
  const F = headOf(person, G); if (F.back) return "";
  const yc = F.chin * F.ry, bx = (x) => F.fcx + x * F.cf + (x * F.f > 0 ? F.f * 0.1 * F.as * Math.min(1, Math.abs(x) / 0.3) : 0), nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06;
  const right = [[0.37, 0.0], [0.41, 0.2], [0.42, yc * 0.95], [0.38, yc + 0.2], [0.29, yc + 0.48], [0.16, yc + 0.82], [0.07, yc + 0.95]];
  const lower = [...right, [0.0, yc + 1.05], ...right.slice().reverse().map(([x, yy]) => [-x, yy])].map(([x, yy]) => [bx(x), yy + nodY * (yy < yc ? 1 : 0)]);
  return `<path d="${smoothD(toScreen(F, lower), true, 0.18)}" fill="#000"/>`;
}
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];


// ------------------------------------------------------------------------------------------------ shawlCross (Jersey Devil K2, 11 Dec 2026, Mother Leeds)
// A triangular shawl worn CROSSED over the chest on a WOMAN (the elder's `wool` is elder-only): a cape over both shoulders, two panels that cross at the breastbone 0.6 hh under the neck
// and run to the opposite hip (the wearer's left panel over the right), pointed ends 1.45 hh under the neck with 4 fringe strokes, ends tied at the back. Back views: one triangle from the
// shoulders to a point at the waist with the knot (0.12 hh) on it. Colour keys shawl #7a4a3a / shawlS #5a3428 (palette madder). Near arms and the head are masked out. From k 70.
function shawlCross(person, G, c) {
  const b = bodyBits(person, G), { R, k, B, P, cY, sY, front } = b; if (k < 70 || person.kind !== "woman") return "";
  const col = c.shawl ?? "#7a4a3a", colS = c.shawlS ?? shadeOf(col), nw = B.wid(0.16, 0.14), sw = B.wid(0.58, 0.3), hw = B.wid(0.5, 0.28), ink = Math.max(1.4, 0.022 * k), lw = Math.max(1, 0.016 * k);
  const pt = (d, X, Z = -0.22) => ptX(b, d, X, Z);   // X + = the wearer's left (screen right facing us), Z < 0 = in front
  const poly2 = (pts, fill, sh) => { const sm = smoothD(pts, true, 0.18); return `<path d="${sm}" fill="none" stroke="${INK}" stroke-width="${n(2 * ink)}" stroke-linejoin="round"/><path d="${sm}" fill="${fill}"/>` + (sh ? sh : ""); };
  let s = "";
  if (cY < -0.25) {   // back: one drape, point at the waist, knot on it
    const T = [pt(-0.04, -nw, 0.2), pt(0.02, -sw, 0.2), pt(0.55, -sw * 0.92, 0.22), pt(1.1, -hw * 0.5, 0.22), pt(1.5, 0, 0.22), pt(1.1, hw * 0.5, 0.22), pt(0.55, sw * 0.92, 0.22), pt(0.02, sw, 0.2), pt(-0.04, nw, 0.2)];
    s += poly2(T, col);
    s += line([pt(0.35, -sw * 0.5, 0.22), pt(0.8, -hw * 0.2, 0.22), pt(1.15, -0.02, 0.22)], colS, lw, { smooth: true }) + line([pt(0.35, sw * 0.5, 0.22), pt(0.8, hw * 0.2, 0.22), pt(1.15, 0.02, 0.22)], colS, lw, { smooth: true });
    const kn = pt(1.05, 0, 0.26); s += ellipse(kn, 0.1 * k, 0.075 * k, col, { stroke: INK, sw: ink }) + line([[kn[0] - 0.06 * k, kn[1] - 0.01 * k], [kn[0] + 0.06 * k, kn[1] + 0.02 * k]], colS, lw);
  } else {
    // front / 3/4 / profile: the triangle over both shoulders (cape edge at the neck, points at the hips), then the wearer's left half laid across the right along a diagonal from the
    // right collarbone to the left hip (the crossing), fringe on both lower points, two pattern bands per half
    const tri = [pt(-0.04, -nw), pt(0.04, -sw, -0.1), pt(0.5, -sw * 1.02, -0.1), pt(1.2, -hw * 0.75), pt(1.46, -hw * 0.45), pt(1.5, 0.0), pt(1.46, hw * 0.45), pt(1.2, hw * 0.75), pt(0.5, sw * 1.02, -0.1), pt(0.04, sw, -0.08), pt(-0.04, nw)];
    const upper = [pt(-0.04, nw), pt(0.04, sw, -0.08), pt(0.5, sw * 1.02, -0.1), pt(1.2, hw * 0.75), pt(1.46, hw * 0.45), pt(1.5, 0.0), pt(1.05, -hw * 0.1), pt(0.55, -nw * 1.1), pt(0.12, -nw * 0.9)];
    const band = (sd, d0) => [pt(d0, -sd * sw * 0.8), pt(d0 + 0.45, -sd * sw * 0.2), pt(d0 + 0.85, sd * hw * 0.35)];
    let fr = ""; for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const a = pt(1.12 + 0.08 * i, sd * (hw * 0.78 - i * 0.12)), b2 = [a[0] + sd * 0.015 * k, a[1] + 0.13 * k]; fr += line([a, b2], INK, Math.max(2.2, 0.035 * k)) + line([a, b2], col, Math.max(1.2, 0.02 * k)); }
    s += fr + poly2(tri, col) + line(band(1, 0.35), colS, lw, { smooth: true }) + line(band(1, 0.6), colS, lw, { smooth: true });
    s += poly2(upper, col, line(band(-1, 0.35), colS, lw, { smooth: true }) + line(band(-1, 0.6), colS, lw, { smooth: true }));
    const trim = c.shawlTrim ?? "#d9b98a";   // a thin pale border along the lower edges (the printed shawl of the key art)
    s += line([pt(1.2, -hw * 0.66), pt(1.44, -hw * 0.4), pt(1.47, 0.0)], trim, lw * 1.3, { smooth: true }) + line([pt(1.47, 0.0), pt(1.44, hw * 0.4), pt(1.2, hw * 0.66)], trim, lw * 1.3, { smooth: true });
  }
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.16) + headHole(person, G, c));
  return mk + `<g mask="url(#${mid})">${s}</g>`;
}
// a hair pin through the knot: topknot / loops / wild = across the crown knot (visible front, 3/4, back); bun = through the low nape bun (needs a side or back view)
function hairPin(person, G, c) {
  const { k } = G; if (k < 40) return "";
  const F = headOf(person, G), kind = person.id.hair, col = pc(c, "pin"), bead = pc(c, "pinBead"), lw = Math.max(2, 0.04 * k);
  let a, b, e;
  if (kind === "loops") return "";   // L1 (11 Dec 2026): the loops pin is drawn in the hair layer (BACK_LAYERS.hairPin = hairPinUnder)
  if (kind === "bun") {
    if (!F.back && F.as < 0.3) return "";
    const bx = -F.s * 0.5, by = 0.2; a = [bx - 0.26, by - 0.1]; b = [bx + 0.24, by + 0.1]; e = b;
  } else {
    // across the knot (K1 topKnot: centre x = -0.1 s, y = crown - 0.095, 0.30 wide, 0.34 tall): through its middle, 0.12 past each side, tilted up on the bead side
    const ky = -1.05 * F.ry * 1.05 - 0.095 + 0.02, bx = -0.1 * F.s, hl = Math.max(0.08, 0.3 * Math.abs(F.cy)); a = [bx - hl, ky + 0.05]; b = [bx + hl, ky - 0.03]; e = b;
  }
  const pa = F.p(...a), pb = F.p(...b);
  const pin = line([pa, pb], INK, lw + 2.4) + line([pa, pb], col, lw) + ellipse(pb, 0.034 * k, 0.034 * k, bead, { stroke: INK, sw: Math.max(1, 0.012 * k) });
  if (kind !== "bun") return pin;
  const [mk, mid] = maskOf(headHole(person, G, c));   // the bun is behind the head: only the part of the pin outside the head and hair shows
  return mk + `<g mask="url(#${mid})">${pin}</g>`;
}

// L1 lib-root (11 Dec 2026): the loops pin in the HAIR layer (drawStock o.under = behind the loops, the fall, the cap and the face outline), so the loop strands
// cross over it and it shows through the loop holes: "a pin through the loops". 0.9 hh long (half 0.45 |cos yaw|), horizontal at the loop centres
// (crown - 0.09), a slim tapered stick (0.022 hh at the bead end -> 0.010 at the tip), ink 0.010 k, a bead r 0.04 hh ON the screen-right end. All sizes
// scale with k like the loops (no fixed px but the 1.2 px ink floor). Colours pin (white jade on girl-loops) and pinBead.
function hairPinUnder(person, G, c) {
  const { k } = G; if (k < 40 || person.id.hair !== "loops") return "";
  const F = headOf(person, G), col = pc(c, "pin"), bead = pc(c, "pinBead"), ink = Math.max(1.2, 0.01 * k);
  const cx = -0.06 * F.s, y = -1.05 * F.ry * 1.07 * Math.sqrt(Math.max(0, 1 - ((0.13 * F.cy) / (F.rx * 1.07)) ** 2)) + 0.04 - 0.13, hl = Math.max(0.06, 0.45 * Math.abs(F.cy));
  const w0 = 0.011, w1 = 0.005, x0 = cx - hl, x1 = cx + hl;   // half thickness at the tip (screen left) and at the bead end (screen right)
  const stick = toScreen(F, [[x0, y], [x0 + 0.04, y - w1], [x1, y - w0], [x1, y + w0], [x0 + 0.04, y + w1]]), r = 0.04 * k, pb = F.p(x1, y);
  return `<path d="${pathD(stick)}" fill="${col}" stroke="${INK}" stroke-width="${n(ink)}" stroke-linejoin="round"/>` + ellipse(pb, r, r, bead, { stroke: INK, sw: ink });
}

// the gourd on the belt at the wearer's left hip: two bulbs (0.24 above, 0.34 below), cord 0.14, hangs straight down from the belt knot
function beltGourd(person, G, c) {
  const b = bodyBits(person, G), { R, k, B, P, cY, sY, front } = b; if (k < 40 || sY > 0.62) return "";
  const top = ptX(b, B.L * 0.8, 0.4), g = pc(c, "gourd"), gS = pc(c, "gourdS"), cord = pc(c, "cord"), ink = Math.max(1.2, 0.02 * k);
  const sw = (R.sway ?? 0) * 0;   // hangs plumb; the body moves it
  const u = [top[0] + sw, top[1] + 0.12 * k], up = [u[0], u[1] + 0.12 * k], lo = [u[0], u[1] + 0.24 * k + 0.17 * k];
  let s = line([top, u], INK, Math.max(2, 0.045 * k)) + line([top, u], cord, Math.max(1.4, 0.026 * k));
  const bulbs = (cc, r, fill) => ellipse(cc, r, r * 1.04, fill, { stroke: INK, sw: ink });
  s += bulbs(lo, 0.17 * k, g) + bulbs(up, 0.12 * k, g);
  s += ellipse([lo[0] + 0.05 * k, lo[1] + 0.03 * k], 0.1 * k, 0.12 * k, gS, { op: 0.5 }) + ellipse([lo[0] - 0.06 * k, lo[1] - 0.06 * k], 0.035 * k, 0.05 * k, "#f1c97c", { op: 0.8 });
  s += line([[u[0] - 0.05 * k, u[1] + 0.02 * k], [u[0] + 0.05 * k, u[1] + 0.02 * k]], cord, Math.max(1.5, 0.03 * k));   // the cord round the waist of the gourd
  s += line([[u[0] - 0.012 * k, u[1] - 0.04 * k], [u[0] + 0.03 * k, u[1] - 0.08 * k]], INK, Math.max(1.2, 0.02 * k));   // stopper
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.18));
  return mk + `<g mask="url(#${mid})">${s}</g>`;
}

// the sword on the back: hilt 0.35 hh over the wearer's right shoulder, the sheath runs down across the back to the left hip. Behind the body in front /
// 3/4 / profile views (BACK_LAYERS, only the hilt, tassel and the sheath tip show), over the back in back views (LAYERS).
function swordPts(b) {
  const sh = (d, X, Z) => ptX(b, d, X, Z), tip = sh(b.B.L * 1.05, 0.46, 0.35), at = sh(0.02, -0.34, 0.35);
  const dx = at[0] - tip[0], dy = at[1] - tip[1], m = Math.hypot(dx, dy) || 1, u = [dx / m, dy / m];
  return { tip, at, u, hiltTop: [at[0] + u[0] * 0.35 * b.k, at[1] + u[1] * 0.35 * b.k] };
}
function swordSvg(person, G, c) {
  const b = bodyBits(person, G), { k } = b; if (k < 25) return "";
  const { tip, at, u, hiltTop } = swordPts(b), nx = [-u[1], u[0]], sh = pc(c, "sheath"), hilt = pc(c, "hilt"), brass = pc(c, "brass"), cord = pc(c, "cord");
  const w = Math.max(3, 0.12 * k), ink = Math.max(1.2, 0.022 * k), q = (p, s2, o = 0) => [p[0] + u[0] * s2 + nx[0] * o, p[1] + u[1] * s2 + nx[1] * o];
  let s = line([tip, at], INK, w + 2 * ink) + line([tip, at], sh, w) + line([q(tip, 0.04 * k, w * 0.2), q(at, -0.1 * k, w * 0.2)], c.topS ?? "#555", Math.max(1.2, 0.02 * k), { op: 0.35 });
  for (const f of [0.12, 0.88]) { const p = lerp2(tip, at, f); s += line([q(p, 0, -w * 0.62), q(p, 0, w * 0.62)], brass, Math.max(2, 0.05 * k)); }
  s += line([at, hiltTop], INK, w * 0.72 + 2 * ink) + line([at, hiltTop], hilt, w * 0.72);   // grip
  for (const f of [0.3, 0.55, 0.8]) { const p = lerp2(at, hiltTop, f); s += line([q(p, 0, -w * 0.3), q(p, 0, w * 0.3)], INK, Math.max(1, 0.014 * k)); }
  s += line([q(at, 0, -w * 0.9), q(at, 0, w * 0.9)], INK, Math.max(3, 0.075 * k) + 2 * ink) + line([q(at, 0, -w * 0.9), q(at, 0, w * 0.9)], brass, Math.max(3, 0.075 * k));   // guard
  s += ellipse(hiltTop, 0.05 * k, 0.05 * k, brass, { stroke: INK, sw: ink });   // pommel
  s += line([hiltTop, q(hiltTop, 0.04 * k, 0.07 * k), [hiltTop[0] + nx[0] * 0.09 * k + u[0] * 0.2 * k, hiltTop[1] + 0.2 * k]], INK, Math.max(2, 0.045 * k)) + line([hiltTop, q(hiltTop, 0.04 * k, 0.07 * k), [hiltTop[0] + nx[0] * 0.09 * k + u[0] * 0.2 * k, hiltTop[1] + 0.2 * k]], cord, Math.max(1.2, 0.026 * k));   // tassel
  return s;
}
function backSwordUnder(person, G, c) { const { R, k } = G; return k < 25 || Math.cos((R.Y ?? 0) * D2R) < -0.1 ? "" : swordSvg(person, G, c); }
function backSword(person, G, c) {
  const { R, k } = G, P = person.fig.P; if (k < 25 || Math.cos((R.Y ?? 0) * D2R) >= -0.1) return "";
  const [mk, mid] = maskOf(armHoles(R, k, P, false, 0.16) + headHole(person, G, c));
  return mk + `<g mask="url(#${mid})">${swordSvg(person, G, c)}</g>`;
}

// rags (nightshirt man): 7 hem teeth, 3 patches (pc "patch", stitched), a rope belt with a knot, ONE sleeve torn to the elbow (person.ragArm "R" default), 3 soot
// smudges (pc "smudge": two on the face, one on the forearm). Cloth = c.top / c.topS. The hem teeth hang 0.07-0.18 hh below the nightshirt hem.
const TEETH = [0.1, 0.17, 0.07, 0.15, 0.09, 0.18, 0.12];
function rags(person, G, c) {
  const b = bodyBits(person, G), { R, k, B, P, cY, sY, front } = b; if (k < 40) return "";
  const top = c.top ?? "#8a7a5c", topS = c.topS ?? shadeOf(top), ink = Math.max(1.2, 0.022 * k), patchC = pc(c, "patch");
  const hwF = P.hw + 0.3, sk = skirtPts(R, k, B, P, { from: 1.7, wTop: 0.52, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: G.pose.cloth });
  const wSit = clamp(G.pose.cloth?.sit ?? 0); if (wSit) for (let i = 3; i <= 7; i++) sk[i] = [sk[i][0], sk[i][1] + 0.13 * k * wSit];
  const hem = [sk[3], sk[4], sk[5], sk[6], sk[7]], seg2 = [], at = (u) => { const f = u * (hem.length - 1), i = Math.min(hem.length - 2, Math.floor(f)); return lerp2(hem[i], hem[i + 1], f - i); };
  let teeth = "";
  for (let i = 0; i < 7; i++) {
    const a = at(i / 7), z = at((i + 1) / 7), m = lerp2(a, z, 0.5 + (hash(i, 3) - 0.5) * 0.4), tip = [m[0] + (hash(i, 5) - 0.5) * 0.04 * k, m[1] + TEETH[i] * k];
    teeth += line([[a[0], a[1] - 0.02 * k], tip, [z[0], z[1] - 0.02 * k]], INK, 2 * ink, {}) + `<path d="${pathD([[a[0], a[1] - 0.05 * k], [a[0], a[1] + 0.01 * k], tip, [z[0], z[1] + 0.01 * k], [z[0], z[1] - 0.05 * k]])}" fill="${top}"/>`
      + line([lerp2(m, tip, 0.15), lerp2(m, tip, 0.7)], topS, lineW(k));
  }
  // patches: irregular quads with a stitch line, on the facing side (Z = -0.2 front, +0.2 back)
  const Z = cY > -0.1 ? -0.22 : 0.22, quad4 = (d, X, w, h, j) => [[-w, -h * 0.9], [w * 0.95, -h], [w * 1.05, h * 0.95], [-w * 0.9, h]].map(([x, y], q) => ptX(b, d + y + (hash(j, q) - 0.5) * 0.05, X + x + (hash(j, q + 9) - 0.5) * 0.04, Z));
  let patches = "";
  for (const [d, X, w, h, j] of [[0.55, -0.18, 0.13, 0.15, 1], [B.L * 1.02, 0.2, 0.11, 0.16, 2], [B.L * 0.62, 0.24, 0.1, 0.1, 3]]) {
    const q = quad4(d, X, w, h, j), cen = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4], ins = q.map((p) => lerp2(p, cen, 0.2));
    patches += `<path d="${pathD(q)}" fill="${patchC}" stroke="${INK}" stroke-width="${n(ink)}" stroke-linejoin="round"/><path d="${pathD(ins)}" fill="none" stroke="${shadeOf(patchC)}" stroke-width="${n(Math.max(1, 0.014 * k))}" stroke-dasharray="${n(0.04 * k)} ${n(0.03 * k)}"/>`;
  }
  // rope belt at 0.62 of the trunk, dropping 0.06 in front; knot + two ends in front views
  const bd = B.L * 0.62, bw = B.wid(0.46, 0.3), rope = pc(c, "rope"), ropeS = pc(c, "ropeS"), sagFront = cY > -0.1 ? 0.06 : 0.02;
  const belt = [ptX(b, bd, -bw / 1, 0), ptX(b, bd + sagFront, 0, -0.3), ptX(b, bd, bw, 0)].map((p, i) => (i === 1 && Math.abs(cY) < 0.3 ? ptX(b, bd, 0, -0.1) : p));
  const beltPts = [belt[0], lerp2(belt[0], belt[1], 0.5), belt[1], lerp2(belt[1], belt[2], 0.5), belt[2]];
  let rp = line(beltPts, INK, Math.max(3, 0.075 * k) + 2 * ink, { smooth: true }) + line(beltPts, rope, Math.max(3, 0.075 * k), { smooth: true }) + line(beltPts, ropeS, Math.max(1.2, 0.02 * k), { smooth: true, op: 0.8 });
  if (cY > 0.3) { const kn = ptX(b, bd + sagFront, 0.1, -0.3), e1 = [kn[0] - 0.05 * k, kn[1] + 0.22 * k], e2 = [kn[0] + 0.09 * k, kn[1] + 0.18 * k];
    rp += line([kn, e1], INK, Math.max(3, 0.05 * k) + 2 * ink) + line([kn, e2], INK, Math.max(3, 0.05 * k) + 2 * ink) + line([kn, e1], rope, Math.max(2, 0.05 * k)) + line([kn, e2], rope, Math.max(2, 0.05 * k)) + ellipse(kn, 0.045 * k, 0.04 * k, rope, { stroke: INK, sw: ink }); }
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.18));
  let out = mk + `<g mask="url(#${mid})">${patches}${rp}</g>`;
  // the torn sleeve: the forearm bare to the elbow, a ragged edge of 5 teeth at the elbow
  const S = person.ragArm ?? "R", arm = R.parts.find((q) => q.name === "arm" + S), aw = P.armW * k;
  if (arm && (front || !R.far(arm))) {
    const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl], nx = [-u[1], u[0]], se = lerp2(el, wr, 0.88);
    const ax = [lerp2(el, wr, 0.03), se, wr];
    out += tube([ax[0], se, lerp2(el, wr, 0.9)], [aw * 1.22, aw * 1.2, aw * 0.9], c.skin, c.skinS, k) + tube(ax, [aw * 1.22, aw * 1.2, aw * 0.62], c.skin, c.skinS, k, { ink: false });
    for (let i = 0; i < 5; i++) {
      const f = (i + 0.5) / 5 - 0.5, base = [el[0] + nx[0] * f * aw * 1.25 - u[0] * 0.02 * k, el[1] + nx[1] * f * aw * 1.25 - u[1] * 0.02 * k], w = aw * 1.25 / 5 / 2, L = (0.05 + 0.07 * hash(i, 8)) * k;
      const p1 = [base[0] - nx[0] * w, base[1] - nx[1] * w], p2 = [base[0] + nx[0] * w, base[1] + nx[1] * w], tp = [base[0] + u[0] * L, base[1] + u[1] * L];
      out += line([p1, tp, p2], INK, 2 * ink) + `<path d="${pathD([[p1[0] - u[0] * 0.05 * k, p1[1] - u[1] * 0.05 * k], p1, tp, p2, [p2[0] - u[0] * 0.05 * k, p2[1] - u[1] * 0.05 * k]])}" fill="${top}"/>`;
    }
    out += ellipse(lerp2(el, wr, 0.5), 0.06 * k, 0.04 * k, pc(c, "smudge"), { op: 0.55 });
  }
  const F = headOf(person, G);
  if (!F.back && k >= 70) for (const [x, y, r] of [[-0.27, 0.1, 0.06], [0.3, 0.19, 0.045], [0.1, -0.4, 0.05]]) out += ellipse(F.p(F.fcx + x * F.cf, y), r * k, r * 0.8 * k, pc(c, "smudge"), { op: 0.5 });
  return teeth + out;
}

// splitCorner (pose.split 0..1): FABLE-CHECK 15 item 4: a wedge that CONTINUES the lip line from the girl's LEFT mouth corner (screen-right facing us), 25 deg up and out:
// 0 wide at the corner, 0.10 hh long, 0.05 open at 60 % of its length, a pointed outer end; inside #1c0f1c, the demon green only as a 0.012 rim, 3 teeth (#efe6d0, 0.035 long)
// hanging from the upper edge, 2 skin flaps (0.015, c.skinS) at the torn edge, and the lip colour (c.mouth) runs on along the lower edge for the first 40 %.
// Front and 3/4 only (|yaw| <= 65), k >= 60. At k 900 it is 90 px long and each tooth 28 px.
function splitCorner(person, G, c) {
  const { k, pose } = G, sp = clamp(pose.split ?? 0); if (!sp || k < 60) return "";
  const F = headOf(person, G); if (F.back || F.as > Math.sin(65 * D2R)) return "";
  const ex = exprOf(pose), nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ex.up ?? 0) * 0.06, mw = 0.08 * (1 - 0.35 * F.as) * (pose.mouthW ?? 1);
  const sq = ex.up ? 0.9 : 1, ox = F.fcx + mw * F.cf * sq + F.s * 0.03, oy = 0.3 + nodY, a = 25 * D2R, L = 0.1 * sp, H = 0.05 * sp;
  const ax = (t) => [ox + Math.cos(a) * L * t * F.cf, oy - Math.sin(a) * L * t], nrm = [Math.sin(a) * F.cf, Math.cos(a)];
  const hw = (t) => (H / 2) * Math.pow(t <= 0.6 ? t / 0.6 : (1 - t) / 0.4, 0.85);   // 0 at the corner, H / 2 at 60 %, 0 at the point
  const up = [], dn = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, p = ax(t), h = hw(t); up.push([p[0] - nrm[0] * h, p[1] - nrm[1] * h]); dn.push([p[0] + nrm[0] * h, p[1] + nrm[1] * h]); }
  const P = (q) => F.p(q[0], q[1]), loop = up.concat(dn.slice(0, -1).reverse()).map(P), green = pc(c, "green"), d = pathD(loop), lw = Math.max(1, 0.012 * k);
  const cid = uid("sc");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="#1c0f1c"/><g clip-path="url(#${cid})">`;
  const tw = 0.016, th = 0.035 * sp;
  for (let i = 0; i < 3; i++) {   // teeth: hang from the upper edge, evenly between 0.3 and 0.74 of the wedge (clipped to it)
    const t = 0.3 + i * 0.22, p = ax(t), h = hw(t), top0 = [p[0] - nrm[0] * h, p[1] - nrm[1] * h];
    const tri = [[top0[0] - tw * sp - 0.004, top0[1] - 0.01], [top0[0] + tw * sp - 0.004, top0[1] - 0.01], [top0[0] + nrm[0] * th * 0.3 - 0.006, top0[1] + th]].map(P);
    s += `<path d="${pathD(tri)}" fill="#efe6d0" stroke="#1c0f1c" stroke-width="${n(Math.max(0.6, 0.003 * k))}" stroke-linejoin="round"/>`;
  }
  s += `</g><path d="${d}" fill="none" stroke="${green}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
  // the lip runs on along the lower edge (first 40 %), just outside it so the opening stays dark
  const lipW = Math.max(1.5, 0.02 * k);
  s += line(dn.slice(0, 5).map((q) => P([q[0] + nrm[0] * 0.01, q[1] + nrm[1] * 0.01])), c.mouth ?? "#b8334a", lipW, { smooth: false });
  // 2 skin flaps 0.015 where the skin has torn: one on each edge near the outer end, curling out
  for (const [e, sg] of [[up, -1], [dn, 1]]) { const q = e[8], fl = [[q[0] - 0.012 * sp, q[1]], [q[0] + 0.012 * sp, q[1]], [q[0] + sg * nrm[0] * 0.015 * sp + Math.cos(a) * 0.01 * sp, q[1] + sg * nrm[1] * 0.015 * sp - Math.sin(a) * 0.006 * sp]].map(P); s += `<path d="${pathD(fl)}" fill="${c.skinS ?? "#dcb49c"}" stroke="${INK}" stroke-width="${n(Math.max(0.6, 0.003 * k))}" stroke-linejoin="round"/>`; }
  return s;
}

// greenWrist (pose.sleeveBack 0..1, both near arms; pose.sleeveArm "L" | "R" = that one only, even the far arm): the cuff slides 0.3 hh up the forearm, the sleeve end and the wrist
// under it turn demon green (0.17 wide at the wrist), the hand skin ends in a wavy cream glove edge, 2 nail-tips (pc "nail") come through the mitten end.
function greenWrist(person, G, c) {
  const { R, k, pose } = G, P = person.fig.P, sb = clamp(pose.sleeveBack ?? 0); if (!sb || k < 25) return "";
  const front = Math.abs(Math.sin((R.Y ?? 0) * D2R)) < 0.3, aw = P.armW * k, ink = Math.max(1.2, 0.022 * k), green = pc(c, "green"), greenS = pc(c, "greenS");
  let s = "";
  const arms = pose.sleeveArm ? [{ S: pose.sleeveArm, arm: R.parts.find((q) => q.name === "arm" + pose.sleeveArm) }].filter((a) => a.arm) : nearArms(R, front);   // a named arm is drawn even when it is the far one (reaching out of the picture plane)
  for (const { S, arm } of arms) {
    const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl], nx = [-u[1], u[0]];
    const se = lerp2(el, wr, 0.85), up = Math.min(0.3 * k * sb, 0.7 * (se[0] - el[0]) * u[0] + 0.7 * (se[1] - el[1]) * u[1]), C = [se[0] - u[0] * up, se[1] - u[1] * up];
    s += tube([C, se, [wr[0] - u[0] * 0.06 * k, wr[1] - u[1] * 0.06 * k]], [aw * 1.2, aw * 1.2, aw * 0.66], green, greenS, k);   // ends under the glove edge
    s += tube([[C[0] - u[0] * 0.07 * k, C[1] - u[1] * 0.07 * k], C], [aw * 1.22, aw * 1.22], c.top ?? "#6b4a34", c.topS ?? "#523726", k);   // the cuff, now 0.3 up
    s += line([[C[0] + nx[0] * aw * 0.6, C[1] + nx[1] * aw * 0.6], [C[0] - nx[0] * aw * 0.6, C[1] - nx[1] * aw * 0.6]], c.topS ?? "#523726", Math.max(1, 0.014 * k));
    // glove edge (FABLE-CHECK 15 item 4): a cream rim 0.04 thick over the mitten base whose hand-side edge makes 3 waves of 0.03, one curled flap 0.06 at the outer end
    const half = aw * 0.52, b0 = [wr[0] - u[0] * 0.01 * k, wr[1] - u[1] * 0.01 * k], pts = [], NW = 24;
    const edge = (g) => 0.02 * k + 0.03 * k * (0.5 - 0.5 * Math.cos(6 * Math.PI * g)), onEdge = (g) => { const f = 1 - 2 * g, e2 = 0.01 * k + edge(g); return [wr[0] + u[0] * e2 + nx[0] * f * half, wr[1] + u[1] * e2 + nx[1] * f * half]; };   // g 0..1 across the wrist
    pts.push([b0[0] + nx[0] * half, b0[1] + nx[1] * half]);
    for (let i = 0; i <= NW; i++) pts.push(onEdge(i / NW));
    pts.push([b0[0] - nx[0] * half, b0[1] - nx[1] * half]);
    s += `<path d="${pathD(pts)}" fill="${pc(c, "cream")}" stroke="${INK}" stroke-width="${n(ink)}" stroke-linejoin="round"/>`;
    { const q0 = onEdge(0.2), q1 = onEdge(0.34);
      const tip = [(q0[0] + q1[0]) / 2 + u[0] * 0.06 * k + nx[0] * 0.025 * k, (q0[1] + q1[1]) / 2 + u[1] * 0.06 * k + nx[1] * 0.025 * k], cv = [(q0[0] + q1[0]) / 2 + u[0] * 0.05 * k - nx[0] * 0.01 * k, (q0[1] + q1[1]) / 2 + u[1] * 0.05 * k - nx[1] * 0.01 * k];
      s += `<path d="M${n(q0[0])},${n(q0[1])} Q${n(cv[0])},${n(cv[1])} ${n(tip[0])},${n(tip[1])} Q${n(q1[0] + u[0] * 0.02 * k)},${n(q1[1] + u[1] * 0.02 * k)} ${n(q1[0])},${n(q1[1])} Z" fill="${pc(c, "cream")}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.009 * k))}" stroke-linejoin="round"/>`; }
    const hp = pose.hands?.[S]?.pose ?? "open", m = mitten(el, wr, P.hand * k, hp === "hold" || hp === "pinch" ? "grip" : hp, 1), tip = m.tip, W = 0.36 * P.hand * k;
    for (const sd of [-1, 1]) {
      const bs = [tip[0] + nx[0] * sd * W * 0.2 - u[0] * 0.02 * k, tip[1] + nx[1] * sd * W * 0.2 - u[1] * 0.02 * k], tp = [bs[0] + u[0] * 0.1 * k, bs[1] + u[1] * 0.1 * k], hwn = 0.022 * k;
      s += `<path d="${pathD([[bs[0] + nx[0] * hwn, bs[1] + nx[1] * hwn], tp, [bs[0] - nx[0] * hwn, bs[1] - nx[1] * hwn]])}" fill="${pc(c, "nail")}" stroke="${INK}" stroke-width="${n(Math.max(0.8, 0.008 * k))}" stroke-linejoin="round"/>`;
    }
  }
  return s;
}

// ------------------------------------------------------------------------------------------------ straw hat (El Silbon, 11 Dec 2026, DESIGN 2)
// strawHat: any person (child / elder tuned on the child). Straw #d8b565 / #b08c45 (keys straw, strawS), string #7c5e2f (key string). Crown 0.30 (12 Dec FABLE-CHECK 12; was 0.38), brim 1.6 x head width (was 1.35), 3 weave rings + 10 brim ticks. Mode = pose.hat ?? person.hat ?? "on": "on" = brim edge 0.10 above the brows (never over the eyes), chin string along the head outline;
// "back" = a flat disc between the shoulder blades, crown out (behind the body in front / 3/4 views, over it from behind; a trapezoid in profile), the string a V
// on the chest; "off" = nothing. Draws from k 12 (plain shapes below k 40).
const STRAW = { straw: "#d8b565", strawS: "#b08c45", string: "#7c5e2f" };
const stw = (c, key) => c[key] ?? STRAW[key];
const hatMode = (person, G) => { const m = G.pose?.hat ?? person.hat ?? "on"; return m === "on" || m === "back" ? m : "off"; };
function strawOn(person, G, c) {
  const { k } = G, F = headOf(person, G), hw = person.def.heads[person.id.head].w / 2, R = 1.6 * hw, dw = 0.78 * hw, H = 0.30, ryo = 0.11, ryb = 0.04, c0 = -0.51;   // front edge c0 + ryo = -0.40 = 0.10 above the brows (-0.29)
  const col = stw(c, "straw"), colS = stw(c, "strawS"), lw = Math.max(1, 0.02 * k), edge = [], dome = [], band = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI, x = R * Math.cos(a); edge.push([x, c0 + ryo * Math.sin(a) + 0.08 * (x / R) ** 2]); }
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; dome.push([dw * Math.cos(a), c0 - H * Math.pow(Math.sin(a), 0.75)]); }
  for (let i = 0; i <= 12; i++) { const b = Math.PI - (i / 12) * Math.PI; dome.push([dw * Math.cos(b), c0 + ryb * Math.sin(b)]); }
  for (let i = 0; i <= 12; i++) { const b = Math.PI - (i / 12) * Math.PI; band.push([dw * Math.cos(b), c0 + ryb * Math.sin(b) - 0.1]); }
  for (let i = 12; i >= 0; i--) { const b = Math.PI - (i / 12) * Math.PI; band.push([dw * Math.cos(b), c0 + ryb * Math.sin(b)]); }
  const es = toScreen(F, edge), ds = toScreen(F, dome), bs = toScreen(F, band);
  let s = "";
  if (!F.back && k >= 40) {   // chin string 0.012 along the head outline (ear height to under the chin), outside the face
    const hl = headLocal(F, { grow: 1.07 }), lo = hl.filter((q) => q[1] >= -0.05), sp = lo.slice().sort((p, q) => under(p) - under(q)), pts = toScreen(F, sp), w = Math.max(1.5, 0.014 * k);
    s += line(pts, INK, w + 1.6, { smooth: true }) + line(pts, stw(c, "string"), w, { smooth: true });
  }
  s += shape(smoothD(es, true, 0.4), es, col, null, k, { band: 0 });
  if (k >= 40) {   // 3 weave rings on the brim (the front half) + 10 short ticks across the rim (FABLE-CHECK 12: reads woven, not a bowler)
    for (const m of [0.6, 0.76, 0.9]) {
      const ring = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI, x = R * m * Math.cos(a); ring.push([x, c0 + ryo * m * Math.sin(a) + 0.08 * (x / R) ** 2]); }
      s += line(toScreen(F, ring), colS, Math.max(1, 0.012 * k), { smooth: true });
    }
    const at = (m, a) => { const x = R * m * Math.cos(a); return [x, c0 + ryo * m * Math.sin(a) + 0.08 * (x / R) ** 2]; };
    for (let i = 1; i <= 10; i++) { const a = (i / 11) * Math.PI; s += line(toScreen(F, [at(0.97, a), at(0.84, a)]), colS, Math.max(1, 0.014 * k)); }
  }
  s += shape(smoothD(ds, true, 0.3), ds, col, null, k, { band: 0 });
  s += `<path d="${smoothD(bs, true, 0.3)}" fill="${colS}"/>`;
  if (k >= 40) s += line(toScreen(F, [[-dw * 0.8, c0 - 0.1 - H * 0.25], [-dw * 0.5, c0 - H * 0.72], [-dw * 0.1, c0 - H * 0.9]]), mix(col, "#ffffff", 0.45), Math.max(1.5, 0.03 * k), { smooth: true });
  return s;
}
// hat on the back: disc radius 0.55 at 0.62 below the neck, crown base 0.78 head wide, top 0.26 at 0.38 out (Z toward the back, as the randoseru's)
function strawDisc(person, G, c) {
  const { R, k } = G, B = bodyFrame(R, k, person.fig.P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), hw = person.def.heads[person.id.head].w / 2;
  const Rb = 0.62, d0 = 0.62, Z0 = 0.22, dw = 0.78 * hw, H = 0.30, col = stw(c, "straw"), colS = stw(c, "strawS"), N = 28;
  const at = (X, d, Z) => B.at(d, X * cY - Z * sY), circ = (r, Z, dd = d0, m = 1) => Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI; return at(r * m * Math.cos(a), dd + r * Math.sin(a), Z); });
  const brim = poly(hull(circ(Rb, Z0)), col, colS, k, { tension: 0.3, band: 0 });
  let rings = ""; if (k >= 40) for (const m of [0.6, 0.76, 0.9]) rings += line([...circ(Rb * m, Z0), circ(Rb * m, Z0)[0]], colS, Math.max(1, 0.012 * k), { smooth: true });
  const crown = poly(hull([...circ(dw, Z0), ...circ(0.78 * dw, Z0 + H)]), col, colS, k, { tension: 0.3, band: 0 });
  let top = poly(hull(circ(0.78 * dw, Z0 + H)), col, null, k, { tension: 0.3, w: Math.max(1, 0.014 * k) });
  if (k >= 40) top += line([...circ(0.4 * dw, Z0 + H), circ(0.4 * dw, Z0 + H)[0]], colS, Math.max(1, 0.012 * k), { smooth: true });
  return cY >= 0 ? crown + brim + rings : brim + rings + crown + top;
}
function strawString(person, G, c) {   // the V on the chest: from the neck sides to a point 0.34 down the front line; masked by arms and head
  const { R, k } = G, P = person.fig.P, B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y);
  if (cY < -0.25 || k < 25) return "";
  const nw = B.wid(0.15, 0.14), V = B.at(0.34, sY * 0.26 * 0.95), L = B.at(0.0, -nw), Rr = B.at(0.0, nw), w = Math.max(1.5, 0.016 * k);
  const [mk, mid] = maskOf(armHoles(R, k, P, Math.abs(sY) < 0.3, 0.12) + headHole(person, G, c));
  return mk + `<g mask="url(#${mid})">${line([L, V, Rr], INK, w + 1.6, { smooth: false })}${line([L, V, Rr], stw(c, "string"), w, { smooth: false })}</g>`;
}
function strawHat(person, G, c) {
  const { k, R } = G; if (k < 12) return "";
  const m = hatMode(person, G); if (m === "off") return "";
  if (m === "on") return strawOn(person, G, c);
  const cY = Math.cos((R.Y ?? 0) * D2R);
  return (cY < -0.1 ? strawDisc(person, G, c) : "") + strawString(person, G, c);
}
function strawUnder(person, G, c) { const { R, k } = G; return k < 12 || hatMode(person, G) !== "back" || Math.cos((R.Y ?? 0) * D2R) < -0.1 ? "" : strawDisc(person, G, c); }

// ------------------------------------------------------------------------------------------------ plait over the near shoulder (El Silbon girl, FABLE-CHECK 12)
// plaitFront: child hair "plait" (girl-llano). In front and 3/4 views (head |yaw| <= 70, not the back) the plait hangs over the NEAR shoulder onto the chest, 1.0 hh long,
// 0.17 -> 0.11 wide, 7 chevrons (k >= 60), a gold bow (key tie, #d9a441, 0.12 hh a loop) and a tuft at its end; the stock behind-the-torso plait is switched off then
// (drawLayered hands the figure a person whose def.hair drops hair.back). Profile / back views keep the stock plait. The near shoulder is screen LEFT in front and for
// yaw > 0 (she looks to screen right), screen right for yaw < -4. pose.plait (deg) swings it. Arms and head mask it. Draws from k 25 (shapes only below k 60).
const plaitShown = (F) => !F.back && Math.abs(F.yaw) <= 70;
function plaitFront(person, G, c) {
  const { R, k, pose } = G; if (k < 25) return "";
  const F = headOf(person, G); if (!plaitShown(F)) return "";
  const P = person.fig.P, B = bodyFrame(R, k, P), sd = F.yaw < -4 ? 1 : -1, sw = (pose.plait ?? 0) * D2R, sY = Math.sin((R.Y ?? 0) * D2R);
  const rows = [[-0.04, 0.19], [0.12, 0.25], [0.34, 0.285], [0.6, 0.285], [0.82, 0.275], [1.0, 0.27]];   // [down the torso (hh), lateral offset (hh)]
  const N = 7, ctr = []; for (let i = 0; i <= N; i++) { const t = (i / N) * (rows.length - 1), j = Math.min(rows.length - 2, Math.floor(t)), u = t - j, d = lerp(rows[j][0], rows[j + 1][0], u), o = lerp(rows[j][1], rows[j + 1][1], u); ctr.push(B.at(d, sd * B.wid(o, 0.02))); }
  const L = [], Rr = [], ax = [];
  ctr.forEach((q, i) => {
    const a = ctr[Math.max(0, i - 1)], b = ctr[Math.min(N, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / m, ty = (b[1] - a[1]) / m, ang = sw * Math.pow(i / N, 1.3), cs = Math.cos(ang), sn = Math.sin(ang);
    const px = q[0], w = lerp(0.17, 0.11, i / N) / 2 * k * (i === 0 ? 0.9 : i % 2 ? 1 : 0.88), nx = -ty * cs - tx * sn, ny = tx * cs - ty * sn;
    ax.push({ p: [px, q[1]], nx, ny, w, tx, ty }); L.push([px - nx * w, q[1] - ny * w]); Rr.push([px + nx * w, q[1] + ny * w]);
  });
  const e = ax[N], tipP = [e.p[0] + e.tx * 0.08 * k, e.p[1] + e.ty * 0.08 * k], lw = Math.max(1, 0.014 * k);
  const pts = [...L, [lerp(e.p[0], tipP[0], 0.5) - e.nx * e.w * 0.6, lerp(e.p[1], tipP[1], 0.5) - e.ny * e.w * 0.6], tipP, ...Rr.slice().reverse()];
  const tuft = [[e.p[0] - e.nx * e.w * 0.9, e.p[1] - e.ny * e.w * 0.9], [tipP[0] + e.tx * 0.05 * k, tipP[1] + e.ty * 0.05 * k], [e.p[0] + e.nx * e.w * 0.9, e.p[1] + e.ny * e.w * 0.9]];
  let g = shape(smoothD(tuft, true, 0.3), tuft, c.hair, c.hairS, k, {}) + shape(smoothD(pts, true, 0.3), pts, c.hair, c.hairS, k, { band: 0.35 });
  if (k >= 60) {
    for (let i = 1; i <= N; i++) { const a = ax[i - 1], b = ax[i], m = [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2]; g += line([[m[0] - b.nx * b.w * 0.78, m[1] - b.ny * b.w * 0.78 - 0.015 * k], [b.p[0], b.p[1] + 0.02 * k * (i < N ? 1 : 0.4)], [m[0] + b.nx * b.w * 0.78, m[1] + b.ny * b.w * 0.78 - 0.015 * k]], c.hairS, lineW(k), { smooth: true }); }
    g += line([[ax[1].p[0] - ax[1].nx * ax[1].w * 0.55, ax[1].p[1] - ax[1].ny * ax[1].w * 0.55], [ax[4].p[0] - ax[4].nx * ax[4].w * 0.55, ax[4].p[1] - ax[4].ny * ax[4].w * 0.55]], c.sheen, lineW(k), { smooth: true });
  }
  // the bow at the plait end: two loops 0.12 hh long + a knot + two short tails, gold (key tie)
  const bw = 0.12 * k, tc = c.tie ?? "#d9a441", tcS = shadeOf(tc), bp = [lerp(e.p[0], tipP[0], 0.15), lerp(e.p[1], tipP[1], 0.15)], bsw = Math.max(1, 0.016 * k);
  const loop = (sg) => { const o = [bp[0] + e.nx * sg * 0.015 * k, bp[1] + e.ny * sg * 0.015 * k], f = (a, b) => [o[0] + e.nx * sg * a * k + e.tx * b * k, o[1] + e.ny * sg * a * k + e.ty * b * k]; return [f(0, 0), f(0.07, -0.05), f(bw / k, -0.035), f(bw / k, 0.035), f(0.07, 0.05)]; };
  for (const sg of [-1, 1]) { const lp = loop(sg); g += shape(smoothD(lp, true, 0.35), lp, tc, tcS, k, { band: 0.3 }); }
  for (const sg of [-1, 1]) { const t0 = [bp[0] + e.tx * 0.01 * k, bp[1] + e.ty * 0.01 * k], t1 = [t0[0] + (e.tx + sg * e.nx * 0.5) * 0.09 * k, t0[1] + (e.ty + sg * e.ny * 0.5) * 0.09 * k]; g += line([t0, t1], INK, bsw + 1.4) + line([t0, t1], tc, bsw); }
  g += ellipse(bp, 0.032 * k, 0.032 * k, tc, { stroke: INK, sw: bsw });
  const [mk, mid] = maskOf(armHoles(R, k, P, Math.abs(sY) < 0.3, 0.12) + headHole(person, G, c));
  return mk + `<g mask="url(#${mid})">${g}</g>`;
}
// drawLayered gives the figure a copy of the person whose hair has no behind-the-torso piece in the views where plaitFront draws its own
const withoutBackPlait = (person) => ({ ...person, def: { ...person.def, hair: (F, c, ctx) => { const h = person.def.hair(F, c, ctx); return plaitShown(F) ? { ...h, back: "" } : h; } } });

// ------------------------------------------------------------------------------------------------ tenugui (Jorogumo, 11 Dec 2026, K1; DESIGN 3 + I6)
// tenugui: any person (made for the man / woodcutter). A cotton towel tied round the head, knot at the back: band 0.16 hh high at the forehead (head-local y -0.35 .. -0.19, just over the brows,
// rim 0.05 wider than the skull, dips 0.03 at the front; hair shows above it), cream #efe9da / #d6cfbd (keys tenu, tenuS), two rows of indigo dots r 0.02 every 0.11 along the
// band #34466b (key tenuDot; from k 50; the rows stagger, the dots ride round with the yaw and squash at the sides), a SMALL knot 0.10 at the back (no bow), two tails 0.22 and
// 0.28 long, 0.09 wide, hanging from the knot with a +-14 deg splay. EVERY yaw: front half of the band over the head, knot + tails behind the head until they come round
// (|yaw| > ~90 they show beyond the skull; from behind they lie over the nape). Tails lag in a run: pose.lag (hh, + = screen right, tip offset; the clip feeds the 3 f lag),
// else -face side x 0.12 x pose.cloth.run. Near arms mask the band (a raised hand stays in front). Draws from k 12 (no dots below k 50).
const TENU = { tenu: "#efe9da", tenuS: "#d6cfbd", tenuDot: "#34466b" };
const tn = (c, key) => c[key] ?? TENU[key];
const TY0 = -0.35, TY1 = -0.19, TRIM = 1.05;
function tenuguiGeo(person, G) {
  const F = headOf(person, G), yaw = F.yaw * D2R, R = F.rx * TRIM, yc = (TY0 + TY1) / 2;
  const bK = -Math.PI / 2 - yaw;   // ring angle of the knot (back of the head) measured as the screen angle: x = R cos b, depth = sin b
  return { F, yaw, R, yc, bK, sK: Math.sin(bK) };
}
function tenuguiKnot(person, G, c, geo) {
  const { F, R, yc, bK } = geo, { k, pose } = G, run = clamp(pose?.cloth?.run ?? 0), lag = pose?.lag ?? -F.f * 0.12 * run;
  const kx = (R + 0.03) * Math.cos(bK), ky = yc + 0.03 * Math.sin(bK) * 0 - 0.0, col = tn(c, "tenu"), colS = tn(c, "tenuS");
  const P = (x, y) => F.p(kx + x, ky + y);
  let s = "";
  const tails = [[0.28, -13, 0.5, -0.025], [0.22, 15, 0.8, 0.025]];
  for (const [len, deg, sh, bx] of tails) {
    const a = deg * D2R, st = [0, 0.33, 0.66, 1], L = [], Rr = [];
    for (const u of st) {
      const w = lerp(0.04, 0.045, u), cx = bx + Math.sin(a) * len * u + lag * Math.pow(u, 1.5) * (1 + sh * 0.3), cy = 0.02 + Math.cos(a) * len * u;
      const wob = 0.012 * Math.sin(u * 5 + deg);
      L.push(P(cx - w + wob, cy)); Rr.push(P(cx + w + wob, cy));
    }
    const tip = Rr[3], tipL = L[3], cutY = 0.012;
    const pts = [...L, [tipL[0] + (tip[0] - tipL[0]) * 0.5, (tipL[1] + tip[1]) / 2 + cutY * k], ...Rr.slice().reverse()];
    s += shape(smoothD(pts, true, 0.2), pts, col, colS, k, { band: 0.35 });
    if (k >= 70) s += line([L[1], L[2]].map((q, i) => [q[0] + (Rr[i + 1][0] - q[0]) * 0.15, q[1]]), colS, lineW(k) * 0.8, { smooth: false });
  }
  const kn = [P(-0.055, 0), P(-0.04, -0.045), P(0.02, -0.055), P(0.055, -0.01), P(0.04, 0.045), P(-0.02, 0.055)];
  s += shape(smoothD(kn, true, 0.35), kn, col, colS, k, { band: 0.4 });
  if (k >= 70) s += line([P(-0.03, -0.01), P(0.0, 0.015), P(0.03, 0.0)], colS, lineW(k) * 0.8, { smooth: true });
  return s;
}
function tenugui(person, G, c) {
  const { k, R: B, pose } = G; if (k < 12) return "";
  const geo = tenuguiGeo(person, G), { F, R, yc } = geo, col = tn(c, "tenu"), colS = tn(c, "tenuS"), N = 28, top = [], bot = [];
  const h = (TY1 - TY0) / 2;
  for (let i = 0; i <= N; i++) { const b = (i / N) * Math.PI, y = yc + 0.03 * Math.sin(b); top.push(F.p(R * Math.cos(b), y - h)); bot.push(F.p(R * Math.cos(b), y + h)); }
  const pts = [...top, ...bot.slice().reverse()];
  let g = shape(smoothD(pts, true, 0.12), pts, col, colS, k, { band: 0.3 });
  if (k >= 50) {
    const pitch = 0.11 / R, dr = Math.max(1.2, 0.02 * k), dc = tn(c, "tenuDot");
    for (const [row, dy, off] of [[0, -0.04, 0], [1, 0.04, 0.5]]) for (let i = 0; i * pitch < 2 * Math.PI; i++) {
      const b = ((i + off) * pitch) - geo.yaw, sb = Math.sin(b); if (sb < 0.16) continue;
      const q = F.p(R * Math.cos(b), yc + 0.03 * sb + dy);
      g += ellipse(q, Math.max(0.8, dr * (0.4 + 0.6 * sb)), dr, dc);
    }
  }
  if (geo.sK > 0.0) g += tenuguiKnot(person, G, c, geo);
  const sY = Math.sin((B.Y ?? 0) * D2R), P = person.fig.P;
  const [mk, mid] = maskOf(armHoles(B, k, P, Math.abs(sY) < 0.3, 0.12));
  return mk + `<g mask="url(#${mid})">${g}</g>`;
}
function tenuguiUnder(person, G, c) {
  const { k } = G; if (k < 12) return "";
  const geo = tenuguiGeo(person, G); return geo.sK > 0.0 ? "" : tenuguiKnot(person, G, c, geo);
}


// ------------------------------------------------------------------------------------------------ The Lusca people (21 Dec 2026, B4)
// beltKnife (man palette fisher; any man): the belt knife on the wearer's RIGHT hip (pose.knifeSide -1, default; +1 = left): a dark sheath 0.85 hh long hangs from the belt
// (d 2.05), a brass guard + the handle (0.30 hh, 3 rivets) rise above it. pose.knife 1 (default) = knife in the sheath; 0 = DRAWN (sheath only, an empty dark mouth; the
// board puts the blade in the hand: beltKnifeLast().mouth = the sheath mouth in px); between = the handle + blade lifted (1 - knife) x 1.0 hh out of the sheath.
// Hidden while the right hip is on the far side in profile. From k 12. Colour keys sheath sheathS hilt blade brass (defaults below).
const KN = { sheath: "#3b2a26", sheathS: "#241915", hilt: "#6a4a34", blade: "#cfd6e6", brass: "#d9a441" };
let KNIFE_LAST = null;
export const beltKnifeLast = () => KNIFE_LAST;
function beltKnife(person, G, c) {
  KNIFE_LAST = null;
  const b = bodyBits(person, G), { R, k, B, P, cY, sY, front } = b, side = G.pose?.knifeSide ?? -1;
  if (k < 12 || -side * sY < -0.7) return "";
  const kn = clamp(G.pose?.knife ?? 1), pull = (1 - kn) * 1.0 * k, col = (key) => c[key] ?? KN[key], lw = Math.max(1.2, 0.02 * k), ink = Math.max(1.5, 0.03 * k);
  const T = ptX(b, 2.05, side * 0.52, 0.05), lean = side * 0.05 * Math.abs(cY);
  const along = (a, w) => [T[0] + lean * a * k + w * k, T[1] + a * k];   // a hh down from the belt, w hh across
  const sheath = [along(-0.01, -0.062), along(-0.01, 0.062), along(0.78, 0.036), along(0.9, 0), along(0.78, -0.036)];
  let s = shape(smoothD(sheath, true, 0.12), sheath, col("sheath"), col("sheathS"), k, { w: lw, band: 0.35 });
  s += line([along(0.04, -0.045), along(0.04, 0.045)], col("brass"), Math.max(1.5, 0.03 * k));   // the sheath's brass mouth ring
  if (kn <= 0.001) s += ellipse(along(0.0, 0), 0.04 * k, 0.012 * k, "#120c0a");
  const pl = pull / k;   // hh the knife is out
  if (kn > 0.001) {
    if (pl > 0.02) { const bl = [along(0.0 - pl, -0.032), along(0.0 - pl, 0.032), along(0.02, 0.026), along(0.02, -0.026)]; s += shape(pathD(bl), bl, col("blade"), null, k, { w: lw }); }
    const hd = [along(-pl - 0.3, -0.038), along(-pl - 0.3, 0.038), along(-pl + 0.0, 0.044), along(-pl + 0.0, -0.044)];
    s += line([along(-pl, -0.07), along(-pl, 0.07)], col("brass"), Math.max(2, 0.04 * k)) + shape(smoothD(hd, true, 0.15), hd, col("hilt"), shadeOf(col("hilt")), k, { w: lw, band: 0.35 });
    for (const d of [-0.07, -0.15, -0.23]) s += ellipse(along(-pl + d, 0), Math.max(1, 0.013 * k), Math.max(1, 0.013 * k), col("brass"));
    KNIFE_LAST = { mouth: along(0, 0), hilt: along(-pl - 0.15, 0), tip: along(0.0 + 0.9 - pl * 0, 0), out: pl };
  } else KNIFE_LAST = { mouth: along(0, 0), hilt: null, tip: null, out: 1 };
  const [mk, mid] = maskOf(armHoles(R, k, P, front, 0.18));
  return mk + `<g mask="url(#${mid})">${s}</g>`;
}

// WET (pose.wet 0..1, drawLayered): wetPerson(person, w) = a copy of the person whose cloth colours are w x 12 % darker (toward #1a1040; skin, hair, mouth, nose, blush, shoe,
// tear and brow keys are left alone), whose hair cap sits w x 0.04 hh flatter (the top points move down, all yaws), and whose colour key `wet` = String(w) lets a garment cling
// at its hem (fisherboy shorts + shirt, fisher cuffs + shirt). wetLayer = over the figure: 3 drips (pose.drip = seconds since release, each falls 1.5 hh in 0.8 s, staggered 0.12 s;
// absent = 3 beads hanging) from the hair ends / chin, and 2 skin highlights (a cheekbone dab, a stripe on the first near forearm). All seeded; nothing at pose.wet 0.
const KEEP = /^(skin|skinS|nose|shoe|shoeS|sole|hair|hairS|sheen|mouth|blush|brow|browC|tear|ankle|toeLine|iris|wet)$/;
export function wetPerson(person, w) {
  const cols = {};
  for (const [a, v] of Object.entries(person.colours)) cols[a] = !KEEP.test(a) && typeof v === "string" && v[0] === "#" ? mix(v, "#1a1040", 0.12 * w) : v;
  cols.wet = String(w);
  const hairF = person.def.hair, fl = 0.04 * w;
  const def = { ...person.def, hair: (F, c, ctx) => { const h = hairF(F, c, ctx); return h.cap ? { ...h, cap: h.cap.map((q) => [q[0], q[1] - fl * clamp(-q[1] / 0.45) * -1]) } : h; } };
  return { ...person, colours: cols, def, wetOf: person };
}
function wetLayer(person, G, c, w, pose) {
  const { R, k } = G, F = headOf(person, G), P = person.fig.P; let s = "";
  if (k < 40) return s;
  const t0 = pose.drip, vis = (q) => ({ x: q[0], y: q[1] });
  const origins = F.back ? [[-F.rx * 0.8, 0.08], [0, F.chin * F.ry * 0.55], [F.rx * 0.8, 0.08]] : [[-F.rx * 0.86 * F.cf - F.f * 0.0, 0.1], [F.fcx * 0.4, F.chin * F.ry * 0.98], [F.rx * 0.86 * F.cf, 0.1]];
  origins.forEach((o2, i) => {
    const tt = t0 == null ? 0 : (t0 - i * 0.12) / 0.8; if (tt < 0 || tt >= 1) return;
    const fall = 1.5 * tt * tt, a = tt > 0.8 ? 1 - (tt - 0.8) / 0.2 : 1, ph = o2, p = F.p(ph[0], ph[1] + fall), r = (0.03 + 0.01 * (i % 2)) * k * (0.9 + 0.2 * hash(i, 5));
    const d = `M${n(p[0])},${n(p[1] - r * 2.1)} Q${n(p[0] + r * 0.9)},${n(p[1] - r * 0.5)} ${n(p[0] + r)},${n(p[1] + r * 0.2)} Q${n(p[0])},${n(p[1] + r * 1.5)} ${n(p[0] - r)},${n(p[1] + r * 0.2)} Q${n(p[0] - r * 0.9)},${n(p[1] - r * 0.5)} ${n(p[0])},${n(p[1] - r * 2.1)} Z`;
    s += `<path d="${d}" fill="#cfe0f5" stroke="#6f8fb0" stroke-width="${n(Math.max(0.8, 0.008 * k))}" opacity="${n(a * 0.9 * Math.min(1, w * 2))}"/>`;
  });
  const hi = mix(c.skin, "#fff1dc", 0.5);
  if (!F.back && k >= 60) { const cp = F.p(F.fcx - F.f * (F.as > 0.2 ? 0.24 : -0.2) * F.cf, 0.11), rx = 0.055 * k * (1 - 0.3 * F.as); s += `<ellipse cx="${n(cp[0])}" cy="${n(cp[1])}" rx="${n(rx)}" ry="${n(0.022 * k)}" fill="${hi}" opacity="${n(0.75 * Math.min(1, w * 2))}" transform="rotate(${n(-18 + F.tilt)} ${n(cp[0])} ${n(cp[1])})"/>`; }
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((q) => q.name === "arm" + S); if (!arm || R.far(arm)) continue;
    const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, nv = [-(wr[1] - el[1]) / d, (wr[0] - el[0]) / d], off = 0.2 * P.armW * k * (nv[0] > 0 ? 1 : -1) * -1;
    s += line([[el[0] + (wr[0] - el[0]) * 0.3 + nv[0] * off, el[1] + (wr[1] - el[1]) * 0.3 + nv[1] * off], [el[0] + (wr[0] - el[0]) * 0.6 + nv[0] * off, el[1] + (wr[1] - el[1]) * 0.6 + nv[1] * off]], hi, Math.max(1.5, 0.03 * k)).replace("<path", `<path opacity="${n(0.7 * Math.min(1, w * 2))}"`);
    break;
  }
  return s;
}

function colours(person, map = {}) {
  const C = (v) => (v == null ? null : v[0] === "#" ? v : map[v] ?? v), c = Object.fromEntries(Object.entries(person.colours).map(([a, v]) => [a, C(v)]));
  for (const [a, v] of Object.entries(c)) if (/^[a-z]+$/i.test(a) && !a.endsWith("S") && c[a + "S"] == null && v?.[0] === "#") c[a + "S"] = shadeOf(v);
  return c;
}
// the layers in draw order (= the Rawhead order: freckles, spikes, the closed nightshirt, toes; wool; then the Kuchisake school look)
const under = (p) => { const a = Math.atan2(p[1], p[0]); return a < -Math.PI / 2 ? a + 2 * Math.PI : a; };   // angle round the head from the right ear under the chin to the left ear, no jump at the left ear
export const LAYERS = { freckles6: frecklesLayer, spikes: spikesLayer, nightshirtClosed, toes: toeTicks, wool, randoseru, sailorCollar, candyCheek, schoolHat, crossCollar, hairPin, beltGourd, backSword, rags, splitCorner, greenWrist, strawHat, plaitFront, shawlCross, tenugui, beltKnife, braidFront, dinoTail: dinoTailOver };
export const LAYER_ORDER = ["freckles6", "spikes", "nightshirtClosed", "toes", "wool", "randoseru", "sailorCollar", "candyCheek", "schoolHat", "crossCollar", "hairPin", "beltGourd", "backSword", "rags", "splitCorner", "greenWrist", "strawHat", "plaitFront", "shawlCross", "tenugui", "beltKnife", "braidFront", "dinoTail"];
// layers that are BEHIND the body (drawn into drawStock's o.under, between the far limbs and the body) in front / 3/4 / profile views
const LOW_K = ["randoseru", "sailorCollar", "schoolHat", "crossCollar", "hairPin", "beltGourd", "backSword", "rags", "splitCorner", "greenWrist", "strawHat", "plaitFront", "tenugui", "beltKnife", "braidFront", "dinoTail"];   // Painted Skin layers have their own k gates
export const BACK_LAYERS = { randoseru: randoseruUnder, sailorCollar: napeUnder, backSword: backSwordUnder, hairPin: hairPinUnder, strawHat: strawUnder, tenugui: tenuguiUnder, dinoTail: dinoTailUnder };
// person.layers = names from LAYERS (set by presets.mjs, or by hand: p.layers = ["toes"]); drawStock signature, logs one per figure per call
export function drawLayered(person, pose = {}, at = {}, o = {}) {
  if (person.fine == null) return drawLayered0(person, pose, at, o);
  const keep = FINE.on; FINE.on = fineOf(person.fine);   // the layers take the figure's finish too (fine.mjs)
  try { return drawLayered0(person, pose, at, o); } finally { FINE.on = keep; }
}
function drawLayered0(person, pose, at, o) {
  const wet = clamp(pose.wet ?? 0);   // The Lusca (21 Dec 2026): pose.wet 0..1 = the wet state (wetPerson + wetLayer below); 0 / absent = nothing changes
  if (wet > 0) person = wetPerson(person, wet);
  if (person.look === "fisher") return drawFisher(person, pose, at, o);   // boy-fisher / papa-fisher: their own drawing (end of this file)
  const kk = at.k ?? 100, want = LAYER_ORDER.filter((name) => person.layers?.includes(name) && (kk >= 70 || LOW_K.includes(name)));   // below k 70 only the school look (hat, pack, collar) is drawn
  if (!want.length && !(wet > 0)) return drawStock(person, pose, at, o);
  const G = geometry(person, pose, at), c = colours(person, o.map);
  const layer = want.map((name) => LAYERS[name](person, G, c)).join("") + (wet > 0 ? wetLayer(person, G, c, wet, pose) : ""), back = want.map((name) => BACK_LAYERS[name]?.(person, G, c) ?? "").join("");
  const who = want.includes("plaitFront") ? withoutBackPlait(person) : want.includes("braidFront") ? withoutBackBraid(person) : person;
  return drawStock(who, pose, at, { ...o, over: (o.over ?? "") + layer, ...(back ? { under: (o.under ?? "") + back } : {}) });
}

// ------------------------------------------------------------------------------------------------ a head on the pillow (any stock person)
const QUILT = { a: "#A8543C", b: "#C8A060", c: "#5E7A6A", shade: "#8E4632", ink: "#4A2C30" };
const QUILT_BODY = { a: "#6a4a7a", shade: "#4a3058", ink: "#2a1a30", turn: "#f4ead8", gold: "#c9a24a" };
// the sleeper's quilt lump (headInBed st.body): body coords x (hh across, the head's local x on screen) and s (0 = the quilt edge at the chin, 1 = the feet end)
const BODY_HW = [[0, 0.8], [0.07, 0.86], [0.18, 0.8], [0.32, 0.7], [0.43, 0.63], [0.53, 0.67], [0.64, 0.6], [0.77, 0.5], [0.87, 0.46], [0.95, 0.47], [1, 0.4]];
const bodyHw = (u) => { for (let i = 1; i < BODY_HW.length; i++) if (u <= BODY_HW[i][0]) { const [a, wa] = BODY_HW[i - 1], [b, wb] = BODY_HW[i]; return lerp(wa, wb, (u - a) / (b - a)); } return 0.4; };
function sleeper(F, k, ey, st, q) {
  const bo = st.body === true ? {} : st.body, N0 = F.p(0, ey), to = bo.to ? [bo.to[0] ?? bo.to.x, bo.to[1] ?? bo.to.y] : F.p(0, ey + (bo.len ?? 5.4));
  const kT = bo.kTo ?? k, ax = [to[0] - N0[0], to[1] - N0[1]], tl = F.tilt * D2R, X = [Math.cos(tl), Math.sin(tl)], side = X[1] >= 0 ? 1 : -1, [wU, wD] = bo.wide ?? [1, 0.5];
  const wx = (x) => x * (x * side > 0 ? wD : wU);   // the flank toward the mattress (screen-down side) is lower than the ridge side
  const at = (x0, u) => { const kk = lerp(k, kT, u), x = wx(x0); return [N0[0] + ax[0] * u + X[0] * x * kk, N0[1] + ax[1] * u + X[1] * x * kk]; };
  const edge = [[-0.8, 0.08], [-0.55, 0.045], [-0.25, 0.012], [0.1, -0.008], [0.45, 0.012], [0.7, 0.05], [0.82, 0.09]].map(([x, dy]) => [wx(x), ey + dy]);
  const U = Array.from({ length: 23 }, (_, i) => 0.03 + (i / 22) * 0.93);
  const cap = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI, w = bodyHw(1) * 0.98; return [-w * Math.cos(a), 0.96 + 0.04 * Math.sin(a) * 1.6]; });
  const out = [...toScreen(F, edge), ...U.map((u) => at(bodyHw(u), u)), ...cap.slice().reverse().map(([x, u]) => at(-x, Math.min(u, 1.02))), ...U.slice().reverse().map((u) => at(-bodyHw(u), u))];
  const d = smoothD(out, true, 0.18), cid = uid("qb"), ink = 2 * inkW(k);
  let s = `<path d="${d}" fill="none" stroke="${q.ink}" stroke-width="${n(ink)}" stroke-linejoin="round"/><path d="${d}" fill="${q.a}"/><clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">`;
  // the flank turned away from the light (screen-down side) in shade, a soft lit ridge along the body
  const flank = [...U.map((u) => at(side * bodyHw(u) * 1.2, u)), ...U.slice().reverse().map((u) => at(side * bodyHw(u) * 0.2, u))];
  s += `<path d="${smoothD(flank, true, 0.2)}" fill="${q.shade}" opacity="0.45"/>`;
  s += line(U.slice(2, -2).map((u) => at(-side * bodyHw(u) * 0.18, u)), "#ffffff", Math.max(2, 0.09 * k), { smooth: true }).replace("<path", '<path opacity="0.10"');
  // folds: two from the hips across the thighs, one below the knees, a crease between the legs
  const fw = Math.max(1.2, 0.022 * k), fold = (pts) => line(pts.map(([x, u]) => at(x * bodyHw(u), u)), q.shade, fw, { smooth: true });
  s += fold([[-0.85, 0.46], [-0.45, 0.55], [-0.1, 0.6]]) + fold([[0.85, 0.52], [0.4, 0.6], [0.08, 0.68]]) + fold([[-0.8, 0.74], [-0.4, 0.8], [-0.05, 0.84]]) + fold([[0, 0.66], [0.04, 0.8], [0, 0.94]]);
  s += fold([[0.8, 0.2], [0.45, 0.27], [0.15, 0.3]]);
  // 3 gold cloud scrolls (the set quilt's motif), r 0.07 hh
  for (const [x, u, sg] of [[-0.42, 0.3, 1], [0.38, 0.48, -1], [-0.3, 0.72, 1]]) {
    const c0 = at(x * bodyHw(u), u), r = 0.07 * lerp(k, kT, u), pts = Array.from({ length: 10 }, (_, i) => { const a = sg * i * 0.62, rr = r * (1 - i * 0.075); return [c0[0] + rr * Math.cos(a), c0[1] + rr * Math.sin(a)]; });
    s += line(pts, q.gold, Math.max(1, 0.016 * k), { smooth: true });
  }
  s += `</g>`;
  // the cream turn-down at the chin: 0.2 hh deep, its lower hem in shade
  const lo = edge.map(([x, y]) => [x * 1.01, y + 0.2]), band = toScreen(F, [...edge, ...lo.slice().reverse()]);
  s += `<path d="${smoothD(band, true, 0.18)}" fill="${q.turn}" stroke="${q.ink}" stroke-width="${n(ink * 0.8)}" stroke-linejoin="round"/>`;
  s += line(toScreen(F, lo.slice(1, -1)), q.shade, Math.max(1.2, 0.025 * k), { smooth: true }) + line(toScreen(F, edge.slice(1, -1).map(([x, y]) => [x, y + 0.06])), q.gold, Math.max(1, 0.014 * k), { smooth: true });
  return s;
}
export function headInBed(t, st = {}) {
  if (!st.person) throw new Error("headInBed: st.person (a makeStock / preset person) is required");
  const T = st.person, LY = T.layers ?? [], k = st.k ?? 150, dir = st.dir ?? 1, door = st.door ?? 1, q = { ...(st.body ? QUILT_BODY : QUILT), ...(st.quilt ?? {}) };
  if (st.body && st.quilt?.a && !st.quilt.shade) q.shade = mix(q.a, "#1a1040", 0.3);   // the sleeper: a board-given quilt colour brings its own shade
  const turn = Math.min(25, st.turn ?? 25), tA = st.turnAt ?? 0.3, tD = st.turnDur ?? 0.6, rise = st.rise ?? 1.6, rD = st.riseDur ?? 0.5;
  const yawU = seg(t, tA, tD), riseU = st.quiltUp != null ? clamp(st.quiltUp) : seg(t, rise, rD), fearU = seg(t, rise + 0.1, 0.15), cupU = seg(t, rise, rD);
  const lookEnd = st.look ?? door, look = lerp(0.6 * door * yawU, lookEnd, cupU);
  const blink = fearU > 0 ? 0 : [2.5, 3.9].some((b) => t >= b && t < b + 0.12) ? 1 : 0;
  let e = st.expr ?? (fearU > 0.5 ? { state: "fear", look, blink } : { state: "calm", look, blink });
  if (st.eyes) e = { ...(typeof e === "string" ? { state: e } : e), blink: st.eyes === "closed" ? 1 : 0 };
  const yaw = door * turn * yawU, breath = (st.breath ?? 0.006) * Math.sin(t * 2 * Math.PI / 3.6) * k;
  const pose = { expr: e }, c = colours(T), def = T.def, id = T.id, sp = def.faceSpec(id);
  const bt = st.body?.to, hx = st.x ?? 540, hy = st.y ?? 960, tilt = bt ? Math.atan2(-((bt[0] ?? bt.x) - hx), (bt[1] ?? bt.y) - hy) / D2R : 75 * dir;   // st.body.to: the neck points at the feet
  const R = { head: { x: hx, y: hy + breath, yaw, tilt, nod: 0 } };
  const F = headFrame(R, k, def.heads[id.head]), ex = exprOf(pose), ctx = { k, id, pose, e: ex, owner: T.owner, c, sp };
  // L1 (11 Dec 2026, Jersey Devil): the child's plait reads ctx.R.P (the stride swing) and pose.plait; in bed there are no legs, the plait lies on the pillow to
  // one side, angled st.plait deg (default -30 * dir: from the nape down the pillow, curving toward the shoulders; 0 = straight screen-down), drawn behind the head. Other hairs: untouched (no R, no hair.back drawn).
  const isPlait = id.hair === "plait";
  if (isPlait) { ctx.R = { P: {} }; pose.plait = st.plait ?? -30 * dir; }
  const hair = def.hair(F, c, ctx), P = T.fig.P;
  // neck stub toward the body (local +y), hidden under the quilt
  const nw = 0.5 * P.neckW * k, a = F.p(0, 0.3), b = F.p(0, 0.95);
  const ax = [b[0] - a[0], b[1] - a[1]], al = Math.hypot(...ax), nr = [-ax[1] / al, ax[0] / al];
  let s = (isPlait ? hair.back ?? "" : "") + `<path d="${pathD([[a[0] + nr[0] * nw, a[1] + nr[1] * nw], [b[0] + nr[0] * nw * 1.1, b[1] + nr[1] * nw * 1.1], [b[0] - nr[0] * nw * 1.1, b[1] - nr[1] * nw * 1.1], [a[0] - nr[0] * nw, a[1] - nr[1] * nw]])}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
  const hs = toScreen(F, headLocal(F)), hd = smoothD(hs, true, 0.35);
  logHead({ owner: T.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: def.heads[id.head].w * k, jaw: F.p(0, F.chin * F.ry), neckTop: a, neckBase: b, k: 1, view: "front" });
  s += shape(hd, hs, c.skin, null, k) + earSvg(F, c, sp.earFrom ?? 0.3);
  if (hair.cap) { const cl = uid("h"); s += `<clipPath id="${cl}"><path d="${hd}"/></clipPath><path d="${smoothD(toScreen(F, hair.cap), true, 0.3)}" transform="translate(0,${n(0.06 * k)})" fill="${c.skinS}" clip-path="url(#${cl})"/>`; }
  const fb = faceSvg(F, sp, { brow: c.brow ?? c.hair, mouth: c.mouth }, ex);
  s += fb.svg + (def.face(F, c, fb, ctx) ?? "") + (LY.includes("freckles6") ? freckles(F, k, fb.nodY ?? 0) : "");
  if (hair.cap) { const sc = toScreen(F, hair.cap); s += shape(smoothD(sc, true, 0.3), sc, c[hair.fill ?? "hair"], c[hair.shade ?? "hairS"], k, { band: 0.3 }); }
  s += (hair.front ?? "") + (LY.includes("spikes") ? spikes(F, c, k) : "");
  // the quilt collar: edge at local y e0 -> e1 (nose line = 0.1 hh under the eye centres), in the head's rolled frame
  const eyeY = fb.ey, e0 = 0.62, e1 = eyeY + 0.1, ey = lerp(e0, e1, riseU), fx = 0;   // collar centred on the head (not the yaw-shifted face centre)
  const edge = [[-1.0, 0.1], [-0.68, 0.06], [-0.3, 0.015], [0.1, -0.01], [0.5, 0.015], [0.85, 0.06], [1.0, 0.1]].map(([x, dy]) => [fx + x, ey + dy]);
  const wrap = st.cover === false ? [] : [[fx + 1.0, 1.1], [fx + 0.75, 1.4], [fx - 0.75, 1.4], [fx - 1.0, 1.1]];
  if (st.body) s += sleeper(F, k, ey, st, q);   // L1: the sleeper's quilt lump, no patchwork collar, no knuckles
  else if (st.cover !== false) {
    const body = [...edge, ...wrap], sc = toScreen(F, body), d = smoothD(sc, true, 0.18), cid = uid("qc");
    s += `<path d="${d}" fill="none" stroke="${q.ink}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${d}" fill="${q.a}"/><clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">`;
    const cols = [q.a, q.b, q.c], P0 = 0.42;
    for (let i = -3; i < 3; i++) for (let j = -1; j < 4; j++) {
      const x0 = fx + (i + 0.5) * P0, y0 = ey - 0.2 + j * P0, v = (i * 7 + j * 3 + 21) % 3, p4 = toScreen(F, [[x0, y0], [x0 + P0, y0], [x0 + P0, y0 + P0], [x0, y0 + P0]]);
      if (v) s += `<path d="${pathD(p4)}" fill="${cols[v]}"/>`;
      s += `<path d="${pathD(p4)}" fill="none" stroke="${q.shade}" stroke-width="${n(Math.max(1, 0.014 * k))}"/>`;
    }
    s += `<path d="${pathD(toScreen(F, [[fx - 1.0, ey + 0.4], [fx + 1.0, ey + 0.4], [fx + 1.0, 3], [fx - 1.0, 3]]))}" fill="${q.shade}" opacity="0.22"/></g>`;
    s += line(toScreen(F, edge.slice(1, -1)), q.shade, Math.max(1.5, 0.03 * k), { smooth: true });   // a darker rolled hem
  }
  // st.arm (K3, 11 Dec 2026, Jersey Devil): one arm rises from under the quilt toward a point and goes back (Mother's hand toward the window). st.arm = { to: [x, y] px (the wrist's
  // target, the hand stops at 0.97 of the arm), side: +1 | -1 (head-local x side the arm is on; default -dir, the side away from the chin), t0: 2 (s), up: 1.2, hold: 1, down: 1.2,
  // u: 0..1 (a fixed progress, replaces the timeline), sleeve: hex (default the person's blouse / main / top) }. 2D FK from a shoulder under the quilt (0.9 hh past the chin on the neck
  // axis) to a rest wrist on the quilt edge; the elbow bends away from the head (never over the face); mitten "open" (palm toward the target); the knuckle bump on that side is dropped while the arm is up.
  // Logs its own arm + hand (armcheck / handcheck). Nothing is drawn at progress 0: earlier videos draw byte for byte the same.
  const armSide = st.arm ? (st.arm.side ?? -dir) : 0, armU = st.arm ? st.arm.u ?? ease((t - (st.arm.t0 ?? 2)) / (st.arm.up ?? 1.2)) * (1 - ease((t - ((st.arm.t0 ?? 2) + (st.arm.up ?? 1.2) + (st.arm.hold ?? 1))) / (st.arm.down ?? 1.2))) : 0, armOn = armU > 0.01;
  if (armOn && !st.body) {
    const a = st.arm, S0 = F.p(armSide * 0.8, ey + 0.9), W0 = F.p(armSide * 0.55, ey + 0.4), ua = P.ua * k, fa = P.fa * k, aw = P.armW * k, e = ease(armU);
    let W = [lerp(W0[0], a.to[0], e), lerp(W0[1], a.to[1], e) - 0.25 * k * Math.sin(Math.PI * e)];
    const dv = [W[0] - S0[0], W[1] - S0[1]], dl = Math.hypot(...dv) || 1, cap = (a.reach ?? 0.95) * (ua + fa);
    if (dl > cap) W = [S0[0] + dv[0] * cap / dl, S0[1] + dv[1] * cap / dl];
    const d1 = Math.hypot(W[0] - S0[0], W[1] - S0[1]) || 1, a1 = (ua * ua - fa * fa + d1 * d1) / (2 * d1), h = Math.sqrt(Math.max(0, ua * ua - a1 * a1)), ux = [(W[0] - S0[0]) / d1, (W[1] - S0[1]) / d1], nx = [-ux[1], ux[0]];
    const out = [S0[0] - F.x + 0.01, S0[1] - F.y + 0.3 * k], tv = [a.to[0] - S0[0], a.to[1] - S0[1]], tl = Math.hypot(...tv) || 1, sgn = (-tv[1] / tl) * out[0] + (tv[0] / tl) * out[1] >= 0 ? 1 : -1,   // the bend side is fixed by the FINAL line, so it never flips on the way
     E = [S0[0] + ux[0] * a1 + nx[0] * h * sgn, S0[1] + ux[1] * a1 + nx[1] * h * sgn];
    const sl = a.sleeve ?? c.blouse ?? c.main ?? c.top ?? "#e8dfc8", slS = a.sleeve ? shadeOf(a.sleeve) : c.blouseS ?? c.mainS ?? c.topS ?? shadeOf(sl), Wm = [E[0] + (W[0] - E[0]) * 0.98, E[1] + (W[1] - E[1]) * 0.98];
    const mt = mitten(E, W, P.hand * k, "open", armSide >= 0 ? 1 : -1), own = `${T.owner}.${armSide >= 0 ? "L" : "R"}`;
    s += tube([E, W], [aw * 0.9, aw * 0.8], c.skin, c.skinS, k) + tube([S0, E, Wm], [aw * 1.15, aw * 1.12, aw * 1.1], sl, slS, k) + drawMitten(mt, c.skin, c.skinS, k);
    logArm({ owner: own, shoulder: S0, elbow: E, wrist: W, k: 1, headH: k, headW: def.heads[id.head].w * k, handLen: P.hand * k, sleeveW: aw * 1.15, cuff: Wm, glove: W, midX: F.x, under: false });
    logHand({ owner: own, wrist: W, tip: mt.tip, grip: mt.grip, pose: "open", k: 1, headH: k, arm: true });
  }
  // two knuckle bumps under the cloth, riding the edge (no arms): rounded, a crease between
  if (!st.body) for (const sd of [-1, 1]) {
    if (armOn && sd === armSide) continue;
    const cx = fx + sd * 0.42, cy = ey + 0.05, bump = toScreen(F, [[cx - 0.17, cy + 0.06], [cx - 0.15, cy - 0.04], [cx - 0.05, cy - 0.1], [cx + 0.07, cy - 0.1], [cx + 0.16, cy - 0.04], [cx + 0.18, cy + 0.06]]);
    const bd = smoothD(bump, true, 0.4);
    s += `<path d="${bd}" fill="none" stroke="${q.ink}" stroke-width="${n(2 * inkW(k) * 0.8)}" stroke-linejoin="round"/><path d="${bd}" fill="${q.a}"/>`;
    s += line(toScreen(F, [[cx - 0.04, cy - 0.08], [cx - 0.03, cy + 0.04]]), q.shade, lineW(k)) + line(toScreen(F, [[cx + 0.07, cy - 0.07], [cx + 0.07, cy + 0.04]]), q.shade, lineW(k));
    s += line(toScreen(F, [[cx - 0.14, cy + 0.06], [cx + 0.17, cy + 0.06]]), q.shade, Math.max(1, 0.02 * k));
  }
  return s;
}

// ================================================================ The Lusca people, look 2 (F1a, 21 Dec 2026): drawFisher = the whole drawing of preset boy-fisher / papa-fisher
// drawLayered sends a person with look "fisher" here (presets.mjs sets it; preset(name, { look: "stock" }) = the B4 drawing). Same skeleton, joints, logs and signature as drawStock;
// every other stock person never enters this code. One head model for every yaw: hairline, ears, beard and features sit on a turning head (longitude + height), so front, 3/4, side
// and back are one drawing. Limbs are light tubes (about 10 nodes an edge). Units hh (k px); the head block has its own scale (boy 0.78, same neck joint).
//   pose.farArm   "back" (default) the far arm is behind the trunk; its forearm + hand come in front only when the hand is held before the body | "front" the whole arm in front
//                 (also person.farArm, or preset(name, { farArm })). From |yaw| 14 deg on; a front view draws both arms in front, outside the trunk.
//   seated        automatic from the solved pose (thigh pointing at the camera): two thighs coming forward, hem, knee, shins, toes to the camera, contact shadow (pose.shadow false = none)
//   feet          bare, 5 toes from k 90; colour keys shoe / shoeS (skin), toeLine
//   faces         calm look wonder fear held tearful smile shout(scream) talk tender; brows never make a V (`stern` = level and low: effort, not anger)
//   pose.wet      flatter hair, darker clinging cloth, ONE drip from the chin (from behind: the hair at the nape) (pose.drip = s since release, falls 1.5 hh in 0.8 s; absent = it hangs)
const smooth01 = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const tab = (T, v) => { for (let i = 1; i < T.length; i++) if (v <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
const FISH = {
  boy: { hs: 0.78, eyeY: 0.0, eyeX: 0.172, eyeR: 0.36, ew: 0.2, top: 0.071, bot: 0.056, iris: 0.069, lid: 0.025, browY: 0.15, browW: 0.026, browL: 0.09, noseY: 0.135, noseW: 0.036, my: 0.29, mw: 0.075,
    front: [[0, -0.5], [0.2, -0.472], [0.345, -0.38], [0.425, -0.24], [0.445, -0.08], [0.432, 0.06], [0.4, 0.18], [0.335, 0.29], [0.24, 0.38], [0.125, 0.44], [0, 0.458]],
    side: [[0, -0.5], [0.2, -0.46], [0.345, -0.36], [0.415, -0.22], [0.418, -0.1], [0.392, -0.01], [0.43, 0.06], [0.488, 0.125], [0.47, 0.165], [0.415, 0.185], [0.43, 0.235], [0.436, 0.262], [0.415, 0.288], [0.425, 0.315], [0.41, 0.35], [0.378, 0.375], [0.382, 0.41], [0.345, 0.452], [0.24, 0.455], [0.08, 0.38], [-0.08, 0.29], [-0.25, 0.27], [-0.38, 0.17], [-0.46, 0.0], [-0.48, -0.16], [-0.42, -0.34], [-0.26, -0.46]],
    hair: [[0, -0.31], [25, -0.32], [48, -0.27], [62, -0.18], [72, -0.06], [79, 0.0], [86, -0.07], [98, -0.1], [110, 0.03], [124, 0.13], [150, 0.17], [180, 0.18]], vol: 0.075, lobes: 13, amp: 0.045, hl: 0.022,
    ear: [96, 0.035, 0.085, 0.105], backLift: 0.2, neck: 0.25 },
  papa: { hs: 1, eyeY: -0.045, eyeX: 0.152, eyeR: 0.325, ew: 0.155, top: 0.045, bot: 0.036, iris: 0.044, lid: 0.026, browY: 0.105, browW: 0.042, browL: 0.095, noseY: 0.125, noseW: 0.044, my: 0.28, mw: 0.075,
    front: [[0, -0.5], [0.19, -0.472], [0.315, -0.385], [0.378, -0.25], [0.388, -0.08], [0.378, 0.08], [0.362, 0.22], [0.325, 0.35], [0.24, 0.462], [0.125, 0.52], [0, 0.53]],
    side: [[0, -0.5], [0.19, -0.46], [0.325, -0.37], [0.378, -0.24], [0.392, -0.13], [0.36, -0.05], [0.4, 0.03], [0.462, 0.115], [0.445, 0.155], [0.388, 0.175], [0.395, 0.23], [0.402, 0.258], [0.382, 0.285], [0.394, 0.31], [0.38, 0.35], [0.362, 0.385], [0.378, 0.45], [0.345, 0.52], [0.24, 0.53], [0.06, 0.44], [-0.1, 0.34], [-0.25, 0.3], [-0.37, 0.18], [-0.44, 0.0], [-0.46, -0.16], [-0.4, -0.34], [-0.24, -0.46]],
    hair: [[0, -0.33], [22, -0.34], [42, -0.31], [52, -0.24], [62, -0.21], [72, -0.1], [78, 0.0], [84, -0.02], [90, -0.12], [100, -0.12], [112, 0.02], [126, 0.13], [150, 0.17], [180, 0.18]], vol: 0.06, lobes: 17, amp: 0.034, hl: 0.012,
    ear: [96, 0.03, 0.075, 0.1], backLift: 0.22, neck: 0.36 },
};
const polar = (pts) => pts.map((p) => [Math.atan2(p[1], p[0]), Math.hypot(p[0], p[1])]).sort((a, b) => a[0] - b[0]);
const radAt = (Q, a) => { const T = 2 * Math.PI; let i = Q.findIndex((q) => q[0] >= a); let q1, q0; if (i <= 0) { q0 = Q.at(-1); q1 = Q[0]; const lo = i === 0 ? q0[0] - T : q0[0], hi = i === 0 ? q1[0] : q1[0] + T; return lerp(q0[1], q1[1], (a - lo) / (hi - lo)); } q0 = Q[i - 1]; q1 = Q[i]; return lerp(q0[1], q1[1], (a - q0[0]) / (q1[0] - q0[0])); };
for (const D of Object.values(FISH)) { D.fp = polar([...D.front, ...D.front.slice(1, -1).map((q) => [-q[0], q[1]])]); D.sp = polar(D.side); D.spL = polar(D.side.map((q) => [-q[0], q[1]])); }
const FISH_ANG = (() => { const o = []; for (let a = -180; a < 180;) { o.push(a); a += 9; } return o; })(), FISH_FINE = [-26, -14, -6, 0, 5, 10, 14, 18, 22, 26, 30, 33, 36, 40, 44, 48, 54, 62, 72, 84, 96, 110, 126, 142, 158, 172, -170, -155, -140, -125, -110, -95, -80, -65, -52, -39].sort((a, b) => a - b);

// the head model at a yaw: contour points (local hh), width at a height, the place of a longitude on the skull
function fisherHeadModel(D, F, o = {}) {
  const yaw = F.yaw, ay = Math.abs(yaw), f = yaw < 0 ? -1 : 1, yf = f * (ay - 8 * Math.sin(2 * ay * D2R)), as = Math.abs(Math.sin(yaw * D2R)), cy = Math.cos(yaw * D2R);
  const w = smooth01((as - 0.45) / 0.5) * smooth01((cy + 0.45) / 0.4), bk = smooth01((-cy - 0.25) / 0.45), S = f > 0 ? D.sp : D.spL, dirs = w > 0.12 ? (f > 0 ? FISH_FINE : FISH_FINE.map((a) => (a > 0 ? 180 - a : -180 - a)).sort((a, b) => a - b)) : FISH_ANG;
  const rad = (a) => { let r = radAt(D.fp, a); if (w > 0) r = lerp(r, radAt(S, a), w); if (o.puff) { const y = Math.sin(a) * r; r *= 1 + o.puff * Math.exp(-(((y - 0.24) / 0.13) ** 2)) * Math.min(1, 1.6 * Math.abs(Math.cos(a))); } return r; };
  const chinX = f * 0.045 * Math.max(0, Math.sin(2 * ay * D2R)) * (1 - w);
  const pt = (a, g = 0) => { const r = rad(a) + g, y = Math.sin(a) * r; return [Math.cos(a) * r + chinX * smooth01((y - 0.05) / 0.4), y > 0 ? y * (1 - D.backLift * bk) : y]; };
  const pts = dirs.map((d) => pt(d * D2R));
  const span = (y) => { let a = Infinity, b = -Infinity; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); a = Math.min(a, x); b = Math.max(b, x); } } return a < b ? [a, b] : [-0.1, 0.1]; };
  const on = (lon, y) => { const [a, b] = span(y), t = (yf + lon) * D2R; return [(a + b) / 2 + (b - a) / 2 * Math.sin(t), y, Math.cos(t)]; };
  return { yaw, yf, as, cy, f, w, bk, pt, pts, span, on, back: ay > 105 };
}
const FACES2 = {   // open = lids, iris = iris scale, idy = iris offset, lift / inn / out = brow, m = mouth
  calm: { open: 1, iris: 1, lift: 0, inn: 0.004, out: 0.008, m: "calm" }, wonder: { open: 1.2, iris: 1, lift: 0.032, inn: 0.012, out: 0.004, m: "part" }, look: { open: 1.04, iris: 1, lift: 0.008, inn: 0.006, out: 0.008, m: "calm" },
  fear: { open: 1.55, iris: 0.8, lift: 0.04, inn: 0.05, out: 0.004, m: "fear" }, held: { open: 1.55, iris: 0.86, idy: 0.012, lift: 0.036, inn: 0.04, out: 0.006, m: "held" }, tearful: { open: 0.96, iris: 1, lift: 0.012, inn: 0.058, out: 0.014, m: "sad" },
  smile: { open: 0.92, iris: 1, lift: 0.016, inn: 0, out: 0.01, m: "smile" }, scream: { open: 1.5, iris: 0.82, lift: 0.042, inn: 0.052, out: 0.004, m: "shout" }, talk: { open: 1, iris: 1, lift: 0.008, inn: 0.008, out: 0.008, m: "calm" },
  tender: { open: 0.86, iris: 1, lift: 0.006, inn: 0.044, out: 0.018, m: "tender" }, stern: { open: 0.86, iris: 1, lift: -0.016, inn: 0, out: 0.004, m: "held" }, lookUp: { open: 1.12, iris: 1, lift: 0.02, inn: 0.01, out: 0.006, m: "calm" },
};
function fisherFace(D, H, F, c, e, gs, nod, papa) {
  const k = F.k, X = FACES2[gs] ?? FACES2[e.state] ?? (e.scream ? FACES2.scream : e.fear ? FACES2.fear : FACES2.calm), P = (x, y) => F.p(x, y + nod), pr = (q) => `${n(q[0])},${n(q[1])}`, lineC = c.nose ?? c.skinS; let s = "";
  const rad = (D3) => D3 * D2R, up = e.up * 0.02, talk = e.talk > 0.05 && (!e.fear || e.cry) ? clamp(e.talk) : 0;
  for (const side of [-1, 1]) {
    const lon = Math.asin(D.eyeX / D.eyeR) / D2R * side, t = rad(H.yf + lon), cs = Math.cos(t); if (cs < 0.16) continue;
    const x = D.eyeR * Math.sin(t), w = D.ew * (0.22 + 0.78 * Math.min(1, cs / Math.cos(rad(lon)))) * (H.w > 0.5 ? 0.92 : 1), y0 = D.eyeY, I = [x - side * w / 2, y0 + 0.012], O = [x + side * w / 2, y0 - 0.004];
    const op = clamp(1 - e.blink) * X.open, hT = lerp(-D.bot * 0.75, D.top * X.open, clamp(1 - e.blink)), hB = D.bot * (X.open > 1.3 ? 1.25 : 1), lw = Math.max(1.2, D.lid * k);
    const cv = (h) => [[I[0] + side * w * 0.2, y0 - h * 1.36], [O[0] - side * w * 0.26, y0 - h * 1.36]], U = cv(hT), L = cv(-hB);
    const upD = `C${pr(P(...U[0]))} ${pr(P(...U[1]))} ${pr(P(...O))}`;
    if (op < 0.14) s += `<path d="M${pr(P(...I))} C${pr(P(...L[0].map((v, i) => (i ? v - 0.012 : v))))} ${pr(P(...L[1].map((v, i) => (i ? v - 0.012 : v))))} ${pr(P(...O))}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
    else {
      const d = `M${pr(P(...I))} ${upD} C${pr(P(...L[1]))} ${pr(P(...L[0]))} ${pr(P(...I))}Z`, id = uid("fe"), r = D.iris * X.iris, fx = Math.max(0.5, w / D.ew), ic = [x + e.look * 0.26 * w + H.f * 0.0, y0 + 0.004 + (X.idy ?? 0) - up], cc = P(...ic);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#efe8de"/><g clip-path="url(#${id})">` + ellipse(cc, r * fx * k, r * k, c.iris ?? "#33201a") + ellipse(cc, r * 0.5 * fx * k, r * 0.5 * k, "#0f0a10") +
        ellipse(P(ic[0] - 0.36 * r * fx, ic[1] - 0.4 * r), Math.max(0.9, 0.24 * r * k), Math.max(0.9, 0.26 * r * k), "#fff") + `</g>`;
      if (k >= 60) s += `<path d="M${pr(P(...I))} C${pr(P(...L[0]))} ${pr(P(...L[1]))} ${pr(P(...O))}" fill="none" stroke="${lineC}" stroke-width="${n(Math.max(0.8, 0.012 * k))}"/>`;
      s += `<path d="M${pr(P(...I))} ${upD}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
      if (gs === "tearful" || e.tearful) s += line([P(x - 0.32 * w, y0 + hB * 0.72), P(x, y0 + hB * 0.94), P(x + 0.32 * w, y0 + hB * 0.72)], "#cfe0ee", Math.max(1, 0.016 * k), { smooth: true });
      if (papa && k >= 90) s += line([P(I[0] + side * 0.01, y0 + 0.066), P(x, y0 + 0.088), P(O[0] - side * 0.02, y0 + 0.07)], c.skinS, Math.max(1, 0.013 * k), { smooth: true });   // tired: one line under the eye
    }
    // brow: inner end up or level; a tapered two-stroke arch
    const bl = D.browL * (w / D.ew), by = y0 - D.browY - X.lift - up * 0.5, bi = [x - side * (bl + 0.004), by - X.inn], bo = [x + side * bl * 1.08, by + X.out], bm = [x + side * 0.012, by - 0.018 - X.inn * 0.4], bw = D.browW, lim = H.span(bo[1]), xo = clamp(bo[0], lim[0] + 0.012, lim[1] - 0.012);
    const B2 = [[bi[0], bi[1] - bw * 0.42], [bm[0], bm[1] - bw * 0.5], [xo, bo[1]], [bm[0], bm[1] + bw * 0.5], [bi[0], bi[1] + bw * 0.5]].map((q) => P(...q));
    s += `<path d="${smoothD(B2, true, 0.42)}" fill="${c.brow ?? c.hair}" stroke="${c.brow ?? c.hair}" stroke-width="${n(Math.max(0.8, 0.008 * k))}" stroke-linejoin="round"/>`;
  }
  // nose
  if (k >= 45) {
    const nx = 0.4 * Math.sin(rad(H.yf)), nw = D.noseW, ny = D.noseY, lw = Math.max(1, 0.017 * k), f = H.as < 0.05 ? 1 : H.f;
    if (H.w < 0.6) { s += line([P(nx - f * nw * 0.95, ny + 0.008), P(nx - f * nw * 0.35, ny + 0.034), P(nx + f * nw * 0.4, ny + 0.034), P(nx + f * nw, ny + 0.004), P(nx + f * nw * 0.72, ny - 0.03)], lineC, lw, { smooth: true }); if (H.as > 0.2) s += line([P(nx + f * nw * 0.72, ny - 0.03), P(nx + f * nw * 0.1, ny - 0.1), P(nx - f * 0.006, ny - 0.155)], lineC, lw * 0.85, { smooth: true }); }
    else s += line([P(H.f * 0.385, ny - 0.008), P(H.f * 0.368, ny + 0.022), P(H.f * 0.392, ny + 0.034)], lineC, lw, { smooth: true });
  }
  // mouth: corners a (screen left) and b, m = the middle
  const mc = lerp(0.33, 0.372, H.w) * Math.sin(rad(H.yf)), mw = D.mw * (1 - 0.42 * H.as), my = D.my, lw = Math.max(1.3, 0.024 * k), kind = talk ? "talk" : e.whistle ? "part" : X.m, M = (u, y) => P(mc + u * mw, my + y);
  const q2 = (u, ya, ym, yb = ya) => `<path d="M${pr(M(-u, ya))} Q${pr(M(0, ym))} ${pr(M(u, yb))}" fill="none" stroke="${c.mouth}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  const hole = (u, t, b) => { const p = [M(-u, b * 0.22), M(-u * 0.62, -t), M(0, -t * 1.15), M(u * 0.62, -t), M(u, b * 0.22), M(u * 0.72, b * 0.76), M(0, b), M(-u * 0.72, b * 0.76)], d = smoothD(p, true, 0.55); return `<path d="${d}" fill="#3f1c24" stroke="${c.mouth}" stroke-width="${n(lw * 0.8)}" stroke-linejoin="round"/>` + (b > 0.05 && k >= 60 ? ellipse(M(0, b * 0.72), mw * u * 0.45 * k, b * 0.2 * k, "#8e4a4c") : ""); };
  const lip = (y, u = 0.45) => (k >= 60 ? line([M(-u, y), M(0, y + 0.012), M(u, y)], lineC, Math.max(0.9, 0.013 * k), { smooth: true, op: 0.8 }) : "");
  if (talk && e.cry) {   // cry: a shouting mouth that follows the words, wide open on the loud ones
    const u = 1.12 - 0.12 * talk, t = 0.014 + 0.03 * talk, b = 0.045 + 0.1 * talk; s += hole(u, t, b);
  } else if (kind === "talk") s += hole(0.95 - 0.15 * talk, 0.008 + 0.012 * talk, 0.03 + 0.075 * talk);
  else if (kind === "shout") s += hole(0.92, 0.04, 0.125);
  else if (kind === "fear") s += hole(0.62, 0.016, 0.046);
  else if (kind === "part") s += hole(0.62, 0.01, 0.034);
  else if (kind === "held") s += line([M(-1.12, 0.006), M(-0.5, -0.003), M(0.4, 0.001), M(1.12, 0.004)], c.mouth, lw * 1.25, { smooth: true }) + lip(0.036, 0.62);
  else if (kind === "sad") s += q2(0.72, 0.014, -0.018) + lip(0.04);
  else if (kind === "smile") s += q2(1.12, -0.02, 0.048) + lip(0.052);
  else if (kind === "tender") s += q2(0.95, -0.01, 0.026) + lip(0.045);
  else s += q2(0.9, -0.004, 0.016) + lip(0.042);
  return s;
}
// the head: returns { base (limb ears, skull, face, beard), hair (cap + near ears), low (skull base point px), neckW }
function fisherHead(D, F, c, e, gs, papa, wet, bandK) {
  const H = fisherHeadModel(D, F, { puff: gs === "held" ? 0.06 : 0 }), k = F.k, nod = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (e.up ?? 0) * 0.05, iw = inkW(bandK), S = (q) => F.p(q[0], q[1]);
  const hs = H.pts.map(S), hd = smoothD(hs, true, 0.5);
  let base = "", hair = "", near = "";
  for (const side of [-1, 1]) {
    const [lon, ey, ew, eh] = D.ear, t = (H.yf + side * lon) * D2R, cz = Math.cos(t), sn = Math.sin(t), lim = H.back || cz < 0.13; if (cz < -0.5) continue;
    const [a, b] = H.span(ey), sx = sgn(sn), wE = ew * (lim ? 0.85 : 0.6 + 0.4 * cz), cx = lim ? (sx > 0 ? b : a) + sx * 0.012 : (a + b) / 2 + (b - a) / 2 * sn * 0.96, bk = lim ? sx : -H.f, y = ey - nod * 0.5;   // bk = the ear's rim side on screen
    const p = [[-0.45, -0.35], [-0.1, -0.92], [0.5, -0.98], [0.98, -0.5], [0.92, 0.1], [0.5, 0.55], [0.12, 1.0], [-0.35, 0.72]].map((q) => F.p(cx + bk * q[0] * wE * (lim ? 1 : 0.8), y + q[1] * eh)), d = smoothD(p, true, 0.5);
    const inn = line([[-0.05, -0.5], [0.45, -0.6], [0.6, -0.1], [0.2, 0.25]].map((q) => F.p(cx + bk * q[0] * wE * (lim ? 1 : 0.8), y + q[1] * eh)), c.skinS, Math.max(1, 0.02 * k), { smooth: true });
    const ear = inkFill(d, c.skin, iw * 0.8) + (k >= 40 ? inn : "");
    if (lim) base += ear; else near += ear;
  }
  base += inkFill(hd, c.skin, iw);
  // the shade: one crescent on the screen-right cheek and jaw
  if (!H.back) {
    const g = 1 - 0.45 * H.w * (H.f > 0 ? 1 : 0), o1 = [], i1 = [];
    for (let a = -50; a <= 84; a += 12) { const p = H.pt(a * D2R, -0.002), u = Math.sin((a + 50) / 134 * Math.PI) ** 0.7; o1.push(p); i1.push([p[0] - 0.115 * g * u * Math.max(0.35, Math.cos(a * D2R)), p[1] - 0.05 * u * Math.max(0, Math.sin(a * D2R))]); }
    base += `<path d="${smoothD([...o1, ...i1.reverse()].map(S), true, 0.4)}" fill="${c.skinS}"/>`;
  }
  // hairline round the skull, limb to limb
  const HL = (lon) => { let a = Math.abs(((lon + 540) % 360) - 180); return tab(D.hair, a) + nod * (a < 90 ? 1 - a / 90 : -(a - 90) / 180); }, lR = 90 - H.yf, lL = -90 - H.yf, hl = [];
  const step = 8; for (let i = 0, l = lL; l <= lR + 0.01; l += 180 / Math.round(180 / step), i++) { const a = Math.abs(((l + 540) % 360) - 180), y = HL(l) + (a < 58 || a > 120 ? (i % 2 ? -D.hl : D.hl) : 0); hl.push([...H.on(l, y).slice(0, 2)]); }
  // outer edge: scallops on the contour grown by vol (flatter when wet)
  const vol = D.vol * (1 - 0.45 * wet), amp = D.amp * (1 - 0.35 * wet), yR = HL(lR), yL = HL(lL), a0 = Math.atan2(yL, H.span(yL)[0]), a1 = Math.atan2(yR, H.span(yR)[1]), A0 = a0 > 0 ? a0 : a0 + 2 * Math.PI, A1 = a1 + 2 * Math.PI, out = [], N = D.lobes * 3;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = lerp(A0, A1, u), li = Math.floor(u * D.lobes - 1e-9), ph = u * D.lobes - Math.max(0, li), g = vol * Math.min(1, 0.35 + 5 * Math.min(u, 1 - u)) + amp * (0.75 + 0.5 * hash(li, papa ? 7 : 3)) * Math.sqrt(Math.max(0, Math.sin(Math.PI * clamp(ph))));
    let an = a > Math.PI ? a - 2 * Math.PI : a; out.push(H.pt(an, g));
  }
  const hp = [...out, ...hl.slice().reverse()].map(S), dh = smoothD(hp, true, 0.42);
  if (!H.back) base += `<path d="${smoothD([...hl.map((q) => [q[0] * 0.985, q[1] - 0.03]), ...hl.slice().reverse().map((q) => [q[0] * 0.985, q[1] + 0.036])].map(S), true, 0.35)}" fill="${c.skinS}"/>`;   // the hair's shadow on the skin
  hair += inkFill(dh, c.hair, iw * 0.8);
  if (k >= 40) {
    const lon = papa ? [[-60, 58], [-10, 66], [35, 60], [75, 40], [120, 52], [175, 40], [-110, 40], [-150, 62], [150, 10], [-160, 8]] : [[-52, 50], [-12, 62], [30, 54], [66, 34], [110, 52], [160, 34], [-95, 34], [-140, 56], [145, 4], [-150, 6], [180, 60]], rr = papa ? 0.042 : 0.056;
    lon.forEach(([lo, la], j) => { const t = (lo + H.yf) * D2R, cz = Math.cos(t); if (cz < 0.3) return; const X = 0.47 * Math.cos(la * D2R) * Math.sin(t), Y = -0.56 * Math.sin(la * D2R) + 0.03, r = rr * (0.85 + 0.3 * hash(j, 9)), a0 = 180 + 60 * hash(j, 4), p = []; for (let i = 0; i <= 4; i++) { const a = (a0 + i * 50) * D2R; p.push(F.p(X + r * Math.cos(a) * (0.4 + 0.6 * cz), Y + r * Math.sin(a))); } hair += line(p, c.sheen, Math.max(1.1, 0.018 * k), { smooth: true }); });
  }
  if (!H.back) {
    if (papa) base += fisherBeard(D, H, F, c, nod, k, S);
    base += fisherFace(D, H, F, c, e, gs, nod, papa);
  }
  return { H, base, hair: hair + near, hd };
}
// Papa's beard (DN P3): short and boxed: a thin sideburn from the hair, a band 0.12 hh deep on the lower jaw, cheeks free, a goatee joined to a slim moustache; the lips stay skin
function fisherBeard(D, H, F, c, nod, k, S) {
  const E = [[82, -0.03], [74, 0.07], [68, 0.2], [58, 0.3], [42, 0.362], [27, 0.372], [18, 0.345], [9, 0.352], [0, 0.362]], up = [];
  for (const [l, y] of E) up.push([l, y]); for (const [l, y] of E.slice(0, -1).reverse()) up.push([-l, y]);
  const vis = up.map(([l, y]) => ({ l, q: H.on(l, y + nod * Math.cos(l * D2R) * 0.8), cz: Math.cos((H.yf + l) * D2R) })).filter((v) => v.cz > 0.02); if (vis.length < 2) return "";
  vis.sort((a, b) => a.l - b.l);   // screen left -> right
  const L = vis[0].q, R = vis.at(-1).q, edge = vis.map((v) => v.q.slice(0, 2)), eL = H.span(L[1])[0], eR = H.span(R[1])[1], fullL = (vis[0].l > -80), fullR = vis.at(-1).l < 80;
  if (fullL) edge.unshift([eL, L[1]]); if (fullR) edge.push([eR, R[1]]);
  // down the jaw from the right end of the edge to the left end, along the contour grown a little
  const aR = Math.atan2(edge.at(-1)[1], edge.at(-1)[0]), aL = Math.atan2(edge[0][1], edge[0][0]) + (edge[0][1] < 0 && edge[0][0] < 0 ? 2 * Math.PI : 0), jaw = [], M = 14, inR = !fullR && H.f < 0 && H.as > 0.5, inL = !fullL && H.f > 0 && H.as > 0.5, a0 = inR ? 60 * D2R : aR, a1 = inL ? 120 * D2R : aL;
  for (let i = 0; i <= M; i++) { const a = lerp(a0, a1, i / M), p = H.pt(a > Math.PI ? a - 2 * Math.PI : a, 0.014 * Math.sin(Math.PI * i / M)); jaw.push(p); }
  // from the side the jaw's back edge drops from the sideburn to the jaw corner, not round the nape
  const cut = (p) => { if (inL) { const x = edge[0][0] + 0.02; return p[0] < x ? null : p; } if (inR) { const x = edge.at(-1)[0] - 0.02; return p[0] > x ? null : p; } return p; };
  const J = jaw.map(cut).filter(Boolean), pts = [...edge, ...J].map(S);
  let s = `<path d="${smoothD(pts, true, 0.3)}" fill="${c.hair}" stroke="${c.hair}" stroke-width="${n(0.012 * k)}" stroke-linejoin="round"/>`;
  // moustache: two slim wings from under the nose, down past the mouth corners into the goatee
  for (const sd of [-1, 1]) {
    const w = [[2, 0.212], [12, 0.222], [22, 0.262], [25, 0.32], [22, 0.375], [17, 0.36], [18.5, 0.3], [15, 0.262], [3, 0.243]].map(([l, y]) => { const t = (H.yf + sd * l) * D2R; return Math.cos(t) < 0.02 ? null : [lerp(0.385 * Math.sin(t), H.on(sd * l, y)[0], 0.35), y + nod * 0.9]; }).filter(Boolean);
    if (w.length > 5) s += `<path d="${smoothD(w.map(S), true, 0.45)}" fill="${c.hair}"/>`;
  }
  if (k >= 80) for (const l of [-52, -30, -10, 10, 30, 52]) { const q = H.on(l, 0.43 - Math.abs(l) * 0.0008), t = Math.cos((H.yf + l) * D2R); if (t > 0.3) s += line([F.p(q[0], q[1] + nod * 0.6), F.p(q[0] * 0.95, q[1] + 0.035 + nod * 0.6)], c.sheen, Math.max(1, 0.013 * k)); }
  return s;
}

// a light tube: axis points, widths, flat or round ends -> outline points
function lightTube(ax, wd, o = {}) {
  const N = ax.length, A = [], B = [], nr = [];
  for (let i = 0; i < N; i++) { const a = ax[Math.max(0, i - 1)], b = ax[Math.min(N - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m, w = wd[i] / 2; nr.push([nx, ny]); A.push([ax[i][0] + nx * w, ax[i][1] + ny * w]); B.push([ax[i][0] - nx * w, ax[i][1] - ny * w]); }
  const cap = (i, dir, r) => { const [nx, ny] = nr[i], tx = ny * dir, ty = -nx * dir, w = wd[i] / 2 * dir, p = ax[i]; return [0.75, 0, -0.75].map((v) => { const c1 = Math.sqrt(1 - v * v); return [p[0] + nx * w * v + tx * Math.abs(w) * c1 * r, p[1] + ny * w * v + ty * Math.abs(w) * c1 * r]; }); };
  const end = o.flatEnd ? [[ax[N - 1][0] + nr[N - 1][1] * wd[N - 1] * 0.06, ax[N - 1][1] - nr[N - 1][0] * wd[N - 1] * 0.06]] : cap(N - 1, 1, 1);
  return { pts: [...A, ...end, ...B.reverse(), ...(o.flatStart ? [] : cap(0, -1, 1))], nr, ax, wd, A, B: B };
}
const tubeD = (t) => smoothD(t.pts, true, 0.36);
// the shade strip on the screen-right side of a tube
function tubeStrip(t, col, share = 0.34) {
  const o = [], i = []; t.ax.forEach((p, j) => { let [nx, ny] = t.nr[j]; if (nx < 0) { nx = -nx; ny = -ny; } const w = t.wd[j] / 2; o.push([p[0] + nx * w * 0.99, p[1] + ny * w * 0.99]); i.push([p[0] + nx * w * (1 - 2 * share), p[1] + ny * w * (1 - 2 * share)]); });
  return `<path d="${smoothD([...o, ...i.reverse()], true, 0.3)}" fill="${col}"/>`;
}
const inkFill = (d, col, w) => `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${n(2 * w)}" stroke-linejoin="round" paint-order="stroke"/>`;   // ink outside, fill on top, one path
const inkOf = (d, k, m = 1) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k) * m)}" stroke-linejoin="round"/>`, fillOf = (d, col) => `<path d="${d}" fill="${col}"/>`;
const alongAx = (pts, u) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const d = clamp(u) * cum.at(-1); let j = 1; while (j < pts.length - 1 && cum[j] < d) j++; return lerp2(pts[j - 1], pts[j], (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1)); };

// one arm: { ink (the sleeve's outer ink, under the trunk), all (far arm: complete), top (near arm: fills + the edges from 0.28 down), fore (forearm + hand only) }
function fisherArm(ctx, S, papa) {
  const { R, k, P, c, pose } = ctx, sh0 = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k, nk = R.torso.neck, cY = Math.abs(Math.cos((R.Y ?? 0) * D2R));
  const sd = sgn(sh0[0] - nk[0]), sh = [sh0[0] + sd * 0.035 * k * cY, sh0[1] + 0.1 * k], hp = ctx.fold[S] ? "open" : pose.hands?.[S]?.pose ?? "open", fd = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, fu = [(wr[0] - el[0]) / fd, (wr[1] - el[1]) / fd];
  const A1 = lerp2(sh, el, 0.72), A2 = lerp2(el, wr, 0.26), Q = (t) => lerp2(lerp2(A1, el, t), lerp2(el, A2, t), t), mid = [0, 0.25, 0.5, 0.75, 1].map(Q), full = [sh, lerp2(sh, el, 0.24), lerp2(sh, el, 0.48), ...mid];
  const wet = clamp(Number(c.wet ?? 0)), slim = 1 - 0.08 * wet, sw = papa ? [0.95, 1.2, 1.18, 1.12, 1.08, 1.05] : [0.95, 1.32, 1.36, 1.3, 1.24, 1.18], slE = [...full.slice(0, 5), papa ? full[5] : lerp2(full[6], full[7], 0.3)];
  const sleeve = lightTube(slE, sw.map((v) => v * aw * slim), { flatEnd: true });
  const fore = lightTube([full[4], full[5], full[6], lerp2(A2, wr, 0.25), lerp2(A2, wr, 0.65), wr], [0.8, 0.84, 0.88, 0.86, 0.72, 0.6].map((v) => v * aw), { flatEnd: true });
  const ts = (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1), m = mitten(el, wr, P.hand * k, hp === "hold" || hp === "pinch" ? "grip" : hp, ctx.fold[S] ? sgn(wr[0] - nk[0]) : ts, null), hd = smoothD(m.pts, true, 0.4), ix = m.index ? smoothD(m.index, true, 0.3) : null, fdD = tubeD(fore), sdD = tubeD(sleeve), hm = 0.8;
  let fI = inkOf(fdD, k) + inkOf(hd, k, hm) + (ix ? inkOf(ix, k, hm) : ""), fF = fillOf(fdD, c.skin) + tubeStrip(fore, c.skinS) + (ix ? fillOf(ix, c.skin) : "") + fillOf(hd, c.skin) + line(m.crease, c.skinS, lineW(k));
  { const q = m.pts, sh2 = [q[1], q[2], q[3], lerp2(q[3], q[2], 0.5), lerp2(q[2], q[4], 0.28), lerp2(q[1], q[5], 0.3)]; fF += `<path d="${smoothD(sh2, true, 0.3)}" fill="${c.skinS}" opacity="0.55"/>`; }
  let sF = fillOf(sdD, c.top) + tubeStrip(sleeve, c.topS, 0.3);
  const hemA = sleeve.A.at(-1), hemB = sleeve.B[0], hemM = sleeve.pts[sleeve.A.length], hem = `<path d="M${n(hemA[0])},${n(hemA[1])} Q${n(hemM[0])},${n(hemM[1])} ${n(hemB[0])},${n(hemB[1])}" fill="none" stroke="${INK}" stroke-width="${n(inkW(k))}" stroke-linecap="round"/>`;
  const Bf = sleeve.B.slice().reverse(), rim = (E) => line([lerp2(E[1], E[2], 0.12), ...E.slice(2)], INK, 2 * inkW(k), { smooth: true });
  if (k >= 60) sF += line([lerp2(Bf[4], sleeve.A[4], 0.2), lerp2(Bf[3], sleeve.A[3], 0.42)], c.topS, lineW(k)) + line([lerp2(sleeve.A[4], Bf[4], 0.15), lerp2(sleeve.A[3], Bf[3], 0.3)], c.topS, lineW(k));   // elbow folds
  let cuff = "";
  if (papa) {   // the rolled cuff, thick, at the elbow
    const a = lerp2(sh, el, 0.9), cu = lightTube([lerp2(sh, el, 0.8), a, Q(0.45)], [1.24, 1.27, 1.24].map((v) => v * aw), { flatEnd: true, flatStart: true }), d = smoothD(cu.pts, true, 0.18);
    cuff = inkOf(d, k, 0.85) + fillOf(d, c.cuff) + tubeStrip(cu, c.topS, 0.26) + (k >= 70 ? line([lerp2(cu.A[1], cu.B[1], 0.06), lerp2(cu.A[1], cu.B[1], 0.62)], c.topS, lineW(k)) : "");
  }
  const outer = inkOf(sdD, k);
  return { ink: outer, all: fI + outer + fF + sF + hem + cuff, top: fI + fF + rim(sleeve.A) + rim(Bf) + sF + hem + cuff, fore: fI + fF + (papa ? cuff : ""), up: rim(sleeve.A) + rim(Bf) + sF, edges: [sleeve.A, Bf], wr, el, sh };
}
// one bare foot: heel, arch, ball, 5 toes; in the figure's own 3D frame, seen a little from above
function fisherFoot(ctx, S) {
  const { R, k, P, c } = ctx, J = R.J, F = P.foot, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, m = 1) => [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const m = Math.hypot(...a) || 1; return a.map((v) => v / m); };
  const he = J["heel" + S], ba = J["ball" + S], to = J["toe" + S], an = J["ankle" + S], fw = unit(sub(to, he)), u0 = sub(an, he), upv = unit(add(u0, fw, -dot(u0, fw))), sv = [fw[1] * upv[2] - fw[2] * upv[1], fw[2] * upv[0] - fw[0] * upv[2], fw[0] * upv[1] - fw[1] * upv[0]], o = S === "L" ? "R" : "L", med = sgn(dot(sv, sub(J["hip" + o], J["hip" + S])));
  const tilt = Math.abs(ctx.at.rot ?? 0) < 30 ? 0.2 : 0, zA = R.P["ankle" + S][2], pr = (p) => { const q = kitProject(p, ctx.at, R.Y, J.pelvis); return [q[0], q[1] + (q[2] - zA) * tilt * k, q[2]]; };
  const at = (b, f, l, v) => add(add(add(b, fw, f * F), sv, l * med * F), upv, v * F), body = [];
  for (const [b, f, w, v] of [[he, -0.06, 0.1, 0.03], [he, -0.09, 0.08, 0.13], [he, 0.0, 0.1, 0.27], [an, -0.02, 0.105, 0.06], [an, 0.16, 0.1, -0.02], [he, 0.42, 0.13, 0.2], [ba, -0.02, 0.19, 0.11], [ba, 0.06, 0.2, 0.05], [ba, 0.02, 0.18, 0.0], [he, 0.1, 0.11, 0.0]]) for (const l of [w, -w]) body.push(pr(at(b, f, l, v)));
  const TO = [[0.135, 0.3, 0.068], [0.035, 0.31, 0.05], [-0.045, 0.27, 0.047], [-0.115, 0.215, 0.045], [-0.175, 0.15, 0.043]].map(([l, f, r]) => ({ c: pr(at(ba, f - r, l, r * 0.9)), b: pr(at(ba, 0.04, l * 0.96, 0.05)), r: r * F * k })), toes = k >= 90;
  const hb = hull([...body.map((q) => [q[0], q[1]]), ...(toes ? TO.map((t) => lerp2(t.b, t.c, 0.55)) : TO.flatMap((t) => [[t.c[0] - t.r, t.c[1]], [t.c[0] + t.r, t.c[1]], [t.c[0], t.c[1] + t.r]]))]), d = smoothD(hb, true, 0.42);
  let ink = inkOf(d, k), fill = "";
  const tp = toes ? TO.map((t) => ({ ...t, d: tubeD(lightTube([lerp2(t.b, t.c, 0.35), lerp2(t.b, t.c, 0.7), P2(t.c)], [t.r * 1.8, t.r * 1.95, t.r * 1.9])) })).sort((a, b) => a.c[2] - b.c[2]) : [];
  for (const t of tp) ink += inkOf(t.d, k, 0.9);
  const away = toes && tp.reduce((v, t) => v + t.c[2], 0) / 5 < zA - 0.05, lob = tp.map((t) => `<path d="${t.d}" fill="${c.shoe}" stroke="${c.toeLine ?? c.nose ?? c.shoeS}" stroke-width="${n(Math.max(0.9, 0.013 * k))}"/>`).join("");
  fill = (away ? lob : "") + fillOf(d, c.shoe);
  const xs = hb.map((q) => q[0]), x1 = Math.max(...xs), x0 = Math.min(...xs);
  if (!away) fill += lob;
  if (toes && !away) { fill += fillOf(smoothD(hull(tp.map((t) => lerp2(t.b, t.c, 0.42)).concat(tp.map((t) => lerp2(t.b, t.c, 0.05)))), true, 0.3), c.shoe); if (k >= 120) for (const t of tp) fill += ellipse([t.c[0], t.c[1] - t.r * 0.12], t.r * 0.5, t.r * 0.34, mix(c.skin, "#f0d8c0", 0.35)); }
  return { ink, fill, c: [(x0 + x1) / 2, Math.max(...hb.map((q) => q[1]), ...TO.map((t) => t.c[1] + t.r))], w: x1 - x0 };
}
// a SEATED fisher from behind (|yaw| > 120): is the wrist of S in front of his chest (toward the lap)? Then that forearm + hand lie BEHIND trunk and shorts; only upper arm + elbow show beside the body.
const lapArm = (R, P, S) => { const J = R.J; return Math.cos((R.Y ?? 0) * D2R) < -0.5 && ["L", "R"].some((Q) => J["hip" + Q][1] - J["knee" + Q][1] < 0.6 * (P.thigh ?? P.hip - P.knee)) && J["wrist" + S][2] > J.chest[2] + 0.15; };
export function lapBehind(person, pose = {}, at = {}) { const { R } = geometry(person, pose, at); return { L: lapArm(R, person.fig.P, "L"), R: lapArm(R, person.fig.P, "R") }; }   // for whoever draws a rope on that wrist: it goes under the figure too
// Papa's trouser leg in a kneel (pose.cloth.kneel 0..1, set by kneelTo): a full thigh that tapers to a ROUND kneecap instead of a box corner; null = not kneeling or the knee is not bent: the plain tube
function kneelLeg(g, c0, w, lw, k) {
  const a = [g.kn[0] - g.h[0], g.kn[1] - g.h[1]], b = [g.an[0] - g.kn[0], g.an[1] - g.kn[1]], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, q = clamp(w) * smooth01((0.8 - (a[0] * b[0] + a[1] * b[1]) / (la * lb)) / 0.6); if (q <= 0) return null;
  const v = [b[0] / lb - a[0] / la, b[1] / lb - a[1] / la], m = Math.hypot(...v) || 1, kn = [g.kn[0] + v[0] / m * 0.05 * k * q, g.kn[1] + v[1] / m * 0.05 * k * q], W = (x, y) => lerp(x, y, q) * lw;   // the axis cuts the corner a little
  return lightTube([g.h, lerp2(g.h, g.kn, 0.35), lerp2(g.h, g.kn, 0.72), lerp2(g.h, g.kn, lerp(0.86, 0.9, q)), kn, lerp2(g.kn, g.an, 0.16), c0], [W(1.24, 1.5), W(1.3, 1.56), W(1.16, 1.4), W(1.12, 1.3), W(1.08, 1.2), W(1.04, 1.14), 1.0 * lw], { flatEnd: true });
}
export function drawFisher(person, pose0 = {}, at0 = {}, o = {}) {
  const papa = person.kind === "man", D = papa ? FISH.papa : FISH.boy, def = person.def, k = at0.k ?? 100, at = { ...at0, k }, pose = def.pose ? def.pose(pose0, at) : pose0, R = person.fig.solve(pose, at), P = person.fig.P, c = colours(person, o.map), wet = clamp(Number(c.wet ?? 0));
  const e = exprOf(pose), gs = typeof pose.expr === "object" && pose.expr ? pose.expr.gs ?? null : null, F0 = headFrame(R, k, def.heads[person.id.head]), B = bodyFrame(R, k, P), fold = pose.fold ?? {}, ctx = { R, k, P, F: F0, B, c, id: person.id, pose, e, fold, owner: person.owner, at };
  for (const S of ["L", "R"]) if (fold[S]) stockInternal.foldArm(ctx, S, fold[S]);
  // the head block: own scale about the neck joint
  const nk = P2(R.torso.neck), hc = [nk[0] + (R.head.x - nk[0]) * D.hs, nk[1] + (R.head.y - nk[1]) * D.hs], kh = k * D.hs, tl = F0.tilt * D2R, F = { ...F0, x: hc[0], y: hc[1], k: kh, p: (x, y) => [hc[0] + (x * Math.cos(tl) - y * Math.sin(tl)) * kh, hc[1] + (x * Math.sin(tl) + y * Math.cos(tl)) * kh] };
  const Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), L = B.L, hd = fisherHead(D, F, c, e, gs, papa, wet, k), back = hd.H.back, lw = P.legW * k, upright = Math.abs(at.rot ?? 0) < 30;
  // ---- arms: which is far
  const armP = (S) => R.parts.find((p) => p.name === "arm" + S), side = Math.abs(sY) >= 0.24, mode = pose.farArm ?? person.farArm ?? "back", zs = (S) => R.P["shoulder" + S][2], farS = side ? (zs("L") < zs("R") ? "L" : "R") : null, arms = {}, isFar = (S) => S === farS && !fold[S] && mode !== "front";
  for (const S of ["L", "R"]) arms[S] = fisherArm(ctx, S, papa);
  const before = (S) => { const w = R.P["wrist" + S], ch = R.P.chest, x = (w[0] - nk[0]) * (B.fw || sgn(sY)) / k; return w[2] > ch[2] + 0.12 && w[1] < R.P.pelvis[1] + 0.35 * k && Math.abs(x) < 0.62; };   // the far hand is held in front of the body
  // ---- legs: seat weight per leg (thigh toward the camera)
  const th = P.thigh ?? P.hip - P.knee, order = R.parts.filter((p) => p.name.startsWith("leg")).map((p) => p.side), legs = {};
  for (const S of order) {
    const h = R.P["hip" + S], kn0 = R.P["knee" + S], an = P2(R.P["ankle" + S]), dz = (kn0[2] - h[2]) / th, w = upright ? smooth01((dz - 0.42) / 0.34) : 0, lx = R.J["knee" + S][0] - R.J.pelvis[0], lw0 = papa ? [0.37, 0.46] : [0.29, 0.36], kn = [kn0[0] + (sgn(lx) * clamp(Math.abs(lx), ...lw0) - lx) * cY * k * w, kn0[1] + 0.38 * th * k * clamp(dz) * w];
    if (w > 0) kn[1] = Math.max(kn0[1], Math.min(kn[1], an[1] - 0.45 * (P.knee - P.ankle) * k));
    legs[S] = { S, h: P2(h), kn, an, w, foot: fisherFoot(ctx, S) };
  }
  const seat = Math.max(legs.L.w, legs.R.w), seated = seat > 0.5; let under = "", low = "", lap = "";
  let split = null; if (farS && isFar(farS)) { split = before(farS) || seated; const a = globalThis.__ARMLOG?.findLast?.((q) => q.owner === `${person.owner}.${farS}`); if (a && !split) a.under = true; }
  if (seated && pose.shadow !== false) for (const S of order) { const f = legs[S].foot; under += ellipse([f.c[0], f.c[1] - 0.015 * k], Math.max(0.19 * k, f.w * 0.66), 0.055 * k, "#1a1040", { op: 0.32 }); }
  const calf = (kn, an, r0) => { const d = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = [(an[0] - kn[0]) / d, (an[1] - kn[1]) / d], p = (t) => lerp2(kn, an, t); return lightTube([p(0), p(0.22), p(0.45), p(0.72), [an[0] + u[0] * 0.02 * k, an[1] + u[1] * 0.02 * k]], [r0, 0.8, 0.8, 0.6, 0.48].map((v) => v * lw)); };
  const cl = 1 - 0.07 * wet, bot = [];
  for (const S of order) {
    const g = legs[S], st = g.w > 0.5, sk = calf(g.kn, g.an, 0.8), skD = tubeD(sk);
    const shin = g.foot.ink + inkOf(skD, k) + g.foot.fill + fillOf(skD, c.skin) + tubeStrip(calf(g.kn, g.an, 0.8), c.skinS, 0.3) + (st && !papa && k >= 60 ? line([[g.kn[0] - 0.09 * k, g.kn[1] + 0.05 * k], [g.kn[0], g.kn[1] + 0.09 * k], [g.kn[0] + 0.08 * k, g.kn[1] + 0.05 * k]], c.skinS, lineW(k) * 1.2, { smooth: true }) : "");
    if (papa) {
      const c0 = lerp2(g.kn, g.an, 0.34), c1 = lerp2(g.kn, g.an, 0.5), shT = lightTube([g.kn, lerp2(g.kn, g.an, 0.18), c0], [1.08, 1.04, 1.0].map((v) => v * lw * cl), { flatEnd: true }), cu = lightTube([c0, lerp2(c0, c1, 0.5), c1], [1.14, 1.17, 1.13].map((v) => v * lw * cl), { flatEnd: true, flatStart: true });
      const cuD = smoothD(cu.pts, true, 0.16), cuff = inkOf(cuD, k, 0.9) + fillOf(cuD, c.cuffT) + tubeStrip(cu, c.botS, 0.24);
      if (st) { const t = lightTube([g.h, lerp2(g.h, g.kn, 0.5), g.kn], [1.4, 1.36, 1.24].map((v) => v * lw)), td = tubeD(t), sd = tubeD(shT); lap += shin + inkOf(td, k) + fillOf(td, c.bot) + tubeStrip(t, c.botS, 0.28) + inkOf(sd, k) + fillOf(sd, c.bot) + tubeStrip(shT, c.botS, 0.28) + line([[g.kn[0] - 0.12 * k, g.kn[1] + 0.12 * k], [g.kn[0], g.kn[1] + 0.17 * k]], c.botS, lineW(k) * 1.2) + cuff; }
      else { const t = kneelLeg(g, c0, pose.cloth?.kneel ?? 0, lw, k) ?? lightTube([g.h, lerp2(g.h, g.kn, 0.35), lerp2(g.h, g.kn, 0.72), g.kn, lerp2(g.kn, g.an, 0.16), c0], [1.24, 1.3, 1.16, 1.08, 1.04, 1.0].map((v) => v * lw), { flatEnd: true }); bot.push({ g, pre: shin, t, post: cuff }); }
    } else if (st) {
      const hm = lerp2(g.h, g.kn, 0.8), t = lightTube([g.h, lerp2(g.h, hm, 0.5), hm], [1.36, 1.42, 1.44].map((v) => v * lw * cl), { flatEnd: true }), d = tubeD(t), band = lightTube([lerp2(g.h, g.kn, 0.7), hm], [1.43, 1.44].map((v) => v * lw * cl), { flatEnd: true, flatStart: true });
      const kneeD = tubeD(calf(g.kn, g.an, 0.94));
      lap += inkOf(d, k) + fillOf(d, c.bot) + tubeStrip(t, c.botS, 0.26) + fillOf(smoothD(band.pts, true, 0.15), c.botS) + g.foot.ink + inkOf(kneeD, k) + g.foot.fill + fillOf(kneeD, c.skin) + tubeStrip(calf(g.kn, g.an, 0.94), c.skinS, 0.28) + (k >= 60 ? line([[g.kn[0] - 0.08 * k, g.kn[1] + 0.045 * k], [g.kn[0], g.kn[1] + 0.085 * k], [g.kn[0] + 0.08 * k, g.kn[1] + 0.045 * k]], c.skinS, lineW(k) * 1.2, { smooth: true }) : "");
    } else {
      const e1 = lerp2(g.kn, g.an, 0.06), t = lightTube([g.h, lerp2(g.h, g.kn, 0.4), lerp2(g.h, g.kn, 0.75), e1], [1.42, 1.42, 1.42, 1.42 * cl].map((v) => v * lw), { flatEnd: true }), b = lightTube([lerp2(g.h, g.kn, 0.9), e1], [1.42, 1.42 * cl].map((v) => v * lw), { flatEnd: true, flatStart: true });
      bot.push({ g, pre: shin, t, band: lapArm(R, P, "L") || lapArm(R, P, "R") ? null : b });   // a sitter from behind: his thighs point away, the hem band would be a spike at each side
    }
  }
  // standing legs: skin below, then the far trouser leg, then the near one with the hip block
  const hL = legs.L.h, hR = legs.R.h, ho = (papa ? 0.6 : 0.66) * lw, x0 = Math.min(hL[0], hR[0]) - ho, x1 = Math.max(hL[0], hR[0]) + ho, hy = (hL[1] + hR[1]) / 2, wb = B.wid(papa ? 0.5 : 0.42, 0.31), block = smoothD([B.at(L - 0.32, -wb), B.at(L - 0.32, wb), [x1 - 0.02 * k, hy + 0.02 * k], [x1, hy + 0.12 * k], ...(papa && !seated && Math.abs(cY) > 0.4 ? [[(x0 + x1) / 2 + 0.16 * k, hy + 0.2 * k], [(x0 + x1) / 2, hy + 0.4 * k], [(x0 + x1) / 2 - 0.16 * k, hy + 0.2 * k]] : []), [x0, hy + 0.12 * k], [x0 + 0.02 * k, hy + 0.02 * k]], true, 0.1);
  for (const b of bot) low += b.pre;
  if (bot.length || seated) low += inkOf(block, k) + (seated ? fillOf(block, c.bot) : "");
  for (const b of bot) { b.d = tubeD(b.t); low += inkOf(b.d, k) + fillOf(b.d, c.bot) + tubeStrip(b.t, c.botS, 0.3) + (b.band ? fillOf(smoothD(b.band.pts, true, 0.15), c.botS) : "") + (b.post ?? ""); }
  if (bot.length) low += fillOf(block, c.bot) + (cY > 0.3 ? line([[(x0 + x1) / 2 + 0.03 * k * sY, hy - 0.1 * k], [(x0 + x1) / 2 + 0.05 * k * sY, hy + 0.16 * k]], c.botS, lineW(k) * 1.3) : "");
  // ---- neck
  const nw = 0.5 * D.neck * k * (0.92 + 0.12 * Math.abs(cY)), sb = F.p(-0.07 * sY, back ? 0.1 : 0.3), fw = B.fw || 0, neckD = pathD([[nk[0] - nw * 1.12, nk[1] + 0.12 * k], [sb[0] - nw * 0.92, sb[1]], [sb[0] + nw * 0.92, sb[1]], [nk[0] + nw * 1.12, nk[1] + 0.12 * k]]);
  const j0 = F.p(-0.4, back ? 0.17 : 0.44), j1 = F.p(0.4, back ? 0.17 : 0.44), jm = F.p(0.1, back ? 0.22 : 0.62), nid = uid("fn"), neck = inkOf(neckD, k) + fillOf(neckD, c.skin) + `<clipPath id="${nid}"><path d="${neckD}"/></clipPath><path d="M${n(sb[0] - k)},${n(sb[1] - k)} L${n(j0[0])},${n(j0[1])} Q${n(jm[0])},${n(jm[1])} ${n(j1[0])},${n(j1[1])} L${n(sb[0] + k)},${n(sb[1] - k)}Z M${n(nk[0] + nw * 0.35)},${n(sb[1])} h${n(k)} v${n(k)} h${n(-k)}Z" fill="${c.skinS}" clip-path="url(#${nid})"/>`;
  // ---- the shirt
  const [top, trunk] = fisherShirt(ctx, papa, cY, sY, wet, upright ? Math.max(...["L", "R"].map((S) => smooth01((1 - (R.P["knee" + S][1] - R.P["hip" + S][1]) / (th * k) - 0.35) / 0.4))) : 0);
  // ---- put together, far to near (seated: knife and thighs under the shirt's hem)
  const knife = person.layers?.includes("beltKnife") && k >= 12 ? beltKnife(person, { R, k, pose }, c).replace(/<mask[\s\S]*?<\/mask>/, "").replace(/ mask="[^"]*"/, "") : "";
  let svg = under;
  if (farS && isFar(farS)) svg += arms[farS].all;
  const lapS = ["L", "R"].filter((S) => !fold[S] && lapArm(R, P, S));   // (header of lapArm) the whole arm goes under the body here; the shoulder's sleeve comes back on top down to the armpit
  for (const S of lapS) { if (!(farS && isFar(farS) && S === farS)) svg += arms[S].all; else split = null; const a = globalThis.__ARMLOG?.findLast?.((q) => q.owner === `${person.owner}.${S}`); if (a) a.under = true; }
  const nearA = ["L", "R"].filter((S) => !lapS.includes(S) && !(farS && isFar(farS) && S === farS)).sort((a, b) => armP(a).depth - armP(b).depth);
  svg += low + (o.under ?? "") + (seated ? (cY > 0.3 ? knife : "") + lap : ""); for (const S of nearA) svg += arms[S].ink;
  svg += back ? hd.base + neck + top + hd.hair : neck + top + hd.base + hd.hair;
  if (!(seated && cY > 0.3)) svg += knife;
  if (split) {   // the far hand is before the body: past the trunk's edge only (the elbow stays hidden), or over the trunk when the hand lies on it
    const A = arms[farS], wIn = inPoly(A.wr, trunk), eIn = inPoly(A.el, trunk), id = uid("fa");
    if (!wIn) svg += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-20000,-20000h60000v60000h-60000Z ${smoothD(trunk, true, 0.24)}"/></clipPath><g clip-path="url(#${id})">${A.fore}</g>`;
    else svg += eIn ? A.top : A.fore;
  }
  for (const S of nearA) svg += arms[S].top;
  for (const S of lapS) if (!(farS && isFar(farS) && S === farS)) {   // the armpit = where the sleeve's inner edge leaves the trunk
    const A = arms[S], E = A.edges.slice().sort((a, b) => Math.abs(a[2][0] - nk[0]) - Math.abs(b[2][0] - nk[0]))[0]; let y = null, was = false;
    for (let i = 0; i <= 60; i++) { const q = alongAx(E, i / 60), ins = inPoly(q, trunk); if (was && !ins) { y = q[1]; break; } was ||= ins; }
    y ??= lerp(A.sh[1], A.el[1], 0.5); const id = uid("la");
    svg += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="20000" height="20000"><rect x="-5000" y="-5000" width="20000" height="${n(5000 + y)}" fill="#fff"/></mask><g mask="url(#${id})">${A.up}</g>`;   // a mask, not a clip: a clip left a hairline across the sleeve
  }
  if (wet > 0) svg += fisherWet(hd.H, D, F, c, wet, pose, k, arms, nearA);
  const jaw = F.p(0, D.front.at(-1)[1]);
  logHead({ owner: person.owner, head: hc, rot: F.tilt, headH: kh, headW: 2 * D.front[4][0] * kh, jaw, neckTop: F.p(0, 0.32), neckBase: nk, k: 1, view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  return svg + (o.over ?? "");
}
function fisherShirt(ctx, papa, cY, sY, wet, seated) {
  const { k, B, c, R } = ctx, L = B.L, iw = lineW(k), cl = 1 - 0.05 * wet, ln = (p, w = 1, col = c.topS) => line(p.map((q) => B.at(q[0], q[1])), col, iw * w, { smooth: true }), front = cY > 0.12; let s = "";
  const rows = papa ? [[-0.02, 0.19, 0.18], [0.03, 0.34, 0.23], [0.12, 0.67, 0.28], [0.23, 0.69, 0.31], [0.45, 0.61, 0.33], [1.1, 0.53 * cl, 0.32], [1.7, 0.49 * cl, 0.31], [2.06, 0.5, 0.31]] : [[-0.02, 0.14, 0.13], [0.025, 0.26, 0.19], [0.1, 0.48, 0.24], [0.2, 0.5, 0.27], [0.42, 0.44, 0.29], [0.95, 0.43 * cl, 0.3], [lerp(L + 0.22, L - 0.1, seated), 0.5 * cl, 0.34]];
  const W = (d) => { for (let i = 1; i < rows.length; i++) if (d <= rows[i][0]) { const u = (d - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]); return B.wid(lerp(rows[i - 1][1], rows[i][1], u), lerp(rows[i - 1][2], rows[i][2], u)); } return B.wid(rows.at(-1)[1], rows.at(-1)[2]); };
  const Yd = rows.at(-1)[0], pts = B.rows(rows, papa ? 0.015 : 0.05), d = smoothD(pts, true, 0.24);
  s += inkOf(d, k) + fillOf(d, c.top);
  s += `<path d="${smoothD([B.at(0.14, W(0.14) * 0.6), B.at(0.5, W(0.5) * 0.46), B.at(1.0, W(1) * 0.52), B.at(Yd, W(Yd) * 0.36), B.at(Yd, W(Yd) * 0.99), B.at(1.0, W(1) * 0.99), B.at(0.5, W(0.5) * 0.99), B.at(0.18, W(0.18) * 0.96)], true, 0.25)}" fill="${c.topS}"/>`;
  if (k >= 60) s += papa ? ln([[1.35, -W(1.35) * 0.9], [1.5, -W(1.5) * 0.55]], 1.2) + ln([[1.72, -W(1.7) * 0.92], [1.62, -W(1.6) * 0.5]], 1.2) : ln([[Yd - 0.5, -W(1) * 0.55], [Yd - 0.12, -W(Yd) * 0.62]], 1.2) + ln([[0.5, -W(0.5) * 0.88], [0.72, -W(0.7) * 0.5]], 1.2);
  if (wet > 0.05 && k >= 60) s += ln([[0.8, -0.2], [1.1, -0.34], [1.35, -0.3]], 1.3) + ln([[0.55, 0.05], [0.9, 0.12], [1.2, 0.04]], 1.3);
  if (papa) {   // belt + buckle
    const w0 = W(1.94) + 0.012, bd = pathD([B.at(1.94, -w0), B.at(1.94, w0), B.at(2.09, w0), B.at(2.09, -w0)]); s += inkOf(bd, k, 0.7) + fillOf(bd, c.belt) + ln([[2.055, -w0], [2.055, w0]], 1, c.beltS);
    if (front) { const x = 0.3 * sY, bw = 0.075 * Math.max(0.4, cY), q = [B.at(1.925, x - bw), B.at(1.925, x + bw), B.at(2.105, x + bw), B.at(2.105, x - bw)]; s += shape(pathD(q), q, c.buckle, null, k, { w: Math.max(1.2, 0.016 * k) }); }
  }
  if (front) {   // open neck, collar points, placket
    const nw = (papa ? 0.2 : 0.155) * (0.35 + 0.65 * cY), dV = papa ? 0.4 : 0.34, x = sY * 0.13, a = B.at(-0.05, x - nw), b = B.at(-0.05, x + nw), xm = sY * (papa ? 0.3 : 0.26), m = B.at(dV, xm);
    s += `<path d="${smoothD([a, b, m], true, 0.1)}" fill="${c.skin}"/>` + `<path d="${pathD([b, m, B.at(dV * 0.35, x + nw * 0.1), B.at(-0.05, x + nw * 0.2)])}" fill="${c.skinS}"/>` + line([a, m, b], INK, Math.max(1.4, 0.024 * k));
    for (const sd of [-1, 1]) { const q0 = B.at(-0.07, x + sd * nw * 1.02), q1 = B.at(papa ? 0.17 : 0.12, x * 1.2 + sd * nw * (papa ? 2.0 : 1.95)), q2 = B.at(papa ? 0.26 : 0.2, lerp(xm, x + sd * nw, 0.42) + sd * 0.02), p = [q0, q1, q2]; s += inkOf(pathD(p), k, 0.55) + fillOf(pathD(p), sd > 0 ? c.topS : c.top); }
    const xe = sY * 0.32, e2 = papa ? 1.93 : Yd; s += ln([[dV, xm], [e2 * 0.6, xe], [e2, xe]], 1.3);
    if (papa && k >= 40) for (const q of [0.68, 1.02, 1.36, 1.7]) s += ellipse(B.at(q, xe + 0.045 * cY), Math.max(1, 0.021 * k), Math.max(1, 0.021 * k), c.beltS);
  } else if (cY < -0.12) s += ln([[0.0, -0.17], [0.09, 0], [0.0, 0.17]], 1.4) + (papa ? ln([[0.32, -0.45], [0.36, 0], [0.32, 0.45]], 1.2) : "");
  return [s, pts];
}
// wet: one drip from the chin (from behind: from the hair at the nape), never near an eye; one light stripe on the hair and one on a forearm
function fisherWet(H, D, F, c, w, pose, k, arms, near) {
  if (k < 40) return ""; let s = "";
  const q = H.back ? [0.28 * -H.f, 0.2] : [H.pt((H.w > 0.5 ? (H.f > 0 ? 58 : 122) : 90 - H.f * 6 * H.as) * D2R)[0], H.pt((H.w > 0.5 ? (H.f > 0 ? 58 : 122) : 90) * D2R)[1] + 0.03], tt = pose.drip == null ? 0 : pose.drip / 0.8;
  if (tt >= 0 && tt < 1) { const p0 = F.p(q[0], q[1]), y = p0[1] + 1.5 * tt * tt * k + 0.03 * k, r = 0.03 * k, a = tt > 0.8 ? 1 - (tt - 0.8) / 0.2 : 1; s += `<path d="M${n(p0[0])},${n(y - r * 1.9)} C${n(p0[0] + r * 0.5)},${n(y - r * 0.7)} ${n(p0[0] + r)},${n(y - r * 0.3)} ${n(p0[0] + r)},${n(y + r * 0.2)} A${n(r)},${n(r)} 0 1 1 ${n(p0[0] - r)},${n(y + r * 0.2)} C${n(p0[0] - r)},${n(y - r * 0.3)} ${n(p0[0] - r * 0.5)},${n(y - r * 0.7)} ${n(p0[0])},${n(y - r * 1.9)}Z" fill="#cfe0f5" opacity="${n(0.9 * a * Math.min(1, w * 2))}"/>`; }
  const hi = mix(c.hair, "#9fb4e0", 0.5), f = H.as < 0.05 ? -1 : -H.f; s += line([[f * 0.3, -0.36], [f * 0.2, -0.46], [f * 0.05, -0.5]].map((v) => F.p(...v)), hi, Math.max(1.2, 0.022 * k), { smooth: true, op: 0.8 });
  const A = arms[near.at(-1)]; if (A) { const d = Math.hypot(A.wr[0] - A.el[0], A.wr[1] - A.el[1]) || 1; let nx = -(A.wr[1] - A.el[1]) / d, ny = (A.wr[0] - A.el[0]) / d; if (nx > 0) { nx = -nx; ny = -ny; } const off = 0.07 * k; s += line([lerp2(A.el, A.wr, 0.38), lerp2(A.el, A.wr, 0.66)].map((v) => [v[0] + nx * off, v[1] + ny * off]), mix(c.skin, "#fff1dc", 0.45), Math.max(1.2, 0.024 * k), { op: 0.8 }); }
  return s;
}

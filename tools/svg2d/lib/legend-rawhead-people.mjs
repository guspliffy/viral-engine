// Rawhead and Bloody Bones: Tom, Granny, Tom's head on the pillow, and the cat (B7, 10 Dec 2026; design DESIGN.md sections 2-3).
// Tom and Granny are STOCK people (no new body): makeStock identities with Fable's slot values + colours, plus identity layers drawn here
// (the stock files stay untouched): Tom's bare-foot toe ticks, Granny's shawl wool detail (V stitches + fringe).
//
//   import { tom, granny, drawPerson, tomPillow, cat, catAt } from "./legend-rawhead-people.mjs";
//   resetIds();                                                  // stock/draw.mjs resetIds, once per frame (clip ids)
//   const T = tom(), G = granny();                               // owners "tom" / "granny"; tom("tom2") renames the owner
//   svg += drawPerson(T, pose, { x, y, k, yaw, on: "floor" });   // = drawStock + the identity layers; same signature, same logs
//   svg += tomPillow(t, { x, y, k, ... });                       // Tom's head on the pillow (head layer only, no body, no arms)
//   svg += cat({ x, y, k: 9, hiss: 0.8 });                       // the farm tabby on the hearth stone
//
// ---- tom() / granny()  (stock child / elder; slots + colours exactly DESIGN 2)
//   Tom: head round, hair spiky (cowlick, sheen), face freckles, garment nightshirt (cream, neck trim blue #6f8fb0), palette red (unused
//        under the nightshirt override), hair #6b4a2e, skin stock #f3cdb0, bare feet (shoe / sole in skin colour). Use k = 0.94 x Granny's.
//   Granny: head round, hair bun (ribbon #6f8fb0), face lines, garment robe (dress #34405c, linen lining #c9b89a, grey shawl #9a9690 with
//        brooch), palette indigo (overridden). Calm lid-arc eyes; open almonds come with expr stern / fear.
//   Expressions (stock, pose.expr): "calm" | "talk" | "fear" | "scream" | "lookUp" | "stern" | { state, look (-1..1), up, talk (0..1), blink }.
//   Story mapping used on the board (EXPR below): Tom calm = "calm", worried = { state:"talk", talk:0.15, look:-0.5 } (small open mouth, eyes
//   to the side), fear = "fear", scream = "scream". Granny warm = { state:"talk", talk:0.35 }, serious = "stern", shouting = { state:"stern",
//   talk:1 }, horror = "fear".
//
// ---- drawPerson(person, pose, at, o)   o = { under, over, map } as drawStock
//   Identity layers (drawn at the end, over the figure; arms are masked out so stitches never cross a sleeve):
//   toe ticks  Tom (person.rh "tom"), k >= 150 (Fable: "drawn at k 150 or more"): 4 ticks 0.05 hh in skin shade at each toe tip + a heel curve.
//   wool       Granny (person.rh "granny"), k >= 70: rows of V stitches (0.06 hh, brick-offset, in the shawl shade) on the shawl hull + a fringe of
//              14 strokes 0.08 hh on its lower edge. The hull is the same one the stock robe draws (copy of elder.mjs SHAWL numbers).
//   A second fig.solve runs for the geometry; its arm / hand / leg / head log entries are cut off again (logs stay one per figure per call).
//
// ---- tomPillow(t, st)  Tom's head on the pillow, rolled 75 deg (DESIGN-SETS-2 section 5 rows 11-14). Head layer only: neck stub, head, hair,
//   face, then the quilt collar over everything from his chin down (the blanket edge) with two mitten knuckle bumps riding the edge; no arms.
//   st: x, y = the head centre (px), k = px per head height (Tom's k), dir = +1 | -1 (+1: chin / feet to screen LEFT, tilt +75; -1 mirrors),
//   door = +1 | -1 (head and gaze turn toward screen DOWN (+1) or UP (-1); the head rolled 75 deg makes yaw a screen-vertical slide),
//   turn (deg, 25 max, default 25), turnAt (0.3 s), turnDur (0.6 s), rise (s when the blanket starts up, default 1.6), riseDur (0.5 s = 15 f),
//   look (final iris slide toward the cupboard, -1..1, default = door), quilt: { a, b, c, shade (= quilt1/2/3 hex), ink }, cover: false = the
//   edge + knuckles only (the set's bedCover draws the rest), expr (overrides the timeline's), breath (hh amplitude, default 0.006).
//   Timeline (t in seconds, default): 0-0.3 calm facing up; 0.3-0.9 head turns to the door (<= 25 deg) and the eyes follow (look 0.6 x door);
//   rise-rise+0.5 the quilt edge climbs from just under the chin (local y 0.62) to the nose line (0.1 hh under the eye centres, y 0.04) with
//   fear eyes from rise+0.1 and the irises slide 0.45 x half W to the cupboard (look 1); then held. Blinks at 2.5 / 3.9 s while calm.
//
// ---- cat(st) / catAt(t, st)  the farm tabby on the hearth stone, side-on, facing screen right (dir 1) or left (-1); own palette, own build
//   (one continuous outline: ink pass over every part, then the fills, so legs / haunch / tail / neck merge into one silhouette).
//   st: x, y = floor point under the middle of the body, k = px per cm (9 or more on screen), dir (1), arch (0.8; 0 flat .. 1), fur (1: 22 seeded
//   tufts 1.2-2 cm along the back, bottle-brush tail 7 cm wide; 0 smooth), hiss (0 closed .. 1 open 1.2 cm with 4 teeth + tongue), alarm (1: eyes
//   1.6 cm, 0: 1.3), lash (tail swing, deg, +-12), rock (cm the body rocks back, paws stay, 2 max), step (0..1: the near hind foot lifts, moves
//   6 cm back and sets down), t (s, tuft breathing +-0.15 cm), light (1 = evening: every colour 20 % toward #f2a93b + rim #ffb45a; 0 = day),
//   look (iris / pupil shift toward the cupboard, default 0.6), blink (0..1). Origin: x,y on the floor line; the cat is 46 cm nose to rump,
//   shoulder 25 (arch peak 33), head 9.5 x 8, ears 4.5, legs 13, tail 28.
//   catAt(t, st): the story time line (22.0 arched + staring, 22.7 hiss opens in 3 f, holds 0.5 s, rock back 2 cm, one tail lash +-12 deg in
//   8 f, 23.4 one hind foot steps 6 cm back: lift, place, weight); t = story seconds.
//
// Everything is deterministic (seeded tufts, no Math.random, no wall clock).
import { makeStock, drawStock } from "./folklore/stock/stock.mjs";
import { INK, n, D2R, clamp, lerp, mix, shadeOf, uid, smoothD, pathD, shape, line, ellipse, lineW, inkW, hull, P2, headFrame, headLocal, toScreen,
  faceSvg, earSvg, exprOf, bodyFrame, skirtPts, poly } from "./folklore/stock/draw.mjs";
import { logHead } from "./limbs.mjs";
import { tubeOutline } from "./folklimbs.mjs";

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, d) => ease((t - a) / d);
const hash = (i, s = 0) => { const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------------------------------------ Tom and Granny
export function tom(owner = "tom") {
  const p = makeStock("child", { owner, head: "round", hair: "spiky", face: "freckles", garment: "nightshirt", palette: "red",
    colours: { top: "#ece4d0", topS: "#cfc3a8", accent: "#6f8fb0", hair: "#6b4a2e", sheen: "#9a7448", shoe: "#f3cdb0", sole: "#e2b89c" } });
  p.rh = "tom";
  return p;
}
export function granny(owner = "granny") {
  const p = makeStock("elder", { owner, head: "round", hair: "bun", face: "lines", garment: "robe", palette: "indigo",
    colours: { top: "#34405c", topS: "#263049", shawl: "#9a9690", shawlS: "#77736f", lining: "#c9b89a", ribbon: "#6f8fb0" } });
  p.rh = "granny";
  return p;
}
// the story expressions (stock expr values) used by the board
export const EXPR = {
  tom: { calm: "calm", worried: { state: "talk", talk: 0.15, look: -0.5 }, fear: "fear", scream: "scream" },
  granny: { warm: { state: "talk", talk: 0.35 }, serious: "stern", shouting: { state: "stern", talk: 1 }, horror: "fear" },
};

const SHAWL = { W: 0.74, D: 0.44, W2: 0.8, D2: 0.5, bot: 0.59, front: 0.8, back: 0.64, capLen: 0.62 };   // = elder.mjs SHAWL
const inPoly = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
const lowEdge = (q, x) => { let y = null; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const yy = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); if (y == null || yy > y) y = yy; } } return y; };

// run the figure's solve again for geometry only; its log entries are cut off
function geometry(person, pose0, at) {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((a) => (Array.isArray(globalThis[a]) ? globalThis[a].length : -1));
  const def = person.def, at2 = { ...at, k: at.k ?? 100, on: undefined }, pose = def.pose ? def.pose(pose0, at2) : pose0;
  const R = person.fig.solve(pose, at2);
  names.forEach((a, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[a])) globalThis[a].length = keep[i]; });
  return { R, k: at2.k, pose };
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
  if (k < 70 || person.id.garment !== "robe") return "";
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
function tomOver(person, G, c) {
  const { R, k, pose } = G, P = person.fig.P, def = person.def, id = person.id;
  if (k < 70) return "";
  const F = headFrame(R, k, def.heads[id.head]), ex = exprOf(pose);
  let out = "";
  if (!F.back && k >= 100) out += freckles(F, k, clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ex.up ?? 0) * 0.06);
  out += spikes(F, c, k);
  if (id.garment !== "nightshirt") return out;
  const B = bodyFrame(R, k, P), Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), front = Math.abs(sY) < 0.3, aw = P.armW * k, tw = clamp(0.05 * k, 3, 6);
  const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, cloth: pose.cloth });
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
function colours(person, map = {}) {
  const C = (v) => (v == null ? null : v[0] === "#" ? v : map[v] ?? v), c = Object.fromEntries(Object.entries(person.colours).map(([a, v]) => [a, C(v)]));
  for (const [a, v] of Object.entries(c)) if (/^[a-z]+$/i.test(a) && !a.endsWith("S") && c[a + "S"] == null && v?.[0] === "#") c[a + "S"] = shadeOf(v);
  return c;
}
export function drawPerson(person, pose = {}, at = {}, o = {}) {
  const extra = person.rh === "tom" ? (at.k ?? 100) >= 70 : person.rh === "granny" ? (at.k ?? 100) >= 70 : false;
  if (!extra) return drawStock(person, pose, at, o);
  const G = geometry(person, pose, at), c = colours(person, o.map);
  const layer = person.rh === "tom" ? tomOver(person, G, c) + toeTicks(person, G, c) : wool(person, G, c);
  return drawStock(person, pose, at, { ...o, over: (o.over ?? "") + layer });
}

// ------------------------------------------------------------------------------------------------ Tom's head on the pillow
const QUILT = { a: "#A8543C", b: "#C8A060", c: "#5E7A6A", shade: "#8E4632", ink: "#4A2C30" };
export function tomPillow(t, st = {}) {
  const T = st.person ?? tom(st.owner ?? "tom"), k = st.k ?? 150, dir = st.dir ?? 1, door = st.door ?? 1, q = { ...QUILT, ...(st.quilt ?? {}) };
  const turn = Math.min(25, st.turn ?? 25), tA = st.turnAt ?? 0.3, tD = st.turnDur ?? 0.6, rise = st.rise ?? 1.6, rD = st.riseDur ?? 0.5;
  const yawU = seg(t, tA, tD), riseU = seg(t, rise, rD), fearU = seg(t, rise + 0.1, 0.15), cupU = seg(t, rise, rD);
  const lookEnd = st.look ?? door, look = lerp(0.6 * door * yawU, lookEnd, cupU);
  const blink = fearU > 0 ? 0 : [2.5, 3.9].some((b) => t >= b && t < b + 0.12) ? 1 : 0;
  const e = st.expr ?? (fearU > 0.5 ? { state: "fear", look, blink } : { state: "calm", look, blink });
  const yaw = door * turn * yawU, breath = (st.breath ?? 0.006) * Math.sin(t * 2 * Math.PI / 3.6) * k;
  const pose = { expr: e }, c = colours(T), def = T.def, id = T.id, sp = def.faceSpec(id);
  const R = { head: { x: (st.x ?? 540), y: (st.y ?? 960) + breath, yaw, tilt: 75 * dir, nod: 0 } };
  const F = headFrame(R, k, def.heads[id.head]), ex = exprOf(pose), ctx = { k, id, pose, e: ex, owner: T.owner, c };
  const hair = def.hair(F, c, ctx), P = T.fig.P;
  // neck stub toward the body (local +y), hidden under the quilt
  const nw = 0.5 * P.neckW * k, a = F.p(0, 0.3), b = F.p(0, 0.95);
  const ax = [b[0] - a[0], b[1] - a[1]], al = Math.hypot(...ax), nr = [-ax[1] / al, ax[0] / al];
  let s = `<path d="${pathD([[a[0] + nr[0] * nw, a[1] + nr[1] * nw], [b[0] + nr[0] * nw * 1.1, b[1] + nr[1] * nw * 1.1], [b[0] - nr[0] * nw * 1.1, b[1] - nr[1] * nw * 1.1], [a[0] - nr[0] * nw, a[1] - nr[1] * nw]])}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
  const hs = toScreen(F, headLocal(F)), hd = smoothD(hs, true, 0.35);
  logHead({ owner: T.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: def.heads[id.head].w * k, jaw: F.p(0, F.chin * F.ry), neckTop: a, neckBase: b, k: 1, view: "front" });
  s += shape(hd, hs, c.skin, null, k) + earSvg(F, c, sp.earFrom ?? 0.3);
  if (hair.cap) { const cl = uid("h"); s += `<clipPath id="${cl}"><path d="${hd}"/></clipPath><path d="${smoothD(toScreen(F, hair.cap), true, 0.3)}" transform="translate(0,${n(0.06 * k)})" fill="${c.skinS}" clip-path="url(#${cl})"/>`; }
  const fb = faceSvg(F, sp, { brow: c.brow ?? c.hair, mouth: c.mouth }, ex);
  s += fb.svg + (def.face(F, c, fb, ctx) ?? "") + freckles(F, k, fb.nodY ?? 0);
  if (hair.cap) { const sc = toScreen(F, hair.cap); s += shape(smoothD(sc, true, 0.3), sc, c[hair.fill ?? "hair"], c[hair.shade ?? "hairS"], k, { band: 0.3 }); }
  s += (hair.front ?? "") + spikes(F, c, k);
  // the quilt collar: edge at local y e0 -> e1 (nose line = 0.1 hh under the eye centres), in the head's rolled frame
  const eyeY = fb.ey, e0 = 0.62, e1 = eyeY + 0.1, ey = lerp(e0, e1, riseU), fx = 0;   // collar centred on the head (not the yaw-shifted face centre)
  const edge = [[-1.0, 0.1], [-0.68, 0.06], [-0.3, 0.015], [0.1, -0.01], [0.5, 0.015], [0.85, 0.06], [1.0, 0.1]].map(([x, dy]) => [fx + x, ey + dy]);
  const wrap = st.cover === false ? [] : [[fx + 1.0, 1.1], [fx + 0.75, 1.4], [fx - 0.75, 1.4], [fx - 1.0, 1.1]];
  if (st.cover !== false) {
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
  // two knuckle bumps under the cloth, riding the edge (no arms): rounded, a crease between
  for (const sd of [-1, 1]) {
    const cx = fx + sd * 0.42, cy = ey + 0.05, bump = toScreen(F, [[cx - 0.17, cy + 0.06], [cx - 0.15, cy - 0.04], [cx - 0.05, cy - 0.1], [cx + 0.07, cy - 0.1], [cx + 0.16, cy - 0.04], [cx + 0.18, cy + 0.06]]);
    const bd = smoothD(bump, true, 0.4);
    s += `<path d="${bd}" fill="none" stroke="${q.ink}" stroke-width="${n(2 * inkW(k) * 0.8)}" stroke-linejoin="round"/><path d="${bd}" fill="${q.a}"/>`;
    s += line(toScreen(F, [[cx - 0.04, cy - 0.08], [cx - 0.03, cy + 0.04]]), q.shade, lineW(k)) + line(toScreen(F, [[cx + 0.07, cy - 0.07], [cx + 0.07, cy + 0.04]]), q.shade, lineW(k));
    s += line(toScreen(F, [[cx - 0.14, cy + 0.06], [cx + 0.17, cy + 0.06]]), q.shade, Math.max(1, 0.02 * k));
  }
  return s;
}

// ------------------------------------------------------------------------------------------------ the cat
const catPal = (light) => {
  const m = (h) => mix(h, "#f2a93b", 0.2 * light);
  const fur = m("#8a7a66");
  return { fur, furS: mix(fur, "#1a1040", 0.3), stripe: m("#4f4238"), white: m("#e6dccb"), whiteS: mix(m("#e6dccb"), "#1a1040", 0.22), nose: m("#c98a84"),
    eye: m("#c9c25a"), pupil: "#15121c", rim: "#ffb45a", mouth: "#3a1820", tongue: "#c9707a", tooth: "#f4ecdc" };
};
// a closed ribbon polygon around a centre line (points [x, y], full widths)
function ribbon(cs, ws, jag = 0) {
  const A = [], Bq = [];
  cs.forEach((p, i) => {
    const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    const j = jag ? (i % 2 ? jag : -jag * 0.2) : 0;
    A.push([p[0] - (dy / l) * (w + j), p[1] + (dx / l) * (w + j)]); Bq.push([p[0] + (dy / l) * (w + (jag ? (i % 2 ? -jag * 0.2 : jag) : 0)), p[1] - (dx / l) * (w + (jag ? (i % 2 ? -jag * 0.2 : jag) : 0))]);
  });
  return [...A, ...Bq.reverse()];
}
function crSample(a, m) {
  const N = a.length - 1, out = [], g = (q) => a[Math.max(0, Math.min(N, q))];
  for (let j = 0; j < m; j++) {
    const f = (j / (m - 1)) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * v + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * v * v + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * v * v * v)));
  }
  return out;
}
const SPINE_ARCH = [[13.5, 22.5], [9, 26.5], [3, 31], [-3, 33], [-9.5, 31.5], [-15.5, 28], [-20, 24.5], [-22.8, 21]];
const SPINE_FLAT = [[13.5, 24], [9, 25], [3, 25.2], [-3, 25], [-9.5, 24.5], [-15.5, 24], [-20, 22.5], [-22.8, 20]];
const BELLY_ARCH = [[-23.4, 15], [-20.5, 11.5], [-12, 15.5], [-4, 20], [4, 18.5], [10, 14.5], [13.8, 15.2], [16, 19]];
const BELLY_FLAT = [[-23.4, 15], [-20.5, 11.5], [-12, 14], [-4, 15.2], [4, 15], [10, 14.5], [13.8, 15.2], [16, 19]];

export function cat(st = {}) {
  const x = st.x ?? 540, y = st.y ?? 1500, k = st.k ?? 9, dir = (st.dir ?? 1) < 0 ? -1 : 1, t = st.t ?? 0, a = clamp(st.arch ?? 0.8, 0, 1.2), fur = clamp(st.fur ?? 1);
  const hiss = clamp(st.hiss ?? 0), alarm = st.alarm ?? 1, lash = st.lash ?? 0, rock = st.rock ?? 0, step = clamp(st.step ?? 0), light = st.light ?? 1, look = st.look ?? 0.6;
  const C = catPal(light), lw = Math.max(1, 0.2 * k), aa = a / 0.8;
  const X = (u) => x + u * dir * k, Y = (v) => y - v * k, Pt = (u, v) => [X(u), Y(v)], F = (u, v) => `${n(X(u))},${n(Y(v))}`;
  const spine = SPINE_FLAT.map((p, i) => [p[0] - rock, lerp(p[1], SPINE_ARCH[i][1], aa)]), belly = BELLY_FLAT.map((p, i) => [p[0] - rock, lerp(p[1], BELLY_ARCH[i][1], aa)]);
  const sc = (pts) => pts.map(([u, v]) => Pt(u, v));
  const body = smoothD(sc([...spine, ...belly]), true, 0.5);
  const shapes = [body], ink = [], fills = [];
  // legs: ribbons along [top, knee, ankle] + a paw; hind foot step: lift + 6 cm back
  const sw = Math.sin(Math.PI * step), hindDx = -6 * ease(step) * 1, lift = 3.2 * sw;
  const leg = (cs, ws, paw, dx = 0, up = 0) => {
    const pts = crSample(cs.map(([u, v]) => { const w = clamp((14 - v) / 14); return [u + dx * w, v + up * w]; }), 12), wd = crSample(ws.map((w, i) => [i, w]), 12).map((q) => q[1]);
    return { d: smoothD(sc(ribbon(pts.map(([u, v]) => [u, v]), wd)), true, 0.4), paw: [paw[0] + dx, paw[1] + up] };
  };
  const front = (u0) => leg([[8 - rock + u0 * 0.2, 19], [7.2 - rock * 0.5 + u0, 11.5], [10 + u0, 5.5], [11.2 + u0, 1.4]], [4.6, 3.2, 2.0, 2.2], [11.2 + u0, 1.4]);
  const hind = (u0, dx, up) => leg([[-15 - rock, 21], [-9 - rock * 0.5 + u0 * 0.3, 13], [-16 + u0, 7.5], [-14.4 + u0, 1.5]], [8, 4.6, 2.2, 2.4], [-14.4 + u0, 1.5], dx, up);
  const farF = front(3), nearF = front(0), farH = hind(5, 0, 0), nearH = hind(0, hindDx, lift);
  const paws = [nearF, nearH].map((L) => { const p = L.paw; return `M${n(X(p[0] - 1.6))},${n(Y(p[1] - 0.8))} Q${n(X(p[0] - 1.5))},${n(Y(p[1] + 1.5))} ${n(X(p[0] + 0.4))},${n(Y(p[1] + 1.6))} Q${n(X(p[0] + 3.2))},${n(Y(p[1] + 1.2))} ${n(X(p[0] + 3.0))},${n(Y(p[1] - 0.6))} Q${n(X(p[0] + 2))},${n(Y(p[1] - 1.6))} ${n(X(p[0] - 1.6))},${n(Y(p[1] - 0.8))} Z`; });
  const farPaws = [farF, farH].map((L) => { const p = L.paw; return `M${n(X(p[0] - 1.4))},${n(Y(p[1] - 0.8))} Q${n(X(p[0] - 1.3))},${n(Y(p[1] + 1.3))} ${n(X(p[0] + 0.5))},${n(Y(p[1] + 1.4))} Q${n(X(p[0] + 3))},${n(Y(p[1] + 1))} ${n(X(p[0] + 2.8))},${n(Y(p[1] - 0.6))} Z`; });
  const haunch = smoothD(sc([[-22, 14], [-21.5, 22], [-16, 26.5], [-9.5, 23], [-7.5, 15.5], [-11, 10.5], [-18, 10]].map(([u, v]) => [u - rock, v + (aa - 1) * -0.5 * 0 + 0])), true, 0.5);
  // head (local cm, +u forward, +v up, origin = head centre), tilted nose down, turned to the cupboard
  const hc = [17.6 - rock, 19.2], tilt = -18 * D2R, hs = 0.9, G = (u, v) => { const uu = u * hs, vv = v * hs; return Pt(hc[0] + uu * Math.cos(tilt) - vv * Math.sin(tilt), hc[1] + uu * Math.sin(tilt) + vv * Math.cos(tilt)); };
  const Gd = (u, v) => G(u, v).map(n).join(",");
  const skull = [[-4.4, 0.4], [-3.4, 3.2], [0, 4.4], [3.2, 3.4], [4.9, 1.6], [6.9, 0.5], [7.1, -0.7], [6.1, -1.6], [3.3, -2.3], [1.6, -3.8], [-1.6, -4.3], [-4, -2.9]].map(([u, v]) => G(u, v));
  const jawA = hiss * 24 * D2R, cnr = [3.3, -2.3], jw = [[3.3, -2.3], [6.1, -1.6], [5.7, -2.8], [3.7, -4.0], [1.6, -4.3]].map(([u, v]) => { const du = u - cnr[0], dv = v - cnr[1], c2 = Math.cos(-jawA), s2 = Math.sin(-jawA); return [cnr[0] + du * c2 - dv * s2, cnr[1] + du * s2 + dv * c2]; });
  const jawD = smoothD(jw.map(([u, v]) => G(u, v)), true, 0.3), skullD = smoothD(skull, true, 0.5);
  const neck = smoothD(sc([[13.4 - rock, 24.6], [15.2 - rock, 22.5], [17 - rock, 14.5], [13 - rock, 14.8], [10 - rock, 19]]), true, 0.5);
  // tail: a bottle brush held up in a hook, lashing about its root
  const ta = lash * D2R, r0 = [-22.4 - rock, 21.5], rot = ([u, v]) => { const du = u - r0[0], dv = v - r0[1]; return [r0[0] + du * Math.cos(ta) - dv * Math.sin(ta), r0[1] + du * Math.sin(ta) + dv * Math.cos(ta)]; };
  const tc = crSample([[-22.4 - rock, 21.5], [-26.2 - rock, 27.5], [-27.2 - rock, 35.5], [-24 - rock, 41.5], [-19.6 - rock, 41.2]].map(rot), 22);
  const tw = tc.map((_, j) => lerp(3.4, 7, Math.sin(Math.min(1, j / 8) * Math.PI / 2)) * (1 - 0.55 * Math.max(0, (j - 15) / 6) ** 1.5) * (0.5 + 0.5 * fur) + (fur ? 0 : -1));
  const tailPts = sc(ribbon(tc, tw, 0.7 * fur)), tailD = pathD(tailPts), tailSm = smoothD(sc(ribbon(tc, tw)), true, 0.4);
  const tailPath = fur ? tailD : tailSm;
  // tufts along the back (22 seeded, 1.2-2 cm, breathing +-0.15)
  const sp = crSample(spine, 60), cum = [0]; for (let i = 1; i < sp.length; i++) cum.push(cum[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
  let tuftD = [];
  if (fur > 0) for (let i = 0; i < 22; i++) {
    const want = (cum.at(-1) * (i + 0.5)) / 22, j = Math.max(1, cum.findIndex((c) => c >= want)), p = sp[j], q0 = sp[j - 1], tx = p[0] - q0[0], ty = p[1] - q0[1], tl = Math.hypot(tx, ty) || 1;
    const nu = ty / tl, nv = -tx / tl, up = nv >= 0 ? 1 : -1, len = (1.2 + 0.8 * hash(i, 1) + 0.15 * Math.sin(2 * Math.PI * (0.8 * t + i * 0.137))) * fur, wd = 0.65 + 0.3 * hash(i, 2), lean = 0.55 + 0.3 * hash(i, 4);
    const nn = [nu * up, nv * up], bk = [tx / tl, ty / tl], base = [-0.0, 0];
    const b1 = [p[0] - bk[0] * wd, p[1] - bk[1] * wd - 0.3], b2 = [p[0] + bk[0] * wd, p[1] + bk[1] * wd - 0.3], tip = [p[0] + nn[0] * len + bk[0] * len * lean, p[1] + nn[1] * len + bk[1] * len * lean];
    tuftD.push(`M${F(...b1)} L${F(...tip)} L${F(...b2)} Z`);
  }
  // ---- compose: shadow, far legs, then ONE ink pass and ONE fill pass over the near parts (+ head + neck), then markings
  let s = `<ellipse cx="${n(x)}" cy="${n(y + 0.3 * k)}" rx="${n(25 * k)}" ry="${n(2.6 * k)}" fill="#0c0714" opacity="0.30"/><ellipse cx="${n(x)}" cy="${n(y + 0.2 * k)}" rx="${n(20 * k)}" ry="${n(1.6 * k)}" fill="#0c0714" opacity="0.28"/>`;
  const far = [farF.d, farH.d, ...farPaws];
  s += far.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`).join("") + far.map((d) => `<path d="${d}" fill="${C.furS}"/>`).join("");
  s += `<path d="${farF.d}" fill="none"/>`;
  const parts = [{ d: tailPath, poly: !!fur }, { d: body }, { d: haunch }, { d: neck }, { d: nearF.d }, { d: nearH.d }, ...paws.map((d) => ({ d })), ...tuftD.map((d) => ({ d }))];
  s += parts.map((p) => `<path d="${p.d}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`).join("");
  // far ear (behind the head), head ink
  const earFar = [[-1.2, 3.6], [-5.8, 4.6], [-3.4, 1.6]].map(([u, v]) => G(u, v)), earNear = [[-0.2, 4], [-5.4, 6], [-2.6, 1.8]].map(([u, v]) => G(u, v));
  s += `<path d="${pathD(earFar)}" fill="${C.furS}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
  s += `<path d="${skullD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/><path d="${jawD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`;
  s += parts.map((p) => `<path d="${p.d}" fill="${C.fur}"/>`).join("");
  // markings clipped to body + legs + tail
  const cid = uid("cb"), cid2 = uid("ct");
  s += `<clipPath id="${cid}"><path d="${body}"/><path d="${haunch}"/><path d="${neck}"/><path d="${nearF.d}"/><path d="${nearH.d}"/></clipPath><g clip-path="url(#${cid})">`;
  const spineV = (u) => { for (let i = 0; i < spine.length - 1; i++) { const p = spine[i], q = spine[i + 1]; if (u <= p[0] && u >= q[0]) return lerp(p[1], q[1], (p[0] - u) / (p[0] - q[0] || 1)); } return spine[0][1]; };
  for (let i = 0; i < 9; i++) {
    const u = 9.2 - i * 2.9 - rock, v0 = spineV(u + rock) + 1.2, len = 11 - 3 * Math.abs(i - 3) / 4 - (i > 6 ? 1 : 0), lean = -1.4 - 0.1 * i;
    const cs = crSample([[u + 0.4, v0], [u + lean * 0.4, v0 - len * 0.5], [u + lean, v0 - len]], 7);
    s += `<path d="${pathD(sc(ribbon(cs, [1.9, 1.7, 1.4, 1.2, 0.9, 0.6, 0.2])))}" fill="${C.stripe}" opacity="0.92"/>`;
  }
  s += `<path d="${pathD(sc(ribbon(crSample(spine.slice(0, 7).map(([u, v]) => [u, v - 1.4]), 20), Array.from({ length: 20 }, () => 1.3))))}" fill="${C.stripe}"/>`;
  // white chest + belly
  s += `<path d="${smoothD(sc([[17, 22], [14.2, 21], [11.5, 16], [10, 12.8], [13.8, 12.8], [18, 16]]), true, 0.5)}" fill="${C.white}"/>`;
  s += `<path d="${smoothD(sc([[2.6, 17.6], [-4.6, 18.2], [-5.8, 14.2], [4, 13.2], [9, 14]].map(([u, v]) => [u - rock, v])), true, 0.5)}" fill="${C.white}" opacity="0.8"/>`;
  // leg bars + socks
  for (const L of [nearF, nearH, farF, farH]) { const p = L.paw; s += `<path d="${smoothD([...[[-1.7, 4.5], [-1.2, 5.6], [-0.4, 4.8], [0.4, 5.7], [1.2, 4.9], [2.0, 5.6], [2.6, 4.3]].map(([du, v]) => Pt(p[0] + du, p[1] - 1.4 + v - 3.4)), ...[[2.9, 0.2], [2.4, 0.4], [-0.5, 0.1], [-1.8, 0.2]].map(([du, v]) => Pt(p[0] + du, p[1] + v - 1.5))], true, 0.15)}" fill="${C.white}"/>`; }
  for (const [u, v] of [[8.4, 11], [8.7, 8.5], [-17, 8.4]]) s += `<path d="M${F(u - 2, v)} Q${F(u, v + 0.6)} ${F(u + 2.2, v - 0.2)}" fill="none" stroke="${C.stripe}" stroke-width="${n(0.8 * k)}" stroke-linecap="round" opacity="0.8"/>`;
  s += `</g>`;
  // tail rings + dark tip + stripes of the haunch
  s += `<clipPath id="${cid2}"><path d="${tailPath}"/></clipPath><g clip-path="url(#${cid2})">`;
  for (let j = 3; j < 22; j += 3) { const p = tc[j], q0 = tc[j - 1], dx = p[0] - q0[0], dy = p[1] - q0[1], l = Math.hypot(dx, dy) || 1; s += `<path d="M${n(X(p[0] - (dy / l) * 5 * dir))},${n(Y(p[1] + (dx / l) * 5))} L${n(X(p[0] + (dy / l) * 5 * dir))},${n(Y(p[1] - (dx / l) * 5))}" stroke="${C.stripe}" stroke-width="${n(1.15 * k)}" opacity="0.95"/>`; }
  s += `<circle cx="${n(X(tc.at(-1)[0]))}" cy="${n(Y(tc.at(-1)[1]))}" r="${n(2.6 * k)}" fill="${C.stripe}"/></g>`;
  s += `<path d="${haunch}" fill="none"/>`;
  for (let i = 0; i < 4; i++) { const u = -12 - i * 2.6 - rock, v = 24 - i * 0.5 - (i > 2 ? 1 : 0); s += `<path d="${pathD(sc(ribbon(crSample([[u + 1, v + 1], [u - 0.6, v - 3], [u - 1.6, v - 7]], 6), [1.6, 1.4, 1.2, 1, 0.7, 0.3])))}" fill="${C.stripe}" opacity="0.9" clip-path="url(#${cid})"/>`; }
  // ears flat back + head
  s += `<path d="${pathD(earNear)}" fill="${C.fur}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="${pathD([[-0.4, 3.6], [-3.8, 5], [-2.4, 2.4]].map(([u, v]) => G(u, v)))}" fill="${C.nose}" opacity="0.55"/>`;
  s += `<path d="${skullD}" fill="${C.fur}"/>`;
  const hcid = uid("ch"); s += `<clipPath id="${hcid}"><path d="${skullD}"/></clipPath><g clip-path="url(#${hcid})">`;
  s += `<path d="${smoothD([[3.2, -0.3], [5.6, -0.6], [7.4, -0.6], [7.2, -2.6], [4.4, -3.4], [1.2, -4.8], [1.6, -2.4]].map(([u, v]) => G(u, v)), true, 0.4)}" fill="${C.white}"/>`;
  for (const [ua, va, ub, vb] of [[-0.6, 4.6, -0.2, 1.6], [0.9, 4.5, 1.1, 2], [2.2, 4.1, 2.8, 2.6], [-3.4, 0.4, -0.8, -1.2], [-3.2, -1.4, -0.4, -2.6]]) s += `<path d="M${Gd(ua, va)} L${Gd(ub, vb)}" stroke="${C.stripe}" stroke-width="${n(0.65 * k)}" stroke-linecap="round"/>`;
  s += `</g>`;
  // mouth: open wedge + lower jaw + teeth + tongue
  if (hiss > 0.02) {
    const m0 = G(...cnr), up = G(6.1, -1.6), lo = G(...jw[1]), mid = G(4.6, -2.0), dk = [m0, up, lo, G(...jw[0])];
    s += `<path d="${pathD([G(3.3, -2.3), G(5.9, -1.5), G(...jw[1]), G(...jw[2]), G(...jw[0])])}" fill="${C.mouth}" stroke="${INK}" stroke-width="${n(lw * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="${smoothD([G(...jw[0]), mid, G(...jw[2])].map((p) => p), false, 0.4)}" fill="none"/>`;
    const tg = jw[2]; s += `<ellipse cx="${n(G(tg[0] - 1.2, tg[1] + 0.5)[0])}" cy="${n(G(tg[0] - 1.2, tg[1] + 0.5)[1])}" rx="${n(1.2 * k * hs)}" ry="${n(0.45 * k * hs)}" fill="${C.tongue}" transform="rotate(${n(-18 * dir)} ${n(G(tg[0] - 1.2, tg[1] + 0.5)[0])} ${n(G(tg[0] - 1.2, tg[1] + 0.5)[1])})"/>`;
    for (const [uu, vv, d2] of [[5.6, -1.5, -1], [4.3, -1.9, -1]]) s += `<path d="${pathD([G(uu - 0.35, vv), G(uu + 0.35, vv), G(uu, vv + d2 * 1.0)])}" fill="${C.tooth}"/>`;
    for (const [uu, vv] of [[5.4, -1.7], [4.0, -2.3]]) { const jx = (p) => { const du = p[0] - cnr[0], dv = p[1] - cnr[1], c2 = Math.cos(-jawA), s2 = Math.sin(-jawA); return [cnr[0] + du * c2 - dv * s2, cnr[1] + du * s2 + dv * c2]; }; const a1 = jx([uu - 0.3, vv - 0.6]), a2 = jx([uu + 0.3, vv - 0.6]), a3 = jx([uu, vv + 0.3]); s += `<path d="${pathD([G(...a1), G(...a2), G(...a3)])}" fill="${C.tooth}"/>`; }
  }
  s += `<path d="${jawD}" fill="${hiss > 0.02 ? C.white : C.white}" stroke="${INK}" stroke-width="${n(lw * 0.9)}" stroke-linejoin="round"/>`;
  s += `<path d="${skullD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round" opacity="0"/>`;
  // nose + eye (round pupil in alarm, glaring toward the cupboard) + whiskers back
  s += `<path d="${pathD([G(6.6, 0.7), G(7.5, 0.3), G(7.1, -0.7)])}" fill="${C.nose}" stroke="${INK}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round"/>`;
  const ew = (1.3 + 0.3 * alarm), ec = G(3.0, 1.5), bl = clamp(st.blink ?? 0);
  if (bl > 0.6) s += `<path d="M${n(ec[0] - ew * k / 2)},${n(ec[1])} Q${n(ec[0])},${n(ec[1] + 0.4 * k)} ${n(ec[0] + ew * k / 2)},${n(ec[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  else {
    const rx = ew * k / 2 * 1.05, ry = ew * k / 2 * (0.78 + 0.1 * alarm), ecid = uid("ce");
    s += `<clipPath id="${ecid}"><ellipse cx="${n(ec[0])}" cy="${n(ec[1])}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><ellipse cx="${n(ec[0])}" cy="${n(ec[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${C.eye}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/><g clip-path="url(#${ecid})"><circle cx="${n(ec[0] + look * dir * rx * 0.3)}" cy="${n(ec[1] + ry * 0.05)}" r="${n(ry * (0.62 + 0.2 * alarm))}" fill="${C.pupil}"/><circle cx="${n(ec[0] + look * dir * rx * 0.3 - ry * 0.28)}" cy="${n(ec[1] - ry * 0.3)}" r="${n(Math.max(1, ry * 0.2))}" fill="#fff" opacity="0.9"/></g><path d="M${n(ec[0] - rx)},${n(ec[1] - ry * 0.2)} Q${n(ec[0])},${n(ec[1] - ry * 1.5)} ${n(ec[0] + rx)},${n(ec[1] - ry * 0.1)}" fill="none" stroke="${INK}" stroke-width="${n(lw * 0.9)}" stroke-linecap="round"/>`;
  }
  for (const [ua, va, ub, vb] of [[6.0, -0.8, 1.5, -3.6], [6.0, -1.2, 1.0, -4.8], [5.8, -0.4, 0.8, -2.4]]) s += `<path d="M${Gd(ua, va)} L${Gd(ub, vb)}" stroke="${mix(C.white, "#ffffff", 0.3)}" stroke-width="${n(Math.max(0.7, 0.14 * k))}" stroke-linecap="round" opacity="0.8"/>`;
  // rim light (evening): the back, tail top, head top
  if (light > 0) {
    const rim = `opacity="${n(light * 0.7 * 10) / 10}" stroke-linecap="round" fill="none" stroke="${C.rim}"`;
    s += `<path d="${smoothD(sc(spine.slice(0, 7).map(([u, v]) => [u, v + 0.35])), false, 0.5)}" ${rim} stroke-width="${n(0.5 * k)}"/>`;
    s += `<path d="${smoothD(tc.filter((_, j) => j % 2 === 0).map(([u, v]) => [X(u) + 0.0, Y(v) - 0.0]).map(([px, py]) => [px - 0.0, py - 0.0 * k - 0.0]), false, 0.5)}" ${rim} stroke-width="${n(0.25 * k)}" opacity="0.0"/>`;
    s += `<path d="${smoothD([G(-3.4, 3.5), G(0, 4.7), G(3.2, 3.7)], false, 0.5)}" ${rim} stroke-width="${n(0.4 * k)}"/>`;
  }
  return s;
}
export function catAt(T, st = {}) {
  const hissU = seg(T, 22.7, 0.1) * (1 - seg(T, 23.7, 0.3)), rock = 2 * seg(T, 22.7, 0.25) * (1 - seg(T, 23.6, 0.5)) * 1;
  const lash = T >= 22.9 && T < 22.9 + 8 / 30 ? 12 * Math.sin(((T - 22.9) / (8 / 30)) * 2 * Math.PI) : 0;
  const step = seg(T, 23.4, 0.55);
  return cat({ ...st, hiss: hissU, rock, lash, step, alarm: 1, t: T - 22 });
}

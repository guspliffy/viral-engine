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
//   wool              elder garment robe: the shawl knitted (5 rows of leaf-V stitches 0.10 hh, a lit and a shade patch, fringe of 14 strokes).
// headInBed(t, st): the person's head rolled 75 deg on a pillow, the quilt collar rising from the chin to the nose line in fear.
//   st: person (required), x, y = head centre px, k (150), dir +1 | -1 (chin to screen left / right), door +1 | -1 (turns toward screen down / up),
//   turn (deg <= 25), turnAt (0.3 s), turnDur (0.6), rise (1.6 s), riseDur (0.5), look, quilt { a, b, c, shade, ink }, cover (false = edge +
//   knuckles only), expr, breath (0.006 hh). The person's freckles6 / spikes layers are drawn on the head too.
// Deterministic: seeded, no Math.random, no wall clock.
import { drawStock } from "./stock.mjs";
import { INK, n, D2R, clamp, lerp, mix, shadeOf, uid, smoothD, pathD, shape, line, ellipse, lineW, inkW, hull, P2, headFrame, headLocal, toScreen,
  faceSvg, earSvg, exprOf, bodyFrame, skirtPts, poly } from "./draw.mjs";
import { logHead } from "../../limbs.mjs";
import { tubeOutline } from "../../folklimbs.mjs";

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, d) => ease((t - a) / d);
const hash = (i, s = 0) => { const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

const SHAWL = { W: 0.74, D: 0.44, W2: 0.8, D2: 0.5, bot: 0.59, front: 0.8, back: 0.64, capLen: 0.62 };   // = elder.mjs SHAWL
const inPoly = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
const lowEdge = (q, x) => { let y = null; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const yy = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); if (y == null || yy > y) y = yy; } } return y; };

// run the figure's solve again for geometry only; its log entries are cut off
function geometry(person, pose0, at) {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((a) => (Array.isArray(globalThis[a]) ? globalThis[a].length : -1));
  const def = person.def, at2 = { ...at, k: at.k ?? 100, on: undefined }, pose = def.pose ? def.pose(pose0, at2) : pose0;
  const R = person.fig.solve(pose, at2);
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
const headOf = (person, G) => headFrame(G.R, G.k, person.def.heads[person.id.head]);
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
    const sp = lo.slice().sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])), pts = toScreen(F, sp), w = Math.max(1.5, 0.012 * k);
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
    const hl = headLocal(F, { grow: 1.07 }), lo = hl.filter((q) => q[1] >= -0.05), sp = lo.slice().sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])), pts = toScreen(F, sp), w = Math.max(1.5, 0.014 * k);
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

function colours(person, map = {}) {
  const C = (v) => (v == null ? null : v[0] === "#" ? v : map[v] ?? v), c = Object.fromEntries(Object.entries(person.colours).map(([a, v]) => [a, C(v)]));
  for (const [a, v] of Object.entries(c)) if (/^[a-z]+$/i.test(a) && !a.endsWith("S") && c[a + "S"] == null && v?.[0] === "#") c[a + "S"] = shadeOf(v);
  return c;
}
// the layers in draw order (= the Rawhead order: freckles, spikes, the closed nightshirt, toes; wool; then the Kuchisake school look)
export const LAYERS = { freckles6: frecklesLayer, spikes: spikesLayer, nightshirtClosed, toes: toeTicks, wool, randoseru, sailorCollar, candyCheek, schoolHat, strawHat, plaitFront };
export const LAYER_ORDER = ["freckles6", "spikes", "nightshirtClosed", "toes", "wool", "randoseru", "sailorCollar", "candyCheek", "schoolHat", "strawHat", "plaitFront"];
// layers that are BEHIND the body (drawn into drawStock's o.under, between the far limbs and the body) in front / 3/4 / profile views
const LOW_K = ["randoseru", "sailorCollar", "schoolHat", "strawHat", "plaitFront"];
export const BACK_LAYERS = { randoseru: randoseruUnder, sailorCollar: napeUnder, strawHat: strawUnder };
// person.layers = names from LAYERS (set by presets.mjs, or by hand: p.layers = ["toes"]); drawStock signature, logs one per figure per call
export function drawLayered(person, pose = {}, at = {}, o = {}) {
  const kk = at.k ?? 100, want = LAYER_ORDER.filter((name) => person.layers?.includes(name) && (kk >= 70 || LOW_K.includes(name)));   // below k 70 only the school look (hat, pack, collar) is drawn
  if (!want.length) return drawStock(person, pose, at, o);
  const G = geometry(person, pose, at), c = colours(person, o.map);
  const layer = want.map((name) => LAYERS[name](person, G, c)).join(""), back = want.map((name) => BACK_LAYERS[name]?.(person, G, c) ?? "").join("");
  const who = want.includes("plaitFront") ? withoutBackPlait(person) : person;
  return drawStock(who, pose, at, { ...o, over: (o.over ?? "") + layer, ...(back ? { under: (o.under ?? "") + back } : {}) });
}

// ------------------------------------------------------------------------------------------------ a head on the pillow (any stock person)
const QUILT = { a: "#A8543C", b: "#C8A060", c: "#5E7A6A", shade: "#8E4632", ink: "#4A2C30" };
export function headInBed(t, st = {}) {
  if (!st.person) throw new Error("headInBed: st.person (a makeStock / preset person) is required");
  const T = st.person, LY = T.layers ?? [], k = st.k ?? 150, dir = st.dir ?? 1, door = st.door ?? 1, q = { ...QUILT, ...(st.quilt ?? {}) };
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
  s += fb.svg + (def.face(F, c, fb, ctx) ?? "") + (LY.includes("freckles6") ? freckles(F, k, fb.nodY ?? 0) : "");
  if (hair.cap) { const sc = toScreen(F, hair.cap); s += shape(smoothD(sc, true, 0.3), sc, c[hair.fill ?? "hair"], c[hair.shade ?? "hairS"], k, { band: 0.3 }); }
  s += (hair.front ?? "") + (LY.includes("spikes") ? spikes(F, c, k) : "");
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

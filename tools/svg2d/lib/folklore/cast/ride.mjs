// Big kids RIDING (body B on the kelpie's back), traced from sheet B2 (trace/ride-seeds.json -> trace/ride/<view>.json.gz; seeds: trace/ride-seeds-gen.py).
// DRAFT, NOT PROVEN: written at the context limit, never rendered. Joints are by-eye estimates (see OPEN in reports3/l-ride.md).
//   drawRider({ view, x, y, H, pose, flip, id, expr, look, head }) -> SVG group string
//     view  side (ride side, faces right) | front (3/4 front, both legs hang) | mount (lies forward, leg trailing) | wave (near arm up) | push (crouch, "oh") | lean (head back, scream)
//     x, y  the SEAT: the point on the surface under the hips (the sheet's grey beam top = the kelpie's back line); H = head height px (as every actor)
//     head  "isla" (default: the sheet's own red-bonnet head) | "boyk" (head K) | "resi" (head R) | an actor / { actor, views } (as look.head)
//     pose  { neck, head } deg, blink 0..1, mouth 0..1 (donor heads), at [dx, dy] H on top of the seat shift
//     expr  optional donor view override: smile (front) laugh (tq) shock scream (boyk); the default per drawing is RIDE_HEAD below
//     look  { colors: { jumper, sleeve, leg, boot, cap, hair ... } } recolour by part name (seat colours of DESIGN.md section 3)
//   The sheet's grey beam is traced (part "beam") but never drawn. Arms and legs are the drawing (not rigged): nothing for the limb gate.
import fs from "node:fs";
import zlib from "node:zlib";
import { makeActor } from "./actor.mjs";
import { BONES, HEAD } from "./rig.mjs";
import { drawBoyK, neckFiller } from "./boyk.mjs";
import { drawResi } from "./resi.mjs";

const B = { pelvis: BONES.pelvis, torso: BONES.torso, neck: BONES.neck, head: BONES.head };
const HEADP = ["cap", "hair", "face", "ear", "earN", "earF", "braid", "braidN", "braidF"];
// joints in x4 crop px of each drawing (by eye): root, chest, neck (centre at the jaw), head (neck pivot = chin + 0.12 H)
const J = {
  side: { root: [700, 1000], chest: [850, 650], neck: [920, 470], head: [920, 405] },
  front: { root: [860, 1000], chest: [880, 700], neck: [900, 500], head: [900, 420] },
  mount: { root: [800, 1050], chest: [1200, 700], neck: [1380, 470], head: [1390, 400] },
  wave: { root: [780, 1000], chest: [800, 700], neck: [870, 480], head: [880, 400] },
  push: { root: [700, 800], chest: [850, 720], neck: [900, 530], head: [920, 470] },
  lean: { root: [650, 1000], chest: [780, 700], neck: [760, 460], head: [760, 400] },
};
const ORD = {   // draw order per drawing (the beam is left out)
  side: ["backing", "leg", "boot", "jumper", "neck", "collar", "hand", "sleeve", "braid", "cap", "hair", "ear", "face"],
  front: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "earN", "face"],
  mount: ["backing", "leg", "boot", "jumper", "sleeveF", "sleeveN", "hand", "neck", "collar", "braid", "cap", "hair", "ear", "face"],
  wave: ["backing", "leg", "boot", "jumper", "sleeveF", "handF", "collar", "braidN", "braidF", "sleeveN", "handN", "cap", "hair", "ear", "face"],
  push: ["backing", "legF", "bootF", "legN", "bootN", "jumper", "neck", "collar", "handF", "sleeveF", "handN", "sleeveN", "braidN", "braidF", "cap", "hair", "ear", "face"],
  lean: ["backing", "legF", "bootF", "legN", "bootN", "jumper", "sleeveF", "handF", "neck", "collar", "sleeveN", "handN", "braidN", "braidF", "cap", "hair", "ear", "face"],
};
export const RIG = Object.fromEntries(Object.entries(J).map(([v, joints]) => {
  const order = ORD[v], bind = Object.fromEntries(order.map((p) => [p, HEADP.includes(p) ? "head" : "torso"]));
  return [v, { jointsPx: joints, bones: B, bind, hidden: [], order }];
}));
const dir = new URL("./trace/ride/", import.meta.url);
export const drawRideBody = makeActor({ dir, RIG, name: "ride" });
// the seat point (head units from the drawing's origin), written into each trace by `python3 ride-seeds-gen.py --post`
const seatOf = (v) => { try { return JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(v + ".json.gz", dir)))).seat ?? [0, 0]; } catch { return [0, 0]; } };
// donor heads: each carries its own neck (bound to the head) so a tilted jaw leaves no gap over the body's neck (as boykOn)
const neckOnHead = (A, name) => makeActor({ dir: A.dir, RIG: Object.fromEntries(Object.entries(A.RIG).map(([v, r]) => [v, { ...r, bind: { ...r.bind, neck: "head" } }])), EXPR: A.EXPR, name });
export const RIDE_HEAD = {
  boyk: { actor: neckOnHead(drawBoyK, "boykn"), views: { side: "profile", front: "front", mount: "profile", wave: "tq", push: "shock", lean: "scream" } },
  resi: { actor: drawResi, views: { side: "profile", front: "front", mount: "profile", wave: "tq", push: "p4", lean: "tq" } },   // head R has no scream: never the nearest rider in shots 22, 27
};
function hisNeck(svg) {   // the donor's neck group (the last one) moves to just before the body's collar: over the body's neck
  const all = [...svg.matchAll(/<g data-part="neck">.*?<\/g>/gs)];
  if (all.length < 2 || !svg.includes('<g data-part="collar">')) return svg;
  const mine = all[all.length - 1][0];
  return svg.replace(mine, "").replace('<g data-part="collar">', mine + '<g data-part="collar">');
}
// ONE SCALE (fix round 4, Fable batch 2): the six drawings are traced at their own Hpx, but the drawn heads differ (lean tilts back, wave/push are smaller), so
// the rider is scaled per drawing so that the HEAD (cap + hair + face bbox, sqrt(w*h)) is HEAD_SIZE (x H) for every pose and every donor head. Measured, not by eye.
export const HEAD_SIZE = 1.0;
const parts = (svg, names) => { let a = [1e9, 1e9, -1e9, -1e9]; for (const n of names) for (const m of svg.matchAll(new RegExp(`<g data-part="${n}">(.*?)</g>`, "gs"))) for (const q of m[1].matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g)) { const px = +q[1], py = +q[2]; a = [Math.min(a[0], px), Math.min(a[1], py), Math.max(a[2], px), Math.max(a[3], py)]; } return a; };
export const headBox = (svg) => parts(svg, ["cap", "hair", "face"]);   // [x0, y0, x1, y1] of the head parts in an svg of the rider
const sizeCache = new Map();
export function headSize(view, head = "isla", expr, look = {}) {   // sqrt(w*h) of the head at H = 1 (unscaled drawing)
  const key = [view, typeof head === "string" ? head : "custom", expr ?? ""].join("|"); if (sizeCache.has(key)) return sizeCache.get(key);
  const b = headBox(drawRider({ view, head, expr, look, H: 100, id: "m", scale: false })), v = Math.sqrt((b[2] - b[0]) * (b[3] - b[1])) / 100; sizeCache.set(key, v); return v;
}
export function drawRider({ view = "side", head = "isla", expr, look = {}, pose = {}, x = 0, y = 0, H = 120, flip = 1, id = "rider", scale = true } = {}) {
  if (scale) H *= HEAD_SIZE / headSize(view, head, expr);
  const s = seatOf(view), donor = typeof head === "string" ? RIDE_HEAD[head] : head;
  let h = donor ? { ...donor, views: { ...donor.views } } : null;
  if (h && expr && h.actor.EXPR?.[expr]) h.views[view] = h.actor.EXPR[expr];
  const at = [(pose.at?.[0] ?? 0) - s[0] * flip, (pose.at?.[1] ?? 0) - s[1]];
  const svg = drawRideBody({ view, x, y, H, flip, id, pose: { ...pose, at }, look: { ...look, ...(h ? { head: h } : {}) } });
  return h ? capGrey(head === "boyk" ? neckFiller(hisNeck(svg)) : hisNeck(svg), look.colors?.cap, head) : svg;   // boyk: the tq neck filler takes the collar colour once the body is drawn (no #8e753a bar in the wave head)
}
// boyk's shock / tq / profile traces keep some of the cap's grey rib shades in the HAIR (and one FACE) part (the generic recolour leaves them grey-blue: a blue band across a brown cap).
// They get the seat's cap colour at the same lightness (grey -> cap colour scaled to the grey's lightness). Only grey, light fills of the hair group are touched.
function capGrey(svg, cap, head) {
  if (!cap || head !== "boyk") return svg;
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lum = (c) => { const [r, g, b] = rgb(c); return 0.299 * r + 0.587 * g + 0.114 * b; }, base = rgb(cap), lc = lum(cap);
  const hue = (c) => { const [r, g, b] = rgb(c).map((v) => v / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const hc = hue(cap), sat = (c) => { const [r, g, b] = rgb(c); return (Math.max(r, g, b) - Math.min(r, g, b)) / 255; };
  svg = svg.replace(/<g data-part="cap">(.*?)<\/g>/gs, (m) => m.replace(/fill="(#[0-9a-f]{6})"/g, (a, c) => {   // the rib's seam line recolours to green / violet on a warm or cool cap: an off-hue light fill takes the cap colour
    const dh = Math.abs(((hue(c) - hc + 540) % 360) - 180); if (lum(c) < 70 || sat(c) < 0.12 || dh < 35) return a;
    const q = base.map((v) => Math.max(0, Math.min(255, Math.round(v * lum(c) / lc)))); return `fill="#${q.map((v) => v.toString(16).padStart(2, "0")).join("")}"`; }));
  return svg.replace(/<g data-part="(?:hair|face)">(.*?)<\/g>/gs, (m) => m.replace(/fill="(#[0-9a-f]{6})"/g, (a, c) => { const [r, g, b] = rgb(c); if (Math.max(r, g, b) - Math.min(r, g, b) > 28 || lum(c) < 70) return a;
    const q = base.map((v) => Math.max(0, Math.min(255, Math.round(v * lum(c) / lc))));   // the cap colour at the grey's lightness
    return `fill="#${q.map((v) => v.toString(16).padStart(2, "0")).join("")}"`; }));
}

// ---- the nine seats (DESIGN.md section 3: head, body w / h, jumper, cap or hair) and seating on the kelpie
//   drawSeat({ seat: 1..9, view, x, y, H, flip, id, expr, pose }) = drawRider with the seat's head, size and colours (seat 1 = Isla's own B2 head).
const jc = (c) => ({ jumper: c, sleeve: c, collar: c, backing: c });
export const SEATS = {
  1: { head: "isla", look: { colors: jc("#5f6b3a") } },
  2: { head: "resi", body: { w: 0.95, h: 1.02 }, look: { colors: { ...jc("#8d6a2f"), hair: "#2b2024" } } },
  3: { head: "boyk", body: { w: 1.05, h: 0.95 }, look: { colors: { ...jc("#36575b"), cap: "#c9922e" } } },
  4: { head: "boyk", body: { w: 0.9, h: 1.08 }, look: { colors: { ...jc("#5a3f5c"), cap: "#6b4429" } } },
  5: { head: "boyk", body: { w: 1.15, h: 1.1 }, look: { colors: { ...jc("#2f3558"), cap: "#6a7f96", hair: "#2b2024" } } },
  6: { head: "resi", body: { w: 1.0, h: 0.95 }, look: { colors: { ...jc("#6f5f7e"), hair: "#d9a55a" } } },
  7: { head: "boyk", body: { w: 1.1, h: 0.92 }, look: { colors: { ...jc("#56627a"), cap: "#9b5a2c" } } },
  8: { head: "boyk", body: { w: 0.95, h: 1.0 }, look: { colors: { ...jc("#8a4a2c"), cap: "#5f6b3a" } } },
  9: { head: "resi", body: { w: 0.88, h: 0.9 }, look: { colors: { ...jc("#3f5a44"), hair: "#a7472e" } } },
};
export function drawSeat({ seat = 1, view = "side", look = {}, pose = {}, ...o } = {}) {
  const S = SEATS[seat]; if (!S) throw new Error("no seat " + seat);
  return drawRider({ ...o, view, head: S.head, pose, look: { ...S.look, ...(S.body ? { body: S.body } : {}), ...look, colors: { ...S.look.colors, ...(look.colors ?? {}) } } });
}
// the kelpie's back line from its drawn SVG (screen px): the upper envelope of the barrel + fore + hind parts (not the neck), as y(x) (linear between 6 px bins; null outside the barrel)
export function backLine(kelpieSvg) {
  const m = ["barrel", "fore", "hind"].map((n) => kelpieSvg.match(new RegExp(`<g data-part="${n}">(.*?)</g>`, "s"))?.[1] ?? "").join(" "); if (!m.trim()) throw new Error("no barrel part in the kelpie svg");
  const pts = [...m.matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g)].map((a) => [+a[1], +a[2]]), bin = 6, top = new Map();
  for (const [px, py] of pts) { const k = Math.round(px / bin); if (!top.has(k) || py < top.get(k)) top.set(k, py); }
  const ks = [...top.keys()].sort((a, b) => a - b);
  return (x) => { const k = x / bin; let lo = null, hi = null; for (const q of ks) { if (q <= k) lo = q; if (q >= k && hi === null) hi = q; }
    if (lo === null || hi === null) return null; return lo === hi ? top.get(lo) : top.get(lo) + (top.get(hi) - top.get(lo)) * (k - lo) / (hi - lo); };
}
// A rider seated on a kelpie (kelpie svg drawn first): seat y = the back line at x, the rider turned to the line's slope under the hands (|tilt| <= maxTilt deg),
// then lifted / sunk (<= 0.1 H) so the hands rest ON the line. Returns { svg, tilt, gap } (gap = hands vs the line in px after the fit: + floating, - sunk).
export function seatOnKelpie(kelpieSvg, { seat = 1, view = "side", x = 0, H = 120, maxTilt = 14, id = "rider", ...o } = {}) {
  const bl = backLine(kelpieSvg), y0 = bl(x); if (y0 == null) throw new Error("no back line at x " + x);
  const hands = (svg) => { const out = []; for (const m of svg.matchAll(/<g data-part="hand([NF]?)">(.*?)<\/g>/gs)) { const pts = [...m[2].matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g)].map((q) => [+q[1], +q[2]]);
    if (!pts.length) continue; const ym = Math.max(...pts.map((p) => p[1])); if (ym < y0 - 0.5 * H) continue; out.push(   // a raised hand (the wave) is not a contact
      pts.filter((p) => p[1] > ym - 0.1 * H)); } return out; };
  let svg = drawSeat({ seat, view, x, y: y0, H, id, ...o }), hs = hands(svg), tilt = 0, dy = 0, gaps = [];
  if (hs.length) {
    const hp = hs.flat(), hx = hp.reduce((a, p) => a + p[0], 0) / hp.length, ys = bl(hx);
    if (ys != null && Math.abs(hx - x) > 0.05 * H) tilt = Math.max(-maxTilt, Math.min(maxTilt, Math.atan2(ys - y0, hx - x) * 180 / Math.PI));
    const rotBy = (t) => { const a = t * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (p) => { const u = p[0] - x, v = p[1] - y0; return [x + u * c - v * s, y0 + u * s + v * c]; }; };
    const fit = (t) => { const rot = rotBy(t), g = hs.map((pts) => { const v = pts.map(rot).map((p) => (bl(p[0]) ?? NaN) - p[1]).filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; });
      const d = Math.max(-0.15 * H, Math.min(0.15 * H, g.reduce((a, b) => a + b, 0) / g.length)); return { d, res: g.map((v) => v - d) }; };
    if (hs.length > 1) {   // two hands on a sloped back: search the tilt (0.5 deg steps, near the slope first) that puts BOTH hands on the line
      const t0 = tilt; let best = null;
      for (let t = -maxTilt; t <= maxTilt + 1e-9; t += 0.5) { const f = fit(t), c = Math.max(...f.res.map(Math.abs)) + 0.02 * Math.abs(t - t0); if (!best || c < best.c) best = { c, t }; }
      tilt = best.t;
    }
    const f = fit(tilt); dy = f.d; gaps = f.res;   // gaps: each hand vs the line after the shift (+ floats, - sunk)
  }
  const hb = headBox(svg), ca = tilt * Math.PI / 180, hc = [[hb[0], hb[1]], [hb[2], hb[1]], [hb[0], hb[3]], [hb[2], hb[3]]].map((p) => { const u = p[0] - x, v = p[1] - y0; return [x + u * Math.cos(ca) - v * Math.sin(ca), y0 + u * Math.sin(ca) + v * Math.cos(ca) + dy]; });
  const head = [Math.min(...hc.map((p) => p[0])), Math.min(...hc.map((p) => p[1])), Math.max(...hc.map((p) => p[0])), Math.max(...hc.map((p) => p[1]))];   // the head bbox on screen (for the overlap check)
  return { head, svg: `<g transform="translate(0,${Math.round(dy * 10) / 10}) rotate(${Math.round(tilt * 10) / 10} ${Math.round(x * 10) / 10} ${Math.round(y0 * 10) / 10})">${svg}</g>`, tilt, dy, gaps };
}

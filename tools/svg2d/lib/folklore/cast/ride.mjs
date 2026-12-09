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
import { drawBoyK } from "./boyk.mjs";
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
export function drawRider({ view = "side", head = "isla", expr, look = {}, pose = {}, x = 0, y = 0, H = 120, flip = 1, id = "rider" } = {}) {
  const s = seatOf(view), donor = typeof head === "string" ? RIDE_HEAD[head] : head;
  let h = donor ? { ...donor, views: { ...donor.views } } : null;
  if (h && expr && h.actor.EXPR?.[expr]) h.views[view] = h.actor.EXPR[expr];
  const at = [(pose.at?.[0] ?? 0) - s[0] * flip, (pose.at?.[1] ?? 0) - s[1]];
  const svg = drawRideBody({ view, x, y, H, flip, id, pose: { ...pose, at }, look: { ...look, ...(h ? { head: h } : {}) } });
  return h ? hisNeck(svg) : svg;
}

// ---- the nine seats (DESIGN.md section 3: head, body w / h, jumper, cap or hair) and seating on the kelpie
//   drawSeat({ seat: 1..9, view, x, y, H, flip, id, expr, pose }) = drawRider with the seat's head, size and colours (seat 1 = Isla's own B2 head).
const jc = (c) => ({ jumper: c, sleeve: c, collar: c });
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
  let svg = drawSeat({ seat, view, x, y: y0, H, id, ...o }), hs = hands(svg), tilt = 0, dy = 0;
  if (hs.length) {
    const hp = hs.flat(), hx = hp.reduce((a, p) => a + p[0], 0) / hp.length, ys = bl(hx);
    if (ys != null && Math.abs(hx - x) > 0.05 * H) tilt = Math.max(-maxTilt, Math.min(maxTilt, Math.atan2(ys - y0, hx - x) * 180 / Math.PI));
    const rot = (p) => { const a = tilt * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), u = p[0] - x, v = p[1] - y0; return [x + u * c - v * s, y0 + u * s + v * c]; };
    const g = hs.map((pts) => { const q = pts.map(rot), v = q.map((p) => (bl(p[0]) ?? NaN) - p[1]).filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; });
    dy = Math.max(-0.1 * H, Math.min(0.1 * H, g.reduce((a, b) => a + b, 0) / g.length));
    hs = hs.map((pts) => pts.map(rot)); var gaps = hs.map((pts) => pts.reduce((a, p) => a + ((bl(p[0]) ?? p[1]) - p[1] - dy), 0) / pts.length);
  }
  return { svg: `<g transform="translate(0,${Math.round(dy * 10) / 10}) rotate(${Math.round(tilt * 10) / 10} ${Math.round(x * 10) / 10} ${Math.round(y0 * 10) / 10})">${svg}</g>`, tilt, dy, gaps: gaps ?? [] };
}

// Folklore base people (4 Dec 2026, base step 2a). A person = a folkFigure (lib/folklimbs.mjs: the shared limb skeleton with its guards
// and logs) + a painterly skin drawn with one look (folklore/look.mjs). The folklore first look (kit SKIN-RULES "Folklore"): slim bodies,
// longer limbs, smaller heads, almond eyes with small pupils, thin dark outlines, flat fills + one shade tone, bold colour; hands are
// simple mittens. A video does NOT redraw people: it picks a base person, changes its data (colours, garment, hair, extras) and poses it.
// New faces, costumes or a hero look are still designed by Fable (the design split); the design comes back as a person spec below.
//   import { PEOPLE, person, drawPerson } from "./folklore/people.mjs";
//   const girl = person({ ...PEOPLE.child, owner: "girl", top: { col: "cloth1" } });     // colours are look keys (LK.M) or hex
//   svg += drawPerson(LK, girl, pose, { x: 540, y: 1600, k: 120, yaw: 30 });           // pose: kit pose (MOVES from lib/kit/moves.mjs work as is)
//   drawPerson(..., { under: svg }) draws `under` between the far limbs and the body (a held prop behind the hand), { over } on top.
// spec: { owner, prop (proportion set or a measured object), skin, skinT, hair: { kind: "short" | "long" | "bun" | "wrap" | "bald", col, colT },
//         top: { col, colT, sleeve (0 bare .. 1 to the wrist) }, bottom: { kind: "trousers" | "skirt" | "dress" | "robe", col, colT, hem (hh above
//         the floor for skirt / dress / robe) }, shoe: { col } | null (bare feet), face: { brow, mouth } defaults, extra(ctx) -> svg drawn on top }
// The face reads pose.expr { open (eye 0..1.2), look (-1..1 sideways), lookY, brow (-1 angry .. 1 scared), part (mouth open 0..1), smile } and pose.blink.
import { folkFigure } from "../folklimbs.mjs";
import { logHead } from "../limbs.mjs";
import { smoothPath, ink, paint, mix, n, INK } from "./look.mjs";

const D2R = Math.PI / 180;
export const PEOPLE = {
  woman: { owner: "woman", prop: "slimWoman", skin: "skin", skinT: "skinT", hair: { kind: "bun", col: "hair", colT: "hairT" }, top: { col: "cloth2", colT: "cloth2T", sleeve: 0.9 }, bottom: { kind: "dress", col: "cloth2", colT: "cloth2T", hem: 0.9 }, shoe: { col: "shoe" } },
  man: { owner: "man", prop: "slim", skin: "skin", skinT: "skinT", hair: { kind: "short", col: "hair", colT: "hairT" }, top: { col: "cloth4", colT: "cloth4T", sleeve: 1 }, bottom: { kind: "trousers", col: "cloth3", colT: "cloth3T" }, shoe: { col: "shoe" } },
  child: { owner: "child", prop: "slimChild", skin: "skin", skinT: "skinT", hair: { kind: "short", col: "hair", colT: "hairT" }, top: { col: "cloth1", colT: "cloth1T", sleeve: 0.4 }, bottom: { kind: "dress", col: "cloth1", colT: "cloth1T", hem: 1.6 }, shoe: null },
  elder: { owner: "elder", prop: "elder", skin: "skinPale", skinT: "skinPaleT", hair: { kind: "wrap", col: "cloth3", colT: "cloth3T" }, top: { col: "cloth2", colT: "cloth2T", sleeve: 1 }, bottom: { kind: "robe", col: "cloth2", colT: "cloth2T", hem: 0.3 }, shoe: { col: "shoe" } },
};
export const person = (spec) => ({ ...spec, fig: folkFigure({ owner: spec.owner ?? "person", prop: spec.prop ?? "slim" }) });
const C = (LK, v) => (v == null ? null : v[0] === "#" ? v : LK.M[v] ?? v);
const P2 = (p) => [p[0], p[1]];
const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
let CLIP = 0;   // clip ids per page; reset by drawPerson's caller via resetIds() at the start of a frame (deterministic per frame)
export const resetIds = () => { CLIP = 0; };

// the torso outline: shoulders -> waist -> hips, rounded; at a side view the chest gets depth from the facing direction
function torsoPts(R, k, P) {
  const T = R.torso, f = R.fwd, ch = 0.32 * P.torsoDepth * k, sh = [T.shoulderL, T.shoulderR].map(P2), hp = [T.hipL, T.hipR].map(P2);
  const wa = P2(T.waist), wL = [wa[0] + (hp[0][0] - T.pelvis[0]) * 0.95, wa[1]], wR = [wa[0] + (hp[1][0] - T.pelvis[0]) * 0.95, wa[1]];
  const fx = f[0] * ch, fy = f[1] * ch, hw = Math.max(0.3 * P.hw * k, Math.abs(hp[0][0] - hp[1][0]) / 2 + 0.4 * P.legW * k);
  const pc = P2(T.pelvis), pl = [pc[0] - hw, pc[1] + 0.12 * k], pr = [pc[0] + hw, pc[1] + 0.12 * k];
  const [sl, sr] = sh[0][0] <= sh[1][0] ? sh : [sh[1], sh[0]];
  const [wl, wr] = wL[0] <= wR[0] ? [wL, wR] : [wR, wL];
  const nk = P2(T.neck);
  const aw = 0.5 * (P.armW ?? 0.3) * k;
  return [[nk[0] - 0.1 * k + fx * 0.3, nk[1]], [lerp2(nk, sl, 0.55)[0], lerp2(nk, sl, 0.55)[1] + 0.06 * k], [sl[0] - aw * 0.6, sl[1] + 0.16 * k], [lerp2(sl, wl, 0.5)[0] - 0.08 * k + Math.min(0, fx), lerp2(sl, wl, 0.5)[1]], [wl[0], wl[1]], pl, [pc[0], pc[1] + 0.2 * k], pr, [wr[0], wr[1]], [lerp2(sr, wr, 0.5)[0] + 0.08 * k + Math.max(0, fx), lerp2(sr, wr, 0.5)[1] + fy], [sr[0] + aw * 0.6, sr[1] + 0.16 * k], [lerp2(nk, sr, 0.55)[0], lerp2(nk, sr, 0.55)[1] + 0.06 * k], [nk[0] + 0.1 * k + fx * 0.3, nk[1]]];
}
// a skirt / dress / robe from the waist to the hem line that follows the knees (never a fixed shape: it moves with every pose)
function skirtPts(R, k, hemH, flare) {
  const P = R.P, T = R.torso, wa = P2(T.waist), hipW = Math.abs(P.hipL[0] - P.hipR[0]) / 2 + 0.3 * k;
  const knees = [P.kneeL, P.kneeR], ank = [P.ankleL, P.ankleR];
  const hemPt = (S) => { const kn = S === 0 ? knees[0] : knees[1], an = S === 0 ? ank[0] : ank[1], u = hemH >= 1.5 ? 0.15 : hemH >= 0.8 ? 0.55 : 0.92; return lerp2(P2(kn), P2(an), u); };
  const a = hemPt(0), b = hemPt(1), [hl, hr] = a[0] <= b[0] ? [a, b] : [b, a], w = flare * k + 0.2 * k;
  // the waist edge = the torso's own waist width (Jonny 3 Dec "the hips look weird": nothing at the hips wider than the waist + a little), then it flares
  const ww = Math.min(hipW * 0.75, 0.42 * k), legOut = Math.abs(P.hipL[0] - P.hipR[0]) / 2 + 0.3 * k, pw = Math.max(ww + 0.06 * k, legOut);
  return [[wa[0] - ww, wa[1] - 0.05 * k], [T.pelvis[0] - pw, T.pelvis[1]], [hl[0] - w, hl[1]], [(hl[0] + hr[0]) / 2, Math.max(hl[1], hr[1]) + 0.08 * k], [hr[0] + w, hr[1]], [T.pelvis[0] + pw, T.pelvis[1]], [wa[0] + ww, wa[1] - 0.05 * k]];
}
// the head: an egg with a small chin, almond eyes with small pupils, a simple mouth, hair by kind; yaw turns the face across the egg, back = hair only
function headSvg(LK, s, R, pose, id) {
  const h = R.head, k = h.k, yaw = ((h.yaw % 360) + 540) % 360 - 180, sy = Math.sin(yaw * D2R), cy = Math.cos(yaw * D2R), tilt = h.tilt ?? 0, nod = (h.nod ?? 0) / 40;
  const rx = 0.36 * k, ry = 0.5 * k, skin = C(LK, s.skin), skinT = C(LK, s.skinT), hair = s.hair ?? {}, hc = C(LK, hair.col ?? "hair"), hcT = C(LK, hair.colT ?? hair.col ?? "hairT");
  const rot = (x, y) => { const a = tilt * D2R; return [h.x + x * Math.cos(a) - y * Math.sin(a), h.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const egg = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * Math.PI, c = Math.cos(a), sn = Math.sin(a), chin = sn > 0 ? 1 - 0.18 * sn * sn * (1 - Math.abs(c)) : 1; return rot(c * rx * (sn > 0 ? 0.9 : 1) * chin + sy * 0.04 * k * (sn > 0 ? 1 : 0), sn * ry); });
  let o = "";
  if (hair.kind === "long" || hair.kind === "wrap") o += paint([rot(-rx * 1.15, -0.2 * k), rot(-rx * 1.2, 0.55 * k), rot(0, 0.7 * k), rot(rx * 1.2, 0.55 * k), rot(rx * 1.15, -0.2 * k)], { id: `${id}hb`, fill: hc, shade: hcT, side: -Math.sign(sy || 1), off: 0.06 * k, ink: 0.6 });
  o += paint(egg, { id: `${id}hd`, fill: skin, shade: skinT, side: sy >= 0 ? -1 : 1, off: 0.05 * k, ink: 0.7 });
  const back = cy < -0.2;
  // hair cap (the back of the head is all hair)
  const cap = back ? egg.map((p) => p) : hair.kind === "bald" ? null : Array.from({ length: 12 }, (_, i) => { const a = Math.PI + i / 11 * Math.PI, cx = -sy * 0.08 * k; return rot(cx + Math.cos(a) * rx * 1.04, -0.08 * k + Math.sin(a) * ry * 1.04 * (i === 0 || i === 11 ? 0.5 : 1)); }).concat([rot(rx * 0.6 - sy * 0.25 * k, -0.22 * k), rot(-rx * 0.6 - sy * 0.25 * k, -0.22 * k)]);
  if (cap) o += paint(cap, { id: `${id}hc`, fill: hc, shade: hcT, side: -Math.sign(sy || 1), off: 0.05 * k, ink: 0.6 });
  if (hair.kind === "bun" && !back) { const b = rot(sy * -0.3 * k, -0.62 * k); o += paint(Array.from({ length: 10 }, (_, i) => [b[0] + Math.cos(i / 10 * 2 * Math.PI) * 0.17 * k, b[1] + Math.sin(i / 10 * 2 * Math.PI) * 0.14 * k]), { id: `${id}hn`, fill: hc, shade: hcT, ink: 0.6 }); }
  if (back) return o;
  // face: features slide across the egg with the yaw and drop with the nod
  const e = pose.expr ?? {}, open = (pose.blink ? 0.08 : 1) * (e.open ?? 1), look = (e.look ?? 0) * 0.04 * k, lookY = (e.lookY ?? 0) * 0.03 * k, brow = e.brow ?? 0;
  const fx = sy * 0.62 * rx, fy = nod * 0.12 * k, ex = 0.15 * k * Math.max(0.35, Math.abs(cy));
  for (const sd of [-1, 1]) {
    if (Math.abs(sy) > 0.75 && Math.sign(sy) !== sd) continue;   // the far eye is hidden past a 3/4 view
    const c = rot(fx + sd * ex, 0.02 * k + fy), w = 0.085 * k * Math.max(0.5, Math.abs(cy) + 0.3), hgt = 0.04 * k * open;
    o += `<path d="${smoothPath([[c[0] - w, c[1]], [c[0], c[1] - hgt], [c[0] + w, c[1]], [c[0], c[1] + hgt * 0.7]], true, 0.6)}" fill="${C(LK, "eye")}" stroke="${INK}" stroke-width="${n(0.02 * k)}"/>`;
    if (open > 0.2) o += `<circle cx="${n(c[0] + look)}" cy="${n(c[1] + lookY)}" r="${n(0.022 * k * Math.min(1, open))}" fill="${C(LK, "pupil")}"/>`;
    const bl = rot(fx + sd * ex - 0.08 * k, -0.07 * k + fy - brow * sd * 0.0), br = rot(fx + sd * ex + 0.08 * k, -0.07 * k + fy - brow * 0.03 * k * (sd > 0 ? 1 : -1) * -1);
    o += `<path d="M${n(bl[0])},${n(bl[1] + (brow < 0 && sd < 0 ? -brow * 0.03 * k : 0))} Q${n((bl[0] + br[0]) / 2)},${n(bl[1] - 0.03 * k - brow * 0.02 * k)} ${n(br[0])},${n(br[1] + (brow < 0 && sd > 0 ? -brow * 0.03 * k : 0))}" fill="none" stroke="${C(LK, s.hair?.kind === "wrap" ? "hairGrey" : "hair")}" stroke-width="${n(0.03 * k)}" stroke-linecap="round"/>`;
  }
  const m = rot(fx * 1.05, 0.26 * k + fy), mw = 0.07 * k * Math.max(0.5, Math.abs(cy)), part = e.part ?? 0, smile = e.smile ?? 0;
  o += part > 0.1 ? `<path d="${smoothPath([[m[0] - mw, m[1]], [m[0], m[1] - 0.01 * k - smile * 0.02 * k], [m[0] + mw, m[1]], [m[0], m[1] + part * 0.08 * k]], true, 0.6)}" fill="${C(LK, "mouth")}" stroke="${INK}" stroke-width="${n(0.015 * k)}"/>`
    : `<path d="M${n(m[0] - mw)},${n(m[1] - smile * 0.02 * k)} Q${n(m[0])},${n(m[1] + 0.02 * k + smile * 0.03 * k)} ${n(m[0] + mw)},${n(m[1] - smile * 0.02 * k)}" fill="none" stroke="${INK}" stroke-width="${n(0.02 * k)}" stroke-linecap="round"/>`;
  if (Math.abs(sy) > 0.3) { const ns = rot(fx + Math.sign(sy) * 0.18 * rx, 0.13 * k + fy); o += `<path d="M${n(ns[0])},${n(ns[1] - 0.08 * k)} L${n(ns[0] + Math.sign(sy) * 0.05 * k)},${n(ns[1])} L${n(ns[0])},${n(ns[1] + 0.01 * k)}" fill="none" stroke="${skinT}" stroke-width="${n(0.02 * k)}" stroke-linejoin="round"/>`; }
  return o;
}

// one person, one frame -> svg. at = { x, y, k, yaw, rot, on (floor surface id for contactcheck) }; o = { under, over, id }
export function drawPerson(LK, s, pose = {}, at = {}, o = {}) {
  const R = s.fig.solve(pose, at), k = at.k, Pp = R.fig ?? s.fig.P, id = o.id ?? `${s.owner}${CLIP++}`, skin = C(LK, s.skin), skinT = C(LK, s.skinT);
  const top = s.top ?? {}, bot = s.bottom ?? { kind: "trousers" }, tc = C(LK, top.col), tcT = C(LK, top.colT ?? top.col), bc = C(LK, bot.col), bcT = C(LK, bot.colT ?? bot.col), shoe = s.shoe ? C(LK, s.shoe.col) : null;
  const light = R.fwd[0] >= 0 ? 1 : -1;
  const part = (p, j) => {
    const nm = p.name, limb = nm.slice(0, -1), cid = `${id}${nm}${j}`;
    if (limb === "arm") { const sl = top.sleeve ?? 1; return sl >= 0.95 ? paint(p.outline, { id: cid, fill: tc, shade: tcT, side: light, off: 0.04 * k, ink: 0.7 }) : paint(p.outline, { id: cid, fill: skin, shade: skinT, side: light, off: 0.04 * k, ink: 0.7 }) + (sl > 0.05 ? sleeveSvg(R, p.side, sl, k, tc, tcT, cid) : ""); }
    if (limb === "hand") return paint(p.outline, { id: cid, fill: skin, shade: skinT, side: light, off: 0.03 * k, ink: 0.6 });
    if (limb === "leg") return paint(p.outline, { id: cid, fill: bot.kind === "trousers" ? bc : skin, shade: bot.kind === "trousers" ? bcT : skinT, side: light, off: 0.04 * k, ink: 0.7 });
    if (limb === "foot") return paint(p.outline, { id: cid, fill: shoe ?? skin, shade: shoe ? mix(shoe, "#000000", 0.3) : skinT, side: light, off: 0.03 * k, ink: 0.6 });
    return "";
  };
  // under a skirt, dress or robe both legs go first (the cloth covers their tops); with trousers the near leg stays in front of the body
  const skirt = bot.kind !== "trousers", legish = (p) => /^(leg|foot)/.test(p.name);
  const far = R.parts.filter((p) => R.far(p) || (skirt && legish(p))), near = R.parts.filter((p) => !far.includes(p));
  let svg = far.map(part).join("") + (o.under ?? "");
  // neck (from the collar to the jaw, follows the head) then body, skirt, head
  const nk = R.torso.neck, hd = [R.head.x, R.head.y + 0.4 * k], nw = 0.13 * k;
  svg += paint([[nk[0] - nw, nk[1] + 0.05 * k], [hd[0] - nw * 0.85, hd[1]], [hd[0] + nw * 0.85, hd[1]], [nk[0] + nw, nk[1] + 0.05 * k]], { id: `${id}nk`, fill: skin, shade: skinT, side: light, ink: 0.6 });
  svg += paint(torsoPts(R, k, s.fig.P), { id: `${id}to`, fill: tc, shade: tcT, side: light, off: 0.07 * k, ink: 0.8 });
  if (skirt) svg += paint(skirtPts(R, k, bot.hem ?? 1, bot.kind === "robe" ? 0.3 : bot.kind === "dress" ? 0.2 : 0.25), { id: `${id}sk`, fill: bc, shade: bcT, side: light, off: 0.06 * k, ink: 0.8 });
  logHead({ owner: s.owner, head: [R.head.x, R.head.y], rot: R.head.tilt ?? 0, headH: k, headW: 0.72 * k, jaw: hd, neckTop: hd, neckBase: P2(nk), k: 1, view: Math.cos((R.head.yaw ?? 0) * D2R) < -0.2 ? "back" : Math.abs(Math.sin((R.head.yaw ?? 0) * D2R)) > 0.7 ? "side" : "front" });
  svg += headSvg(LK, s, R, pose, id);
  svg += near.map(part).join("");
  if (s.extra) svg += s.extra({ LK, R, k, id, pose, at });
  return svg + (o.over ?? "");
}
// a short sleeve over a bare arm: the cloth from the shoulder down `sl` of the upper arm + forearm
function sleeveSvg(R, S, sl, k, tc, tcT, id) {
  const sh = R.P["shoulder" + S], el = R.P["elbow" + S], wr = R.P["wrist" + S], u = Math.min(1, sl * 2), end = sl <= 0.5 ? lerp2(sh, el, u) : lerp2(el, wr, (sl - 0.5) * 2);
  const axis = sl <= 0.5 ? [P2(sh), end] : [P2(sh), P2(el), end], w = 0.17 * k, d = axis.map((p, i) => p), pts = [];
  for (const sd of [1, -1]) for (let i = 0; i < d.length; i++) { const j = sd > 0 ? i : d.length - 1 - i, a = d[Math.max(0, j - 1)], b = d[Math.min(d.length - 1, j + 1)], tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1; pts.push([d[j][0] - ty / m * w * sd, d[j][1] + tx / m * w * sd]); }
  return paint(pts, { id: `${id}sl`, fill: tc, shade: tcT, off: 0.03 * k, ink: 0.6 });
}

// the sleeper in bed (Tokoloshe, Changeling, Sandman, Bloody Mary): the kit's lieInBed move (breath, blink, the peek: o.peek, o.peekAt)
// drawn lying on its back (yaw 90, rot -90: head to screen left; o.headRight mirrors), and the blanket laid over it from the feet to
// o.cover (0 = chest .. 1 = chin), its top edge following the joints, so it rises and falls with the breath and the peek.
//   drawSleeper(LK, girl, t, { x, y (screen point of the mattress top under the pelvis), k }, { cover, blanket: key, blanketT, peek, peekAt, roll })
import { lieInBed } from "../kit/moves.mjs";
export function drawSleeper(LK, s, t, at, o = {}) {
  const pose = { ...lieInBed(t, { peek: o.peek, peekAt: o.peekAt, roll: o.roll }, s.fig.P), expr: o.expr ?? { open: o.awake ? 1 : 0 } };
  if (!o.awake) pose.blink = true;
  const side = o.headRight ? -1 : 1, A = { ...at, yaw: 90 * side, rot: -90 * side, y: at.y - (s.fig.P.hip - 0.25) * at.k * 0 };
  const R = s.fig.solve(pose, A), k = at.k, P = R.P, col = C(LK, o.blanket ?? "blanket"), colT = C(LK, o.blanketT ?? "blanketT");
  const chest = lerp2(P2(P.chest), P2(P.neck), o.cover ?? 0.3), ft = [P.toeL, P.toeR].reduce((a, b) => (Math.abs(b[0] - P.pelvis[0]) > Math.abs(a[0] - P.pelvis[0]) ? b : a));
  const topY = (x) => Math.min(P.kneeL[1], P.kneeR[1], P.pelvis[1], chest[1]) - 0.32 * k, bed = at.y + 0.05 * k;
  const xs = [chest[0], P.pelvis[0], (P.kneeL[0] + P.kneeR[0]) / 2, ft[0] + side * -0.1 * k], edge = xs.map((x, i) => [x, Math.min(bed - 0.2 * k, [chest[1], P.pelvis[1], Math.min(P.kneeL[1], P.kneeR[1]), ft[1]][i] - 0.28 * k)]);
  const blanket = [[chest[0] + side * 0.15 * k, bed + 0.15 * k], ...edge, [ft[0] - side * 0.35 * k, bed + 0.15 * k]];
  return drawPerson(LK, s, pose, A, { over: paint(blanket, { id: `${s.owner}bl${Math.round(t * 30)}`, fill: col, shade: colT, side: side, off: 0.06 * k, ink: 0.8 }) });
}

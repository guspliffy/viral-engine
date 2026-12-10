// Rawhead slice P1-C: shots 5 and 6 (board 15.32-23.5 s), the flashback in evening light (SHOT-SPEC-P1 shots 5, 6).
// Shot 5 = 5a (15.32-17.40 eveJug: the jug bursts at Tom's feet on "Earlier") + 5b (17.40-20.40 Tom kneels, pinches the first piece).
// Shot 6 = 6a (20.4-21.70 eveKneel, Tom feeds pieces to the crack) + 6b (21.70-23.5 insert, Rawhead's nails take the last shard).
// Times are BOARD seconds; spec beats tied to a word use x.word, the others keep the spec's absolute times (the shot starts moved
// 0.4 s later, so shot 6's first move starts mid-way). No mouths: the narration (L05, L06) is off screen, Tom does not speak.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import { LK, threatOf, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { armTo } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { jug } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { surface, gripTarget } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handPoints, mittHand } from "../../../../tools/svg2d/lib/limbs.mjs";
import { project, unproject } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { FIRE_AT } from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";

const W = 1080, H = 1920, D2R = Math.PI / 180;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => cl((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const tri = (t, c, w = 0.09) => cl(1 - Math.abs(t - c) / w);
const blinkOf = (t, list) => Math.max(0, ...list.map((c) => tri(t, c)));
const f1 = (v) => (+v).toFixed(1);

// ---- timeline (board s)
const CUT5 = 17.40, CUT6 = 21.70, T5 = 15.32, T6 = 20.4, DOT_ON = 15.82, DOT_OFF = 19.60;
const PILE = [225, 188, 0], TOM5 = [222, 180, 0], TOM6 = [310, 110, 0], PILE6 = [318, 118, 0], SLIT = [300, 86, 38];
const CH = 24;   // cm per head height of the child

const AJ = actor(tom(), { dir: -1 }), AK = actor(tom(), { dir: 1 });
const REACH = AJ.reach(3), KNEEL5 = AJ.kneel(8), KNEEL6 = AK.kneel(14);

// ---- cameras
const cam5 = (t) => (t < CUT5
  ? RS.cam("eveJug", seg(t, T5, CUT5), { yaw: -92, pitch: -9, push: [1300, 1400], drift: null, crack: 0.1 })
  : RS.cam("eveJug", seg(t, CUT5, 20.4), { C: [235, 350, 50], yaw: -92, pitch: -4, push: [1400, 1480], drift: null, crack: 0.1 }));   // 5b: spec F 1750 cannot hold face + pieces (see report)
const CY6A = 600;   // 6a: F 1350 -> 1080 (-20 %), face whole
const cam6 = (t) => (t < CUT6
  ? RS.cam("eveKneel", seg(t, T6, CUT6), { pitch: 2, F: 1080, cy: CY6A, push: null, drift: [-15, 0, 0], crack: 0.15 })
  : RS.cam("eveKneel", seg(t, CUT6, 23.5), { C: [335, 125, 52], yaw: -132, pitch: 10, push: [1600, 1700], drift: null, crack: 0.15 }));

const scr = (c, p) => { const q = c.project(p); return [q.x, q.y, q.s]; };
const figAt = (c, plan) => { const q = c.project(plan); return { x: q.x, y: q.y, k: CH * q.s }; };

// drop piece i's group from a jug pile string (pieces are the top-level <g transform="translate(..."> groups holding clipPath id ...p<i>c)
function dropPiece(svg, id, i) {
  const key = `<clipPath id="${id}p${i}c">`, k = svg.indexOf(key);
  if (k < 0) return svg;
  const a = svg.lastIndexOf('<g transform="translate(', k); let depth = 0, j = a;
  const re = /<g[ >]|<\/g>/g; re.lastIndex = a;
  for (let m; (m = re.exec(svg)); ) { depth += m[0] === "</g>" ? -1 : 1; j = m.index + m[0].length; if (depth === 0) break; }
  return svg.slice(0, a) + svg.slice(j);
}

// Tom's hand grip (screen) from a clip state + its screen placement
function gripOf(P, st, at, side = "R", pose = "pinch") {
  const h = st.pose.hands[side]; if (!h) return null;
  const w = project(h.at, at, st.yaw, st.pose.root), sc = P.hand * at.k / 280;
  return { ...handPoints({ x: w[0], y: w[1] }, h.ang ?? 0, sc, pose), ang: h.ang ?? 0, scale: sc, wrist: w };
}

function finish(t, c, body, k5) {
  return `${LK.defs()}${body}${LK.grade()}${LK.vignette()}${LK.grain(5, 0.07)}`;
}
const lights = (c, t, win = 1) => pools(LK, c, t, [{ light: "fire", plan: FIRE_AT, k: 0.7 }, { light: "windowEve", plan: [220, 5, 120], k: win }]);

// ================================================================ SHOT 5
function eye5(t) {   // Tom's eyes: down at the pieces, flick left at "Tom" (the dresser mat), down, a glance up-left on "last"
  const wTom = 15.32 + 1.322 + 0.0, wLast = 15.32 + 3.652;
  const flick = seg(t, 16.64, 16.70) * (1 - seg(t, 16.94, 17.10)), glance = seg(t, wLast, wLast + 0.1) * (1 - seg(t, wLast + 0.3, wLast + 0.43));
  return { state: "fear", look: -0.9 * flick - 0.6 * glance, up: -0.7 * (1 - glance) + 0.5 * glance, blink: blinkOf(t, [16.20, 18.2, 19.9]) };
}

function draw5(t, x) {
  const c = cam5(t), k = 24;
  RS.resetIds(); RA.resetIds(); stockReset(); LK.mood(threatOf(5, t));
  const shake = t >= T5 && t < T5 + 0.1 ? 3 * Math.sin((t - T5) * 140) : 0;
  const r = RS.room(LK, c, t, { crack: 0.1, lip: 0.3, winEve: 1 });
  const mask = RS.slitMask(c, 0.1, 0);
  const dp = scr(c, [299, 80, 62]), dot = cl(seg(t, DOT_ON, DOT_ON + 0.2)) * (t < DOT_OFF ? 1 : 0), dr = Math.max(4, 1.9 * dp[2]);
  const eye = dot > 0 ? mask.wrap(`<circle cx="${f1(dp[0])}" cy="${f1(dp[1])}" r="${f1(dr * 2.4)}" fill="#e9e6d2" opacity="${f1(0.22 * dot)}"/><circle cx="${f1(dp[0])}" cy="${f1(dp[1])}" r="${f1(dr)}" fill="#f4f0dc" opacity="${f1(dot)}"/>`) : "";
  const o = scr(c, PILE), floorY = scr(c, TOM5)[1], floor = surface("floor5", [0, o[1]], [W, o[1]]);
  const u = seg(t, T5, T5 + 0.25), held = t >= 19.0;
  let pile = jug({ id: "jp", k: o[2], state: u < 1 ? "burst" : "pieces", u, at: [o[0], o[1]], on: floor });
  if (held) pile = dropPiece(pile, "jp", 0);
  // Tom
  let person = "", headW, hy = 0;
  const at0 = figAt(c, TOM5);
  if (t < CUT5) {
    const rel = t - 15.40, tr = rel + (3 - 0.95);
    const st = play(Math.max(0, tr), REACH), p = st.pose;
    p.head = { ...p.head, yaw: 10 }; p.expr = eye5(t); p.blink = p.expr.blink;
    if (t < T5 + 0.1) p.head = { ...p.head, nod: (p.head.nod ?? 0) + 8 * Math.sin(Math.PI * seg(t, T5, T5 + 0.1)) };
    person = drawPerson(AJ.person, p, { x: at0.x + st.x * at0.k, y: at0.y, k: at0.k, yaw: st.yaw, on: "floor" });
    headW = [222, 180, 108];
  } else {
    const placeAt = (tt) => { const cc = cam5(17.30 + tt); return figAt(cc, TOM5); };
    const w = (tt) => sm((tt - 1.10) / 0.6);
    const tgt = (tt, cx) => {
      const ab = 17.30 + tt, cc = cam5(ab), lift = sm(seg(ab, 19.0, 19.2)) * 10, s = scr(cc, [PILE[0], PILE[1] - 1, 2 + lift]), at = figAt(cc, TOM5);
      return unproject([s[0], s[1]], at, cx.s.Y, cx.sh[2]);
    };
    const clip = armTo(AJ, KNEEL5, "R", tgt, { pose: "pinch", holds: "piece0", ramp: 0, place: (tt) => placeAt(tt), w });
    const tk = Math.max(0, t - 17.30), st = play(tk, clip), p = st.pose, a = placeAt(tk);
    const glance = seg(t, 18.97, 19.07) * (1 - seg(t, 19.27, 19.40));
    p.head = { ...p.head, yaw: 10 + 12 * glance }; p.expr = eye5(t); p.blink = p.expr.blink;
    person = drawPerson(AJ.person, p, { x: a.x + st.x * a.k, y: a.y, k: a.k, yaw: st.yaw, on: "floor" });
    if (w(tk) > 0.97) { const g = gripOf(AJ.P, st, a); if (g) person += jug({ id: "jh", state: "pieces", where: "hand", piece: 0, hand: { grip: g.grip, ang: g.ang }, by: "tom.R", k: o[2] }); }
    headW = [222, 180, 82];
  }
  const hp = scr(c, headW); x.face(hp[0], Math.max(hp[1], 660), 10 * hp[2]);
  const body = `<g transform="translate(${f1(shake)} ${f1(-shake)}) scale(1.012) translate(${f1(-W * 0.006)} ${f1(-H * 0.006)})">${r.back}${r.inside}${eye}${r.leaf}${pile}${person}${r.front}${lights(c, t)}</g>`;
  return finish(t, c, `<rect width="${W}" height="${H}" fill="#0c0a0c"/>${body}`);
}

// ================================================================ SHOT 6
const th6 = () => RS.GEO.leafAngle(0.15, 0) * D2R;
const SHARD0 = (() => { const th = th6(), h = 38; return [250 + 48 * Math.cos(th) - 0.2 * Math.sin(th) + 1.1, 83 + 48 * Math.sin(th) + 0.2 * Math.cos(th) + 9.5, h]; })();
const SHARD1 = [SHARD0[0], SHARD0[1] - 7, SHARD0[2]];   // the pinch point: 2.5 cm outside the slit, the shard half in the dark crack
const PINCH = { crack: 0.15, at: 0.8, shard: SHARD1, light: "E" }, PBEAT0 = 22.10 - 0.8;   // beat t = board t - 21.30: the nails close on "crack"@22.10

// where Tom's hand wants to be, world cm, by time: pile -> slit (20.10-20.70), back (20.70-21.30), pile -> slit (21.30-21.90)
function hand6(t) {
  const a = lerp3(PILE6, SHARD0, 1), pile = [PILE6[0], PILE6[1], 4];
  const u = t < 20.7 ? sm(seg(t, 20.10, 20.70)) : t < 21.3 ? 1 - sm(seg(t, 20.70, 21.30)) : sm(seg(t, 21.30, 21.90));
  void a; return lerp3(pile, [SLIT[0], SLIT[1] + 6, SLIT[2]], u);
}
function eye6(t) {
  const crack = seg(t, 20.60, 20.75);   // eyes on the crack of the cupboard door (screen right), down at the pile only while the hand fetches a piece
  return { state: "fear", look: 0.7 * crack + 0.2 * (1 - crack), up: -0.35 * (1 - crack), blink: blinkOf(t, [20.9, 22.9]) };
}

function draw6(t, x) {
  const c = cam6(t);
  RS.resetIds(); RA.resetIds(); stockReset(); LK.mood(threatOf(6, t));
  const r = RS.room(LK, c, t, { crack: 0.15, lip: 0.5, winEve: lerp(1, 0.9, seg(t, T6, 23.5)) });
  let body;
  if (t < CUT6) {
    const o6 = scr(c, PILE6), floor = surface("floor6", [0, o6[1]], [W, o6[1]]), at0 = figAt(c, TOM6);
    const placeAt = (tt) => figAt(cam6(T6 + tt), TOM6);
    const tgt = (tt, cx) => { const ab = T6 + tt, cc = cam6(ab), s = scr(cc, hand6(ab)), at = figAt(cc, TOM6); return unproject([s[0], s[1]], at, cx.s.Y, cx.sh[2]); };
    const clip = armTo(AK, KNEEL6, "R", tgt, { pose: "pinch", holds: "piece", ramp: 0, place: (tt) => placeAt(tt), w: () => 1 });
    const tk = t - T6, st = play(1.65 + tk, clip), p = st.pose, a = placeAt(tk);
    p.head = { ...p.head, yaw: lerp(0, 22, seg(t, 20.60, 20.80)) }; p.expr = eye6(t); p.blink = p.expr.blink;
    const person = drawPerson(AK.person, p, { x: a.x + st.x * a.k, y: a.y, k: a.k, yaw: st.yaw, on: "floor" });
    const g = gripOf(AK.P, st, a);
    // piece 5 rides the hand until it is posted inside 20.70; piece 6 sits on the pile, then rides the hand from 21.30
    let pieces = "";
    const pc = (i, pos, extra = {}) => jug({ id: "jq" + i, state: "pieces", where: "hand", piece: i, k: o6[2], ...pos, ...extra });
    if (t < 20.70 && g) pieces += pc(5, { hand: { grip: g.grip, ang: g.ang }, by: "tom.R" });
    if (t < 21.30 || !g) pieces += pc(6, { x: o6[0] + 1.5 * o6[2], y: o6[1] - 0.6 * o6[2], rot: 20 });
    else pieces += pc(6, { hand: { grip: g.grip, ang: g.ang }, by: "tom.R" });
    const hp = scr(c, [TOM6[0], TOM6[1], 80]); x.face(hp[0], Math.max(hp[1], 700), 10 * hp[2]);
    body = `${r.back}${r.inside}${r.leaf}${pieces.includes("jq5") ? "" : ""}${person}${pieces}${r.front}`;
    void floor; void at0;
  } else {
    const tr = t - PBEAT0, arm = RA.arm(LK, c, tr, "pinch", PINCH), { G } = RA.pinchAt(tr, PINCH), G0 = RA.pinchAt(0.9, PINCH).G;
    const push = 11 * (1 - sm(seg(t, 21.75, 22.05))), P0 = (p) => [p[0], p[1] + push, p[2]];   // Tom pushes the shard INTO the crack (11 cm -> 0) before the nails close
    const hold = t < 22.20 ? P0(G) : G0, drop = sm(seg(t, 22.60, 23.00)) * 420;   // his fingers stay pinched 0.3 s, then the hand drops to the thigh
    const gs = scr(c, hold), w0 = scr(c, [hold[0] + 10, hold[1] + 16, hold[2] - 8]), s = gs[2], sc = (CH * s * 0.32) / 280;
    const ang = Math.atan2(gs[0] - w0[0], -(gs[1] - w0[1])) / D2R, gt = gripTarget({ grip: [gs[0], gs[1] + drop], pose: "pinch", scale: sc, ang });
    const dx = Math.sin(ang * D2R), dy = -Math.cos(ang * D2R);
    const sleeve = `<path d="M${f1(gt.x)},${f1(gt.y)}L${f1(gt.x - dx * 1100)},${f1(gt.y - dy * 1100)}" stroke="#17121f" stroke-width="${f1(CH * s * 0.5 + 8)}" stroke-linecap="round"/><path d="M${f1(gt.x)},${f1(gt.y)}L${f1(gt.x - dx * 1100)},${f1(gt.y - dy * 1100)}" stroke="${LK.M.tomTop}" stroke-width="${f1(CH * s * 0.5)}" stroke-linecap="round"/>`;
    const hand = mittHand({ hand: { x: gt.x, y: gt.y }, ang, scale: gt.scale, pose: "pinch", skin: LK.M.tomSkin, owner: "tom.R", holds: t < 22.20 ? "piece" : undefined });
    const sp = scr(c, t < 22.20 ? P0(G) : G), sj = (id) => jug({ id, state: "pieces", where: "hand", piece: 6, x: sp[0], y: sp[1], rot: 25, k: sp[2], free: "held by the nail" });
    // the shard shows only on the outside of the door plane; the part past it is seen only through the dark gap (slitMask), behind the leaf
    const th = RS.GEO.leafAngle(0.15, 0) * D2R, yl = (px) => 83 + (px - 250) * Math.tan(th) + 0.2;
    const pa = c.project([300, yl(300), -300]), pb = c.project([300, yl(300), 400]), pin = c.project([300, yl(300) + 8, 60]);   // the door plane's screen line; the outside is the side of pin
    let nx = -(pb.y - pa.y), ny = pb.x - pa.x; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl; if ((pin.x - pa.x) * nx + (pin.y - pa.y) * ny < 0) { nx = -nx; ny = -ny; }
    const out = `<clipPath id="shOut"><polygon points="${f1(pa.x)},${f1(pa.y)} ${f1(pb.x)},${f1(pb.y)} ${f1(pb.x + nx * 3000)},${f1(pb.y + ny * 3000)} ${f1(pa.x + nx * 3000)},${f1(pa.y + ny * 3000)}"/></clipPath>`;
    const gone = t >= 22.35;   // the nails have jerked it 12.5 cm into the cupboard
    const shard = gone ? "" : `${out}<g clip-path="url(#shOut)">${sj("jq6a")}</g>`, shardIn = gone ? "" : RS.slitMask(c, 0.15, 0).wrap(sj("jq6b"));
    body = `${r.back}${r.inside}${shardIn}${arm.back}${r.leaf}${sleeve}${hand}${shard}${arm.front}${r.front}`;
  }
  return finish(t, c, `<rect width="${W}" height="${H}" fill="#0c0a0c"/>${body}${lights(c, t, lerp(1, 0.9, seg(t, T6, 23.5)))}`);
}

export const shots = [{ shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }];

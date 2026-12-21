// The Lusca: THE BOAT SCENE COMPOSER (S0a, 21 Dec 2026). ONE call returns the whole frame body of a shot on the water: sea, boat, creature, rope, people, light, grade.
// Views: SPLIT, LINE, BOAT-A, BOAT-B, BOAT-S, HIGH (the flat / shallows / under views are scene-flat.mjs). A slice never stacks layers or projects by hand.
// ============================== USAGE ==============================
//   import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
//   draw: (t, x) => scene(x, t, { boy: (c) => boyState(c, t), papa: (c) => papaState(c, t), lusca: (c) => K..., rope: {...}, extra: {...}, shake: 8 })     // the board adds root, LU.defs, captions
//   x = the board kit (or kitAt(t)); the board has already run LU.resetIds(), the stock resetIds() and x.mood(). Colours, breath, lamp, wet, pose, row, view: all from x.
//
//   o.boy, o.papa   (ctx) -> a stock state { pose, yaw, x, at: { x, y, k, yaw } } (the MOVE already placed: leanOver, rowSeat, stiffSit, reachTo ... or live(person, f, { seed })(u)), or null = not in the picture.
//                   The state may also carry:  seat "stern" | "mid" | "bow" (where he sits: only needed for o.lean),   expr ignored (set pose.expr yourself),   after: "svg" drawn over him (a held prop).
//                   Drawn with drawLayered, wet = x.wet (pose.wet), cut by b.sit in the boat (SPLIT: the hull line), faces reported with x.face, 3 draws of weight 1 (the lights are <use>, not a second figure).
//   o.person        { boy, papa }: the two stock persons; default = preset("boy-fisher") / preset("papa-fisher") built once per module (owner "boy" / "papa").
//   o.order         ["papa", "boy"] far -> near; default boy last, BOAT-B papa last.
//   o.lean          0..1 (default 0): the sitters lean with the boat (0.6 x the boat's screen tilt, pivot = the seat point, so the seat stays on the board): shots 5, 20.
//   o.lusca         (ctx) -> { back, mid, over, front, below }: back = in / under the water before the hull (hands under the surface; pass through SEA.under yourself), mid = after the boat's inside, before
//                   the people (rim "back" layers, grips behind the wood), over = after the people + rope front (feel over Papa), front = after the hull front (rim "front"), below = SPLIT: what lies under
//                   the line (arms of the crowd; the boy's hand under the line is added by the composer).
//   o.rope          default: { mode: "between" } = between(boy R, papa L) + both wrist loops, sag, avoid = both faces. { mode: "slack" | "taut" | "tug" | "cutEnd", to: [x, y] } = loops on whoever is in frame and the line
//                   from his loop to `to` (a point, also off screen: default toward the other one, off the left edge); sag, u (tug), k, w. false = no rope (after the cut, draw the stub yourself via extra).
//   o.boat          options of boat(): net, bucket ({ tip, slide, fish, at }), fish, fishList, swing, scratch, cargo, pole, mend, light (default 0.6 x x.lantern); lantern off at x.lantern 0.
//   o.extra         { back, mid, front, light }: strings, same places as the Lusca's (back = before the boat, mid = after the inside, front = after the hull front, light = screen layer).
//   o.shake         amplitude px (a sin(41 t), a sin(53 t + 1)) on the whole picture (scaled 1 + a / 540 so no edge shows).        o.bubbles  false = none.      o.sea  extra options for sea().      o.hull false = no hull cut.
//   o.bodyLight     false = no warm / moon rim on the people.     o.grain  false.
//
//   ctx = { S (the sea), cam, b (the boat), x, t, u (= x.u), view, flat, bp([X, Y, Z]) boat point -> px { x, y, k }, pt([x, y, h]) plan point -> px { x, y, k, s }, k(p) px per hh at a plan point, gun(X) the near gunwale top,
//           seat(name, person) -> { seat [x, y] (the thwart top under the pelvis: rowSeat o.seat), at { x, y, k } (stock drawStock arguments with the feet on the boards), lean (deg) },
//           feet([x, y]) -> { x, y, k } feet on the sand at a plan point, wl(x) the moving waterline }
//   One complete call per view (copy it; k and edges come from ctx):
//     SPLIT   scene(x, t, { boy: (c) => leanOver(A, u, { k: c.k([95, 0, 10]), edge: c.gun(95), hand: (u) => [548, 1000] }), papa: (c) => ..., lusca: (c) => ({ below: K.crowd(13, 41, null, u, {...}).svg }) })
//     LINE    scene(x, t, { boy: (c) => leanOver(A, u, { k: 270, edge: [517, 869], yaw: 35, hand }), papa: null, rope: { mode: "slack", to: [-60, 300] }, lusca: (c) => ({ back: SEA.under(K.lusca({..}).svg, c.S, t) }) })
//     BOAT-A  scene(x, t, { boy: (c) => leanOver(...), papa: (c) => rowSeat(A, u, { k: c.seat("mid", papa).at.k, yaw: 25, seat: c.seat("mid", papa).seat, row: [0.1, 99] }) })
//     BOAT-B  scene(x, t, { boy: (c) => stiffSit(B, u, { k: c.seat("stern", boy).at.k, yaw: 30, seat: c.seat("stern", boy).seat }), papa: null })
//     BOAT-S  scene(x, t, { boy: ..., papa: ..., lean: 1, boat: { bucket: { tip: 20, slide: 6 }, fishList } })
//     HIGH    scene(x, t, { lusca: (c) => ({ mid: K.holeShadow(u, { cx: 540, cy: 1000, rx: 380, ry: 380, follow: [c.pt([x.pose.x, 0, 0]).x, 1000] }) }) })      (people = two small shapes, the composer's own)
//   Weight (KB, one frame): see the proof table (proof/scene-boat.mjs prints it).
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { boat, oars as oarsOf, netHeap, bucket as bucketSvg } from "./legend-lusca-boat.mjs";
import { wristLoop, between, rope as ropeSvg } from "./legend-lusca-rope.mjs";
import * as K from "./folklore/cast/lusca.mjs";
import { limbsOf } from "./legend-joro-thread.mjs";
import { preset } from "./folklore/stock/presets.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";
import { faceBoxes } from "./folklore/light.mjs";
const { M, E, n, clamp, lerp, mix } = LU, HH = LP.HH;
const f1 = (v) => Math.round(v * 10) / 10;
let PERSONS = null;
export const persons = () => (PERSONS ??= { boy: preset("boy-fisher", { owner: "boy" }), papa: preset("papa-fisher", { owner: "papa" }) });

// a point of a screen-px wash on one person: the lantern side warm, the moon side cold. The figure is defined ONCE (<g id>) and used three times (bodyLight would redraw it).
function wash(id, at, heads, from, col, a) {
  const k = at.k, X0 = at.x - 4 * k, Y0 = at.y - 10 * k, WW = 8 * k, H2 = 11 * k, hh = heads * k, cx = at.x, cy = at.y - hh / 2;
  let dx = cx - from[0], dy = cy - from[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  const R = Math.abs(dx) * 1.5 * k + Math.abs(dy) * hh / 2, gid = LU.uid("lg"), mid = LU.uid("lm"), fid = LU.uid("lf");
  const sm = (u) => u * u * (3 - 2 * u), stops = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return `<stop offset="${n(t * 100) / 100}" stop-color="${col}" stop-opacity="${(a * (1 - sm(t))).toFixed(4)}"/>`; }).join("");
  return `<defs><filter id="${fid}" color-interpolation-filters="sRGB" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(H2)}" filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>`
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(H2)}"><g filter="url(#${fid})"><use href="#${id}"/></g></mask>`
    + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(cx - dx * R)}" y1="${n(cy - dy * R)}" x2="${n(cx + dx * R)}" y2="${n(cy + dy * R)}">${stops}</linearGradient></defs>`
    + `<g style="mix-blend-mode:screen" mask="url(#${mid})"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(WW)}" height="${n(H2)}" fill="url(#${gid})"/></g>`;
}

// WEIGHT: the stock tubes (legs, arms, sleeves) come out as 150-190 short cubics per edge (one node every 3-6 px, 5-7 KB a path). slim() keeps the nodes a 0.3 px Ramer-Douglas-Peucker pass needs and
// re-emits them as the same Catmull-Rom cubics (stock draw.mjs smoothD): same picture to the eye, the two people drop from 300 KB to ~110 KB at k 143-220. Paths under 24 cubics are left alone.
const rdp = (P, tol) => {
  const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const st = [[0, P.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = -1, dm = 0; const [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - ax) * dy - (P[i][1] - ay) * dx) / L; if (d > dm) { dm = d; m = i; } }
    if (dm > tol) { keep[m] = 1; st.push([a, m], [m, b]); } }
  return P.filter((_, i) => keep[i]);
};
const r1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
export function slim(svg, tol = 0.3, ten = 0.25) {
  return svg.replace(/ d="(M[^"]*)"/g, (m, d) => {
    const segs = d.match(/C/g)?.length ?? 0; if (segs < 24 || /[LQAHV]/.test(d.replace(/ Z$/, ""))) return m;
    const closed = /Z\s*$/.test(d), nums = d.match(/-?\d*\.?\d+/g).map(Number); if (nums.length !== 2 + 6 * segs) return m;
    let P = [[nums[0], nums[1]]]; for (let i = 0; i < segs; i++) P.push([nums[2 + 6 * i + 4], nums[2 + 6 * i + 5]]);
    if (closed && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.2) P.pop();
    let Q;
    if (closed) { let f = 1, df = 0; P.forEach((q, i) => { const dd = Math.hypot(q[0] - P[0][0], q[1] - P[0][1]); if (dd > df) { df = dd; f = i; } }); Q = rdp(P.slice(0, f + 1), tol).concat(rdp(P.slice(f).concat([P[0]]), tol).slice(1, -1)); }
    else Q = rdp(P, tol);
    if (Q.length < 3) return m;
    const N = Q.length, g = (i) => Q[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))], q = ten / 3; let o = `M${r1(Q[0][0])},${r1(Q[0][1])}`;
    for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); o += ` C${r1(p1[0] + (p2[0] - p0[0]) * q)},${r1(p1[1] + (p2[1] - p0[1]) * q)} ${r1(p2[0] - (p3[0] - p1[0]) * q)},${r1(p2[1] - (p3[1] - p1[1]) * q)} ${r1(p2[0])},${r1(p2[1])}`; }
    return ` d="${o}${closed ? " Z" : ""}"`;
  });
}

export function scene(x, t, o = {}) {
  const view = x.view, base = view.base, cam0 = null, flat = base === "SPLIT";
  const S = SEA.sea(base, t, { ...view.o, mood: false, lamp: o.lamp ?? clamp(x.lantern) * 0.9, ...(o.bubbles === false ? { bubbles: false } : {}), ...(o.sea ?? {}) }), cam = S.cam, pose = x.pose, P = persons();
  const lit = x.lantern > 0.01, pl = o.person ?? P;
  const nt = o.net && typeof o.net === "object" ? o.net : null;   // o.net { at: [X, Y], up: cm }: the heap lifted up (netHeap itself sits at Z 22, below the rail: the key shows it heaped above it)
  const bk = o.bucket && typeof o.bucket === "object" ? o.bucket : null, lift = (Q, up) => ({ ...Q, bp: (p) => Q.bp([p[0], p[1], p[2] + up]), P: (p) => Q.P([p[0], p[1], p[2] + up]) });   // o.bucket { at, up, tip, slide, fish }
  const b = boat(cam, pose, t, { light: 0.6 * clamp(x.lantern), lantern: lit, ...(nt ? { net: false } : {}), ...(bk ? { bucket: false } : {}), ...(o.boat ?? {}) });
  const bucketOut = bk ? bucketSvg(lift(b.Q, bk.up ?? 0), bk) : "";
  const netSvg = bucketOut + (nt ? netHeap(lift(b.Q, nt.up ?? 0), { at: nt.at ?? [21, 0] }) : "");
  const OARS = x.TIM.sets.oars, rowing = x.row != null, shipped = !rowing && t >= OARS.rowing[1] && t < OARS.gone_from;   // oars: x.row (phase 0..1) 13.1-30.35, shipped (idle) to 47.8, then gone
  const oar = o.oars === false || !(rowing || shipped) ? null : oarsOf(cam, pose, rowing ? x.row : 0, shipped ? { idle: true } : {});
  const bp = (p) => { const q = b.Q.P(p); return { x: q.x, y: q.y, k: q.k }; };
  const pt = (p) => { const q = cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
  const seatX = { stern: LP.BOAT.thwarts[0], mid: LP.BOAT.thwarts[1], bow: LP.BOAT.thwarts[2] };
  const leanOf = (name, f = 0.6) => {   // the boat's tilt on the screen at that seat, x f (deg, + = clockwise): 0.6 x pitch in a side view
    if (flat) return 0; const X = seatX[name], p0 = b.Q.bp([X, 0, LP.BOAT.seat]), p1 = b.Q.bp([X, 0, LP.BOAT.seat + 40]), a = cam.project(p0), c = cam.project(p1), w = cam.project([p0[0], p0[1], p0[2] + 40]);
    const ang = (u, v) => Math.atan2(v.x - u.x, -(v.y - u.y)) * 180 / Math.PI; let d = ang(a, c) - ang(a, w); if (d > 180) d -= 360; if (d < -180) d += 360; return f * d;
  };
  let want = { boy: null, papa: null };
  const ctx = {
    S, cam, b, x, t, u: x.u, view, flat, bp, pt, oar,
    grips: (yaw) => { if (!oar) return () => [[540, 1000], [540, 1000]]; const g = [oar.grips.R, oar.grips.L].map((q) => [q.x, q.y]).sort((a, c) => a[0] - c[0]); const r = Math.sin(yaw * Math.PI / 180) >= 0 ? g : g.slice().reverse(); return () => r; },   // rowSeat o.grips: [near, far] hand = screen-left grip first when he faces right of the camera (R), else right first
 k: (p) => pt(p).k, gun: (X) => b.at("gunNear", X), wl: S.wl, base,
    seatAt(person, [X, Y = 0, Z = LP.BOAT.seat]) { const a = bp([X, Y, Z]); return { seat: [a.x, a.y], at: { x: a.x, y: a.y + person.fig.P.knee * a.k, k: a.k }, k: a.k }; },   // any boat point as a seat: the thwart top under the pelvis
    seat(name, person) { const a = b.at("seat" + name[0].toUpperCase() + name.slice(1)); return { seat: [a.x, a.y], at: { x: a.x, y: a.y + person.fig.P.knee * a.k, k: a.k }, k: a.k, lean: leanOf(name) }; },
    rail(side, X) { const a = b.at("gunNear", X), c = b.at("gunFar", X); return (side === "L") === (a.x <= c.x) ? a : c; },   // the top of the left / right rail on the screen at boat X (BOAT-A, BOAT-B)
    // hands over the rails seen from inside (K.edgeGrip with the arm coming from OUTSIDE the hull; K.rim's root is straight below, i.e. through the boat's floor in BOAT-A / B):
    // list [{ side "L" | "R", X, t0 (shot s), leave, k, seed }]; a hand on a rail farther than the people is drawn BEFORE them (mid), a nearer one after (front). -> { mid, front, pts }
    rim(list, ro = {}) {
      let mid = "", front = "", pts = []; const px = Math.max(...["boy", "papa"].map((w) => seatX[want[w]?.seat] ?? -1e9));
      list.forEach((h, i) => { const q = ctx.rail(h.side, h.X), sg = h.side === "L" ? 1 : -1, n = [sg, -0.35], k = h.k ?? ro.k ?? q.k * 1.15, g = K.edgeGrip(x.u, { point: [q.x, q.y], normal: n, view: "in", t0: h.t0, leave: h.leave, k, seed: h.seed ?? 3 + i, trace: h.trace ?? ro.trace, owner: `lusca.r${i}` });
        const farther = base === "BOAT-A" ? h.X > px : h.X < px; if (farther) mid += g.back + g.front; else { mid += g.back; front += g.front; } pts.push({ ...g.pts, k, X: h.X, side: h.side }); });
      return { mid, front, pts };
    },
    feet(p) { const q = pt([p[0], p[1], LP.sandH(p[0], p[1])]); return { x: q.x, y: q.y, k: q.k }; },
  };
  const X = o.extra ?? {};

  // ---- people: each drawn ONCE into a defs group, used by the figure and by the two washes
  want = { boy: o.boy ? o.boy(ctx) : null, papa: o.papa ? o.papa(ctx) : null };
  // far -> near: by the seat's X (BOAT-A looks from the stern: the larger X is farther; BOAT-B looks aft: the smaller X is farther); ties and side views: Papa first
  const sx = (w) => seatX[want[w]?.seat] ?? 0, order = o.order ?? (base === "BOAT-A" ? ["papa", "boy"].sort((a, c) => sx(c) - sx(a) || (a === "papa" ? -1 : 1)) : base === "BOAT-B" ? ["papa", "boy"].sort((a, c) => sx(a) - sx(c) || (a === "papa" ? -1 : 1)) : ["papa", "boy"]), lamp = b.at("lantern");
  const moon = S.at?.moon ?? { x: 160, y: 120 }, rim = o.bodyLight !== false;
  let figs = "", info = {}, outsideSvg = "";
  if (base === "HIGH") { figs = tiny(want, cam, pose, b, ctx); }
  else for (const who of order) {
    const st = want[who]; if (!st) continue;
    const person = pl[who], pose2 = { ...st.pose, wet: x.wet }, at = st.at, id = LU.uid("pp");
    let svg = slim(drawLayered(person, pose2, at), o.slim ?? 0.55) + (st.after ?? "");
    const lean = o.lean && st.seat ? leanOf(st.seat, 0.6 * o.lean) : 0, pv = st.seat ? b.at("seat" + st.seat[0].toUpperCase() + st.seat.slice(1)) : { x: at.x, y: at.y };
    if (Math.abs(lean) > 0.01) svg = `<g transform="rotate(${f1(lean)} ${f1(pv.x)} ${f1(pv.y)})">${svg}</g>`;
    const heads = who === "papa" ? 6.8 : 5.0, k = at.k, aw = { x: at.x, y: at.y, k };
    let g = `<defs><g id="${id}">${svg}</g></defs><use href="#${id}"/>`;
    if (rim && x.lantern > 0.05) g += wash(id, aw, heads, [lamp.x, lamp.y], E.lantRim, 0.3 * x.lantern);
    if (rim) g += wash(id, aw, heads, [moon.x, moon.y], E.moonRim, 0.2);
    figs += `<g data-p="${who}">${g}</g>`; info[who] = { person, pose: pose2, at, id, svg };
    const ou = st.outside ?? (st.edge && st.hand && st.near ? { limb: st.near, below: st.edge[1] - 4 } : null);   // the arm hanging outside the gunwale is drawn again over the hull
    if (ou) {
      const lm = limbsOf(person, pose2, at)["arm" + ou.limb], hw = (ou.w ?? 0.34) * at.k, pts = [lm.shoulder, lm.elbow, lm.wrist, st.hand].filter(Boolean), Pl = [], Pr = [];
      pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; Pl.push([q[0] - dy / l * hw, q[1] + dx / l * hw]); Pr.push([q[0] + dy / l * hw, q[1] - dx / l * hw]); });
      const c1 = LU.uid("oc"), c2 = LU.uid("od"), poly = Pl.concat(Pr.reverse()).map((q) => f1(q[0]) + "," + f1(q[1])).join(" ");
      outsideSvg += `<clipPath id="${c1}"><rect x="-100" y="${f1(ou.below)}" width="1300" height="2000"/></clipPath><clipPath id="${c2}"><polygon points="${poly}"/></clipPath><g clip-path="url(#${c1})"><g clip-path="url(#${c2})"><use href="#${id}"/></g></g>`;
    }
  }
  for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry));

  // ---- the rope: between his R wrist and Papa's L, or one loop and a line to `to`
  let ropeBack = "", ropeFront = "", ropePts = null;
  if (o.rope !== false && base !== "HIGH") {
    const r = o.rope ?? {}, mode = r.mode ?? "between", faces = faceBoxes().map((f) => ({ x: f.x, y: f.y, r: 1.1 * Math.max(f.rx, f.ry) })), K = info.boy?.at.k ?? info.papa?.at.k ?? 120;
    if (info.boy && info.papa && mode === "between") { const q = between(info.boy, "R", info.papa, "L", t, { sag: r.sag, avoid: faces, k: K, ...(r.o ?? {}) }); ropeBack = q.back; ropeFront = q.front; ropePts = q.pts; }
    else if (info.boy || info.papa) {
      const who = info.boy ? "boy" : "papa", side = info.boy ? "R" : "L", I = info[who], w = wristLoop(I.person, I.pose, I.at, side, {}), a = w.start, to = r.to ?? [a[0] - 600, a[1] + 150];
      const m = mode === "between" ? "slack" : mode;
      ropePts = [a, to]; ropeBack = w.back; ropeFront = w.front + ropeSvg([a, to], m, t, { k: I.at.k, sag: r.sag, u: r.u, sway: r.sway, w: r.w, seed: r.seed });
    }
  }
  const L = o.lusca ? o.lusca({ ...ctx, faces: faceBoxes(), ropePts, info }) ?? {} : {};   // after the people and the rope: the creature can walk on their faces and the line
  // ---- stack
  const skin = b.back + b.inside + netSvg + (oar?.back ?? "") + (shipped ? oar?.front ?? "" : "") + (X.mid ?? "") + (L.mid ?? "");
  const side = flat || base === "BOAT-S" || base === "LINE", ropeOver = o.rope?.over ?? side;   // in a side view the line lies on / over the gunwale: it is drawn after the hull front
  const above = skin + b.sit((ropeOver ? "" : ropeBack) + figs + (ropeOver ? "" : ropeFront) + (L.over ?? "")) + (shipped ? "" : oar?.front ?? "") + b.front + outsideSvg + (ropeOver ? ropeBack + ropeFront : "") + (L.front ?? "") + (X.front ?? "");
  const lightL = `<g style="mix-blend-mode:screen">${S.light}${X.light ?? ""}${b.glow}</g>`;
  let mid;
  if (flat) {
    let below = L.below ?? ""; const boy = info.boy; if (boy) below += SEA.under(`<use href="#${boy.id}"/>`, S, t, { y0: 940, y1: 1300, x0: 0, x1: 1080 });
    mid = S.mid + SEA.split(above, below, t, { sea: S }) + S.front;
  } else if (base === "BOAT-S" || base === "LINE") {
    mid = (L.back ?? "") + (X.back ?? "") + (o.hull === false ? above : SEA.cut(S, above, { x0: 0, x1: 1080, kind: "hull", h: 50, t })) + S.mid + S.front;
  } else mid = (L.back ?? "") + (X.back ?? "") + above + S.mid + S.front;
  if (o.stats) Object.assign(o.stats, { sea: S.back.length + S.water.length + S.mid.length + S.front.length + S.light.length, boat: b.back.length + b.inside.length + b.front.length + b.glow.length, boy: info.boy ? info.boy.svg.length : 0, papa: info.papa ? info.papa.svg.length : 0, rope: ropeBack.length + ropeFront.length, lusca: Object.values(L).reduce((a, v) => a + String(v).length, 0), figs: figs.length, extra: Object.values(X).reduce((a, v) => a + String(v).length, 0) });
  let blade = "";
  if (rowing && oar) { const tc = t - x.row * 1.333; blade = SEA.rings(["R", "L"].map((sd) => ({ x: oar.tips[sd].x, y: oar.tips[sd].y, k: Math.max(14, 0.7 * oar.tips[sd].k), t0: tc, n: 2, life: 1.5 })), t); }   // two rings a stroke at the blades
  let pic = S.back + S.water + blade + mid + lightL;
  if (o.shake) { const a = o.shake, s = 1 + a / 540; pic = `<g transform="translate(540 960) scale(${s.toFixed(4)}) translate(${f1(a * Math.sin(41 * t) - 540)} ${f1(a * Math.sin(53 * t + 1) - 960)})">${pic}</g>`; }
  pic = x.wrap(pic);
  return pic + LU.grade() + LU.vignette() + (o.grain === false ? "" : LU.grain(Math.round(t * 30)));
}

// HIGH: the people are two small shapes (k < 25): a shoulder bar and a head, in the shirt colours, on the boat's thwarts
function tiny(want, cam, pose, b, ctx) {
  let s = "";
  for (const [who, name] of [["papa", "mid"], ["boy", "stern"]]) {
    if (!want[who]) continue; const a = b.at("seat" + name[0].toUpperCase() + name.slice(1)), k = Math.max(a.k, 14), c = who === "papa" ? M.papaShirt : M.boyShirt, hair = M.curl ?? "#1a1420", sh = who === "papa" ? 1.5 : 1.15;
    s += `<ellipse cx="${f1(a.x)}" cy="${f1(a.y)}" rx="${f1(0.72 * k * sh / 1.4)}" ry="${f1(0.4 * k * sh / 1.4)}" fill="${c}" stroke="${LU.INK}" stroke-width="1" transform="rotate(${who === "papa" ? 8 : -12} ${f1(a.x)} ${f1(a.y)})"/>`
      + `<ellipse cx="${f1(a.x + 0.02 * k)}" cy="${f1(a.y - 0.06 * k)}" rx="${f1(0.36 * k * sh / 1.4)}" ry="${f1(0.31 * k * sh / 1.4)}" fill="${hair}" stroke="${LU.INK}" stroke-width="0.8" transform="rotate(${who === "papa" ? -6 : 10} ${f1(a.x)} ${f1(a.y)})"/>`;
  }
  return s;
}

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
import { boat } from "./legend-lusca-boat.mjs";
import { wristLoop, between, rope as ropeSvg } from "./legend-lusca-rope.mjs";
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

export function scene(x, t, o = {}) {
  const view = x.view, base = view.base, cam0 = null, flat = base === "SPLIT";
  const S = SEA.sea(base, t, { ...view.o, mood: false, lamp: o.lamp ?? clamp(x.lantern) * 0.9, ...(o.bubbles === false ? { bubbles: false } : {}), ...(o.sea ?? {}) }), cam = S.cam, pose = x.pose, P = persons();
  const lit = x.lantern > 0.01, pl = o.person ?? P;
  const b = boat(cam, pose, t, { light: 0.6 * clamp(x.lantern), lantern: lit, ...(o.boat ?? {}) });
  const bp = (p) => { const q = b.Q.P(p); return { x: q.x, y: q.y, k: q.k }; };
  const pt = (p) => { const q = cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
  const seatX = { stern: LP.BOAT.thwarts[0], mid: LP.BOAT.thwarts[1], bow: LP.BOAT.thwarts[2] };
  const leanOf = (name, f = 0.6) => {   // the boat's tilt on the screen at that seat, x f (deg, + = clockwise): 0.6 x pitch in a side view
    if (flat) return 0; const X = seatX[name], p0 = b.Q.bp([X, 0, LP.BOAT.seat]), p1 = b.Q.bp([X, 0, LP.BOAT.seat + 40]), a = cam.project(p0), c = cam.project(p1), w = cam.project([p0[0], p0[1], p0[2] + 40]);
    const ang = (u, v) => Math.atan2(v.x - u.x, -(v.y - u.y)) * 180 / Math.PI; let d = ang(a, c) - ang(a, w); if (d > 180) d -= 360; if (d < -180) d += 360; return f * d;
  };
  const ctx = {
    S, cam, b, x, t, u: x.u, view, flat, bp, pt, k: (p) => pt(p).k, gun: (X) => b.at("gunNear", X), wl: S.wl, base,
    seat(name, person) { const a = b.at("seat" + name[0].toUpperCase() + name.slice(1)); return { seat: [a.x, a.y], at: { x: a.x, y: a.y + person.fig.P.knee * a.k, k: a.k }, k: a.k, lean: leanOf(name) }; },
    feet(p) { const q = pt([p[0], p[1], LP.sandH(p[0], p[1])]); return { x: q.x, y: q.y, k: q.k }; },
  };
  const L = o.lusca ? o.lusca(ctx) ?? {} : {}, X = o.extra ?? {};

  // ---- people: each drawn ONCE into a defs group, used by the figure and by the two washes
  const want = { boy: o.boy ? o.boy(ctx) : null, papa: o.papa ? o.papa(ctx) : null };
  const order = o.order ?? (base === "BOAT-B" ? ["boy", "papa"] : ["papa", "boy"]), lamp = b.at("lantern");
  const moon = S.at?.moon ?? { x: 160, y: 120 }, rim = o.bodyLight !== false;
  let figs = "", info = {};
  if (base === "HIGH") { figs = tiny(want, cam, pose, b, ctx); }
  else for (const who of order) {
    const st = want[who]; if (!st) continue;
    const person = pl[who], pose2 = { ...st.pose, wet: x.wet }, at = st.at, id = LU.uid("pp");
    let svg = drawLayered(person, pose2, at) + (st.after ?? "");
    const lean = o.lean && st.seat ? leanOf(st.seat, 0.6 * o.lean) : 0, pv = st.seat ? b.at("seat" + st.seat[0].toUpperCase() + st.seat.slice(1)) : { x: at.x, y: at.y };
    if (Math.abs(lean) > 0.01) svg = `<g transform="rotate(${f1(lean)} ${f1(pv.x)} ${f1(pv.y)})">${svg}</g>`;
    const heads = who === "papa" ? 6.8 : 5.0, k = at.k, aw = { x: at.x, y: at.y, k };
    let g = `<defs><g id="${id}">${svg}</g></defs><use href="#${id}"/>`;
    if (rim && x.lantern > 0.05) g += wash(id, aw, heads, [lamp.x, lamp.y], E.lantRim, 0.3 * x.lantern);
    if (rim) g += wash(id, aw, heads, [moon.x, moon.y], E.moonRim, 0.2);
    figs += `<g data-p="${who}">${g}</g>`; info[who] = { person, pose: pose2, at, id };
  }
  for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry));

  // ---- the rope: between his R wrist and Papa's L, or one loop and a line to `to`
  let ropeBack = "", ropeFront = "";
  if (o.rope !== false && base !== "HIGH") {
    const r = o.rope ?? {}, mode = r.mode ?? "between", faces = faceBoxes().map((f) => ({ x: f.x, y: f.y, r: 1.1 * Math.max(f.rx, f.ry) })), K = info.boy?.at.k ?? info.papa?.at.k ?? 120;
    if (info.boy && info.papa && mode === "between") { const q = between(info.boy, "R", info.papa, "L", t, { sag: r.sag, avoid: faces, k: K, ...(r.o ?? {}) }); ropeBack = q.back; ropeFront = q.front; }
    else if (info.boy || info.papa) {
      const who = info.boy ? "boy" : "papa", side = info.boy ? "R" : "L", I = info[who], w = wristLoop(I.person, I.pose, I.at, side, {}), a = w.start, to = r.to ?? [a[0] - 600, a[1] + 150];
      const m = mode === "between" ? "slack" : mode;
      ropeBack = w.back; ropeFront = w.front + ropeSvg([a, to], m, t, { k: I.at.k, sag: r.sag, u: r.u, sway: r.sway, w: r.w, seed: r.seed });
    }
  }
  const order2 = order.filter((w) => info[w]);
  // ---- stack
  const skin = b.back + b.inside + (X.mid ?? "") + (L.mid ?? "");
  const above = skin + b.sit(ropeBack + figs + ropeFront + (L.over ?? "")) + b.front + (L.front ?? "") + (X.front ?? "");
  const lightL = `<g style="mix-blend-mode:screen">${S.light}${X.light ?? ""}${b.glow}</g>`;
  let mid;
  if (flat) {
    let below = L.below ?? ""; const boy = info.boy; if (boy) below += SEA.under(`<use href="#${boy.id}"/>`, S, t, { y0: 940, y1: 1300, x0: 0, x1: 1080 });
    mid = S.mid + SEA.split(above, below, t, { sea: S }) + S.front;
  } else if (base === "BOAT-S" || base === "LINE") {
    mid = (L.back ?? "") + (X.back ?? "") + (o.hull === false ? above : SEA.cut(S, above, { x0: 0, x1: 1080, kind: "hull", h: 50, t })) + S.mid + S.front;
  } else mid = (L.back ?? "") + (X.back ?? "") + above + S.mid + S.front;
  let pic = S.back + S.water + mid + lightL;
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

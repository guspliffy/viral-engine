// The Lusca: THE FLAT SCENE COMPOSER (S0b, 21 Dec 2026): shots 20B-21 (RIM), 24-37 (FLAT, FLAT-E, CLEAR, SPLIT with shelf) + the no-people frames 7, 13 (UNDER), 22, 23 (SHAFT).
// ONE call gives a slice the finished frame body (sea at x.view with the breath, lamp and mood of the kit; boat; creature; rope; people; light; grade; vignette; grain). Proof + copyable calls: CLIP/proof/scene-flat.mjs (FRAMES).
// ============================== USAGE ==============================
//   import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";       // draw: (t, x) => scene(x, t, o)      x = the board kit, t = board time. Do NOT call sea() / x.wrap / grade yourself.
//   o = { boy, papa, lusca, rope, extra, boat, split, sea, shake, light, rim }
//     boy, papa   { person, state: (c) -> stock state { pose, yaw, x, at: { x, y, k, yaw } } | null, mode?, p?, w?, cut?, under?, lod?, drawn?, light?, wet?, draw? }   person = preset(...) built ONCE per shot.
//                 state = the move's return (boat-moves: s.at is placed already) or play(t, A.stand()) + at. x, y = FEET px. mode: default by view: FLAT / FLAT-E / CLEAR = "cut" (SEA.cut at the waterline of the plan point under the
//                 feet, refracted part, dark wet band, rings, moon rim light on the lit side, cut to the feet); SPLIT = "split" (above + the same figure tinted below); RIM / UNDER / SHAFT = "dry"; "under" = whole figure through SEA.under (prone in
//                 clear water). p = plan [x, y] for the waterline (default: unprojected from the feet), w = half width px of the cut (0.7 k), cut = more SEA.cut options. drawn(person, pose, at, st) = your own draw (BM.drawClaw for clawSand).
//                 lod: a figure with k > 330 is drawn at k / lod and scaled up (31: 1231 -> 469 KB, 35: 518 -> 262 KB); lod: 2 also works at k 200 (-220 KB). Every figure gets whole-pixel outlines (-26 %; round: false to keep 0.1 px).
//                 Faces are reported with x.face (scaled with the view's scale group); wet = x.wet; drips are the stock's wetLayer.
//     lusca       (c) -> { back, mid, over, front }   back = before the boat's far side, mid = before the people, over = after the people (over the rope front), front = after the boat's near side.
//     extra       { back, mid, front, light } or (c) -> the same; back = before the boat (SHAFT: walls + eye; far gunwale hands), light = screen layer.
//     rope        undefined = HIS right wrist to PAPA'S left (between, both wrist loops, clear of both faces) until 71.40, then the 4 cm stub on his right loop + Papa's long end to the hole; false = none; (c, boyA, papaA) -> { back, front } = yours.
//     boat        true | { pose, opts }: boat(cam, x.pose, ...) with back + inside, front + glow placed for you (RIM 20B, 21; UNDER 7, 13: c.b.at("keel", X)); SHAFT: pose from SEA.shaft().plan (see FRAMES "22").
//     split       { above, below } svg (or (c) -> svg) added to the two halves of SPLIT (37: the rope above / under the waterline).     sea   extra options for SEA.sea (shelf is 1 in shot 37 by itself).     shake  px amplitude.
//   c (the context every function gets) = { S (sea), cam, x, t, base, b (boat | null), k([x, y, h]) px per hh at a plan point, pt([x, y, h]) -> [px, py], feet([x, y]) on the sand, under(svg, o), cut(svg, o),
//        pic { boy, papa } (the states), seg("papa", "shinL", { frac: [1, 0.25] }) -> { a, b, r } px of a limb of a person drawn in this call (for K.ankleGrip) }
// ONE COMPLETE CALL PER VIEW (the frame numbers are in CLIP/proof/scene-flat.mjs FRAMES: copy from there)
//   FLAT   (24, 26, 28-30, 32, 36): scene(x, t, { boy: who(BOY, (c) => { const [px, py] = c.feet(LP.PLACES.STAND); return { ...play(1.3, A.stand()), at: { x: px, y: py, k: c.k([...LP.PLACES.STAND, 0]), yaw: -20 } }; }), papa: ..., })
//   FLAT-E (25, 34-36): same, people placed by px from the framing table (k 69 in 25), the scale group comes from x.wrap.      CLEAR (27B, 33B): legs through "cut", the creature through c.under(g.back) / c.under(g.front).
//   SPLIT  (37): scene(x, t, { boy: { ...who, mode: "split" }, rope: false, split: { above: (c) => ropeAboveWaterline, below: (c) => ropeBelow } });
//   RIM    (20B, 21): scene(x, t, { boat: true, extra: (c) => ({ back: farGunwaleHands }), lusca: (c) => ({ over: nearHands.back, front: nearHands.front }), papa, boy, rope: false })
//   UNDER  (7, 13): scene(x, t, { boat: true, lusca: (c) => ({ back / mid / over / front }) }).      SHAFT (22, 23): scene(x, t, { boat: { pose }, extra: { back: walls.back + eye }, lusca: () => ({ front: walls.front }) }).
// WHAT IT CANNOT DO (use the nearest thing, listed in the report): reachTo fists are the stock mitten; no wade / hug-hands / stand-up-in-water recipe in code (the proof uses stand / kneelTo / pullArm); no oars in 13;
//   K.rim needs its root in the frame direction "below" the gunwale (20B: deep 11); the water run-off over the sand of 21 and the splash of 20B / 33B are the slice's.
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { boat as makeBoat, LAMP } from "./legend-lusca-boat.mjs";
import { between, rope as ropeSvg, wristLoop, lineToHole, layRope } from "./legend-lusca-rope.mjs";
import { limbsOf, segmentOf } from "./legend-joro-thread.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";

const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), n = (v) => +v.toFixed(2);
// the plan route (cm) of the arm that holds Papa's ankle (27-30): lip of the hole, S-bend over the sand, [X, Y, width cm] (DC 2: 70 px / 120 / 150 at 28's camera)
const ARM_ROUTE = [[470, -12, 60, -20], [640, 22, 52, -20], [722, 50, 45], [870, 77, 34], [882, -2, 38]];   // the first point lies inside the hole (the black hides the root's fade)
const FLATS = new Set(["FLAT", "FLAT-E", "CLEAR"]);
const keyed = (ks, t) => { for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * clamp((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks[ks.length - 1][1]; };

// the stock figure's outlines are sampled to 0.1 px (a kneeling Papa at k 200 weighs 295 KB, 281 of it path data): whole pixels cost nothing the eye can see and take a quarter off
const lighten = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d+\.\d+/g, (v) => { const r = Math.round(+v); return r === 0 ? "0" : String(r); })}"`);

// runs fn and returns [result, the heads drawn meanwhile] (stock drawStock logs each head to globalThis.__HEADLOG when a gate set it; we borrow it when it is not set)
function withHeads(fn) {
  const own = !Array.isArray(globalThis.__HEADLOG); if (own) globalThis.__HEADLOG = [];
  const L = globalThis.__HEADLOG, i0 = L.length; let r; try { r = fn(); } finally { /* keep the log for the gates */ }
  const heads = L.slice(i0); if (own) delete globalThis.__HEADLOG; return [r, heads];
}

// the thin lit edge of a figure: the figure sits in <defs> once (id); the edge = what is left of its alpha after shifting it AWAY from the light by (dx, dy) px: a strip on the side facing the light
function edgeLight(id, dx, dy, col, op, yMax) {
  const f = LU.uid("rl"), c = LU.uid("rc");
  return `<filter id="${f}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${n(-dx)}" dy="${n(-dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${n(Math.max(0.5, Math.hypot(dx, dy) * 0.3))}" result="b"/><feFlood flood-color="${col}"/><feComposite in2="b" operator="in"/></filter>`
    + `<clipPath id="${c}"><rect x="-1500" y="-1500" width="4000" height="${n(yMax + 1500)}"/></clipPath><g clip-path="url(#${c})" opacity="${n(op)}"><use href="#${id}" filter="url(#${f})"/></g>`;
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
export function scene(x, t, o = {}) {
  const V = x.view, base = V.base, isShaft = base === "SHAFT", shD = isShaft ? (o.shaft?.d ?? keyed(x.TIM.sets.shaft_d, t)) : 0, shLight = o.shaft?.light ?? { on: x.lantern };
  // mood: false = the board's mood (set from sets.mood before the draw) stays; FLAT views take pool [x, y, r]; the shaft takes d (default: sets.shaft_d at t) and light { x, y, r, on } (default: the lantern's level)
  const S = SEA.sea(base, t, { mood: false, shelf: x.shot === 37 ? 1 : 0, ...(o.pool !== undefined ? { pool: o.pool } : {}), ...(isShaft ? { d: shD, light: shLight } : {}), ...V.o, ...(o.sea ?? {}) }), cam = S.cam, sc = V.scale, kind = FLATS.has(base) ? "cut" : base === "SPLIT" ? "split" : "dry";
  const ctx = {
    S, cam, x, t, base, b: null,
    k: (p) => LP.HH * cam.project([p[0], p[1], p[2] ?? 0]).s,
    pt: (p) => { const q = cam.project([p[0], p[1], p[2] ?? 0]); return [q.x, q.y]; },
    feet: (p) => { const q = cam.project([p[0], p[1], LP.sandH(p[0], p[1])]); return [q.x, q.y]; },
    under: (svg, oo = {}) => SEA.under(svg, S, t, oo), cut: (svg, oo = {}) => SEA.cut(S, svg, { t, ...oo }),
  };
  // ---- the boat (RIM 20B-21; UNDER 7, 13; SHAFT 22: tiny and empty)
  let B = null;
  let SH = null;
  if (isShaft) { SH = SEA.shaft(shD, t, { light: shLight }); ctx.shaft = SH; }
  if (o.boat) {
    const bo = o.boat === true ? {} : o.boat;
    // SHAFT: the empty boat falls on its end with the lamp ON the flame (SEA.shaft().plan), turning slowly; its size is the camera's: 330 px at the start of 22A (d 0.06), ~90 at its end
    const pitch = bo.pitch ?? -70, off = LP.boatPoint(LAMP.body, { pitch }), pose = bo.pose ?? (isShaft ? { x: SH.plan[0] - off[0], y: SH.plan[1] - off[1], h: SH.plan[2] - off[2], yaw: bo.yaw ?? 40 * x.u / 3.2, pitch, roll: 0 } : x.pose);
    B = makeBoat(cam, pose, t, { light: x.lantern, ...(isShaft ? { cargo: false } : {}), ...(bo.opts ?? {}) }); ctx.b = B;
  }
  // ---- the people's states first (the creature may need their limbs: ctx.seg), then the creature, then the drawing
  const pic = {};
  for (const who of ["boy", "papa"]) {
    const spec = o[who]; if (!spec) continue;
    const st = spec.state(ctx); if (!st) continue;
    pic[who] = { spec, st, person: spec.person, pose: { ...st.pose, wet: spec.wet ?? x.wet }, at: st.at };
  }
  ctx.pic = pic;
  // the arm of 27-30 (DC 2): out of the hole along the SAND to the held ankle, the same plan route in every framing; armPath(end) -> [[x, y, w px], ...] for K.ankleGrip({ path }) (end = the ankle point, px)
  ctx.armPath = (end, oo = {}) => [...ARM_ROUTE.map(([X, Y, W, Z]) => { const q = cam.project([X, Y, Z ?? LP.sandH(X, Y)]); return [q.x, q.y, W * q.s]; }), [end[0], end[1], oo.wrist ?? Math.max(24, 0.3 * (oo.k ?? 168))]];
  // K.ankleGrip's two layers for a figure that stands between the arm's root and the ankle: { mid (arm + back fingers: BEFORE the people, behind the boy), over (the front fingers again, clipped to a circle r px round `at`, AFTER them: over the leg) }, both seen through the water (under)
  ctx.ankleLayers = (g, at, r, oo = {}) => {
    const cl = LU.uid("ak"), uo = { still: true, tint: 0.25, ...oo }, hd = LU.uid("hc"), disc = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, q = cam.project([(LP.HOLE.r + 4) * Math.cos(a), (LP.HOLE.r + 4) * Math.sin(a), -20]); return `${i ? "L" : "M"}${n(q.x)},${n(q.y)}`; }).join("") + "Z";
    // the arm is cut by the hole's front edge: its root is lost in the black, it climbs out over the lip (DC 11)
    const rim = (svg) => cam.depth && cam.depth([0, 0, -20]) < 0 ? svg : `<clipPath id="${hd}"><path clip-rule="evenodd" d="M-3000,-3000H5000V5000H-3000Z${disc}"/></clipPath><g clip-path="url(#${hd})">${svg}</g>`;
    return { mid: rim(ctx.under(g.back + g.front, uo)), over: `<clipPath id="${cl}"><circle cx="${n(at[0])}" cy="${n(at[1])}" r="${n(r)}"/></clipPath><g clip-path="url(#${cl})">${ctx.under(g.front, uo)}</g>` }; };
  // the held shin of a person drawn in this call, the one whose ankle is nearest px `near` ({ a (ankle), b (up the shin), r }, for K.ankleGrip({ seg }))
  ctx.ankle = (who, near, oo = {}) => { const fr = oo.frac ?? [1, 0.25], A = ctx.seg(who, "shinL", { frac: fr }), B = ctx.seg(who, "shinR", { frac: fr }), d = (g) => Math.hypot(g.a[0] - near[0], g.a[1] - near[1]); return d(A) <= d(B) ? A : B; };
  ctx.seg = (w, name, oo) => segmentOf(limbsOf(pic[w].person, pic[w].pose, pic[w].at), name, oo);   // a shin / forearm segment { a, b, r } in px: ctx.seg("papa", "shinL", { frac: [1, 0.4] })
  const L = { back: "", mid: "", over: "", front: "", ...(o.lusca?.(ctx) ?? {}) }, ex = (typeof o.extra === "function" ? o.extra(ctx) : o.extra) ?? {};
  const ppl = [], heads = []; let belowSvg = "";
  for (const who of Object.keys(pic)) {
    const { spec, st, person, pose, at } = pic[who], kk = at.k ?? 100;
    const lod = spec.lod ?? (kk > 330 ? Math.round(kk / 110) : 1);   // a figure drawn big (an insert, k > 330) is drawn at k / lod and scaled up: the stock's k-gated ticks and curls fall away, the frame stays light
    const [svg0, hs] = withHeads(() => spec.drawn ? spec.drawn(person, pose, at, st) : lod > 1 ? `<g transform="scale(${lod})">${drawLayered(person, pose, { ...at, x: at.x / lod, y: at.y / lod, k: kk / lod }, spec.draw ?? {})}</g>` : drawLayered(person, pose, at, spec.draw ?? {}));
    for (const h of hs) if (!h.owner || h.owner === person.owner) heads.push(lod > 1 && !spec.drawn ? { ...h, head: h.head.map((v) => v * lod), headH: h.headH * lod, headW: h.headW * lod } : h);
    const mode = spec.mode ?? kind, id = LU.uid("pp"), def = `<defs><g id="${id}">${spec.round === false || lod > 1 ? svg0 : lighten(svg0)}</g></defs>`, use = `<use href="#${id}"/>`;
    let s;
    if (mode === "cut") {
      const pp = spec.p ?? SEA.unproject(S, at.x, at.y, LP.sandH(...LP.PLACES.HOLD)).slice(0, 2), w = spec.w ?? kk * 0.7;
      s = def + ctx.cut(use, { p: pp, x0: at.x - w, x1: at.x + w, h: Math.max(120, at.y - S.wlAt(pp)(at.x) + 40), ...(spec.cut ?? {}) });
      if (o.rim !== false) { const d = spec.light ?? o.light ?? { dir: [S.at.moon && S.at.moon.x < at.x ? -1 : 1, -0.3], col: E.moonRim, op: 0.5 }; s += edgeLight(id, d.dir[0] * kk * 0.03, d.dir[1] * kk * 0.03, d.col, d.op, S.wl(at.x) - 1); }
    } else if (mode === "under") s = def + ctx.under(use, { ...(spec.under ?? {}) });
    else if (mode === "split") { s = def + use; belowSvg += ctx.under(use, { still: true, tint: 0.3 }); }
    else s = def + use;
    if (spec.fade) { const [y1, y0] = spec.fade, g = LU.uid("fg"), m = LU.uid("fm"); s = `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="2200" height="3000"><rect x="-500" y="-500" width="2200" height="3000" fill="url(#${g})"/></mask><g mask="url(#${m})">${s}</g>`; }   // fade [yFull, yZero] px: the figure dissolves upward (27: Papa cropped at the thigh)
    ppl.push({ who, s, after: st.after ?? "" });
  }
  for (const h of heads) { const px = h.head?.[0] ?? 0, py = h.head?.[1] ?? 0, r = (h.headH ?? 100) * 0.5; if (sc) x.face(sc[1] + (px - sc[1]) * sc[0], sc[2] + (py - sc[2]) * sc[0], r * sc[0]); else x.face(px, py, r); }
  // ---- the rope: both people until 71.40 (his RIGHT wrist to Papa's LEFT); after: the 4 cm stub on his right loop (+ Papa's loose end), unless the slice's own function / false
  let rp = { back: "", front: "" };
  const A = pic.boy && { person: pic.boy.person, pose: pic.boy.pose, at: pic.boy.at }, P = pic.papa && { person: pic.papa.person, pose: pic.papa.pose, at: pic.papa.at }, ro = o.rope ?? {};
  if (ro === false) { /* none */ } else if (typeof ro === "function") rp = ro(ctx, A, P) ?? rp;
  else if (A && P && t < 71.4) rp = between(A, "R", P, "L", t, { avoid: heads.map((h) => ({ x: h.head[0], y: h.head[1], r: (h.headH ?? 100) * 0.5 })), ...ro });
  else if (t >= 71.4 && (A || P)) {
    if (A) { const lp = wristLoop(A.person, A.pose, A.at, "R"), k = A.at.k ?? 100, len = 0.157 * k, d = ro.stubDir ?? [-0.5, 0.86]; rp.back += lp.back; rp.front += lp.front + ropeSvg([lp.start, [lp.start[0] + d[0] * len, lp.start[1] + d[1] * len]], "cutEnd", t, { k, seed: 5 }); }
    if (P && ro.end !== false) {   // Papa's long end: ONE taut path from his wrist loop, a ring where it enters the water, into the hole (lineToHole; the end is never in the air)
      const lp = wristLoop(P.person, P.pose, P.at, "L"), k = P.at.k ?? 100;
      const via = ro.via ?? [lp.start[0] + 0.05 * k, Math.max(lp.start[1] + 0.3 * k, S.wl(lp.start[0]) + 0.2 * k)], pv = SEA.unproject(S, via[0], via[1], 0), hole = ro.hole ?? (FLATS.has(base) ? ctx.pt([LP.HOLE.r + 20, pv[1], 0]) : [lp.start[0], lp.start[1] - 300]);   // the line runs ON the water from the ring toward the hole's near edge
      rp.back += lp.back + lineToHole(lp.start, via, hole, { k, t, ...(ro.line ?? {}) }); rp.front += lp.front + ropeSvg([lp.start, [via[0], via[1] - 0.02 * k]], "slack", t, { k, sag: 0.04 * k, sway: 0 });   // behind the people (it runs away over the water); only the hanging bit to the ring is in front
    }
  }
  // ---- the frame, back to front
  let svg;
  // draw order (F1b): figure, the oar / rope it holds, then state.after (closed fists, his arm round the boy) of every figure
  const people = ppl.map((p) => p.s).join(""), over = rp.front + ppl.map((p) => p.after).join("") + L.over + (B ? B.front : "") + L.front;
  if (kind === "split") {
    const sp = o.split ?? {}, above = (typeof sp.above === "function" ? sp.above(ctx) : sp.above ?? "") + rp.back + people + over, below = (typeof sp.below === "function" ? sp.below(ctx) : sp.below ?? "") + belowSvg;
    svg = S.back + S.water + (ex.back ?? "") + S.mid + SEA.split(above, below, t, { sea: S }) + (ex.mid ?? "") + (ex.front ?? "") + S.front;
  } else svg = S.back + S.water + (ex.back ?? "") + (B ? B.back + B.inside : "") + L.back + rp.back + L.mid + (ex.mid ?? "") + people + over + S.mid + (ex.front ?? "") + S.front;
  if (o.shake) { const a = o.shake; svg = `<g transform="translate(${n(a * Math.sin(41 * t))} ${n(a * Math.sin(53 * t + 1))})">${svg}</g>`; }
  svg = x.wrap(svg);
  const light = S.light + (B?.glow ?? "") + (ex.light ?? "");
  return svg + `<g style="mix-blend-mode:screen">${light}</g>` + LU.grade() + LU.vignette() + LU.grain(Math.round(t * 30));
}

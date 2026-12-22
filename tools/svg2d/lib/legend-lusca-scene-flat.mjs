// The Lusca: THE FLAT SCENE COMPOSER (S0b, F2b 21 Dec 2026): shots 20B-21 (RIM), 24-37 (FLAT, FLAT-E, CLEAR, SPLIT with shelf) + the no-people frames 7, 13 (UNDER), 22, 23 (SHAFT).
// ONE call gives a slice the finished frame body (sea at x.view with the breath, lamp and the BOARD'S mood; boat; creature; rope; people; light; grade; vignette; grain). Proof + copyable calls: CLIP/proof/scene-flat.mjs (FRAMES, one per shot).
// ============================== USAGE (the final list of the composer's functions) ==============================
//   import { scene, peel, spray, warmPalms, oarBlades } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";       draw: (t, x) => scene(x, t, o)      x = the board kit, t = board time. Do NOT call sea() / x.wrap / grade yourself.
//   scene(x, t, o)   o = { boy, papa, lusca, rope, extra, boat, oars, split, sea, pool, shaft, shake, rim, order }
//     boy, papa   { person, state: (c) -> stock state { pose, yaw, x, at: { x, y, k, yaw }, after? } | null, mode?, p?, w?, cut?, under?, lod?, drawn?, light?, wet?, draw?, fade? }   person = preset(...) built ONCE per shot.
//                 state = the move's return (boat-moves: s.at is placed already) or play(t, A.stand()) + at. x, y = FEET px. mode: default by view: FLAT / FLAT-E / CLEAR = "cut" (SEA.cut at the waterline of the plan point under the
//                 feet, refracted part, dark wet band, rings, cut to the feet); SPLIT = "split" (above + the same figure tinted below); RIM / UNDER / SHAFT = "dry"; "under" = whole figure through SEA.under (prone in clear water).
//                 Every figure goes through F2a's lightPeople (full cast colours, one shadow side, ONE 4 px rim: the lantern's warm one in RIM, else the moon's); light: false = none, or lightPeople options. drawLayered (the new drawFisher), no stock look.
//                 p = plan [x, y] for the waterline (default: unprojected from the feet), w = half width px of the cut (0.7 k), cut = more SEA.cut options. drawn(person, pose, at, st) = your own draw (BM.drawClaw + BM.digs for clawSand / lyingPair, BM.fists for fists).
//                 lod: 1 by default (the figures are light: boy 48 KB, Papa 57 KB at k 143); lod: 2 draws a figure at k / 2 and scales it (k > 330: -40 %). draw: { farArm: "front" } = drawLayered options (the far arm over the trunk). Whole-pixel outlines (-26 %); round: false keeps 0.1 px.
//                 fade: [yFull, yZero] px = the figure dissolves upward (27B: Papa cropped at the thigh: fade [650, 450]).   state.after = closed fists / his arm round the boy (pullArm, thrownPair, BM.fists): drawn after BOTH figures and the rope (F1b).
//                 Faces are reported with x.face (scaled with the view's scale group); wet = x.wet (drips: the stock's wetLayer, one under the chin).   order ["papa", "boy"] = Papa first (thrownPair, lyingPair: his arm runs behind the boy); default boy, papa.
//     lusca       (c) -> { back, mid, over, front }   back = before the boat's far side, mid = before the people, over = after the people (over the rope front), front = after the boat's near side.   NOTE lusca() runs BEFORE extra().
//     extra       { back, mid, front, light, above } or (c) -> the same; back = before the boat (SHAFT: walls + far hands), light = screen layer, above = AFTER the grade (22: K.eye with light 1, else the iris turns brown).
//     rope        undefined = HIS right wrist to PAPA'S left (between, both wrist loops, clear of both faces) until 71.40, then the 4 cm stub on his right loop + Papa's long end = lineToHole (one taut path: wrist loop, a ring where it enters the water,
//                 on the water to the hole's near edge; behind the people, only the hanging bit in front; { hole, via, line, end: false, stubDir }); false = none; (c, boyA, papaA) -> { back, front } = yours (36: lineToHole from the fists; 32: layRope).
//     boat        true | { pose, opts, place: { local [X, Y, Z], px [x, y] }, scale, pitch, yaw }: boat(cam, x.pose, ...) with back + inside, front + glow placed for you (RIM 20B, 21; UNDER 7, 13). place slides the boat so that boat point stands on the px
//                 (7: { local: LP.BOAT.cleat, px: [542, 590] }). SHAFT: the empty boat lies level (pitch 0) with its LAMP on the flame, turning 40 deg over the shot, drawn at the camera scale x 1.36 about the flame: 330 px at d 0.06, 90 px at d 1.
//     oars        true | { u, at, len, w, swing }  UNDER (13): two oar blades beating through the surface (260 px, bubble trails, a ring where the shaft cuts it) = oarBlades(t, { u: x.row }) drawn over the hull.
//     split       { above, below } svg (or (c) -> svg) added to the two halves of SPLIT (37: lineToHole above / under the waterline, the same two points).    sea   extra options for SEA.sea.   shake  px amplitude.
//     pool        [x, y, r] plan cm: the soft pool of pale sand round the figures (FLAT views: 24 = [...LP.PLACES.STAND, 90]); false = none.   shaft { d, light { x, y, r, on } }  SHAFT only (d = sets.shaft_d at t, light = { on: x.lantern }).   rim false = no light pass.
//     mood: scene() calls SEA.sea with mood: false = the BOARD's mood (sets.mood) stands: a proof frame calls x.mood() first.   shelf 1 in shot 37 by itself.
//   c (the context every function gets) = { S (sea), cam, x, t, base, b (boat | null), shaft (SHAFT: SEA.shaft()), k([x, y, h]) px per hh at a plan point, pt([x, y, h]) -> [px, py], feet([x, y]) on the sand, under(svg, o), cut(svg, o),
//        pic { boy, papa } (the states), seg("papa", "shinL", { frac: [1, 0.25] }) -> { a, b, r } px of a limb of a person drawn in this call,
//        ankle("papa", [px, py]) -> the shin whose ankle is nearest that px (for K.ankleGrip), armPath(anklePx, { k }) -> [[x, y, w], ...] the arm of 27-30 along the sand from the hole's black to the ankle (the same plan route in every framing),
//        ankleLayers(g, anklePx, r) -> { mid, over }: K.ankleGrip's layers for a figure that stands between the root and the ankle (mid = arm + back fingers behind the boy, cut by the hole's front edge; over = the front fingers again, clipped round the ankle) }
//   peel(t, { boy, papa, u: [u1, u2, u3], slide, tremble, at })  shot 31: the boy's fist (360 px) holds two of Papa's fingers, Papa's other hand lifts ONE of his fingers at a time (u = how far lobe 1 / 2 / 3 is lifted: 3 clear states); no faces. Draw in extra.front with rope: false.
//   spray(x, y, w, t, { amt, h, n, seed })  a crown of water + drops where something lands (20B: where they will land; 33B).   warmPalms(pts, [x, y], { n 4, w 4 })  the 4 px E.warmRim on the palms the falling light passes (22: walls().pts).
// ONE COMPLETE CALL PER VIEW (copy from CLIP/proof/scene-flat.mjs FRAMES; ids = shot numbers)
//   FLAT   (24, 26, 28-30, 32, 36): scene(x, t, { pool, boy: who(BOY, (c) => ...), papa: ..., lusca: (c) => ankle arm via c.armPath + K.ankleGrip + c.ankleLayers })      FLAT-E (25, 34-36): people placed by px from the framing table.
//   CLEAR  (27B, 33B): legs through "cut" (27: sea { over } pushed 1.53x so the hand is 500 px = 45-50 % of the width, Papa dissolves above the thigh), the creature through c.ankleLayers / c.under; prone figures mode "under".
//   SPLIT  (37): scene(x, t, { boy: { ...who, mode: "split" }, rope: false, split: { above: lineToHole(...), below: lineToHole(...) } });     RIM (20B, 21): scene(x, t, { boat: true, order: ["papa", "boy"], extra, lusca, papa, boy, rope })
//   UNDER  (7, 13): scene(x, t, { boat: true | { place }, oars, lusca: (c) => ({ back / mid / over / front }) }).      SHAFT (22, 23): scene(x, t, { boat: true, lusca: (c) => ({ front: walls.front + warmPalms }), extra: (c) => ({ back: walls.back, above: K.eye(...) }) }).
// WHAT IT CANNOT DO (use the nearest thing): no wade / stand-up-in-water recipe in code (the proof uses stand / kneelTo / pullArm); K.rim needs its roots given for 20B ({ root, rootDir } in the hole at the left); the water run-off over the sand of 21 and the splash of 33B are the slice's (spray helps);
//   27B departs from timing.json's F-ANKLE (F x 1.53, see above): the director's table lists the hand at 360 px, DC 2 wants 45-50 %.
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { boat as makeBoat, frame as boatFrame, LAMP } from "./legend-lusca-boat.mjs";
import { between, rope as ropeSvg, wristLoop, lineToHole, layRope } from "./legend-lusca-rope.mjs";
import { limbsOf, segmentOf } from "./legend-joro-thread.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";
import { lightPeople } from "./legend-lusca-scene-boat.mjs";   // F2a: the ONE light pass for a person (full colours, one shadow side, one 4 px rim on the lamp / moon side)

const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), n = (v) => +v.toFixed(2);
// the plan route (cm) of the arm that holds Papa's ankle (27-30): it comes from the hole at the frame's right, LOW along the sand, behind Papa, to the wrist right of the ankle: never above his knee, never at the boy (he stands left). [X, Y, width cm]
// ARM_ROUTE_NEAR: CLEAR (27B, no boy in it) while the ankle stands right of x 650: no room for the arm at its right there, so the hand comes from the left and the arm runs out of the frame low on that side. An ankle at x < 650 takes the common route by itself.
const ARM_ROUTE = [[985, -330, 46], [1018, -215, 42], [1066, -152, 33], [1086, -112, 21]], ARM_ROUTE_NEAR = [[1000, 190, 38], [1022, 100, 33], [1056, 48, 25], [1076, 8, 16]];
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
    const pitch = bo.pitch ?? (isShaft ? 0 : x.pose?.pitch ?? 0), yaw = bo.yaw ?? 40 * x.u / 3.2, off = LP.boatPoint(LAMP.body, { pitch, yaw }), pose = bo.pose ?? (isShaft ? { x: SH.plan[0] - off[0], y: SH.plan[1] - off[1], h: SH.plan[2] - off[2], yaw, pitch, roll: 0 } : x.pose);
    // bo.place { local [X, Y, Z] (a boat point, e.g. LP.BOAT.cleat), px [x, y] }: the boat is slid (plan x, height) until that point stands on the px (7: the cleat at (542, 590))
    let pose2 = pose;
    if (bo.place) { pose2 = { ...pose }; const at = (q) => { const r = boatFrame(cam, q).P(bo.place.local); return [r.x, r.y]; };
      for (let it = 0; it < 6; it++) { const c0 = at(pose2), e = [bo.place.px[0] - c0[0], bo.place.px[1] - c0[1]]; if (Math.hypot(...e) < 0.5) break; const a = at({ ...pose2, x: pose2.x + 10 }), b2 = at({ ...pose2, h: (pose2.h ?? 0) + 10 }), J = [[(a[0] - c0[0]) / 10, (b2[0] - c0[0]) / 10], [(a[1] - c0[1]) / 10, (b2[1] - c0[1]) / 10]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0] || 1e-9;
        pose2 = { ...pose2, x: pose2.x + (J[1][1] * e[0] - J[0][1] * e[1]) / det, h: (pose2.h ?? 0) + (-J[1][0] * e[0] + J[0][0] * e[1]) / det }; } }
    B = makeBoat(cam, pose2, t, { light: x.lantern, ...(isShaft ? { cargo: false } : {}), ...(bo.opts ?? {}) }); ctx.b = B;
    const bs = bo.scale ?? (isShaft ? 1.36 : 1);   // SHAFT: the boat is 330 px long at d 0.06 (start of 22A) and 90 px at d 1: the camera's scale x 1.36 about the flame
    if (bs !== 1) { const W = (v) => `<g transform="translate(${n(SH.x)} ${n(SH.y)}) scale(${bs}) translate(${n(-SH.x)} ${n(-SH.y)})">${v}</g>`; B = { ...B, back: W(B.back), inside: W(B.inside), front: W(B.front), glow: W(B.glow ?? "") }; ctx.b = B; }
  }
  // ---- UNDER (13): the two oar blades beating through the surface (o.oars true | { u 0..1 (default x.row), idle }): blades + a bubble trail behind each; oars.back goes behind the hull, oars.front over it
  let OR = null;
  if (o.oars) { const oo = o.oars === true ? {} : o.oars; OR = { back: "", front: oarBlades(t, { u: x.row ?? 0.3, ...oo }), trail: "" }; }
  // ---- the people's states first (the creature may need their limbs: ctx.seg), then the creature, then the drawing
  const pic = {};
  for (const who of o.order ?? ["boy", "papa"]) {   // o.order ["papa", "boy"]: Papa first (thrownPair, lyingPair: his arm runs behind the boy)
    const spec = o[who]; if (!spec) continue;
    const st = spec.state(ctx); if (!st) continue;
    pic[who] = { spec, st, person: spec.person, pose: { ...st.pose, wet: spec.wet ?? x.wet }, at: st.at };
  }
  ctx.pic = pic;
  // the arm of 27-30 (DC 2): out of the hole along the SAND to the held ankle, the same plan route in every framing; armPath(end) -> [[x, y, w px], ...] for K.ankleGrip({ path }) (end = the ankle point, px)
  ctx.armPath = (end, oo = {}) => [...(base === "CLEAR" && end[0] > 650 ? ARM_ROUTE_NEAR : ARM_ROUTE).map(([X, Y, W, Z]) => { const q = cam.project([X, Y, Z ?? LP.sandH(X, Y)]); return [q.x, q.y, W * q.s]; }), [end[0], end[1], oo.wrist ?? Math.max(24, 0.3 * (oo.k ?? 168))]];
  // K.ankleGrip's two layers for a figure that stands between the arm's root and the ankle: { mid (arm + back fingers: BEFORE the people, behind the boy), over (the front fingers again, clipped to a circle r px round `at`, AFTER them: over the leg) }, both seen through the water (under)
  ctx.ankleLayers = (g, at, r, oo = {}) => {
    const cl = LU.uid("ak"), uo = { still: true, tint: 0.25, ...oo }, hd = LU.uid("hc"), disc = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, q = cam.project([(LP.HOLE.r + 4) * Math.cos(a), (LP.HOLE.r + 4) * Math.sin(a), -20]); return `${i ? "L" : "M"}${n(q.x)},${n(q.y)}`; }).join("") + "Z";
    // the arm is cut by the hole's front edge: its root is lost in the black, it climbs out over the lip (DC 11)
    const rim = (svg) => cam.depth && cam.depth([0, 0, -20]) < 0 ? svg : `<clipPath id="${hd}"><path clip-rule="evenodd" d="M-3000,-3000H5000V5000H-3000Z${disc}"/></clipPath><g clip-path="url(#${hd})">${svg}</g>`;
    return { mid: rim(ctx.under(g.back + g.front, uo)), over: `<clipPath id="${cl}"><circle cx="${n(at[0])}" cy="${n(at[1])}" r="${n(r)}"/></clipPath><g clip-path="url(#${cl})">${ctx.under(g.hand ?? g.front, uo)}</g>` }; };   // over = the hand only: the arm itself stays behind the leg
  // the held shin of a person drawn in this call, the one whose ankle is nearest px `near` ({ a (ankle), b (up the shin), r }, for K.ankleGrip({ seg }))
  ctx.ankle = (who, near, oo = {}) => { const fr = oo.frac ?? [1, 0.25], kn = pic[who].st; if (kn.kneel != null && kn.near) return ctx.seg(who, kn.near === "L" ? "shinR" : "shinL", { frac: fr });   // kneelTo: always the FRONT leg, the one that stays planted (never the one that steps back)
    const A = ctx.seg(who, "shinL", { frac: fr }), B = ctx.seg(who, "shinR", { frac: fr }), d = (g) => Math.hypot(g.a[0] - near[0], g.a[1] - near[1]); return d(A) <= d(B) ? A : B; };
  ctx.seg = (w, name, oo) => segmentOf(limbsOf(pic[w].person, pic[w].pose, pic[w].at), name, oo);   // a shin / forearm segment { a, b, r } in px: ctx.seg("papa", "shinL", { frac: [1, 0.4] })
  const L = { back: "", mid: "", over: "", front: "", ...(o.lusca?.(ctx) ?? {}) }, ex = (typeof o.extra === "function" ? o.extra(ctx) : o.extra) ?? {};
  const ppl = [], heads = []; let belowSvg = "";
  for (const who of Object.keys(pic)) {   // = the order above
    const { spec, st, person, pose, at } = pic[who], kk = at.k ?? 100;
    const lod = spec.lod ?? 1;   // F1a: a figure is light now (boy 48 KB, Papa 57 KB at k 143): lod only on request (lod: 2 at k > 330 saves ~40 %)   // a figure drawn big (an insert, k > 330) is drawn at k / lod and scaled up: the stock's k-gated ticks and curls fall away, the frame stays light
    const [svg0, hs] = withHeads(() => spec.drawn ? spec.drawn(person, pose, at, st) : lod > 1 ? `<g transform="scale(${lod})">${drawLayered(person, pose, { ...at, x: at.x / lod, y: at.y / lod, k: kk / lod }, spec.draw ?? {})}</g>` : drawLayered(person, pose, at, spec.draw ?? {}));
    for (const h of hs) if (!h.owner || h.owner === person.owner) heads.push(lod > 1 && !spec.drawn ? { ...h, head: h.head.map((v) => v * lod), headH: h.headH * lod, headW: h.headW * lod } : h);
    const mode = spec.mode ?? kind, id = LU.uid("pp"), def = `<defs><g id="${id}">${spec.round === false || lod > 1 ? svg0 : lighten(svg0)}</g></defs>`, use = `<use href="#${id}"/>`;
    // the light pass (F2a lightPeople): moon rim on the moon side in the shallows; in RIM the lantern's warm rim; spec.light = options of lightPeople (or false = none)
    const lamp = B && x.lantern > 0.05 ? (() => { const q = B.at("lantern"); return { x: q.x, y: q.y, strength: clamp(0.9 * x.lantern) }; })() : null, moon = S.at.moon ? [S.at.moon.x, S.at.moon.y] : null;
    const lit = spec.light === false || o.rim === false ? use : lightPeople(id, { x: at.x, y: at.y, k: kk }, { heads: who === "boy" ? 5 : 6.8, lamp, moon, ...(spec.light ?? {}) });
    let s;
    if (mode === "cut") {
      const pp = spec.p ?? SEA.unproject(S, at.x, at.y, LP.sandH(...LP.PLACES.HOLD)).slice(0, 2), w = spec.w ?? kk * 0.7;
      s = def + ctx.cut(lit, { p: pp, x0: at.x - w, x1: at.x + w, ...(st.kneel != null ? { clip: [at.x - 2.6 * kk, at.x + 2.6 * kk] } : {}), h: Math.max(120, at.y - S.wlAt(pp)(at.x) + 40), ...(spec.cut ?? {}) });
    } else if (mode === "under") s = def + ctx.under(use, { ...(spec.under ?? {}) });
    else if (mode === "split") { s = def + lit; belowSvg += ctx.under(use, { still: true, tint: 0.3 }); }
    else s = def + lit;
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
      const side = Math.sin((P.at.yaw ?? 0) * Math.PI / 180) > 0 ? -1 : 1, via = ro.via ?? [lp.start[0] + side * 0.6 * k, Math.max(lp.start[1] + 0.3 * k, S.wl(lp.start[0]) + 0.2 * k)], pv = SEA.unproject(S, via[0], via[1], 0), hole = ro.hole ?? (FLATS.has(base) ? ctx.pt([LP.HOLE.r + 20, pv[1], 0]) : [lp.start[0], lp.start[1] - 300]);   // the line runs ON the water from the ring toward the hole's near edge
      rp.back += lp.back + lineToHole(lp.start, via, hole, { k, t, ...(ro.line ?? {}) }); rp.front += lp.front + ropeSvg([lp.start, [via[0], via[1] - 0.02 * k]], "slack", t, { k, sag: 0.04 * k, sway: 0 });   // behind the people (it runs away over the water); only the hanging bit to the ring is in front
    }
  }
  // ---- the frame, back to front
  let svg;
  // draw order (F1b): figure, the oar / rope it holds, then state.after (closed fists, his arm round the boy) of every figure
  const people = ppl.map((p) => p.s).join(""), over = (OR ? OR.front : "") + rp.front + ppl.map((p) => p.after).join("") + L.over + (B ? B.front : "") + L.front;
  if (kind === "split") {
    const sp = o.split ?? {}, above = (typeof sp.above === "function" ? sp.above(ctx) : sp.above ?? "") + rp.back + people + over, below = (typeof sp.below === "function" ? sp.below(ctx) : sp.below ?? "") + belowSvg;
    svg = S.back + S.water + (ex.back ?? "") + S.mid + SEA.split(above, below, t, { sea: S }) + (ex.mid ?? "") + (ex.front ?? "") + S.front;
  } else svg = S.back + S.water + (ex.back ?? "") + (B ? B.back + B.inside : "") + (OR ? OR.back + OR.trail : "") + L.back + rp.back + L.mid + (ex.mid ?? "") + people + over + S.mid + (ex.front ?? "") + S.front;
  if (o.shake) { const a = o.shake; svg = `<g transform="translate(${n(a * Math.sin(41 * t))} ${n(a * Math.sin(53 * t + 1))})">${svg}</g>`; }
  svg = x.wrap(svg);
  const light = S.light + (B?.glow ?? "") + (ex.light ?? "");
  return svg + `<g style="mix-blend-mode:screen">${light}</g>` + LU.grade() + (ex.above ?? "") + LU.vignette() + LU.grain(Math.round(t * 30));   // ex.above: drawn ABOVE the grade (22: the iris keeps its own gold)
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// shot 31 (F-FINGERS3, DC 6 + DN B6): the boy's fist, 360 px wide, holds two of Papa's fingers; Papa's OTHER hand lifts the boy's fingers one at a time: three clear states. Own art, no figures (no faces, no crossed forearms).
//   extra: { front: peel(t, { boy: BOY, papa: PAPA, u: [u1, u2, u3] }) }   (call it inside extra / lusca, over the sea; rope: false, no people)
//   o { u [u1, u2, u3]  0..1 how far lobe 1 / 2 / 3 of his fist is lifted (0 shut, 1 laid open; Papa's right hand pinches the first lobe that is not open yet),
//       at [x, y] (the hands, default [0, 0] = his fist at (520, 860)), slide px (both of his hands slide out to the RIGHT by this much, the loops after them: 75.0), tremble px (4), boy / papa = the presets (skin colours),
//       open 0..1 (the lifted fingers tremble open), drop 0..1 (the open hand hangs: lobes fan out and fall) }
const rect = (x, y, w, h, r, rot, px, py, fill, ink, sw, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" ry="${n(r)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"${rot ? ` transform="rotate(${n(rot)} ${n(px)} ${n(py)})"` : ""}${extra}/>`;
const fing = (x0, y0, len, w, rot, skin, shade, ink, o = {}) => {   // a finger from its root (x0, y0) along `rot` deg (0 = right): ink, skin, a shade strip on the lower side, two knuckle lines
  const g = (s) => `<g transform="rotate(${n(rot)} ${n(x0)} ${n(y0)})">${s}</g>`;
  return g(rect(x0, y0 - w / 2, len, w, w / 2, 0, 0, 0, o.fill ?? skin, ink, 5) + `<rect x="${n(x0 + w * 0.2)}" y="${n(y0 + w * 0.12)}" width="${n(len - w * 0.5)}" height="${n(w * 0.26)}" rx="${n(w * 0.13)}" fill="${shade}" opacity=".55"/>` + [0.38, 0.66].map((u) => `<path d="M${n(x0 + len * u)},${n(y0 - w * 0.3)}v${n(w * 0.38)}" stroke="${shade}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>`).join(""));
};
export function peel(t, o = {}) {
  const u = o.u ?? [0, 0, 0], [ox, oy] = o.at ?? [0, 0], sl = o.slide ?? 0, tr = (o.tremble ?? 4) * Math.sin(41 * t), ink = LU.INK, skB0 = o.boy?.colours?.skin ?? M.skin, shB0 = o.boy?.colours?.skinS ?? M.skinS, skP0 = o.papa?.colours?.skin ?? M.skin, shP0 = o.papa?.colours?.skinS ?? M.skinS;
  const skB = LU.mix(skB0, "#f0b890", 0.3), shB = LU.mix(shB0, "#c98a60", 0.3), skP = LU.mix(skP0, "#241410", 0.2), shP = LU.mix(shP0, "#241410", 0.2), palmB = LU.mix(skB, "#ffffff", 0.22), rowY = [790, 866, 942, 1018], lobeY = [772, 848, 924], FIN = [-128, -92, -58], D = (a, b, v) => a + (b - a) * v;
  const shiftP = sl * 1, shiftB = sl * 0.85, loopSag = 6 * Math.sin(9 * t);
  // ---- Papa's LEFT hand from the right: sleeve + cuff, wrist, back of the hand, thumb, four fingers pointing left; the loop (2 turns, a long end) at his wrist
  let P = `<g transform="translate(${n(ox + shiftP + tr)} ${n(oy)})">`;
  P += `<path d="M1140,690L985,724L985,1052L1140,1092Z" fill="${M.papaShirt}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M984,722L1000,720L1000,1054L984,1054Z" fill="${M.papaShirtD}" stroke="${ink}" stroke-width="4"/>`;
  P += rect(860, 786, 130, 210, 40, 0, 0, 0, skP, ink, 5) + rect(690, 762, 230, 292, 74, 0, 0, 0, skP, ink, 5);
  for (let i = 3; i >= 0; i--) P += fing(i === 3 ? 520 : 430, rowY[i], i === 3 ? 270 : 320, 66, 0, skP, shP, ink);
  P += `<g transform="rotate(-18 800 770)">${rect(600, 726, 230, 70, 35, 0, 0, 0, skP, ink, 5)}</g>`;
  P += [0, 1, 2].map((i) => `<path d="M${n(728 + i * 6)},${n(806 + i * 72)}q40,-10 90,2" stroke="${shP}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`).join("") + "</g>";
  const loopP = `<g transform="translate(${n(ox + shiftP + tr)} ${n(oy)})">` + [0, 1].map((i) => `<path d="M${930 + i * 30},${770 + loopSag * 0.2}q-26,${120},0,${240}" stroke="${ink}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${930 + i * 30},${770 + loopSag * 0.2}q-26,${120},0,${240}" stroke="${E.rope}" stroke-width="15" fill="none" stroke-linecap="round"/>`).join("")
    + `<path d="M958,1000q40,110 70,${220 + loopSag}q20,120 90,${260}" stroke="${ink}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M958,1000q40,110 70,${220 + loopSag}q20,120 90,${260}" stroke="${E.rope}" stroke-width="16" fill="none" stroke-linecap="round"/></g>`;
  // ---- the boy's RIGHT hand from the left: sleeve, cuff, wrist, the back of the fist, the thumb across the front; the three lobes (his fingers) lie over Papa's fingers and are lifted one at a time
  let B = `<g transform="translate(${n(ox + shiftB - tr)} ${n(oy)})">`;
  B += `<path d="M-60,796L255,846L255,1078L-60,1130Z" fill="${M.boyShirt}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M254,844L276,848L276,1078L254,1078Z" fill="${M.boyShirtD}" stroke="${ink}" stroke-width="4"/>`;
  B += rect(270, 868, 110, 170, 36, 0, 0, 0, skB, ink, 5) + rect(320, 742, 250, 262, 84, 0, 0, 0, skB, ink, 5);
  const lobes = [0, 1, 2].map((j) => ({ j, a: D(0, FIN[j], u[j]), L: 116 + 70 * u[j], y: lobeY[j] })), open = lobes.filter((l) => l.a < -2), shut = lobes.filter((l) => l.a >= -2);
  for (const l of shut) B += fing(540, l.y, l.L, 72, l.a, skB, shB, ink);   // shut: curled over Papa's fingers (a 120 x 66 lobe)
  B += `<g transform="rotate(8 360 960)">${rect(330, 922, 250, 74, 37, 0, 0, 0, skB, ink, 5)}</g>` + `<path d="M350,950q100,10 200,0" stroke="${shB}" stroke-width="3" fill="none" opacity=".7"/>`;   // the thumb in front, under the lobes
  for (const l of open.sort((p, q) => q.j - p.j)) B += fing(540, l.y, l.L, 68, l.a, palmB, shB, ink, {});   // laid open: the palm side shows lighter, the finger straight
  B += "</g>";
  const loopB = `<g transform="translate(${n(ox + shiftB - tr)} ${n(oy)})">` + [0, 1].map((i) => `<path d="M${262 + i * 26},${852 + loopSag * 0.2}q-24,${100},0,${210}" stroke="${ink}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${262 + i * 26},${852 + loopSag * 0.2}q-24,${100},0,${210}" stroke="${E.rope}" stroke-width="15" fill="none" stroke-linecap="round"/>`).join("") + `<path d="M276,1060q-30,60 -66,${100 + loopSag}" stroke="${ink}" stroke-width="22" fill="none" stroke-linecap="butt"/><path d="M276,1060q-30,60 -66,${100 + loopSag}" stroke="${E.rope}" stroke-width="15" fill="none" stroke-linecap="butt"/>` + [0, 1, 2, 3].map((i) => `<path d="M${210 + i * 4},${1166 + loopSag}l${-14 + i * 9},30" stroke="${i % 2 ? E.rope : E.ropeD}" stroke-width="4" stroke-linecap="round"/>`).join("") + "</g>";
  // ---- Papa's other (right) hand from the upper right: thumb + first finger on the lobe being lifted
  const cur = [0, 1, 2].find((j) => u[j] < 0.999) ?? 2, lb = lobes[cur], rad = lb.a * Math.PI / 180, tip = [ox + shiftB - tr + 540 + Math.cos(rad) * lb.L * 0.88, oy + lb.y + Math.sin(rad) * lb.L * 0.88], hov = u[cur] <= 0.02 ? 22 * (1 - Math.min(1, u[0] + u[1] + u[2] > 0 ? 1 : 0)) : 0;
  const Pn = [tip[0] + hov, tip[1] - hov * 0.6], wr = [Pn[0] + 250, Pn[1] - 170], ang = Math.atan2(Pn[1] - wr[1], Pn[0] - wr[0]) * 180 / Math.PI;
  let R = `<g transform="translate(${n(shiftP + tr)} 0)"><path d="M${n(wr[0] + 40)},${n(wr[1] - 100)}L1180,${n(wr[1] - 330)}L1180,${n(wr[1] + 20)}L${n(wr[0] + 40)},${n(wr[1] + 104)}Z" fill="${M.papaShirt}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${n(wr[0] + 28)},${n(wr[1] - 100)}L${n(wr[0] + 52)},${n(wr[1] - 100)}L${n(wr[0] + 52)},${n(wr[1] + 104)}L${n(wr[0] + 28)},${n(wr[1] + 104)}Z" fill="${M.papaShirtD}" stroke="${ink}" stroke-width="4"/>`;
  R += `<g transform="rotate(${n(ang - 180)} ${n(wr[0])} ${n(wr[1])})">` + rect(wr[0] - 70, wr[1] - 56, 170, 112, 44, 0, 0, 0, skP, ink, 5);
  const L2 = Math.hypot(Pn[0] - wr[0], Pn[1] - wr[1]);
  R += `<g transform="rotate(${n(-9 + 9 * Math.min(1, u[cur] * 3))} ${n(wr[0] - 70)} ${n(wr[1] - 20)})">${rect(wr[0] - 70 - (L2 - 70), wr[1] - 44, L2 - 20, 46, 23, 0, 0, 0, skP, ink, 5)}</g><g transform="rotate(${n(10 - 9 * Math.min(1, u[cur] * 3))} ${n(wr[0] - 60)} ${n(wr[1] + 20)})">${rect(wr[0] - 60 - (L2 - 120), wr[1] + 8, L2 - 90, 44, 22, 0, 0, 0, skP, ink, 5)}</g></g></g>`;
  return P + loopP + B + loopB + R;
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// spray(x, y, w, t, o) -> svg: a crown of water + drops leaping up where something lands or is about to land (20B: the sand where they will come down; 33B: the dive). x, y = the point on the water / sand, w = px across,
//   o { amt 0..1 (how high it stands: 1 = full), h px (height of the crown, 0.55 w), n 22 (drops), seed 3, col (M.foam) }. Foam crown (3 tones) + drops that arc (the highest ones first) + a ring on the surface. Deterministic: hash + t.
export function spray(x, y, w, t, o = {}) {
  const amt = o.amt ?? 1, h = (o.h ?? 0.55 * w) * amt, N = o.n ?? 22, sd = o.seed ?? 3, col = o.col ?? M.foam, col2 = M.foamD ?? M.foam, f = (v) => n(v);
  let s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * 0.55)}" ry="${f(w * 0.12)}" fill="none" stroke="${col}" stroke-width="${f(Math.max(2, w * 0.018))}" opacity="${f(0.8 * amt)}"/>`;
  let crown = ""; for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2, hh = h * (0.45 + 0.55 * LU.hash(sd + i)) * (1 - 0.55 * Math.abs(a)), cx = x + a * w * 0.42 + 4 * Math.sin(5 * t + i), bw = w * 0.07; crown += `M${f(cx - bw)},${f(y)}Q${f(cx - bw * 0.4)},${f(y - hh * 0.7)} ${f(cx + a * w * 0.04)},${f(y - hh)}Q${f(cx + bw * 0.5)},${f(y - hh * 0.6)} ${f(cx + bw)},${f(y)}Z`; }
  s += `<path d="${crown}" fill="${col2}" stroke="${LU.INK}" stroke-width="${f(Math.max(1.5, w * 0.008))}" stroke-opacity=".45" opacity="${f(0.85 * amt)}"/><path d="${crown}" fill="${col}" opacity="${f(0.55 * amt)}" transform="translate(${f(-w * 0.012)} ${f(-w * 0.02)}) scale(.97)" transform-origin="${f(x)} ${f(y)}"/>`;
  for (let i = 0; i < N; i++) { const u = LU.hash(sd + 40 + i), v = LU.hash(sd + 80 + i), a = (u - 0.5) * 2, up = h * (0.7 + 0.9 * v) * amt, ph = ((t * 1.3 + v) % 1), py = y - up * 4 * ph * (1 - ph) - h * 0.2 * v, px = x + a * w * (0.4 + 0.5 * ph), r = Math.max(2, w * (0.012 + 0.018 * LU.hash(sd + 120 + i))); s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r)}" ry="${f(r * 1.3)}" fill="${col}" opacity="${f((0.5 + 0.4 * v) * amt)}"/>`; }
  return s;
}

// warmPalms(pts, light, o) -> svg: a 4 px E.warmRim on the lamp side of the palms the falling light passes (shots 22-23): pts = K.walls().pts (hands), light = [x, y] px of the flame; the n nearest palms get an arc round the palm.
//   o { n 4, w 4, reach 900 (px: only hands this near the flame) }. Draw it over the walls' front (lusca: { front: w.front + warmPalms(w.pts, [sh.x, sh.y]) }).
export function warmPalms(pts, light, o = {}) {
  const w = o.w ?? 4, list = pts.filter((p) => p.palm && p.palm[0] !== undefined).map((p) => ({ p, d: Math.hypot(p.palm[0] - light[0], p.palm[1] - light[1]) })).filter((q) => q.d < (o.reach ?? 900)).sort((a, b) => a.d - b.d).slice(0, o.n ?? 4);
  return list.map(({ p, d }) => { const k = p.k ?? 100, a = Math.atan2(light[1] - p.palm[1], light[0] - p.palm[0]), r = 0.34 * k, A = (u) => `${n(p.palm[0] + Math.cos(a + u) * r)},${n(p.palm[1] + Math.sin(a + u) * r)}`;
    return `<path d="M${A(-1.15)}A${n(r)},${n(r)} 0 0 1 ${A(1.15)}" fill="none" stroke="${E.warmRim}" stroke-width="${w}" stroke-linecap="round" opacity="${n(clamp(1.1 - d / 900) * 0.95)}"/>`; }).join("");
}

// oarBlades(t, o) -> svg: UNDER (13): two oar blades beating through the surface seen from below, 260 px long, a bubble trail behind each, a ring where the shaft cuts the surface. Draw it over the hull (composer: o.oars).
//   o { u 0..1 (the stroke: x.row), at [[x, y, deg], ...] where the shaft meets the surface and the way it leans (90 = straight down; default [[170, 60, 66], [915, 60, 114]]), len 260, w 74 (blade width), swing 56 (px the blade sweeps over a stroke) }
export function oarBlades(t, o = {}) {
  const u = o.u ?? 0.3, L = o.len ?? 260, W = o.w ?? 74, A = o.swing ?? 56, ink = LU.INK, at = o.at ?? [[170, 60, 66], [915, 60, 114]]; let svg = "";
  at.forEach(([x0, y0, ang], i) => {
    const ph = (u + i * 0.04) * Math.PI * 2, sw = A * Math.cos(ph), a = (ang + 9 * Math.sin(ph)) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, ex = x0 + sw, ey = y0;
    const P = (s2, w2) => `${n(ex + ux * s2 + px * w2)},${n(ey + uy * s2 + py * w2)}`, tipP = [ex + ux * L, ey + uy * L];
    // the bubbles rise from the blade back toward the surface, drifting with the swing
    let tr = ""; for (let j = 0; j < 10; j++) { const h = LU.hash(61 + i * 11 + j), q = (t * 0.8 + h) % 1, r = Math.max(3, 7 + 9 * h) * (1 - 0.4 * q); tr += `<circle cx="${n(tipP[0] + (h - 0.5) * 70 - 30 * Math.sin(ph) + 8 * Math.sin(5 * t + j))}" cy="${n(tipP[1] - (L * 0.9) * q * 0.9)}" r="${n(r)}" fill="${M.bubble}" fill-opacity=".3" stroke="${M.foam}" stroke-width="2" opacity="${n(1 - q * 0.7)}"/>`; }
    svg += tr + `<path d="M${P(-40, -10)}L${P(0.38 * L, -11)}L${P(0.38 * L, 11)}L${P(-40, 10)}Z" fill="${M.oar}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="M${P(0.36 * L, -13)}Q${P(0.5 * L, -W * 0.5)} ${P(0.82 * L, -W * 0.5)}Q${P(L, -W * 0.3)} ${P(L, 0)}Q${P(L, W * 0.3)} ${P(0.82 * L, W * 0.5)}Q${P(0.5 * L, W * 0.5)} ${P(0.36 * L, 13)}Z" fill="${M.oar}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="M${P(0.86 * L, -W * 0.46)}Q${P(L, -W * 0.28)} ${P(L, 0)}Q${P(L, W * 0.28)} ${P(0.86 * L, W * 0.46)}Z" fill="${M.stripe}" opacity=".95"/><path d="M${P(0.4 * L, 0)}L${P(0.95 * L, 0)}" stroke="${LU.mix(M.oar, ink, 0.4)}" stroke-width="3" opacity=".5"/>`
      + `<ellipse cx="${n(ex)}" cy="${n(ey + 6)}" rx="${n(70 + 10 * Math.sin(ph))}" ry="14" fill="none" stroke="${M.foam}" stroke-width="3.5" opacity=".75"/>`;
  });
  return svg;
}

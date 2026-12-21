// Lusca slice p1b: shots 3, 4, 5, 6 (SHOT-SPEC-P1.md 102-140, director's notes C1-slice-notes.md line p1b). Built on proof/scene-boat.mjs (3B, 4, 5A) + the boat scene composer.
//   3  3.70-6.60  A F-BOYSIDE / B F-SWELL: the boy leans on the gunwale, bubbles, the sea swells; Papa behind left, back to us, hauls the net
//   4  6.60-7.60  F-PAPANET: Papa freezes (note: 60 px left, left hand on his own knee, boy beside him, face clear)
//   5  7.60-9.50  A F-TILT / B F-SLIDE: the water drops, anchor line taut, the boy slides (one hand on the rail), Papa's arm comes in
//   6  9.50-11.10 F-CHOP: the rope snaps tight, Papa's fist with the knife chops the anchor line three times
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { anchorLine, knife } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { leanOver, stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 }), Apl = actor(P.papa, { dir: -1 });
let CUR = null;   // ctx of the frame being drawn (the people read their k, seats and edges from it)
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
function hands(A, st, pts, u, pose = "open", lean = 0, t0 = -100) {   // hands of a seated figure to px points (functions of u allowed)
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) { if (!p) continue; st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0, t1: 1e9, ramp: 0.3, step: false, lean, pose, reach: 0.97 }); }
  return { ...st, at };
}
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const L = (person, f, seed, amount = 0.4, o = {}) => live(person, f, { seed, amount, ...o });

// ============================================================ shot 3
// A: the boy chin over the gunwale, right hand on its edge, looks down, says "Papa..." (L02) without turning; his eyes follow a bubble up. B: head left to Papa 5.10-5.40, "the sea is breathing", free hand rises + sinks with the water.
const boy3 = L(P.boy, (u) => { const c = CUR, k = c.bp([95, 0, 10]).k, e = c.gun(95), t = c.t, lvl = c.x.fr === "B" ? c.x.breath.level / 15 : 0;
  const look = t < 4.3 ? -0.7 : t < 4.6 ? -0.7 + 1.2 * sm((t - 4.3) / 0.3) : t < 4.9 ? 0.5 : -0.5;   // eyes down, follow a bubble up (4.3-4.6), burst (4.6), back
  const st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand: () => [e.x + 0.2 * k, e.y - 0.02 * k - 0.3 * k * lvl], snatch: -3, sitUp: false, expr: "wonder", look: () => look, blinks: [1.15, 2.1] });
  const yaw = -55 * sm((t - 5.10) / 0.45);   // head left to Papa, 5.10-5.55
  st.pose.head = { ...st.pose.head, yaw: (st.pose.head?.yaw ?? 0) + yaw };
  expr(st, { state: "talk", talk: c.x.talk("L02", t) }); if (t < 3.75) st.pose.expr = { ...st.pose.expr, state: "wonder", talk: 0 };
  return { ...st, seat: "bow", outside: null }; }, 7, 0.3);
// Papa: back to us, bent over the net, pulls 1.2 s apart, then (5.6 on) slower
const papaNet = L(P.papa, (u) => {
  const c = CUR, a = c.bp([45, 0, -4]), n = c.bp([21, 0, 36]), t = c.t, ph = t < 5.6 ? t / 1.2 : 5.6 / 1.2 + (t - 5.6) / 2.4, pull = 15 * (1 - Math.cos(2 * Math.PI * ph));
  const st = stiffSit(Apl, u, { k: a.k, yaw: 160, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "calm", look: -0.3 }); st.pose.pitch = 20;
  return { ...hands(Apl, st, { L: [n.x - 0.3 * a.k + pull, n.y], R: [Math.max(n.x + 0.2 * a.k, a.x + 0.05 * a.k) + pull, n.y + 0.2 * a.k] }, u), seat: "mid" };
}, 3, 0.3, { listen: [{ at: 3.75, to: 4.2, toward: 90 }, { at: 5.15, to: 6.5, toward: 90 }] });
function shot3(t, x) { const u = t - x.t0; return scene(x, t, { net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy3(u); }, papa: (c) => { CUR = c; return papaNet(u); } }); }

// ============================================================ shot 4
// F-PAPANET: Papa k 224 facing us (yaw 30), 60 px left of the proof, right hand on the net, LEFT hand on his own knee (note: the near arm never crosses the boy). One pull 6.60-6.80, stop 6.90, eyes wide 7.00, eyes to the bow 7.10, head 7.15-7.35.
const papa4 = L(P.papa, (u) => { const c = CUR, a = c.bp([45, 0, -4]), t = c.t, ax = a.x - 60, pull = 0.3 * a.k * Math.sin(Math.PI * clamp((t - 6.6) / 0.2));
  const fear = 0.7 * sm((t - 7.0) / 0.1), look = -0.8 * sm((t - 7.1) / 0.1), hy = -12 * sm((t - 7.15) / 0.2);
  const st = stiffSit(Ap, u, { k: a.k, yaw: 30, seat: [ax, a.y], floor: c.floor(45), shake: 0, expr: t < 7.0 ? "calm" : "fear", look: t < 7.1 ? 0 : look }); st.pose.pitch = 12;
  st.pose.head = { ...st.pose.head, yaw: hy }; if (t >= 7.0) st.pose.expr = { ...st.pose.expr, amount: fear };
  return { ...hands(Ap, st, { R: [410, 1330 - pull] }, u), seat: "mid" }; }, 3, 0.12);
const boy4 = L(P.boy, (u) => { const c = CUR, a = c.bp([95, 38, -4]); return { ...stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(95, 38), shake: 0, hands: "lap", expr: "wonder", look: 0.2 }), seat: "bow" }; }, 7, 0.15);
function shot4(t, x) { const u = t - x.t0; return scene(x, t, { bubbles: false, net: { at: [21, 0], up: 0 }, lusca: (c) => ({ front: anchorLine(c.cam, x.pose, t, { mode: "slack" }) }), boy: (c) => { CUR = c; return boy4(u); }, papa: (c) => { CUR = c; return papa4(u); } }); }

// ============================================================ shot 5
const papa5 = L(P.papa, (u) => { const c = CUR, a = c.bp([45, 0, -4]), th = c.bp([10, 40, 24]), t = c.t; const st = stiffSit(Ap, u, { k: a.k, yaw: 40, seat: c.x.fr === "B" ? [-70, 1188] : [a.x, a.y], floor: c.floor(45), shake: 0, expr: t < 8.6 ? "scream" : "fear", look: 0.4 }); st.pose.pitch = -14;
  if (t >= 8.6) expr(st, { state: "fear" }); else expr(st, { state: "talk", talk: c.x.talk("L03", t) });
  const B = c.x.fr === "B", fist = [40 + 150 * sm((t - 9.2) / 0.3), 1050], r = hands(Ap, st, { R: [th.x, th.y], L: B ? fist : [a.x - 1.5 * a.k, a.y - 3.2 * a.k] }, u, "open");
  return { ...r, seat: "mid", ...(B ? { outside: { limb: "L", below: 0, w: 0.16 }, hand: fist } : {}) }; }, 3, 0.1);
const boy5 = L(P.boy, (u) => { const c = CUR, t = c.t, X = t < 8.7 ? 95 + 35 * sm((t - 8.05) / 0.65) : 130 + 20 * sm((t - 8.7) / 0.5), a = c.bp([X, 10, -2 + (c.x.fr === "B" ? 14 * sm((t - 8.7) / 0.4) : 0)]), g = c.gun(X);
  const st = stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(X, 10), shake: 0, hands: "lap", expr: "fear", look: t > 9 ? -0.7 : -0.5 }); st.pose.pitch = c.x.fr === "B" ? 8 : -25 * sm((t - 7.9) / 0.15);
  const up = c.x.fr === "B" ? [g.x + 0.3 * a.k, g.y + 0.05 * a.k] : [a.x + 1.3 * a.k, a.y - 2.6 * a.k];   // B: left hand on the rail, the right arm up the rope
  return { ...hands(Ab, st, { R: c.x.fr === "B" ? [150, 1010] : [g.x + 0.1 * a.k, g.y + 0.05 * a.k], L: up }, u, "open", 0, 7.85 - 7.6), seat: "bow" }; }, 7, 0.1);   // A: right hand grips the rail, left arm out
const anchorTaut = (c, x, t) => { const sh = t >= 7.75 ? 4 * Math.sin(60 * t) : 0; return `<g transform="translate(${sh.toFixed(1)} ${(0.5 * sh).toFixed(1)})">${anchorLine(c.cam, x.pose, t, { mode: t >= 7.75 ? "taut" : "slack" })}</g>`; };
function shot5(t, x) { const u = t - x.t0;
  return scene(x, t, { lean: 1, shake: t < 8.15 ? 8 * clamp((t - 7.75) / 0.05) : 8 * (1 - sm((t - 8.15) / 0.2)), net: { at: [21, 0], up: 0 }, bucket: { at: [137, -24], tip: 20, slide: 6, up: 0, fish: 3 }, rope: { mode: "between", sag: x.fr === "B" ? 12 : 60 }, lusca: (c) => ({ front: anchorTaut(c, x, t) }), boy: (c) => { CUR = c; return boy5(u); }, papa: (c) => { CUR = c; return papa5(u); } }); }

// ============================================================ shot 6
// F-CHOP, a hand insert (px from the spec): the anchor line cleat (772, 1198) -> (1010, 1900) 34 px thick, shaking 5 px; Papa's right fist with the knife from the top right (rest (800, 840)); his left fist with the wrist loop from the top left (330, 800);
// the rope between his loop and the boy's right hand (215, 1330) rising from behind the near gunwale. The people are the stock at k 330 drawn here (scene() gets no people), clipped to the arms: nothing else of them is in the picture.
// 9.55 the rope snaps tight (both fists jerk 26 px toward each other's pull, then a 2 px tremble); chops 9.95, 10.40, 10.85 (fist up 170 px in 6 f, down in 3 f); chop 3 parts the line; the boy's fingers close on the rope at 10.2.
const KROT = 66, K6 = 430, CUT = [9.95, 10.40, 10.85], ANCH = [[772, 1198], [1010, 1900]], strikeFist = [890, 1037];
const jerk = (t) => (t < 9.55 ? 0 : 26 * Math.exp(-(t - 9.55) / 0.12) * Math.cos(26 * (t - 9.55)));   // snaps toward the pull, rings out
const trem = (t, ph) => (t < 9.7 ? 0 : 1.4 * Math.sin(38 * t + ph));
const RAISE = 110, chopY = (t) => { let y = 0; for (const c of CUT) { const d = t - c; y += d < -0.2 ? 0 : d < 0 ? -RAISE * sm((d + 0.2) / 0.2) : d < 0.1 ? -RAISE + (RAISE + 210) * sm(d / 0.1) : d < 0.4 ? 210 * (1 - sm((d - 0.1) / 0.3)) * 1 : 0; } return y; };   // 0 at rest: up 170 in 6 f, down 210 to the rope in 3 f, back
const papa6 = L(P.papa, (u) => { const c = CUR, t = c.t, rs = Apl.rest(u), st = { ...rs, at: { x: 560, y: 2330, k: K6, yaw: 160 }, Y: 160 }, j = jerk(t), cy = chopY(t);   // standing: the legs hang below the frame's middle, far from both fists (only the arms are drawn)
  const down = cy > 0 ? sm(cy / 210) : 0, rf = [800 + (strikeFist[0] - 800) * down - 20 * Math.max(0, -cy / RAISE), 840 + 210 * down + Math.min(0, cy)];
  return { ...hands(Apl, st, { L: [330 + 0.25 * j + trem(t, 0), 800 + j], R: rf }, u, "hold", 12), seat: "mid" }; }, 3, 0.4);
const boy6 = L(P.boy, (u) => { const c = CUR, t = c.t, st = stiffSit(Ab, u, { k: 330, yaw: 35, seat: [300, 2400], shake: 0, hands: "lap", expr: "fear", look: -0.5 }), j = jerk(t);
  return { ...hands(Ab, st, { R: [215 - 0.2 * j + trem(t, 2), 1265 - j] }, u, t >= 10.2 ? "hold" : "open"), seat: "bow" }; }, 7, 0.4);
const armClip = (person, st, side, tip, hw) => { const a = limbsOf(person, st.pose, st.at)["arm" + side], d = [tip[0] - a.wrist[0], tip[1] - a.wrist[1]], l = Math.hypot(...d) || 1, e = [tip[0] + d[0] / l * 0.2 * st.at.k, tip[1] + d[1] / l * 0.2 * st.at.k], pts = [a.shoulder, a.elbow, a.wrist, e], Pl = [], Pr = [];
  pts.forEach((q, i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(3, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = Math.hypot(dx, dy) || 1, w = hw * (st.at.k) * (i >= 2 ? 1.1 : 1); Pl.push([q[0] - dy / m * w, q[1] + dx / m * w]); Pr.push([q[0] + dy / m * w, q[1] - dx / m * w]); });
  return Pl.concat(Pr.reverse()).map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" "); };
function shot6(t, x) {
  const u = t - x.t0;
  return scene(x, t, { rope: false, boy: null, papa: null, lusca: (c) => {
    CUR = c;
    const sP = papa6(u), sB = boy6(u), pose = (s) => ({ ...s.pose, wet: 0 }), pp = { person: P.papa, pose: pose(sP), at: sP.at }, bb = { person: P.boy, pose: pose(sB), at: sB.at };
    const fist = (s, side) => { const a = limbsOf(s.person, s.pose, s.at)["arm" + side]; return a.wrist; };
    const pid = LU.uid("p6"), bid = LU.uid("b6");
    const clipP = (id, who, sd, tip, hw, extra = "") => { const cid = LU.uid("k6"); return `<clipPath id="${cid}"><polygon points="${armClip(who.person, who, sd, tip, hw)}"/></clipPath><g clip-path="url(#${cid})"><use href="#${id}"/></g>`; };
    const tipL = [330, 800], tipB = [215, 1265], j = jerk(t), cy = chopY(t), down = cy > 0 ? sm(cy / 210) : 0, tipR = [800 + (strikeFist[0] - 800) * down, 840 + 210 * down + Math.min(0, cy)];
    const papaSvg = `<defs><g id="${pid}">${drawLayered(P.papa, pp.pose, pp.at)}</g></defs>` + clipP(pid, pp, "L", tipL, 0.2) + clipP(pid, pp, "R", tipR, 0.2);
    const rc = LU.uid("r6"), boySvg = `<defs><g id="${bid}">${drawLayered(P.boy, bb.pose, bb.at)}</g><clipPath id="${rc}"><rect x="-50" y="0" width="1200" height="1440"/></clipPath></defs><g clip-path="url(#${rc})">` + clipP(bid, bb, "R", tipB, 0.17) + "</g>";   // only the hand + forearm above the rail
    const wl = wristLoop(P.papa, pp.pose, pp.at, "L", {}), wb = wristLoop(P.boy, bb.pose, bb.at, "R", {});
    if (globalThis.__DBG) { const L1 = limbsOf(P.papa, pp.pose, pp.at); console.log("papa arms", JSON.stringify([L1.armL.shoulder, L1.armL.elbow, L1.armL.wrist, L1.armR.shoulder, L1.armR.elbow, L1.armR.wrist].map((q) => q.map(Math.round)))); const L2 = limbsOf(P.boy, bb.pose, bb.at); console.log("boy arm", JSON.stringify([L2.armR.shoulder, L2.armR.elbow, L2.armR.wrist].map((q) => q.map(Math.round)))); }
    const hp = holdProp(P.papa, pp.pose, pp.at, "R", { ...knife(16), rot0: KROT }), kn = hp.svg; if (globalThis.__DBG) console.log("knife", t, Math.round(hp.x), Math.round(hp.y), Math.round(hp.rot), "tipR", tipR.map(Math.round), "cleat", JSON.stringify(c.bp([192, 0, 58])), "gun150", JSON.stringify(c.gun(150)));
    const a0 = wl.start, b0 = wb.start, line = ropeSvg([a0, b0], "taut", t, { k: K6 });   // their rope: taut from 9.55
    // the anchor line: taut, shaking 5 px, notch after chop 1, half through after chop 2, parts at chop 3 (lower end whips down in 4 f, the short end springs up)
    const sh = 5 * Math.sin(47 * t), hit = [790, 1255], cut = CUT[2] + 0.1, w = 34 / 0.075;
    let anch;
    if (t < cut) {
      anch = `<g transform="translate(${(0.6 * sh).toFixed(1)} ${(0.4 * sh).toFixed(1)})">${ropeSvg(ANCH, "taut", t, { k: w, w: 34 })}</g>`;
      const n1 = t >= CUT[0] + 0.1 ? 1 : 0, n2 = t >= CUT[1] + 0.1 ? 1 : 0;
      if (n1) anch += `<path d="M${hit[0] - 26},${hit[1] - 6}l30,12" stroke="#1a0f16" stroke-width="${n2 ? 12 : 6}" stroke-linecap="round"/>`;
      if (n2) anch += `<path d="M${hit[0] - 22},${hit[1] - 12}l26,5M${hit[0] - 20},${hit[1] + 2}l24,6" stroke="${LU.E.ropeD}" stroke-width="3" stroke-linecap="round"/>`;
    } else {
      const d = Math.min(1, (t - cut) / (4 / 30)), r = t - cut;
      const lower = [[hit[0] + 8, hit[1] + 10], [hit[0] + 70 + 200 * d, hit[1] + 300 + 900 * d], [1010 + 260 * d, 1900 + 1500 * d]];
      const up = 90 * Math.exp(-r / 0.25) * Math.sin(18 * r + 1), stub = [[ANCH[0][0], ANCH[0][1]], [ANCH[0][0] + 0.45 * (hit[0] - ANCH[0][0]) + up * 0.4, ANCH[0][1] + 0.45 * (hit[1] - ANCH[0][1]) - 60 * Math.exp(-r / 0.3)], [hit[0] - 6 + up, hit[1] - 20 - 90 * Math.exp(-r / 0.3)]];
      anch = (d < 1 ? ropeSvg(lower, "cutEnd", t, { k: w, w: 34, seed: 9 }) : "") + ropeSvg(stub, "cutEnd", t, { k: w, w: 34, seed: 5 });
    }
    return { mid: boySvg + wb.back + wb.front, front: anch + papaSvg + kn + wl.back + wl.front + (t >= 9.55 ? line : "") };
  } });
}
export const shots = [{ shot: 3, draw: shot3 }, { shot: 4, draw: shot4 }, { shot: 5, draw: shot5 }, { shot: 6, draw: shot6 }];

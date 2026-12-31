// Jorogumo board slice p2a = shots 18-21 (night 1, dinner at the low table under the lamp; SHOT-SPEC-P2.md, SLICES.md rules, LIB-NOTES.md).
// 18 H-TABLE push (thread tip glints in the door gap, the sandal on the step) | 19 A grandma asks (V19), B the sandal + the tip (H-GENKAN)
// 20 V20 the father's hand closes on the girl's arm, one thread lowers between their heads | 21 H-WIDE three faces look up at nothing.
// Frame order (SLICES home order): S.back, S.paper, floorPool, sandal, people (+ bodyLight), S.mid, thread, S.front, S.light, air, grade, vignette, grain.
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const rampT = (t, a, dur) => sm((t - a) / dur);   // 0 before a, 1 after a + dur

// ---------------------------------------------------------------- plan numbers (SLICES act-3 plan, DESIGN)
const SPOT = { father: [7559, 4801, 35], gran: [7707, 4740, 35], girl: [7582, 4822, 35] };   // FX D9: dad 60 cm closer to her (beside the table's SW corner, on the tatami); D10: gran 30 cm farther from the girl
const FACING = { father: 0, gran: 180, girl: 270 };   // plan degrees (E = 0, S = 90)
const GAP = [7640, 4400, 1.25], GAP_IN = [7640, 4406, 1.25], SANDAL = [7520, 4585, 35], BULB = [7600, 4650, 213], TABLE = [7600, 4760, 35];
const HANDLE = [7612, 4748, 74.5];   // the teapot's E handle (JH table set: px + 12, py = cy - 12, T + 6.5); no JH anchor exists for it
const CT0 = [7560, 4790, 262];       // the lowering thread's fixing (spec 20: between the heads, over the table)

// ---------------------------------------------------------------- views (spec objects) + reframe (SLICES)
const V19 = { C: [7545, 4800, 105], yaw: -15.9, pitch: -5.9, F: 1000, cx: 601, cy: 1060 };
// FX: C moved 3 cm along the view axis (7665,4690 -> 7662.9,4692.1): the lib puts the table in the FRONT layer only at depth < 90 (it was 91.1, so the people were drawn over it, Sol 18); no visible change
const V20 = { C: [7662.9, 4692.1, 100], yaw: 134.3, pitch: -3.7, F: 900, cx: 539, cy: 1060 };
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const V_TABLE = { ...JH.VIEWS["H-TABLE"], name: "H-TABLE" }, V_WIDE = { ...KW.VIEWS["H-WIDE"], name: "H-WIDE" };

// stock yaw of a plan facing in a view (SLICES "Stock yaw in a view")
const yawIn = (v, feet, phi) => {
  const c = v.yaw * D2R, f = [Math.cos(phi * D2R), Math.sin(phi * D2R)], r = [-Math.sin(c), Math.cos(c)], tc = [v.C[0] - feet[0], v.C[1] - feet[1]], L = Math.hypot(tc[0], tc[1]);
  return Math.atan2(f[0] * r[0] + f[1] * r[1], (f[0] * tc[0] + f[1] * tc[1]) / L) / D2R;
};

// ---------------------------------------------------------------- cast + clips (kneel held)
const girl = preset("girl-redskirt", { owner: "girl" }), dad = preset("man-woodcutter", { owner: "dad" }), gran = preset("granny-kappogi", { owner: "gran" });
const CAST = { girl, father: dad, gran }, CLIP = {};
const clipOf = (who, dir) => (CLIP[who + dir] ??= (() => { const A = actor(CAST[who], { dir }); return { A, K: A.kneel(80) }; })());
const STEP_20 = false;   // FX D9 / Sol 18: no bridge step (it popped him at 42.89): his spot is close enough, lean 10
const TC0 = 2.4;   // clip time inside the kneel hold (down 1.2-1.6 s + 0.45)

// dry draw with the logs open (arm / head / hand points of a pose), logs of the real frame untouched
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(fn) {
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  fn(); const r = { arms: globalThis.__ARMLOG, hands: globalThis.__HANDLOG, head: globalThis.__HEADLOG.at(-1) };
  for (const [n, v] of keep) globalThis[n] = v;
  return r;
}
const blink = (t, ph) => { const q = ((t + ph) % 3.4 + 3.4) % 3.4; return q < 0.17 ? Math.sin(q / 0.17 * Math.PI) : 0; };

// ONE kneeling person. o = { yaw, expr, head: { yaw, nod }, talk, reach: { side, target(px) ... } }
function person(who, cam, spot, t, o) {
  const q = cam.project(spot), k = 25.5 * q.s, dir = Math.sin(o.yaw * D2R) >= 0 ? 1 : -1, { A, K } = clipOf(who, dir);
  let st = { ...K.at(TC0 + (o.tc ?? t)), Y: o.yaw };
  const origin = [q.x, q.y];
  if (o.reach) {
    const R = o.reach, tg = (tt) => { const p = R.target(tt); return [(p[0] - origin[0]) / k, (origin[1] - p[1]) / k]; };
    st = reachTo(A, st, R.side, tg, { t: R.tt ?? t, t0: R.t0, ramp: R.ramp, step: R.step ?? false, lean: R.lean, pose: R.pose ?? "hold" });
  }
  const pose = { ...st.pose, blink: Math.max(st.pose.blink ?? 0, blink(t, o.ph ?? 0)),
    head: { ...st.pose.head, yaw: o.head?.yaw ?? 0, nod: (st.pose.head?.nod ?? 0) + (o.head?.nod ?? 0) },
    expr: o.talk > 0.03 ? { state: "talk", talk: o.talk, ...(o.exprKeep ?? {}) } : o.expr ?? "calm" };
  const FL = "floor-" + who, at = { x: q.x + (st.x ?? 0) * k, y: q.y, k, yaw: st.Y, on: FL };
  const FL2 = "floor-" + who; logSurface({ id: FL, a: [0, q.y], b: [1080, q.y] });
  const pr = probe(() => drawStock(CAST[who], pose, at));
  return { pose, at, k, svg: drawStock(CAST[who], pose, at), person: CAST[who], who, head: pr.head };
}
const lampLight = (P, bulbPx, a = 0.3) => {   // bodyLight from the bulb, only while the face is within 500 px of it
  const h = P.head?.head;
  if (h && Math.hypot(h[0] - bulbPx.x, h[1] - bulbPx.y) > 500) return "";
  return bodyLight(P.person, P.pose, P.at, { from: [bulbPx.x, bulbPx.y], col: KLK.E.pendant, a, heads: 4.6 });
};
const faceOf = (x, P) => { const h = P.head; if (h && !h.hidden && h.view !== "back") x.face(h.head[0], h.head[1], 0.5 * (h.k ?? 60) * 1.2); return h; };


// where the L hand of a kneeling person rests (dry draw), shifted by [dx, dy] head heights on screen (dy down): a steady reach target
function handShift(cam, who, tt, d) {
  const sp = SPOT[who], q = cam.project(sp), k = 25.5 * q.s, yaw = 0;
  return () => {
    const v = cam.v, y = yawIn(v, sp, FACING[who]), dir = Math.sin(y * D2R) >= 0 ? 1 : -1, { K } = clipOf(who, dir), st = { ...K.at(TC0 + tt), Y: y };
    const r = probe(() => drawStock(CAST[who], st.pose, { x: q.x, y: q.y, k, yaw: y, on: "floor-" + who }));
    const e = r.arms.find((a) => a.owner.endsWith(".L"));
    return [e.wrist[0] + d[0] * k, e.wrist[1] + d[1] * k];
  };
}
// ---------------------------------------------------------------- the frame
const HOME = { table: 1, futons: 0, pendant: 1, boards: 1, lamp: 1, lived: 1 };   // LIB-NOTES: boards + lamp + lived in EVERY act 3 view
const POOL_CM = 340 / KW.camera(V_TABLE).project(TABLE).s;   // the lamp pool, rx 340 px at H-TABLE, the same size in plan cm in every view

function frame(t, x, v, c) {
  resetIds(); KLK.resetIds(); KLK.mood(-0.5);
  const cam0 = KW.camera(v), S = JH.joroHome(v, t, { ...HOME, split: cam0.depth(TABLE) + 40, ...(c.home ?? {}) }), cam = S.cam, bulb = cam.project(BULB), tq = cam.project(TABLE);
  let out = S.back + S.paper;
  out += floorPool({ x: tq.x, y: tq.y, rx: POOL_CM * tq.s, col: KLK.E.pool, a: 0.5 });
  if (c.sandal) { const q = cam.project(SANDAL); out += JP.prop("sandal", q.x, q.y, q.s, { state: "step" }, t); }
  // the table is drawn in S.mid (split just behind its far edge): people nearer the camera than the table go after it, the others before it
  if (c.threadBehind && c.thread) out += c.thread(cam);   // the door-gap tip is behind everyone in the room
  const tDepth = cam.depth(TABLE), front = [];
  for (const who of c.who ?? ["father", "gran", "girl"]) {
    const sp = SPOT[who];
    if (cam.depth(sp) < 60) continue;
    const spec = c.people[who](cam, cam.project(sp)), P = person(who, cam, sp, t, { yaw: yawIn(v, sp, FACING[who]), ...spec });
    faceOf(x, P);
    if (cam.depth(sp) < tDepth - 10) front.push(P); else out += P.svg + lampLight(P, bulb);
  }
  out += S.mid;
  for (const P of front) out += P.svg + lampLight(P, bulb);
  out += (!c.threadBehind && c.thread ? c.thread(cam) : "") + S.front + S.light;
  out += air({ x: bulb.x, y: bulb.y, r: 300, col: KLK.E.bulb, a: 0.16, faces: faceBoxes() });
  return out + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
}

// ---------------------------------------------------------------- shot 18
const gapThread = (cam, t, k) => {
  const a = cam.project(GAP), b = cam.project(GAP_IN);
  return TH.thread([[a.x, a.y], [b.x, b.y]], "creep", t, { speed: 0, len0: 400, k, hh: 25.5 * a.s, wig: 1.2, glintAt: 0.27, threat: 0.5 });
};
function draw18(t, x) {
  const u = t - x.t0, base = V_TABLE, gq = KW.camera(base).project(GAP), v = reframe(base, lerp(1.0, 1.05, sm(u / 2.8)), GAP, [gq.x, gq.y]);
  const teaTarget = (cam) => (tt) => { const p = cam.project(HANDLE); return [p.x, p.y]; };
  return frame(t, x, { ...v, name: "H-TABLE" }, {
    sandal: true, threadBehind: true, thread: (cam) => gapThread(cam, u, 3),
    people: {
      father: () => ({ ph: 0.5, head: { nod: 8 }, expr: "calm" }),
      gran: (cam) => ({ ph: 1.7, expr: "calm", reach: { side: "R", target: teaTarget(cam), tt: u, t0: 0.2, ramp: 0.4 } }),
      girl: () => ({ ph: 2.6, expr: "calm" }),
    },
  });
}

// ---------------------------------------------------------------- shot 19
function draw19(t, x) {
  const u = t - x.t0, cut = x.cut[0] ?? 40.55, tg = t - x.T[18];
  if (t < cut) {
    const uA = t - x.t0, hy = 35 * rampT(uA, 0.70, 8 / 30), nd = 8 * Math.sin(Math.PI * clamp((uA - 0.95) / (10 / 30)));
    return frame(t, x, { ...V19, name: "H-GRAN-A" }, { sandal: false, who: ["gran"], thread: null,
      people: { gran: () => ({ yaw: -16, talk: x.talk("L10", t), expr: "calm", head: { yaw: hy, nod: nd }, ph: 0.4 }) } });
  }
  // B: the genkan close: the sandal on the step, the tip in the gap behind it, nobody
  return frame(t, x, { ...JH.VIEWS["H-GENKAN"], name: "H-GENKAN" }, { sandal: true, threadBehind: true, who: [], people: {}, thread: (cam) => gapThread(cam, tg, 3) });
}

// ---------------------------------------------------------------- shot 20
function draw20(t, x) {
  const u = t - x.t0, tg = x.talk("L11", t), tf = x.talk("L12", t), fearAt = 43.15, scared = t >= fearAt;
  const hGirl = lerp(-20, 0, rampT(t, fearAt, 8 / 30));
  const armPt = (cam, girlYaw) => (tt) => {   // 0.4 of the way shoulder -> elbow of her arm nearer him (logged by a dry draw of her)
    const q = cam.project(SPOT.girl), k = 25.5 * q.s, dir = Math.sin(girlYaw * D2R) >= 0 ? 1 : -1, { K } = clipOf("girl", dir), st = { ...K.at(TC0 + t), Y: girlYaw };
    const at = { x: q.x, y: q.y, k, yaw: girlYaw, on: "floor" }, r = probe(() => drawStock(girl, { ...st.pose, head: { ...st.pose.head, yaw: hGirl } }, at));
    const e = r.arms.filter((a) => a.owner.startsWith("girl.")).sort((a, b) => (b.shoulder?.[0] ?? 0) - (a.shoulder?.[0] ?? 0))[0];   // the arm farthest toward screen right = the one next to him
    return e ? [lerp(e.shoulder[0], e.elbow[0], 0.4), lerp(e.shoulder[1], e.elbow[1], 0.4)] : [0, 0];
  };
  const top = (cam) => cam.project(CT0);
  return frame(t, x, { ...V20, name: "H-FATHER-V20" }, {
    thread: (cam) => {
      const h = 262 - 62 * sm((u - 0.4) / 2.8); if (h > 261.5) return "";
      const a = top(cam), b = cam.project([CT0[0], CT0[1], h]);
      return TH.thread([[a.x, a.y], [b.x, b.y]], "taut", u, { k: 5, hh: 150, pluckAt: undefined, glintAt: 0.3 });
    },
    people: {
      father: (cam) => {
        const yaw = -38;
        return { yaw, talk: tf, expr: "stern", ph: 0.9, reach: { side: "L", target: armPt(cam, 37), tt: u, t0: 1.1, ramp: 0.6, step: STEP_20, lean: 10, pose: "hold" } };
      },
      girl: () => ({ yaw: 37, talk: tg, expr: scared ? "fear" : "calm", head: { yaw: hGirl }, ph: 2.2 }),
      gran: () => ({ expr: "calm" }),
    },
    who: ["girl", "father"],
  });
}

// ---------------------------------------------------------------- shot 21
function draw21(t, x) {
  const u = t - x.t0, base = V_WIDE, bq = KW.camera(base).project(BULB), v = reframe(base, lerp(1000, 1080, sm(u / 3.0)) / 1000, BULB, [bq.x, bq.y]);
  const look = (a) => ({ nod: -18 * rampT(u, a, 6 / 30), up: u >= a });   // FX Sol 19: chins tip over 6 f, staggered 2 f, starting when the thread has retracted (2.0 + 4 f)
  const R0 = 2.0 + 4 / 30;
  const lu = (a) => (u >= a ? { state: "lookUp", up: 1 } : "calm");
  const hEnd = u >= 2.0 ? lerp(190, 262, clamp((u - 2.0) / (4 / 30))) : lerp(200, 190, sm(u / 1.1));
  return frame(t, x, { ...v, name: "H-WIDE" }, {
    thread: (cam) => {
      if (u >= 2.0 + 4 / 30 - 1e-6) return "";
      const a = cam.project(CT0), b = cam.project([CT0[0], CT0[1], hEnd]);
      return TH.thread([[a.x, a.y], [b.x, b.y]], "taut", u, { k: 3, hh: 70, pluckAt: (x.TIM.cues.twang ?? []).filter((q) => q >= x.t0 && q < x.t1).map((q) => q - x.t0)[0], glintAt: 0.3 });
    },
    people: {
      father: () => ({ expr: lu(R0), head: look(R0), ph: 0.3 }),
      gran: () => ({ expr: lu(R0 + 2 / 30), head: { yaw: 40 * rampT(u, 0.1, 0.4), nod: -18 * rampT(u, R0 + 2 / 30, 6 / 30) }, ph: 1.2 + 0 }),
      girl: () => ({ expr: lu(R0 + 4 / 30), head: look(R0 + 4 / 30), ph: 2.4 }),
    },
  });
}

export const shots = [{ shot: 18, draw: draw18 }, { shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }];

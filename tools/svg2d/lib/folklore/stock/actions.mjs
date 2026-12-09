// Folklore stock cast: the approved actions (DESIGN.md part 4, builder 4b, 9 Dec 2026). ACTIONS.md is the list a shot spec may use.
//   const A = actor(person, { dir: 1 })          // dir +1: rests at yaw +35 and walks to screen right first; -1 mirrors it
//   const clip = A.walk()                        // every action is a clip { name, dur, at(t) } that starts AND ends in A's rest stand,
//   const { pose, yaw, x } = play(t, clip, ...)  // so clips chain with no seam; play() runs clips one after another (t in s)
//   drawStock(person, pose, { x: laneX + x * k, y: floorY, k, yaw, on: "floor" })
// pose = kit pose (folkFigure.solve) + expr / blink / fold / cloth { run, kneel, sit } / sway (elder hem, hh); yaw = at.yaw (deg,
// +90 faces screen right); x = offset from the rest spot in head heights (screen right +). pose.yaw is always folded into yaw.
// Feet: every change of stance between two moves is a STEP (bridge below): a foot whose world spot changes lifts, travels and lands
// one at a time; a foot that keeps its spot stays planted in world space, so nothing slides. Walk strides come from the leg (P.hip).
import { stand, walk, turn, reach, kneel, sitToStand, layer } from "../../kit/moves.mjs";
import { Ry, mv, torso, solve, add, sub, mul, unit, len, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";

const ease = smooth, wrapY = (y) => ((((y % 360) + 540) % 360) - 180);
const clone = (o) => JSON.parse(JSON.stringify(o));
// per person (DESIGN 4): walk / run cycle T (s), step (fraction of the leg = P.hip), blink times; the elder hobbles instead of running
const KIND = {
  child: { walk: { T: 22 / 30, step: 0.45, bob: 0.012, stance: 11 / 30 + 0.12 }, run: { T: 14 / 30, step: 0.38, stance: 0.12, arm: [22, -28], hand: "open" }, turn: 0.4 },
  woman: { walk: { T: 28 / 30, step: 0.45, bob: 0.012, stance: 14 / 30 + 0.12 }, run: { T: 16 / 30, step: 0.38, arm: [22, -28], hand: "open" }, turn: 0.4 },
  man:   { walk: { T: 28 / 30, step: 0.45, bob: 0.012, stance: 14 / 30 + 0.12 }, run: { T: 18 / 30, step: 0.38, arm: [16, -20], hand: "open" }, turn: 0.4 },
  elder: { walk: { T: 36 / 30, step: 0.25, bob: 0.01, stance: 18 / 30 + 0.15 }, run: null, hobble: { T: 24 / 30, step: 0.25, lean: 14, bob: 0.015, stance: 12 / 30 + 0.12 }, turn: 0.6 },
};
export const REST_YAW = 35;   // sit and kneel need |yaw| >= 35 (DESIGN 3.7); every action starts and ends here

// ---- frames: a state { pose, Y (total yaw), x (hh) }; world = Ry(Y) * p + [x, 0, 0]
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const toW = (s, p) => { const q = mv(Ry(s.Y), p); return [q[0] + s.x, q[1], q[2]]; };
const toL = (Y, x, w) => mv(Ry(-Y), [w[0] - x, w[1], w[2]]);

// bridge(A, B, u): from state A to state B (u 0..1). Yaw and body ease; each foot whose world spot or yaw changes steps in its own
// window (first, then the other), lifted on a sine; a foot that keeps its spot stays put in the world (planted).
export function bridge(A, B, u, o = {}) {
  A = norm(A); B = norm(B);
  const e = ease(u), Y = lerp(A.Y, B.Y, e), x = lerp(A.x, B.x, e), pose = layer(clone(A.pose), clone(B.pose), e);
  const first = o.first ?? "L", win = { [first]: [0.02, 0.38], [first === "L" ? "R" : "L"]: [0.62, 0.98] };
  pose.feet = {};
  for (const S of ["L", "R"]) {
    const fa = A.pose.feet[S], fb = B.pose.feet[S], wa = toW(A, fa.ball), wb = toW(B, fb.ball), ya = A.Y + (fa.yaw ?? 0), yb = B.Y + (fb.yaw ?? 0);
    const moves = len(sub(wa, wb)) > 0.02 || Math.abs(ya - yb) > 3;
    const s = moves ? clamp((u - win[S][0]) / (win[S][1] - win[S][0])) : 0, es = ease(s), d = len(sub(wa, wb));
    const w = moves ? add(add(wa, mul(sub(wb, wa), es)), [0, (0.07 + Math.min(0.12, 0.08 * d)) * Math.sin(Math.PI * s), 0]) : wa;
    const f = s >= 1 ? fb : fa;
    pose.feet[S] = { ball: toL(Y, x, w), pitch: s > 0 && s < 1 ? 14 * Math.sin(Math.PI * s) : f.pitch ?? 0, planted: !(s > 0 && s < 1) && w[1] < 0.02, yaw: lerp(ya, yb, es) - Y };
  }
  pose.legPoles = undefined;   // the default pole (knees forward) while the feet move
  return { pose, Y, x };
}

// holds(fn, span): every time a foot lands, the move pauses `gap` s, so both feet are down before the other one lifts
const holds = (fn, span, gap = 0.12) => {
  const ev = []; let prev = null;
  for (let t = 0; t <= span; t += 1 / 120) { const f = fn(t).pose.feet, pl = ["L", "R"].map((S) => f[S]?.planted !== false); if (prev) pl.forEach((v, i) => { if (v && !prev[i]) ev.push(t); }); prev = pl; }
  return { extra: ev.length * gap, f: (t) => { let u = t; for (const e of ev) { if (u <= e) break; u = Math.max(e, u - gap); } return fn(u); } };
};
// a clip from segments [{ dur, f(t local) -> state }]
const seq = (name, segs) => {
  const dur = segs.reduce((a, s) => a + s.dur, 0);
  return { name, dur, at(t) { let t0 = 0; for (const s of segs) { if (t < t0 + s.dur || s === segs.at(-1)) return s.f(clamp(t - t0, 0, s.dur)); t0 += s.dur; } } };
};
const brSeg = (dur, A, B, o) => ({ dur, f: (t) => bridge(typeof A === "function" ? A(t) : A, typeof B === "function" ? B(t) : B, t / dur, o) });
// a 0..1 weight: up over `a` s from t0, held, down over `a` s before t1
const ramp = (t, t0, t1, a = 0.4) => ease((t - t0) / a) * (1 - ease((t - (t1 - a)) / a));

// a foot on the floor that has not moved in the world for 0.1 s is planted, whatever the move says: the kit marks the next swing
// foot lifted the moment the other lands, and a check sampling every 1/12 s must see both feet down between them
function settle(s, c, tl) {
  if (tl < 0.1) return s;
  const q = norm(c.at(tl - 0.1));
  for (const S of ["L", "R"]) {
    const f = s.pose.feet?.[S], g = q.pose.feet?.[S];
    if (!f || !g || f.planted !== false || f.ball[1] > 0.015) continue;
    if (len(sub(toW(s, f.ball), toW(q, g.ball))) < 0.02) s.pose.feet[S] = { ...f, planted: true };
  }
  return s;
}
// play(t, ...clips): the clips one after the other; past the end the last clip holds
export function play(t, ...clips) {
  let t0 = 0;
  for (const c of clips) { if (t < t0 + c.dur || c === clips.at(-1)) { const tl = clamp(t - t0, 0, c.dur), s = settle(norm(c.at(tl)), c, tl); return { pose: s.pose, yaw: wrapY(s.Y), x: s.x }; } t0 += c.dur; }
}

// an arm by FK in figure space: swing forward from straight down, bend beyond it, out = sideways (deg)
function armFK(P, sh, sd, swing, bend, out = 6) {
  const dv = (a) => unit([sd * Math.sin(out * D2R), -Math.cos(a * D2R), Math.sin(a * D2R)]), E = add(sh, mul(dv(swing), P.ua));
  return { at: add(E, mul(dv(swing + bend), P.fa)), elbow: add(sh, [sd * 0.4, -0.6, -0.6]) };
}

export function actor(person, o = {}) {
  const P = person.fig.P, kind = person.kind, K = KIND[kind], d = o.dir ?? 1, Yr = REST_YAW * d, contra = d, blinks = o.blinks ?? [1.1, 3.6];
  const near = d > 0 ? "R" : "L", far = d > 0 ? "L" : "R", sdOf = (S) => (S === "L" ? 1 : -1);
  const restPose = (t, extra = {}) => ({ ...stand(t, { contra, blinks }, P), expr: "calm", cloth: { run: 0, kneel: 0, sit: 0 }, sway: 0, ...extra });
  const rest = (t, extra) => ({ pose: restPose(t, extra), Y: Yr, x: 0 });
  const A = { person, P, dir: d, rest };

  // stand: idle breath + blinks
  A.stand = (dur = 2.4) => seq("stand", [{ dur, f: (t) => rest(t) }]);

  // walk / run / hobble: out along the lane (yaw 90 d), a step-turn through the front view, back to the rest spot, step into the rest
  const travel = (gait, tune, steps, extra) => {
    // the last plant is held 0.15 s before the free foot steps up beside it (the kit lifts it the moment the other lands)
    const tn = steps * tune.T / 2, hold = (t) => (t <= tn ? t : Math.max(tn, t - 0.15));
    const G = (t) => ({ ...walk(hold(t), { gait, steps, tune, view: 90 }, P), cloth: { run: gait === "run" ? 1 : 0, kneel: 0, sit: 0 }, ...extra(hold(t)) });
    const tEnd = tn + 0.9, D = G(tEnd).root[2], Yw = 90 * d, x1 = d * D;
    return { G, tEnd, Yw, x1 };
  };
  const goAndBack = (name, gait, tune, steps, extra, expr) => {
    const { G, tEnd, Yw, x1 } = travel(gait, tune, steps, extra);
    const s = (t, Y, x) => { const g = G(t); return { pose: { ...g, expr }, Y, x }; };
    return seq(name, [
      brSeg(0.55, (t) => rest(t), s(0, Yw, 0)),
      { dur: tEnd, f: (t) => s(t, Yw, 0) },
      brSeg(K.turn * 2, s(tEnd, Yw, 0), s(0, -Yw, x1), { first: far }),
      { dur: tEnd, f: (t) => s(t, -Yw, x1) },
      brSeg(0.55, s(tEnd, -Yw, x1), (t) => rest(t + 3), { first: near }),
    ]);
  };
  const sway = (T) => (t) => (kind === "elder" ? { sway: 0.06 * Math.sin((2 * Math.PI * t) / T) * d } : {});
  A.walk = (steps = 2) => goAndBack("walk", "quiet", { ...K.walk, lean: 3 }, steps, sway(K.walk.T), "calm");
  A.run = (steps = 2) => {
    if (!K.run) {   // elder: hobbles (24 f, stride 0.5, lean 14), the free (far) arm bent 100 at her side, never faster
      const H = K.hobble, ex = (t) => {
        const w = walk(t, { gait: "quiet", steps, tune: H, view: 90 }, P), T = torso(w, P);
        return { ...sway(H.T)(t), hands: { ...w.hands, [far]: { ...armFK(P, far === "L" ? T.sL : T.sR, sdOf(far), 10, 100), pose: "open" } } };
      };
      return goAndBack("run", "quiet", H, steps, ex, "fear");
    }
    return goAndBack("run", "run", K.run, steps, () => ({}), "fear");
  };

  // reach: the near-side arm forward to a point 0.9 (ua + fa) from the shoulder, chest height (elbow ~155), torso lean <= 15
  A.reach = (dur = 2.6) => {
    const sh = torso(stand(0, { contra }, P), P)[near === "L" ? "sL" : "sR"], Lr = 0.9 * (P.ua + P.fa);
    const tgt = add(sh, mul(unit([sdOf(near) * 0.15, -0.25, 1]), Lr));
    return seq("reach", [{ dur, f: (t) => {
      const p = reach(t, { hand: near, target: tgt, t0: 0.3, dur: 0.6, back: dur - 0.9, lean: 12, contra, pose: "open" }, P);
      return { pose: { ...restPose(t), ...p, hands: { ...p.hands, [near]: { ...p.hands[near], pose: "open" } }, expr: { state: "talk", talk: 0.3 * ramp(t, 0.3, dur - 0.3) } }, Y: Yr, x: 0 };
    } }]);
  };

  // point: the target-side (screen-side, far) arm out to the screen side, 20 above horizontal, elbow ~165, hand well outside the head
  A.point = (dur = 2.6) => {
    const p0 = stand(0, { contra }, P), sh = torso(p0, P)[far === "L" ? "sL" : "sR"], Lr = 0.97 * (P.ua + P.fa);
    const dirW = unit([d * Math.cos(20 * D2R), Math.sin(20 * D2R), 0.25]), dirF = mv(Ry(-Yr), dirW), tgt = add(sh, mul(dirF, Lr));
    const elb = add(sh, add(mul(dirF, 0.5 * Lr), [0, -0.5, -0.3]));
    return seq("point", [{ dur, f: (t) => {
      const w = ramp(t, 0.25, dur - 0.2, 0.45), p = restPose(t, { expr: { state: "talk", talk: 0.5 * w } });
      const T = torso(p, P), hang = p.hands[far], aim = { at: add(T[far === "L" ? "sL" : "sR"], sub(tgt, sh)), elbow: add(T[far === "L" ? "sL" : "sR"], sub(elb, sh)), pose: "point" };
      p.hands = { ...p.hands, [far]: layer(hang, aim, w) }; p.hands[far].pose = w > 0.3 ? "point" : "open";
      p.head = { ...p.head, yaw: 25 * d * w };
      return { pose: p, Y: Yr, x: 0 };
    } }]);
  };

  // turn: front -> 3/4 -> profile -> back -> front (each stage 12 f, elder 18 f, head leads), then step back to the rest yaw
  A.turn = () => {
    const td = K.turn, st = [0, 45, 90, 180, 360].map((v) => v * d), segs = [];
    const T = (a, b, dur) => (t) => ({ pose: { ...turn(t, { from: a, to: b, t0: 0, dur }, P), expr: "calm", cloth: { run: 0, kneel: 0, sit: 0 } }, Y: 0, x: 0 });
    segs.push(brSeg(0.5, (t) => rest(t), T(st[0], st[1], td)(0)));
    for (let i = 0; i < 4; i++) {
      const a = st[i], b = st[i + 1], big = Math.abs(b - a) >= 60, dur = td * (Math.abs(b - a) / 45 > 2 ? 2 : big ? 1.25 : 1), len0 = (big ? 1.0 : 1.95) * dur + 0.3;
      if (i) { const pa = st[i - 1], pdur = segs.at(-1).tdur; segs.push(brSeg(0.45, T(pa, a, pdur)(segs.at(-1).dur), T(a, b, dur)(0))); }
      const H = holds(T(a, b, dur), len0); segs.push({ dur: len0 + H.extra, f: H.f, tdur: dur });
    }
    segs.push(brSeg(0.5, T(st[3], st[4], td * 2)(9), (t) => ({ ...rest(t), Y: Yr + 360 * d })));
    return seq("turn", segs);
  };

  // stand-based expressions with a weight ramp: lookUp, scream
  const overStand = (name, dur, over) => seq(name, [{ dur, f: (t) => { const w = ramp(t, 0.15, dur - 0.1, 0.4), p = restPose(t); return { pose: layer(p, over(p, t), w), Y: Yr, x: 0 }; } }]);
  A.lookUp = (dur = 2.4) => overStand("lookUp", dur, (p) => ({ head: { ...p.head, nod: -18 }, pitch: -4, expr: { state: "lookUp", up: 1 } }));
  A.scream = (dur = 2.6) => overStand("scream", dur, (p) => {
    const q = { ...p, breath: 1, breathAmp: 0.03, breathSh: 0.09 }, T = torso(q, P), hands = {};
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, el = add(sh, mul([sd * Math.sin(10 * D2R), -Math.cos(10 * D2R), 0.1], P.ua));
      hands[S] = { at: add(el, mul(unit([sd * Math.cos(60 * D2R), Math.sin(60 * D2R), 0.15]), P.fa * 0.98)), elbow: add(sh, [sd * 0.5, -0.8, -0.3]), pose: "open" };
    }
    return { head: { ...p.head, nod: -12 }, breath: 1, breathAmp: 0.03, breathSh: 0.09, hands, expr: "scream" };
  });

  // sit: down onto a seat at knee height (1.2 s), wrists on mid thigh, hold, up again. Seat: A.seat() (figure point, world via seatW)
  const seatH = P.knee;
  A.seatW = () => toW({ Y: Yr, x: 0 }, [0, seatH, -0.35 * P.hip]);
  A.sit = (dur = 4.2) => {
    const down = 1.2, up = 1.2, hold = dur - down - up - 0.9;
    const S = (t, dir, v) => {
      const p = { ...sitToStand(t, { seat: seatH, dur: dir === "down" ? down : up, dir }, P), expr: "calm" };
      // feet 0.15 hh nearer the seat than the kit puts them: seen at 3/4 the pelvis stays over the feet (legcheck FOOT_OFF 0.35)
      for (const s of ["L", "R"]) if (p.feet?.[s]) p.feet[s] = { ...p.feet[s], ball: [p.feet[s].ball[0], p.feet[s].ball[1], p.feet[s].ball[2] - 0.15] };
      const J = solve(p, P).J;
      const w = dir === "down" ? ease((t - down + 0.3) / 0.3) : 1 - ease(t / 0.3);
      for (const s of ["L", "R"]) {
        const sd = sdOf(s), th = add(mul(add(J["hip" + s], J["knee" + s]), 0.5), [sd * 0.05, 0.16, 0.05]);
        p.hands[s] = layer(p.hands[s], { at: th, elbow: add(J["shoulder" + s], [sd * 0.4, -0.6, -0.8]) }, w);
      }
      p.cloth = { run: 0, kneel: 0, sit: v }; p.sway = 0;
      return { pose: p, Y: Yr, x: 0 };
    };
    const D0 = (t) => S(t, "down", ease(t / down)), U0 = (t) => S(t, "up", 1 - ease(t / up));
    return seq("sit", [brSeg(0.45, (t) => rest(t), D0(0)), { dur: down + hold, f: (t) => D0(t) }, { dur: up, f: U0 }, brSeg(0.45, U0(up + 1), (t) => rest(t + 2))]);
  };

  // kneel: man, child one knee (rear knee down); woman both knees on her heels; elder both, sinking over 24 f. Hold, then up.
  A.kneel = (dur = 4.4) => {
    const knees = kind === "woman" || kind === "elder" ? "both" : "one", kd = kind === "elder" ? 0.8 : 1.2, hold = dur - 2 * kd - 0.9;
    const Kp = (t, dir) => { const p = kneel(t, { t0: 0, dur: kd, dir, knees, near }, P), v = dir === "down" ? ease(t / kd) : 1 - ease(t / kd); return { pose: { ...p, expr: "fear", cloth: { run: 0, kneel: v, sit: 0 }, sway: 0 }, Y: Yr, x: 0 }; };
    return seq("kneel", [brSeg(0.45, (t) => rest(t), Kp(0, "down")), { dur: kd + hold, f: (t) => Kp(t, "down") }, { dur: kd, f: (t) => Kp(t, "up") }, brSeg(0.45, Kp(kd + 1, "up"), (t) => rest(t + 2))]);
  };

  // hide face: hands come up in front of the chest, then the fold layout (both arms) rises to the face: mittens over both eyes,
  // nod forward 10, shoulders up 0.05; peek: the near mitten drops 0.12 for a moment
  A.hideFace = (dur = 3.4) => seq("hideFace", [{ dur, f: (t) => {
    const p = restPose(t), up = ramp(t, 0.1, dur - 0.1, 0.35), T = torso(p, P);
    const fold = ease((t - 0.45) / 0.5) * (1 - ease((t - (dur - 0.95)) / 0.5)), on = t > 0.45 && t < dur - 0.45;
    const peek = 0.12 * ramp(t, 1.7, 2.5, 0.25);
    if (on) {
      const dy = 0.75 * (1 - fold), f = (S) => ({ dx: -0.1, dy: dy - 0.06 + (S === near ? peek : 0) });
      p.fold = { L: f("L"), R: f("R") };
    } else {
      for (const S of ["L", "R"]) { const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR; p.hands[S] = layer(p.hands[S], { at: add(sh, [-sd * 0.25, -0.75, 0.45]), elbow: add(sh, [sd * 0.4, -0.8, -0.2]) }, up); }
    }
    p.head = { ...p.head, nod: 10 * fold }; p.breath = lerp(p.breath, 1, fold); p.breathSh = lerp(p.breathSh ?? 0.05, 0.08, fold); p.breathAmp = lerp(p.breathAmp ?? 0.05, 0.03, fold);
    p.expr = "fear";
    return { pose: p, Y: Yr, x: 0 };
  } }]);

  // identity-swap / lineup: stand at 3/4 with blinks every ~1.1 s
  A.idle = (dur = 3, bl = [0.6, 1.7, 2.7]) => seq("stand", [{ dur, f: (t) => ({ pose: { ...stand(t, { contra, blinks: bl }, P), expr: "calm", cloth: {} }, Y: Yr, x: 0 }) }]);
  return A;
}
export const ACTIONS = ["stand", "walk", "run", "reach", "point", "turn", "lookUp", "scream", "sit", "kneel", "hideFace"];

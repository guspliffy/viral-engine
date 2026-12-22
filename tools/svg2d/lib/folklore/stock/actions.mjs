// Folklore stock cast: the approved actions (DESIGN.md part 4, builder 4b, 9 Dec 2026). ACTIONS.md is the list a shot spec may use.
//   const A = actor(person, { dir: 1 })          // dir +1: rests at yaw +35 and walks to screen right first; -1 mirrors it
//   const clip = A.walk()                        // every action is a clip { name, dur, at(t) } that starts AND ends in A's rest stand,
//   const { pose, yaw, x } = play(t, clip, ...)  // so clips chain with no seam; play() runs clips one after another (t in s)
//   drawStock(person, pose, { x: laneX + x * k, y: floorY, k, yaw, on: "floor" })
// pose = kit pose (folkFigure.solve) + expr / blink / fold / cloth { run, kneel, sit } / sway (elder hem, hh); yaw = at.yaw (deg,
// +90 faces screen right); x = offset from the rest spot in head heights (screen right +). pose.yaw is always folded into yaw.
// Feet: every change of stance between two moves is a STEP (bridge below): a foot whose world spot changes lifts, travels and lands
// one at a time; a foot that keeps its spot stays planted in world space, so nothing slides. Walk strides come from the leg (P.hip).
import { stand, walk, turn, reach, kneel, sitToStand, crawl as kitCrawl, layer } from "../../kit/moves.mjs";
import { Ry, mv, torso, solve, footFrame, add, sub, mul, unit, len, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { reachTo } from "./hold.mjs";   // K3 lapHold (hold.mjs imports play / bridge back from here: both are hoisted functions, used only at call time)

const ease = smooth, wrapY = (y) => ((((y % 360) + 540) % 360) - 180);
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const capReach = (sh, at, La, f = 0.97) => { const dd = sub(at, sh), l = len(dd); return l > f * La ? add(sh, mul(dd, f * La / l)) : at; };
const clone = (o) => JSON.parse(JSON.stringify(o));
// per person (DESIGN 4): walk / run cycle T (s), step (fraction of the leg = P.hip), blink times; the elder hobbles instead of running.
// Fix pass (9 Dec): runs pump their own arms (pump, elbow 95) at T 22-26 f; slower cycles keep ARM_POP under 60 px at k 84-95
const KIND = {
  child: { walk: { T: 22 / 30, step: 0.45, bob: 0.012, stance: 11 / 30 + 0.12 }, run: { T: 22 / 30, step: 0.45, stance: 0.15, ahead: 0.08, arm: [0, 0], pump: [-13, 32], elbow: 95, lean: 12, clear: 0.24, hand: "open" }, turn: 0.4 },
  woman: { walk: { T: 28 / 30, step: 0.45, bob: 0.012, stance: 14 / 30 + 0.12 }, run: { T: 24 / 30, step: 0.45, stance: 0.16, ahead: 0.08, arm: [0, 0], pump: [-13, 32], elbow: 95, lean: 12, clear: 0.24, hand: "open" }, turn: 0.45 },
  man:   { walk: { T: 28 / 30, step: 0.42, bob: 0.012, stance: 14 / 30 + 0.12 }, run: { T: 26 / 30, step: 0.39, stance: 0.17, arm: [0, 0], pump: [-13, 32], elbow: 95, lean: 12, clear: 0.24, hand: "open" }, turn: 0.5 },
  elder: { walk: { T: 36 / 30, step: 0.25, bob: 0.01, stance: 18 / 30 + 0.15 }, run: null, hobble: { T: 24 / 30, step: 0.25, lean: 2, bob: 0.015, stance: 12 / 30 + 0.12 }, turn: 0.6 },
};
// a fine person (fine.mjs) walks with the whole body: the arms swing against the legs with a soft elbow, the shoulders counter the hips, the front leg
// lands nearly straight (cap) and the pelvis rises over it. Plain people keep the gait the delivered videos have.
const FINE_WALK = { child: { arm: [21, -23], elbow: 26, bob: 0.006, yaw: 5, cap: 0.994, step: 0.4, heelUp: 0.16, push: 30 }, woman: { arm: [17, -20], elbow: 22, bob: 0.006, yaw: 5, cap: 0.994, step: 0.39, heelUp: 0.18, push: 30 },
  man: { arm: [17, -21], elbow: 22, bob: 0.006, yaw: 4, cap: 0.994, step: 0.38, heelUp: 0.18, push: 30 }, elder: { arm: [8, -10], elbow: 34, bob: 0.008, yaw: 3, cap: 0.985 } };
export const gaitOf = (person) => { const K = KIND[person.kind] ?? KIND.woman; return person.fine ? { ...K, walk: { ...K.walk, ...(FINE_WALK[person.kind] ?? FINE_WALK.woman) } } : K; };
export const REST_YAW = 35;   // sit and kneel need |yaw| >= 35 (DESIGN 3.7); every action starts and ends here

// ---- frames: a state { pose, Y (total yaw), x (hh) }; world = Ry(Y) * p + [x, 0, 0]
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const toW = (s, p) => { const q = mv(Ry(s.Y), p); return [q[0] + s.x, q[1], q[2]]; };
const toL = (Y, x, w) => mv(Ry(-Y), [w[0] - x, w[1], w[2]]);

// bridge(A, B, u): from state A to state B (u 0..1). Yaw and body ease; each foot whose world spot or yaw changes steps in its own
// window (first, then the other), lifted on a sine; a foot that keeps its spot stays put in the world (planted).
export function bridge(A, B, u, o = {}) {
  A = norm(A); B = norm(B);
  const e = ease(u), pose = layer(clone(A.pose), clone(B.pose), e);
  const first = o.first ?? "L", win = o.win ?? { [first]: [0.02, 0.38], [first === "L" ? "R" : "L"]: [0.62, 0.98] };   // o.win: own step windows
  // per foot: does it step, and how far along its step it is
  const F = {};
  for (const S of ["L", "R"]) {
    const fa = A.pose.feet[S], fb = B.pose.feet[S], wa = toW(A, fa.ball), wb = toW(B, fb.ball), ya = A.Y + (fa.yaw ?? 0), yb = B.Y + (fb.yaw ?? 0);
    const moves = len(sub(wa, wb)) > 0.02 || Math.abs(ya - yb) > 3, s = moves ? clamp((u - win[S][0]) / (win[S][1] - win[S][0])) : 0;
    F[S] = { fa, fb, wa, wb, ya, yb, moves, s, es: ease(s) };
  }
  // the body turns and travels with its feet (the mean of their steps), so a foot never points back and the pelvis stays over them
  const g = ["L", "R"].map((S) => (F[S].moves ? F[S].es : e)), m = 0.5 * e + 0.25 * (g[0] + g[1]), Y = lerp(A.Y, B.Y, m);   // half time-eased, half with the feet: smooth turn, feet within ~100 deg
  // the pelvis travels in the WORLD from A's spot to B's (a root mixed in the figure frame while the body turns cuts the corner)
  const pw = (st, r) => st.x + toW({ Y: st.Y, x: 0 }, [r?.[0] ?? 0, 0, r?.[2] ?? 0])[0];
  const x = lerp(A.x, B.x, m) + lerp(pw(A, A.pose.root), pw(B, B.pose.root), m) - pw({ Y, x: lerp(A.x, B.x, m) }, pose.root);
  pose.feet = {};
  for (const S of ["L", "R"]) {
    const { fa, fb, wa, wb, ya, yb, moves, s, es } = F[S], d = len(sub(wa, wb));
    const w = moves ? add(add(wa, mul(sub(wb, wa), es)), [0, (0.07 + Math.min(0.12, 0.08 * d)) * Math.sin(Math.PI * s), 0]) : wa;
    const f = s >= 1 ? fb : fa;
    pose.feet[S] = { ball: toL(Y, x, w), pitch: s > 0 && s < 1 ? 14 * Math.sin(Math.PI * s) : f.pitch ?? 0, planted: !(s > 0 && s < 1) && w[1] < 0.02, yaw: lerp(ya, yb, es) - Y };
  }
  pose.legPoles = undefined;   // the default pole (knees forward) while the feet move
  return { pose, Y, x };
}

// how far (hh) a fine person's walk starts ahead of the rest spot: the far foot stays where it stands and the near one steps FORWARD into the gait.
// Without it the bridge put the rear foot 0.4-0.6 hh back first: everybody took a step backwards before walking off (21 Dec 2026).
export const leadIn = (person, from, g0, dir) => {
  if (!person.fine) return 0;
  const f = norm(from), far = dir > 0 ? "L" : "R";
  return clamp((toW({ Y: f.Y, x: 0 }, f.pose.feet[far].ball)[0]) * dir - Math.min(g0.feet.L.ball[2], g0.feet.R.ball[2]), 0, 0.9);
};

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

// F2 #5: the kit stand bends both knees ~20 deg (legs at 0.985) and puts the free foot 0.2 hh forward: in profile a slouch. The rest
// stand brings the free foot to 0.06 hh forward and raises the pelvis until the longer leg is at 0.994 (the IK cap is 0.995, knees
// ~12 deg); the hanging hands rise with it. Every clip starts and ends here, and the kit moves layered on it (reach) get the same.
const UPRIGHT = { fwd: 0.06, leg: 0.994, nod: 8 };
function upright(p, P) {
  const fz = (S) => p.feet[S].ball[2], free = fz("L") > fz("R") ? "L" : "R", z0 = Math.min(fz("L"), fz("R"));
  p.feet = { ...p.feet, [free]: { ...p.feet[free], ball: [p.feet[free].ball[0], p.feet[free].ball[1], z0 + UPRIGHT.fwd] } };
  const J = solve(p, P).J, L = UPRIGHT.leg * (P.thigh + P.shin);
  let dy = Infinity;
  for (const S of ["L", "R"]) { const h = J["hip" + S], a = J["ankle" + S], dx = h[0] - a[0], dz = h[2] - a[2], q = L * L - dx * dx - dz * dz; if (q > 0) dy = Math.min(dy, a[1] + Math.sqrt(q) - h[1]); }
  if (!(dy > 0) || !Number.isFinite(dy)) return p;
  p.root = [p.root[0], p.root[1] + dy, p.root[2]]; p.head = { ...p.head, nod: (p.head?.nod ?? 0) + UPRIGHT.nod };
  for (const S of ["L", "R"]) { const h = p.hands?.[S]; if (h?.at) p.hands[S] = { ...h, at: add(h.at, [0, dy, 0]), elbow: h.elbow ? add(h.elbow, [0, dy, 0]) : h.elbow }; }
  return p;
}

export function actor(person, o = {}) {
  const P = person.fig.P, kind = person.kind, K = gaitOf(person), d = o.dir ?? 1, Yr = REST_YAW * d, contra = d, blinks = o.blinks ?? [1.1, 3.6];
  const near = d > 0 ? "R" : "L", far = d > 0 ? "L" : "R", sdOf = (S) => (S === "L" ? 1 : -1);
  const restPose = (t, extra = {}) => ({ ...upright(stand(t, { contra, blinks }, P), P), expr: "calm", cloth: { run: 0, kneel: 0, sit: 0 }, sway: 0, ...extra });
  const rest = (t, extra) => ({ pose: restPose(t, extra), Y: Yr, x: 0 });
  const A = { person, P, dir: d, rest };
  // a pole that puts the elbow on the body side of the shoulder-wrist line ON SCREEN (forward for the near arm, back for the far one
  // at the 3/4 rest yaw): the flat arm (folklimbs flatArm) takes its side from the projected 3D elbow, and an elbow swinging back on
  // the near arm projected outward, then flipped 130-185 px to the inside as the hand rose (armcheck ARM_POP, round 5a)
  const inPole = (S, sh, down = 1, b = 0.6, out = 0.1) => add(sh, [sdOf(S) * out, -down, -sdOf(S) * d * b]);
  // flatPole(sh, at, side): a pole in the picture plane off the shoulder-wrist line on screen, to the side `side` (+1: the screen left
  // of a hanging arm; d = toward the back): the flat arm takes its side from the projected elbow, and one near the line flips
  const flatPole = (sh, at, side) => {
    const c = Math.cos(Yr * D2R), s = Math.sin(Yr * D2R), scr = (q) => [q[0] * c + q[2] * s, -q[1]], a = scr(sh), b = scr(at);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -((b[1] - a[1]) / L) * side, ny = ((b[0] - a[0]) / L) * side;
    return add(lerp3(sh, at, 0.5), [2 * nx * c, -2 * ny, 2 * nx * s]);
  };
  // viaStraight(S, sh, hang, fin, w): a hand from the hang (w 0) to fin (w 1) by way of the straight arm hanging a little out (w = u1):
  // the rest arm, foreshortened, bends 40 px on screen to the outside, a raised one to the inside; the side changes while it is straight
  const viaStraight = (S, sh, hang, fin, w, u1 = 0.25) => {
    const st = add(sh, mul(unit([sdOf(S) * 0.12, -1, 0.02]), 0.99 * (P.ua + P.fa)));
    return w < u1 ? { at: lerp3(hang.at, st, w / u1), elbow: hang.elbow } : { at: lerp3(st, fin.at, (w - u1) / (1 - u1)), elbow: fin.elbow };
  };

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
  // round 5a: through the front view of the turnaround the arms hang straight (full at u 0.33..0.67): a bent flat arm changes its
  // elbow side as the facing reverses, and a straight one does it in place (elbows popped 85-140 px)
  const straight = (r, u) => {
    const g = ease(clamp(1.15 * Math.sin(Math.PI * u))), T = torso(r.pose, P);
    for (const S of ["L", "R"]) {
      const sh = S === "L" ? T.sL : T.sR, h = r.pose.hands?.[S]; if (!h?.at) continue;
      const at = add(sh, [sdOf(S) * 0.05, -(P.ua + P.fa) * 0.985, 0]), el = add(sh, [sdOf(S) * 0.4, -1, -0.6]);
      r.pose.hands[S] = { ...h, at: lerp3(h.at, at, g), elbow: lerp3(h.elbow ?? el, el, g) };
    }
    return r;
  };
  // the gait eases in over WA s (a run never starts at full speed: arms + body would pop); tw(t) has speed 0 -> 1, tw(tEnd + WA/2) = tEnd
  const WA = 0.4, tw = (t) => (t < WA ? (t * t) / (2 * WA) : t - WA / 2);
  const goAndBack = (name, gait, tune, steps, extra, expr) => {
    const { G, tEnd, Yw, x1 } = travel(gait, tune, steps, extra), go = d * leadIn(person, rest(0), G(0), d);
    const s = (t, Y, x) => { const g = G(t); return { pose: { ...g, expr }, Y, x }; };
    return seq(name, [
      brSeg(0.7, (t) => rest(t), s(0, Yw, go)),
      { dur: tEnd + WA / 2, f: (t) => s(tw(t), Yw, go) },
      { dur: K.turn * 3, f: (t) => straight(bridge(s(tEnd, Yw, go), s(0, -Yw, x1), t / (K.turn * 3), { first: far }), t / (K.turn * 3)) },
      { dur: tEnd + WA / 2, f: (t) => s(tw(t), -Yw, x1) },
      { dur: K.turn * (kind === "elder" ? 2.5 : 1.5), f: (t) => { const D = K.turn * (kind === "elder" ? 2.5 : 1.5); return straight(bridge(s(tEnd, -Yw, x1), rest(t + 3), t / D, { first: near }), t / D); } },
    ]);
  };
  const sway = (T) => (t) => (kind === "elder" ? { sway: 0.06 * Math.sin((2 * Math.PI * t) / T) * d } : {});
  A.walk = (steps = 2) => goAndBack("walk", "quiet", { ...K.walk, lean: 3 }, steps, sway(K.walk.T), "calm");
  A.run = (steps = 2) => {
    if (!K.run) {   // elder: hobbles (24 f, stride 0.5, lean 2 + her hunch 12 = 14 on screen), the free (far) arm bent 100 at her side (upper arm 12 back), never faster
      const H = K.hobble, ex = (t) => {
        const w = walk(t, { gait: "quiet", steps, tune: H, view: 90 }, P), T = torso(w, P);
        return { ...sway(H.T)(t), hands: { ...w.hands, [far]: { ...armFK(P, far === "L" ? T.sL : T.sR, sdOf(far), -12, 100), pose: "open" } } };
      };
      return goAndBack("run", "quiet", H, steps, ex, "fear");
    }
    // F2 #3: own arm pump (kit arms swung both hands forward): each arm opposite its leg (L forward at phase 0, as the kit), elbow
    // ~95, upper arm +17 .. -33; the back swing takes 0.4 of the cycle, the forward one 0.6 (the forward swing adds the body speed,
    // so it is the slow one: ARM_POP 60 px per 1/12 s). Starts with the kit's speed ramp and its own 0.6 s ramp (the turnaround lands on t 0); eases into the kit's own settle at the end.
    const R = K.run, tn = steps * R.T / 2, sw = R.T - R.stance, tl = R.T / 2 - sw, rin = Math.min(0.3, R.T / 2);
    const pump = (t) => {
      const w = walk(t, { gait: "run", steps, tune: R, view: 90 }, P), T = torso(w, P), sp = ease((t - tl) / rin) * ease(t / 0.6), e = ease((t - tn) / 0.45), hands = {};
      for (const S of ["L", "R"]) {
        const fb = 0.36, u = ((((t / R.T + (S === "L" ? 0 : 0.5) - (0.25 - fb / 2)) % 1) + 1) % 1), c = u < fb ? Math.cos(Math.PI * u / fb) : -Math.cos(Math.PI * (u - fb) / (1 - fb));
        const a = sp * (R.pump[0] + R.pump[1] * c), sd = sdOf(S), sh = S === "L" ? T.sL : T.sR;
        const dv = (g) => unit([sd * Math.sin(4 * D2R), -Math.cos(g * D2R), Math.sin(g * D2R)]), E = add(sh, mul(dv(a), P.ua));
        hands[S] = layer(w.hands[S], { at: add(E, mul(dv(a + R.elbow), P.fa)), elbow: E, pose: "open" }, 1 - e);
      }
      return { hands };
    };
    return goAndBack("run", "run", R, steps, pump, "fear");
  };

  // reach (F2 #8): the screen-side (far) arm out toward a target in front of the face direction, chest height (10 below the shoulder
  // line), hand open, the arm at 0.97 of its length IN the picture plane (elbow ~155 on screen; the old forward reach was foreshortened
  // at the 3/4 rest yaw and the flat arm drew it bent 80, the hand at the own chest). Lower and slower than point; head turns 15 to it.
  A.reach = (dur = 2.6) => {
    const fk = far === "L" ? "sL" : "sR", sh = torso(restPose(0), P)[fk], Lr = 0.97 * (P.ua + P.fa);
    const dirF = mv(Ry(-Yr), unit([d * Math.cos(10 * D2R), -Math.sin(10 * D2R), 0.2])), tgt = add(sh, mul(dirF, Lr));
    const elb = add(sh, add(mul(dirF, 0.5 * Lr), [0, -0.5, -0.3]));
    return seq("reach", [{ dur, f: (t) => {
      const w = ramp(t, 0.25, dur - 0.2, 0.75), p = restPose(t, { expr: { state: "talk", talk: 0.3 * w } }), T = torso(p, P), hang = p.hands[far];
      p.hands = { ...p.hands, [far]: { ...layer(hang, { at: add(T[fk], sub(tgt, sh)), elbow: add(T[fk], sub(elb, sh)) }, w), pose: "open" } };
      p.head = { ...p.head, yaw: 15 * d * w };
      return { pose: p, Y: Yr, x: 0 };
    } }]);
  };

  // point: the target-side (screen-side, far) arm out to the screen side, 20 above horizontal, elbow ~165, hand well outside the head
  A.point = (dur = 3.0) => {
    const p0 = stand(0, { contra }, P), sh = torso(p0, P)[far === "L" ? "sL" : "sR"], Lr = 0.97 * (P.ua + P.fa);
    const dirW = unit([d * Math.cos(20 * D2R), Math.sin(20 * D2R), 0.25]), dirF = mv(Ry(-Yr), dirW), tgt = add(sh, mul(dirF, Lr));
    const elb = add(sh, add(mul(dirF, 0.5 * Lr), [0, -0.5, -0.3]));
    return seq("point", [{ dur, f: (t) => {
      const w = ramp(t, 0.25, dur - 0.2, 0.75), p = restPose(t, { expr: { state: "talk", talk: 0.5 * w } });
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
  // o.straight: the over pose's hands go via the straight arm (viaStraight), so the flat arm's elbow changes side where it costs a few px
  const overStand = (name, dur, over, o = {}) => seq(name, [{ dur, f: (t) => {
    const w = ramp(t, 0.15, dur - 0.1, o.a ?? 0.4), p = restPose(t), ov = over(p, t), q = layer(p, ov, w);
    if (o.straight) { const T = torso(q, P); for (const S of ["L", "R"]) if (ov.hands?.[S]) q.hands[S] = { ...q.hands[S], ...viaStraight(S, S === "L" ? T.sL : T.sR, p.hands[S], ov.hands[S], w) }; }
    return { pose: q, Y: Yr, x: 0 };
  } }]);
  A.lookUp = (dur = 2.4) => overStand("lookUp", dur, (p) => ({ head: { ...p.head, nod: -18 }, pitch: -4, expr: { state: "lookUp", up: 1 } }));
  A.scream = (dur = 2.6) => overStand("scream", dur, (p) => {
    const q = { ...p, breath: 1, breathAmp: 0.03, breathSh: 0.09 }, T = torso(q, P), hands = {};
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, el = add(sh, mul([sd * Math.sin(10 * D2R), -Math.cos(10 * D2R), 0.1], P.ua));
      hands[S] = { at: add(el, mul(unit([sd * Math.cos(60 * D2R), Math.sin(60 * D2R), 0.15]), P.fa * 0.98)), elbow: inPole(S, sh), pose: "open" };
    }
    return { head: { ...p.head, nod: -12 }, breath: 1, breathAmp: 0.03, breathSh: 0.09, hands, expr: "scream" };
  }, { straight: true, a: 0.6 });

  // sit: down onto a seat at knee height (1.2 s), wrists on mid thigh, hold, up again. Seat: A.seat() (figure point, world via seatW)
  const seatH = P.knee;
  A.seatW = () => toW({ Y: Yr, x: 0 }, [0, seatH, -0.35 * P.hip]);
  A.sit = (dur = 4.2) => {
    const down = kind === "elder" ? 1.5 : 1.2, up = 1.2, hold = dur - down - up - 0.9;
    const S = (t, dir, v) => {
      const p = { ...sitToStand(t, { seat: seatH, dur: dir === "down" ? down : up, dir }, P), expr: "calm" };
      // feet 0.15 hh nearer the seat than the kit puts them: seen at 3/4 the pelvis stays over the feet (legcheck FOOT_OFF 0.35)
      for (const s of ["L", "R"]) if (p.feet?.[s]) p.feet[s] = { ...p.feet[s], ball: [p.feet[s].ball[0], p.feet[s].ball[1], p.feet[s].ball[2] - 0.15] };
      const J = solve(p, P).J;
      const w = dir === "down" ? ease((t - down + 0.45) / 0.45) : 1 - ease(t / 0.45);   // round 5a: 0.3 s moved the elbows 60-68 px per 1/12 s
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
  // round 5a: woman and elder go down over 1.6 / 1.2 s (their long thighs: the knee moved 77-80 px per 1/12 s at 1.2 / 0.8 s); the
  // hands on the thighs bend their elbows back on screen (flatPole) and leave the thigh by way of the straight arm (viaStraight)
  A.kneel = (dur) => {
    const knees = kind === "woman" || kind === "elder" ? "both" : "one", kd = { woman: 1.6, elder: 1.6 }[kind] ?? 1.2;
    dur = dur ?? 2 * kd + 2.0; const hold = dur - 2 * kd - 0.9;
    const Kp = (t, dir) => {
      const p = kneel(t, { t0: 0, dur: kd, dir, knees, near }, P), v = dir === "down" ? ease(t / kd) : 1 - ease(t / kd), uR = ease(v / 0.3), J = solve(p, P).J, T = torso(p, P);
      for (const S of ["L", "R"]) {
        const sh = S === "L" ? T.sL : T.sR, on = capReach(sh, add(add(J["hip" + S], mul(sub(J["knee" + S], J["hip" + S]), 0.6)), [0, 0.22, 0]), P.ua + P.fa);
        const fin = { at: on, elbow: flatPole(sh, on, d) };
        p.hands[S] = { ...p.hands[S], ...(uR >= 1 ? fin : viaStraight(S, sh, armFK(P, sh, sdOf(S), 0, 14), fin, uR)) };
      }
      return { pose: { ...p, expr: "fear", cloth: { run: 0, kneel: v, sit: 0 }, sway: 0 }, Y: Yr, x: 0 };
    };
    const down = [brSeg(0.45, (t) => rest(t), Kp(0, "down")), { dur: kd + hold, f: (t) => Kp(t, "down") }];
    if (knees === "both") return seq("kneel", [...down, { dur: kd, f: (t) => Kp(t, "up") }, brSeg(0.45, Kp(kd + 1, "up"), (t) => rest(t + 2))]);
    // F2 #9, one knee: no split lunge on the way up. U1 (1.05 s): the hips stay low (57 % of the stand) and move over the front foot while
    // the rear foot steps up to 0.3 hh behind it; U2 (0.75 s): up from that crouch, the rear foot steps beside, the hands leave the thighs
    const Kb = Kp(0, "up"), fb = Kb.pose.feet, rear = fb.L.ball[2] < fb.R.ball[2] ? "L" : "R", front = rear === "L" ? "R" : "L", r0 = restPose(0);
    const C = clone(r0), cz = fb[front].ball[2] - 0.3;
    C.feet = { [front]: { ...fb[front], pitch: 0, planted: true }, [rear]: { ball: [r0.feet[rear].ball[0], 0, cz], pitch: 0, planted: true, yaw: 0 } };
    C.root = [0.5 * r0.root[0], 0.57 * r0.root[1], 0.5 * (fb[front].ball[2] + cz) - 0.47 * P.foot]; C.pitch = 25;
    C.expr = "fear"; C.cloth = { run: 0, kneel: 0.6, sit: 0 }; C.sway = 0;
    const Cs = { pose: C, Y: Yr, x: 0 };
    const thighs = (q, w = 1) => {
      const J = solve(q.pose, P).J, T = torso(q.pose, P);
      for (const S of ["L", "R"]) {
        const sh = S === "L" ? T.sL : T.sR, on = capReach(sh, add(add(J["hip" + S], mul(sub(J["knee" + S], J["hip" + S]), 0.6)), [0, 0.22, 0]), P.ua + P.fa), fin = { at: on, elbow: flatPole(sh, on, d) };
        const hang = layer(armFK(P, sh, sdOf(S), 0, 14), q.pose.hands[S], 1 - w);
        q.pose.hands[S] = { ...q.pose.hands[S], ...(w >= 1 ? fin : viaStraight(S, sh, hang, fin, w)) };
      }
      return q;
    };
    const U1 = 1.05, U2 = 0.95, hold1 = dur - 0.45 - kd - U1 - U2;
    down[1].dur = kd + hold1;
    return seq("kneel", [...down,
      { dur: U1, f: (t) => thighs(bridge(Kb, Cs, t / U1, { first: rear, win: { [rear]: [0.1, 0.9], [front]: [0.9, 0.98] } })) },
      { dur: U2, f: (t) => thighs(bridge(Cs, rest(t + 2), t / U2, { first: rear }), 1 - ease(t / U2 / 0.85)) }]);
  };

  // hide face: hands come up in front of the chest, then the fold layout (both arms) blends in there (fold w) and rises to the face:
  // mittens over both eyes, nod forward 10, shoulders up 0.05; peek: the near mitten drops 0.12 for a moment. Round 5a: the fold is
  // blended in from the chest hands (was a switch at 0.45: elbows popped 140-185 px), the chest hands bend their elbows out on screen
  A.hideFace = (dur = 3.8) => seq("hideFace", [{ dur, f: (t) => {
    const p = restPose(t), up = ramp(t, 0.05, dur - 0.05, 0.4), T = torso(p, P);
    const mixW = ease((t - 0.3) / 0.35) * (1 - ease((t - (dur - 0.7)) / 0.35));
    const fold = ease((t - 0.6) / 0.6) * (1 - ease((t - (dur - 1.3)) / 0.6));
    const peek = 0.12 * ramp(t, 1.7, 2.5, 0.25);
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, at = add(sh, [-sd * 0.25, -0.75, 0.45]);
      p.hands[S] = layer(p.hands[S], { at, elbow: flatPole(sh, at, S === far ? sd : -sd) }, up);
    }
    if (mixW > 0) {
      const dy = 0.75 * (1 - fold), f = (S) => ({ dx: -0.1, dy: dy - 0.06 + (S === near ? peek : 0), w: mixW });
      p.fold = { L: f("L"), R: f("R") };
    }
    p.head = { ...p.head, nod: lerp(p.head.nod ?? 0, 10, fold) }; p.breath = lerp(p.breath, 1, fold); p.breathSh = lerp(p.breathSh ?? 0.05, 0.08, fold); p.breathAmp = lerp(p.breathAmp ?? 0.05, 0.03, fold);
    p.expr = "fear";
    return { pose: p, Y: Yr, x: 0 };
  } }]);

  // strike (Painted Skin K2, 11 Dec 2026; man + elder; a stick or sword in the screen-side (far) hand, drawn by holdProp): the hand swings back and up to overhead,
  // waits, comes DOWN to forward in 6 f on an arc round the shoulder (overhead -> forward, a little below horizontal, the arm at 0.97), holds 2 f, then drops to rest
  // (back 0.6 s). o = { seated: true (sit down, strike, stand up), up, wait, back, seat (hh, the seated seat height, default the knee) }.
  // X2 (FABLE-CHECK 15 item 12), STANDING: the raise takes 8 f (o.up default 8 / 30; seated keeps 1.2 s) with the trunk 8 deg BACK (pose.pitch -8) and the free (near)
  // hand 0.4 hh out; the blow is 6 f with the trunk 18 deg FORWARD (pitch +18), the front foot stepping 0.4 hh forward (lifts 0.12 s before the blow, lands as it ends,
  // steps back in the return; the pelvis follows 0.2) and the head +5 deg; hold 2 f. pose.lag (hh, + = screen right) = the beard / loose sleeve cloth trailing the trunk by 3 f.
  // The 8 f raise and the 6 f blow are deliberate pops (armcheck ARM_POP / handcheck HAND_POP / contactcheck PROP_POP, FACE_CROSS: triaged on the proof board).
  // expr stern. Both clips start and end at the rest stand like every action.
  A.strike = (o = {}) => {
    const up = o.up ?? (o.seated ? 1.2 : 8 / 30), wait = o.wait ?? 0.2, dn = 6 / 30, hd = 2 / 30, back = o.back ?? 0.6, tot = up + wait + dn + hd + back, fk = far === "L" ? "sL" : "sR", Lr = P.ua + P.fa;
    const shW = torso(restPose(0), P)[fk], t1 = up + wait, t2 = t1 + dn, t3 = t2 + hd;
    // arc round the shoulder: th 0 = straight up, 100 deg = forward and 10 below horizontal (world dir, then into the figure frame like reach)
    const aim = (th, r) => { const a = th * D2R, dirF = mv(Ry(-Yr), unit([d * Math.sin(a), Math.cos(a), 0.15 * Math.sin(a)])); return { dirF, at: mv(Ry(0), mul(dirF, r * Lr)) }; };
    const pitchAt = (t) => (t < up ? -8 * ease(t / up) : t < t1 ? -8 : t < t2 ? lerp(-8, 18, ease((t - t1) / dn)) : t < t3 ? 18 : 18 * (1 - ease((t - t3) / back)));
    const arm = (p, t, body) => {
      const T = torso(p, P), sh = T[fk], hang = p.hands[far];
      let th, r, w = 1;
      if (t < up) { const u = ease(t / up); th = 180 + 125 * u; r = 0.97 - 0.12 * u; w = ease(t / Math.min(0.15, up)); }   // wind-up: the hand swings BACK and up (180 = down, 270 = behind, 305 = overhead, leaning 55 back so the arm clears the head), never across the face
      else if (t < t1) { th = -55; r = 0.85; }
      else if (t < t2) { const u = ease((t - t1) / dn); th = -55 + 155 * u; r = 0.85 + 0.12 * u; }   // the blow: overhead -> forward, 6 f
      else if (t < t3) { th = 100; r = 0.97; }
      else { const u = ease((t - t3) / back); th = 100 + 80 * u; r = 0.97; w = 1 - ease((u - 0.5) / 0.5); }   // down again by the front, then into the rest hang
      const a = aim(th, r), fwdArm = th >= 60 && th <= 180, elb = add(sh, add(mul(a.dirF, 0.5 * r * Lr), fwdArm ? [0, -0.5, -0.3] : [-d * 0.9, -0.2, -0.3]));
      p.hands = { ...p.hands, [far]: { ...layer(hang, { at: add(sh, a.at), elbow: elb }, w), pose: t < t3 + 0.92 * back ? "hold" : "open" } };   // closed round the grip from the first frame (no open -> hold swap while the hand moves)
      p.head = { ...p.head, nod: (p.head?.nod ?? 0) + 5 * ease((t - t1) / 0.3) * (1 - ease((t - t3) / back)) };
      p.expr = w > 0.3 ? "stern" : p.expr;
      if (body) {   // standing: trunk, free hand, front foot, cloth lag
        const pa = pitchAt(t), nsd = sdOf(near), fh = p.hands[near], wf = t < t3 ? ease(t / up) : 1 - ease((t - t3) / back);
        p.pitch = (p.pitch ?? 0) + pa;
        p.hands = { ...p.hands, [near]: { ...layer(fh, { at: add(fh.at, [nsd * 0.4, 0.12, 0.05]), elbow: add(T[near === "L" ? "sL" : "sR"], [nsd * 0.55, -0.45, -0.25]) }, wf), pose: "open" } };
        const fz = (S2) => p.feet[S2].ball[2], front = fz("L") >= fz("R") ? "L" : "R", s1 = clamp((t - (t1 - 0.12)) / (dn + 0.12)), s2 = clamp((t - (t3 + 0.05)) / 0.4), zo = 0.4 * (ease(s1) - ease(s2));
        const moving = (s1 > 0 && s1 < 1) || (s2 > 0 && s2 < 1), f0 = p.feet[front];
        p.feet = { ...p.feet, [front]: { ...f0, ball: [f0.ball[0], 0.1 * (Math.sin(Math.PI * s1) + Math.sin(Math.PI * s2)), f0.ball[2] + zo], pitch: moving ? 14 * Math.max(Math.sin(Math.PI * s1), Math.sin(Math.PI * s2)) : f0.pitch ?? 0, planted: !moving } };
        if (p.root) p.root = [p.root[0], p.root[1] - 0.1 * zo, p.root[2] + 0.5 * zo];
        p.lag = clamp(-d * 0.012 * (pa - pitchAt(Math.max(0, t - 0.1))), -0.35, 0.35);   // beard + loose cloth trail the trunk by 3 f
      }
      return p;
    };
    if (!o.seated) return seq("strike", [{ dur: tot, f: (t) => ({ pose: arm(restPose(t), t, true), Y: Yr, x: 0 }) }]);
    // seated: the sit action's down / hold / up with the blow in the hold; o.seat = the seat height (the madman's upturned basket: 1.8 hh)
    const down = kind === "elder" ? 1.5 : 1.2, upS = 1.2, hold = 0.4 + tot + 0.5, sH = o.seat ?? seatH;
    const Sit = (t, dir, v) => {
      const p = { ...sitToStand(t, { seat: sH, dur: dir === "down" ? down : upS, dir }, P), expr: "calm" };
      for (const s2 of ["L", "R"]) if (p.feet?.[s2]) p.feet[s2] = { ...p.feet[s2], ball: [p.feet[s2].ball[0], p.feet[s2].ball[1], p.feet[s2].ball[2] - 0.15] };
      const J = solve(p, P).J, w = dir === "down" ? ease((t - down + 0.45) / 0.45) : 1 - ease(t / 0.45);
      for (const s2 of ["L", "R"]) { const sd = sdOf(s2), th = add(mul(add(J["hip" + s2], J["knee" + s2]), 0.5), [sd * 0.05, 0.16, 0.05]); p.hands[s2] = layer(p.hands[s2], { at: th, elbow: add(J["shoulder" + s2], [sd * 0.4, -0.6, -0.8]) }, w); }
      p.cloth = { run: 0, kneel: 0, sit: v }; p.sway = 0;
      return { pose: p, Y: Yr, x: 0 };
    };
    const D0 = (t) => Sit(t, "down", ease(t / down)), U0 = (t) => Sit(t, "up", 1 - ease(t / upS));
    return seq("strikeSeated", [brSeg(0.45, (t) => rest(t), D0(0)), { dur: down + hold, f: (t) => { const r = D0(t); if (t > down + 0.4) arm(r.pose, t - down - 0.4, false); return r; } },
      { dur: upS, f: U0 }, brSeg(0.45, U0(upS + 1), (t) => rest(t + 2))]);
  };

  // earCup (K3, 11 Dec 2026, El Silbon): one hand cupped behind the ear, palm forward, fingers up. Same path as hideFace (hand to the chest, then the
  // fold layout rises, a little slower: in 1.3 s, hold, out 1.3 s) but the wrist goes to the jaw corner BEHIND the ear (head-local: 0.35 behind the ear, o.wristY below the head centre) instead of
  // over the eyes. Head rolls 8 deg toward the hand, torso leans 4 deg forward, expr calm. o.side "near" (the ear we
  // see, default) | "far"; o.yaw (deg, default the rest yaw; capped at +-82: the fold layout picks its side from the shoulder vs the neck on screen, which flips at exactly 90): front / 3/4 / profile (a step bridges there); o.roll 1 (head roll weight).
  A.earCup = (dur = 3.6, o = {}) => {
    const Yt = o.yaw === undefined ? Yr : Math.sign(o.yaw || 1) * Math.min(82, Math.abs(o.yaw)), hd0 = person.def.heads?.[person.id.head] ?? { w: 0.9, chin: 0.8 }, hs = hd0.w, chinY = hd0.chin / (1.05 + hd0.chin), sY = Math.sin(Yt * D2R), asY = Math.abs(sY), fF = asY < 0.02 ? 1 : Math.sign(sY);
    const nearS = Math.sin(Yt * D2R) >= 0 ? "R" : "L", farS = nearS === "R" ? "L" : "R", S = (o.side ?? "near") === "far" ? farS : nearS, side = sdOf(S) * (Math.cos(Yt * D2R) >= 0 ? 1 : -1);
    const earSide = (o.side ?? "near") === "far" ? fF : -fF, earX = earSide * (hs / 2) * (asY >= 0.85 ? 1 - 0.72 * asY : 1), tx = earX + earSide * (o.behind ?? 0.35);
    const dx = (tx - 0.3 * sY * hs - side * 0.2 * (1 - 0.55 * asY)) * side, IN = 0.9;
    const sd0 = sdOf(S), E = (t) => {
      const p = restPose(t), up = ramp(t, 0.05, dur - 0.05, 0.5), T = torso(p, P), sh = S === "L" ? T.sL : T.sR;   // hideFace's path, a little slower (in 1.3 s)
      const mixW = ease((t - 0.35) / 0.5) * (1 - ease((t - (dur - 0.85)) / 0.5)), fold = ease((t - 0.7) / 0.6) * (1 - ease((t - (dur - 1.3)) / 0.6));
      const at = add(sh, [-sd0 * (o.cx ?? 0.25), -(o.cy ?? 0.75), o.cz ?? 0.45]);
      p.hands[S] = layer(p.hands[S], { at, elbow: flatPole(sh, at, S === farS ? sdOf(S) : -sdOf(S)) }, up);   // the chest hand folds its elbow outward, as hideFace does
      if (mixW > 0) p.fold = { [S]: { dx: o.dx ?? dx, dy: 0.75 * (1 - fold) + (o.wristY ?? 0.3) - chinY, w: mixW } };
      p.head = { ...p.head, tilt: (p.head.tilt ?? 0) + 8 * side * fold * (o.roll ?? 1) };
      p.pitch = (p.pitch ?? 0) + 4 * fold; p.expr = "calm";
      return { pose: p, Y: Yt, x: 0 };
    };
    if (Yt === Yr) return seq("earCup", [{ dur, f: E }]);
    return seq("earCup", [brSeg(0.45, (t) => rest(t), E(0)), { dur, f: E }, brSeg(0.45, E(dur), (t) => rest(t + 2))]);
  };

  // crawl (K3, 11 Dec 2026, El Silbon): child, PROFILE ONLY (yaw 90 x dir, travels the way she faces). Down to hands and knees (1.7 s, a bridge from the rest
  // stand), o.cycles (2) cycles of the kit crawl (diagonal gait, 20 f a cycle, 0.5 hh a cycle, planted hands and knees never slide), up again (2.0 s) in the
  // rest stand D = cycles x 0.5 hh further on: the clip ends at state x = o.from + D (give the next clip { ...A.rest(0), x }, as walkTo does).
  // The skirt pools over the hips and knees (pose.cloth.kneel 1). The NEAR hand, if o.rim is given, stays on a point instead of crawling: o.rim(t, c) ->
  // [x, y] (lane hh, x as state.x, y above the floor); with o.rim === true the clip makes its own rim point (a straight arm ahead of the near shoulder,
  // 0.12 hh above the floor) and returns it from clip.rim(t) so the caller draws the plate from the same number. The arm is straight (0.97), never past.
  A.crawl = (o = {}) => {
    const N = o.cycles ?? 2, stride = 0.5, Tc = 20 / 30, speed = stride / Tc, Yc = 90 * d, x0 = o.from ?? 0, DOWN = o.down ?? 1.7, UP = o.up ?? 2.0, hS = near, rimOn = !!o.rim;
    const base = (t) => kitCrawl(t, { speed, stride, steps: N, ramp: 0.5 }, P), dEnd = N * stride, tEnd = dEnd / speed + 0.5;
    // the kit's toe-trail points the foot forward with the heel up 70 deg (toes folded up the shin: legcheck FOOT_UP 25 deg): here each foot is turned to
    // point BACK (yaw 180, pitch 20, toes trailing on the floor) with the SAME ankle, so the shin and the knee do not move
    const trail = (q) => {
      for (const S of ["L", "R"]) {
        const f = q.feet[S], an = footFrame(f, P).ankle, pt = 20 * D2R, F = P.foot, fwd = -0.47 * F * Math.cos(pt) + P.ankle * Math.sin(pt), up = 0.47 * F * Math.sin(pt) + P.ankle * Math.cos(pt);
        q.feet[S] = { ...f, ball: [an[0], Math.max(0, an[1] - up), an[2] + fwd], pitch: 20, yaw: 180, flat: true };
      }
      return q;
    };
    const finish = (p, t) => { const q = trail(clone(p)); for (const S of ["L", "R"]) if (q.hands[S]) q.hands[S] = { ...q.hands[S], pose: "open" }; q.expr = "calm"; q.cloth = { run: 0, kneel: 1, sit: 0 }; q.sway = 0; q.blink = rest(t).pose.blink; return q; };
    const rimOf = (st) => {   // the straight-arm point ahead of the near shoulder (world lane hh)
      const T0 = torso(st.pose, P), sh = hS === "L" ? T0.sL : T0.sR, La = 0.97 * (P.ua + P.fa), y = 0.12, dy = sh[1] - y, fw = Math.sqrt(Math.max(0, La * La - dy * dy));
      return [st.x + (Yc >= 0 ? 1 : -1) * (sh[2] * 1 + fw) + 0, y];
    };
    const place = (st, t) => {   // the near hand on the rim point: wrist 0.3 hand behind it, the arm capped at 0.97 (straight), elbow bending out of the picture plane
      if (!rimOn) return st;
      const rim = o.rim === true ? rimOf(st) : o.rim(t, st), pose = clone(st.pose), T1 = torso(pose, P), sh = hS === "L" ? T1.sL : T1.sR, sgn = Yc >= 0 ? 1 : -1;
      const tg = [sh[0], rim[1] + 0.04, (rim[0] - st.x) * sgn - 0.3 * P.hand], dv = sub(tg, sh), L = len(dv), La = 0.97 * (P.ua + P.fa), wrist = L > La ? add(sh, mul(dv, La / L)) : tg;
      pose.hands = { ...pose.hands, [hS]: { at: wrist, elbow: add(lerp3(sh, wrist, 0.5), [sdOf(hS) * 0.35, 0, 0]), pose: "open" } };
      return { ...st, pose };
    };
    const C = (t) => { const t1 = Math.min(t, tEnd), p = finish(base(t1), t), st = { pose: p, Y: Yc, x: x0 }; return place(st, t); };
    const Cr = (t) => C(t);
    const R0 = (t) => ({ pose: restPose(t), Y: Yr, x: x0 }), R1 = (t) => ({ pose: restPose(t + 2), Y: Yr, x: x0 + dEnd });
    const segs = [brSeg(DOWN, R0, Cr(0)), { dur: tEnd, f: Cr }, brSeg(UP, Cr(tEnd), R1)];
    const c = seq("crawl", segs); c.D = dEnd; c.rim = (t) => { const tt = clamp(t - DOWN, 0, tEnd); return rimOn ? (o.rim === true ? rimOf(Cr(tt)) : o.rim(tt, Cr(tt))) : null; };
    return c;
  };

  // ======================================================================================================================================
  // K3 (Jersey Devil, 11 Dec 2026): the Leeds moves rockBundle, handToMouth, fallBack, openArms, lapHold (holdBoth = hold.mjs). Each is a clip on a held SIT or
  // KNEEL (the stock sit / kneel are the base: feet, pelvis and cloth are theirs; the arms / trunk / head are overlaid in the hold window and ramp in and out 0.6 s).
  // Options every one of them takes: down (true: the clip sits / kneels down first, from the rest stand), up (true: and gets up again at the end), yaw (default the
  // rest yaw 35 x dir; 90 x dir = profile; a sit / kneel is never front-on), expr (the face the base has: calm sit, fear kneel), keep (false: the overlay ramps out
  // before the end; true = ends in the pose, for the next clip's `from`). down:false / up:false make a chain with no stand between: the next clip starts from the same
  // sit / kneel hold. Clips give clip.hold = [t0, t1] (when the overlay is fully in) and their own point functions. Deterministic.
  const kdK = { woman: 1.6, elder: 1.6 }[kind] ?? 1.2, kdS = kind === "elder" ? 1.5 : 1.2;
  const baseSit = (H) => { const c = A.sit(kdS + 1.2 + 0.9 + H); return { c, tH: 0.45 + kdS, H }; };
  const baseKneel = (H) => { const c = A.kneel(kind === "woman" || kind === "elder" ? 2 * kdK + 0.9 + H : 0.45 + kdK + 2.0 + H); return { c, tH: 0.45 + kdK, H }; };
  const wInOut = (u, H, o, r = 0.6) => ease(u / r) * (o.keep ? 1 : 1 - ease((u - (H - r)) / r));
  // phased(name, base, o, over): the base's down phase, then its hold window H with over(state, u) on top, then its up phase
  const phased = (name, base, o, over) => {
    const { c, tH, H } = base, down = o.down !== false, up = o.up !== false, Yt = o.yaw === undefined ? Yr : o.yaw, aft = c.dur - tH - H;
    const F = (s) => (Yt === Yr ? s : { ...s, Y: Yt });
    const segs = [];
    if (down) segs.push({ dur: tH, f: (t) => F(c.at(t)) });
    segs.push({ dur: H, f: (u) => { const s = F(c.at(tH + u)); return over({ ...s, pose: clone(s.pose) }, u); } });
    if (up) segs.push({ dur: aft, f: (t) => F(c.at(tH + H + t)) });
    const inner = seq(name, segs), turn = Yt !== Yr && down && up;
    const out = turn ? seq(name, [brSeg(0.45, (t) => rest(t), inner.at(0)), ...segs, brSeg(0.45, inner.at(inner.dur), (t) => rest(t + 2))]) : inner;
    const t0 = (turn ? 0.45 : 0) + (down ? tH : 0);
    out.hold = [t0, t0 + H]; out.name = name; out.Yt = Yt;
    return out;
  };
  const shOfP = (p, S) => { const T = torso(p, P); return S === "L" ? T.sL : T.sR; };
  const headSizes = () => { const h = person.def.heads?.[person.id.head] ?? { w: 0.9, chin: 0.8 }; return { hs: h.w, chinY: h.chin / (1.05 + h.chin) }; };
  const worldPt = (s, q) => { const w = toW(s, q); return [w[0], w[1]]; };
  // flatPole at ANY yaw Y: the elbow in the PICTURE plane, perpendicular to the shoulder-wrist line, on the side that droops / goes back for side = dir (the stock kneel's thigh hands use d)
  const flatPoleY = (sh, at, side, Y, m = 2) => {
    const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), scr = (q) => [q[0] * c + q[2] * s, -q[1]], a = scr(sh), b = scr(at), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -((b[1] - a[1]) / L) * side, ny = ((b[0] - a[0]) / L) * side;
    return add(lerp3(sh, at, 0.5), [m * nx * c, -m * ny, m * nx * s]);
  };

  // rockBundle(H 4, { yaw, expr, lean 8, keep, down, up }): SITTING (bed edge), both forearms cradle an empty blanket in front of the belly (wrists 0.28 apart, the forearms level,
  // elbows tucked), the whole upper body rocks fore and aft 4 deg every 2 s (60 f), head nods down 12 toward the bundle. Mittens "open" (flat under the bundle; the blanket's folds go over them: draw
  // the blanket from clip.cradle(t) = [x, y] hh, the mid point of the two wrists, world lane hh, y above the floor). Person: all (proof: woman, child).
  A.rockBundle = (H = 4, o = {}) => {
    const c = phased("rockBundle", baseSit(H), o, (s, u) => {
      const p = s.pose, w = wInOut(u, H, o), rock = 4 * Math.sin(2 * Math.PI * u / 2) * w;
      p.pitch = (p.pitch ?? 0) + (o.lean ?? 8) * w + rock;
      p.head = { ...p.head, nod: (p.head?.nod ?? 0) + 12 * w };
      const T = torso(p, P), R = (v) => mv(T.Ru, v);
      for (const S of ["L", "R"]) {
        const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, el = add(sh, R([sd * 0.18, -P.ua * 0.95, 0.12])), at = add(el, R([-sd * 0.14 - sd * 0.0, -P.fa * 0.16, P.fa * 0.95]));
        p.hands[S] = layer(p.hands[S], { at, elbow: flatPoleY(sh, at, d, s.Y), pose: "open" }, w);
      }
      if (o.expr) p.expr = o.expr;
      return s;
    });
    c.cradle = (t) => { const s = c.at(t), J = solve(s.pose, P).J; return worldPt(s, mul(add(J.wristL, J.wristR), 0.5)); };
    return c;
  };

  // handToMouth(H 3, { side "near" | "far", yaw, seated false, dx, wristY 0.72, keep, down, up, expr }): one arm of hideFace: the hand comes up the chest and the fold layout puts the mitten on
  // the MOUTH (the eyes stay clear: facecheck), 1.2 s in, hold, 0.9 s out. Standing (default: a clip from the rest stand), or seated: the sit down, the hand up, the sit up. The other arm stays at
  // the hip / thigh. Same fold maths as earCup (dx from the yaw: front / 3/4 / profile). Person: all.
  A.handToMouth = (H = 3, o = {}) => {
    const Yt = o.yaw === undefined ? Yr : Math.sign(o.yaw || 1) * Math.min(82, Math.abs(o.yaw)), { hs, chinY } = headSizes(), sY = Math.sin(Yt * D2R), asY = Math.abs(sY);
    const nearS = sY >= 0 ? "R" : "L", farS = nearS === "R" ? "L" : "R", S = (o.side ?? "near") === "far" ? farS : nearS, sd0 = sdOf(S);
    const dx = o.dx ?? -0.2 * (1 - 0.55 * asY);
    const hand = (p, u) => {
      const up = ramp(u, 0.05, H - 0.05, 0.5), T = torso(p, P), sh = S === "L" ? T.sL : T.sR;
      const mixW = ease((u - 0.3) / 0.5) * (1 - ease((u - (H - 0.7)) / 0.5)), fold = ease((u - 0.6) / 0.6) * (1 - ease((u - (H - 1.1)) / 0.5));
      const at = add(sh, [-sd0 * 0.25, -0.75, 0.45]);
      p.hands[S] = layer(p.hands[S], { at, elbow: flatPole(sh, at, S === farS ? sd0 : -sd0) }, up);
      if (mixW > 0) p.fold = { [S]: { dx, dy: 0.75 * (1 - fold) + (o.wristY ?? 0.72) - chinY, w: mixW } };
      p.pitch = (p.pitch ?? 0) + 3 * fold;
      if (o.expr) p.expr = o.expr;
    };
    if (!o.seated) {
      const E = (t) => { const p = restPose(t); hand(p, t); return { pose: p, Y: Yt, x: 0 }; };
      return seq("handToMouth", Yt === Yr ? [{ dur: H, f: E }] : [brSeg(0.45, (t) => rest(t), E(0)), { dur: H, f: E }, brSeg(0.45, E(H), (t) => rest(t + 2))]);
    }
    const c = phased("handToMouth", baseSit(H), { ...o, keep: true }, (s, u) => { hand(s.pose, u); return s; });
    return c;
  };

  // fallBack(o = { lead 1.2, fall 0.4 (12 f), stay 1.2, recover 0.8, yaw 90 x dir, expr }): CHILD, PROFILE ONLY. The stock child kneel (one knee), a `lead` hold (put holdBoth here), then the
  // fall 12 f: the hips drop back over the heel (thigh 12 -> 70 deg), the trunk goes 70 deg back, the head nods up 40 to keep looking, both elbows land on the bed behind her (0.1 hh up,
  // forearms along the bed) with the hands open; `stay`, then back up to the kneel in `recover`, kneel up. clip.marks = { kneeled, fall, down, up } (clip s): holdBoth on the
  // hands from `kneeled` to `fall`, the bundle gone at `fall`. The knee stays planted. Bed = the floor line.
  A.fallBack = (o = {}) => {
    if (kind !== "child") throw new Error("fallBack: child only (profile only)");
    const lead = o.lead ?? 1.2, FALL = o.fall ?? 12 / 30, stay = o.stay ?? 1.2, rec = o.recover ?? 0.8, H = lead + FALL + stay + rec, TH1 = 62, PITCH = 70, NOD = 40;
    const fallPose = (s, f) => {
      const p = s.pose, ck = Object.keys(p.contacts ?? {}).find((q) => q.startsWith("knee"));
      if (!ck || f <= 0) return s;
      const Kn = [p.contacts[ck].p[0], 0.12, p.contacts[ck].p[2]], J0 = solve(p, P).J, th0 = Math.atan2(Kn[2] - p.root[2], p.root[1] - Kn[1]) / D2R, th = lerp(th0, TH1, f);
      const root = [p.root[0], Kn[1] + P.thigh * Math.cos(th * D2R), Kn[2] - P.thigh * Math.sin(th * D2R)];
      p.root = root; p.pitch = lerp(p.pitch ?? 0, -PITCH, f); p.head = { ...p.head, nod: lerp(p.head?.nod ?? 0, NOD, f) };
      p.legPoles = { ...p.legPoles };
      for (const S of ["L", "R"]) p.legPoles[S] = sub(J0["knee" + S], [root[0] + sdOf(S) * P.hw, root[1], root[2]]);
      const T = torso(p, P), fa = f;
      for (const S of ["L", "R"]) {
        const sh = S === "L" ? T.sL : T.sR, ey = Math.max(0.1, sh[1] - 0.97 * P.ua), ez = sh[2] - Math.sqrt(Math.max(0.04, P.ua * P.ua - (sh[1] - ey) ** 2)), E = [sh[0] + sdOf(S) * 0.1, ey, ez];
        const W = [E[0], 0.12, E[2] + Math.sqrt(Math.max(0.1, P.fa * P.fa - (ey - 0.12) ** 2)) * 0.95], dirV = unit(sub(W, E));
        p.hands[S] = layer(p.hands[S], { at: W, elbow: E, pose: "open", dir: dirV }, fa);
      }
      return s;
    };
    const c = phased("fallBack", baseKneel(H), { ...o, yaw: o.yaw ?? 90 * d }, (s, u) => {
      const f = ease((u - lead) / FALL) * (1 - ease((u - (lead + FALL + stay)) / rec));
      if (o.expr) s.pose.expr = o.expr;
      return fallPose(s, f);
    });
    const t0 = c.hold[0];
    c.marks = { kneeled: t0, fall: t0 + lead, down: t0 + lead + FALL, up: t0 + lead + FALL + stay };
    return c;
  };

  // openArms(H 3, { yaw, out 0.5, below 30, reach 0.85, from "rest", keep, down, up }): KNEELING (woman both knees, child one), both arms out in front and a little wide, 0.85 of the
  // arm long, 30 deg below level (wrist = shoulder + 0.85 x arm along [out x side, -sin 30, cos 30] in the body frame), mittens "open", torso 6 deg forward. Ramps in and out 0.6 s;
  // keep: true holds the arms for lapHold { from: "open" }. Person: woman, child (any).
  const openPose = (p, S, w, o = {}, Y = Yr) => {   // the direction is set in the PICTURE (toward the side she faces, 30 deg below level, o.out toward / away from us), then turned into her frame: a 3/4 view keeps the arms off the camera axis
    const T = torso(p, P), sh = S === "L" ? T.sL : T.sR, sd = sdOf(S), La = P.ua + P.fa, bl = (o.below ?? 30) * D2R, f = Math.sign(Math.sin(Y * D2R)) || 1, near = Math.sin(Y * D2R) >= 0 ? "R" : "L";
    const vw = unit([f * Math.cos(bl), -Math.sin(bl), (S === near ? 1 : -1) * (o.out ?? 1) * 0.5]), v = mv(Ry(-Y), vw), wr = add(sh, mul(v, (o.reach ?? 0.85) * La));
    if (S !== near) wr[1] += 0.15 * Math.sin(Y * D2R) ** 2 * w;   // X2: in profile the far arm 0.15 higher so two arms read
    p.hands[S] = layer(p.hands[S], { at: wr, elbow: flatPoleY(sh, wr, d, Y), pose: "open", dir: v }, w);
  };
  A.openArms = (H = 3, o = {}) => phased("openArms", baseKneel(H), o, (s, u) => {
    const p = s.pose, w = wInOut(u, H, o);
    p.pitch = (p.pitch ?? 0) + 8 * w;
    for (const S of ["L", "R"]) openPose(p, S, w, o, s.Y);
    if (o.expr) p.expr = o.expr;
    return s;
  });

  // lapHold(H 4, { head: [x, y] | (u) -> [x, y] (his head centre: world lane hh, x from the rest spot, y above the floor), size 1.8 (hh, the head's long axis), neck +1 | -1 (the screen side
  //   of the head his neck is on; default: toward her back), yaw, from "rest" | "open", keep, down, up, expr }): KNEELING woman (both knees). His head lies on her thighs: the NEAR hand
  // goes over his neck (the wrist target 0.35 size toward the neck end, 0.3 size up), the FAR mitten on his poll (0.12 size toward the neck, 0.33 size up) by reachTo (the grips land on the
  // points); her head nods 22 and rolls 20 toward him (tilt, front / 3/4), her trunk rocks 3 deg every 2 s (60 f), leaning 8 deg forward. head omitted: clip.lap(0) = the default point
  // on her thighs. `from: "open"` starts in openArms' pose (chain kneel -> openArms { keep } -> lapHold). The creature is pinned to the same head point; this draws no head.
  const LAPM = Number(process.env.LAPM ?? 0.3);
  A.lapHold = (H = 4, o = {}) => {
    const base = baseKneel(H), size = o.size ?? 1.8, Yt = o.yaw === undefined ? Yr : o.yaw, sY = Math.sin(Yt * D2R);
    const lapAt = () => { const s0 = base.c.at(base.tH + 0.5), J = solve(s0.pose, P).J, m = mul(add(add(J.hipL, J.hipR), add(J.kneeL, J.kneeR)), 0.25), w = worldPt({ ...s0, Y: Yt }, m); return [w[0], w[1] + 0.2 + 0.15 * size]; };
    const lap0 = lapAt(), headF = typeof o.head === "function" ? o.head : () => o.head ?? lap0, nk = o.neck ?? (sY >= 0 ? -1 : 1);
    const nearS = sY >= 0 ? "R" : "L", farS = nearS === "R" ? "L" : "R", fy = Math.sign(sY) || 1;
    const c = phased("lapHold", base, o, (s, u) => {
      const p = s.pose, w = wInOut(u, H, o), rock = 3 * Math.sin(2 * Math.PI * u / 2) * w, C = headF(u);
      p.head = { ...p.head, nod: (p.head?.nod ?? 0) + 22 * w, tilt: (p.head?.tilt ?? 0) + 20 * fy * w * (1 - 0.7 * Math.abs(sY)) };
      const open = o.from === "open" ? 1 - ease(u / 0.8) : 0;
      let st = { ...s, pose: p };
      st.pose.pitch = (p.pitch ?? 0) + (o.lean ?? 15) * w + rock + (o.from === "open" ? 6 * open : 0);
      const tg = (S) => () => (S === nearS ? [C[0] + nk * 0.35 * size, C[1] + 0.3 * size] : [C[0] + nk * 0.12 * size, C[1] + 0.33 * size]);
      for (const S of [nearS, farS]) st = reachTo(A, st, S, tg(S), { t: u, t0: 0, t1: o.keep ? Infinity : H, ramp: 0.6, pose: "open", step: false, lean: 6 });
      for (const S of [nearS, farS]) {   // the elbows hang BEHIND (the stock kneel's thigh pole), not the picture-plane bulge reachTo picks for a reach ahead; from "open" the pole is openArms' (below) and slides to this one
        const T = torso(st.pose, P), sh = S === "L" ? T.sL : T.sR, h = st.pose.hands[S], sd = sdOf(S);
        const mine = flatPoleY(sh, h.at, d, st.Y, LAPM);
        st.pose.hands[S] = { ...h, elbow: layer(h.elbow, mine, ease(u / 0.5)) };
      }
      if (open > 0) for (const S of ["L", "R"]) openPose(st.pose, S, open, o, st.Y);
      if (o.expr) st.pose.expr = o.expr;
      return st;
    });
    c.lap = (u = 0) => headF(u);
    return c;
  };

  // identity-swap / lineup: stand at 3/4 with blinks every ~1.1 s
  A.idle = (dur = 3, bl = [0.6, 1.7, 2.7]) => seq("stand", [{ dur, f: (t) => ({ pose: { ...upright(stand(t, { contra, blinks: bl }, P), P), expr: "calm", cloth: {} }, Y: Yr, x: 0 }) }]);
  return A;
}
export const ACTIONS = ["stand", "walk", "run", "reach", "point", "turn", "lookUp", "scream", "sit", "kneel", "hideFace", "strike"];

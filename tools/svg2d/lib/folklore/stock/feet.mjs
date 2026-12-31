// Folklore stock: feet that stay put (base v2, T5, 11 Dec 2026). A body moved by a slice glided (HoG 17b leaf, HoG 11 thief FOOT_FLOAT, Rawhead
// 22a step, 4b float): here the body is MOVED BY ITS FEET. Every clip starts and ends in the actor's rest stand (actions.mjs), so it chains
// with play(); a state is { pose, Y, x } like everywhere in actions.mjs (x in head heights hh, screen right +; pose heights absolute above the
// drawn floor, so draw at y = floor px).
//   walkTo(A, from, x1, o) -> clip { name, dur, at(t) }
//       A: actor(person, { dir }); from: the state it starts in (A.rest(0), or { ...A.rest(0), x: 2 }); x1: the screen-lane x (hh) it stops at,
//       in the rest stand. Steps n = ceil(distance / stride), stride = walk-tune step * leg (P.hip); the tune's step is then fitted so the root
//       travels EXACTLY the distance (bisection, no sliding correction), so each planted foot keeps its world x while planted. The kit's finite
//       walk ends with both feet planted (its settle), which is what stopAt() asks of a plantFeet walk; the last step is that settle.
//       o.dur: total clip s; stretches the cycle T (and its stance) to fit, never the root. o.T: cycle s (default the actor's walk T).
//       o.stepMax 1.0: the largest fitted step as a share of the tune's step before one more step is added.
//       Walking against the actor's facing (dir) turns through the front first (arms straightened like actions.mjs). Draw with on: "floor".
//   onSurface(src, offset, o) -> src is a state, a fn t -> state, or a clip. A state or fn gives a fn t -> state, a clip gives a clip.
//       offset(t) -> [dx, dy] hh: how far the surface has moved from where it started (t = the clip's t). The whole body (root, both feet, hands) moves
//       with it, so planted feet never glide against it. o.top 0: the deck's height above the floor at offset [0, 0] (the body is lifted by
//       top + dy: draw it at the floor y). o.id "deck": the surface id; pass the SAME id to drawStock(..., { on: id }) so the feet log on it.
//       o.k, o.origin [x px, y px] (the lane origin: floor point under x = 0), o.span [a, b] hh across the deck (default [-1, 1]): when k and
//       origin are given the deck line is logged with logSurface each call (the feet are logged by drawStock through its `on`).
//   stairs(A, { rise 0.25, run 0.35, n 6, dir: "up" | "down" }, o) -> clip { name, dur, at(t), geom }
//       Alternate feet, one step per tread (a foot lands on every second tread, the last foot closes up in the rest stand). Each foot lands FLAT
//       (pitch 0) at the tread height; the pelvis follows the feet (rises up / falls down, legs capped at 0.975 of straight, no float).
//       The person travels toward screen sd (o.sd, default A.dir) starting from x0 (o.from state's x, default A.rest(0)). Heights are absolute:
//       the lowest level is o.base (0), so draw at the floor y. o.T s per step (default walk T * 0.6), o.first "L" | "R" (default the far foot).
//       o.rail = [x0, y0, x1, y1] hh (lane origin x, height above the floor; geom.rail(hr) gives one parallel to the pitch line): the near hand grips it
//       and slides along it (an open mitten, its grip point from gripTarget, hand ahead o.handAhead 0.35 hh); needs o.k and o.origin [x px, y px] (lane origin).
//       Levels: 0 = start platform, 1..n-1 treads, n = end landing. geom = stairGeom(...) with .levels [{ j, a, b, y }] (hh), .E0, .xEnd.
//   stairGeom(cfg) -> geometry for drawing and logging: { sd, rise, run, n, levels, H(j), E0, xL, rail(hr) }
//   shadowX(state) -> the lane x (hh) for an on-floor shadow under a clip state or play() result: halfway between the pelvis and the mean of both
//       foot balls. walkTo keeps state.x at the start until its settle and walks the root through pose.root, so a shadow drawn at state.x lags the
//       body by up to the whole walk; the pelvis alone swings 0.3-0.5 hh off the feet in a stride, so it is blended with them. Draw the shadow at
//       origin + shadowX(s) * k (feet-board: within 0.2 hh of the mean foot x every frame).
//   logStairs(geom, state, { k, origin: [x px, y px], owner }) -> logs every tread (logSurface) and both feet (logFoot, planted, on: tread id) of a
//       stairs state, in screen px. drawStock folklimbs logs ONE `on` surface per figure, so a figure on different treads is logged here instead
//       (draw it with no `on`). Call once per draw, after play().
// Local copies (actions.mjs does not export them): TUNE = KIND.walk + turn, norm / toW, seq, straight. Keep in step with actions.mjs.
import { walk } from "../../kit/moves.mjs";
import { Ry, mv, torso, solve, add, sub, mul, len, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { bridge, gaitOf, leadIn } from "./actions.mjs";
import { logSurface, surface, logFoot, gripTarget } from "../../contacts.mjs";

const ease = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// actions.mjs KIND walk tunes (child, woman, man, elder) and turn times
const TUNE0 = {
  child: { walk: { T: 22 / 30, step: 0.45, bob: 0.012, stance: 11 / 30 + 0.12 }, turn: 0.4 },
  woman: { walk: { T: 28 / 30, step: 0.45, bob: 0.012, stance: 14 / 30 + 0.12 }, turn: 0.45 },
  man: { walk: { T: 28 / 30, step: 0.42, bob: 0.012, stance: 14 / 30 + 0.12 }, turn: 0.5 },
  elder: { walk: { T: 36 / 30, step: 0.25, bob: 0.01, stance: 18 / 30 + 0.15 }, turn: 0.6 },
};
const TUNE = new Proxy(TUNE0, { get: (o, k) => o[k] ?? o.woman });   // tall walks like the woman
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const toW = (s, p) => { const q = mv(Ry(s.Y), p); return [q[0] + s.x, q[1], q[2]]; };
const seq = (name, segs) => {
  const dur = segs.reduce((a, s) => a + s.dur, 0);
  return { name, dur, at(t) { let t0 = 0; for (const s of segs) { if (t < t0 + s.dur || s === segs.at(-1)) return s.f(clamp(t - t0, 0, s.dur)); t0 += s.dur; } } };
};
export function shadowX(s) {
  const n = norm({ ...s, Y: s.Y ?? s.yaw ?? 0 });   // a clip state (Y) or a play() result (yaw)
  return (toW(n, n.pose.root)[0] + (toW(n, n.pose.feet.L.ball)[0] + toW(n, n.pose.feet.R.ball)[0]) / 2) / 2;
}
const sdOf = (S) => (S === "L" ? 1 : -1);
// through the front view of a turn the arms hang straight (a bent flat arm flips its elbow side; same as actions.mjs straight)
function straight(r, u, P) {
  const g = ease(clamp(1.15 * Math.sin(Math.PI * u))), T = torso(r.pose, P);
  for (const S of ["L", "R"]) {
    const sh = S === "L" ? T.sL : T.sR, h = r.pose.hands?.[S]; if (!h?.at) continue;
    const at = add(sh, [sdOf(S) * 0.05, -(P.ua + P.fa) * 0.985, 0]), el = add(sh, [sdOf(S) * 0.4, -1, -0.6]);
    r.pose.hands[S] = { ...h, at: lerp3(h.at, at, g), elbow: lerp3(h.elbow ?? el, el, g) };
  }
  return r;
}
// a bridge whose `planted` flags are right at ANY height (bridge() asks y < 0.02 in the world): a foot is planted when it still is where
// the start state had it (and that planted) or has reached where the end state has it (and that planted)
function bridgeH(A, B, u, P, o) {
  A = norm(A); B = norm(B);
  const r = bridge(A, B, u, o);
  for (const S of ["L", "R"]) {
    const w = toW(r, r.pose.feet[S].ball), wa = toW(A, A.pose.feet[S].ball), wb = toW(B, B.pose.feet[S].ball);
    const at = (q) => len(sub(w, q)) < 0.012;
    r.pose.feet[S] = { ...r.pose.feet[S], planted: (at(wa) && A.pose.feet[S].planted !== false) || (at(wb) && B.pose.feet[S].planted !== false) };
  }
  return r;
}
// lift a pose by dy hh (root, feet, hands, contacts)
function lifted(pose, dy, on) {
  const p = clone(pose);
  p.root[1] += dy;
  for (const S of ["L", "R"]) {
    if (p.feet?.[S]) { p.feet[S].ball[1] += dy; if (on) p.feet[S].on = on; }
    const h = p.hands?.[S]; if (h?.at) { h.at[1] += dy; if (h.elbow) h.elbow[1] += dy; }
  }
  for (const c of Object.values(p.contacts ?? {})) c.p[1] += dy;
  return p;
}

// ---------------------------------------------------------------- walkTo
export function walkTo(A, from, x1, o = {}) {
  const { P, dir: d, person } = A, kind = person.kind, K = person.fine ? { ...TUNE[kind], walk: { ...TUNE[kind].walk, ...gaitOf(person).walk } } : TUNE[kind], near = d > 0 ? "R" : "L", far = d > 0 ? "L" : "R";
  const D = x1 - from.x, sd = Math.sign(D) || d, Yw = 90 * sd, flip = sd !== d, WA = 0.4, k1 = kind === "elder" ? 1.4 : 1;
  const tIn = (flip ? K.turn * 2.2 : 0.7) * k1, tOut = (flip ? K.turn * 2.2 : K.turn * 1.5) * k1, T0 = o.T ?? K.walk.T;
  const tw = (t) => (t < WA ? (t * t) / (2 * WA) : t - WA / 2), sway = (T) => (t) => (kind === "elder" ? { sway: 0.06 * Math.sin((2 * Math.PI * t) / T) * d } : {});
  const tuneOf = (n, T, step) => ({ ...K.walk, lean: 3, T, stance: K.walk.stance * T / K.walk.T, step });
  const G = (n, T, step) => { const tune = tuneOf(n, T, step), tn = n * T / 2, hold = (t) => (t <= tn ? t : Math.max(tn, t - 0.15)), sw = sway(T);
    return { tn, tEnd: tn + 0.9, g: (t) => ({ ...walk(hold(t), { gait: "quiet", steps: n, tune, view: 90 }, P), cloth: { run: 0, kneel: 0, sit: 0 }, ...sw(hold(t)) }) }; };
  const ad0 = Math.abs(D), go = !flip && ad0 > 0.8 ? Math.min(0.45 * ad0, leadIn(person, from, G(2, T0, K.walk.step).g(0), sd)) : 0, ad = ad0 - go;   // fine: the first step goes forward (actions.mjs leadIn)
  const travel = (n, T, step) => { const w = G(n, T, step); return w.g(w.tEnd).root[2] - w.g(0).root[2]; };
  // steps from the stride, then the tune's step fitted so the root travel is exactly the distance
  const fit = (n, T) => { let lo = 0.02, hi = 1.2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (travel(n, T, m) < ad) lo = m; else hi = m; } return (lo + hi) / 2; };
  const stride = K.walk.step * P.hip;
  let n = Math.max(2, Math.ceil(ad / stride)), T = T0, step = ad > 1e-3 ? fit(n, T) : K.walk.step;
  for (let i = 0; i < 5 && step > K.walk.step * (o.stepMax ?? 1.0) && ad > 1e-3; i++) { n++; step = fit(n, T); }
  if (o.dur) { T = clamp((o.dur - tIn - tOut - 0.9 - WA / 2) * 2 / n, 0.5 * T0, 3 * T0); step = ad > 1e-3 ? fit(n, T) : step; }
  const restAt = (t) => ({ ...A.rest(t + 3), x: x1 });
  if (ad < 1e-3) return seq("walkTo", [{ dur: 0.3, f: (t) => ({ ...A.rest(t), x: x1 }) }]);
  const w = G(n, T, step), s = (t, x) => ({ pose: { ...w.g(t), expr: "calm" }, Y: Yw, x });
  const bi = (t) => { const r = bridgeH(from, s(0, from.x + sd * go), t / tIn, P, { first: far }); return flip ? straight(r, t / tIn, P) : r; };
  const clip = seq("walkTo", [
    { dur: tIn, f: bi },
    { dur: w.tEnd + WA / 2, f: (t) => s(tw(t), from.x + sd * go) },
    { dur: tOut, f: (t) => straight(bridgeH(s(w.tEnd, from.x + sd * go), restAt(t), t / tOut, P, { first: near }), t / tOut, P) },
  ]);
  clip.info = { n, step, T, stride, steps: n, distance: ad0 };
  return clip;
}

// ---------------------------------------------------------------- onSurface
const REC = new WeakMap();
export function onSurface(src, offset, o = {}) {
  const id = o.id ?? "deck", top = o.top ?? 0, span = o.span ?? [-1, 1];
  const one = (s, t) => {
    s = norm(s); const [dx, dy] = offset(t);
    if (o.k && o.origin) {   // play() also asks for t - 0.1 (settle): keep ONE entry per draw, the latest t
      const k = o.k, [ox, oy] = o.origin, a = [ox + (span[0] + dx) * k, oy - (top + dy) * k], b = [ox + (span[1] + dx) * k, oy - (top + dy) * k], L = globalThis.__SURFLOG;
      if (Array.isArray(L)) {
        const rec = REC.get(L)?.[id];
        if (rec && L.includes(rec.e)) { if (t >= rec.t) { rec.e.a = a; rec.e.b = b; rec.t = t; } }
        else { const e = logSurface({ id, a, b, k: 1 }); if (!REC.has(L)) REC.set(L, {}); REC.get(L)[id] = { e, t }; }
      }
    }
    return { ...s, x: s.x + dx, pose: lifted(s.pose, top + dy, id) };
  };
  if (typeof src === "function") return (t) => one(src(t), t);
  if (src && typeof src.at === "function") return { ...src, name: (src.name ?? "clip") + "+surface", at: (t) => one(src.at(t), t) };
  return (t) => one(src, t);
}

// ---------------------------------------------------------------- stairs
export function stairGeom(o = {}) {
  const rise = o.rise ?? 0.25, run = o.run ?? 0.35, n = o.n ?? 6, up = (o.dir ?? "down") === "up", sd = o.sd ?? 1, x0 = o.x0 ?? 0, base = o.base ?? 0, lead = o.lead ?? 0.6, land = o.land ?? 0.45;
  const E0 = x0 + sd * lead, H = (j) => base + (up ? j : n - j) * rise, edge = (m) => E0 + sd * m * run, xL = edge(n - 1) + sd * land, BIG = 3;
  const levels = [];
  for (let j = 0; j <= n; j++) {
    const a = j === 0 ? x0 - sd * BIG : edge(j - 1), b = j === n ? edge(n - 1) + sd * BIG : edge(j);
    levels.push({ j, a: Math.min(a, b), b: Math.max(a, b), y: H(j), id: `tread${j}` });
  }
  const c = (j) => (j === 0 ? x0 : j === n ? xL : E0 + sd * (j - 0.5) * run);   // where a foot lands on level j
  // a rail parallel to the pitch line, hr hh above it, from the platform edge to the landing
  const slope = (up ? 1 : -1) * rise / run * sd, pitchY = (x) => H(1) + slope * (x - c(1));
  const rail = (hr) => [E0, pitchY(E0) + hr, xL, pitchY(xL) + hr];
  return { sd, rise, run, n, up, base, levels, H, E0, xL, c, rail, pitchY };
}
export function logStairs(g, st, o) {
  const [ox, oy] = o.origin, k = o.k, sd = g.sd;
  for (const l of g.levels) surface(l.id, [ox + l.a * k, oy - l.y * k], [ox + l.b * k, oy - l.y * k], { k: 1 });
  st = norm(st);
  for (const S of ["L", "R"]) {
    const f = st.pose.feet[S], w = toW(st, f.ball), lv = g.levels.find((l) => Math.abs(l.y - w[1]) < 0.02 && w[0] >= l.a - 0.3 && w[0] <= l.b + 0.3);
    logFoot({ owner: `${o.owner ?? "feet"}.${S}`, at: [ox + w[0] * k, oy - w[1] * k], planted: f.planted !== false && !!lv, on: lv?.id ?? "floor", k: 1 });
  }
}

export function stairs(A, cfg = {}, o = {}) {
  const { P, dir: d, person } = A, kind = person.kind, K = TUNE[kind], near0 = d > 0 ? "R" : "L";
  const from = o.from ?? A.rest(0), sd = o.sd ?? d, x0 = from.x, near = sd > 0 ? "R" : "L", far = sd > 0 ? "L" : "R";
  const g = stairGeom({ ...cfg, sd, x0, base: o.base ?? 0 }), n = g.n, Ts = o.T ?? K.walk.T * 0.6, first = o.first ?? far, second = first === "L" ? "R" : "L";
  const flip = sd !== d, k1 = kind === "elder" ? 1.4 : 1, tIn = (flip ? K.turn * 2.2 : 0.7) * k1, tOut = (flip ? K.turn * 2.2 : K.turn * 1.5) * k1, lead = 0.2, hand = 0.35;
  const r0 = A.rest(0).pose, zr = (r0.feet.L.ball[2] + r0.feet.R.ball[2]) / 2, lat = { L: r0.feet.L.ball[0], R: r0.feet.R.ball[0] };
  const Lm = 0.975 * (P.thigh + P.shin), H0 = g.H(0), Hn = g.H(n);
  // who is on which level at each step (alternate feet; the first foot goes 0 -> 1, the other 0 -> 2, ...)
  const cur = { L: 0, R: 0 }, plan = [];
  for (let s = 1; s <= n; s++) { const f = s % 2 ? first : second; plan.push({ f, from: cur[f], to: s, t0: lead + (s - 1) * Ts }); cur[f] = s; }
  const dur = lead + n * Ts + 0.1, FX = (S, t) => {   // a foot's world x, height, swing share u (0 = planted)
    let j = 0, u = 0, x = g.c(0) + sd * zr, y = H0;
    for (const p of plan) if (p.f === S) {
      const a = g.c(p.from) + sd * zr, b = g.c(p.to) + sd * zr, q = (t - p.t0) / Ts, us = clamp((q - 0.1) / 0.8);
      if (t >= p.t0 + 0.9 * Ts) { x = b; y = g.H(p.to); u = 0; j = p.to; }
      else if (q > 0.1) { const e = ease(us), cl = 0.1 + 0.8 * Math.abs(g.H(p.to) - g.H(p.from)); x = lerp(a, b, e); y = lerp(g.H(p.from), g.H(p.to), e) + cl * Math.sin(Math.PI * us); u = us; break; }
      else break;
    }
    return { x, y, u };
  };
  const rail = o.rail, grip = (S, st, w) => {   // the near hand on the rail
    const k = o.k, [ox, oy] = o.origin, T = torso(st.pose, P), sh = S === "L" ? T.sL : T.sR, h = st.pose.hands?.[S];
    const xa = Math.min(rail[0], rail[2]), xb = Math.max(rail[0], rail[2]), gx = clamp(st.x + sd * hand, xa, xb), gy = rail[1] + (rail[3] - rail[1]) * (gx - rail[0]) / ((rail[2] - rail[0]) || 1);
    const G = [ox + gx * k, oy - gy * k], shp = [ox + (st.x + sd * sh[2]) * k, oy - sh[1] * k], ang = Math.atan2(G[0] - shp[0], -(G[1] - shp[1])) / D2R;
    const wr = gripTarget({ grip: G, pose: "grip", ang, scale: 0.44 * P.hand * k / 120 });
    let at = [sh[0], (oy - wr.y) / k, sd * ((wr.x - ox) / k - st.x)];
    const L = P.ua + P.fa, dd = sub(at, sh), l = len(dd); if (l > 0.97 * L) at = add(sh, mul(dd, 0.97 * L / l));
    const el = add(lerp3(sh, at, 0.5), [sdOf(S) * 0.1, -0.45, -0.3]);
    return { ...h, at: lerp3(h.at, at, w), elbow: lerp3(h.elbow ?? el, el, w), pose: "open" };
  };
  const pelvis = (t) => {
    const F = { L: FX("L", t), R: FX("R", t) }, xp = (F.L.x + F.R.x) / 2 - sd * zr, tm = A.rest(t).pose, p = clone(tm);
    p.root = [tm.root[0], tm.root[1], 0]; p.pitch = (tm.pitch ?? 0) + 3;
    p.feet = {}; for (const S of ["L", "R"]) p.feet[S] = { ball: [lat[S], F[S].y, sd * (F[S].x - xp)], pitch: F[S].u > 0 ? 12 * Math.sin(Math.PI * F[S].u) : 0, planted: F[S].u === 0, yaw: 0 };
    const J = solve(p, P).J; let dy = Infinity;
    for (const S of ["L", "R"]) { const h = J["hip" + S], a = J["ankle" + S], dx = h[0] - a[0], dz = h[2] - a[2], q = Lm * Lm - dx * dx - dz * dz; if (q > 0) dy = Math.min(dy, a[1] + Math.sqrt(q) - h[1]); }
    if (!Number.isFinite(dy)) dy = 0;
    p.root = [p.root[0], p.root[1] + dy, 0];
    for (const S of ["L", "R"]) { const h = p.hands?.[S]; if (h?.at) p.hands[S] = { ...h, at: add(h.at, [0, dy, 0]), elbow: h.elbow ? add(h.elbow, [0, dy, 0]) : h.elbow }; }
    return { pose: { ...p, expr: "calm" }, Y: 90 * sd, x: xp };
  };
  const walkSt = (t) => {
    const st = pelvis(t);
    if (rail) { const w = ease((t - 0.05) / 0.35) * (1 - ease((t - (dur - 0.4)) / 0.35)); if (w > 0) st.pose.hands[near] = grip(near, st, w); }
    return st;
  };
  const xEnd = g.xL - sd * zr;   // the rest stand's pelvis: its feet land where the last foot did
  const startS = { ...walkSt(0) }, endRest = (t) => ({ ...A.rest(t + 3), x: xEnd, pose: lifted(A.rest(t + 3).pose, Hn) });
  const fromL = (s) => ({ ...norm(s), pose: lifted(norm(s).pose, H0) });
  const clip = seq("stairs", [
    { dur: tIn, f: (t) => { const r = bridgeH(fromL(from), startS, t / tIn, P, { first: far }); return flip ? straight(r, t / tIn, P) : r; } },
    { dur, f: walkSt },
    { dur: tOut, f: (t) => straight(bridgeH(walkSt(dur), endRest(t), t / tOut, P, { first: near }), t / tOut, P) },
  ]);
  clip.geom = g; clip.info = { Ts, steps: n, tIn, tOut, near0 };
  return clip;
}

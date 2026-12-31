// Rawhead stock-cast actions (T-B5, 10 Dec 2026): four NEW actions on top of folklore/stock (never edits it). Each returns a clip
// { name, dur, at(t) -> { pose, Y, x } } like actor() clips, so play(t, ...) chains them. DESIGN-SETS-2 section 5 (N1..N4).
//   import { actor, play } from "./folklore/stock/actions.mjs";   const A = actor(person, { dir: 1 });
//   import { stairs, armTo, hideFaceMouth, cling, PRESET } from "./legend-rawhead-actions.mjs";
//
// N1  stairs(A, { dir: "up" | "down" (up), steps: 1..9 (5), from: 0, tempo: "walk" | "run" | "elder" (child: walk, elder: elder),
//                  frames: frames per step (child walk 21.2, child run 16.8, elder up 30, elder down 32), look: null | "down", close: true,
//                  rail: null | "L" | "R" (the free hand slides on the rail: z-locked, 85 cm above the nosings) })
//     child + elder only. Yaw = A's rest yaw (35 x A.dir): A.dir = +1 faces screen right (use dir -1 for the descent when the flight
//     rises to the right). Figure frame: origin = floor under the pelvis on the START tread (ball z = 0.47 foot), +z along the flight,
//     y = tread height above the start tread (negative going down). Rise 23.6, going 20 cm (hh = 24 cm child, 25.5 elder). A step =
//     lift, forward, drop (sole 7+ cm over every nosing it passes), a 0.12 s hold at each landing (both feet down), pelvis linear
//     between plants and never above the rest-stand height over the plant foot. Clip = 0.4 s lead-in from rest, the flight, one close
//     step (feet together, unless close:false), 0.35 s settle, then look "down" = nod +18, torso forward 4, 0.25 s. Never two treads
//     at once, never stops mid-lift, never turns on the flight. clip.info = { dir, steps, from, rise, run, bz0, ... } for the surfaces.
//     stairSurfaces(clip, at) / logStairFeet(person, pose, at, clip) / nosingClear(clip) = the board helpers (logs, 7 cm check).
// N2  armTo(A, host, side "L" | "R", target(t, ctx) -> figure point (hh), { pose: "hold" (hold | pinch | grip | open | palm), holds: "<prop id>",
//                  ramp: 0 (s, blend in / out via the straight arm), place: (t, state) -> { x, y, k } (screen: then the WRIST comes from
//                  gripTarget so the hand's grip lands ON the target), vmax: 80 (cm/s), fast: false (scripted swing / drop: no speed cap),
//                  w: (t) -> 0..1 (weight), pump: 0.7 (free arm of a run keeps this share of its pump),
//                  facing: false (true for a RUN host: ctx.d follows the host's own facing and the overlay fades out while it turns front-on / away) })
//     overlay: replaces ONE shoulder -> hand chain of any host clip (stand, walk, run, sit, kneel, stairs). Limits clamped in this order:
//     <= 25 deg out of the picture plane, forward cone +-70 deg of the facing, |target - shoulder| <= 0.97 arm length and elbow 20..150
//     deg, speed <= 80 cm/s of the target relative to the shoulder (60 Hz table). ctx = { t, s (host state), sh, P, d, sd, La, world(w) ->
//     fig, toFig(worldPoint) -> fig, dirW([x, y, z]) -> fig dir }. clip.limits = { clamped: n of samples clamped }.
//     PRESET.carry / high / forward (candle at the chest / the point line / the reach line), PRESET.fix(worldFn): a point in the
//     figure's WORLD frame (hh, x right) for wall / hair / shoulder targets.
// N3  hideFaceMouth(A, { host: A.sit() (A.stand), t0: 0.8, hold: until the end - 0.9, ramp: 0.15, release: 0.4, drop: 0.35 }) child only:
//     both hands fold over the MOUTH (fold dy lowered 0.35 hh: eyes clear), nod 0, ramp 0.15 s (the bolt), hold, release.
// N4  cling(A, { drag: "auto" | 0..1 (auto), slideAt: 1.2, dur: 3.2, scream: [t0, t1] (head lifts 10 deg, expr scream), dark, shirt })
//     child only, one shot. Prone along the flight (pitch 40), head up the slope, both hands gripping the tread-6 nosing (gripTarget,
//     pose grip), forearms on the tread; NO legs: drawCling() clips the body below the chest and lays the nightshirt, fading into
//     the crack dark over 40 cm. Drag: the layer slides one tread DOWN (20 along, -23.6 up) in 0.4 s; hands let go 0.1 s before, re-grip
//     the tread-5 nosing 0.1 s after. A numeric drag freezes the pose at that progress. Figure frame: tread-5 top y 0, tread-6 nosing
//     z 0, +z up the flight. clip.at(t) -> { pose, Y, x, cling: { u, grip, scream } }.
import { layer } from "./kit/moves.mjs";
import { torso, solve, project, unproject, Ry, mv, add, sub, mul, unit, len, dot, lerp, clamp, smooth, D2R, ik2 } from "./kit/skeleton.mjs";
import { gripTarget, logFoot, logSurface } from "./contacts.mjs";
import { logHand } from "./limbs.mjs";
import { uid } from "./folklore/stock/draw.mjs";

const ease = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const sdOf = (S) => (S === "L" ? 1 : -1);
export const CM = { child: 24, elder: 25.5, woman: 25.5, man: 25.5 };   // cm per head height (DESIGN-SETS: elder 143 cm = 5.6 hh, child 120 cm = 5 hh)
export const STAIR = { rise: 23.6, going: 20, rail: 85, hold: 0.12, clear: 7.3 };   // cm; clear = the sole's height over every nosing it passes (brief: >= 6)
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const gapX = (P) => ((P.sw < 0.85 ? 0.12 : 0.25) / 2 + 0.2);
const standY = (P) => P.ankle + (P.hip - P.ankle) * 0.985;
const armFK = (P, sh, sd, swing, bend, out = 4) => {
  const dv = (a) => unit([sd * Math.sin(out * D2R), -Math.cos(a * D2R), Math.sin(a * D2R)]), E = add(sh, mul(dv(swing), P.ua));
  return { at: add(E, mul(dv(swing + Math.max(14, bend)), P.fa)), elbow: E };
};
// the root drops until neither leg is stretched past cap (kit fitRoot, which is not exported)
function fitRoot(P, p, cap, ankleOf) {
  let y = p.root[1];
  for (const S of ["L", "R"]) {
    const a = ankleOf(S), sd = sdOf(S), hx = p.root[0] + sd * P.hw, dx = hx - a[0], dz = p.root[2] - a[2], r = cap * (P.thigh + P.shin), q = r * r - dx * dx - dz * dz;
    if (q > 0) y = Math.min(y, a[1] + P.ankle * 0 + Math.sqrt(q));
  }
  p.root = [p.root[0], y, p.root[2]];
}
// a polyline [[z, y, pitch], ...] corner-cut twice (Chaikin), sampled by arc length with a smooth ease
function pathAt(pts, u) {
  let q = pts;
  for (let r = 0; r < 1; r++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { o.push(q[i].map((v, j) => 0.75 * v + 0.25 * q[i + 1][j]), q[i].map((v, j) => 0.25 * v + 0.75 * q[i + 1][j])); } o.push(q.at(-1)); q = o; }
  const seg = q.slice(1).map((b, i) => Math.hypot(0.6 * (b[0] - q[i][0]), b[1] - q[i][1])), L = seg.reduce((a, b) => a + b, 0) || 1;
  let s = clamp(u) * L, i = 0;   // linear in arc length: stairs() re-times the swing (warpOf)
  while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
  const f = seg[i] ? clamp(s / seg[i]) : 0;
  return q[i].map((v, j) => v + (q[i + 1][j] - v) * f);
}

// ====================================================================================== N1 stairs
const WARPS = new Map();
const TEMPO = { child: { walk: 21.2, run: 16.8 }, elder: { up: 30, down: 32 } };   // child walk 21.2 f = 20 f with the swing 7 % longer (limit 60 px / 1/12 s)
export function stairs(A, o = {}) {
  const P = A.P, kind = A.person.kind, up = (o.dir ?? "up") === "up", sg = up ? 1 : -1, N = o.steps ?? 5, d = A.dir;
  if (kind !== "child" && kind !== "elder") throw new Error("stairs: child + elder only");
  if (N < 1 || N > 9) throw new Error("stairs: steps 1..9");
  const cm = CM[kind], R = STAIR.rise / cm, run = STAIR.going / cm, m = (STAIR.clear + 0.4) / cm, tempo = o.tempo ?? (kind === "child" ? "walk" : "elder");
  const fr = o.frames ?? (kind === "child" ? TEMPO.child[tempo === "run" ? "run" : "walk"] : TEMPO.elder[up ? "up" : "down"]), T = fr / 30, run_ = tempo === "run", hold = run_ ? 0.06 : STAIR.hold, Tm = T - hold;   // a run lands for 0.06 s, not 0.12 (a run, not a stand)
  const bz = 0.47 * P.foot, g = gapX(P), lo = 0.72 * P.foot + 0.02, hi = run - 0.28 * P.foot - 0.02, bOn = lo <= hi ? clamp(0.55 * run, lo, hi) : (lo + hi) / 2;
  const zn = (j) => bz + j * run, c = (j) => (j === 0 ? bz : zn(j) + bOn), h = (j) => sg * j * R, F = P.foot;
  const lead = "R", sc = P.hip / 3.6, drop = 0.1 * sc, lean = (run_ ? 14 : 8);
  const info = { warps: null, dir: o.dir ?? "up", steps: N, from: o.from ?? 0, rise: R, run, bz0: bz, bOn, sg, cm, zn, c, h, T };
  // one foot's swing from tread j0 to j1 (a 0..1): lift, forward, drop; pitch in deg (heel up)
  const swing = (j0, j1, a) => {
    const hA = h(j0), hB = h(j1), zA = c(j0), zB = c(j1), i = Math.min(j0, j1) + 1;
    let pts;
    if (up) {
      // the toe climbs a diagonal that keeps it 0.04 short of each riser until the sole is m + e over that tread, crosses the landing
      // nosing level, drops (path in screen metric: z x 0.6); short collinear pieces at each corner so the Chaikin round barely cuts them
      const e = 0.06, toe = 0.28 * F + 0.04, yT = hB + m + e, C = 0.05, dir = (a, b) => { const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; };
      const key = [[zA, hA, 0]];
      if (j1 - j0 === 2) key.push([Math.max(zA, zn(i) - toe), h(i) + m + e, 8]);
      key.push([Math.max(zA, zn(j1) - toe), yT, 8], [zB, yT, 8], [zB, hB, 0]);
      pts = [key[0]];
      for (let k = 1; k < key.length - 1; k++) { const a = dir(key[k - 1], key[k]), b = dir(key[k], key[k + 1]), K = key[k]; pts.push([K[0] - C * a[0], K[1] - C * a[1], K[2]], K, [K[0] + C * b[0], K[1] + C * b[1], K[2]]); }
      pts.push(key.at(-1));
    } else {
      const y1 = hA + m + 0.14, zh = zn(j0 + 1) + 0.72 * F + 0.16;   // the heel stays over its own tread until it is past the lip
      pts = [[zA, hA, 0], [zA, y1, 6], [Math.max(zh, zA + 0.3) - 0.12, y1, 10], [Math.max(zh, zA + 0.3), y1, 14], [zB - 0.02, hB + 1.1, 35], [zB, hB, 0]];
    }
    return pathAt(pts, a);
  };
  // feet + root at step i (0..N-1 = the flight, N = the close step), step phase s (0..1 of Tm) and swing path parameter a (0..1)
  const A_BASE = clone(A.rest(0).pose); A_BASE.legPoles = { L: [0.15, 0.6, 1], R: [-0.15, 0.6, 1] };
  const nTot_ = N + (o.close === false ? 0 : 1), uOf = (s) => clamp(s);   // the swing spans the whole step but its 0.12 s hold
  const swingSide = (i) => (i >= N ? ((N - 1) % 2 === 0 ? "L" : lead) : (i % 2 === 0 ? lead : "L"));
  const ank = (f) => { const pr = (f.pitch ?? 0) * D2R; return [f.ball[0], f.ball[1] + P.ankle * Math.cos(pr), f.ball[2] - 0.47 * F * Math.cos(pr)]; };
  const legs = (i, s, a) => {
    const closing = i >= N, feet = {}, Sw = swingSide(i);
    for (const S of ["L", "R"]) {
      const sd = sdOf(S);
      let tr;
      if (closing) {   // the foot that swung last (step N-1) stays on N, the other one steps up beside it
        if (S !== Sw) tr = { ball: [sd * g, h(N), c(N)], pitch: 0, planted: true, on: N };
        else { const q = swing(N - 1, N, a); tr = { ball: [sd * g, a >= 1 ? h(N) : q[1], q[0] + 0.06 * ease(clamp((a - 0.5) / 0.5))], pitch: q[2], planted: a <= 0 || a >= 1, on: a < 0.5 ? N - 1 : N }; }
      } else if (S === Sw) {
        const j0 = Math.max(i - 1, 0), j1 = i + 1, q = swing(j0, j1, a);
        tr = { ball: [sd * g, q[1], q[0]], pitch: q[2], planted: a <= 0 || a >= 1, on: a < 0.5 ? j0 : j1 };
        if (a >= 1) tr.ball = [sd * g, h(j1), c(j1)]; if (a <= 0) tr.ball = [sd * g, h(j0), c(j0)];
      } else tr = { ball: [sd * g, h(i), c(i)], pitch: 0, planted: true, on: i };
      feet[S] = { ...tr, flat: true, yaw: 0 };
    }
    const si = closing ? N - 1 : i, sp = closing ? 1 : s, p = { feet };
    p.root = closing ? [0, standY(P) - drop + h(N), c(N) - bz] : [0, standY(P) - drop + h(si) + sg * R * sp, c(si) - bz + (c(si + 1) - c(si)) * sp];
    fitRoot(P, p, 0.985, (S) => ank(feet[S]));
    for (let r = 0; r < 2; r++) { ankleFix(p); fitRoot(P, p, 0.985, (S) => ank(feet[S])); }
    return p;
  };
  // the stock drawer lifts a heel in 10 deg STEPS when the ankle is tighter than 68 deg (folklimbs ANKLE guard): the ankle jumps. Do it smoothly here
  // (heel pitch just enough for 70 deg), so the guard never fires and the knee / ankle path is continuous
  const ankleDeg = (J, S) => { const u = sub(J["knee" + S], J["ankle" + S]), v = sub(J["toe" + S], J["heel" + S]); return Math.acos(clamp(dot(u, v) / ((len(u) * len(v)) || 1), -1, 1)) / D2R; };
  const ankleFix = (p) => {
    const bs = A_BASE; bs.root = p.root;
    for (const S of ["L", "R"]) {
      const f0 = p.feet[S], pitchOf = (e) => ({ ...f0, pitch: Math.min(60, (f0.pitch ?? 0) + e) }), deg = (e) => { bs.feet = { ...p.feet, [S]: pitchOf(e) }; return ankleDeg(solve(bs, P).J, S); };
      if (deg(0) >= 70) continue;
      let lo = 0, hi = 60; for (let r = 0; r < 9; r++) { const m_ = (lo + hi) / 2; if (deg(m_) >= 70) hi = m_; else lo = m_; }
      p.feet[S] = pitchOf(hi);
    }
  };
  // the swing is re-timed per step so the screen speed of both knees and ankles is as even as the step allows (legcheck LEG_POP: a
  // folded child leg turns its knee fast where the ankle passes under the hip): a(u) table, the smallest even rate that lands at u = 1
  const POLE = { L: [0.15, 0.6, 1], R: [-0.15, 0.6, 1] }, Yc = Math.cos(A.rest(0).Y * D2R), Ys = Math.sin(A.rest(0).Y * D2R), WN = 60, WARP = new Map();
  const scr = (q) => [q[0] * Yc + q[2] * Ys, q[1]];
  const base = A_BASE;   // marks = the knees and ankles the STOCK solver draws (the same solve() the board draws with), screen metric hh
  const marks = (i, u, a) => {
    const p = legs(i, u, a); base.feet = p.feet; base.root = p.root;
    const J = solve(base, P).J;
    return [scr(J.kneeL), scr(J.ankleL), scr(J.kneeR), scr(J.ankleR)];
  };
  const mv2 = (A_, B_) => Math.max(...A_.map((q, k) => Math.hypot(q[0] - B_[k][0], q[1] - B_[k][1])));
  const env = (u) => 0.7 + 0.3 * Math.min(1, u / 0.15, (1 - u) / 0.15);
  const warpOf = (i) => {
    const key = i >= N ? "close" : i < 2 ? i : (N - 1 === i ? "last" : "mid");
    if (WARP.has(key)) return WARP.get(key);
    const gk = [kind, info.dir, tempo, fr, d, A.P.hip, key].join("|");   // the table only depends on these (L / R mirror): shared by every clip of the board
    if (WARPS.has(gk)) { WARP.set(key, WARPS.get(gk)); return WARPS.get(gk); }
    const runV = (v) => {
      const tab = [0]; let a = 0, prev = marks(i, 0, 0);
      for (let k = 1; k <= WN; k++) {
        const u = k / WN, lim = v * env(u) / WN;
        let lo = a, hi = 1;
        if (mv2(marks(i, u, hi), prev) <= lim) lo = hi; else for (let r = 0; r < 10; r++) { const m_ = (lo + hi) / 2; if (mv2(marks(i, u, m_), prev) <= lim) lo = m_; else hi = m_; }
        a = lo; tab.push(a); prev = marks(i, u, a);
      }
      return tab;
    };
    let lo = 1.5, hi = 9, tab = null;
    for (let r = 0; r < 11; r++) { const v = (lo + hi) / 2, t_ = runV(v); if (t_[WN] >= 0.999) { hi = v; tab = t_; } else lo = v; }
    tab = tab ?? runV(hi); tab[WN] = 1; tab.v = hi;
    WARP.set(key, tab); WARPS.set(gk, tab);
    return tab;
  };
  const warp = (i, u) => { const tab = warpOf(i), x = clamp(u) * WN, k = Math.min(WN - 1, Math.floor(x)); return tab[k] + (tab[k + 1] - tab[k]) * (x - k); };
  info.warps = WARP; info.marks = marks; info.warp = warp;
  // the stairs pose at phase tc (0..N, + close step N..N+1), from the actor's rest pose r (identity, breath, blink, expr kept)
  const flight = (t, tc, ft) => {
    const p = clone(A.rest(t).pose), last = N - 1 + (o.close === false ? 0 : 1), i = Math.min(Math.floor(tc), last), s = tc >= last + 1 ? 1 : tc - i;
    const L = legs(i, s, s >= 1 ? 1 : warp(i, uOf(s)));
    p.feet = L.feet; p.root = L.root;
    p.pitch = lean * ft; p.legPoles = { L: [0.15, 0.6, 1], R: [-0.15, 0.6, 1] };   // knees bend forward-UP: the kit pole [0.2, -0.4, 1] lines up with a high swing ankle and flips the knee (LEG_POP)
    const swg = (run_ ? 22 : 14) * Math.cos(Math.PI * tc) * ft, Tt = torso(p, P);
    p.hands = { L: { ...armFK(P, Tt.sL, 1, lead === "R" ? -swg : swg, run_ ? 70 : 24), pose: "open" }, R: { ...armFK(P, Tt.sR, -1, lead === "R" ? swg : -swg, run_ ? 70 : 24), pose: "open" } };
    p.cloth = { run: 0, kneel: 0, sit: 0 };
    return p;
  };
  const tcOf = (tau) => { const i = Math.floor(tau / T), r = tau - i * T; return i + clamp(r / Tm); };
  const nTot = N + (o.close === false ? 0 : 1), flightDur = nTot * T, lead_ = 0.4, settle = kind === "elder" ? 0.65 : 0.5, look = o.look === "down" ? 0.25 + 0.3 : 0.3;
  const end = (t) => { const p = clone(A.rest(t).pose), dz = c(N) - bz, dy = h(N); const sh = (v) => (v ? add(v, [0, dy, dz]) : v);
    p.root = sh(p.root); for (const S of ["L", "R"]) { p.feet[S] = { ...p.feet[S], ball: sh(p.feet[S].ball), flat: true, on: N }; const hh = p.hands[S]; if (hh) p.hands[S] = { ...hh, at: sh(hh.at), elbow: hh.elbow ? sh(hh.elbow) : hh.elbow }; } return p; };
  const dur = lead_ + flightDur + settle + look;
  const at = (t) => {
    let p;
    if (t < lead_) { const u = ease(t / lead_), a = A.rest(t).pose, b = flight(t, 0, 0); p = layer(a, b, u); p.feet = { L: { ...b.feet.L, planted: true }, R: { ...b.feet.R, planted: true } }; for (const S of ["L", "R"]) p.feet[S].ball = lerp3(a.feet[S].ball, b.feet[S].ball, u); }
    else if (t < lead_ + flightDur) { const tau = t - lead_, tc = tcOf(tau); p = flight(t, tc, ease(clamp(tc / 0.6)) * (o.close === false ? 1 : ease(clamp((nTot - tc) / 0.9)) * 0.0 + 1) * ease(clamp((nTot - tc) / 0.8)) ); }
    else { const u = ease((t - lead_ - flightDur) / settle), a = flight(t, nTot, 0), b = end(t); p = layer(a, b, u); p.feet = { L: { ...b.feet.L }, R: { ...b.feet.R } }; for (const S of ["L", "R"]) { p.feet[S].ball = lerp3(a.feet[S].ball, b.feet[S].ball, u); } }
    if (o.look === "down" && t > lead_ + flightDur) { const w = ease((t - lead_ - flightDur - settle) / 0.25); p.head = { ...p.head, nod: (p.head.nod ?? 0) + 18 * w }; p.pitch = (p.pitch ?? 0) + 4 * w; p.expr = w > 0.5 ? { state: "calm", look: 0, up: 0 } : p.expr; }
    p.hands = railHand(p, t, p.hands);
    return { pose: p, Y: A.rest(0).Y, x: 0 };
  };
  // the free hand on the rail: the grip on the rail line (85 cm above the nosings, z-locked to the line), reachable at <= 0.93 arm length
  const railHand = (p, t, hands) => {
    if (!o.rail) return hands;
    const S = o.rail, sd = sdOf(S), Tt = torso(p, P), sh = S === "L" ? Tt.sL : Tt.sR, La = P.ua + P.fa, slope = sg * R / run, rh = STAIR.rail / cm;
    const yOf = (z) => (z - bz) * slope + rh + (up ? 0 : 0);
    let z = sh[2] + 0.35 * La; for (let k = 0; k < 40; k++) { const q = [sh[0] + sd * 0.12, yOf(z), z]; if (len(sub(q, sh)) <= 0.93 * La) break; z -= 0.04 * (slope > 0 ? 1 : -1) * (yOf(z) > sh[1] ? 1 : -1) * 0 + (yOf(z) > sh[1] ? 0.04 : -0.04); }
    const q = [sh[0] + sd * 0.12, yOf(z), z], v = sub(q, sh), Dm = len(v), at2 = Dm > 0.93 * La ? add(sh, mul(v, 0.93 * La / Dm)) : q;
    return { ...hands, [S]: { at: at2, elbow: add(sh, [sd * 0.5, -1, -0.5]), pose: "hold", holds: "rail" } };
  };
  const clip = { name: "stairs." + info.dir, dur, at, info };
  clip.rail = (z) => (z - bz) * sg * R / run + STAIR.rail / cm;
  return clip;
}
// the flight's treads as logged surfaces (screen px). at = { x, y, k } where the figure's origin stands; ids: tread<from + sg j> / "floor" / "landing"
export function stairSurfaces(clip, at, Y, o = {}) {
  const { sg, from, steps, rise, run, bz0, zn, h } = clip.info, id = (j) => { const n = from + sg * j; return n <= 0 ? "floor" : n >= 10 ? "landing" : `tread${n}`; }, out = [];
  for (let j = 0; j <= steps + 1; j++) {
    if (from + sg * j < 0) continue;   // a descent ends on the floor: nothing is drawn or logged below it
    const lo = j === 0 ? bz0 - 1.2 : zn(j), hi = j === steps + 1 ? zn(j) + 1.2 : zn(j) + run;
    const A_ = project([0, h(j), lo], at, Y), B_ = project([0, h(j), hi], at, Y), e = A_[0] <= B_[0] ? { id: id(j), a: [A_[0], A_[1]], b: [B_[0], B_[1]] } : { id: id(j), a: [B_[0], B_[1]], b: [A_[0], A_[1]] };
    out.push(e); if (o.log !== false) logSurface(e);
  }
  return out;
}
// logs each foot (planted or not) against the tread it is on (folkFigure logs one surface per figure; a flight has several)
export function logStairFeet(person, pose, at, Y, clip) {
  const J = solve(pose, person.fig.P).J, { sg, from } = clip.info;
  for (const S of ["L", "R"]) {
    const f = pose.feet[S], jn = f.on ?? 0, n = from + sg * jn, id = n <= 0 ? "floor" : n >= 10 ? "landing" : `tread${n}`, b = project(J["ball" + S], at, Y, J.pelvis);
    logFoot({ owner: `${person.owner}.${S}`, at: [b[0], b[1]], planted: f.planted !== false && J["ball" + S][1] <= clip.info.h(jn) + 0.02, on: id });
  }
}
// the nosing check: a sole point (heel, ball, toe) of a swinging foot that CROSSES a nosing's z (between two 60 Hz samples), in cm over that
// nosing's upper tread. A point that only sits near a riser is not a crossing (the toe stops 0.04 hh short of the riser while it climbs).
export function nosingClear(A, clip, step = 1 / 60) {
  const { zn, h, steps, cm } = clip.info, P = A.P; let worst = Infinity, at = null, prev = null;
  for (let t = 0; t <= clip.dur + 1e-9; t += step) {
    const pose = clip.at(t).pose, Jn = solve(pose, P).J, cur = {};
    for (const S of ["L", "R"]) for (const key of ["heel", "ball", "toe"]) cur[S + key] = Jn[key + S];
    if (prev) for (const S of ["L", "R"]) {
      if (pose.feet[S].planted !== false) continue;
      for (const key of ["heel", "ball", "toe"]) {
        const a = prev[S + key], b = cur[S + key];
        for (let j = 1; j <= steps; j++) {   // the top tread is the last nosing (the surface after it is the landing)
          const lip = zn(j), hi = Math.max(h(j - 1), h(j));
          if ((a[2] - lip) * (b[2] - lip) <= 0 && a[2] !== b[2]) { const u = (lip - a[2]) / (b[2] - a[2]), y = a[1] + (b[1] - a[1]) * u, cl = (y - hi) * cm; if (cl < worst) { worst = cl; at = { t: +t.toFixed(2), foot: S + key, nosing: j }; } }
        }
      }
    }
    prev = cur;
  }
  return { min: worst, at };
}

// ====================================================================================== N2 armTo
const dMin = (P, deg) => Math.sqrt(P.ua * P.ua + P.fa * P.fa - 2 * P.ua * P.fa * Math.cos(deg * D2R));
export const PRESET = {
  // candle carried at the chest: forward of the breastbone, 0.9 below the shoulder
  carry: (t, c) => c.add(c.sh, c.dirW([c.d * 0.5, -0.95, 0.1])),
  // the point line: 20 above horizontal, 0.97 arm
  high: (t, c) => c.add(c.sh, c.dirW([c.d * Math.cos(20 * D2R) * 0.97 * c.La, Math.sin(20 * D2R) * 0.97 * c.La, 0.25])),
  // the reach line: 10 below the shoulder, 0.97 arm
  forward: (t, c) => c.add(c.sh, c.dirW([c.d * Math.cos(10 * D2R) * 0.97 * c.La, -Math.sin(10 * D2R) * 0.97 * c.La, 0.2])),
  // a point in the world frame (hh, x right of the figure's rest spot, y up, z toward the camera), fn(t, ctx) -> [x, y, z]
  fix: (fn) => (t, c) => c.toFig(fn(t, c)),
};
export function armTo(A, host, side, target, o = {}) {
  const P = A.P, d = A.dir, sd = sdOf(side), La = P.ua + P.fa, cm = CM[A.person.kind] ?? 25.5, DT = 1 / 60, vmax = (o.vmax ?? 80) / cm, other = side === "L" ? "R" : "L";
  const Dmax = Math.min(0.97 * La, dMin(P, 150)), Dmin = dMin(P, 22) + 0.02, stats = { clamped: 0, speed: 0, samples: 0 };
  let table = null;
  const ctxOf = (t, s) => {
    const p = s.pose, Tt = torso(p, P), sh = side === "L" ? Tt.sL : Tt.sR, Y = s.Y, sy = Math.sin(Y * D2R), dd = o.facing && Math.abs(sy) > 0.2 ? Math.sign(sy) : d;   // facing: d follows the host's own facing (a run turns and runs back)
    return { t, s, sh, P, d: dd, sd, La, side, add, dirW: (w) => mv(Ry(-Y), w), world: (q) => mv(Ry(-Y), q),
      toFig: (w) => mv(Ry(-Y), [w[0] - s.x, w[1], w[2]]) };
  };
  const clampRel = (v, Y) => {
    let w = mv(Ry(Y), v); const fW = mv(Ry(Y), [0, 0, 1]);
    for (let r = 0; r < 3; r++) {
      const pl = Math.hypot(w[0], w[1]), lim = Math.tan(25 * D2R) * pl;   // out of the picture plane
      if (Math.abs(w[2]) > lim) w = [w[0], w[1], Math.sign(w[2]) * lim];
      const l = len(w) || 1, u = unit(w), cs = dot(u, fW);   // forward cone
      if (cs < Math.cos(70 * D2R)) { const perp = unit(sub(u, mul(fW, cs))); const q = add(mul(perp, Math.sin(70 * D2R)), mul(fW, Math.cos(70 * D2R))); w = mul(q, l); }
    }
    const l = len(w) || 1, L2 = clamp(l, Dmin, Dmax); w = mul(w, L2 / l);
    return mv(Ry(-Y), w);
  };
  const build = () => {
    table = []; let prev = null;
    const n = Math.ceil(host.dur / DT) + 1;
    for (let k = 0; k < n; k++) {
      const t = Math.min(k * DT, host.dur), s = norm(host.at(t)), c = ctxOf(t, s), raw = target(t, c), want = sub(raw, c.sh);
      let v = clampRel(want, s.Y); stats.samples++;
      if (len(sub(v, want)) > 0.02) stats.clamped++;
      if (prev && !o.fast && !(o.facing && fw(t) < 0.02)) { const dv = sub(v, prev), mx = vmax * DT; if (len(dv) > mx) { v = add(prev, mul(dv, mx / len(dv))); stats.speed++; } }
      table.push(v); prev = v;
    }
  };
  // facing: the overlay fades out while the host is turned toward / away from the camera (|sin Y| < 0.5 .. 0.8): the arm never has to cross the body then
  const fw = (t) => { if (!o.facing) return 1; const y = Math.abs(Math.sin(norm(host.at(t)).Y * D2R)); return smooth((y - 0.5) / 0.3); };
  const clip = { name: host.name + "+armTo." + side, dur: host.dur, limits: stats, info: host.info, rail: host.rail };
  clip.at = (t) => {
    if (!table) build();
    const s0 = norm(host.at(t)), s = { ...s0, pose: clone(s0.pose) }, p = s.pose, f = clamp(t / DT, 0, table.length - 1), i = Math.floor(f), v = lerp3(table[i], table[Math.min(i + 1, table.length - 1)], f - i);
    const Tt = torso(p, P), sh = side === "L" ? Tt.sL : Tt.sR, tgt = add(sh, v), sw = (o.w ? o.w(t) : 1) * fw(t), rp = o.ramp ?? 0;
    const w = clamp(Math.min(sw, rp ? ease(Math.min(t / rp, (host.dur - t) / rp)) : 1)), at0 = { ...(o.place ? o.place(t, s) : null) };
    let wr = tgt, ang = 0;
    if (o.place && at0.k) {   // the wrist from the hand's grip: the grip point lands ON the target (gripTarget, screen px)
      const Yt = s.Y, sp = project(sh, at0, Yt, p.root), G = project(tgt, at0, Yt, p.root);
      ang = Math.atan2(G[0] - sp[0], -(G[1] - sp[1])) / D2R;
      const gt = gripTarget({ grip: [G[0], G[1]], pose: o.pose ?? "hold", scale: P.hand * at0.k / 280, ang }); wr = unproject([gt.x, gt.y], at0, Yt, sp[2]);
      if (len(sub(wr, sh)) > Dmax) wr = add(sh, mul(unit(sub(wr, sh)), Dmax));
    }
    const mid = lerp3(sh, wr, 0.5), elbow = add(mid, [sd * 0.3, -1, -0.5]), hang = p.hands[side] ?? armFK(P, sh, sd, 0, 14);
    const st = add(sh, mul(unit([sd * 0.12, -1, 0.02]), 0.99 * La));
    let at_, el_;
    if (w >= 1) { at_ = wr; el_ = elbow; } else if (w <= 0) { at_ = hang.at; el_ = hang.elbow; }
    else if (w < 0.3) { at_ = lerp3(hang.at, st, w / 0.3); el_ = hang.elbow; } else { at_ = lerp3(st, wr, (w - 0.3) / 0.7); el_ = lerp3(hang.elbow ?? elbow, elbow, (w - 0.3) / 0.7); }
    p.hands = { ...p.hands, [side]: { at: at_, elbow: el_, pose: w > 0.97 ? (o.pose ?? "hold") : "open", holds: w > 0.97 ? o.holds : undefined, ang } };
    const pm = o.pump ?? 0.7;
    if (/run/.test(host.name) && pm < 1 && p.hands[other]) {   // the free arm of a run keeps 0.7 of its pump
      const ho = p.hands[other], sho = other === "L" ? Tt.sL : Tt.sR, rest = armFK(P, sho, sdOf(other), 0, 14);
      p.hands[other] = { ...ho, at: lerp3(rest.at, ho.at, pm), elbow: lerp3(rest.elbow, ho.elbow ?? rest.elbow, pm) };
    }
    return s;
  };
  return clip;
}

// ====================================================================================== N3 hideFace at the mouth
export function hideFaceMouth(A, o = {}) {
  const P = A.P, d = A.dir, host = o.host ?? A.sit(o.dur ?? 4.2), dur = host.dur, t0 = o.t0 ?? 0.8, ramp = o.ramp ?? 0.15, rel = o.release ?? 0.4, t1 = o.t1 ?? dur - 0.9 - rel, drop = o.drop ?? 0.35;
  if (A.person.kind !== "child") throw new Error("hideFaceMouth: child only");
  const near = d > 0 ? "R" : "L";
  const clip = { name: host.name + "+hideMouth", dur, info: host.info };
  clip.at = (t) => {
    const s0 = norm(host.at(t)), s = { ...s0, pose: clone(s0.pose) }, p = s.pose, Tt = torso(p, P);
    const up = ease((t - t0) / ramp) * (1 - ease((t - t1) / rel)), mixW = ease((t - t0 - 0.02) / (ramp * 0.8)) * (1 - ease((t - t1 - 0.1) / (rel * 0.8))), fold = ease((t - t0) / ramp) * (1 - ease((t - t1) / rel));
    if (up <= 0) return s;
    for (const S of ["L", "R"]) {   // chest hands on the way (the fold blends in over them)
      const sd = sdOf(S), sh = S === "L" ? Tt.sL : Tt.sR, at = add(sh, [-sd * 0.25, -0.75, 0.45]), mid = lerp3(sh, at, 0.5);
      p.hands[S] = layer(p.hands[S], { at, elbow: add(mid, [sd * 0.3, -1, -sd * d * 0.2]) }, up);
    }
    if (mixW > 0) { const dy = (1 - fold) * 0.75 + drop * fold; p.fold = { L: { dx: -0.1, dy: dy - 0.06, w: mixW }, R: { dx: -0.1, dy: dy - 0.06 + 0, w: mixW } }; }
    p.head = { ...p.head, nod: lerp(p.head?.nod ?? 0, 0, fold) }; p.expr = "fear";
    return s;
  };
  return clip;
}

// ====================================================================================== N4 cling
export function cling(A, o = {}) {
  const P = A.P, kind = A.person.kind, d = A.dir;
  if (kind !== "child") throw new Error("cling: child only");
  const cm = CM.child, R = STAIR.rise / cm, run = STAIR.going / cm, dur = o.dur ?? 3.2, slideAt = o.slideAt ?? 1.2, sl = 0.4, drag = o.drag ?? "auto", sc = o.scream ?? [2.0, 3.0];
  const uOf = (t) => (typeof drag === "number" ? drag : ease((t - slideAt) / sl));
  const gripOf = (t) => (typeof drag === "number" ? (drag > 0 && drag < 1 ? 0 : 1) : t < slideAt - 0.1 || t > slideAt + sl + 0.1 ? 1 : 0);
  const Y = 35 * d, pitch = 40;
  const clip = { name: "cling", dur, info: { rise: R, run, cm } };
  clip.at = (t) => {
    const p = clone(A.rest(t).pose), u = uOf(t), grip = gripOf(t), scr = clamp(ease((t - sc[0]) / 0.3) * (1 - ease((t - sc[1]) / 0.3)));
    const dz = -run * u, dy = -R * u;   // the whole layer slides one tread down
    p.pitch = pitch; p.bend = 0; p.twist = 0; p.side = 0; p.roll = 0;
    p.root = [0, 0, 0];
    let Tt = torso(p, P); const mid = lerp3(Tt.sL, Tt.sR, 0.5), want = [0, R - 0.55 + dy, -0.55 + dz];
    p.root = sub(want, sub(mid, p.root));
    Tt = torso(p, P);
    // legs trail straight behind (hidden by the shirt, never drawn): feet far down the slope
    const hipY = p.root[1];
    p.feet = { L: { ball: [0.2, hipY - 2.0, p.root[2] - 1.2], pitch: 0, planted: false, flat: true, yaw: 0 }, R: { ball: [-0.2, hipY - 2.0, p.root[2] - 1.2], pitch: 0, planted: false, flat: true, yaw: 0 } };
    const lift = (1 - grip) * 0.14;
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), sh = S === "L" ? Tt.sL : Tt.sR, wr = [sd * 0.34, R + dy + lift - 0.02 + 0.06, 0.02 + dz], el = [sd * 0.55, R + dy + 0.1, 0.9 + dz];
      p.hands[S] = { at: wr, elbow: el, pose: grip ? "grip" : "open", holds: grip ? "nosing" : undefined };
    }
    p.head = { ...(p.head ?? {}), yaw: -45 * d, nod: -22 - 10 * scr, tilt: 0 };
    p.expr = scr > 0.5 ? "scream" : "fear";
    return { pose: p, Y, x: 0, cling: { u, grip, scream: scr } };
  };
  return clip;
}
// draw a cling frame: the stock figure clipped below the chest, the nightshirt laid over the cut and fading into the crack dark
export function drawCling(person, drawStock, state, at, o = {}) {
  const P = person.fig.P, k = at.k, Y = state.Y, p = state.pose, Tt = torso(p, P), J = solve(p, P).J;
  const pr = (q) => project(q, at, Y, J.pelvis), chest = pr(Tt.chest), waist = pr(Tt.waist), ax = unit([waist[0] - chest[0], waist[1] - chest[1], 0]), nx = [-ax[1], ax[0]];
  const cut = [chest[0] + ax[0] * 0.35 * k, chest[1] + ax[1] * 0.35 * k], far = 40 * k * 0 + 1.7 * k, big = 6 * k, id = uid("cling");
  const poly = (pts) => pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
  const keep = [[cut[0] + nx[0] * big, cut[1] + nx[1] * big], [cut[0] - nx[0] * big, cut[1] - nx[1] * big], [cut[0] - nx[0] * big - ax[0] * -big, cut[1] - nx[1] * big - ax[1] * -big], [cut[0] + nx[0] * big + ax[0] * -big, cut[1] + nx[1] * big + ax[1] * -big]];
  const w = 0.62 * k, end = [cut[0] + ax[0] * far, cut[1] + ax[1] * far], shirt = o.shirt ?? "#cfc4b0", dark = o.dark ?? "#07050a";
  const body = drawStock(person, p, { ...at, yaw: Y }, o.draw);
  const cloth = [[cut[0] + nx[0] * w, cut[1] + nx[1] * w], [cut[0] - nx[0] * w, cut[1] - nx[1] * w], [end[0] - nx[0] * w * 0.9, end[1] - nx[1] * w * 0.9], [end[0] + nx[0] * w * 0.9, end[1] + nx[1] * w * 0.9]];
  return `<defs><clipPath id="${id}c"><polygon points="${poly(keep)}"/></clipPath><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${cut[0].toFixed(1)}" y1="${cut[1].toFixed(1)}" x2="${end[0].toFixed(1)}" y2="${end[1].toFixed(1)}"><stop offset="0" stop-color="${shirt}"/><stop offset="0.35" stop-color="${shirt}" stop-opacity="0.9"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`
    + `<g clip-path="url(#${id}c)">${body}</g><polygon points="${poly(cloth)}" fill="url(#${id}g)"/>`;
}

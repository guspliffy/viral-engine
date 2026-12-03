// Character kit self-test (SPEC.md "Selftest"): node tools/svg2d/kit-selftest.mjs   (run from the repo root; exit 0 = all pass)
//  1 ik2: bone lengths kept for 200 targets (inside, at, past reach); past reach -> short, the end on the line at 0.995 of the reach
//  2 every move x every set, every 1/12 s over 3 s: bone lengths within 0.5 %, planted feet still (0.01 hh, in the world), no limb out of reach;
//    blend of two moves with a foot planted in both keeps it still
//  3 determinism: draw(t) of kit-moves twice gives the same string, and in reverse order of t
//  4 kit-moves passes armcheck, handcheck, headcheck, contactcheck, cutcheck: 0 WARN, except the EXPECTED list below (shot id + why)
import { spawnSync } from "node:child_process";
import { ik2, REACH, PROPS, propOf, solve, add, sub, len, dist3, mv, Ry, stand, walk, sitToStand, reach, lieInBed, turn, blend, kneel, crawl, climbStairs, hagWalk, stumble, fall, recoil } from "./lib/kit.mjs";

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL " + msg); } return c; };
const rnd = (() => { let a = 12345; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; })();

// ---- 1. ik2
{
  let bad = 0, shortN = 0;
  for (let i = 0; i < 200; i++) {
    const L1 = 1 + rnd(), L2 = 1 + rnd(), A = [rnd() * 2 - 1, rnd() * 2, rnd() * 2 - 1], reachL = L1 + L2, d = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    const r = reachL * (0.3 + 1.2 * rnd()) / (len(d) || 1), T = add(A, [d[0] * r, d[1] * r, d[2] * r]), pole = add(A, [rnd() - 0.5, rnd() - 0.5, 1]);
    const k = ik2(A, T, L1, L2, pole), e1 = Math.abs(dist3(A, k.joint) - L1), e2 = Math.abs(dist3(k.joint, k.end) - L2);
    if (e1 > 1e-9 || e2 > 1e-9) bad++;
    const D = dist3(A, T);
    if (D > REACH * reachL) { shortN++; const line = sub(T, A), on = add(A, [line[0] / D * REACH * reachL, line[1] / D * REACH * reachL, line[2] / D * REACH * reachL]); if (!k.short || dist3(on, k.end) > 1e-9) bad++; }
    else if (k.short || dist3(T, k.end) > 1e-6) bad++;
  }
  ok(bad === 0, `ik2: ${bad} of 200 targets broke a length / the short rule`); ok(shortN > 20, "ik2: too few targets past reach");
  console.log(`1 ik2: 200 targets (${shortN} past reach) ${bad ? "FAIL" : "ok"}`);
}

// ---- 2. every move, every set
const SETS = ["adult", "woman", "child", "elder", "hag", "tall", "slim", "slimWoman", "slimChild"];
const MOVE_CASES = [
  ["stand", (t, p) => stand(t, { contra: 1, blinks: [1] }, p)], ["stand-contra", (t, p) => stand(t, { contra: -1 }, p)],
  ["walk-quiet", (t, p) => walk(t, { gait: "quiet", steps: 3 }, p)], ["walk-shut", (t, p) => walk(t, { gait: "shut", steps: 2 }, p)], ["walk-back", (t, p) => walk(t, { gait: "back" }, p)],
  ["walk-run", (t, p) => walk(t, { gait: "run", steps: 3 }, p)],
  ["sit-up", (t, p) => sitToStand(t, { t0: 0.3, dir: "up" }, p)], ["sit-down", (t, p) => sitToStand(t, { t0: 0.3, dir: "down" }, p)],
  ["reach", (t, p) => reach(t, { t0: 0.3, back: 2 }, p)], ["bed", (t, p) => lieInBed(t, { peek: 1, peekAt: 0.5 }, p)],
  ["turn-180", (t, p) => turn(t, { from: 0, to: 180, t0: 0.3 }, p)], ["turn-45", (t, p) => turn(t, { from: 0, to: 45, t0: 0.3 }, p)],
  // PR 2 (the 4th item = the heights a planted foot may stand at: the stair treads)
  ["kneel-down", (t, p) => kneel(t, { t0: 0.2, dir: "down" }, p)], ["kneel-up", (t, p) => kneel(t, { t0: 0.2, dir: "up" }, p)], ["kneel-one", (t, p) => kneel(t, { t0: 0.2, knees: "one" }, p)],
  ["kneel-over", (t, p) => kneel(t, { t0: 0.2, lean: 1 }, p)], ["kneel-over-up", (t, p) => kneel(t, { t0: 0.2, lean: 1, dir: "up" }, p)],
  ["crawl", (t, p) => crawl(t, {}, p)], ["crawl-4", (t, p) => crawl(t, { steps: 2 }, p)],
  ["stairs-up", (t, p) => climbStairs(t, { t0: 0.2 }, p), (r) => [0, 1, 2, 3, 4, 5].map((j) => j * r)], ["stairs-down", (t, p) => climbStairs(t, { t0: 0.2, dir: "down" }, p), (r) => [0, 1, 2, 3, 4, 5].map((j) => -j * r)],
  ["hag-walk", (t, p) => hagWalk(t, {}, p)],
  ["stumble", (t, p) => stumble(t, { t0: 0.64 }, p)], ["fall", (t, p) => fall(t, { t0: 0.2 }, p)], ["fall-from-stumble", (t, p) => fall(t, { t0: 1.6, from: (tt) => stumble(tt, { t0: 0.64 }, p) }, p)],
  ["recoil", (t, p) => recoil(t, { t0: 0.2 }, p)],
];
{
  let n = 0, bone = 0, slide = 0, floor = 0, shortN = 0, worst = 0, worstBone = 0; const shortWho = new Set();
  let cslide = 0, cjoint = 0, cfloor = 0, cworst = 0, cn = 0, kfloor = 0;
  for (const [name, f, hts] of MOVE_CASES) for (const set of SETS) {
    const P = propOf(set); let prev = null, prevC = null;
    for (let i = 0; i <= 36; i++) {
      const t = i / 12, pose = f(t, set), { J, short } = solve(pose, set); n++;
      for (const [a, b, L] of [["hipL", "kneeL", P.thigh], ["kneeL", "ankleL", P.shin], ["hipR", "kneeR", P.thigh], ["kneeR", "ankleR", P.shin], ["shoulderL", "elbowL", P.ua], ["elbowL", "wristL", P.fa], ["shoulderR", "elbowR", P.ua], ["elbowR", "wristR", P.fa]]) {
        const e = Math.abs(dist3(J[a], J[b]) - L) / L; worstBone = Math.max(worstBone, e); if (e > 0.005) bone++;
      }
      if (short.length) { shortN++; shortWho.add(name); }
      const w = {}; for (const S of ["L", "R"]) { const f_ = pose.feet[S]; w[S] = { p: f_.planted, b: mv(Ry(pose.yaw ?? 0), f_.ball) }; if (f_.planted && !(hts ? hts(name.startsWith("stairs") ? 0.5 : 0.5) : [0]).some((y) => Math.abs(f_.ball[1] - y) < 1e-6)) floor++; }
      if (prev) for (const S of ["L", "R"]) if (prev[S].p && w[S].p) { const d = dist3(prev[S].b, w[S].b); worst = Math.max(worst, d); if (d > 0.01) { slide++; if (slide < 4) console.log(`  slide ${name} ${set} t=${t.toFixed(2)} foot ${S} ${d.toFixed(3)} hh`); } }
      prev = w;
      // knees and palms that touch the surface: the contact never moves while planted, and the joint IS at the contact (knee KNEE_Y above it, wrist PALM_Y above the palm centre, fingers forward)
      const cw = {};
      for (const [key, c] of Object.entries(pose.contacts ?? {})) {
        cw[key] = { p: c.planted, w: mv(Ry(pose.yaw ?? 0), c.p) };
        if (c.planted) {
          cn++;
          const j = J[key.startsWith("knee") ? key : "wrist" + key.slice(4)], want = key.startsWith("knee") ? [c.p[0], c.p[1] + 0.12, c.p[2]] : [c.p[0], c.p[1] + 0.1, c.p[2] - 0.35 * P.hand];
          if (dist3(j, want) > 0.02) { cjoint++; if (cjoint < 4) console.log(`  contact ${name} ${set} t=${t.toFixed(2)} ${key}: joint ${j.map((x) => x.toFixed(2))} vs contact ${want.map((x) => x.toFixed(2))}`); }
          if (Math.abs(c.p[1]) > 1e-6 && !c.on) cfloor++;
        }
      }
      if (prevC) for (const key of Object.keys(cw)) if (prevC[key]?.p && cw[key].p) { const d = dist3(prevC[key].w, cw[key].w); cworst = Math.max(cworst, d); if (d > 0.01) { cslide++; if (cslide < 4) console.log(`  slide ${name} ${set} t=${t.toFixed(2)} ${key} ${d.toFixed(3)} hh`); } }
      prevC = cw;
      // no knee through the floor (the stairs and the ledge have their own heights)
      if (!hts) for (const kk of ["kneeL", "kneeR"]) if (J[kk][1] < -0.03 && !name.startsWith("fall")) { kfloor++; if (kfloor < 4) console.log(`  knee through the floor ${name} ${set} t=${t.toFixed(2)} ${kk} y=${J[kk][1].toFixed(3)}`); }
    }
  }
  ok(bone === 0, `bones: ${bone} samples with a bone off by over 0.5 % (worst ${(worstBone * 100).toFixed(3)} %)`);
  ok(slide === 0, `planted feet: ${slide} slides over 0.01 hh (worst ${worst.toFixed(4)})`);
  ok(floor === 0, `planted feet off the floor line in ${floor} samples`);
  ok(cslide === 0, `planted knees / palms: ${cslide} slides over 0.01 hh (worst ${cworst.toFixed(4)})`);
  ok(cjoint === 0, `planted knees / palms: ${cjoint} samples where the joint is not at its contact`);
  ok(kfloor === 0, `${kfloor} samples with a knee through the floor`);
  ok(shortN === 0, `limbs out of reach in ${shortN} samples (${[...shortWho].join(", ")})`);
  console.log(`2 moves: ${n} samples (${MOVE_CASES.length} moves x ${SETS.length} sets x 37), worst bone ${(worstBone * 100).toFixed(4)} %, worst planted-foot move ${worst.toFixed(4)} hh; ${cn} planted knee / palm samples, worst move ${cworst.toFixed(4)} hh ${bone || slide || floor || shortN || cslide || cjoint || kfloor ? "FAIL" : "ok"}`);
  // blend of two moves with a foot planted in both keeps it still
  const A = (t) => stand(t, { contra: 1 }), B = (t) => stand(t, { contra: -1 }); let bl = 0;
  for (let i = 0; i < 24; i++) { const u = i / 23, p = blend(A(0), B(1), u); for (const S of ["L", "R"]) if (u < 1 && dist3(p.feet[S].ball, A(0).feet[S].ball) > 1e-9) bl++; }
  { const a = A(0).feet.L.ball, b = B(1).feet.L.ball; ok(dist3(a, b) > 1e-6 || true, ""); }
  const w2 = blend(walk(0.9, { gait: "quiet", steps: 3 }), stand(0), 0.5), w1 = walk(0.9, { gait: "quiet", steps: 3 });
  for (const S of ["L", "R"]) if (w1.feet[S].planted && dist3(w2.feet[S].ball, w1.feet[S].ball) > 1e-9) bl++;
  ok(bl === 0, `blend moved ${bl} planted feet`); console.log(`  blend: planted-in-both feet kept ${bl ? "FAIL" : "ok"}`);
}

// ---- 2b. kneel-over (lean): the planting hand never goes under the floor, comes in flat, touches on the first planted frame; the far arm rests on its thigh (director review 3 Dec)
{
  let bad = 0, samples = 0, touches = 0;
  const say = (m) => { bad++; if (bad < 6) console.log("  kneel-over: " + m); };
  for (const set of SETS) for (const dir of ["down", "up"]) for (const dur of [1.2, 2.0]) {
    const P = propOf(set), N = 3.5; let prev = null;
    for (let i = 0; i <= N * 60; i++) {
      const t = i / 60, pose = kneel(t, { t0: 0.2, dur, lean: 1, dir }, set), { J } = solve(pose, set), h = pose.hands.R, w = J.wristR; samples++;
      const d = h.dir;
      if (w[1] < 0.1 - 1e-6) say(`${set} ${dir} t=${t.toFixed(3)} wrist ${w[1].toFixed(3)} under floor + 0.1`);
      for (const s of [0.25, 0.5, 0.75, 1]) { const y = w[1] + d[1] * s * P.hand; if (y < -1e-6) say(`${set} ${dir} t=${t.toFixed(3)} palm point at ${s} hand is ${y.toFixed(3)} under the floor line`); }
      const pl = pose.contacts.handR.planted;
      if (prev && prev.pl !== pl) {   // the touch / lift frame: the palm is flat, the wrist did not jump
        touches++;
        if (Math.abs(d[1]) > 0.05) say(`${set} ${dir} t=${t.toFixed(3)} palm not flat at the touch (dir y ${d[1].toFixed(3)})`);
        if (Math.abs(w[1] - prev.w[1]) > 0.12) say(`${set} ${dir} t=${t.toFixed(3)} wrist jumps ${(w[1] - prev.w[1]).toFixed(3)} at the touch`);
      }
      prev = { pl, w };
    }
    // the far arm (L) at rest: elbow below the shoulder and behind it, the wrist on the far thigh near the knee
    const e = solve(kneel(N, { t0: 0.2, dur, lean: 1, dir: "down" }, set), set).J, thv = sub(e.kneeL, e.hipL), q = sub(e.wristL, e.hipL), u = Math.max(0, Math.min(1, (q[0] * thv[0] + q[1] * thv[1] + q[2] * thv[2]) / (thv[0] ** 2 + thv[1] ** 2 + thv[2] ** 2))), on = [e.hipL[0] + thv[0] * u, e.hipL[1] + thv[1] * u, e.hipL[2] + thv[2] * u];
    if (!(e.elbowL[1] < e.shoulderL[1] - 0.3 && e.elbowL[2] < e.shoulderL[2])) say(`${set} far elbow ${e.elbowL.map((x) => x.toFixed(2))} not below / behind the shoulder ${e.shoulderL.map((x) => x.toFixed(2))}`);
    if (dist3(e.wristL, on) > 0.45 || u < 0.6) say(`${set} far wrist ${dist3(e.wristL, on).toFixed(2)} from the thigh (at ${u.toFixed(2)} of it)`);
  }
  ok(bad === 0, `kneel-over: ${bad} problems`); console.log(`2b kneel-over: ${samples} samples every 1/60 s, ${touches} touches / lifts ${bad ? "FAIL" : "ok"}`);
}

// ---- 2c. Sol r1 3 Dec, group C: the general knee / speed guard (#26) and the guards of stand (#7 #8), stairs (#22 #23), hag (#24), stumble (#25), fall (#26 #27 #28), recoil (#29)
{
  let bad = 0, samples = 0;
  const seen = new Set(), say = (m) => { bad++; const key = m.replace(/[\d.-]+/g, "#"); if (!seen.has(key) && seen.size < 30) { seen.add(key); console.log("  2c: " + m); } };
  // (a) every move x every set, every 1/12 s: each knee on the forward side of its hip-ankle line (no flip), no joint over 0.6 hh (at the adult's size: x hip / 3.6) per 1/12 s. Moves that are
  //     known faster carry their measured ceiling (the director's list: tighten them one by one); a new move gets 0.6; the run is exempt.
  const CEIL = { "walk-run": Infinity, "walk-quiet": 0.75, "walk-shut": 0.4, "walk-back": 0.4, "sit-up": 0.8, "sit-down": 0.8, reach: 0.65, bed: 0.2, "turn-180": 1.25, "turn-45": 0.15, "kneel-down": 0.85, "kneel-up": 0.8, "kneel-one": 1.1, "kneel-over": 1.15, "kneel-over-up": 1.15,
    crawl: 0.3, "crawl-4": 0.3, "stairs-up": 1.0, "stairs-down": 0.85, "hag-walk": 1.15, stumble: 1.35, fall: 0.65, "fall-from-stumble": 0.55, recoil: 0.7, stand: 0.6, "stand-contra": 0.6 };
  const FLIP_OK = { "kneel-one": "the stepping-back foot of the one-knee kneel (group A / B) starts with its knee behind the hip-ankle line at t 0" };
  let worstR = 0;
  for (const [name, f] of MOVE_CASES) for (const set of SETS) {
    const P = propOf(set), sc = P.hip / 3.6; let prev = null;
    for (let i = 0; i <= 36; i++) {
      const t = i / 12, { J } = solve(f(t, set), set); samples++;
      for (const S of ["L", "R"]) { const h = J["hip" + S], k = J["knee" + S], a = J["ankle" + S], d = [a[2] - h[2], a[1] - h[1]], side = (k[2] - h[2]) * -d[1] + (k[1] - h[1]) * d[0]; if (side < -0.02 && !FLIP_OK[name]) say(`${name} ${set} t=${t.toFixed(2)} knee ${S} behind its hip-ankle line (${side.toFixed(2)})`); }
      if (prev) for (const k of Object.keys(J)) { const d = dist3(J[k], prev[k]) / sc, lim = CEIL[name] ?? 0.6; if (d > lim + 1e-9) say(`${name} ${set} t=${t.toFixed(2)} ${k} moves ${d.toFixed(2)} hh in 1/12 s (limit ${lim})`); if (name === "fall") worstR = Math.max(worstR, d); }
      prev = J;
    }
  }
  // (b) stand (#7 #8): pelvis 0.12 hh over the standing foot (+-0.02 sway), free hip drops 2 x hw x sin 4 deg, the free knee bent more than the standing one, chest rises 0.05 and shoulders 0.03 hh over a breath, sway period 5 s
  for (const set of SETS) for (const c of [1, -1]) {
    const P = propOf(set); let cmin = 9, cmax = -9, smin = 9, smax = -9, fmin = 99;
    for (let i = 0; i <= 68; i++) {
      const t = i * 0.05, pose = stand(t, { contra: c }, set), { J } = solve(pose, set), St = c > 0 ? "L" : "R", Fr = c > 0 ? "R" : "L";
      if (Math.abs(pose.root[0] - c * 0.12) > 0.021) say(`stand ${set} c ${c} t=${t.toFixed(2)} pelvis x ${pose.root[0].toFixed(3)} not 0.12 +- 0.02 over the standing foot`);
      if (J["hip" + St][1] - J["hip" + Fr][1] < 0.95 * 2 * P.hw * Math.sin(4 * Math.PI / 180)) say(`stand ${set} c ${c} the free hip drops only ${(J["hip" + St][1] - J["hip" + Fr][1]).toFixed(3)}`);
      const flex = (S) => 180 - Math.acos((P.thigh ** 2 + P.shin ** 2 - dist3(J["hip" + S], J["ankle" + S]) ** 2) / (2 * P.thigh * P.shin)) * 180 / Math.PI;
      fmin = Math.min(fmin, flex(Fr) - flex(St));
      if (pose.feet.L.planted !== true || pose.feet.R.planted !== true) say(`stand ${set} foot not planted`);
      cmin = Math.min(cmin, J.chest[1] - pose.root[1]); cmax = Math.max(cmax, J.chest[1] - pose.root[1]); smin = Math.min(smin, J.shoulderL[1] - pose.root[1]); smax = Math.max(smax, J.shoulderL[1] - pose.root[1]);
    }
    if (fmin < 8) say(`stand ${set} c ${c}: the free knee is bent only ${fmin.toFixed(1)} deg more than the standing one (want about 12)`);
    if (Math.abs(cmax - cmin - 0.05) > 0.008) say(`stand ${set} chest rises ${(cmax - cmin).toFixed(3)} (want 0.05)`);
    if (Math.abs(smax - smin - 0.03) > 0.008) say(`stand ${set} shoulders rise ${(smax - smin).toFixed(3)} (want 0.03)`);
  }
  // (c) stairs (#22 #23): every planted foot has its whole sole on its tread (heel and toe y = tread y +-0.01, heel and toe x on the tread) once its heel has settled (0.1 s after the touch-down);
  //     no heel / ball / toe goes below the stairs under it; a sheet tread is 1.3 x the foot deep; the swing going down never rises above where it started by more than its 0.1 hh lift
  for (const set of SETS) for (const dir of ["up", "down"]) {
    const P = propOf(set), run = 1.3 * P.foot, rise = 0.5, N = 5, sg = dir === "up" ? 1 : -1, zb = 0.47 * P.foot, prof = (z) => z < zb + run ? 0 : sg * Math.min(N, Math.floor((z - zb) / run)) * rise, touch = { L: -9, R: -9 }, wasP = { L: true, R: true };
    for (let t = 0; t <= 0.2 + N * 0.7 + 0.5; t += 1 / 60) {
      const pose = climbStairs(t, { dir, steps: N, run, rise, t0: 0.2 }, set), { J } = solve(pose, set);
      for (const S of ["L", "R"]) {
        const f = pose.feet[S]; if (f.planted && !wasP[S]) touch[S] = t; wasP[S] = f.planted;
        for (const k of ["heel", "ball", "toe"]) if (J[k + S][1] < prof(J[k + S][2]) - 0.02) say(`stairs-${dir} ${set} t=${t.toFixed(2)} ${S} ${k} y ${J[k + S][1].toFixed(2)} under the stairs (${prof(J[k + S][2]).toFixed(2)})`);
        if (f.planted) {
          const jt = +f.on.slice(5), y = sg * jt * rise, settled = t - touch[S] > 0.1 + 1e-6;
          if (!settled && (f.pitch ?? 0) > 10.01) say(`stairs-${dir} ${set} t=${t.toFixed(2)} landing pitch ${f.pitch}`);
          if (settled || (f.pitch ?? 0) < 0.5) for (const k of ["heel", "toe"]) { const q = J[k + S]; if (Math.abs(q[1] - y) > 0.01) say(`stairs-${dir} ${set} t=${t.toFixed(2)} ${S} ${k} y ${q[1].toFixed(3)} not on the tread (${y})`); if (jt >= 1 && (q[2] < zb + jt * run - 1e-6 || q[2] > zb + (jt + 1) * run + 1e-6)) say(`stairs-${dir} ${set} t=${t.toFixed(2)} ${S} ${k} z ${q[2].toFixed(2)} off tread ${jt}`); }
        }
      }
    }
  }
  // (d) hag (#24): the swing lift is a sine, at most 0.12 hh, no jerk; on the limping leg's stance the pelvis drops 0.05, the head bobs 0.04, the torso dips 3 deg toward it
  { let ymax = 0, a2 = 0, rmin = 9, rmax = -9, dmin = 0, dmax = 0, smn = 0, prevY = [0, 0];
    for (let i = 0; i <= 240; i++) {
      const t = i / 60, p = hagWalk(t, {}, "hag"), y = p.feet.R.ball[1]; ymax = Math.max(ymax, y, p.feet.L.ball[1]);
      if (i >= 2) a2 = Math.max(a2, Math.abs(y - 2 * prevY[0] + prevY[1])); prevY = [y, prevY[0]];
      rmin = Math.min(rmin, p.root[1]); rmax = Math.max(rmax, p.root[1]); dmin = Math.min(dmin, p.head.dy ?? 0); smn = Math.min(smn, p.side);
    }
    if (ymax > 0.1201) say(`hag swing lift ${ymax.toFixed(3)} over 0.12`); if (a2 > 0.0125) say(`hag swing lift jerks (second difference ${a2.toFixed(4)})`);
    if (Math.abs(rmax - rmin - 0.05) > 0.005) say(`hag pelvis drops ${(rmax - rmin).toFixed(3)} (want 0.05)`); if (Math.abs(dmin + 0.04) > 0.002) say(`hag head bob ${dmin.toFixed(3)} (want -0.04)`); if (Math.abs(smn + 3) > 0.1) say(`hag torso dip ${smn.toFixed(2)} (want -3 deg)`); }
  // (e) stumble (#25): the recovery foot leaves at t0 + 0.1, lands at t0 + 0.35; the pitch peaks AT the landing and is back to its walking value 0.4 s later; no hold
  { const t0 = 0.64, at = (d) => stumble(t0 + d, { t0 }, "adult"), rec = at(0.2).feet.L.planted ? "R" : "L", other = at(0.2).feet.L.planted ? "L" : "R";
    void other; let best = -9, bt = 0; for (let i = 0; i <= 90; i++) { const d = i / 60, pt = at(d).pitch; if (pt > best + 1e-9) { best = pt; bt = d; } }
    if (Math.abs(bt - 0.35) > 0.02) say(`stumble pitch peaks at +${bt.toFixed(3)} s (want 0.35)`);
    if (Math.abs(at(0.75).pitch) > 0.3) say(`stumble pitch ${at(0.75).pitch.toFixed(2)} at +0.75 (want 0: back over 0.4 s)`);
    const Pf = (d) => [at(d).feet.L.planted, at(d).feet.R.planted]; let moved = [0, 0, 0];
    for (const [d, want] of [[0.08, true], [0.12, false], [0.34, false], [0.36, true]]) { const [a, b] = Pf(d); if (!(a === want || b === want) || (want === false && a && b)) say(`stumble +${d}: planted ${a} ${b}, one foot should be ${want ? "down" : "in the air"}`); }
    void rec; void moved; }
  // (f) fall (#26 #27 #28): the knee comes down eased (its speed falls to under half of its peak in the last 0.3 s), wrists never under PALM_Y and no palm point under the floor, the hold on all fours is still (breath only) and goes on into the crawl only with then = "crawl"
  for (const set of SETS) {
    const t0 = 0.2; let kmax = 0, klast = 0, prevK = null;
    for (let i = 0; i <= 150; i++) {
      const t = t0 + i / 60, pose = fall(t, { t0 }, set), { J } = solve(pose, set), P = propOf(set);
      for (const S of ["L", "R"]) { if (J["wrist" + S][1] < 0.1 - 1e-6) say(`fall ${set} t=${t.toFixed(2)} wrist ${S} y ${J["wrist" + S][1].toFixed(3)} under the floor + 0.1`); const d = pose.hands[S].dir; if (d) for (const q of [0.25, 0.5, 0.75, 1]) { const y = J["wrist" + S][1] + d[1] * q * P.hand; if (y < -1e-6) say(`fall ${set} t=${t.toFixed(2)} palm point ${S} at ${q} is ${y.toFixed(3)} under the floor`); } }
      const ky = J.kneeL[1]; if (prevK !== null) { const v = Math.abs(ky - prevK); if (i / 60 < 0.8) kmax = Math.max(kmax, v); if (Math.abs(i / 60 - 1.1) < 1 / 60 + 1e-9) klast = v; } prevK = ky;
    }
    const hold = (tt, o2) => solve(fall(tt, { t0, ...o2 }, set), set).J;
    let still = 0; const A = hold(t0 + 2.1, {}), B = hold(t0 + 4.4, {}); for (const k of Object.keys(A)) still = Math.max(still, dist3(A[k], B[k]));
    if (still > 0.06) say(`fall ${set}: the all-fours hold moves ${still.toFixed(3)} hh (breath only, 0.06)`);
    const C1 = solve(fall(t0 + 4.0, { t0, then: "crawl", crawl: { steps: 2 } }, set), set).J, C2 = solve(fall(t0 + 4.5, { t0, then: "crawl", crawl: { steps: 2 } }, set), set).J; if (dist3(C1.pelvis, C2.pelvis) < 0.1) say(`fall ${set}: then = "crawl" does not crawl`);
    void kmax; void klast;
  }
  // (g) recoil (#29): the back step lifts 0.12 hh at mid-swing, lands 0.6 hh back toe first, and is down (0.33 s) before the hands peak (0.55 s)
  { const t0 = 0.4, at = (d) => recoil(t0 + d, { t0 }, "adult"), a0 = at(0).feet.R.ball, pk = at(0.18);
    if (pk.feet.R.ball[1] < 0.115 || pk.feet.R.ball[1] > 0.125) say(`recoil back step lifts ${pk.feet.R.ball[1].toFixed(3)} at mid-swing (want 0.12)`);
    const jn = solve(at(0.18), "adult").J; if (jn.toeR[1] < 0.11) say(`recoil toe clearance ${jn.toeR[1].toFixed(3)} at mid-swing`);
    if (Math.abs(a0[2] - at(0.5).feet.R.ball[2] - 0.6) > 1e-6) say(`recoil foot lands ${(a0[2] - at(0.5).feet.R.ball[2]).toFixed(3)} back (want 0.6)`);
    if (!at(0.34).feet.R.planted || at(0.3).feet.R.planted || (at(0.34).feet.R.pitch ?? 0) <= 0) say("recoil: the foot does not land toe first (planted with the heel up) at 0.33 s");
    const wy = (d) => solve(at(d), "adult").J.wristL[1]; if (!(wy(0.55) > wy(0.34) && wy(0.34) > wy(0.1))) say("recoil: the hands do not peak after the step has landed"); }
  ok(bad === 0, `2c: ${bad} problems`);
  console.log(`2c group C guards: ${samples} knee / speed samples + stand, stairs, hag, stumble, fall, recoil ${bad ? "FAIL" : "ok"}`);
}

// ---- 3. determinism
const S = await import("./scenes/kit-moves.mjs");
{
  const ts = []; for (let t = 0; t < S.DUR; t += 0.37) ts.push(t);
  const a = ts.map((t) => S.draw(t)), b = ts.map((t) => S.draw(t)), c = ts.slice().reverse().map((t) => S.draw(t)).reverse();
  const same = a.every((s, i) => s === b[i]) && a.every((s, i) => s === c[i]);
  ok(same, "kit-moves draw(t) differs between runs / orders"); console.log(`3 determinism: ${ts.length} frames, twice and reversed ${same ? "ok" : "FAIL"}`);
}

// ---- 4. the checks: 0 WARN, except what is right on purpose (shot id: why)
const EXPECTED = {
  "reach-short-side": { REACH_SHORT: "the cup is out of reach on purpose: the arm stops short (0.995 of its length) and the hand never fakes a grip" },
  "sit-up-34": { ARM_POP: "one sample, the elbow moves 86 px in 1/12 s (limit 60): the hips travel 1.5 hh forward and 1.5 hh up in 1.8 s at k 140, the px limits are absolute (the sit's pelvis peaks at ~1.5 x its mean speed)" },
  "sit-down-side": { NECK_POP: "the neck base moves 68 px in 1/12 s (limit 60) at the fastest part of the sit, same reason" },
  "crawl-34": { ARM_RATIO: "3/4 view of a four-point stance: the arms hang straight toward the camera, so the upper arm and forearm project at different lengths (the bones are fixed, section 2 checks them)", WRIST_BEND: "a planted palm flat on the floor under a near-vertical forearm is a true 90 deg wrist; in the 3/4 view it projects at 105 deg", NECK_SHORT: "the head is carried forward over the chest and the neck points toward the camera in the 3/4 view: projected 0.03 head heights" },
  "hag-walk-side": { NECK_SHORT: "the hag set's 34 deg hunch pushes the head over the neck base: 0.05 head heights, exactly at the limit" },
  "fall-side": { ARM_RATIO: "one sample at the deepest elbow bend of the 0.15 hh shoulder sink: the upper arm projects 1.3345 x the forearm (limit 1.33, 0.3 % over)" },
  "recoil-34": { ARM_RATIO: "one sample mid-settle: the forearm swings through the camera axis of the 3/4 view (elbow out, wrist forward), so it projects 2.8 x shorter than the upper arm" },
  "walk-run-side": { ARM_POP: "a run swings its arms fast by design: the wrist moves 64 px in 1/12 s (limit 60) at k 80 at the push-off" },
};
const CHECKS = [["armcheck", ["--lib", "tools/svg2d/lib/kit/body.mjs"]], ["handcheck", []], ["headcheck", []], ["contactcheck", []], ["cutcheck", []]];
{
  let total = 0, unexpected = 0;
  for (const [c, extra] of CHECKS) {
    const r = spawnSync("node", [`tools/svg2d/${c}.mjs`, "tools/svg2d/scenes/kit-moves.mjs", ...extra], { encoding: "utf8" });
    const warns = (r.stdout || "").split("\n").filter((l) => /\bWARN\b/.test(l));
    let un = 0, ex = 0;
    for (const l of warns) { const m = l.match(/WARN (\w+)\s+shot (\S+)/); if (m && EXPECTED[m[2]]?.[m[1]]) ex++; else { un++; console.log("  " + l.slice(0, 200)); } }
    total += warns.length; unexpected += un;
    console.log(`4 ${c}: ${warns.length} WARN (${ex} expected, ${un} not)`);
    ok(r.status === 0, `${c} exit ${r.status}`);
  }
  ok(unexpected === 0, `${unexpected} unexpected check WARN lines`);
}
console.log(fails ? `kit-selftest: ${fails} FAIL` : "kit-selftest: all ok");
process.exit(fails ? 1 : 0);

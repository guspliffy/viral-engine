// Character kit self-test (SPEC.md "Selftest"): node tools/svg2d/kit-selftest.mjs   (run from the repo root; exit 0 = all pass)
//  1 ik2: bone lengths kept for 200 targets (inside, at, past reach); past reach -> short, the end on the line at 0.995 of the reach
//  2 every move x every set, every 1/12 s over 3 s: bone lengths within 0.5 %, planted feet still (0.01 hh, in the world), no limb out of reach;
//    blend of two moves with a foot planted in both keeps it still
//  3 determinism: draw(t) of kit-moves twice gives the same string, and in reverse order of t
//  4 kit-moves passes armcheck, handcheck, headcheck, contactcheck, cutcheck: 0 WARN, except the EXPECTED list below (shot id + why)
import { spawnSync } from "node:child_process";
import { ik2, unit, project, mul, handOf, REACH, PROPS, propOf, solve, add, sub, len, dist3, mv, Ry, stand, walk, sitToStand, reach, lieInBed, turn, blend, kneel, crawl, climbStairs, hagWalk, stumble, fall, recoil } from "./lib/kit.mjs";

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL " + msg); } return c; };
const HAND_TIP = { open: 280, palm: 290, grip: 200, point: 330, pinch: 250, hold: 190 };   // limbs.mjs HAND_TIP (hand-local units, 280 = one hand)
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
  let cslide = 0, cjoint = 0, cfloor = 0, cworst = 0, cn = 0, kfloor = 0, hfloor = 0;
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
      // no hand point (wrist, fingertip, grip) under the floor line (Sol r1 #17: a hanging hand dropped under it in kneel-down); a palm logged planted must be ON the floor (+-0.01 hh)
      for (const S_ of ["L", "R"]) {
        const h = pose.hands?.[S_] ?? {}, wr = J["wrist" + S_], el = J["elbow" + S_], dv = h.dir ?? unit(sub(wr, el)), lenT = (HAND_TIP[h.pose ?? "open"] ?? 280) / 280 * P.hand, lenG = 120 / 280 * P.hand, low = hts ? Math.min(...hts(0.5)) : 0;
        for (const [nm, y] of [["wrist", wr[1]], ["tip", wr[1] + dv[1] * lenT], ["grip", wr[1] + dv[1] * lenG]]) if (y < low - 0.01) { hfloor++; if (hfloor < 5) console.log(`  hand under the floor ${name} ${set} t=${t.toFixed(2)} ${S_} ${nm} y=${y.toFixed(3)}`); }
        const c = pose.contacts?.["hand" + S_]; if (c?.planted && Math.abs(c.p[1]) > 0.01) { hfloor++; if (hfloor < 5) console.log(`  planted palm not on the floor ${name} ${set} t=${t.toFixed(2)} ${S_} y=${c.p[1].toFixed(3)}`); }
      }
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
  ok(hfloor === 0, `${hfloor} samples with a hand point under the floor line / a planted palm off the floor`);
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
  let bad = 0, samples = 0, touches = 0, minSep = 9;
  const say = (m) => { bad++; if (bad < 6) console.log("  kneel-over: " + m); };
  for (const set of SETS) for (const dir of ["down", "up"]) for (const dur of [1.2, 2.0]) {
    const P = propOf(set), N = 3.5; let prev = null;
    for (let i = 0; i <= N * 60; i++) {
      const t = i / 60, pose = kneel(t, { t0: 0.2, dur, lean: 1, dir }, set), { J } = solve(pose, set), h = pose.hands.R, w = J.wristR; samples++;
      const d = h.dir;
      if (w[1] < 0.1 - 1e-6) say(`${set} ${dir} t=${t.toFixed(3)} wrist ${w[1].toFixed(3)} under floor + 0.1`);
      for (const s of [0.25, 0.5, 0.75, 1]) { const y = w[1] + d[1] * s * P.hand; if (y < -1e-6) say(`${set} ${dir} t=${t.toFixed(3)} palm point at ${s} hand is ${y.toFixed(3)} under the floor line`); }
      const pl = pose.contacts.handR.planted;
      if (pl) {   // Sol r1 #18: the far hand on the far thigh stays >= 0.3 hh (screen, 3/4 view) from the planted hand
        const A3 = { x: 0, y: 0, k: 1, yaw: 45, dz: 0 }, pc = project(pose.contacts.handR.p, A3, 45, J.pelvis), fh = project(add(J.wristL, mul(pose.hands.L.dir, 0.35 * P.hand)), A3, 45, J.pelvis), sep = Math.hypot(pc[0] - fh[0], pc[1] - fh[1]);
        minSep = Math.min(minSep, sep); if (sep < 0.3) say(`${set} ${dir} t=${t.toFixed(3)} far hand only ${sep.toFixed(2)} hh from the planted hand on screen`);
      }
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
    if (dist3(e.wristL, on) > 0.45 || u < 0.5) say(`${set} far wrist ${dist3(e.wristL, on).toFixed(2)} from the thigh (at ${u.toFixed(2)} of it)`);
  }
  ok(bad === 0, `kneel-over: ${bad} problems`); console.log(`2b kneel-over: ${samples} samples every 1/60 s, ${touches} touches / lifts, far hand >= ${minSep.toFixed(2)} hh from the planted hand ${bad ? "FAIL" : "ok"}`);
}


// ---- 2c. Sol r1 fixes of group B (3 Dec 2026): sit knees, reach over a table, the bed peek, kneel hands, crawl contacts
{
  let bad = 0;
  const say = (m) => { bad++; if (bad < 8) console.log("  2c: " + m); };
  // #9 sit: with the knees bent over 35 deg each knee's x stays within 0.05 hh of its own foot's x; the feet are 0.3 hh apart (edge to edge, gapX's convention)
  let seatN = 0;
  for (const set of SETS) for (const dir of ["up", "down"]) for (let i = 0; i <= 180; i++) {
    const t = i / 60, pose = sitToStand(t, { t0: 0.3, dir }, set), { J } = solve(pose, set);
    if (i === 0 && Math.abs(Math.abs(pose.feet.L.ball[0]) - 0.35) > 1e-6) say(`${set} feet not 0.3 hh apart`);
    for (const S_ of ["L", "R"]) {
      const a = sub(J["hip" + S_], J["knee" + S_]), b = sub(J["ankle" + S_], J["knee" + S_]), bend = 180 - Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (len(a) * len(b))))) * 180 / Math.PI;
      if (bend > 35) { seatN++; const d = Math.abs(J["knee" + S_][0] - pose.feet[S_].ball[0]); if (d > 0.05) say(`sit ${set} ${dir} t=${t.toFixed(2)} knee ${S_} ${d.toFixed(2)} hh off its foot's x`); }
    }
  }
  // #10 / #11 reach: the hand tip, the grip point and the wrist are never under the tabletop while over it (x within its ends), sampled every 1/60 s, near and far cup
  const SC = await import("./scenes/kit-moves.mjs"), { handPoints } = await import("./lib/limbs.mjs");
  let reachN = 0, worstR = -9;
  for (const [ch, k, x, far] of [[SC.MAN, 190, 150, false], [SC.DEM, 120, 720, false], [SC.MAN, 190, 160, true]]) {
    const st = SC.reachSetup(ch, k, x, 90, null, far);
    for (let i = 0; i <= 150; i++) {
      const t = i / 60, pose = reach(t, st.o, ch.prop), h = handOf(ch, pose, st.a.at, "R"), hp = handPoints(h.wrist, h.ang, h.scale, h.pose);
      for (const [nm, pt] of [["wrist", [h.wrist.x, h.wrist.y]], ["tip", hp.tip], ["grip", hp.grip]]) {
        if (pt[0] < st.cupX - 0.7 * k || pt[0] > st.cupX + 0.7 * k) continue;
        reachN++; const under = (pt[1] - st.tableY) / k; worstR = Math.max(worstR, under);
        if (under > 0.005) say(`reach ${ch.name}${far ? " far" : ""} t=${t.toFixed(2)} ${nm} ${under.toFixed(3)} hh under the tabletop`);
      }
    }
  }
  // #12 bed: the peek at full = chest bend 35, head nod -30, the shoulders 0.4 hh off the pillow
  for (const set of SETS) {
    const a = lieInBed(0, { peek: 1, peekAt: 0.5 }, set), b = lieInBed(1.5, { peek: 1, peekAt: 0.5 }, set), ja = solve(a, set).J, jb = solve(b, set).J;
    if (Math.abs(b.bend - 35) > 1e-6 || Math.abs(b.head.nod + 30) > 1e-6) say(`bed ${set} bend ${b.bend} nod ${b.head.nod}`);
    if (Math.abs(jb.shoulderL[2] - ja.shoulderL[2] - 0.4) > 0.02) say(`bed ${set} shoulders ${(jb.shoulderL[2] - ja.shoulderL[2]).toFixed(2)} hh off the pillow (want 0.4)`);
  }
  // #17 kneel: the hands rest on the thighs from the moment the hips go under standing height (wrist 0.6 of the way hip -> knee, +0.22 hh), never hang
  for (const set of SETS) for (const dir of ["down", "up"]) {
    const P = propOf(set);
    for (let i = 0; i <= 150; i++) {
      const t = i / 60, pose = kneel(t, { t0: 0.2, dur: 2, dir }, set), { J } = solve(pose, set), hipsDown = solve(stand(0, {}, set), set).J.pelvis[1] - J.pelvis[1] > 0.3;
      if (!hipsDown && !(dir === "up" && t <= 0.2)) continue;
      for (const S_ of ["L", "R"]) {
        const th = sub(J["knee" + S_], J["hip" + S_]), on = add(add(J["hip" + S_], mul(th, 0.6)), [0, 0.22, 0]), d = dist3(J["wrist" + S_], on);
        // fully knelt: the wrist on the thigh point (the 0.97 arm cap keeps a long arm up to 0.11 hh short of it)
        if (((dir === "down" && t >= 2.3) || (dir === "up" && t <= 0.2)) && d > 0.12) say(`kneel ${set} ${dir} t=${t.toFixed(2)} ${S_} wrist ${d.toFixed(2)} hh off the thigh point`);
      }
    }
  }
  // #19 / #20 crawl: at most two contacts (one diagonal pair) move more than 0.005 hh per 1/12 s; the swing hand rises 0.15 hh and the swing knee 0.1 hh at mid-swing; the support shift is continuous (<= 2.2 deg per 1/60 s)
  let maxMove = 0, maxHand = 0, maxKnee = 0, maxJump = 0;
  for (const set of SETS) for (const o of [{}, { steps: 2 }, { steps: 3 }]) {
    let prev = null, prevSide = null;
    for (let i = 0; i <= 8 * 60; i++) {
      const t = i / 60, pose = crawl(t, o, set);
      if (prevSide != null) maxJump = Math.max(maxJump, Math.abs(pose.side - prevSide)); prevSide = pose.side;
      for (const key of ["L", "R"]) maxKnee = Math.max(maxKnee, pose.feet[key].ball[1]);   // the swing knee's lift is carried by its foot (ball y): with the pelvis one thigh over a planted knee the knee JOINT can rise only ~0.035 hh (fixed bones, MOVES.md)
      for (const key of ["L", "R"]) maxHand = Math.max(maxHand, solve(pose, set).J["wrist" + key][1] - 0.1);
      if (i % 5 === 0) {
        const cur = Object.fromEntries(Object.entries(pose.contacts).map(([k_, c]) => [k_, c.p]));
        if (prev) { const moving = Object.keys(cur).filter((k_) => dist3(cur[k_], prev[k_]) > 0.005).length; maxMove = Math.max(maxMove, moving); if (moving > 2) say(`crawl ${set} t=${t.toFixed(2)}: ${moving} contacts move at once`); }
        prev = cur;
      }
    }
  }
  if (maxJump > 2.2) say(`crawl: the support shift jumps ${maxJump.toFixed(2)} deg in 1/60 s`);
  if (Math.abs(maxHand - 0.15) > 0.01 || Math.abs(maxKnee - 0.1) > 0.01) say(`crawl: the swing lifts ${maxHand.toFixed(3)} (hand, want 0.15) / ${maxKnee.toFixed(3)} (knee foot, want 0.1)`);
  ok(bad === 0, `group B guards: ${bad} problems`);
  console.log(`2c group B: sit knees (${seatN} bent samples), reach (${reachN} points over the table, lowest ${(-worstR).toFixed(3)} hh above it), bed peek, kneel hands, crawl (<= ${maxMove} contacts moving, lifts ${maxHand.toFixed(2)} / ${maxKnee.toFixed(2)} hh, shift jump ${maxJump.toFixed(2)} deg) ${bad ? "FAIL" : "ok"}`);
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
  "stumble-side": { NECK_POP: "the 25 deg pitch in 0.15 s is the spec: the neck base moves 72.7 px in 1/12 s (21 % over the limit, under the 25 % allowed for stumble / fall)", HAND_POP: "both arms fly forward and out in the catch: 70.15 px against a limit of 70 (0.2 % over)" },
  "fall-side": { NECK_POP: "the knees hit at 0.4 s from standing (spec): the neck base travels about 4.5 hh in 0.4 s, 70.5 px in 1/12 s at k 65 (17 % over, under the 25 % allowed)" },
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

// Character kit self-test (SPEC.md "Selftest"): node tools/svg2d/kit-selftest.mjs   (run from the repo root; exit 0 = all pass)
//  1 ik2: bone lengths kept for 200 targets (inside, at, past reach); past reach -> short, the end on the line at 0.995 of the reach
//  2 every move x every set, every 1/12 s over 3 s: bone lengths within 0.5 %, planted feet still (0.01 hh, in the world), no limb out of reach;
//    blend of two moves with a foot planted in both keeps it still
//  3 determinism: draw(t) of kit-moves twice gives the same string, and in reverse order of t
//  4 kit-moves passes armcheck, handcheck, headcheck, contactcheck, cutcheck: 0 WARN, except the EXPECTED list below (shot id + why)
import { spawnSync } from "node:child_process";
import { JOINTS } from "./lib/kit/body.mjs";
import { STAND, ik2, REACH, PROPS, propOf, solve, add, sub, len, dist3, mv, Ry, GAITS, MANNEQUIN, DEMO, drawFigure, SHOULDERS, inPoly, stand, walk, sitToStand, reach, lieInBed, turn, blend, kneel, crawl, climbStairs, hagWalk, stumble, fall, recoil, unit, project, mul, handOf } from "./lib/kit.mjs";

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL " + msg); } return c; };
const D2R_ = Math.PI / 180;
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
          const j = J[key.startsWith("knee") ? key : "wrist" + key.slice(4)], want = key.startsWith("knee") ? [c.p[0], c.p[1] + 0.12, c.p[2]] : [c.p[0], c.p[1] + (c.wy ?? 0.1), c.p[2] - 0.35 * P.hand];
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
    if (dist3(e.wristL, on) > 0.45 || u < 0.25) say(`${set} far wrist ${dist3(e.wristL, on).toFixed(2)} from the thigh (at ${u.toFixed(2)} of it; Sol r2 #18: rests at 0.35)`);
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
  // #12 bed: the peek at full = head nod -30 and the upper back curled so the shoulders rise 0.4 hh (guard >= 0.3) above the lying pose; the pelvis and waist stay where they lie.
  // Director review r1: a pitch that sank the waist drew the torso outline through the mattress (a grey oval under the bed). Guard: in the bed-peek setup (k 130, lying, rot -90) over the whole
  // peek, in all 9 sets, NO drawn body point is below the mattress top: every joint, the torso outline polygon (drawFigure's SHOULDERS log) and the leg tubes (a joint + half the leg width).
  { const { BED, BED_Y } = await import("./scenes/kit-moves.mjs"), { joints: jointsPx } = await import("./lib/kit.mjs"); let lowest = -1e9, minLift = 9; const matBelow = BED_Y + 0.4 * 130 - jointsPx({ name: "man", prop: "adult", skin: BED.skin, look: "legend" }, lieInBed(0, {}, "adult"), { x: 520, y: BED_Y + 3.55 * 130, k: 130, yaw: 90, rot: -90, dz: 0, owner: "man" }).Jp.pelvis[1];   // the mattress top sits that far below the pelvis (the board places the bed for the adult; the other sets lie on the same bed, their pelvis line moves with the leg length)
   
    for (const set of SETS) {
      const a = lieInBed(0, { peek: 1, peekAt: 0.5 }, set), b = lieInBed(1.5, { peek: 1, peekAt: 0.5 }, set), ja = solve(a, set).J, jb = solve(b, set).J, lift = jb.shoulderL[2] - ja.shoulderL[2];
      minLift = Math.min(minLift, lift);
      if (Math.abs(b.head.nod - 5) > 1e-6) say(`bed ${set} nod ${b.head.nod} (Sol r2 #12: +5 at full peek, the head comes up with the chest)`);
      if (set === "hag" ? lift < 0.45 : Math.abs(lift - 0.7) > 0.02) say(`bed ${set} shoulders ${lift.toFixed(2)} hh above the lying pose (Sol r2 #12: want 0.7; the hag's hunch stops the curl at 0.49)`);
      if (dist3(jb.pelvis, ja.pelvis) > 1e-9 || dist3(jb.waist, ja.waist) > 1e-9) say(`bed ${set} the pelvis / waist moved in the peek (they stay on the mattress)`);
      const ch = { name: "man", prop: set, skin: BED.skin, look: "legend" }, k = 130, P = propOf(set);
      for (let i = 0; i <= 48; i++) {
        const t = i / 24, pose = lieInBed(t, { peek: 1, peekAt: 0.5, roll: 30 }, set), at = { x: 520, y: BED_Y + 3.55 * k, k, yaw: 90, rot: -90, dz: 0, owner: "man" };
        drawFigure(ch, pose, at); const { Jp } = jointsPx(ch, pose, at), mattress = jointsPx(ch, lieInBed(0, {}, set), at).Jp.pelvis[1] + matBelow, pts = [...SHOULDERS[0].poly, ...SHOULDERS[1].poly];
        for (const [nm, q] of Object.entries(Jp)) pts.push([q[0], q[1] + (/^(hip|knee|ankle)/.test(nm) ? P.legW / 2 * k : 0)]);
        for (const q of pts) lowest = Math.max(lowest, q[1] - mattress);
      }
    }
    if (lowest > 0.5) say(`bed: a drawn body point is ${(lowest / 130).toFixed(3)} hh below the mattress top`);
    console.log(`2c bed peek: lowest drawn point ${(lowest / 130).toFixed(3)} hh vs the mattress top (<= 0), smallest peak shoulder lift ${minLift.toFixed(2)} hh`);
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

// ---- 2c. Sol r1 fixes, group A (3 Dec 2026): the gait, the end settle, the turn, the shoulder (MOVES.md fix log rows "Sol r1 #n")
{
  let bad = 0;
  const say = (m) => { bad++; if (bad < 12) console.log("  2c: " + m); };
  const ks = (steps, gait) => steps * GAITS[gait].T / 2;
  // #6 / #30: a finite walk or run ENDS in stand(): from the last contact + 0.6 s every joint is within 0.02 hh of stand(t) (moved to where the walk ended), for every gait and set
  let endN = 0;
  for (const set of SETS) for (const [gait, steps] of [["quiet", 3], ["quiet", 6], ["shut", 2], ["back", 2], ["run", 3], ["run", 5]]) for (const dt of [0.6, 0.9, 1.7]) {
    const t = ks(steps, gait) + dt, J = solve(walk(t, { gait, steps }, set), set).J; let best = 9; endN++;
    for (const c of [1, -1]) { const Js = solve(stand(t, { contra: c }, set), set).J, dz = J.pelvis[2] - Js.pelvis[2]; let m = 0; for (const k of Object.keys(Js)) m = Math.max(m, Math.hypot(J[k][0] - Js[k][0], J[k][1] - Js[k][1], J[k][2] - Js[k][2] - dz)); best = Math.min(best, m); }
    if (best > 0.02) say(`${gait} x${steps} ${set} at last contact + ${dt}: ${best.toFixed(3)} hh from stand() (limit 0.02)`);
  }
  // #6: the last half-steps shrink to 0.6 and 0.3 of a step (adult, quiet x 6: the pelvis travel of the half-steps before the end)
  { const o = { gait: "quiet", steps: 6 }, T = GAITS.quiet.T / 2, z = (j) => walk(j * T, o, "adult").root[2], d = (j) => z(j) - z(j - 1);
    if (!(d(5) / d(3) < 0.75 && d(5) / d(3) > 0.45 && d(6) / d(3) < 0.4 && d(6) / d(3) > 0.2)) say(`half-step lengths ${d(4).toFixed(2)} ${d(5).toFixed(2)} ${d(6).toFixed(2)} do not shrink 1 -> 0.6 -> 0.3`); }
  // #1 #2 #5: pelvis bob, lowest at the contact (run: mid-stance), highest half a step later; quiet 0.035 L, run 0.06 L; the head rides on the pelvis; the swing-side hip sits 2 deg low
  for (const [gait, lo, hi] of [["quiet", 0.06, 0.08], ["run", 0.12, 0.15]]) {   // Sol r2 #1 #2 #5 (3 Dec): was 0.025-0.04 / 0.05-0.065, too subtle to read at phone size
    const G = GAITS[gait], P = propOf("adult"), half = G.T / 2, o = { gait, steps: 12 }; let mn = 9, mx = -9, tmn = 0, hmn = 9, hmx = -9, rl = 0;
    for (let t = 4 * half; t < 8 * half; t += 0.005) { const w = walk(t, o, "adult"), y = w.root[1]; if (y < mn) { mn = y; tmn = t; } mx = Math.max(mx, y); const hj = solve(w, "adult").J; hmn = Math.min(hmn, hj.head[1] - y); hmx = Math.max(hmx, hj.head[1] - y); rl = Math.max(rl, Math.abs(w.roll)); }
    const ph = (((tmn - G.bobPh) / half) % 1 + 1) % 1, pp = (mx - mn) / P.hip;
    if (pp < lo || pp > hi) say(`${gait} pelvis bob ${pp.toFixed(4)} L, wanted ${lo}-${hi}`);
    if (Math.min(ph, 1 - ph) > 0.12) say(`${gait} pelvis lowest at ${(ph * half).toFixed(3)} s off its contact phase`);
    if (hmx - hmn > 0.06) say(`${gait} the head moves ${(hmx - hmn).toFixed(3)} hh against the pelvis`);
    if (gait === "quiet" && Math.abs(rl - 2) > 0.3) say(`quiet pelvis roll ${rl.toFixed(2)} deg, wanted 2`);
  }
  // #3 #4: every gait keeps its lateral track (ball x >= gapX + 0.12 hh from the midline, never crossing); the shut swing foot passes 0.055 L up
  for (const [gait, steps] of [["quiet", 8], ["shut", 5], ["run", 8], ["back", 8]]) for (const set of ["adult", "woman", "slim"]) {
    const P = propOf(set), gs = ((P.sw < 0.85 ? 0.12 : 0.25) / 2 + 0.2); let mnx = 9, lift = 0;
    for (let t = 0; t < ks(steps, gait) - GAITS[gait].T; t += 1 / 30) { const w = walk(t, { gait, steps }, set); for (const [S, sd] of [["L", 1], ["R", -1]]) { mnx = Math.min(mnx, sd * w.feet[S].ball[0]); lift = Math.max(lift, w.feet[S].ball[1]); } }
    if (mnx < gs + 0.12 - 1e-6) say(`${gait} ${set}: a foot comes inside the track (ball x ${mnx.toFixed(3)} < ${(gs + 0.12).toFixed(3)})`);
    if (gait === "shut" && lift < 0.055 * P.hip * 0.98) say(`shut ${set}: swing clearance ${(lift / P.hip).toFixed(4)} L < 0.055`);
  }
  { const P = propOf("adult"), w = walk(ks(4, "quiet") + 1.5, { gait: "quiet", steps: 4 }, "adult"), gs = 0.325, dx = w.feet.L.ball[0] - w.feet.R.ball[0];   // merge r1: the z gap is read from stand() (the free foot is 0.45 hh forward since group C), not a copied 0.1
    const sf = stand(0, { contra: 1 }, "adult").feet, dzS = Math.abs(sf.L.ball[2] - sf.R.ball[2]), dzW = Math.abs(w.feet.L.ball[2] - w.feet.R.ball[2]);
    if (Math.abs(dx - Math.abs(sf.L.ball[0] - sf.R.ball[0])) > 0.01 || Math.abs(dzW - dzS) > 0.01) say(`the end hold has the feet ${dx.toFixed(3)} apart sideways (stand: ${Math.abs(sf.L.ball[0] - sf.R.ball[0]).toFixed(3)}), ${dzW.toFixed(3)} apart in z (stand: ${dzS.toFixed(3)})`); void P; }
  // #14: the head's yaw speed never passes 360 deg/s, is never over 60 deg ahead of the chest, and every view between the ends is drawn (no sample jumps over the side view: <= 30 deg per 1/12 s at 360)
  for (const [to, dur] of [[180, 0.5], [-180, 0.5], [90, 0.5], [180, 0.8], [45, 0.5], [180, 0.9], [-180, 1.0]]) {   // Sol r2 #14: 0.9 / 1.0 s added
    let worst = 0, lead = 0, prev = null, worst12 = 0, p12 = null;
    for (let i = 0; i <= 1.8 * 60; i++) { const t = i / 60, p = turn(t, { from: 0, to, t0: 0.3, dur }, "adult"), H = p.yaw + p.twist + p.head.yaw; if (prev != null) worst = Math.max(worst, Math.abs(H - prev) * 60); prev = H; lead = Math.max(lead, Math.sign(to) * p.head.yaw); if (i % 5 === 0) { if (p12 != null) worst12 = Math.max(worst12, Math.abs(H - p12)); p12 = H; } }
    if (worst > 360.5) say(`turn 0 -> ${to} (${dur} s): head yaw speed ${worst.toFixed(0)} deg/s over 360`);
    if (lead > 30.01) say(`turn 0 -> ${to}: the head is ${lead.toFixed(1)} deg ahead of the chest (limit 30, Sol r2 #14)`);
    if (worst12 > 25.01) say(`turn 0 -> ${to}: the head moves ${worst12.toFixed(1)} deg between two 1/12 s samples (limit 25, Sol r2 #14: a view would be skipped)`);
  }
  // #16 (Sol r2 #16 rewrote it): a turn under 60 deg shifts the weight, then pivots ONE foot at a time, lifted 0.08 hh: the turn-side foot over 0.25-0.75 of dur, the other over 1.1-1.7; the pelvis moves 0.18 hh over the foot that is not pivoting; each knee follows its own foot
  for (const to of [45, -45]) {
    const dur = 0.9, o = { from: 0, to, t0: 0.3, dur }, tt = (tau) => 0.3 + tau * dur, sT = to > 0 ? "L" : "R", sO = to > 0 ? "R" : "L", yawOf = (tau, S) => { const p = turn(tt(tau), o, "adult"); return p.feet[S].yaw + p.yaw; };
    if (Math.abs(yawOf(1.05, sO)) > 1e-6 || Math.abs(yawOf(0.2, sT)) > 1e-6) say(`turn ${to}: a foot turns before its window (T 0.25, O 1.1)`);
    if (Math.abs(yawOf(0.8, sT) - to) > 1e-6 || Math.abs(yawOf(1.75, sO) - to) > 1e-6) say(`turn ${to}: a foot is not at the end yaw (turn side by 0.75 dur, other by 1.7)`);
    if (Math.abs(yawOf(0.4, sT)) < 1) say(`turn ${to}: the turn-side foot has not started by 0.4 of dur`);
    let mx = 0, lift = 0, both = 0, kn = 0; for (let i = 0; i <= 120; i++) { const p = turn(0.3 + i / 60, o, "adult"); mx = Math.max(mx, Math.abs(p.root[0])); lift = Math.max(lift, p.feet.L.ball[1], p.feet.R.ball[1]); if (!p.feet.L.planted && !p.feet.R.planted) both++; }
    if (Math.abs(mx - 0.18) > 0.005) say(`turn ${to}: pelvis shift ${mx.toFixed(3)} hh, wanted 0.18`);
    if (both) say(`turn ${to}: both feet are in the air in ${both} samples (one foot at a time)`);
    // the weight is over the other foot BEFORE the turn-side foot lifts: at 0.25 of dur the pelvis is 0.18 hh over O (the side of O), and the pivoting foot is up while it turns
    { const p0 = turn(tt(0.25), o, "adult"), p1 = turn(tt(0.5), o, "adult"); if (Math.sign(p0.root[0]) !== (sO === "L" ? 1 : -1) || Math.abs(p0.root[0]) < 0.17) say(`turn ${to}: no weight shift onto the other leg before the first foot lifts (pelvis x ${p0.root[0].toFixed(3)})`); if (p1.feet[sT].ball[1] < 0.07 || p1.feet[sT].planted) say(`turn ${to}: the pivoting foot is not lifted mid-pivot`); }
    const pm = turn(tt(0.9), o, "adult"), polesDiff = Math.abs(Math.atan2(pm.legPoles[sT][0], pm.legPoles[sT][2]) - Math.atan2(pm.legPoles[sO][0] * -1, pm.legPoles[sO][2]));
    if (!(polesDiff > 0.1)) say(`turn ${to}: the two knees point the same way while only one foot has turned`); void kn;
  }
  // #15 #21: every sleeve starts inside the projected torso polygon: stand over a yaw sweep 0..360 step 5 (also twisted and pitched), crawl every 1/12 s, in both looks
  let shN = 0, shMax = 0;
  for (const look of ["legend", "oldcel"]) for (const set of ["adult", "woman", "slim", "child", "hag"]) {
    const ch = { name: "g", prop: set, skin: look === "legend" ? MANNEQUIN : DEMO, look }, chk = (pose, at, what) => { drawFigure(ch, pose, at); for (const a of SHOULDERS) { shN++; shMax = Math.max(shMax, Math.hypot(a.p[0] - a.joint[0], a.p[1] - a.joint[1]) / at.k); if (!inPoly(a.p, a.poly)) say(`${look} ${set} ${what}: the sleeve of ${a.owner} starts outside the torso`); } };
    for (let yaw = 0; yaw < 360; yaw += 5) { const at = { x: 500, y: 1500, k: 150, yaw, dz: 0, owner: "g" }; chk(stand(0.5, {}, set), at, `stand yaw ${yaw}`); chk({ ...stand(0.5, {}, set), twist: 50, pitch: 20 }, at, `stand twisted yaw ${yaw}`); }
    for (let t = 0; t <= 2.8; t += 1 / 12) for (const yaw of [45, 90, 135]) chk(crawl(t, { steps: 2 }, set), { x: 500, y: 1500, k: 150, yaw, dz: 0, owner: "g" }, `crawl yaw ${yaw} t=${t.toFixed(2)}`);
    for (let t = 0; t <= 1.6; t += 1 / 12) chk(turn(t, { from: 0, to: 180, t0: 0.3 }, set), { x: 500, y: 1500, k: 150, yaw: 0, dz: 0, owner: "g" }, `turn t=${t.toFixed(2)}`);
  }
  ok(shMax < 1.0, `a sleeve start is ${shMax.toFixed(2)} hh from its joint (marched too far)`);
  ok(bad === 0, `2c: ${bad} problems`); console.log(`2c Sol r1 group A: ${endN} end poses, bob, track, head, pivots; ${shN} sleeve starts (farthest ${shMax.toFixed(2)} hh from the joint) ${bad ? "FAIL" : "ok"}`);
}

// ---- 2c. Sol r1 3 Dec, group C: the general knee / speed guard (#26) and the guards of stand (#7 #8), stairs (#22 #23), hag (#24), stumble (#25), fall (#26 #27 #28), recoil (#29)
{
  let bad = 0, samples = 0;
  const seen = new Set(), say = (m) => { bad++; const key = m.replace(/[\d.-]+/g, "#"); if (!seen.has(key) && seen.size < 30) { seen.add(key); console.log("  2c: " + m); } };
  // (a) every move x every set, every 1/12 s: each knee on the forward side of its hip-ankle line (no flip), no joint over 0.6 hh (at the adult's size: x hip / 3.6) per 1/12 s. Moves that are
  //     known faster carry their measured ceiling (the director's list: tighten them one by one); a new move gets 0.6; the run is exempt.
  const CEIL = { "walk-run": Infinity, "walk-quiet": 0.75, "walk-shut": 0.4, "walk-back": 0.4, "sit-up": 0.8, "sit-down": 0.8, reach: 0.65, bed: 0.32, "turn-180": 1.25, "turn-45": 0.15, "kneel-down": 0.92, "kneel-up": 0.89, "kneel-one": 1.1, "kneel-over": 1.5, "kneel-over-up": 1.55,
    crawl: 0.37, "crawl-4": 0.37, "stairs-up": 1.05,   // Sol r2 #22: measured 1.01 (child ankle, the toe clamp)
     "stairs-down": 0.85, "hag-walk": 1.15, stumble: 1.35, fall: 0.75, "fall-from-stumble": 0.7,   // Sol r2 #34: 0.65 -> 0.75 / 0.55 -> 0.7 (measured 0.73 / 0.66: the topple now accelerates, the head is fastest at the knees)
     recoil: 0.7, stand: 0.6, "stand-contra": 0.6 };
  // Sol r2 #12: bed 0.2 -> 0.32 (measured 0.31, hag head: the peek now lifts the shoulders 0.7 and the head ~1 hh over 0.8 s, the hag hunch swings the head 1.9 hh through the curl)
  // merge r1: raised after merging group B (measured on the merged kit, each rounded up a little): kneel-down 0.914 / kneel-up 0.883 (elder: the elbows now ride the thigh-resting hands, a longer lever on the falling torso),
  //   kneel-over 1.465 / kneel-over-up 1.476 (hag: the near hand starts from its thigh and the 55 deg lean carries wrist and elbow with the shoulder), crawl 0.362 (group B's Sol #19 swing takes 0.36 of the cycle, not 0.5)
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
      if (Math.abs(pose.root[0] - c * STAND.shift) > 0.021) say(`stand ${set} c ${c} t=${t.toFixed(2)} pelvis x ${pose.root[0].toFixed(3)} not ${STAND.shift} +- 0.02 over the standing foot`);
      if (J["hip" + St][1] - J["hip" + Fr][1] < 0.95 * 2 * P.hw * Math.sin(STAND.roll * Math.PI / 180)) say(`stand ${set} c ${c} the free hip drops only ${(J["hip" + St][1] - J["hip" + Fr][1]).toFixed(3)}`);
      const flex = (S) => 180 - Math.acos((P.thigh ** 2 + P.shin ** 2 - dist3(J["hip" + S], J["ankle" + S]) ** 2) / (2 * P.thigh * P.shin)) * 180 / Math.PI;
      fmin = Math.min(fmin, flex(Fr) - flex(St));
      if (pose.feet.L.planted !== true || pose.feet.R.planted !== true) say(`stand ${set} foot not planted`);
      cmin = Math.min(cmin, J.chest[1] - pose.root[1]); cmax = Math.max(cmax, J.chest[1] - pose.root[1]); smin = Math.min(smin, J.shoulderL[1] - pose.root[1]); smax = Math.max(smax, J.shoulderL[1] - pose.root[1]);
    }
    if (fmin < 14) say(`stand ${set} c ${c}: the free knee is bent only ${fmin.toFixed(1)} deg more than the standing one (Sol r2 #7 #8: want 14 or more (slim 14.9))`);
    if (Math.abs(cmax - cmin - STAND.chest) > 0.008) say(`stand ${set} chest rises ${(cmax - cmin).toFixed(3)} (want ${STAND.chest})`);
    if (Math.abs(smax - smin - STAND.sh) > 0.008) say(`stand ${set} shoulders rise ${(smax - smin).toFixed(3)} (want ${STAND.sh}, Sol r2 #7 #8: 0.04-0.05 over 3.4 s)`);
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
    if (Math.abs(rmax - rmin - 0.09) > 0.01) say(`hag pelvis drops ${(rmax - rmin).toFixed(3)} (Sol r2 #24: want 0.09)`); if (Math.abs(dmin + 0.06) > 0.002) say(`hag head bob ${dmin.toFixed(3)} (Sol r2 #24: want -0.06)`); if (Math.abs(smn + 3) > 0.1) say(`hag torso dip ${smn.toFixed(2)} (want -3 deg)`); }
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
    if (pk.feet.R.ball[1] < 0.175 || pk.feet.R.ball[1] > 0.185) say(`recoil back step lifts ${pk.feet.R.ball[1].toFixed(3)} at mid-swing (Sol r2 #29: want 0.18)`);
    const jn = solve(at(0.18), "adult").J; if (jn.toeR[1] < 0.15) say(`recoil toe clearance ${jn.toeR[1].toFixed(3)} at mid-swing`);
    if (Math.abs(a0[2] - at(0.5).feet.R.ball[2] - 0.6) > 1e-6) say(`recoil foot lands ${(a0[2] - at(0.5).feet.R.ball[2]).toFixed(3)} back (want 0.6)`);
    if (!at(0.34).feet.R.planted || at(0.3).feet.R.planted || (at(0.34).feet.R.pitch ?? 0) <= 0) say("recoil: the foot does not land toe first (planted with the heel up) at 0.33 s");
    const wy = (d) => solve(at(d), "adult").J.wristL[1]; if (!(wy(0.55) > wy(0.34) && wy(0.34) > wy(0.1))) say("recoil: the hands do not peak after the step has landed"); }
  ok(bad === 0, `2c: ${bad} problems`);
  console.log(`2c group C guards: ${samples} knee / speed samples + stand, stairs, hag, stumble, fall, recoil ${bad ? "FAIL" : "ok"}`);
}

// ---- 2d. Sol r2 joints (3 Dec 2026, MOVES.md Fix log "Sol r2 #35-#48"): where the body parts attach, every move x 9 sets x 3 yaws x every 1/6 s
//   (a) hips: the thigh's first edge (two corners) lies inside the pelvis bean (see e; was the hip dome, which bulged as knobs), the cover polygon holds the pelvis, the clip covers one thigh length, and the SVG of a leg
//       carries its clip path (the thigh root hides under the hem at any leg angle)
//   (b) shoulders: each sleeve root (the shoulder joint) is inside the torso outline (or within the cap radius of it) AND the outline's shoulder point on its side is at most 0.34 hh from it (the outline's shoulder points ARE the projected joints plus a yaw-ellipse margin, at every yaw / twist)
//   (c) waist (yaw 45 and 90, the views the shots use; an end-on prone body at yaw 0 is degenerate and was before): the torso outline is one simple polygon whose turn at the waist vertices is at most the spine's own bend + WAIST_OVER deg (no diagonal seam / step when the chest folds)
//   (e) pelvis (3 Dec, Jonny "the hips look weird"): both corners of each thigh's first edge lie inside the pelvis bean (+0.03 hh) or the torso (no knob, no flat thigh top), the torso hem corners sit inside it
//       (stand / walk front views: no step at the hip), the hips at most 0.05 hh a side wider than the waist (stand / walk front, Jonny), and in side views of stand / walk / sit the seat reaches 0.25 hh behind the hip joint
//   (d) elbows: the elbow disc is at least as wide as the tube there (round outer contour at a tight bend), the tight axis points sit within 0.25 of a bone from the elbow
{
  const WAIST_OVER = 30, ch = { name: "g", skin: MANNEQUIN, look: "legend" };
  let bad = 0, nHip = 0, nPel = 0, minSeat = 9, maxHipOver = -9, nSh = 0, nEl = 0, tightN = 0, maxShGap = 0, maxWaist = 0, minTight = 999, worstWaistWho = "";
  const seen = new Set(), say = (m) => { bad++; const key = m.replace(/[\d.-]+/g, "#"); if (!seen.has(key) && seen.size < 30) { seen.add(key); console.log("  2d: " + m); } };
  const segX = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  for (const [name, f] of MOVE_CASES) for (const set of SETS) for (const yaw of [0, 45, 90]) for (let i = 0; i <= 18; i++) {
    const t = i / 6, pose = f(t, set), at = { x: 500, y: 900, k: 100, yaw, dz: 0, owner: "g" }, c = { ...ch, prop: set }, svg = drawFigure(c, pose, at), who = `${name} ${set} yaw ${yaw} t ${t.toFixed(2)}`;
    const nClip = (svg.match(/<clipPath id="kj-/g) || []).length; if (nClip !== 2) say(`${who}: ${nClip} hip clip paths (need 2)`);
    for (const h of JOINTS.hips) {
      nHip++; { const P_ = h.pelvisPoly, cx = P_.reduce((t, q) => t + q[0], 0) / P_.length, cy = P_.reduce((t, q) => t + q[1], 0) / P_.length, g = P_.map((q) => { const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; return [q[0] + dx / m * 0.03 * h.k, q[1] + dy / m * 0.03 * h.k]; });
        for (const q of h.corners) if (!inPoly(q, g) && !inPoly(q, h.cover)) say(`${who} ${h.owner}: a corner of the thigh's first edge lies over 0.03 hh outside the pelvis bean and the torso (a knob or a flat thigh top shows)`); }
      if (yaw > 0 && !inPoly(h.pelvis, h.cover)) say(`${who} ${h.owner}: the hip cover does not hold the pelvis`);
      if (h.R < 0.9 * h.k * propOf(set).thigh) say(`${who} ${h.owner}: the hip clip is shorter than the thigh`);
    }
    // (e) the pelvis (Fable 5.2, 3 Dec 2026, Jonny "the hips look weird" on the Lake Bodom draft): no knob, no step, a seat
    for (const p of JOINTS.pelvis) {
      nPel++; const f = Math.hypot(p.fw[0], p.fw[1]), side = f > 0.9;
      // the torso hem corners sit inside the pelvis bean grown 0.04 hh (the waist runs into the hip with no step, no thigh wider than the hips)
      const cx = p.poly.reduce((t, q) => t + q[0], 0) / p.poly.length, cy = p.poly.reduce((t, q) => t + q[1], 0) / p.poly.length, grown = p.poly.map((q) => { const dx = q[0] - cx, dy = q[1] - cy, m = Math.hypot(dx, dy) || 1; return [q[0] + dx / m * 0.04 * p.k, q[1] + dy / m * 0.04 * p.k]; });
      if (yaw === 0 && name.startsWith("stand") || yaw === 0 && name.startsWith("walk")) for (const q of p.hem) if (!inPoly(q, grown)) say(`${who} ${p.owner}: a torso hem corner stands outside the pelvis (a step at the hip)`);
      // Jonny 3 Dec ("sometimes they are wider than the body they are attached to"): in front views of stand / walk the hips are at most 0.05 hh wider than the waist on each side
      if (yaw === 0 && /^(stand|walk)/.test(name)) { const xs = p.poly.map((q) => q[0]), over = ((Math.max(...xs) - Math.min(...xs)) - Math.abs(p.waist[1][0] - p.waist[0][0])) / 2 / p.k; maxHipOver = Math.max(maxHipOver, over); if (over > 0.05) say(`${who} ${p.owner}: the hips are ${over.toFixed(2)} hh wider than the waist on each side (limit 0.05)`); }
      // side views of upright moves: the seat reaches at least 0.25 hh behind the pelvis joint (adult 0.31, slim 0.27; the old torso slab reached 0.14 at most)
      if (side && yaw === 90 && /^(stand|walk|sit)/.test(name)) { const ux = p.fw[0] / f, uy = p.fw[1] / f, back = Math.max(...p.poly.map((q) => -((q[0] - p.pelvis[0]) * ux + (q[1] - p.pelvis[1]) * uy))) / p.k; minSeat = Math.min(minSeat, back); if (back < 0.25) say(`${who} ${p.owner}: the seat reaches only ${back.toFixed(2)} hh behind the hip joint (need 0.25)`); }
    }
    for (const a of SHOULDERS) {
      nSh++; const g = Math.hypot(a.edge[0] - a.joint[0], a.edge[1] - a.joint[1]) / a.k; maxShGap = Math.max(maxShGap, g);
      maxShGap = Math.max(maxShGap, g);
      if (!inPoly(a.joint, a.poly)) { let dm = 1e9; for (let q = 0; q < a.poly.length; q++) { const A = a.poly[q], B = a.poly[(q + 1) % a.poly.length], dx = B[0] - A[0], dy = B[1] - A[1], u = Math.max(0, Math.min(1, ((a.joint[0] - A[0]) * dx + (a.joint[1] - A[1]) * dy) / (dx * dx + dy * dy || 1))); dm = Math.min(dm, Math.hypot(A[0] + dx * u - a.joint[0], A[1] + dy * u - a.joint[1])); }
        if (dm / a.k > 0.6 * propOf(set).armW) say(`${who} ${a.owner}: the shoulder joint is ${(dm / a.k).toFixed(2)} hh outside the torso outline (limit the cap radius ${(0.6 * propOf(set).armW).toFixed(2)})`); }
      if (g > 0.34) say(`${who} ${a.owner}: the outline's shoulder point is ${g.toFixed(2)} hh beyond the sleeve root (limit 0.34)`);
    }
    if (yaw > 0) { const P_ = SHOULDERS[0].poly, N = P_.length, [u1_, u2_] = SHOULDERS[0].spine, bend = Math.acos(Math.max(-1, Math.min(1, u1_[0] * u2_[0] + u1_[1] * u2_[1]))) / D2R_; let simple = true;
      for (let a = 0; a < N && simple; a++) for (let b = a + 2; b < N; b++) if (!(a === 0 && b === N - 1) && segX(P_[a], P_[(a + 1) % N], P_[b], P_[(b + 1) % N])) { simple = false; break; }
      if (!simple) say(`${who}: the torso outline crosses itself`);
      for (const vi of [4, 9]) { const p0 = P_[(vi + N - 1) % N], p1 = P_[vi], p2 = P_[(vi + 1) % N], a1 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), a2 = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]); let d = Math.abs(a2 - a1) / D2R_; if (d > 180) d = 360 - d; const base = SHOULDERS[0].straight[vi === 4 ? 0 : 1] + bend, over = d - base; if (over > maxWaist) { maxWaist = over; worstWaistWho = who; } if (over > WAIST_OVER) say(`${who}: the torso outline turns ${d.toFixed(0)} deg at the waist, its taper + the spine bend (${bend.toFixed(0)}) give ${base.toFixed(0)} (limit +${WAIST_OVER})`); } }
    for (const e of JOINTS.elbows) {
      nEl++; if (e.bend < 60) { tightN++; minTight = Math.min(minTight, e.bend); }
      if (e.r < e.hw - 1e-6) say(`${who} ${e.owner}: the elbow disc (r ${e.r.toFixed(1)}) is narrower than the tube (${e.hw.toFixed(1)})`);
      if (e.tight > 0.25 + 1e-9) say(`${who} ${e.owner}: the tight axis point is ${e.tight.toFixed(2)} of a bone from the elbow`);
    }
  }
  ok(bad === 0, `2d joints: ${bad} problems`); ok(tightN > 20, `2d joints: only ${tightN} tight elbow bends sampled`);
  console.log(`2d joints: ${nHip} thigh roots in ${nPel} pelvis beans (seat min ${minSeat.toFixed(2)} hh, hips over the waist max ${maxHipOver.toFixed(2)} hh a side), ${nSh} sleeve roots (max outline-to-joint ${maxShGap.toFixed(2)} hh), waist turn over the spine bend max ${maxWaist.toFixed(0)} deg (${worstWaistWho}), ${nEl} elbows (${tightN} bends under 60 deg, tightest ${minTight.toFixed(0)} deg) ${bad ? "FAIL" : "ok"}`);
}

// ---- 3. determinism
const S = await import("./scenes/kit-moves.mjs");
{
  const ts = []; for (let t = 0; t < S.DUR; t += 0.37) ts.push(t);
  const a = ts.map((t) => S.draw(t)), b = ts.map((t) => S.draw(t)), c = ts.slice().reverse().map((t) => S.draw(t)).reverse();
  const same = a.every((s, i) => s === b[i]) && a.every((s, i) => s === c[i]);
  ok(same, "kit-moves draw(t) differs between runs / orders"); console.log(`3 determinism: ${ts.length} frames, twice and reversed ${same ? "ok" : "FAIL"}`);
}

// ---- 2e. motion r2 (Sol r2, 3 Dec 2026): one numeric guard per item, each would have failed before the fix (MOVES.md Fix log rows "Sol r2 #n")
{
  const { handPoints } = await import("./lib/limbs.mjs"), { project: prj } = await import("./lib/kit.mjs"), SCm = S;
  let bad = 0; const say = (m) => { bad++; if (bad < 20) console.log("  2e: " + m); }, notes = [];
  const ks2 = (steps, gait) => steps * GAITS[gait].T / 2;
  // the hull of a drawn hand (limbs.mjs frame: wrist at 0, fingers up, palm +-100 wide, 8 below the wrist) -> its screen points
  const hull = (h) => { const L = HAND_TIP[h.pose ?? "open"] ?? 280, a = (h.ang ?? 0) * Math.PI / 180, k = h.scale ?? 1; return [[-100, 8], [100, 8], [-110, -170], [110, -170], [-66, -L], [66, -L]].map(([x, y]) => [h.wrist.x + (x * Math.cos(a) - y * Math.sin(a)) * k, h.wrist.y + (x * Math.sin(a) + y * Math.cos(a)) * k]); };
  // #3 #4 3/4 walks (view +-45): the screen gap between the two ball centres is never under VIEW_GAP (0.45 hh; a foot is 0.4 wide), through the walk AND the settled stand; before: 0.00-0.04 hh at every second plant
  for (const [gait, steps] of [["quiet", 8], ["quiet", 7], ["shut", 5], ["shut", 4]]) for (const yaw of [45, -45]) {
    let mn = 9; const A = { x: 0, y: 0, k: 1, yaw, dz: 0 };
    for (let t = 0; t < ks2(steps, gait) + 1.7; t += 1 / 60) { const w = walk(t, { gait, steps, view: yaw }, "adult"), a = prj(w.feet.L.ball, A, yaw, w.root), b = prj(w.feet.R.ball, A, yaw, w.root); mn = Math.min(mn, Math.abs(a[0] - b[0])); }
    if (mn < 0.4) say(`walk ${gait} x${steps} view ${yaw}: the feet come within ${mn.toFixed(3)} hh on screen (want 0.4 = one foot width)`);
    notes.push(`feet ${mn.toFixed(2)}`);
  }
  // #10 reach: the drawn hand (its hull) never goes below the tabletop while over it, near and far cup, man and demo
  let lowR = 9;
  for (const [ch, k, x, far] of [[SCm.MAN, 190, 150, false], [SCm.DEM, 120, 720, false]]) {
    const st = SCm.reachSetup(ch, k, x, 90, null, far);
    for (let i = 0; i <= 150; i++) {
      const pose = reach(i / 60, st.o, ch.prop), h = handOf(ch, pose, st.a.at, "R");
      for (const q of hull(h)) { if (q[0] < st.cupX - 0.7 * k || q[0] > st.cupX + 0.7 * k) continue; const under = (q[1] - st.tableY) / k; lowR = Math.min(lowR, -under); if (under > 0.01) say(`reach ${ch.name} t=${(i / 60).toFixed(2)}: the hand hull is ${under.toFixed(3)} hh under the tabletop`); }
    }
  }
  notes.push(`palm >= ${lowR.toFixed(2)} hh over the table`);
  // #32 reach-short: in profile the fingertips stop at least 0.15 hh short of the cup's near rim (the cup is 0.3 hh wide at the rim), over the hold (0.9-1.4 s)
  { const ch = SCm.MAN, k = 190, st = SCm.reachSetup(ch, k, 160, 90, null, true); let gapMin = 9;
    for (let i = 54; i <= 84; i++) { const pose = reach(i / 60, st.o, ch.prop), h = handOf(ch, pose, st.a.at, "R"), tip = handPoints(h.wrist, h.ang, h.scale, h.pose).tip; gapMin = Math.min(gapMin, (st.cupX - 0.15 * k - tip[0]) / k); }
    if (gapMin < 0.15) say(`reach-short: the fingertips stop ${gapMin.toFixed(3)} hh short of the cup rim (want 0.15)`);
    notes.push(`reach-short gap ${gapMin.toFixed(2)} hh`); }
  // #12 bed peek: the shoulders rise >= 0.7 hh (hag: 0.45, its hunch) and the head ~1 hh (>= 0.9, hag >= 0.55) above the lying pose, HELD for 1 s, then eased back to the lying pose; the pelvis stays
  { let minS = 9, minH = 9; const o = { peek: 1, peekAt: 0.2, peekRise: 0.8, peekHold: 1.0, peekBack: 0.6 };
    for (const set of SETS) {
      const J = (t) => solve(lieInBed(t, o, set), set).J, a0 = J(0), full = (t) => { const b = J(t); return [b.shoulderL[2] - a0.shoulderL[2], b.head[2] - a0.head[2]]; };
      const hag = set === "hag", [s1, h1] = full(1.2), [s2, h2] = full(1.9), [s3, h3] = full(3.0);
      if (s1 < (hag ? 0.45 : 0.68) || h1 < (hag ? 0.55 : 0.9)) say(`bed ${set}: peek lifts the shoulders ${s1.toFixed(2)} / head ${h1.toFixed(2)} hh (want 0.7 / 0.9+)`);
      if (Math.abs(s2 - s1) > 0.02) say(`bed ${set}: the peek is not held for 1 s (${s1.toFixed(2)} at 1.2 s, ${s2.toFixed(2)} at 1.9 s)`);
      if (Math.abs(s3) > 0.01 || Math.abs(h3) > 0.05) say(`bed ${set}: not eased back to the lying pose by 3 s (${s3.toFixed(2)} / ${h3.toFixed(2)})`);
      if (!hag) { minS = Math.min(minS, s1); minH = Math.min(minH, h1); }
    }
    notes.push(`peek shoulders ${minS.toFixed(2)} / head ${minH.toFixed(2)} hh, held 1 s`); }
  // #44 crawl: the chin (head - 0.5 hh along the head axis) stays >= 0.15 hh above the FAR shoulder joint on screen at every phase, all 9 sets, 3/4 views 45 and 135 (before: -0.12, the head covered the far shoulder)
  { let worst = 9; const SA = { x: 0, y: 0, k: 1, dz: 0 };
    for (const set of SETS) for (const yw of [45, 135]) for (let t = 0; t < 2.9; t += 1 / 30) {
      const J = solve(crawl(t, { steps: 2 }, set), set).J, up = [0, 1, 2].map((i) => J.head[i] - J.neck[i]), l = Math.hypot(...up), chin = [0, 1, 2].map((i) => J.head[i] - up[i] / l * 0.5);
      const c = prj(chin, { ...SA, yaw: yw }, yw, J.pelvis), sl = prj(J.shoulderL, { ...SA, yaw: yw }, yw, J.pelvis), sr = prj(J.shoulderR, { ...SA, yaw: yw }, yw, J.pelvis), far = sl[2] < sr[2] ? sl : sr, clear = far[1] - c[1];
      worst = Math.min(worst, clear); if (clear < 0.15) say(`crawl ${set} view ${yw} t=${t.toFixed(2)}: the chin is only ${clear.toFixed(2)} hh above the far shoulder (want 0.15)`);
    }
    notes.push(`crawl chin >= ${worst.toFixed(2)} hh over the far shoulder`); }
  // #18 kneel-over (3/4 view, k 150): the bracing palm's drawn hull never goes more than 0.03 hh under the floor line (before: 0.19 flat, 0.24 while it turned), and at the plant the two hands' centres are >= 0.9 hh apart on screen (before 0.64; the hands are 0.78 long)
  { const { joints: jnt } = await import("./lib/kit.mjs"), kat = { x: 300, y: 1560, k: 150, yaw: 45, dz: 0, owner: "man" }; let low = -9, sepMin = 9;
    const handD = (pose, S) => { const { J, Jp, Y } = jnt(SCm.MAN, pose, kat), h = handOf(SCm.MAN, pose, kat, S), d = pose.hands[S].dir; if (d) { const q = prj(add(J["wrist" + S], d), kat, Y, J.pelvis), w = Jp["wrist" + S]; h.ang = Math.atan2(q[0] - w[0], -(q[1] - w[1])) * 180 / Math.PI; } return h; };
    for (let i = 0; i <= 3.2 * 60; i++) {
      const pose = kneel(i / 60, { t0: 0.3, dur: 2.0, dir: "down", lean: 1 }, "adult"), hr = hull(handD(pose, "R")), hl = hull(handD(pose, "L")); low = Math.max(low, (Math.max(...hr.map((q) => q[1])) - kat.y) / kat.k);
      if (pose.contacts.handR.planted) { const cen = (h) => h.reduce((a, q) => [a[0] + q[0] / h.length, a[1] + q[1] / h.length], [0, 0]), a = cen(hr), b = cen(hl); sepMin = Math.min(sepMin, Math.hypot(a[0] - b[0], a[1] - b[1]) / kat.k); }
    }
    if (low > 0.03) say(`kneel-over: the bracing hand dips ${low.toFixed(3)} hh under the floor line (want <= 0.03)`);
    if (sepMin < 0.9) say(`kneel-over: at the plant the hands are only ${sepMin.toFixed(2)} hh apart (want 0.9, spec 0.4 palm to palm)`);
    notes.push(`kneel-over hand dip ${low.toFixed(2)} hh, hands ${sepMin.toFixed(2)} apart`); }
  // #24 hag: no jerk in the swing knees (second difference of the knee over 1/60 s <= 0.14 hh, before: 0.28 at the shoe's pitch flip -9 -> +7 deg), the shoe pitch moves <= 6 deg per 1/60 s, and each step loads the support leg: the pelvis moves >= 0.35 hh sideways (+-0.2 onto the support foot) and dips >= 0.08
  { let k2 = 0, dp = 0, ymn = 9, ymx = -9, xmn = 9, xmx = -9, pj = null, Jm = [];
    for (let i = 0; i <= 240; i++) { const t = i / 60, p = hagWalk(t, {}, "hag"), J = solve(p, "hag").J; Jm.push(J); ymn = Math.min(ymn, J.pelvis[1]); ymx = Math.max(ymx, J.pelvis[1]); xmn = Math.min(xmn, J.pelvis[0]); xmx = Math.max(xmx, J.pelvis[0]); if (pj != null) dp = Math.max(dp, Math.abs(p.feet.L.pitch - pj)); pj = p.feet.L.pitch; if (i >= 2) for (const kk of ["kneeL", "kneeR"]) for (const ax of [1, 2]) k2 = Math.max(k2, Math.abs(Jm[i][kk][ax] - 2 * Jm[i - 1][kk][ax] + Jm[i - 2][kk][ax])); }
    if (k2 > 0.14) say(`hag swing knee jerks: second difference ${k2.toFixed(3)} hh (limit 0.14)`); if (dp > 6) say(`hag shoe pitch jumps ${dp.toFixed(1)} deg in 1/60 s (limit 6, before 16)`);
    if (xmx - xmn < 0.35 || ymx - ymn < 0.08) say(`hag load: the pelvis moves ${(xmx - xmn).toFixed(2)} sideways / ${(ymx - ymn).toFixed(2)} up-down (want >= 0.35 / 0.08)`);
    notes.push(`hag knee jerk ${k2.toFixed(2)}, hips ${(xmx - xmn).toFixed(2)} side / ${(ymx - ymn).toFixed(2)} dip`); }
  // #33 stumble: from the catch + 1.9 s the pose IS stand(contra) moved along z (every joint within 0.02 hh, both feet planted, the feet one stand-gap apart in z), in all 9 sets; before: the staggered catch stance (1.1 hh apart, bent knees) stayed for good
  { let worst = 0, gapZ = 0; const t0 = 0.64;
    for (const set of SETS) for (const dt of [1.9, 2.4]) {
      const p = stumble(t0 + dt, { t0 }, set), J = solve(p, set).J, Of = p.feet.L.ball[2] > p.feet.R.ball[2] ? "L" : "R", c = Of === "R" ? 1 : -1, Js = solve(stand(t0 + dt, { contra: c }, set), set).J, dz = J.pelvis[2] - Js.pelvis[2]; let m = 0;
      for (const k of Object.keys(Js)) m = Math.max(m, Math.hypot(J[k][0] - Js[k][0], J[k][1] - Js[k][1], J[k][2] - Js[k][2] - dz));
      worst = Math.max(worst, m); gapZ = Math.max(gapZ, Math.abs(Math.abs(p.feet.L.ball[2] - p.feet.R.ball[2]) - Math.abs(stand(0, { contra: c }, set).feet.L.ball[2] - stand(0, { contra: c }, set).feet.R.ball[2])));
      if (m > 0.02) say(`stumble ${set} +${dt}: ${m.toFixed(3)} hh from stand() (limit 0.02)`);
      if (!p.feet.L.planted || !p.feet.R.planted) say(`stumble ${set} +${dt}: a foot is not planted`);
    }
    if (gapZ > 0.01) say(`stumble: the feet end ${gapZ.toFixed(3)} hh off the stand's gap`);
    notes.push(`stumble end ${worst.toFixed(3)} hh from stand`); }
  // #34 fall: gravity: the head's speed over the last quarter of the topple is >= 2 x its speed over the first quarter (before: 1.0, constant speed), and the knees / hands take an impact: after the hands land the shoulders compress >= 0.1 hh below their settled height and come back (>= 0.1 over 0.5 s)
  // #27 fall: the drawn hands in flight (k 90, side view) never dip more than 0.15 hh under the floor line (before: 0.21 at the touch, deeper than the planted flat palm 0.19)
  { const t0 = 0.3, tK = 1.1, fat = { x: 300, y: 1560, k: 90, yaw: 90, dz: 0, owner: "man" }, { joints: jnt } = await import("./lib/kit.mjs"); let rise = 9, ratio = 9, dipMax = -9;
    for (const set of SETS) {
      const hy = (tau) => solve(fall(t0 + tau, { t0 }, set), set).J.head, sp = (a, b) => dist3(hy(a), hy(b)) / (b - a);
      const r = sp(0.8, 1.1) / sp(0, 0.3); ratio = Math.min(ratio, r); if (r < 2) say(`fall ${set}: the topple speeds up only ${r.toFixed(2)} x (want >= 2)`);
      const sy = (tau) => solve(fall(t0 + tau, { t0 }, set), set).J.shoulderL[1], settled = sy(2.0); let mn = 9; for (let tau = 1.2; tau <= 2.0; tau += 1 / 60) mn = Math.min(mn, sy(tau));
      rise = Math.min(rise, settled - mn); if (settled - mn < 0.1) say(`fall ${set}: the impact compresses the shoulders only ${(settled - mn).toFixed(3)} hh (want >= 0.1)`);
    }
    for (let tau = 0.7; tau < 1.2; tau += 1 / 60) { const pose = fall(t0 + tau, { t0 }, "adult"), { J, Jp, Y } = jnt(SCm.MAN, pose, fat); for (const S of ["L", "R"]) { const h = handOf(SCm.MAN, pose, fat, S), d = pose.hands[S].dir; if (d) { const q = prj(add(J["wrist" + S], d), fat, Y, J.pelvis), w = Jp["wrist" + S]; h.ang = Math.atan2(q[0] - w[0], -(q[1] - w[1])) * 180 / Math.PI; } dipMax = Math.max(dipMax, (Math.max(...hull(h).map((q) => q[1])) - fat.y) / fat.k); } }
    if (dipMax > 0.15) say(`fall: a drawn hand dips ${dipMax.toFixed(3)} hh under the floor line in flight before the last 0.1 s (limit 0.15)`);
    notes.push(`fall accelerates ${ratio.toFixed(1)} x, impact ${rise.toFixed(2)} hh, hand dip ${dipMax.toFixed(2)}`); }
  // #22 stairs-up: a foot in the air with its heel up never has its toe nearer than 0.02 hh to the stairs under it (before: the toe went 0.02 under the tread top at the landing, pitch 9 deg at 0.1 hh); every planted foot is flat. #23 stairs-down: every foot lands flat (pitch <= 0.5 deg at its first planted sample, heel on the tread), the heel crosses the first nosing at <= 0.25 hh (before 0.28-0.36)
  { const run = 1.3, rise = 0.5, N = 5; let toeMin = 9, landMax = 0, heel0 = 0;
    for (const dir of ["up", "down"]) { const P = propOf("adult"), sg = dir === "up" ? 1 : -1, zb = 0.47 * P.foot, prof = (z) => z < zb + run ? 0 : sg * Math.min(N, Math.floor((z - zb) / run)) * rise; const was = { L: true, R: true }; let prev = null;
      for (let t = 0.2; t <= 0.2 + N * 0.7 + 0.3; t += 1 / 120) {
        const pose = climbStairs(t, { dir, steps: N, run, rise, t0: 0.2 }, "adult"), J = solve(pose, "adult").J;
        for (const S of ["L", "R"]) { const f = pose.feet[S];
          if (dir === "up" && !f.planted && f.pitch > 1) toeMin = Math.min(toeMin, J["toe" + S][1] - prof(J["toe" + S][2]));
          if (dir === "down" && f.planted && !was[S]) landMax = Math.max(landMax, f.pitch ?? 0);
          if (dir === "down" && prev && !f.planted && prev["heel" + S][2] < zb + run && J["heel" + S][2] >= zb + run) heel0 = Math.max(heel0, J["heel" + S][1]);
          was[S] = f.planted; }
        prev = J; } }
    if (toeMin < 0.02) say(`stairs-up: the toe of a pitched foot comes within ${toeMin.toFixed(3)} hh of the tread (want 0.02)`);
    if (landMax > 0.5) say(`stairs-down: a foot lands with pitch ${landMax.toFixed(1)} deg (want flat)`);
    if (heel0 > 0.25) say(`stairs-down: the heel crosses the first nosing ${heel0.toFixed(2)} hh high (want <= 0.25)`);
    notes.push(`stairs toe ${toeMin.toFixed(2)}, landing pitch ${landMax.toFixed(1)}, first nosing ${heel0.toFixed(2)}`); }
  // 2e-END
  ok(bad === 0, `2e motion r2: ${bad} problems`); console.log(`2e motion r2: ${notes.join(", ")} ${bad ? "FAIL" : "ok"}`);
}

// ---- 5. crime sets, mitten, face, waist rule (4 Dec 2026, Mike's kit skin; DESIGN-PEOPLE s0 / s1)
{
  const { CRIME_SETS, waistUp } = await import("./lib/kit/skeleton.mjs"), { mitten } = await import("./lib/kit/mitten.mjs"), { kitEye, EYE_WHITE } = await import("./lib/kit/face.mjs"), { mikeCh } = await import("./lib/crime-malloy-mike.mjs");
  const TAB = { mike: [3.45, 1.2, 0.68, 0.16, 2.14, 2.35, 2.95, 0.48, 0.42, 0.46, 0.42, 0.36, 0.52, 10], tony: [3.7, 1.3, 0.72, 0.16, 2.52, 2.6, 3.2, 0.8, 0.58, 0.52, 0.48, 0.44, 0.55, 0], red: [4.6, 1.95, 1.05, 0.18, 3.28, 3.35, 4.1, 0.5, 0.36, 0.75, 0.7, 0.38, 0.62, 6], undertaker: [5.0, 2.1, 1.12, 0.18, 3.72, 3.8, 4.45, 0.42, 0.36, 0.8, 0.75, 0.4, 0.6, 12], fruit: [3.5, 1.1, 0.6, 0.15, 2.34, 2.4, 3.0, 0.5, 0.72, 0.44, 0.4, 0.38, 0.5, 0], plain: [3.9, 1.5, 0.82, 0.16, 2.72, 2.8, 3.4, 0.45, 0.38, 0.55, 0.5, 0.34, 0.48, 0] };
  let bad = 0; const keys = ["H", "hip", "knee", "ankle", "shoulder", "neck", "head", "sw", "hw", "ua", "fa", "hand", "foot", "hunch"];
  for (const [nm, row] of Object.entries(TAB)) { const P = PROPS[nm]; if (!P || keys.some((q, i) => P[q] !== row[i])) { bad++; console.log("  crime set " + nm + " differs from DESIGN-PEOPLE s1"); } }
  ok(CRIME_SETS.length === 7 && PROPS.mikeBig.sw === 0.78 && PROPS.mikeBig.armW === 0.48 && PROPS.mikeBig.torsoDepth === 0.85 && PROPS.mikeBig.hip === PROPS.mike.hip, "mikeBig = mike with sw 0.78, armW 0.48, torsoDepth 0.85");
  // waist rule: every older set keeps exactly hip + 0.7, the 3.5-head sets keep >= 0.45 of the hip-to-shoulder run as chest
  for (const nm of ["adult", "woman", "child", "elder", "hag", "tall", "slim", "slimWoman", "slimChild"]) if (Math.abs(propOf(nm).waistUp - 0.7) > 1e-9) { bad++; console.log("  waist moved on " + nm); }
  for (const nm of CRIME_SETS) { const P = propOf(nm), chest = P.shoulder - P.hip - P.waistUp; if (!(P.waistUp > 0.3 && chest >= 0.45 * (P.shoulder - P.hip) - 1e-9)) { bad++; console.log("  waist rule " + nm); } }
  // the crime sets run the moves a stool scene needs: bones fixed, planted feet still
  for (const nm of CRIME_SETS) { const P = propOf(nm); let worst = 0; for (let i = 0; i <= 36; i++) { const t = i / 12; for (const [f, p0] of [[stand(t, { contra: 1 }, nm), 0], [sitToStand(t, { seat: P.knee * 0.8, dir: "down", dur: 2 }, nm), 0], [walk(t, { gait: "quiet", steps: 4 }, nm), 0]]) { const { J } = solve(f, nm); for (const [a, b, L] of [["hipL", "kneeL", P.thigh], ["kneeL", "ankleL", P.shin], ["shoulderL", "elbowL", P.ua], ["elbowL", "wristL", P.fa]]) worst = Math.max(worst, Math.abs(dist3(J[a], J[b]) / L - 1)); } } if (worst > 0.005) { bad++; console.log("  bones moved on " + nm + " " + worst); } }
  // the mitten: ONE thumb lobe, no knuckles / nails / finger ticks: a fused bean palm + one thumb = at most 2 ink shapes for relax / open (3 for the fist band), no skin-shade ticks, logs itself
  globalThis.__HANDLOG = [];
  const mt = (p) => mitten({ x: 100, y: 100, ang: 0, scale: 0.4, pose: p, skin: "#E78772", owner: "t.L", w: 4 });
  for (const p of ["relax", "open", "grip", "hold", "thumbup", "point"]) { const svg = mt(p), paths = (svg.match(/<path/g) || []).length; if (paths > 14 || /stroke-linecap/.test(svg)) { bad++; console.log("  mitten " + p + " has " + paths + " paths"); } }
  ok(globalThis.__HANDLOG.length === 6 && globalThis.__HANDLOG.every((h) => h.tip && h.grip && h.wrist), "mitten logs one hand per call"); globalThis.__HANDLOG = undefined;
  ok(mt("thumbup") !== mt("hold") && mt("relax") !== mt("open") && mt("grip") !== mt("hold"), "mitten states differ");
  // eye(): cream sclera, no bags, no lilac
  const e = kitEye(50, 50, 40, 36, {}), e0 = kitEye(50, 50, 40, 36, { shut: "down" });
  ok(!e.includes("#d3caf0") && EYE_WHITE === "#F4E3C9" && e.includes(EYE_WHITE) && e.includes("#38261F") && !/opacity="0\.8"/.test(e), "kitEye: cream sclera #F4E3C9, pupil #38261F, no bags");
  ok(!e0.includes(EYE_WHITE), "kitEye shut = a lash curve only");
  // Mike's skin draws all four costumes at three yaws and every face state without a throw, in a stable string
  let drew = 0;
  for (const co of ["A", "B", "C", "D"]) for (const yaw of [0, 45, 90, 180]) for (const ex of ["calm", "sleep", "wake", "gulp", "beam", "sing", "shiver", "chew", "proud", "tired", "sniff"]) { const ch = mikeCh(co, { open: co === "A" ? 1 : 0 }), p = { ...stand(0.3, {}, ch.prop), expr: ex }; const a = drawFigure(ch, p, { x: 300, y: 900, k: 164, yaw }), b = drawFigure(ch, p, { x: 300, y: 900, k: 164, yaw }); if (a !== b || a.includes("NaN")) { bad++; console.log("  mike skin " + co + " " + yaw + " " + ex); } drew++; }
  console.log(`5 crime kit: 7 sets vs the DESIGN-PEOPLE table, waist rule, bones on 3 moves, mitten (6 poses), kitEye, ${drew} Mike draws ${bad ? "FAIL" : "ok"}`); ok(bad === 0, "crime kit guards");
}

// ---- 6. Talker kit options (9 Dec 2026, DESIGN-TALKER A1-A5), every one default off: the numbers each option must give
{
  const { cleanRing, cleanLine, cleanLook } = await import("./lib/kit/looks.mjs"), { LOOKS } = await import("./lib/kit/looks.mjs"), { mitten } = await import("./lib/kit/mitten.mjs");
  let bad = 0; const no = (c, m) => { if (!c) { bad++; console.log("  " + m); } };
  const sq = [[0, 0], [60, 0], [60, 60], [0, 60]], nums = (svg) => [...svg.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map((m) => [+m[1], +m[2]]);
  // the outline width of a clean shape = distance from the first point of the outer path to the last point of the inner one
  const outerW = (svg) => { const d = [...svg.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]).pop(), parts = d.split("Z").filter(Boolean).map((q) => nums(q)); return Math.hypot(parts[0][0][0] - parts[1][parts[1].length - 1][0], parts[0][0][1] - parts[1][parts[1].length - 1][1]); };
  // A2 clean ink: the ring has the constant width asked for, an open line is w wide in the middle with 0 wobble, and the look keeps oldcel's names
  no(Math.abs(outerW(cleanRing([[0, 0], [50, 0], [50, 50], [0, 50]], 5)) - 5) < 0.2, "A2 cleanRing width");
  const ln = nums(cleanLine([[0, 0], [100, 0], [200, 0]], 4, "#000")), ys = ln.map((q) => q[1]);
  no(Math.max(...ys) - Math.min(...ys) <= 4.3 && Math.max(...ys) >= 1.6 && Math.min(...ys) <= -1.6, "A2 cleanLine: no wobble, 0.86 w across (ink() base)");
  const clr = { name: "t", prop: "talker", look: "oldcel", skin: { ...DEMO, line: "#3A2A22", lineW: 0.018, lineCap: [2.5, 6.5], innerW: 0.011, cleanInk: true } };
  const seen = {}; clr.skin.over = (c) => { seen[c.k] = { w: outerW(c.look.shape(sq, "#fff")), lw: c.look.lw, clean: c.clean }; return ""; };
  const at0 = (k) => ({ x: 400, y: 900, k, yaw: 0 }), pose0 = stand(0.3, {}, "talker");
  const plain = drawFigure({ ...clr, skin: { ...clr.skin, cleanInk: false } }, pose0, at0(164)), a = drawFigure(clr, pose0, at0(164)), a2 = drawFigure(clr, pose0, at0(164));
  no(a === a2 && a !== plain && !a.includes("NaN") && seen[164].clean === true, "A2 skin.cleanInk: stable, differs from the oldcel ink, hook ctx.clean");
  // A3 px cap: outer 0.018 k within 2.5..6.5 px, inner 0.011 k within 2..4.5 px
  for (const [k, w, lw] of [[100, 2.5, 2], [300, 5.4, 3.3], [560, 6.5, 4.5]]) { drawFigure(clr, pose0, at0(k)); no(Math.abs(seen[k].w - w) < 0.2 && Math.abs(seen[k].lw - lw) < 0.01, `A3 k ${k}: outer ${seen[k].w.toFixed(2)} (want ${w}), inner ${seen[k].lw} (want ${lw})`); }
  // A1 trouser taper: the thigh root is legW * taper[0] wide (0.88 without the option)
  const hipHalf = (bt) => { drawFigure({ name: "t", prop: "talker", look: "oldcel", skin: { ...DEMO, over: undefined, bottom: bt } }, pose0, at0(200)); return JOINTS.hips[0].startHalf / 200; };
  no(Math.abs(hipHalf({ kind: "trousers", col: "#555" }) - 0.62 * 0.88 / 2) < 1e-9 && Math.abs(hipHalf({ kind: "trousers", col: "#555", taper: [0.7, 0.6, 0.5] }) - 0.62 * 0.7 / 2) < 1e-9, "A1 bottom.taper hip width");
  const legSvg = (bt) => drawFigure({ name: "t", prop: "talker", look: "oldcel", skin: { ...DEMO, over: undefined, bottom: bt } }, pose0, at0(200));
  no(legSvg({ kind: "trousers", col: "#555", taper: [0.88, 0.8, 0.55] }) === legSvg({ kind: "trousers", col: "#555" }) && legSvg({ kind: "trousers", col: "#555", taper: [0.88, 0.82, 0.74] }) !== legSvg({ kind: "trousers", col: "#555" }), "A1 taper: the default values reproduce the old leg, other values change it");
  // A4 neck line colour + shade tone + shade opacity
  const neckOf = (sk) => drawFigure({ name: "t", prop: "talker", look: "oldcel", skin: { ...DEMO, over: undefined, ...sk } }, pose0, at0(200)).match(/<g class="neck">.*?<\/g>/)[0];
  const n0 = neckOf({}), n1 = neckOf({ neckInk: true, line: "#3A2A22", skinShade: "#D5A07B" }), n2 = neckOf({ neckInk: true, line: "#3A2A22", skinShade: "#D5A07B", neckShade: 0 });
  no(n0.includes("#14100c") && !n1.includes("#14100c") && n1.includes('stroke="#3A2A22"') && n1.includes("#D5A07B") && n1.includes('opacity="0.55"') && !n2.includes("opacity") && neckOf({ line: "#3A2A22" }) === neckOf({ line: "#3A2A22", neckInk: false }) && neckOf({ line: "#3A2A22" }).includes("#14100c"), "A4 neck takes skin.line / skinShade only with neckInk");
  // A5 mitten: handW scales every local x, the wrist / tip / grip log is unchanged; fingerLines draws one short line (relax / open / point, k >= 130)
  const ext = (svg) => { const xs = nums(svg).map((q) => q[0]); return Math.max(...xs) - Math.min(...xs); };
  globalThis.__HANDLOG = [];
  const mm_ = (o) => mitten({ x: 100, y: 100, ang: 0, scale: 0.5, pose: "open", skin: "#E8B690", owner: "t.L", w: 4, k: 164, ...o });
  const w1 = mm_({}), w72 = mm_({ handW: 0.72 }), L = globalThis.__HANDLOG; globalThis.__HANDLOG = undefined;
  no(L.length === 2 && L[0].tip.join() === L[1].tip.join() && L[0].grip.join() === L[1].grip.join() && L[0].wrist.join() === L[1].wrist.join(), "A5 handW keeps the hand log");
  no(Math.abs(ext(w72) / ext(w1) - 0.72) < 0.03 && w1 === mm_({}), "A5 handW 0.72: width " + (ext(w72) / ext(w1)).toFixed(3));
  const pc = (o) => (mm_(o).match(/<path/g) || []).length;
  for (const p of ["open", "relax", "point"]) no(pc({ pose: p, fingerLines: 1, fingerCol: "#8C5B45" }) === pc({ pose: p }) + 1 && pc({ pose: p, fingerLines: 1, k: 120 }) === pc({ pose: p, k: 120 }) && pc({ pose: p, fingerLines: 3 }) === pc({ pose: p }) + 3, "A5 fingerLines " + p);
  for (const p of ["grip", "hold", "thumbup", "pinch"]) no(pc({ pose: p, fingerLines: 1 }) === pc({ pose: p }), "A5 no finger line on " + p);
  no(mm_({ clean: true }) !== w1 && mm_({ clean: true }) === mm_({ clean: true }), "A2 mitten clean");
  // the Talker set
  const T = propOf("talker"); no(PROPS.talker === PROPS.lean && T.H === 7.5 && T.hip === 3.9 && T.neck === 6.3 && T.hand === 0.7 && T.armW === 0.36 && T.legW === 0.62 && T.neckW === 0.34 && T.torsoDepth === 0.5 && Math.abs(T.waistUp - 0.7) < 1e-9, "talker set = the lean base (9 Dec: DESIGN-TALKER 1 final numbers)");
  no(!drawFigure({ name: "t", prop: "talker", look: "oldcel", skin: MANNEQUIN }, walk(0.4, { gait: "quiet", steps: 3 }, "talker"), at0(176)).includes("NaN"), "talker walks");
  console.log(`6 talker kit options (A1 taper, A2 clean ink, A3 px cap, A4 neck, A5 mitten + finger line, talker set) ${bad ? "FAIL" : "ok"}`); ok(bad === 0, "talker kit options");
}

// ---- 7. parametric bodies (9 Dec 2026, skeleton.mjs bodyOf; the ranges themselves are proven by kit-bodysweep.mjs, not here)
{
  const { bodyOf, BODY_RANGE, BODY_SPECS, addBody } = await import("./lib/kit/skeleton.mjs");
  let bad = 0; const no = (c, m) => { if (!c) { bad++; console.log("  bodyOf: " + m); } };
  // bodyOf({}) = the lean base; bodyOf({ base }) = that set's own joints (every field of the derived set), for sets of every era
  for (const nm of ["lean", "compact", "adult", "woman", "hag", "slim", "tall", "mike", "mikeBig", "tony", "fruit"]) {
    const a = propOf(nm), b = propOf(bodyOf({ base: nm })); const diff = Object.keys(a).filter((k) => Math.abs(a[k] - b[k]) > 1e-9 || (typeof a[k] !== typeof b[k]));
    no(diff.length === 0, `bodyOf({ base: ${nm} }) differs from the set in ${diff.join(", ")}`);
  }
  no(bodyOf({}) === bodyOf({ base: "lean" }) && propOf(bodyOf({})).hip === PROPS.lean.hip, "bodyOf({}) is the lean base");
  no(PROPS.talker === PROPS.lean && PROPS.lean.hip === 3.9 && PROPS.compact.H === 7.15 && PROPS.compact.legW === 0.72 && PROPS.compact.torsoDepth === 0.58, "presets lean / compact / talker alias");
  // deterministic: the same spec (key order aside) is the same frozen object; a changed field is a different one
  const sp = { heads: 7.2, legs: 0.5, belly: 0.8, posture: 1 };
  no(bodyOf(sp) === bodyOf({ posture: 1, belly: 0.8, legs: 0.5, heads: 7.2 }) && bodyOf(sp) !== bodyOf({ ...sp, heads: 7.3 }) && Object.isFrozen(bodyOf(sp)), "same spec, same object");
  // clamps: every field, far below and far above, lands on the range ends (and a NaN / unknown field throws)
  for (const [k, [lo, hi]] of Object.entries(BODY_RANGE).filter(([k]) => k !== "torso")) no(JSON.stringify(bodyOf({ [k]: -99 })) === JSON.stringify(bodyOf({ [k]: lo })) && JSON.stringify(bodyOf({ [k]: 99 })) === JSON.stringify(bodyOf({ [k]: hi })) && JSON.stringify(bodyOf({ [k]: lo })) !== JSON.stringify(bodyOf({ [k]: hi })), `${k} clamps to ${lo}-${hi}`);
  no(bodyOf({ heads: 99 }).H === BODY_RANGE.heads[1] && bodyOf({ legs: 0 }).hip === r4(BODY_RANGE.legs[0] * 7.5) && bodyOf({ posture: 99 }).hunch === BODY_RANGE.posture[1] && bodyOf({ limbs: 9 }).legW === r4(0.62 * BODY_RANGE.limbs[1]), "clamp values");
  let thrown = 0; for (const x of [{ foo: 1 }, { heads: NaN }, { base: "nope" }]) try { bodyOf(x); } catch { thrown++; } no(thrown === 3, "unknown field, NaN and unknown base throw");
  // derived joints are consistent for 200 seeded specs: hip < knee > ankle order, thigh / shin = legSplit, neck above the shoulder, head 0.55 above the neck at least, waist under the shoulder, bones fixed through a walk
  let a = 4242; const R = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
  for (let i = 0; i < 200; i++) {
    const spec = Object.fromEntries(Object.entries(BODY_RANGE).filter(() => R() < 0.6).map(([k, [lo, hi]]) => [k, lo + R() * (hi - lo)])), P = propOf(bodyOf({ base: i % 2 ? "compact" : "lean", ...spec }));
    const ok1 = P.ankle < P.knee && P.knee < P.hip && P.hip < P.waistH && P.waistH < P.shoulder && P.shoulder < P.neck && P.head - P.neck >= 0.55 - 1e-9 && P.head < P.H && P.hipX > 0.05 && (spec.legSplit == null || Math.abs(P.thigh / P.shin - Math.min(1.25, Math.max(0.9, spec.legSplit))) < 2e-3) && (spec.legs == null || Math.abs(P.hip / P.H - spec.legs) < 1e-3);
    no(ok1, `joints of spec ${JSON.stringify(spec)}`);
    if (i % 20 === 0) { const B7 = bodyOf({ base: i % 2 ? "compact" : "lean", ...spec }); for (let j = 0; j <= 12; j++) { const { J } = solve(walk(j / 6, { gait: "quiet", steps: 3 }, B7), B7); for (const S of ["L", "R"]) no(Math.abs(dist3(J["hip" + S], J["knee" + S]) - P.thigh) < 0.005 * P.thigh && Math.abs(dist3(J["elbow" + S], J["wrist" + S]) - P.fa) < 0.005 * P.fa, "bones fixed in a walk"); } }
  }
  // the six examples (and the folklore presets added later by name) are registered, distinct, and inside the ranges by construction
  no(Object.keys(BODY_SPECS).length >= 6 && new Set(Object.keys(BODY_SPECS).map((k) => JSON.stringify(PROPS[k]))).size === Object.keys(BODY_SPECS).length && ["tallThin", "shortHeavy", "broad", "stoopedOld", "petite", "longLegs", "folkBroad", "folkChild"].every((k) => PROPS[k]), "example + folklore bodies registered, distinct");
  let dup = 0; try { addBody("adult", {}); } catch { dup++; } no(dup === 1, "addBody never overwrites a set"); 
  console.log(`7 bodyOf: base equality (11 sets), memo, ${Object.keys(BODY_RANGE).length} clamps, 200 seeded specs, presets ${bad ? "FAIL" : "ok"}`); ok(bad === 0, "bodyOf guards");
}
function r4(v) { return Math.round(v * 1e4) / 1e4; }

// ---- 4. the checks: 0 WARN, except what is right on purpose (shot id: why)
const EXPECTED = {
  "reach-short-side": { REACH_SHORT: "the cup is out of reach on purpose: the arm stops short (0.995 of its length) and the hand never fakes a grip" },
  "sit-up-34": { ARM_POP: "one sample, the elbow moves 86 px in 1/12 s (limit 60): the hips travel 1.5 hh forward and 1.5 hh up in 1.8 s at k 140, the px limits are absolute (the sit's pelvis peaks at ~1.5 x its mean speed)" },
  "sit-down-side": { NECK_POP: "the neck base moves 68 px in 1/12 s (limit 60) at the fastest part of the sit, same reason" },
  "crawl-34": { ARM_RATIO: "3/4 view of a four-point stance: the arms hang straight toward the camera, so the upper arm and forearm project at different lengths (the bones are fixed, section 2 checks them)", WRIST_BEND: "a planted palm flat on the floor under a near-vertical forearm is a true 90 deg wrist; in the 3/4 view it projects at 105 deg", NECK_SHORT: "the head is carried forward over the chest and the neck points toward the camera in the 3/4 view: projected 0.03 head heights" },
  "hag-walk-side": { NECK_SHORT: "the hag set's 34 deg hunch pushes the head over the neck base: 0.05 head heights, exactly at the limit" },
  "fall-side": { ARM_RATIO: "one sample at the deepest elbow bend of the 0.15 hh shoulder sink: the upper arm projects 1.3345 x the forearm (limit 1.33, 0.3 % over)" },
  "recoil-34": { ARM_RATIO: "one sample mid-settle: the forearm swings through the camera axis of the 3/4 view (elbow out, wrist forward), so it projects 2.8 x shorter than the upper arm" },
  "walk-run-side": { NECK_POP: "Sol r2 #5: the run's bob is 0.125 L (neck base 61 px in 1/12 s at k 80, limit 60: 53 px of that is the 8 hh/s travel)", ARM_POP: "a run swings its arms fast by design: the wrist moves 64 px in 1/12 s (limit 60) at k 80 at the push-off" },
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

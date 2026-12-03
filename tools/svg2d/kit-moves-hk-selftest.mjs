// HK moves self-test (Lake Bodom, 3 Dec 2026): ride + pillion, helmetOff, lieSide, lieProne (moves.mjs 15-18, DESIGN-PEOPLE-HK "KIT NEEDS" 1-4).
//   node tools/svg2d/kit-moves-hk-selftest.mjs      (run from the repo root; exit 0 = all pass)
//  1 every new move x every proportion set in PROPS (the kit's and the HK sets), every 1/12 s over 3 s: bones within 0.5 %, no limb out of reach
//  2 ride / pillion: feet on the pegs (they move with the bike), fists on the bar ends, chest 2 frames and head 3 frames late, elbows bent 25 deg at rest,
//    pillion grips on his waist sides, her forearms never across his trunk, her head behind his far shoulder
//  3 helmetOff: never dropped after the grip (>= 1 hand), the hands' grip points ON the shell, the rim clears the head top at the top of the lift, the head ducks 5 deg,
//    the free hand opens only after the lift, the helmet ends at the hip
//  4 lieSide: hip and shoulder on one ground plane, legs on it, contacts on it, the top ribs rise with the breath, the twitch curls the hand and slides it
//  5 lieProne: elbows planted (joint over its contact, never moving), the grips at the eyes at rest, the face along the binoculars (nod up to NOD_LYING -75),
//    lowered BINOC_DROP of the grips' height over the clearance and never on the ground, push lifts the chest 0.03 H, the shoulder joints rise, the pelvis slides <= 0.05 hh,
//    no grip or wrist under the ground
//  7 kneel down / up on the HK sets (Bodom shot 33; kit-selftest 2 / 2b / 2c guard the rest): no limb out of reach, standing start / end at fitRoot height,
//    knees on their contacts, from the first knee contact on (knelt) each PALM (0.2..1 hand along its dir) within 0.05 hh of its thigh top (0.44 legW over the bone)
//  8 turn 45 / -45 / 180 on the HK sets (TURN_HK timing): no joint over the kit's ceilings (0.15 / 1.25 hh per 1/12 s, legs x hip / 3.6, upper body x shoulder / 5.75),
//    sampled every 1/12 s at 4 phase offsets (the 1/12 grid from 0 alone saw 0.18 of a true 0.22)
//  6 determinism of the sheet shots; the checks (armcheck, handcheck, headcheck, contactcheck) on the HK sheet shots: 0 WARN except EXPECTED
import { spawnSync } from "node:child_process";
import { NOD_LYING, BINOC_DROP, PUSH_SLIDE, HK_SETS, kneel, stand, turn, PROPS, propOf, solve, torso, dist3, add, sub, mul, unit, dot, project, ride, pillion, bikeFor, bikeAt, waistGrip, gripOf, helmetOff, lieSide, lieProne, bumpWave, HELMET } from "./lib/kit.mjs";

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("FAIL " + msg); } return c; };
const SETS = Object.keys(PROPS), PAIRS = SETS.map((s) => [s, s.startsWith("hk") ? (PROPS.hkGirl ? "hkGirl" : s) : "woman"]);
const BONES = (P) => [["hipL", "kneeL", P.thigh], ["kneeL", "ankleL", P.shin], ["hipR", "kneeR", P.thigh], ["kneeR", "ankleR", P.shin], ["shoulderL", "elbowL", P.ua], ["elbowL", "wristL", P.fa], ["shoulderR", "elbowR", P.ua], ["elbowR", "wristR", P.fa]];
const bumps = [0.3, 0.9, 1.4, 2.1];
const CASES = [
  ["ride", (t, p) => ride(t, { bumps }, p)],
  ["pillion", (t, p) => pillion(t, { bumps, riderProp: "adult" }, p)],
  ["helmet", (t, p) => helmetOff(t, { t0: 0.1 }, p)],
  ["lieSide", (t, p) => lieSide(t, { twitches: [1, 1.7] }, p)],
  ["prone", (t, p) => lieProne(t, { lowerAt: 0.6, pushAt: 1.7 }, p)],
];

// ---- 1. bones, reach
{
  let n = 0, bone = 0, worst = 0; const short = new Set();
  for (const [name, f] of CASES) for (const set of SETS) {
    const P = propOf(set);
    for (let i = 0; i <= 36; i++) {
      const t = i / 12, { J, short: sh } = solve(f(t, set), set); n++;
      for (const [a, b, L] of BONES(P)) { const e = Math.abs(dist3(J[a], J[b]) - L) / L; worst = Math.max(worst, e); if (e > 0.005) bone++; }
      if (sh.length) short.add(`${name} ${set} ${sh.join("+")}`);
    }
  }
  ok(bone === 0, `bones: ${bone} samples off by over 0.5 %`); ok(short.size === 0, `limbs out of reach: ${[...short].slice(0, 8).join("; ")}`);
  console.log(`1 bones: ${n} samples (${CASES.length} moves x ${SETS.length} sets x 37), worst ${(worst * 100).toFixed(4)} %, out of reach ${short.size} ${bone || short.size ? "FAIL" : "ok"}`);
}

// ---- 2. ride + pillion
{
  let bad = 0; const say = (m) => { bad++; if (bad < 8) console.log("  ride: " + m); };
  for (const [rp, qp] of PAIRS) {
    const R = propOf(rp), bk = bikeFor(rp, qp), o = { bike: bk, bumps };
    const r0 = ride(0, o, rp), J0 = solve(r0, rp).J, bendR = Math.acos(dot(unit(sub(J0.elbowR, J0.shoulderR)), unit(sub(J0.wristR, J0.elbowR)))) * 180 / Math.PI;
    if (R.hunch < 10 && Math.abs(bendR - 25) > 1.5) say(`${rp}: elbow bend at rest ${bendR.toFixed(1)} deg (want 25)`);
    for (let i = 0; i <= 90; i++) {
      const t = i / 30, r = ride(t, o, rp), B = bikeAt(bk, r.ride.dy), J = solve(r, rp).J;
      if (Math.abs(r.ride.dy - 0.1 * bumpWave(bumps, t)) > 1e-9) say(`${rp} t=${t.toFixed(2)}: seat offset is not 0.1 x bump`);
      for (const S of ["L", "R"]) {
        if (dist3(r.feet[S].ball, B["peg" + S]) > 1e-9 || !r.feet[S].planted) say(`${rp} t=${t.toFixed(2)} foot ${S} is not on its peg`);
        if (dist3(gripOf(R, r.hands[S]), B["bar" + S]) > 0.01) say(`${rp} t=${t.toFixed(2)} fist ${S} ${dist3(gripOf(R, r.hands[S]), B["bar" + S]).toFixed(3)} hh off the bar end`);
        if (dist3(J["wrist" + S], r.hands[S].at) > 0.005) say(`${rp} t=${t.toFixed(2)} arm ${S} does not reach the bar`);
      }
      // the lags: chest = the seat's move 2 frames late, head one frame later (up only; a nod as the chest drops)
      const lagB = 0.1 * bumpWave(bumps, t - 2 / 30) - r.ride.dy;
      if (Math.abs(r.breathAmp - (lagB + 0.02 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / 3.4)))) > 1e-9) say(`${rp} t=${t.toFixed(2)} chest lag is not 2 frames`);
      const lagH = 0.1 * (bumpWave(bumps, t - 3 / 30) - bumpWave(bumps, t - 2 / 30));
      if (Math.abs(r.head.dy - Math.max(0, lagH)) > 1e-9) say(`${rp} t=${t.toFixed(2)} head lag is not 3 frames`);
      // pillion
      const q = pillion(t, { ...o, rider: r, riderProp: rp }, qp), Q = propOf(qp), JQ = solve(q, qp).J, Tr = torso(r, R);
      for (const S of ["L", "R"]) {
        if (dist3(q.feet[S].ball, B["pegP" + S]) > 1e-9) say(`${qp} t=${t.toFixed(2)} pillion foot ${S} not on its peg`);
        const g = gripOf(Q, q.hands[S]), wg = waistGrip(r, rp, S);
        if (dist3(g, q.hands[S].grip) > 0.01) say(`${qp} t=${t.toFixed(2)} pillion hand ${S} ${dist3(g, q.hands[S].grip).toFixed(3)} hh off his jacket`);
        if (dot(sub(q.hands[S].grip, wg.G), unit(sub(Tr.chest, Tr.waist))) > 0.81) say(`${qp} t=${t.toFixed(2)} grip ${S} too far up his flank`);
        // no forearm across his trunk: every point of her forearm stays outside his waist half width (in his own frame's x)
        for (let u = 0; u <= 1.0001; u += 0.1) { const pt = add(JQ["elbow" + S], mul(sub(JQ["wrist" + S], JQ["elbow" + S]), u)), lx = dot(sub(pt, Tr.waist), unit(sub(Tr.sL, Tr.sR))); if (Math.abs(lx) < 0.95 * R.hw && pt[2] > Tr.waist[2] - 0.6 * R.torsoDepth) { say(`${qp} t=${t.toFixed(2)} forearm ${S} crosses his trunk (x ${lx.toFixed(2)})`); break; } }
      }
      const shF = Tr.sL, hd = JQ.head; if (!(hd[2] < shF[2] && hd[0] > 0.2 * shF[0])) say(`${qp} t=${t.toFixed(2)} her head is not behind his far (L) shoulder`);
    }
  }
  ok(bad === 0, `ride / pillion: ${bad} problems`); console.log(`2 ride + pillion: ${PAIRS.length} pairs x 91 frames ${bad ? "FAIL" : "ok"}`);
}

// ---- 3. helmetOff
{
  let bad = 0; const say = (m) => { bad++; if (bad < 8) console.log("  helmet: " + m); };
  for (const set of SETS) {
    const P = propOf(set), K = P.headK ?? 1, o = { t0: 0.2 }, tg = 0.2 + 0.8, tl = tg + 0.5; let maxNod = 0, released = null;
    const nod0 = helmetOff(tg - 0.01, o, set).head.nod;
    for (let i = 0; i <= 3.4 * 60; i++) {
      const t = i / 60, p = helmetOff(t, o, set), H = p.helmet;
      if (t >= tg && H.held.length < 1) say(`${set} t=${t.toFixed(2)} nobody holds it`);
      if (t >= tg && t < tl && H.held.length !== 2) say(`${set} t=${t.toFixed(2)} lift with ${H.held.length} hands`);
      for (const S of H.held) { const d = dist3(gripOf(P, p.hands[S]), H.grips[S]); if (d > 0.01) say(`${set} t=${t.toFixed(2)} hand ${S} ${d.toFixed(3)} hh off the shell`); if (p.hands[S].pose !== "grip") say(`${set} t=${t.toFixed(2)} hand ${S} holds open`); }
      if (Math.abs(dist3(add(H.c, mul(H.X, (HELMET.r + HELMET.shell) * K)), add(H.c, mul(H.X, -(HELMET.r + HELMET.shell) * K))) - 2 * (HELMET.r + HELMET.shell) * K) > 1e-6) say(`${set} helmet changed size`);
      if (t >= tg && t < tl) maxNod = Math.max(maxNod, p.head.nod - nod0);
      if (released == null && t >= tg && p.hands.L.pose === "open") released = t;
    }
    if (Math.abs(maxNod - 5) > 0.3) say(`${set} the head ducks ${maxNod.toFixed(1)} deg (want 5)`);
    if (released != null && released < tl) say(`${set} the free hand opens at ${released.toFixed(2)} s, before the lift ends (${tl})`);
    const top = helmetOff(tl - 1e-6, o, set), headTop = torso(top, P).head[1] + 0.5 * K;
    const armTop = torso(top, P).sR[1] + 0.96 * (P.ua + P.fa) + 0.43 * P.hand;   // the highest a grip can go: an arm shorter than the head is tall over the shoulder (hkGirl, hkBoy) cannot lift it clear
    if (armTop > headTop + 0.1 * K && top.helmet.c[1] < headTop + 0.05 * K) say(`${set} the rim (${top.helmet.c[1].toFixed(2)}) does not clear the head top (${headTop.toFixed(2)}) at the top of the lift`);
    const end = helmetOff(3.4, o, set), gR = end.helmet.grips.R;
    if (!gR || Math.abs(gR[1] - (P.hip - 0.4 * P.thigh)) > 0.8) say(`${set} the helmet ends at y ${gR?.[1].toFixed(2)}, not at the hip (${P.hip})`);
  }
  ok(bad === 0, `helmetOff: ${bad} problems`); console.log(`3 helmetOff: ${SETS.length} sets x 205 samples ${bad ? "FAIL" : "ok"}`);
}

// ---- 4. lieSide
{
  let bad = 0; const say = (m) => { bad++; if (bad < 8) console.log("  lieSide: " + m); };
  for (const set of SETS) {
    const P = propOf(set); let rise = 0, prevH = null, curlMax = 0, slideMax = 0;
    const base = lieSide(0, {}, set), sL0 = torso(base, P).sL;
    for (let i = 0; i <= 36; i++) {
      const t = i / 12, p = lieSide(t, { twitches: [1, 1.7] }, set), { d, G } = p.ground, J = solve(p, set).J;
      for (const [nm, c] of Object.entries(p.contacts)) { if (Math.abs(dot(c.p, d) - G) > 1e-6) say(`${set} contact ${nm} off the ground plane`); }
      const hipS = dot(J.hipR, d) + 0.5 * P.legW, shS = dot(torso({ ...p, twist: 0 }, P).sR, d) + 0.6 * P.armW;
      if (Math.abs(hipS - G) > 0.01 || Math.abs(shS - G) > 0.02) say(`${set} t=${t.toFixed(2)} hip ${hipS.toFixed(2)} / shoulder ${shS.toFixed(2)} not both on the ground ${G.toFixed(2)}`);
      for (const k of ["kneeR", "kneeL", "ankleR", "ankleL", "head", "wristL", "wristR"]) if (dot(J[k], d) > G + 0.02) say(`${set} t=${t.toFixed(2)} ${k} under the ground`);
      rise = Math.max(rise, -dot(sub(torso(p, P).sL, sL0), d));
      if (prevH && prevH.pose !== p.hands.L.pose && dist3(prevH.at, p.hands.L.at) > 0.2) say(`${set} t=${t.toFixed(2)} hand pose swap during a jump`);
      prevH = p.hands.L; curlMax = Math.max(curlMax, p.hands.L.pose === "grip" ? 1 : 0); slideMax = Math.max(slideMax, dist3(p.hands.L.at, base.hands.L.at));
    }
    if (rise < 0.04) say(`${set} the top ribs rise only ${rise.toFixed(3)} hh with the breath`);
    if (!curlMax) say(`${set} the twitch never curls the hand`);
    if (slideMax < 0.1 || slideMax > 0.2) say(`${set} the twitch slides the hand ${slideMax.toFixed(2)} hh (want ~0.15)`);
  }
  ok(bad === 0, `lieSide: ${bad} problems`); console.log(`4 lieSide: ${SETS.length} sets x 37 ${bad ? "FAIL" : "ok"}`);
}

// ---- 5. lieProne
{
  let bad = 0; const say = (m) => { bad++; if (bad < 8) console.log("  prone: " + m); }, eyeGap = [];
  for (const set of SETS) {
    const P = propOf(set), r0 = lieProne(0, {}, set), sh0 = torso({ ...r0, breath: 0 }, P).chest;
    eyeGap.push([set, r0.binoc.eyeGap]);
    if (r0.binoc.eyeGap > 0.08) say(`${set} at rest the grips are ${r0.binoc.eyeGap.toFixed(2)} hh from the eyes`);
    // Bodom 3 Dec: lowered BINOC_DROP of the grips' height over the clearance (barrel radius + 0.15 hh x H / 7), the barrels (both ends, radius) never within 0.15 hh x H / 7 of the ground
    const lo = lieProne(0, { binoc: 1 }, set), B = lo.binoc, sc = P.H / 7, wantD = BINOC_DROP * (r0.binoc.grips.R[1] - (1.15 * B.r + 0.15 * sc)), got = B.drop;
    if (Math.abs(got - wantD) > 0.02 + BINOC_DROP * r0.binoc.eyeGap) say(`${set} binoculars lowered ${got.toFixed(2)} hh (want ${wantD.toFixed(2)})`);
    const lowB = Math.min(...[B.grips.L, B.grips.R].flatMap((g) => [-0.5, 1].map((s) => g[1] + s * B.F[1] * B.len))) - B.r; if (lowB < 0.15 * sc) say(`${set} lowered binoculars ${lowB.toFixed(2)} hh over the ground`);
    // the face looks along the binoculars (within 3 deg) unless the nod is at its lying cap
    { const R = torso(r0, P).Rh, gz = Math.atan2(R[1][2], R[2][2]) * 180 / Math.PI, aim = Math.atan2(-0.15, 1) * 180 / Math.PI; if (r0.head.nod > NOD_LYING + 0.5 && Math.abs(gz - aim) > 3) say(`${set} gaze ${gz.toFixed(1)} deg, the binoculars ${aim.toFixed(1)}`); if (r0.head.nod < NOD_LYING - 1e-9) say(`${set} nod ${r0.head.nod} past the lying cap`); }
    // push: chest 0.03 H up in all, the pelvis slides forward <= PUSH_SLIDE, the shoulder joints rise
    const pu = lieProne(0, { push: 1 }, set), ch1 = torso({ ...pu, breath: pu.breath - 0.03 * (0.5 - 0.5 * Math.cos(0)) }, P).chest;
    if (Math.abs(ch1[1] - sh0[1] - 0.03 * P.H) > 0.01) say(`${set} push lifts the chest ${(ch1[1] - sh0[1]).toFixed(3)} (want ${(0.03 * P.H).toFixed(3)})`);
    { const sl = pu.root[2] - r0.root[2], su = solve(pu, set).J.shoulderR[1] - solve(r0, set).J.shoulderR[1]; if (sl < -1e-9 || sl > PUSH_SLIDE + 1e-6) say(`${set} push slides the pelvis ${sl.toFixed(3)} hh`); if (su < 0.02) say(`${set} push lifts the shoulder joints only ${su.toFixed(3)} hh`); }
    let prevE = null;
    for (let i = 0; i <= 36; i++) {
      const t = i / 12, p = lieProne(t, { lowerAt: 0.6, pushAt: 1.7 }, set), J = solve(p, set).J;
      for (const S of ["L", "R"]) {
        const c = p.contacts["elbow" + S].p; if (dist3(J["elbow" + S], [c[0], 0.12, c[2]]) > 0.02) say(`${set} t=${t.toFixed(2)} elbow ${S} ${dist3(J["elbow" + S], [c[0], 0.12, c[2]]).toFixed(3)} hh off its contact`);
        if (prevE && dist3(prevE[S], c) > 1e-9) say(`${set} t=${t.toFixed(2)} elbow ${S} contact moved`);
        if (J["wrist" + S][1] < 0.05 || p.binoc.grips[S][1] < p.binoc.r) say(`${set} t=${t.toFixed(2)} hand ${S} under the ground`);
        if (dist3(gripOf(P, p.hands[S]), p.binoc.grips[S]) > 0.01) say(`${set} t=${t.toFixed(2)} hand ${S} off the binoculars`);
      }
      if (Math.abs(dist3(p.binoc.grips.L, p.binoc.grips.R) - dist3(r0.binoc.grips.L, r0.binoc.grips.R)) > 0.01) say(`${set} t=${t.toFixed(2)} the binoculars changed width`);
      for (const S of ["L", "R"]) if (!p.feet[S].planted || dist3(p.feet[S].ball, r0.feet[S].ball) > 1e-9) say(`${set} t=${t.toFixed(2)} foot ${S} moved`);
      prevE = { L: p.contacts.elbowL.p, R: p.contacts.elbowR.p };
    }
  }
  ok(bad === 0, `lieProne: ${bad} problems`); console.log(`5 lieProne: ${SETS.length} sets x 37; grips to eyes at rest (hh): ${eyeGap.map(([s, g]) => `${s} ${g.toFixed(2)}`).join(", ")} ${bad ? "FAIL" : "ok"}`);
}

// ---- 7. kneel on the HK sets
{
  let bad = 0, n = 0, worst = 0; const say = (m) => { bad++; if (bad < 8) console.log("  kneel: " + m); };
  const gap = (P, J, h, S) => { const top = [0, 0.44 * P.legW, 0], w = J["wrist" + S], a = add(w, mul(h.dir, 0.2 * P.hand)), b = add(w, mul(h.dir, P.hand)), c = add(J["hip" + S], top), e = add(J["knee" + S], top); let m = 9;
    for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) m = Math.min(m, dist3(add(a, mul(sub(b, a), i / 20)), add(c, mul(sub(e, c), j / 20)))); return m; };
  for (const set of HK_SETS) for (const dir of ["down", "up"]) for (const dur of [1.2, 1.6]) {
    const P = propOf(set);
    for (let i = 0; i <= 60 * (dur + 0.6); i++) {
      const t = i / 60, pose = kneel(t, { t0: 0.2, dur, dir }, set), { J, short } = solve(pose, set); n++;
      if (short.length) say(`${set} ${dir} t=${t.toFixed(2)} out of reach ${short.join("+")}`);
      for (const [key, c] of Object.entries(pose.contacts ?? {})) if (c.planted && dist3(J[key], [c.p[0], c.p[1] + 0.12, c.p[2]]) > 0.02) say(`${set} ${dir} t=${t.toFixed(2)} ${key} off its contact`);
      if (pose.contacts.kneeR?.planted) for (const S of ["L", "R"]) { const g = gap(P, J, pose.hands[S], S); worst = Math.max(worst, g); if (g > 0.05) say(`${set} ${dir} t=${t.toFixed(2)} ${S} palm ${g.toFixed(2)} hh off the thigh top`); }
    }
    const st = solve(kneel(dir === "down" ? 0 : 0.2 + dur + 0.01, { t0: 0.2, dur, dir }, set), set);
    if (st.short.length || Math.abs(st.J.pelvis[1] - solve(stand(0, {}, set), set).J.pelvis[1]) > 0.25) say(`${set} ${dir} standing end ${st.J.pelvis[1].toFixed(2)} not at standing height`);
  }
  ok(bad === 0, `kneel HK: ${bad} problems`); console.log(`7 kneel HK: ${HK_SETS.length} sets x down / up x 2 durations, ${n} samples, palms on the thighs (worst gap ${worst.toFixed(3)} hh) ${bad ? "FAIL" : "ok"}`);
}

// ---- 8. turn on the HK sets
{
  let bad = 0; const worst = {}, LEGJ = /^(pelvis|hip|knee|ankle|heel|ball|toe)/;
  for (const [nm, to, lim] of [["45", 45, 0.15], ["-45", -45, 0.15], ["180", 180, 1.25]]) for (const set of HK_SETS) {
    const P = propOf(set), sc = (k) => (LEGJ.test(k) ? P.hip / 3.6 : P.shoulder / 5.75);
    for (const off of [0, 1 / 48, 2 / 48, 3 / 48]) { let prev = null;
      for (let i = 0; i <= 48; i++) { const t = off + i / 12, { J } = solve(turn(t, { from: 0, to, t0: 0.3 }, set), set);
        if (prev) for (const k of Object.keys(J)) { const d = dist3(J[k], prev[k]) / sc(k); worst[nm] = Math.max(worst[nm] ?? 0, d); if (d > lim + 1e-9) { bad++; if (bad < 8) console.log(`  turn: ${nm} ${set} t=${t.toFixed(3)} ${k} ${d.toFixed(3)} hh per 1/12 s (limit ${lim})`); } }
        prev = J; } }
  }
  ok(bad === 0, `turn HK: ${bad} samples over the ceiling`); console.log(`8 turn HK: worst per 1/12 s ${Object.entries(worst).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(", ")} ${bad ? "FAIL" : "ok"}`);
}

// ---- 6. the sheet shots: determinism and the checks
const IDS = ["hk-ride-side", "hk-ride-34", "hk-helmet-34", "hk-helmet-side", "hk-lieside", "hk-lieside-top", "hk-prone-side", "hk-prone-34", "hk-kneel-side", "hk-kneel-34", "hk-helmet-fast-34"];
const SC = await import("./scenes/kit-moves.mjs");
{
  const ts = []; for (const x of SC.TIMELINE.filter((s) => IDS.includes(s.id))) for (let t = x.at; t < x.end; t += 0.29) ts.push(t);
  const a = ts.map((t) => SC.draw(t)), b = ts.slice().reverse().map((t) => SC.draw(t)).reverse();
  ok(ts.length > 0 && a.every((s, i) => s === b[i]), "sheet draw(t) differs between orders"); console.log(`6 determinism: ${ts.length} frames of ${IDS.length} shots ${fails ? "" : "ok"}`);
}
// right on purpose (shot id: kind: why); the director decides on these (builder rule: never widen a window by choice)
const EXPECTED = {
  "hk-ride-side": { ARM_RATIO: "maila.L, her far arm: the forearm runs forward along his far flank, toward the camera's depth axis, so it projects short (bones fixed, section 1); it is behind his body" },
  "hk-ride-34": { ARM_RATIO: "same far arm in 3/4: forearm along the depth axis" },
  "hk-lieside": { ARM_RATIO: "lying, seen from the front: the arm under the head runs overhead and back toward the camera, the forward arm points at the camera (foreshortened)", NECK_SHORT: "HK neck at rest is 0.057 head heights (limit 0.05); the head tilted onto the arm projects it at the limit" },
  "hk-lieside-top": { ARM_RATIO: "lying, seen from above: foreshortened forward arm", ELBOW_UP: "an upright-figure rule: lying, 'above the shoulder' is along the ground", NECK_SHORT: "same HK neck as hk-lieside" },
  "hk-prone-side": { HAND_SIZE: "hkBoy set (DESIGN-PEOPLE-HK, the other builder's set): hand 0.60 hh against a 2.0 hh drawn head = 0.43 head heights" },
  "hk-prone-34": { HAND_SIZE: "same hkBoy hand", ARM_RATIO: "3/4 view of a forearm raised toward the camera", CROSS: "upright-figure rule: the body lies along the view's depth axis, the near forearm reaching to the eyes (nod -75) passes the chest's screen x" },
};
{
  let unexpected = 0, total = 0;
  for (const [c, extra] of [["armcheck", ["--lib", "tools/svg2d/lib/kit/body.mjs"]], ["handcheck", []], ["headcheck", []], ["contactcheck", []]]) {
    const r = spawnSync("node", [`tools/svg2d/${c}.mjs`, "tools/svg2d/scenes/kit-moves.mjs", ...extra], { encoding: "utf8" });
    const warns = (r.stdout || "").split("\n").filter((l) => /\bWARN\b/.test(l) && IDS.some((id) => l.includes(`shot ${id} `)));
    let un = 0; for (const l of warns) { const m = l.match(/WARN (\w+)\s+shot (\S+)/); if (!(m && EXPECTED[m[2]]?.[m[1]])) { un++; console.log("  " + l.slice(0, 180)); } }
    total += warns.length; unexpected += un; console.log(`6 ${c}: ${warns.length} WARN on the HK move shots (${un} not expected)`);
  }
  ok(unexpected === 0, `${unexpected} unexpected check WARN lines on the HK move shots`);
}
console.log(fails ? `kit-moves-hk-selftest: ${fails} FAIL` : "kit-moves-hk-selftest: all ok");
process.exit(fails ? 1 : 0);

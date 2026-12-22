// Folklore limbs (4 Dec 2026, base step 2a; Jonny on the Tokoloshe final: "arms, hands, legs and feet dont look weird or glitched").
// ONE shared limb skeleton for every folklore figure, under each video's own painterly skin. Before, each video wrote its own rig
// (Tokoloshe people.mjs: own FK legs, own arm IK, own foot polygon) and shipped 157 arm warnings, wedge feet and backward knees.
// The bones are the character kit's (lib/kit/skeleton.mjs: fixed bone lengths, the slim folklore proportion sets, 3D two-bone IK);
// this file adds the guards and the shapes, and the video only paints:
//   const F = folkFigure({ owner: "girl", prop: "slimChild" })      // or prop: { ...a measured set } (creatures: CREATURES below)
//   const R = F.solve(pose, at)   at = { x, y (screen px of the floor point under the pelvis), k (px per head height), yaw, rot, dz }
//   R.P.kneeL -> [x, y, depth] screen joints; R.parts -> [{ name, side, depth, outline }] limb outlines in px, far first;
//   R.head = { x, y, k, yaw, tilt, nod } for the skin's head; R.torso = the chest / waist / pelvis points for the skin's body.
// pose = the kit pose (root, bend, pitch, side, twist, roll, head, breath; feet: { L: { ball, pitch, planted } } as IK targets;
//        hands: { L: { at: [x, y, z] figure space | px: [x, y] screen, elbow: pole, pose: "open" | "grip" | ... } }) plus
//        legs: { L: { hip, knee, splay, foot } } in degrees (FK, for sitting, kicking, lying, curled legs), legPole as in the kit.
// Guards (each one a glitch Jonny saw): knees never bend backwards (FK knee clamped 0-160, IK pole kept in front); the ankle stays
// in its range (toes never pulled up the shin, never folded back); an elbow never rises over the shoulder while the hand is below
// it; bones never stretch (the hand stops short of an out-of-reach target and says so in R.short); the foot is a real 3D foot
// (heel, arch, ball, toes) seen from any yaw, never a wedge; hands are the simple mitten (Jonny's simple-hands rule).
// Logs (so no rig is silent to the checks): logArm + logHand (armcheck, handcheck), logLeg (legcheck), logFoot when at.on names the
// floor's surface id (contactcheck). The limb gate (tools/svg2d/limbgate.mjs) reads them before any full render.
import { lerp, PROPS, propOf, solve, footFrame, ik2, project, unproject, mm, mv, Rx, Rz, add, sub, mul, len, unit, dist3, clamp, D2R } from "./kit/skeleton.mjs";
import { smooth } from "./oldcel.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { logFoot } from "./contacts.mjs";

export const KNEE = [0, 160], ANKLE = [-25, 60], HIP = [-45, 140], SPLAY = [-15, 70];

// folklore people sets: the kit's slim sets with narrower shoulders (a slim folklore body is about 2.2 head widths across the shoulders;
// the kit's 0.92 hh shoulder joint read as a broad box on the first base sheet). Pass these names or objects to folkFigure.
export const FOLK = {
  // hw: the hip joints sit inside the waist so the thighs start under it (no hip wider than the waist)
  slim: { ...PROPS.slim, sw: 0.66, hw: 0.36 }, slimWoman: { ...PROPS.slimWoman, sw: 0.6, hw: 0.38 }, slimChild: { ...PROPS.slimChild, sw: 0.56, hw: 0.3 },
  elder: { ...PROPS.elder, sw: 0.64, hw: 0.36, armW: 0.3, legW: 0.42 }, hag: { ...PROPS.hag, sw: 0.6, hw: 0.34, armW: 0.28, legW: 0.38 },
};
// creature sets, in head heights like the kit's PROPS (fields: see skeleton.mjs mk). creature: true = no human length limits in
// legcheck; arms and legs are still measured, fixed and guarded. The skin (horns, fur, claws drawn over the mitten) stays new per video.
const mk = (H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, x = {}) => ({ H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch: 0, creature: true, ...x });
export const CREATURES = {
  imp: mk(3.6, 1.2, 0.65, 0.18, 2.55, 2.62, 3.1, 0.62, 0.45, 0.95, 0.85, 0.7, 0.7, { armW: 0.3, legW: 0.38, hunch: 18 }),         // small, big head, long arms (Tokoloshe, Tiktik)
  tall: mk(11, 5.9, 3.15, 0.36, 9.2, 9.35, 10.1, 1.0, 0.6, 2.3, 2.0, 1.0, 1.25, { armW: 0.34, legW: 0.45 }),                         // tall thin figure (Erlking, Hidebehind)
  hag: mk(6.4, 3.3, 1.8, 0.26, 5.2, 5.3, 5.75, 0.8, 0.58, 1.3, 1.15, 0.75, 1.0, { hunch: 34, armW: 0.3, legW: 0.4 }),                 // bent old woman (Perchta, Adze in human form)
};
// a quadruped: spine length, leg bones (front / back) and the head, in head heights; drawn by solveBeast below
export const BEASTS = {
  dog: { body: 3.2, shoulderH: 2.6, hipH: 2.5, front: [1.2, 1.15], back: [1.3, 1.2], foot: 0.45, neck: 1.0, legW: 0.42, chest: 1.1 },
  cat: { body: 2.6, shoulderH: 1.9, hipH: 2.0, front: [0.9, 0.85], back: [1.05, 0.95], foot: 0.4, neck: 0.6, legW: 0.34, chest: 0.85 },
  goat: { body: 3.0, shoulderH: 2.9, hipH: 2.9, front: [1.35, 1.35], back: [1.5, 1.35], foot: 0.3, neck: 1.2, legW: 0.34, chest: 1.0 },
};

const P2 = (p) => [+p[0].toFixed(2), +p[1].toFixed(2)];
const hull = (pts) => {   // convex hull (monotone chain) of screen points
  const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
// a tapered limb outline from a screen axis and widths (px) along it: straight bones (no rubber curve), the joint rounded by a short fillet
export function tubeOutline(axis, widths) {
  const d = [];
  for (let i = 0; i < axis.length - 1; i++) { const a = axis[i], b = axis[i + 1], m = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (let j = 0; j < m; j++) d.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); }
  d.push([axis[axis.length - 1][0], axis[axis.length - 1][1]]);
  const N = d.length, A = [], B = [], cum = [0];
  for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const tot = cum[N - 1] || 1, seg = [0]; { let acc = 0; for (let i = 0; i < axis.length - 1; i++) { acc += Math.hypot(axis[i + 1][0] - axis[i][0], axis[i + 1][1] - axis[i][1]); seg.push(acc / tot); } }
  const wAt = (u) => { for (let i = 0; i < seg.length - 1; i++) if (u <= seg[i + 1] + 1e-9) { const v = (u - seg[i]) / ((seg[i + 1] - seg[i]) || 1); return widths[Math.min(i, widths.length - 1)] + (widths[Math.min(i + 1, widths.length - 1)] - widths[Math.min(i, widths.length - 1)]) * v; } return widths[widths.length - 1]; };
  for (let i = 0; i < N; i++) {
    const a = d[Math.max(0, i - 3)], b = d[Math.min(N - 1, i + 3)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const hw = wAt(cum[i] / tot) / 2;
    A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
  }
  const e = d[N - 1], s = d[0], w1 = widths[widths.length - 1] / 2, w0 = widths[0] / 2, cap = (c, r, from, to) => Array.from({ length: 5 }, (_, i) => { const a = from + (to - from) * (i + 1) / 6; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  const angE = Math.atan2(e[1] - d[Math.max(0, N - 2)][1], e[0] - d[Math.max(0, N - 2)][0]), angS = Math.atan2(s[1] - d[Math.min(N - 1, 1)][1], s[0] - d[Math.min(N - 1, 1)][0]);
  return smooth(A.concat(cap(e, w1, angE + Math.PI / 2, angE - Math.PI / 2), B.reverse(), cap(s, w0, angS + Math.PI / 2, angS - Math.PI / 2)), true, 6).map(P2);
}

// the 3D foot: a profile in the foot's own plane (heel, back of the heel, ankle, instep, ball, toe tip, sole) widened sideways,
// projected and wrapped in its hull: a rounded foot from any yaw, never a wedge. side = the figure's left in figure space.
function footOutline(J, S, P, proj) {
  const heel = J["heel" + S], ball = J["ball" + S], toe = J["toe" + S], ank = J["ankle" + S], F = P.foot;
  const fw = unit(sub(toe, heel)), up0 = sub(ank, heel), upv = unit(sub(up0, mul(fw, (up0[0] * fw[0] + up0[1] * fw[1] + up0[2] * fw[2])))), side = unit([fw[1] * upv[2] - fw[2] * upv[1], fw[2] * upv[0] - fw[0] * upv[2], fw[0] * upv[1] - fw[1] * upv[0]]);
  const at = (base, a, b) => add(add(base, mul(fw, a * F)), mul(upv, b * F));
  const prof = [at(heel, -0.06, 0.02), at(heel, -0.08, 0.14), at(heel, 0.02, 0.26), add(ank, mul(fw, -0.06 * F)), add(ank, mul(fw, 0.08 * F)), at(ball, -0.1, 0.16), at(ball, 0.06, 0.1), at(toe, -0.02, 0.06), at(toe, 0, 0.02), at(ball, 0.05, 0), at(heel, 0.1, 0)];
  const w = 0.2 * F, pts = [];
  for (const p of prof) { const wd = dist3(p, toe) < 0.45 * F ? w * 1.05 : w * 0.8; pts.push(proj(add(p, mul(side, wd))), proj(add(p, mul(side, -wd)))); }
  return smooth(hull(pts), true, 6).map(P2);
}
// the mitten hand (simple-hands rule): palm + joined fingers + a thumb lobe, along the forearm, in screen px
function handOutline(el, wr, size, pose = "open", thumbSide = 1) {
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), c = Math.cos(a), s = Math.sin(a), L = size * (pose === "grip" || pose === "hold" ? 0.78 : 0.88), W = size * 0.36;
  const loc = (u, v) => [wr[0] + c * u - s * v * thumbSide, wr[1] + s * u + c * v * thumbSide];
  const pts = [loc(-0.05 * L, -0.42 * W), loc(0.45 * L, -0.5 * W), loc(0.85 * L, -0.4 * W), loc(1.0 * L, -0.05 * W), loc(0.95 * L, 0.3 * W), loc(0.62 * L, 0.48 * W), loc(0.5 * L, 0.78 * W), loc(0.32 * L, 0.82 * W), loc(0.2 * L, 0.5 * W), loc(-0.05 * L, 0.42 * W)];
  return { outline: smooth(pts, true, 6).map(P2), tip: P2(loc(L, 0)), grip: P2(loc(0.5 * L, 0)) };
}

// the ankle angle in 3D (shin up vs heel -> toe): 90 standing, smaller = toes pulled up the shin
const ankleDeg = (J, S) => { const u = sub(J["knee" + S], J["ankle" + S]), v = sub(J["toe" + S], J["heel" + S]), c = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / ((len(u) * len(v)) || 1); return Math.acos(clamp(c, -1, 1)) / D2R; };

// FK leg (degrees) -> the foot target the kit IK reaches: thigh flexes forward by hip, the shin folds back by knee, the foot points by foot
function fkFoot(T, P, S, g, roll) {
  const sd = S === "L" ? 1 : -1, hipD = clamp(g.hip ?? 0, ...HIP), kn = clamp(g.knee ?? 0, ...KNEE), ft = clamp(g.foot ?? 0, ...ANKLE), sp = clamp(g.splay ?? 0, ...SPLAY);
  const R = mm(mm(T.Rl, Rz(-(roll ?? 0))), Rz(sd * sp)), hip = add(T.root, mv(mm(T.Rl, Rz(-(roll ?? 0))), [sd * P.hw, 0, 0]));
  const sh = hipD - kn, knee = add(hip, mv(R, mv(Rx(-hipD), [0, -P.thigh, 0]))), ankle = add(knee, mv(R, mv(Rx(-sh), [0, -P.shin, 0])));
  return { hip, knee, ankle, fdir: mv(R, mv(Rx(ft - sh), [0, 0, 1])) };
}

// the arm in SCREEN space (flat folklore drawing): the 3D solve says where the wrist goes and which side the elbow bends to; the arm
// is then laid out at full bone length in the picture plane, so it never foreshortens into a stub (ARM_SHORT / ARM_RATIO on
// Tokoloshe were 3D arms pointing at the camera, drawn flat). The elbow never rises over the shoulder while the wrist is below it.
// pose.hands[S].deep = true (21 Dec 2026) skips this: the arm is drawn as it projects, shorter where it points at or away from the camera (running to or from
// the camera, hands behind the back, a hug); 0..1 blends from the flat arm. stock.mjs then puts it in front of or behind the trunk by its depth.
// soft (at.soft, set by the stock's fine finish, 21 Dec 2026): a nearly straight arm whose elbow crosses from one side to the other passes through straight
// instead of jumping (the hard rule moved a hanging elbow 0.4 hh in one frame of every turn, at yaw ~22); a clearly bent arm keeps the hard rule.
export function flatArm(S, E3, W, L1, L2, headH, soft = false) {
  const dx = W[0] - S[0], dy = W[1] - S[1], D = Math.max(Math.abs(L1 - L2) + 1e-3, Math.min(Math.hypot(dx, dy), 0.999 * (L1 + L2))), ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), nx = -uy, ny = ux;
  const p = (E3[0] - S[0]) * nx + (E3[1] - S[1]) * ny, at = (sd) => [S[0] + ux * a + nx * h * sd, S[1] + uy * a + ny * h * sd];
  const lower = at(1)[1] >= at(-1)[1] ? 1 : -1;
  let sd = Math.abs(p) > 0.25 * h ? Math.sign(p) : lower;
  if (W[1] > S[1] && at(sd)[1] < S[1] - 0.1 * headH) sd = -sd;
  if (soft && h > 1e-6) { const q = clamp(p / (0.6 * h), -1, 1), b = clamp((h / L1 - 0.5) / 0.25, 0, 1), up = W[1] > S[1] && at(Math.sign(q) || 1)[1] < S[1] - 0.1 * headH; if (!up) sd = q * (1.5 - 0.5 * q * q) * (1 - b) + sd * b; }
  const e = at(sd), w = [S[0] + ux * D, S[1] + uy * D];
  return { elbow: [e[0], e[1], E3[2]], wrist: [w[0], w[1], W[2]] };
}

export function folkFigure({ owner = "fig", prop = "slim", creature = null } = {}) {
  const P = propOf(typeof prop === "string" && FOLK[prop] ? FOLK[prop] : prop), isCreature = creature ?? !!P.creature;
  return {
    owner, P,
    solve(pose = {}, at = { x: 540, y: 1600, k: 100 }) {
      const ps = { ...pose, hands: { ...(pose.hands ?? {}) }, feet: { ...(pose.feet ?? {}) } }, Y = (at.yaw ?? 0) + (pose.yaw ?? 0);
      // the knees always bend forward: a pole behind the leg is moved in front
      if (ps.legPole && ps.legPole[2] < 0.3) ps.legPole = [ps.legPole[0], ps.legPole[1], 0.3];
      if (ps.legPoles) ps.legPoles = Object.fromEntries(Object.entries(ps.legPoles).map(([S, v]) => [S, v[2] < 0.3 ? [v[0], v[1], 0.3] : v]));
      const fk = {};
      if (pose.legs) { const T0 = solve({ ...ps, feet: {}, hands: {} }, P).T; for (const S of ["L", "R"]) if (pose.legs[S]) fk[S] = fkFoot(T0, P, S, pose.legs[S], pose.roll); }
      // first pass for the shoulders (the hand targets given in screen px are unprojected at the shoulder's depth)
      const first = solve({ ...ps, hands: {} }, P);
      for (const S of ["L", "R"]) {
        const h = ps.hands[S]; if (!h) continue;
        const sh = first.J["shoulder" + S], sd = S === "L" ? 1 : -1, hh = { ...h };
        if (h.px) { const sp = project(sh, at, Y, first.J.pelvis); hh.at = unproject(h.px, at, Y, sp[2]); }
        const tgt = hh.at ?? add(sh, [sd * 0.05, -(P.ua + P.fa) * 0.985, 0]);
        // ELBOW_UP guard: with the hand below the shoulder the elbow pole is below the shoulder too
        let pole = hh.elbow ?? add(sh, [sd * 0.4, -1, -0.6]);
        if (Array.isArray(pole) && tgt[1] < sh[1] && pole[1] > sh[1] - 0.2) pole = [pole[0], sh[1] - 1, pole[2]];
        ps.hands[S] = { ...hh, at: tgt, elbow: pole };
      }
      let { J, short, T } = solve(ps, P);
      // ANKLE guard (IK feet): a deep bend would pull the toes up the shin; the heel lifts (foot pitch about the ball) until the ankle
      // is back in its range, the way a person rises onto the ball of the foot in a crouch
      for (let i = 0; i < 6; i++) {
        const tight = ["L", "R"].filter((S) => !(pose.legs?.[S]) && ankleDeg(J, S) < 68);
        if (!tight.length) break;
        for (const S of tight) { const f = ps.feet[S] ?? { ball: [(S === "L" ? 1 : -1) * 0.3, 0, 0], planted: true }; ps.feet[S] = { ...f, pitch: Math.min(60, (f.pitch ?? 0) + 10) }; }
        ({ J, short, T } = solve(ps, P));
      }
      // FK legs: hip, knee, ankle straight from the angles (exact bone lengths by construction), heel / ball / toe on the FK foot direction
      for (const S of Object.keys(fk)) {
        const f = fk[S], dir = f.fdir, down = unit(sub(f.ankle, f.knee)), F = P.foot;
        J["hip" + S] = f.hip; J["knee" + S] = f.knee; J["ankle" + S] = f.ankle;
        J["heel" + S] = add(add(f.ankle, mul(dir, -0.25 * F)), mul(down, P.ankle)); J["ball" + S] = add(add(f.ankle, mul(dir, 0.47 * F)), mul(down, P.ankle)); J["toe" + S] = add(J["ball" + S], mul(dir, 0.28 * F));
      }
      const proj = (p) => project(p, at, Y, J.pelvis), Pp = {};
      for (const key of Object.keys(J)) Pp[key] = proj(J[key]);
      for (const S of ["L", "R"]) { const dp = +(ps.hands[S]?.deep ?? 0); if (dp >= 1) continue; const f = flatArm(Pp["shoulder" + S], Pp["elbow" + S], Pp["wrist" + S], P.ua * at.k, P.fa * at.k, at.k, at.soft); if (dp) for (const [q, v] of [["elbow" + S, f.elbow], ["wrist" + S, f.wrist]]) f[q] = v.map((x, i) => lerp(x, Pp[q][i], dp)); Pp["elbow" + S] = dp ? f["elbow" + S] : f.elbow; Pp["wrist" + S] = dp ? f["wrist" + S] : f.wrist; }
      const k = at.k, parts = [], cy = Math.cos(Y * D2R), sy = Math.sin(Y * D2R), rot = (at.rot ?? 0) * D2R;
      // fwd for legcheck: the screen direction the figure faces, as long as the legs' bend plane faces the camera (its normal, the
      // figure's x axis, along the view): 1 side-on, 0 front-on, whatever the body's pitch (lying, curled)
      const fwd3 = mv(T.Rl, [0, 0, 1]), x3 = mv(T.Rl, [1, 0, 0]), side = Math.abs(-x3[0] * sy + x3[2] * cy), fx = fwd3[0] * cy + fwd3[2] * sy, fy = -fwd3[1], fl = Math.hypot(fx, fy) || 1;
      const fwd = [(fx * Math.cos(rot) - fy * Math.sin(rot)) / fl * side, (fx * Math.sin(rot) + fy * Math.cos(rot)) / fl * side];
      const fore = (a, b, L) => Math.min(1, Math.hypot(Pp[b][0] - Pp[a][0], Pp[b][1] - Pp[a][1]) / (L * k));
      for (const S of ["L", "R"]) {
        const h = ps.hands[S] ?? {}, armW = P.armW * k, legW = P.legW * k, o = `${owner}.${S}`;
        // arm + hand
        const el = Pp["elbow" + S], wr = Pp["wrist" + S], shp = Pp["shoulder" + S], hand = handOutline(el, wr, P.hand * k, h.pose, (S === "L" ? 1 : -1) * (cy >= 0 ? 1 : -1));
        parts.push({ name: "arm" + S, side: S, depth: (shp[2] + el[2] + wr[2]) / 3, outline: tubeOutline([shp, el, wr], [armW * 1.05, armW * 0.8, armW * 0.6]) });
        parts.push({ name: "hand" + S, side: S, depth: wr[2] + 0.01, outline: hand.outline });
        const ea = logArm({ owner: o, shoulder: P2(shp), elbow: P2(el), wrist: P2(wr), k: 1, headH: k, headW: 0.8 * k, handLen: P.hand * k, sleeveW: armW, cuff: P2(wr), glove: P2(wr), midX: Pp.neck[0], side: Math.abs(sy) >= 0.45, creature: isCreature, holding: h.pose === "grip" || h.pose === "hold" || h.pose === "pinch" || !!h.holds, ...(h.deep ? { deep: true, fore: 0.5 } : {}) });
        logHand({ owner: o, wrist: P2(wr), tip: hand.tip, grip: hand.grip, pose: h.pose ?? "open", headH: k, holds: h.holds, reach: h.reach, touch: h.touch === "self" ? { id: o } : h.touch });
        // leg + foot
        const hp = Pp["hip" + S], kn = Pp["knee" + S], an = Pp["ankle" + S], foreL = Math.min(fore("hip" + S, "knee" + S, P.thigh), fore("knee" + S, "ankle" + S, P.shin));
        parts.push({ name: "leg" + S, side: S, depth: (hp[2] + kn[2] + an[2]) / 3, outline: tubeOutline([hp, kn, an], [legW * 1.15, legW * 0.72, legW * 0.5]) });
        parts.push({ name: "foot" + S, side: S, depth: an[2] + 0.005, outline: footOutline(J, S, P, proj) });
        const planted = !fk[S] && (ps.feet[S]?.planted ?? true) && Math.abs(at.rot ?? 0) < 30;   // a lying figure (at.rot +-90) stands on nothing
        logLeg({ owner: o, fig: owner, hip: P2(hp), knee: P2(kn), ankle: P2(an), heel: P2(Pp["heel" + S]), toe: P2(Pp["toe" + S]), k: 1, headH: k, fwd: [+fwd[0].toFixed(3), +fwd[1].toFixed(3)], fore: foreL < 0.97 ? foreL : 1, planted, pelvis: P2(Pp.pelvis), creature: isCreature });
        if (planted && at.on) logFoot({ owner: o, at: P2(Pp["ball" + S]), planted: true, on: at.on });
        if (ea && wr[2] < Pp.chest[2] - 0.1 && Math.abs(sy) > 0.3) ea.under = true;
      }
      parts.sort((a, b) => a.depth - b.depth);
      return {
        J, P: Pp, parts, short, fwd, Y,
        head: { x: Pp.head[0], y: Pp.head[1], k, yaw: Y + (pose.head?.yaw ?? 0), tilt: (pose.head?.tilt ?? 0) + (at.rot ?? 0), nod: pose.head?.nod ?? 0 },
        torso: { neck: Pp.neck, chest: Pp.chest, waist: Pp.waist, pelvis: Pp.pelvis, shoulderL: Pp.shoulderL, shoulderR: Pp.shoulderR, hipL: Pp.hipL, hipR: Pp.hipR },
        far: (part) => part.depth < Pp.chest[2],   // drawn behind the torso
      };
    },
  };
}

// ---- quadruped (dog, cat, goat, or a BEASTS-shaped set): spine from hips to shoulders, four IK legs with the same guards and logs.
// pose = { lift (hh, body up / down), pitch (deg, nose up +), feet: { FL, FR, BL, BR: { ball: [x, 0, z] } } (defaults: under the body),
//          neck (deg up), gait: { t, speed } (a walk cycle when feet are not given) }
export function solveBeast(set, pose = {}, at = { x: 540, y: 1600, k: 100 }, owner = "beast") {
  const B = typeof set === "string" ? BEASTS[set] : set, Y = (at.yaw ?? 0) + (pose.yaw ?? 0), k = at.k, pit = (pose.pitch ?? 0) * D2R;
  const hipC = [0, B.hipH + (pose.lift ?? 0), -B.body / 2], shC = add(hipC, [0, Math.sin(pit) * B.body + (B.shoulderH - B.hipH), Math.cos(pit) * B.body]);
  const J = { hips: hipC, shoulders: shC, head: add(shC, [0, Math.sin(((pose.neck ?? 30) * D2R)) * B.neck, Math.cos(((pose.neck ?? 30) * D2R)) * B.neck]) }, parts = [], short = [];
  const proj = (p) => project(p, at, Y, J.hips), cy = Math.cos(Y * D2R), sy = Math.sin(Y * D2R), fwd = [+sy.toFixed(3), 0];
  const g = pose.gait, step = (ph) => { if (!g) return [0, 0]; const u = ((g.t * (g.speed ?? 1) + ph) % 1 + 1) % 1; return u < 0.5 ? [Math.sin(u * 2 * Math.PI) * 0.25, (u - 0.25) * 1.6] : [0, (0.75 - u) * 1.6]; };
  for (const [name, root, [L1, L2], ph] of [["FL", shC, B.front, 0], ["FR", shC, B.front, 0.5], ["BL", hipC, B.back, 0.5], ["BR", hipC, B.back, 0]]) {
    const sd = name[1] === "L" ? 1 : -1, hip = add(root, [sd * B.chest * 0.35, 0, 0]), st = step(ph), ball = pose.feet?.[name]?.ball ?? [hip[0], st[0], hip[2] + st[1]];
    const front = name[0] === "F", ankle = add(ball, [0, B.foot * 0.5, front ? -B.foot * 0.3 : -B.foot * 0.5]);
    // front legs bend the elbow back, back legs bend the knee forward and the hock back: the pole says which, never the other way
    const r = ik2(hip, ankle, L1, L2, add(hip, front ? [0, -1, -0.6] : [0, -1, 1]));
    if (r.short) short.push(name);
    // the paw: forward, tipped down until it is at least 70 deg off the lower leg (never bent up against it)
    const up = unit(sub(r.joint, r.end)); let paw = [0, 0, 1];
    for (let i = 0; i < 12 && Math.acos(clamp(paw[0] * up[0] + paw[1] * up[1] + paw[2] * up[2], -1, 1)) / D2R < 70; i++) paw = unit(sub(paw, mul(up, 0.2)));
    const sole = add(r.end, [0, -B.foot * 0.5, 0]), P = [hip, r.joint, r.end].map(proj), toe = proj(add(sole, mul(paw, B.foot * 0.8))), heel = proj(add(sole, mul(paw, -B.foot * 0.1)));
    J[name] = { hip, knee: r.joint, ankle: r.end };
    parts.push({ name: "leg" + name, side: name, depth: (P[0][2] + P[1][2] + P[2][2]) / 3, outline: tubeOutline(P, [B.legW * k, B.legW * k * 0.7, B.legW * k * 0.45]) });
    logLeg({ owner: `${owner}.${name}`, fig: `${owner}.${front ? "front" : "back"}`, hip: P2(P[0]), knee: P2(P[1]), ankle: P2(P[2]), heel: P2(heel), toe: P2(toe), k: 1, headH: k, fwd: front ? [-fwd[0], -fwd[1]] : fwd, toeFwd: fwd, creature: true, planted: !g, pelvis: P2(proj(front ? shC : hipC)) });
  }
  parts.sort((a, b) => a.depth - b.depth);
  return { J, parts, short, Y, spine: [proj(hipC), proj(shC)], head: { ...Object.fromEntries([["x", proj(J.head)[0]], ["y", proj(J.head)[1]]]), k, yaw: Y } };
}

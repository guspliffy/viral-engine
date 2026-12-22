// Moves of the stock birds: a script [{ at, do, ... }] -> state(t). Postures stay until the next one; gestures come and go on top; fly takes off, flies and lands. Table: ANIMALS.md
import { planner, mixPose, env, jerks, blinkAt, ease, lerp, clamp, wrap, hash, D2R } from "./kit.mjs";
const POSTURES = new Set(["stand", "perch", "alert", "sleep", "sit", "cower"]), WAYS = new Set(["walk", "run", "hop", "turn", "fly"]);
export function birdScript(A, script = [], o = {}) {
  const S = script.map((m) => ({ ...m })).sort((a, b) => a.at - b.at), sz = A.size, seed = A.seed, B = A.B, FL = B.fly, f0 = Math.sqrt(A.q.legs), start = o.start ?? "stand";
  const ways = S.filter((m) => WAYS.has(m.do)).map((m) => {
    if (m.do === "fly") { const dist = (m.dist ?? 0) / sz, dur = m.dur = m.dur ?? Math.max(0.9, Math.hypot(dist, (m.up ?? 0) / sz) / FL.speed * (sz > 1.2 ? 1 : 1) + (m.enter ? 0 : 0.35) + (m.exit ? 0 : 0.4)); return { at: m.at, dist, side: (m.side ?? 0) / sz, turn: m.turn ?? 0, dur, enter: m.enter, exit: m.exit, gait: { T: 0.5, duty: 0.5, ph: [0, 0], lift: 0.01, r0: 0.5 }, name: "fly", m }; }
    const g = A.gait[m.gait ?? (m.do === "turn" ? (A.kind === "small" ? "hop" : "walk") : m.do)], only = m.do === "turn", v = g.speed * f0 * (m.speed ?? 1), dist = (m.dist ?? (only ? 0 : g.speed * 2 * sz)) / sz, turn = m.turn ?? 0, ramp = (m.enter ? 0 : 0.15) + (m.exit ? 0 : 0.15);
    let dur = m.dur ?? Math.max(only ? 0.4 : 0.3, Math.max(Math.abs(dist) / v, Math.abs(turn) / 200) + ramp); const T = g.T * f0 / Math.sqrt(m.speed ?? 1); if (g.hop) dur = Math.max(1, Math.round(dur / T)) * T; m.dur = dur;
    return { at: m.at, dist, side: (m.side ?? 0) / sz, turn, dur, enter: m.enter, exit: m.exit, gait: { ...g, T, lift: g.lift * A.q.legs * (only ? 0.6 : 1) }, name: m.do, m };
  });
  const plan = planner(ways, A.home), rootOf = (t) => plan.root(t), inv = (w, R) => { const c = Math.cos(R.h * D2R), s = Math.sin(R.h * D2R), dx = w[0] - R.x, dz = w[1] - R.z; return [dx * c + dz * s, -dx * s + dz * c]; }, put = (h, R) => { const c = Math.cos(R.h * D2R), s = Math.sin(R.h * D2R); return [R.x + h[0] * c - h[1] * s, R.z + h[0] * s + h[1] * c]; };
  // ---- flights: height over the start place, and the floor the bird stands on after it (up = the branch or roof it lands on)
  let fl0 = 0; const flights = ways.filter((w) => w.name === "fly").map((w) => { const m = w.m, a = { ...w, y0: m.enter ? (m.from ?? fl0 * sz) / sz : fl0, y1: ((m.enter && m.from == null ? fl0 * sz : m.enter ? 0 : fl0 * sz) + (m.up ?? 0)) / sz, arc: (m.arc ?? (m.enter || m.exit ? 0 : 18 * Math.min(1, w.dur))) * (m.arc != null ? 1 / sz : B.pose.stand.ch / 16), f: (m.beat ?? 1) * FL.f, glide: m.glide ?? FL.glide }; fl0 = a.y1; return a; });
  const flightY = (a, t) => { const u = clamp((t - a.at) / a.dur); let y; if (a.enter && a.exit) y = lerp(a.y0, a.y1, u); else if (a.enter) y = lerp(a.y0, a.y1, 1 - (1 - u) ** 2); else if (a.exit) y = lerp(a.y0, a.y1, 0.25 * u * u + 0.75 * u); else y = lerp(a.y0, a.y1, ease(u * 1.12)) + a.arc * (1 - (1 - clamp(u / 0.45)) ** 2) * (1 - ease((u - 0.5) / 0.5)); return y; };
  const floorAt = (t) => { let y = 0; for (const a of flights) if (t >= a.at + a.dur * (a.exit ? 1e9 : 1)) y = a.y1; else if (t >= a.at) y = a.enter ? a.y1 : t < a.at + a.dur * 0.5 ? a.y0 : a.y1; else if (a.enter && a === flights[0]) y = a.y1; return y; };
  // ---- postures
  const sp = { stand: 0.35, perch: 0.35, alert: 0.16, sleep: 1, sit: 0.7, cower: 0.18 }, posts = [];
  for (const m of S) if (POSTURES.has(m.do)) posts.push({ at: m.at, d: m.in ?? sp[m.do], n: m.do }); else if (WAYS.has(m.do)) { const last = posts.at(-1)?.n ?? start; if (last !== "stand" && last !== "alert" && !(m.do === "turn" && last === "perch")) posts.push({ at: m.at - (m.enter ? 0 : 0.22), d: 0.24, n: "stand" }); if (m.do === "fly" && !m.exit && m.perch) posts.push({ at: m.at + m.dur - 0.05, d: 0.3, n: "perch" }); }
  posts.sort((a, b) => a.at - b.at);
  const G = S.filter((m) => !WAYS.has(m.do) && !POSTURES.has(m.do)), mood = o.mood ?? "calm", flapPh = (a, t) => (t - a.at) * a.f;
  return (t) => {
    let P = A.poses[start]; for (const q of posts) { if (t <= q.at) break; P = mixPose(P, A.poses[q.n], ease((t - q.at) / q.d)); } P = { ...P, hx: 0, hy: 0, plume: 0, comb: 0, pull: 0 };
    const root = rootOf(t), pc = plan.pace(t), g = pc.gait, onFoot = g && pc.w.name !== "fly", v = onFoot ? pc.v : 0, asleep = P.lid > 0.6 ? 1 : 0;
    const feet = [0, 1].map((i) => { const f = plan.foot(i, t); return { p: f.p, y: f.lift, down: f.down, u: f.u, toe: f.down ? 0 : Math.sin(Math.PI * clamp(f.u ?? 0)) * 0.75 * (f.f ?? 1), tuck: 0 }; });
    let y = floorAt(t), hop = 0;
    if (v > 0 || (g && g.hop)) {
      const c = pc.c, st = 2 * Math.PI * c;
      if (g.hop) { hop = 0.8 * (feet[0].y + feet[1].y) / 2; const a = hop / (g.lift * A.q.legs || 1), dn = Math.max(0, Math.sin(2 * Math.PI * (c + 0.12))) * v; P.ch -= 0.09 * A.poses.stand.ch * dn * (1 - a); P.pitch += 8 * a * v; P.open = Math.max(P.open, 0.0); feet.forEach((f) => { f.y -= hop; f.toe = f.y + hop > 0.01 ? 0.6 : 0; }); }
      else { P.ch += -0.025 * A.poses.stand.ch * v * (0.5 + 0.5 * Math.cos(2 * st)); P.roll = 0; P.tailUp += 2 * v * Math.sin(2 * st);
        if (g.bobH) { const step = Math.abs(pc.w.dist) / Math.max(0.01, pc.w.dur) * g.T / 2, a = Math.min(step * 0.34, B.neck * 0.26), q = ((2 * c + 0.1) % 1 + 1) % 1; P.hx += v * a * (q < 0.6 ? lerp(1, -1, q / 0.6) : lerp(-1, 1, ease((q - 0.6) / 0.4))); P.hy += v * a * 0.12 * Math.sin(2 * Math.PI * q); }
        else P.hx += v * B.neck * 0.05 * Math.sin(2 * st);
        P.sway = (g.sway ?? 0) * v * Math.sin(st); P.headR -= 0.3 * (P.sway ?? 0);
        if (g === A.gait.run || g.speed > A.gait.walk.speed * 1.6) { P.pitch -= 10 * v; P.neckA -= 14 * v; if (A.kind !== "gull") { P.open = Math.max(P.open, 0.2 * v); P.flap = -40; } } }
    }
    // life: the head of a bird is still, jumps, is still
    const idle = jerks(t, seed + 5, A.B.owl ? 1.3 : 0.45, A.B.owl ? 3.4 : 1.7, A.B.owl ? 0.24 : 0.07), live = (1 - asleep) * (o.still ? 0 : 1) * (1 - 0.7 * Math.min(1, v)); P.headY += idle[0] * (A.B.owl ? 46 : 32) * live; P.headR += idle[1] * (A.B.owl ? 6 : 13) * live; P.headP += idle[2] * 7 * live; P.neckL *= 1 + 0.06 * idle[2] * live;
    const breath = Math.sin(t * (mood === "scared" ? 13 : asleep ? 2 : 3.4) + seed), tw = jerks(t, seed + 60, 1.2, 3.8, 0.1); if (!asleep) P.tailUp += tw[0] * 5; P.plume += 3 * Math.sin(t * 1.9 + seed) + v * 6 * Math.sin(t * 9); P.comb += 0.25 * (idle[0] - jerks(t - 0.08, seed + 5, 0.45, 1.7, 0.07)[0]) + v * 0.3 * Math.sin(t * 17);
    let blink = asleep ? 0 : blinkAt(t, seed, A.B.owl ? 3.6 : 2.4, A.B.owl ? 0.26 : 0.1);
    // ---- flight
    for (const a of flights) {
      const t0 = a.at, t1 = a.at + a.dur, inA = a.enter ? 1 : ease((t - t0 + 0.02) / 0.12), outA = a.exit ? 1 : 1 - ease((t - t1 - 0.02) / 0.3), on = Math.min(inA, outA); if (t > t0 - 0.2 && t < t0 && !a.enter) { const e = Math.sin(Math.PI * clamp((t - t0 + 0.2) / 0.26)); P.ch *= 1 - 0.16 * e; P.neckA -= 8 * e; P.pitch += 6 * e; }   // the crouch before the jump
      if (!a.exit && t > t1 && t < t1 + 0.4) P.ch *= 1 - 0.13 * Math.sin(Math.PI * clamp((t - t1) / 0.36)) ** 2; if (on <= 0 || (t < t0 && !a.enter)) continue;
      const off = a.enter ? 0 : 1 - ease((t - t0) / 0.5), land = a.exit ? 0 : ease((t - t1 + 0.42) / 0.34) * (t > t1 ? outA : 1), ph = flapPh(a, t), cyc = 1.9 + 0.4 * hash(3, seed), q = ((t - t0) / cyc + 0.15) % 1, rest = a.glide > 0 ? ease((q - (1 - a.glide)) / 0.12) * (1 - ease((q - 0.94) / 0.06)) * (1 - off) * (1 - land) * ease((t - t0 - 0.5) / 0.3 + (a.enter ? 9 : 0)) : 0;
      const c = Math.cos(2 * Math.PI * ph), sn = Math.sin(2 * Math.PI * ph), amp = FL.amp * (1 + 0.35 * off + 0.3 * land) * (1 - rest), mid = lerp(FL.mid, FL.bound ? 0 : 9, rest) + 14 * land;
      const air = on * clamp((t - t0) / 0.14 + (a.enter ? 9 : 0)); const y2 = flightY(a, t); if (t <= t1) y = y2 + (1 - land) * (1 - rest) * ease((t - t0 - 0.25) / 0.3 + (a.enter ? 9 : 0)) * 0.05 * B.pose.stand.ch * -c;
      P.open = Math.max(P.open, on * (FL.bound ? 1 - 0.95 * rest : 1)); P.flap = lerp(-70, mid + amp * c, 1); P.hand = -amp * 0.42 * Math.cos(2 * Math.PI * (ph - 0.2)) * -0.6 - (sn > 0 ? 0 : 1) * amp * 0.16 * -sn * -1; P.pull = (1 - rest) * 0.75 * Math.max(0, -sn) * (1 - 0.3 * land); P.twist = (1 - rest) * 14 * sn - 34 * land;
      const cruise = FL.pitch + (a.exit || a.enter ? clamp((a.y1 - a.y0) / Math.max(1, a.dist), -0.5, 0.5) * 34 : 0), pit = lerp(cruise, A.poses.stand.pitch, 0) + 26 * off + 40 * land; P.pitch = lerp(P.pitch, pit, air); P.neckA = lerp(P.neckA, 12 + 0.45 * pit, air); P.neckL = lerp(P.neckL, A.B.owl ? 0.8 : A.kind === "hen" || A.kind === "rooster" ? 0.8 : 0.85, air); P.headP = lerp(P.headP, -4 - 16 * land, air); P.headY *= 1 - 0.75 * air; P.headR *= 1 - 0.8 * air; P.tailFan = Math.max(P.tailFan, (0.25 + 0.75 * Math.max(land, off * 0.7)) * air); P.tailUp = lerp(P.tailUp, B.tail.up > 30 ? -30 : -10 * land, air); P.air = Math.max(P.air, t < t1 ? air : 0); P.bank = (a.turn ?? 0) * 0.2 * air;
      // legs: they push till they are straight, leave the ground, fold under the tail; before landing they reach forward and down
      const R0 = plan.root(t0), R1 = plan.root(t1 + 1e-4), fly = t < t1; if (fly) { const cp = Math.cos(P.pitch * D2R), sn2 = Math.sin(P.pitch * D2R), L = B.legs, hipY = P.ch + L.at[0] * sn2 + L.at[1] * cp, hipX = L.at[0] * cp - L.at[1] * sn2, full = A.reach * 0.96, fl = t < t0 + a.dur * 0.5 ? a.y0 : a.y1, e = a.enter ? 1 : ease((t - t0 - 0.16) / 0.3), e2 = a.exit ? 0 : ease((t - t1 + 0.45) / 0.3), tk = e * (1 - e2);
        feet.forEach((f, i) => { const h = A.home[i], ground = -(y - fl), wNear = a.exit ? 0 : clamp((t - t1 + 0.16) / 0.1), st = a.enter ? h : inv(put(h, R0), root), en = a.exit ? h : inv(put(h, R1), root), hang = [t < t0 + a.dur / 2 ? lerp(st[0], hipX - 2, ease((t - t0 - 0.1) / 0.15)) : lerp(h[0] + 0.16 * A.reach, en[0], wNear), h[1]], yy = Math.max(ground, hipY - Math.sqrt(Math.max(1, full * full - (hang[0] - hipX) ** 2))), tx = hipX - A.reach * 0.42 * cp, ty = hipY - A.reach * (0.2 + 0.42 * sn2) ; f.down = yy <= ground + 1e-6 && tk < 0.001 && (t < t0 + 0.1 || wNear >= 1); f.p = [lerp(hang[0], tx, tk), lerp(hang[1], h[1] * 0.8, tk)]; f.y = lerp(yy, ty, tk); f.tuck = tk; f.toe = f.down ? 0 : lerp(0.35, 0.1, tk); }); }
    }
    // ---- gestures
    for (const m of G) {
      const d = m.dur ?? { peck: 0.5 * (m.n ?? 2), call: { caw: 0.5, hoot: 1.5, cluck: 0.3, peep: 0.22, sing: 0.9, mew: 0.8, crow: 1.9 }[B.call] * (m.n ?? (B.call === "crow" || B.call === "hoot" ? 1 : 2)), preen: 1.8, shake: 0.9, flap: 1.2, start: 0.5, drink: 1.6 }[m.do] ?? 1.4, e = env(t, m.at, d, m.in ?? 0.14, m.out ?? 0.18), u = t - m.at; if (e <= 0) continue; const face = (ang) => clamp(wrap(ang - (root.h + (o.yaw ?? 90))), A.B.owl ? -180 : -130, A.B.owl ? 180 : 130), quick = ease(u / 0.09) * (1 - ease((u - d + 0.09) / 0.09));
      switch (m.do) {
        case "peck": { const N = m.n ?? 2, q = clamp(u / d) * N, i = Math.min(N - 1, Math.floor(q)), r = q - i, hit = r < 0.35 ? ease(r / 0.35) : r < 0.5 ? 1 : 1 - ease((r - 0.5) / 0.5), low = env(t, m.at, d, 0.2, 0.28); P.down = Math.max(P.down, low * lerp(0.55, 1, hit)); P.pick = (hash(i, seed + 9) - 0.4) * B.neck * 0.3; P.pitch -= low * (A.B.owl ? 40 : 24) + 6 * hit * low; P.ch -= low * 0.1 * A.poses.stand.ch; P.jaw = Math.max(P.jaw, low * 0.5 * (r > 0.42 && r < 0.72 ? 1 : 0)); P.tailUp += 12 * low * (B.tail.up > 30 ? 0 : 1); break; }
        case "drink": { const a = env(t, m.at, d * 0.5, 0.2, 0.2), b = env(t, m.at + d * 0.5, d * 0.5, 0.2, 0.2); P.down = Math.max(P.down, a); P.pitch -= 24 * a; P.ch -= 0.1 * a * A.poses.stand.ch; P.headP += 48 * b; P.jaw = Math.max(P.jaw, 0.3 * b * Math.max(0, Math.sin(u * 16))); break; }
        case "look": P.headY = lerp(P.headY, m.yaw != null ? face(m.yaw) : m.deg ?? 0, m.slow ? ease(u / (m.slow)) * (1 - ease((u - d + 0.3) / 0.3)) : quick); P.headP += quick * (m.up ?? 0); P.headR *= 1 - quick; break;      // yaw: in the picture (0 = at us), deg: from its own beak. slow: seconds for the turn (owl)
        case "tilt": P.headR = lerp(P.headR, m.deg ?? (A.B.owl ? 62 : 34), A.B.owl ? e : quick); break;
        case "preen": P.preen = env(t, m.at, d, 0.3, 0.3); P.jaw = Math.max(P.jaw, 0.25 * P.preen * Math.max(0, Math.sin(u * 26))); P.hx += 0; P.puff += 0.35 * P.preen; break;
        case "shake": { const q = Math.sin(u * 48); P.puff += 1.3 * e; P.headR += 26 * q * e; P.tailUp += 9 * q * e; P.open = Math.max(P.open, 0.16 * e * (0.6 + 0.4 * q)); P.flap = -62; P.lid = Math.max(P.lid, 0.8 * e); P.hackle += 0.6 * e; break; }
        case "ruffle": P.puff += 1.1 * e; P.hackle += e; break;
        case "flap": { const q = 2 * Math.PI * (m.beat ?? 1) * Math.min(5.5, FL.f * 1.1) * u; P.open = Math.max(P.open, e); P.flap = 22 + 46 * Math.cos(q); P.hand = 16 * Math.cos(q - 1.2); P.pull = 0.6 * Math.max(0, -Math.sin(q)); P.pitch += 18 * e; P.ch += 0.05 * A.poses.stand.ch * e; P.neckA += 6 * e; P.tailFan = Math.max(P.tailFan, 0.5 * e); break; }
        case "spread": P.open = Math.max(P.open, e); P.flap = m.deg ?? 20; P.puff += 0.7 * e; P.hackle += e; P.tailFan = Math.max(P.tailFan, e); break;   // the threat: wings wide, everything ruffled
        case "start": { P.neckL *= 1 + 0.35 * e; P.neckA += 10 * e; P.pitch += 8 * e; P.ch += 0.05 * A.poses.stand.ch * e; P.wide = Math.max(P.wide, e); P.puff -= 0.4 * e; blink *= 1 - e; P.open = Math.max(P.open, 0.22 * Math.exp(-u * 5) * e); break; }
        case "call": { const N = m.n ?? (B.call === "crow" || B.call === "hoot" ? 1 : 2), per = d / N, r = ((u / per) % 1 + 1) % 1, b = u < d && u > 0 ? Math.sin(Math.PI * clamp(r / 0.62)) : 0; blink = 0;
          if (B.call === "caw") { P.jaw = Math.max(P.jaw, 0.95 * b); P.pitch -= 12 * b; P.neckL *= 1 + 0.28 * b; P.neckA = lerp(P.neckA, 24, 0.7 * b); P.headP = lerp(P.headP, 6, b); P.tailFan = Math.max(P.tailFan, 0.5 * b); P.open = Math.max(P.open, 0.14 * b); P.hackle += 0.5 * b; P.headY *= 1 - e; }
          else if (B.call === "crow") { const w = env(t, m.at, d, 0.4, 0.35); P.neckA = lerp(P.neckA, 82, w); P.neckL *= 1 + 0.24 * w; P.headP = lerp(P.headP, 34, w); P.pitch += 16 * w; P.ch += 0.05 * A.poses.stand.ch * w; P.jaw = Math.max(P.jaw, w * ease((u - 0.35) / 0.15) * (0.8 + 0.12 * Math.sin(u * 34)) * (u > 0.62 && u < 0.72 ? 0.5 : 1)); P.lid = Math.max(P.lid, 0.8 * w); P.hackle += 0.8 * w; P.headY *= 1 - w; P.headR *= 1 - w; P.open = Math.max(P.open, 0.08 * w); }
          else if (B.call === "hoot") { const w = env(t, m.at, d, 0.25, 0.3); P.pitch -= 16 * w; P.puff += (m.screech ? 0.2 : 0.8) * w; P.neckA -= 12 * w; P.headP += 6 * w; P.jaw = Math.max(P.jaw, w * (m.screech ? 1.3 : 0.3)); P.lid = Math.max(P.lid, (m.screech ? 0 : 0.45) * w); if (m.screech) { P.neckL *= 1 + 0.4 * w; P.wide = Math.max(P.wide, w); } }
          else if (B.call === "mew") { P.jaw = Math.max(P.jaw, 0.9 * b); P.neckL *= 1 + 0.35 * e; P.headP += 30 * b; P.neckA += 14 * b; P.pitch += 6 * e; P.headY *= 1 - e; }
          else if (B.call === "sing") { P.headP += 26 * e; P.neckL *= 1 + 0.2 * e; P.pitch += 8 * e; P.jaw = Math.max(P.jaw, e * (0.55 + 0.35 * Math.sin(u * 31) * Math.sin(u * 7.3 + 1))); P.puff += 0.35 * e; P.tailUp -= 6 * e * Math.sin(u * 20) * 0.5; }
          else { P.jaw = Math.max(P.jaw, 0.75 * b); P.headP += 8 * b; P.neckL *= 1 + 0.06 * b; } break; }
        case "tail": P.tailUp += e * (m.deg ?? 25); P.tailFan = Math.max(P.tailFan, e * (m.fan ?? 0)); break;
        default: throw new Error(`${A.kind}: no move "${m.do}"`);
      }
    }
    if (mood === "scared") { P.hx += 0.02 * B.neck * Math.sin(t * 61); P.wide = Math.max(P.wide, 0.7); }
    P.jaw = clamp(P.jaw, 0, 1.4); P.puff = Math.max(-0.4, P.puff);
    return { t, pose: P, feet, root: { x: root.x * sz, z: root.z * sz, h: root.h, y: (y + hop) * sz }, floor: floorAt(t) * sz, breath, blink, v };
  };
}
birdScript.moves = [...POSTURES, ...WAYS];

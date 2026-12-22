// Folklore stock: life in the movement (21 Dec 2026, Jonny's pick B). Stock moves were right in every still and stiff in motion: head,
// chest and arms moved on the same frame, moves stopped dead, skirts were rigid, a listener was a still picture. One wrapper, opt-in:
//
//   import { live } from "./life.mjs";
//   const f = (t) => play(t, ...clips);                          // any state function: play(), a clip's at(t), walkTo, turnTo, carry().play
//   const L = live(person, f, { seed: 3 });                      // build it ONCE per person and shot, outside draw(t)
//   const s = L(t);                                              // { pose, yaw, x }: draw it exactly like play()'s state
//
// What it adds (feet, pelvis height and every held or touching hand stay where f put them):
//   order     eyes 0.17 s, head 0.09 s, chest 0.04 s ahead of the hips; free arms come last and swing past, then settle
//   settle    trunk and free arms are damped springs: they pass the end of a move once (about a tenth) and come to rest
//   cloth     pose.cloth.swing (skirt, dress and robe hems, draw.mjs skirtPts), pose.plait and pose.lag trail the body and swing out
//   idle      small head drift, eye darts, a slow weight shift, a blink on a fast head turn
//   listen    the head turns to the speaker after 0.2 s, leans in and nods on the beats you give
// o = { seed: 1        different per person, or two people breathe and look in step
//       amount: 1      0..1.5 scales order + settle + cloth;   idle: 1   scales drift, darts and the weight shift (0 for a held breath / a corpse)
//       pin: []        ["L", "R"] arms that must not lag (a hand on a moving thing drawn by the board). Hands that hold, touch, fold or
//                      rest in sit / kneel are pinned by themselves.
//       listen: []     [{ at, to, toward: yaw deg (+90 = screen right), beats: [t, ...], tilt: 4 }] }
// Do not wrap: strike / blows timed to a frame (use amount 0.4), lie.mjs and hammock.mjs poses, a figure inside embrace.mjs.
//
// Monsters, necks, tails, tentacles: chain() = a spine of n parts (default 3) where each part follows the one before it later and softer:
//   chain(t, { root: (t) => [x, y], aim: (t) => deg, len: [a, b, c] px, bend: (t) => deg over the whole chain, wave: { amp: 4, hz: 0.5 } })
//   -> [{ x, y, ang }] n + 1 points, root first; ang = the part's own angle (deg, 0 = right, -90 = up on screen). Draw ribs, plates, suckers on it.
// follow(g, t, { hz, damp }) = any number or vector g(t) as a damped spring (ears, chains, a lamp on a string).
// All deterministic: every value comes from f on t - 1 s .. t + 0.2 s; no state, no random, no clock.
import { lerp, clamp, smooth } from "../../kit/skeleton.mjs";

const TAU = Math.PI * 2, STEP = 1 / 30, BACK = 36;   // the springs start 1.2 s back: everything older has died out
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const wrap = (y) => ((((y % 360) + 540) % 360) - 180);
const soft = (d, cap) => cap * Math.tanh(d / cap);   // small offsets pass, big ones stop at cap

// a list of samples (oldest first, STEP apart) -> the spring's value at the last one
function spring(v, hz, damp) {
  const w = TAU * hz, SUB = 4, h = STEP / SUB;
  let y = v[0], s = 0;
  for (let i = 1; i < v.length; i++) for (let j = 1; j <= SUB; j++) { const x = lerp(v[i - 1], v[i], j / SUB); s += h * (w * w * (x - y) - 2 * damp * w * s); y += h * s; }
  return y;
}
export function follow(g, t, { hz = 1.6, damp = 0.45 } = {}) {
  const q = []; for (let i = BACK; i >= 0; i--) q.push(g(t - i * STEP));
  return Array.isArray(q[0]) ? q[0].map((_, k) => spring(q.map((v) => v[k]), hz, damp)) : spring(q, hz, damp);
}

export function chain(t, o) {
  const len = o.len ?? [100, 90, 70], n = len.length, wv = o.wave ?? {}, hz = o.hz ?? 1.9, damp = o.damp ?? 0.5, late = o.late ?? 0.05;
  let [x, y] = o.root(t), ang = 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 0, g = (s) => o.aim(s) + (o.bend?.(s) ?? 0) * u;
    ang = i === 0 ? g(t) : follow((s) => g(s - late * i), t, { hz: hz * (1 - 0.45 * u), damp });
    ang += (wv.amp ?? 0) * (0.3 + 0.7 * u) * Math.sin(TAU * ((wv.hz ?? 0.5) * t - 0.16 * i) + (wv.phase ?? 0));
    out.push({ x, y, ang });
    x += len[i] * Math.cos(ang * Math.PI / 180); y += len[i] * Math.sin(ang * Math.PI / 180);
  }
  out.push({ x, y, ang });
  return out;
}

const SPINE = ["pitch", "bend", "side", "twist"], SIDES = ["L", "R"];
const exprObj = (e) => (typeof e === "object" && e ? e : { state: e ?? "calm" });

export function live(person, f, o = {}) {
  const amt = o.amount ?? 1, idle = o.idle ?? 1, seed = o.seed ?? 1, pin = new Set(o.pin ?? []), memo = new Map();
  const degLag = person.id?.hair === "bonnet" || person.id?.hair === "nightcap" || person.id?.garment === "gown";   // their pose.lag is in degrees
  // what the springs need from f at a time, kept only while ONE frame is worked out: f may read the frame's camera or seat, so a state kept from the frame before a cut put the old
  // framing's pose into the first frames after it (The Lusca, 22 Dec 2026: a one-frame flash at 5.13, 8.73 and 68.53 s, and frames that depended on the drawing order)
  const at = (t) => {
    const key = Math.round(t * 1e4);
    let q = memo.get(key);
    if (!q) {
      const s = f(Math.max(0, t)), p = s.pose, Y = (s.yaw ?? s.Y ?? 0) + (p.yaw ?? 0), h = p.head ?? {}, c = p.cloth ?? {}, root = p.root ?? [0, 0, 0], cos = Math.cos(Y * Math.PI / 180), sin = Math.sin(Y * Math.PI / 180);
      const low = Math.max(c.sit ?? 0, c.kneel ?? 0, c.tent ?? 0), free = {}, hand = {};
      for (const S of SIDES) {
        const a = p.hands?.[S], fold = p.fold?.[S];
        hand[S] = a?.at ? a.at.map((v, i) => v - root[i]) : null;
        free[S] = !a?.at || pin.has(S) || a.touch || a.deep || a.pose === "hold" || a.pose === "grip" || a.pose === "pinch" || fold ? 0 : (1 - clamp(low * 3)) * (1 - (c.run ?? 0));
      }
      const still = SIDES.every((S) => p.feet?.[S]?.planted !== false) ? 1 - clamp(low * 3) : 0;
      q = { s, Y, head: Y + (h.yaw ?? 0), nod: h.nod ?? 0, tilt: h.tilt ?? 0, trunk: SPINE.map((n) => p[n] ?? 0), hand, free, still, X: s.x + root[0] * cos + root[2] * sin };
      memo.set(key, q);
    }
    return q;
  };
  const heard = (t, a) => (a ? smooth((t - a.at - 0.2) / 0.4) * (1 - smooth((t - a.to) / 0.5)) : 0);
  const listenAt = (t) => (o.listen ?? []).find((a) => t >= a.at && t < a.to + 0.5);

  return (t) => {
    memo.clear();
    const now = at(t), s = now.s, p = { ...s.pose, yaw: 0 }, past = [];
    for (let i = BACK; i >= 0; i--) past.push(at(t - i * STEP));
    // yaw over the window without the jump at +-180
    const near = (q, k) => now[k] + wrap(q[k] - now[k]), ahead = (dt, k) => near(at(t + dt), k);
    const low = Math.max(p.cloth?.sit ?? 0, p.cloth?.kneel ?? 0, p.cloth?.tent ?? 0);

    // chest: a hair ahead of the hips in a turn, then the spring
    const twist = soft((ahead(0.04, "Y") - now.Y) * amt, 10);
    SPINE.forEach((n, i) => { p[n] = now.trunk[i] + soft((spring(past.map((q) => q.trunk[i]), 2.1, 0.5) - now.trunk[i]) * amt, 5) + (n === "twist" ? twist : 0); });

    // head: where f has it 0.09 s from now, eyes 0.08 s before that; small drift when nothing happens
    const lead = 0.09 * amt, a = listenAt(t), wa = heard(t, a);
    let hy = now.head + soft(ahead(lead, "head") - now.head, 25), nod = at(t + lead).nod, tilt = at(t + lead).tilt;
    const speed = Math.abs(ahead(0.05, "head") - near(at(t - 0.05), "head")) / 0.1, calm = idle * (1 - clamp(speed / 40));
    const wob = (k, T) => 0.6 * Math.sin(TAU * (t / T + hash(seed, k))) + 0.4 * Math.sin(TAU * (t / (T * 0.43) + hash(seed, k + 9)));
    hy += 2.2 * wob(1, 5.3) * calm; nod += 1.1 * wob(2, 4.1) * calm; tilt += 1.6 * wob(3, 6.7) * calm;
    if (a) {
      const to = now.Y + clamp(wrap(a.toward - now.Y), -60, 60);
      hy = lerp(hy, to, wa); tilt += (a.tilt ?? 4) * wa * (to >= now.Y ? 1 : -1); p.pitch += 2 * wa;
      for (const b of a.beats ?? []) { const u = t - b - 0.12; if (u > 0 && u < 0.9) nod += 7 * wa * Math.sin(TAU * u / 0.55) * Math.exp(-3.2 * u) * (u < 0.275 ? 1 : 0.7); }
    }
    p.head = { ...(p.head ?? {}), yaw: hy - now.Y - (p.twist - now.trunk[3]), nod, tilt };

    // eyes: ahead of the head; a dart every 0.9-2.4 s when calm (a look the board set stays)
    const e = exprObj(p.expr);
    let look = e.look ?? p.look ?? 0;
    look += soft((ahead(lead + 0.08, "head") - ahead(lead, "head")) * amt / 14, 0.8) + (a ? 0.7 * Math.sign(wrap(a.toward - now.head)) * (heard(t + 0.15, a) - wa) + 0.3 * wa * Math.sin(a.toward * Math.PI / 180) : 0);
    if (calm > 0 && e.look == null && p.look == null) {
      const slot = 1.7, i = Math.floor(t / slot + hash(seed, 40)), u = (t / slot + hash(seed, 40) - i) * slot, t1 = 0.2 + 0.8 * hash(seed, i), t2 = t1 + 0.35 + 0.5 * hash(seed + 5, i);
      look += (hash(seed + 11, i) < 0.55 ? 0 : 1) * (hash(seed + 7, i) < 0.5 ? -0.45 : 0.45) * smooth((u - t1) / 0.07) * (1 - smooth((u - Math.min(t2, slot - 0.08)) / 0.07)) * calm;
    }
    let blink = e.blink ?? p.blink ?? 0;
    if (amt > 0) for (let i = 0; i < 5; i++) {   // the head starts a fast turn: one blink over 5 frames
      const v = (q) => Math.abs(wrap(at(q + 0.033).head - at(q).head)) / 0.033, tc = t - i * STEP;
      if (v(tc) > 80 && v(tc - STEP) <= 80) { blink = Math.max(blink, [0.5, 1, 1, 0.6, 0.2][i]); break; }
    }
    p.expr = { ...e, look: clamp(look, -1, 1), blink }; p.blink = blink;

    // the slow weight shift: hips and hanging hands together, only with both feet down for a while (the legs take it up at the knee)
    let base = 1; for (let i = -6; i <= 8; i++) base = Math.min(base, at(t - i * 0.05).still);
    const settled = base * smooth(past.slice(-15).reduce((m, q) => m + q.still, 0) / 15 * 2 - 1) * (1 - clamp(speed / 40)) * idle;
    const sh = 0.03 * wob(4, 7.3) * settled;
    if (p.root) p.root = [p.root[0] + sh, p.root[1] - 0.012 * settled, p.root[2]];
    p.side += 18 * sh;

    // free arms: spring on the hand (measured from the hips), eased out before a hand starts to hold or fold
    if (p.hands) {
      p.hands = { ...p.hands };
      for (const S of SIDES) {
        const h = p.hands[S]; if (!h?.at) continue;
        let w = 1; for (let i = -5; i <= 5; i++) w = Math.min(w, at(t + i * 0.04).free[S] + Math.abs(i) / 8);
        w = clamp(w) * amt;
        const d = [0, 1, 2].map((k) => (w > 0 && past.every((q) => q.hand[S]) ? soft((spring(past.map((q) => q.hand[S][k]), 2.4, 0.5) - now.hand[S][k]) * w, 0.16) : 0)), g = now.free[S] ? sh : 0;
        d[0] += g;
        p.hands[S] = { ...h, at: h.at.map((v, k) => v + d[k]), ...(h.elbow ? { elbow: h.elbow.map((v, k) => v + 0.5 * d[k]) } : {}) };
      }
    }

    // cloth and hair: they trail where the body went (hh, + = screen right)
    const trail = (hz, damp) => spring(past.map((q) => q.X + 0.0035 * near(q, "Y")), hz, damp) - (now.X + 0.0035 * now.Y);
    const hem = soft(trail(1.25, 0.32) * amt, 0.2) * (1 - 0.8 * clamp(low)), tip = soft(trail(1.6, 0.3) * amt, 0.14);
    p.cloth = { ...(p.cloth ?? {}), swing: (p.cloth?.swing ?? 0) + hem };
    p.plait = s.pose.plait ?? 90 * tip * (1 - 0.5 * (p.cloth.run ?? 0)) + (p.cloth.run ? 6 * p.cloth.run * Math.sin(TAU * t / 0.73) : 0);
    if (s.pose.lag == null) p.lag = degLag ? 60 * tip : tip;
    return { ...s, pose: p, yaw: wrap(now.Y), x: s.x };
  };
}

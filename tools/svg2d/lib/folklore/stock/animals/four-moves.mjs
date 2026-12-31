// Moves of the stock dog and cat: a script [{ at, do, ... }] -> state(t). Postures stay until the next one; gestures (head, tail, voice) come and go on top. Table of all of them: ANIMALS.md
import { planner, mixPose, env, jerks, blinkAt, ease, clamp, lerp, hash, wrap } from "./kit.mjs";

const POSTURES = new Set(["stand", "sit", "lie", "sleep", "cower", "growl", "arch", "stalk", "sniff", "eat"]), GAITS = new Set(["walk", "trot", "run", "turn", "back"]);
export function fourScript(A, script = [], o = {}) {
  const S = script.map((m) => ({ ...m })).sort((a, b) => a.at - b.at), seed = A.seed, sz = A.size, cat = A.kind === "cat";
  // ---- ways
  const ways = S.filter((m) => GAITS.has(m.do)).map((m) => {
    const g = A.gait[m.gait ?? (m.do === "turn" || m.do === "back" ? "walk" : m.do)], f = Math.sqrt(A.q.legs), turnOnly = m.do === "turn", v = g.speed * f * (m.speed ?? 1), dist = ((m.do === "back" ? -1 : 1) * (m.dist ?? (turnOnly ? 0 : 100))) / sz, turn = m.turn ?? 0, ramp = (m.enter ? 0 : 0.22) + (m.exit ? 0 : 0.25);
    const dur = m.dur ?? Math.max(turnOnly ? 0.5 : 0.4, Math.max(Math.abs(dist) / v, Math.abs(turn) / (cat ? 150 : 125)) + ramp), T = g.T * f / (m.dur && dist ? clamp((Math.abs(dist) / v + ramp) / m.dur, 0.7, 1.5) : Math.sqrt(m.speed ?? 1)); m.dur = dur;
    return { at: m.at, dist, side: (m.side ?? 0) / sz, turn, dur, enter: m.enter, exit: m.exit, gait: { ...g, T, lift: g.lift * A.q.legs * (m.do === "back" ? 0.8 : 1) }, name: m.do };
  });
  const plan = planner(ways, A.home), base = o.start ?? "stand";
  // ---- postures: a list of [from, seconds, name]
  const speedP = { sit: cat ? 0.55 : 0.7, lie: 0.9, sleep: 1.1, stand: 0.55, cower: 0.22, growl: 0.35, arch: 0.24, stalk: 0.5, sniff: 0.6, eat: 0.6 }, posts = [];
  for (const m of S) if (POSTURES.has(m.do)) posts.push({ at: m.at, d: m.in ?? speedP[m.do], n: m.do === "eat" ? "sniff" : m.do, m }); else if (GAITS.has(m.do) && !(m.keep ?? false)) { const last = posts.at(-1)?.n ?? base, low = last === "stalk" || last === "growl" || last === "sniff"; if (!low && last !== "stand") posts.push({ at: m.at - (m.enter ? 0 : 0.45), d: 0.5, n: "stand", m }); }
  posts.sort((a, b) => a.at - b.at);
  const poseAt = (t) => { let p = A.poses[base], off = [p.dF, p.dF, p.dH, p.dH]; const mv = [0, 0, 0, 0]; for (const q of posts) { if (t <= q.at) break; const u = (t - q.at) / q.d, e = ease(u), to = A.poses[q.n]; if (!to) throw new Error(`${A.kind} has no "${q.n}"`); off = off.map((v, i) => { const g = i < 2 ? to.dF : to.dH, x = clamp((u - (i % 2 ? 0.25 : 0)) / 0.75); mv[i] = Math.min(Math.hypot(v[0] - g[0], v[1] - g[1]) * 0.22, cat ? 2 : 4) * Math.sin(Math.PI * x); return [lerp(v[0], g[0], ease(x)), lerp(v[1], g[1], ease(x))]; }); p = mixPose(p, to, e); } return { p, mv, off }; };   // one foot of a pair steps after the other
  const G = S.filter((m) => !GAITS.has(m.do) && !POSTURES.has(m.do)), eat = S.filter((m) => m.do === "eat"), mood = o.mood ?? "calm";
  return (t) => {
    const { p, mv, off } = poseAt(t), P = { ...p, wag: 0, pant: 0, tip: 0, look: [0, 0], stretch: p.stretch ?? 0 }, root = plan.root(t), pc = plan.pace(t), g = pc.gait, v = pc.v, c = pc.c;
    const feet = [0, 1, 2, 3].map((i) => { const f = plan.foot(i, t); return { p: f.p, off: off[i], lift: f.lift + mv[i], u: f.u, f: f.f ?? 0, down: f.down && mv[i] < 0.02, w: f.w }; });
    let y = 0, breath = Math.sin(t * (mood === "scared" ? 9 : 2.6) + seed);
    P.hip = p.hip.slice(); P.ch = p.ch.slice();
    if (v > 0.001) {
      const w2 = 2 * Math.PI * c, flex = g.flex ?? 0, L = A.q.legs;
      if (flex) { const fx = Math.sin(w2 + 0.4); P.hip[1] += v * g.bob * L * Math.sin(w2 + 1.9); P.ch[1] += v * g.bob * L * Math.sin(w2 + 3.9); P.arch += v * (cat ? 3 : 4.2) * Math.max(0, fx) - v * 1; P.hip[0] += v * (cat ? 1.6 : 3) * fx; P.ch[0] -= v * (cat ? 1 : 1.6) * fx; P.neckA += v * (cat ? -18 : -22) + v * g.nod * Math.sin(w2 + 1); P.tailA += v * (cat ? 12 : -22) + 8 * v * Math.sin(w2); P.tailC *= 1 - 0.8 * v; P.ear = Math.max(P.ear, 0.55 * v); P.hip[1] -= v * 1.5 * L; P.ch[1] -= v * 1.5 * L; }
      else { P.hip[1] += v * g.bob * Math.cos(2 * w2 + 0.6); P.ch[1] += v * g.bob * Math.cos(2 * w2 + 2.2); P.neckA += v * g.nod * Math.sin(2 * w2 + 0.4) + (g.T < 0.6 ? -6 * v : -4 * v); P.headP -= v * g.nod * 0.5 * Math.sin(2 * w2 + 0.4); P.wag += v * (cat ? 5 : 9) * Math.sin(w2); }
    }
    // life: breath, ears, blinks, tail
    const asleep = p.lid > 0.6 ? 1 : 0, idle = jerks(t, seed + 5, cat ? 1.2 : 1.4, cat ? 3.4 : 3.8, 0.22), liveH = (1 - asleep) * (1 - Math.min(1, v * 2)) * (o.still ? 0 : 1) * (mood === "scared" ? 0.4 : 1);
    P.headY += idle[0] * 13 * liveH; P.headP += idle[1] * 4 * liveH; P.headR += idle[2] * 3.5 * liveH; P.neckA += idle[1] * 2.5 * liveH;
    P.neckA += breath * 0.5; P.hip[1] += breath * 0.1 * (cat ? 0.4 : 1); P.ch[1] += breath * 0.16 * (cat ? 0.4 : 1);
    if (cat) { P.tip += 7 * Math.sin(t * 1.7 + seed) * (1 - asleep * 0.8); P.tailC += 1.6 * Math.sin(t * 0.9 + seed * 2) * (1 - (P.tailW ?? 0)) * (1 - P.fluff); if (P.tailW) P.tailW *= 1 + 0.07 * Math.sin(t * 1.6 + seed) * (1 - asleep); }
    if (P.fluff > 0.3 || p.ear > 0.8) { P.hip[0] += 0.12 * Math.sin(t * 53) * (cat ? 0.5 : 1); P.ch[0] += 0.12 * Math.sin(t * 47 + 1) * (cat ? 0.5 : 1); }   // the shiver of an angry or frightened animal
    const fl = [0, 1].map((e) => { const q = t / 2.7 + hash(e, seed + 30), i = Math.floor(q), u = (q - i) * 2.7 - 0.4 - hash(i, seed + e) * 1.6; return u > 0 && u < 0.24 && hash(i, seed + 40 + e) > 0.35 ? Math.sin(Math.PI * u / 0.24) : 0; });
    let blink = asleep ? 0 : blinkAt(t, seed, cat ? 4.6 : 3.2, cat ? 0.24 : 0.16);
    for (const m of eat) { const e = env(t, m.at + 0.5, m.dur ?? 3); P.jaw += e * 0.18 * Math.max(0, Math.sin((t - m.at) * 15)); P.headP += e * 5 * Math.sin((t - m.at) * 7.5); P.neckA += e * 2.2 * Math.sin((t - m.at) * 7.5 + 1); }
    for (const m of G) {
      const d = m.dur ?? { bark: 0.4 * (m.n ?? 2), howl: 2.6, hiss: 0.9, meow: 0.7, yawn: 1.5, shake: 1, start: 0.6 }[m.do] ?? 1.6, e = env(t, m.at, d, m.in ?? 0.22, m.out ?? 0.32), u = t - m.at; if (e <= 0) continue; const face = (ang) => clamp(wrap(ang - (root.h + (o.yaw ?? 90))), -115, 115);
      switch (m.do) {
        case "lookUp": P.neckA += e * 14; P.headP += e * (m.deg ?? 34); P.look = [0, -0.4 * e]; break;
        case "lookDown": P.neckA -= e * 26; P.headP -= e * (m.deg ?? 22); break;
        case "look": P.headY = lerp(P.headY, m.yaw != null ? face(m.yaw) : m.deg ?? 0, e); P.headP += e * (m.up ?? 0); break;               // yaw: in the picture (0 = at us), deg: from its own nose (+ = its left)
        case "tilt": P.headR += e * (m.deg ?? 22); P.ear -= 0.1 * e; break;
        case "ears": P.ear = lerp(P.ear, m.back ?? 1, e); break;
        case "wag": { const f = m.fast ?? 1; P.wag += e * 38 * Math.sin(u * 15 * f); P.tailA += e * (P.hip[1] > 25 * A.q.legs ? -32 : 0); P.hip[1] += 0; break; }
        case "pant": P.jaw = Math.max(P.jaw, e * (0.42 + 0.1 * Math.sin(u * 20))); P.pant = e; breath = lerp(breath, 2.4 * Math.sin(u * 20), e); P.ear = Math.max(P.ear, 0.2 * e); break;
        case "bark": { const per = d / (m.n ?? 2), q = (u % per) / per, b = u < d ? Math.sin(Math.PI * clamp(q / 0.5)) : 0; P.jaw = Math.max(P.jaw, 0.8 * b); P.headP += 12 * b; P.neckA += 9 * b; P.ch[1] += 1.6 * b * (1 - Math.min(1, p.flatF ?? 0)); P.ear = Math.max(P.ear, 0.45 * b); P.stretch += b; break; }
        case "howl": P.neckA += e * 34; P.headP += e * 58; P.jaw = Math.max(P.jaw, 0.42 * e * ease((u - 0.25) / 0.3) * (1 + 0.06 * Math.sin(u * 21))); P.ear = Math.max(P.ear, 0.8 * e); P.lid = Math.max(P.lid, 0.85 * e); P.stretch += e * 1.2; break;
        case "hiss": P.jaw = Math.max(P.jaw, e * 0.95); P.snarl = Math.max(P.snarl, e); P.ear = Math.max(P.ear, e); P.neckA -= e * 4; break;
        case "meow": P.jaw = Math.max(P.jaw, 0.62 * Math.sin(Math.PI * clamp(u / d))); P.headP += 9 * e; break;
        case "yawn": P.jaw = Math.max(P.jaw, 1.05 * e); P.headP += 16 * e; P.lid = Math.max(P.lid, e); P.ear = Math.max(P.ear, 0.5 * e); break;
        case "start": { const b = e * Math.exp(-u * 3); P.hip[1] -= 2.4 * b * (cat ? 0.6 : 1); P.neckA += 16 * e; P.headP += 5 * e; P.wide = e; P.ear = lerp(P.ear, -0.05, e); blink = blink * (1 - e); break; }
        case "shake": { const q = Math.sin(u * 42); P.headR += e * 24 * q; P.wag += e * 30 * Math.sin(u * 42 - 1.4); P.ear = Math.max(P.ear, e * (0.5 + 0.5 * q)); P.lid = Math.max(P.lid, e); break; }
        case "tail": P.tailA += e * (m.deg ?? 40); break;
        case "lash": P.wag += e * 46 * Math.sin(u * 8); break;
        default: throw new Error(`${A.kind}: no move "${m.do}"`);
      }
    }
    return { t, pose: P, feet, root: { x: root.x * sz, z: root.z * sz, h: root.h }, breath, blink, earFlick: fl, v };
  };
}
fourScript.moves = [...POSTURES, ...GAITS];

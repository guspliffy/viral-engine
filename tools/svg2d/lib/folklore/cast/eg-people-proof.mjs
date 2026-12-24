// Proof sheets of designer P: node tools/svg2d/lib/folklore/cast/eg-people-proof.mjs <what> [args]   -> out/eg-P/
import * as EG from "../../legend-eg-look.mjs";
import * as HD from "./eg-heads.mjs";
import { sheet, label } from "../../../../../storyboards/series/legend/egle/proof/shot.mjs";
import { makeEgle } from "../base/people/eg-egle.mjs";
import { makeKid } from "../base/people/eg-kids.mjs";
import { makeBrother } from "../base/people/eg-brothers.mjs";
import { scene, camera, resetIds, solved as solvedOf } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import * as MV from "./eg-moves.mjs";
import { dry } from "../base/limbs.mjs";
import { flatHand, held, tremble } from "./eg-hands.mjs";
import * as EP from "../../legend-eg-plan.mjs";
const O = new URL("../../../../../out/eg-P/", import.meta.url).pathname, [, , what, ver = "a", ...A] = process.argv;
const bg = (W, H, c = "#7d8f92") => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const J = {
  // turn <who> : one head from many sides
  async turn() { const who = A[0], f = HD[who], x = A[1] ? JSON.parse(A[1]) : {}; EG.resetIds(); EG.mood(x.mood ?? "gold"); let s = ""; const L = [[0, 0], [30, 0], [60, 0], [90, 0], [130, 0], [180, 0], [-40, 0], [-90, 0], [-130, 0], [0, -28], [0, 28], [45, 25]]; L.forEach(([yaw, pitch], i) => { const h = f({ x: 150 + (i % 6) * 290, y: 170 + Math.floor(i / 6) * 330, k: 235, yaw, pitch, t: 0.3, blink: 0, ...x }); s += h.back + h.front; }); await sheet(O + `turn-${who}-${ver}`, 1740, 660, bg(1740, 660) + s, 0.68); },
  async faces() { const who = A[0], T = HD[A[1]], f = HD[who], x = A[2] ? JSON.parse(A[2]) : {}; EG.resetIds(); EG.mood(x.mood ?? "gold"); let s = ""; const N = Object.keys(T).filter((n) => !["fear", "cry", "scream", "lie", "relief0"].includes(n) || 1), cols = 6, H = Math.ceil(N.length / cols) * 320 + 20; N.forEach((n, i) => { const X = 150 + (i % cols) * 290, Y = 175 + Math.floor(i / cols) * 320, h = f({ x: X, y: Y, k: 230, yaw: [0, 22, -30][i % 3], t: 0.3, blink: 0, expr: n, ...x }); s += h.back + h.front + label(X - 130, Y - 138, n); }); await sheet(O + `faces-${who}-${ver}`, 1740, H, bg(1740, H) + s, 0.68); },
  async kids() { EG.resetIds(); EG.mood(A[0] ?? 'gold'); let s = ''; const L = [[0, 0], [40, 0], [90, 0], [130, 0], [180, 0], [-60, 20]], E = ['calm', 'smile', 'calm', 'calm', 'calm', 'joy']; for (let i = 0; i < 4; i++) L.forEach(([yaw, pitch], j) => { const h = HD.kidHead({ i, x: 160 + j * 290, y: 180 + i * 320, k: 230, yaw, pitch, t: 0.3, blink: 0, expr: E[j] }); s += h.back + h.front; }); await sheet(O + 'kids-' + ver, 1740, 1310, bg(1740, 1310) + s, 0.68); },
  async men() { EG.resetIds(); EG.mood(A[0] ?? 'warm'); let s = ''; const L = [[0, 0], [38, 0], [90, 0], [135, 0], [180, 0], [-50, 22]], E = ['calm', 'smile', 'calm', 'calm', 'calm', 'talks'], W = (A[1] ?? '0,1,2').split(',').map(Number); W.forEach((i, r) => L.forEach(([yaw, pitch], j) => { const h = HD.manHead({ i, hat: A[2] ? A[2] === '1' : undefined, x: 160 + j * 290, y: 220 + r * 400, k: 230, yaw, pitch, t: 0.3, blink: 0, expr: E[j] }); s += h.back + h.front; })); await sheet(O + 'men-' + ver, 1740, W.length * 400 + 20, bg(1740, W.length * 400 + 20) + s, 0.68); },
  // one person standing: who = egle | egleN | 0..3 (child) | 0N.. | b0..b11
  async stand() { const who = A[0].split(","), views = (A[1] ?? "0,40,90,180").split(",").map(Number), k = +(A[2] ?? 62), mood = A[3] ?? "gold"; EG.resetIds(); resetIds(); EG.mood(mood); let s = "", x = 0; const cw = k * 3.0, H = k * 7.9; let kb = []; who.forEach((w) => { const N = w.endsWith("N"), q = w.replace("N", ""), P = q === "egle" ? makeEgle({ night: N }) : q[0] === "b" ? makeBrother(+q.slice(1).replace("f", ""), { far: q.endsWith("f") }) : makeKid(+q, { night: N }), m = MOVES.stand({ a: P }); views.forEach((v) => { const f = m.at(0.4), g = scene(f.people, f.solids, camera({ x: x + cw / 2, y: H - k * 0.5, k, yaw: v })).svg; kb.push(Math.round(g.length / 1024)); s += g; x += cw; }); }); console.log("KB each", kb.join(" ")); const cols = Math.min(x, 1900 / 1 * 1); void cols; await sheet(O + "stand-" + ver, x, H, bg(x, H) + s, Math.min(1, 1190 / x)); },
};
// the moves as the film sees them: name -> { m, cam(k, x, y), T: three times }
const cast = () => { const N = { night: true }; return { E: makeEgle(), EN: makeEgle({ night: true, plait: "front" }), G: makeKid(3), GN: makeKid(3, N), K: [0, 1, 2].map((i) => makeKid(i)), KN: [0, 1, 2].map((i) => makeKid(i, N)), B: (i, o) => makeBrother(i, o) }; };
const BOARD = {
  call: (c) => ({ m: MV.EMV.call({ a: c.E, b: c.G, yaw: 52, tremble: 0.6, face: (t) => ({ expr: "calls", talk: 0.7 }) }), T: [0, 1, 2], k: 62 }),
  callE: (c) => ({ m: MV.EMV.call({ a: c.B(0), yaw: 52, wetSleeves: 1 }), T: [0, 1, 2], k: 62 }),
  callF: (c) => ({ m: MV.EMV.call({ a: c.E, b: c.G, front: true, yaw: 0, cloth: 1, face: { expr: "seesHand" }, faceB: { expr: "straight" } }), T: [0, 1], k: 80, tilt: 0.16 }),
  sitHug: (c) => ({ m: MV.EMV.sitHug({ a: c.GN, yaw: 78 }), T: [0, 0.75, 2.4], k: 86 }),
  forehead: (c) => ({ m: MV.EMV.forehead({ a: c.E, yaw: 74, from: 0.3 }), T: [0, 1, 2.5], k: 62 }),
  finger: (c) => ({ m: MV.EMV.fingerLips({ a: c.K[0], yaw: 14 }), T: [0, 0.75, 2], k: 70 }),
  fingerG: (c) => ({ m: MV.EMV.fingerLips({ a: c.G, yaw: 150, to: [0, 3.6, 1.35] }), T: [0, 0.75, 2], k: 86 }),
  count: (c) => ({ m: MV.EMV.count({ a: c.G, yaw: 30 }), T: [0, 0.9, 1.4], k: 90 }),
  rider: (c) => ({ m: MV.EMV.rider({ a: c.E, b: c.G, yaw: 14 }), T: [0, 0.8, 1.6], k: 70 }),
  riderK: (c) => ({ m: MV.EMV.rider({ a: c.K[1], yaw: 60, free: "L" }), T: [0, 0.8, 1.6], k: 74 }),
  lieDune: (c) => ({ m: MV.EMV.lieDune({ a: c.B(1, { hat: true }), yaw: 168, crawl: 1, up: 2.4 }), T: [0.4, 1.8, 2.75, 3.2, 4.4], k: 56, tilt: 0.45 }),
  standUp: (c) => ({ m: MV.EMV.standUp({ a: c.B(5), yaw: 40, lean: (t) => 0.8 * MV.soft(-1, 0, t) }), T: [0, 0.75, 1.6], k: 56, tilt: 0.2, bench: 1 }),
  sitK: (c) => ({ m: MV.EMV.sit({ a: c.K[2], yaw: 60 }), T: [0], k: 66, tilt: 0.2, bench: 1 }),
  eat: (c) => ({ m: MV.EMV.eatSit({ a: c.G, yaw: 30, rattle: 1, face: { expr: "guilty" } }), T: [0, 0.9, 1.6], k: 80, tilt: 0.2, bench: 1 }),
  tie: (c) => ({ m: MV.EMV.tieCloth({ a: c.E, yaw: 24 }), T: [0, 0.75, 1.9, 3.4], k: 66, tilt: 0.1, bench: 1 }),
  hug: (c) => ({ m: MV.EMV.hugBrother({ a: c.B(0), b: c.E, yaw: 40, smile: (t) => 1 - t / 2 }), T: [0, 1, 2], k: 62 }),
  standK: (c) => ({ m: MV.EMV.standKid({ a: c.K[1], yaw: 165, step: [0.5, 1.6] }), T: [0, 0.8, 1.4], k: 72 }),
  look: (c) => ({ m: MV.EMV.lookBack({ a: c.GN, yaw: 165, to: "R" }), T: [0, 0.8, 2], k: 90 }),
  walk: (c) => ({ m: MV.EMV.walkScythe({ a: c.B(2), yaw: -78, i: 2 }), T: [0, 0.28, 0.56], k: 52 }),
  run: (c) => ({ m: MV.EMV.runDown({ a: c.E, b: c.G, yaw: 14 }), T: [0, 0.2, 0.4], k: 60 }),
  jump: (c) => ({ m: MV.EMV.jump({ a: c.K[2], yaw: -20 }), T: [0.14, 0.45, 0.62], k: 66 }),
};
J.moves = async function () { const names = (A[0] && A[0] !== "all" ? A[0].split(",") : Object.keys(BOARD)), mood = A[1] ?? "gold", cols = +(A[2] ?? 9), cw = 330, ch = 400; EG.resetIds(); resetIds(); EG.mood(mood); let s = "", n = 0; const out = [];
  for (const w of names) { const b = BOARD[w](cast()); for (const t of b.T) { const X = (n % cols) * cw, Y = Math.floor(n / cols) * ch, f = b.m.at(t), cam0 = camera({ x: 0, y: 0, k: b.k * 0.82, yaw: 0, tilt: b.tilt ?? 0.1 }), hs = f.people.map((st) => cam0.px(solvedOf(st).J.head)), ax = hs.reduce((a, p) => a + p[0], 0) / hs.length, f0 = f.people.map((st) => cam0.px(st.pos ?? [0, 0, 0])), ay = Math.max(...f0.map((p) => p[1])), cam = camera({ x: X + cw / 2 - ax * 0.6, y: Y + ch - 34 - ay, k: b.k * 0.82, yaw: 0, tilt: b.tilt ?? 0.1 }), g = MV.draw(f, cam); s += `<path d="M${X + 6} ${Y + ch - 34}h${cw - 12}" stroke="#5d7074" stroke-width="3"/>` + g.svg + label(X + 10, Y + 24, `${w} ${t}`); out.push(`${w}@${t}: ${Math.round(g.svg.length / 1024)}KB ${g.notes.length ? JSON.stringify(g.notes) : ""}`); n++; } }
  console.log(out.join("\n")); const W = Math.min(n, cols) * cw, H = Math.ceil(n / cols) * ch; await sheet(O + "moves-" + ver, W, H, bg(W, H) + s, Math.min(1, 1500 / W)); };
J.bed = async function () { EG.resetIds(); resetIds(); EG.mood(A[0] ?? "moon"); const c = cast(), m = MV.EMV.lieBed({ egle: c.EN, kids: [...c.KN, c.GN], shake: 1 }), cam = MV.aimCam(m, 1, { x: 560, y: 830, k: 270, yaw: 0 }, { tilt: +(A[1] ?? 1.05), fixed: true }), f = m.at(1), g = MV.draw(f, cam), art = f.art(cam); console.log(Math.round(art.length / 1024), "KB", f.people.map((st) => [st.P.id, ...Object.values(MV.headPx(st, cam)).map(Math.round)].join(" ")).join(" | "), JSON.stringify(g.notes).slice(0, 300)); await sheet(O + "bed-" + ver, 1080, 1920, bg(1080, 1920, "#3a4a5c") + art, 0.45); };
J.hands = async function () { EG.resetIds(); EG.mood(A[0] ?? "mist"); let s = ""; const V = EP.VIEWS.HAND.hand, add = (i, g) => { s += `<g transform="translate(${(i % 4) * 1080} ${Math.floor(i / 4) * 1300})"><svg width="1080" height="1300" viewBox="0 260 1080 1300">${g}</svg></g>`; }; const H = (o) => { const h = flatHand({ ...V, t: 0.4, ...o }), z = Math.round(h.svg.length / 1024); console.log(o.who, z, "KB"); return h.under + h.svg + (o.dots ? h.at.gaps.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#2060ff"/>`).join("") : ""); }; add(0, H({ who: "egle", dots: 1 })); add(1, H({ who: "egle", press: 1, wet: 1 })); add(2, H({ who: "eldest", wet: 0.8 })); add(3, H({ who: "eldest", dots: 1 })); [0, 0.45, 0.75, 1].forEach((u, i) => { const h = held({ x: 480, y: 900, k: 640, ang: -8, t: 0.3 + i * 0.05, tremble: 1, close: u }); console.log("held", Math.round(h.svg.length / 1024), "KB"); add(4 + i, h.svg); }); await sheet(O + "hands-" + ver, 4320, 2600, bg(4320, 2600) + s, 0.33); };
// the base's own check (basecheck.mjs, same limits), but from the side(s) the film shows: check [names] [spread deg] [step s]
J.check = async function () { const names = ver !== "a" && ver !== "all" ? ver.split(",") : Object.keys(BOARD), sp = +(A[0] ?? 25), step = +(A[1] ?? 0.2), LIM = { MISS: 0.05, SLIDE: 0.0067, FLOOR: 0.03, SPEED: 0.13, JERK: 0.16 }, dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])); dry();
  let bad = 0; for (const w of names) { const b = BOARD[w](cast()), m = b.m, seen = new Map(), dur = Math.min(m.dur, 6), note = (k, v, t) => { const o = seen.get(k) ?? { v: 0, n: 0, t }; o.n++; if (v > o.v) { o.v = v; o.t = t; } seen.set(k, o); }; let l = null, p = null;
    for (const st of m.at(0).people) { let kept; const d = st.P.head; if (d && !d.once) { st.P.head = function (s, a) { return (kept ??= d.call(this, s, a)); }; st.P.head.once = true; } }
    for (let f = 0; f <= dur * 30; f++) { const t = f / 30, g = m.at(t), now = {}; for (const st of g.people) { const { J: Q } = solvedOf(st), id = st.P.id; for (const S of ["L", "R"]) { if ((st.miss?.[S] ?? 0) > LIM.MISS) note(`MISS ${id}.${S}`, st.miss[S], t); for (const j of ["wrist", "elbow", "ankle"]) now[`${id}.${j}${S}`] = Q[j + S]; if (st.pose.feet?.[S]?.planted) now[`${id}.foot${S}`] = Q["ball" + S]; if (Q["ball" + S][1] < -LIM.FLOOR && !w.startsWith("rider")) note(`FLOOR ${id}.${S}`, -Q["ball" + S][1], t); } now[`${id}.head`] = Q.head; }
      if (l) for (const k in now) if (l[k]) { const d = dist(now[k], l[k]); if (/foot/.test(k)) { if (d > LIM.SLIDE) note(`SLIDE ${k}`, d, t); } else { if (!m.fast && d > LIM.SPEED) note(`POP ${k}`, d, t); if (p?.[k]) { const j = Math.hypot(...now[k].map((v, i) => v - 2 * l[k][i] + p[k][i])); if (j > Math.max(LIM.JERK, /ankle|wrist/.test(k) && m.fast ? 0.6 * d : 0)) note(`JERK ${k}`, j, t); } } } p = l; l = now;
      if (f % Math.round(step * 30)) continue; for (const y of [-sp, 0, sp]) { resetIds(); const c = camera({ x: 540, y: 1500, k: 180, yaw: y, tilt: b.tilt ?? 0.1 }); for (const n of scene(g.people, g.solids ?? [], c).notes) note(`${n.kind} ${n.who} ${n.text.replace(/[\d.]+ hh /, "").replace(/at [\d.]+ /, "")}`, n.v, t); } }
    bad += seen.size; console.log(`${seen.size ? "LOOK" : "ok  "} ${w}${[...seen].map(([k, o]) => `\n       ${k}  ${o.v.toFixed(2)} hh, ${o.n}x, worst ${o.t.toFixed(2)} s`).join("")}`); } console.log(bad, "findings"); };
// big faces: big <list who:expr:yaw[:pitch]> [mood] [k]     who = egle egleC (cloth) egleN girl boy0.. eldest young heavy
const bigHead = (w, o) => w.startsWith("egle") ? HD.egleHead({ ...o, cloth: w === "egleC" ? 1 : 0 }) : w.startsWith("girl") ? HD.kidHead({ i: 3, ...o }) : w.startsWith("boy") ? HD.kidHead({ i: +w[3], ...o }) : HD.manHead({ i: { eldest: 0, young: 1, heavy: 2 }[w] ?? +w.slice(1), ...o });
J.big = async function () { EG.resetIds(); EG.mood(A[1] ?? "gold"); const k = +(A[2] ?? 600), c = k * 1.45, L = A[0].split(","); let s = ""; L.forEach((q, i) => { const [w, e, y = 0, p = 0] = q.split(":"), h = bigHead(w, { x: c * (i + 0.5), y: c * 0.52, k, yaw: +y, pitch: +p, t: 0.3, blink: 0, expr: e, talk: 0 }); console.log(q, Math.round((h.back + h.front).length / 1024), "KB"); s += h.back + h.front; }); await sheet(O + "big-" + ver, c * L.length, c * 1.08, bg(c * L.length, c * 1.08) + s, Math.min(1, 1500 / (c * L.length))); };
await J[what]();

// Wake the dead: proofs of Ola, Liv and Grandma.  node tools/svg2d/lib/folklore/base/people/draug-proof.mjs faces | headturn | head <who> <expr> [yaw] [k]  -> out/p1p/*.svg (then node out/shot.cjs in.svg out.png w h [scale])
import { writeFileSync, mkdirSync } from "node:fs";
import * as DR from "../../../legend-dr2-look.mjs";
import * as H from "../../cast/dr2-heads.mjs";
const OUT = "out/p1p/", [what = "faces", ...arg] = process.argv.slice(2), env = process.env; mkdirSync(OUT, { recursive: true });
const save = (n, w, h, s, bg = env.BG ?? "#3a3a66") => { const d = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${DR.defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`; writeFileSync(OUT + n + ".svg", d); console.log(`${OUT}${n}.svg ${w} ${h} ${(d.length / 1024).toFixed(0)} KB`); };
const label = (x, y, t, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" text-anchor="middle">${t}</text>`;
DR.resetIds(); DR.mood(env.MOOD ?? "home");
export const FACES = [["ola", ["calm", "listen", "shout", "runFear", "willI", "decided", "beg", "sleepless", "relief", "thanks", "proud", "smileDies"], { cap: false }], ["ola", ["proud", "smileDies", "thanks"], {}], ["liv", ["calm", "wave", "curious", "polite", "awe", "fright", "back", "wetFoot", "count", "brave"], {}], ["liv", ["asleep", "laugh", "wave"], { cap: false }], ["gran", ["calm", "warn", "laugh", "knows", "worried"], {}]];
if (what === "faces") {
  const k = +(env.K ?? 150), W = k * 1.45, N = 6; let s = "", x = 0, y = k * .85; const only = arg[0], L = FACES.filter(([w]) => !only || w === only).flatMap(([w, E, o]) => E.map((e) => [w, e, o]));
  L.forEach(([w, e, o]) => { for (const yw of [0, 40]) { const h = H.HEADS[w]({ x: W * (x + .5), y, k, yaw: yw, expr: e, t: 0.4, seed: 1, porridge: e === "laugh" ? 1 : 0, ...o }); s += h.back + h.front; } s += ""; });
  s = ""; L.forEach(([w, e, o], i) => { const c = i % N, r = Math.floor(i / N), Y = k * (.85 + r * 1.42); [0, 40].forEach((yw, j) => { const h = H.HEADS[w]({ x: W * (c * 2 + j + .5), y: Y, k, yaw: yw, expr: e, t: 0.4, seed: 1, porridge: e === "laugh" && w === "liv" ? 1 : 0, ...o }); s += h.back + h.front; }); s += label(W * (c * 2 + 1), Y - k * .66, `${w} ${e}`, 16); });
  save("faces", W * N * 2, k * 1.42 * Math.ceil(L.length / N) + k * .45, s);
}
if (what === "headturn") { const k = 150, W = 205; let s = ""; [["ola", {}], ["ola", { cap: false }], ["liv", {}], ["liv", { cap: false }], ["gran", {}]].forEach(([w, o], r) => [0, 20, 40, 65, 85, 110, 135, 160, 180, -60, -140].forEach((yw, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y: 130 + r * 220, k, yaw: yw, t: 0, ...o }); s += h.back + h.front + (r ? "" : label(W * (i + .5), 20, yw, 16)); })); save("headturn", W * 11, 1160, s); }
if (what === "head") { const [w, e, yw = 0, k = 700] = arg, h = H.HEADS[w]({ x: 540, y: 540, k: +k, yaw: +yw, expr: e, t: 0, ...(env.O ? JSON.parse(env.O) : {}) }); save("head", 1080, 1080, h.back + h.front); console.log((h.front.length / 1024).toFixed(1)); }
// turn [who] : 8 sides   | env K
import { resetIds, scene, camera } from "../figure.mjs";
import { MOVES } from "../moves.mjs";
import * as P from "./draug.mjs";
const own = (s, id) => s.replaceAll('"mb', `"${id}`).replaceAll("#mb", `#${id}`);
if (what === "turn") {
  const k = +(env.K ?? 130), W = k * 2.05, rows = [["ola", P.makeOla(), 6.1], ["olahome", P.makeOla({ cap: false, vest: false }), 6.2], ["liv", P.makeLiv(), 4.6], ["livsock", P.makeLiv({ feet: "sock" }), 4.6], ["livshoe", P.makeLiv({ feet: "shoe" }), 4.6], ["livhome", P.makeLiv({ cap: false, coat: false }), 4.5], ["gran", P.makeGrandma(), 6.5]].filter(([w]) => !arg.length || arg.includes(w)); let s = "", y = 0;
  for (const [w, a, h] of rows) { y += h * k; const mv = MOVES.stand({ a }); for (let i = 0; i < 8; i++) { resetIds(); const f = mv.at(1.2), r = scene(f.people, f.solids, camera({ x: W * (i + 0.5), y: y - 0.2 * k, k, yaw: i * 45 })); s += own(r.svg, `${w}${i}`); if (env.SIZE) console.log(w, i, (r.svg.length / 1024).toFixed(0), r.notes.length); } }
  save("turn", Math.round(W * 8), Math.round(y + 0.1 * k), s);
}
// pig : 8 sides of the run | pigrun : the run at 12 fps | pigclimb | pigfall | piggrab      env K, YAW
import { DR_MOVES as N } from "../moves-draug.mjs";
const NOTES = {}; process.on("exit", () => { for (const [q, v] of Object.entries(NOTES)) console.log(q, [...v].join(" ")); });
const cell = (f, x, y, k, yaw, id, X0 = 0, tilt = 0.06) => { resetIds(); const r = scene(f.people, f.solids, camera({ x: x - X0, y, k, yaw, tilt })); for (const z of r.notes) { const q = `${id.split('_')[0]} ${z.kind} ${z.who} ${z.text.replace(/at [\d.]+ /, '').replace(/[\d.]+ hh/, '')}`; (NOTES[q] ??= new Set()).add(id.split('_')[1] + (z.v < 1 ? ':' + z.v.toFixed(2) : '')); } return own(r.svg, id); };
export const pair = (o = {}) => ({ a: P.makeOla({ cap: false, vest: false, ...o.a }), b: P.makeLiv({ feet: "sock", ...o.b }) });
if (what.startsWith("pig")) {
  const k = +(env.K ?? 110), ab = pair({ a: env.VEST ? { cap: true, vest: true } : {} }), rows = [], W = k * (what === "pigclimb" ? 5 : 3.7), HH1 = k * (what === "pigclimb" ? 9.6 : 6.7);
  if (what === "pig") { const m = N.piggyback({ ...ab, look: 1 }); rows.push(Array.from({ length: 8 }, (_, i) => [m.at(0.3), i * 45])); rows.push(Array.from({ length: 8 }, (_, i) => [m.at(0.3 + 0.155), i * 45])); }
  if (what === "pigrun") { const m = N.piggyback({ ...ab, look: 1 }); for (const y of [20, -75, 160]) rows.push(Array.from({ length: 8 }, (_, i) => [m.at(1 + i / 12), y])); }
  if (what === "pigclimb") { const m = N.piggyback({ ...ab, mode: "climb", look: 0.8 }); for (const y of (env.YAW ?? "35,80").split(",")) rows.push(Array.from({ length: 8 }, (_, i) => [m.at(1.4 * i / 7), +y])); }
  if (what === "pigfall") { const m = N.piggyback({ ...ab, mode: "fall", look: 0.6 }); for (const y of [30, -70]) rows.push(Array.from({ length: 8 }, (_, i) => [m.at(i * 0.12), y])); }
  if (what === "piggrab") { const m = N.piggyback({ ...ab, mode: "grab", look: 0.9, pull: 1, free: (t) => (t - 1) / 0.35 }); for (const y of [60, -60, 20]) rows.push(Array.from({ length: 8 }, (_, i) => [m.at(i * 0.2), y])); }
  let s = ""; rows.forEach((L, r) => L.forEach(([f, yw], c) => { const x = W * (c + 0.5), y = HH1 * (r + 1) - 0.35 * k; if (what === "pigclimb") { const c = camera({ x, y, k, yaw: yw, tilt: 0.06 }), q = (X, Y, Z) => c.px([X, Y, Z]).slice(0, 2).map((v) => v.toFixed(0)).join(" "), T = 1.15, h = 3.86; s += `<path d="M${q(-1.2, 0, -T)}L${q(-1.2, h, -T)}L${q(1.2, h, -T)}L${q(1.2, h, T)}L${q(1.2, 0, T)}Z" fill="#55557a"/><path d="M${q(-1.2, 0, T)}L${q(-1.2, h, T)}L${q(1.2, h, T)}L${q(1.2, 0, T)}Z" fill="#66668c"/><path d="M${q(-1.2, h, -T)}L${q(-1.2, h, T)}L${q(1.2, h, T)}L${q(1.2, h, -T)}Z" fill="#9a9ab8"/>`; } s += cell(f, x, y, k, yw, `${what}${r}_${c}`); }));
  save(what, Math.round(W * 8), Math.round(HH1 * rows.length), s);
}

// moves [name,..] : each new move, 5 moments (env K, YAW "30,-60" = more rows)
export const CAST = () => ({ ola: P.makeOla({ cap: false, vest: false }), olaV: P.makeOla(), liv: P.makeLiv(), sock: P.makeLiv({ feet: "sock" }), shoe: P.makeLiv({ feet: "shoe" }), home: P.makeLiv({ cap: false, coat: false, feet: "sock" }), homeShoe: P.makeLiv({ cap: false, coat: false, feet: "shoe" }), gran: P.makeGrandma() });
export const TESTS = (c) => [["crouch", { a: c.ola, b: c.sock, away: (t) => (t - 1) / 0.5 }, [0, 0.35, 0.8, 1.3, 2], 20], ["holdBowl", { a: c.liv, walk: true }, [0, 0.24, 0.48, 0.72, 0.9], 30], ["holdBowl", { a: c.liv }, [0, 0.7, 0.9, 1.2, 2], 60], ["dragged", { a: c.liv }, [0, 0.3, 0.6, 0.9, 1.2], 50], ["rush", { a: c.ola }, [0, 0.2, 0.36, 0.56, 0.74], 50], ["spoonFalls", { a: c.ola }, [0.05, 0.45, 0.62, 0.8, 1.3], 26], ["behindMe", { a: c.ola, b: c.sock }, [0, 0.2, 0.45, 0.9, 1.6], 14], ["watch", { a: c.ola, b: c.home }, [0.3, 1.1, 1.6, 2.2, 3.1], 6], ["wakeHim", { a: c.ola, b: c.homeShoe }, [0.1, 0.6, 0.85, 1.2, 1.8], 6], ["pushLid", { a: c.olaV }, [0, 0.8, 1.4, 2, 2.6], 62], ["spoonGrave", { a: c.shoe }, [0, 0.4, 0.7, 0.95, 1.8], 40], ["count", { a: c.shoe }, [0.25, 0.5, 0.75, 1.27, 2.9], 28], ["standLid", { a: c.olaV, smile: (t) => 1 - (t - 1.7) / 0.6 }, [0, 0.4, 0.7, 1.5, 2.4], 0], ["pointUp", { a: c.shoe }, [0.1, 0.3, 0.7, 0.95, 1.2], 145], ["headTurn", { a: c.olaV, side: "R" }, [0, 0.6, 0.9, 1.2, 1.7], 70], ["warn", { a: c.gran }, [0, 0.25, 0.52, 0.9, 1.35], 24], ["atWindow", { a: c.gran }, [0.5, 1.4, 1.6, 1.8, 2.1], 150]];
if (what === "moves") {
  const k = +(env.K ?? 70), only = arg[0]?.split(","), L = TESTS(CAST()).filter(([m]) => !only || only.includes(m)), N2 = 5, W = k * 5.6, H1 = k * 6.8, cols = only ? 1 : 3; let s = "", r = 0; const yaws = env.YAW?.split(",").map(Number);
  const cells = L.flatMap(([m, o, T, y]) => (yaws ?? [y]).map((yw) => [m, o, T, yw]));
  for (const [m, o, T, yw] of cells) { const M1 = N[m](o), cx = (r % cols) * W * N2, cy = (Math.floor(r / cols) + 1) * H1 - 0.45 * k, shift = { watch: 0, pushLid: 1 }[m] ?? 0; (env.T ? env.T.split(",").map(Number) : T).forEach((t, i) => { const f = M1.at(t), y0 = shift ? 0.9 * Math.sin(yw * Math.PI / 180) * k : 0; s += cell(f, cx + W * (i + 0.5) - y0, cy, k, yw, `${m}${r}_${t}`, 0, 0.08); }); s += label(cx + 60, cy - H1 + 0.7 * k, m, 18); r++; }
  save("moves", Math.round(W * N2 * cols), Math.round(H1 * Math.ceil(r / cols) + 10), s);
}
// big <move> <t> <yaw> [json options] : one moment large (env K 260)
if (what === "big") { const [m, t = 0.5, yw = 20, js = "{}"] = arg, k = +(env.K ?? 260), c = CAST(), T = TESTS(c).find((q) => q[0] === m), o = { ...(m === "piggyback" ? { a: env.VEST ? c.olaV : c.ola, b: c.sock } : T[1]), ...JSON.parse(js) }, f = N[m](o).at(+t); save("big", k * 4.6, k * 6.9, cell(f, k * 2.3, k * 6.4, k, +yw, "big_0")); }

// sheetpig | sheetmoves 0|1 : the sheets of the film folder
if (what === "sheetpig") {
  const k = 60, c = CAST(), pr = { a: c.ola, b: c.sock }, W = k * 3.5, H = k * 6.9, rows = [["8 sides, look 1", (i) => [N.piggyback({ ...pr, look: 0.8 }), 0.3, i * 45]], ["the run at us, 12 fps", (i) => [N.piggyback({ ...pr, look: 0.6 }), 1 + i / 12, 14]], ["the run past, 12 fps (side L)", (i) => [N.piggyback({ ...pr, look: 0.9 }), 1 + i / 12, -75]], ["the shout while running (17), wet", (i) => [N.piggyback({ ...pr, look: 0.4, wet: 0.7, shout: (t) => (t - 1) / 0.25 }), 1 + i / 12, 20]], ["fall", (i) => [N.piggyback({ ...pr, mode: "fall", look: 0.6 }), i * 0.12, -55]], ["grab (15): the boot is held, comes off at the end", (i) => [N.piggyback({ ...pr, b: i < 5 ? c.liv : c.sock, mode: "grab", look: 0.9, side: "R", free: (t) => (t - 1) / 0.35 }), 0.1 + i * 0.2, 62]]]; let s = "";
  rows.forEach(([n, f], r) => { for (let i = 0; i < 8; i++) { const [m, t, y] = f(i); s += cell(m.at(t), W * (i + 0.5), H * (r + 1) - 0.4 * k, k, y, `sp${r}_${i}`, 0, 0.08); } s += `<text x="8" y="${H * r + 22}" font-family="sans-serif" font-size="17" fill="#fff">${n}</text>`; });
  const y0 = H * rows.length + k * 9.2, m = N.piggyback({ ...pr, mode: "climb", look: 0.8, side: "R" }); let men = ""; for (let i = 0; i < 8; i++) { const x = W * (i + 0.5), yw = 72, cm = camera({ x, y: y0, k, yaw: yw, tilt: 0.06 }), q = (X, Y, Z) => cm.px([X, Y, Z]).slice(0, 2).map((v) => v.toFixed(0)).join(" "), T = 1.15, h = 3.86; s += `<path d="M${q(-1, 0, -T)}L${q(-1, h, -T)}L${q(-1, h, T)}L${q(-1, 0, T)}Z" fill="#66668c"/><path d="M${q(-1, h, -T)}L${q(-1, h, T)}L${q(1, h, T)}L${q(1, h, -T)}Z" fill="#9a9ab8"/>`; men += cell(m.at(1.4 * i / 7), x, y0, k, yw, `sc_${i}`, 0, 0.06); } s += men + `<text x="8" y="${H * rows.length + 22}" font-family="sans-serif" font-size="17" fill="#fff">climb over a 1 m wall (u 0 .. 1 in 1.4 s)</text>`;
  save("sheetpig", W * 8, y0 + 0.5 * k, s);
}
if (what === "sheetmoves") {
  const k = 60, half = +(arg[0] ?? 0), L = TESTS(CAST()).filter((_, i) => (i < 9) === !half), W = k * 4.3, H = k * 6.7; let s = "", rows = Math.ceil(L.length / 2);
  L.forEach(([m, o, T, y], n) => { const M1 = N[m](o), cx = (n % 2) * (W * 5 + 20), cy = (Math.floor(n / 2) + 1) * H - 0.45 * k, dx = { rush: 0.5, standLid: 1.1, wakeHim: 1, watch: 0, holdBowl: 0, pushLid: -0.3 }[m] ?? 0; T.forEach((t, i) => { s += cell(M1.at(t), cx + W * (i + 0.5) + dx * k, cy, k, y, `${m}${n}_${i}`, 0, 0.08); }); s += `<text x="${cx + 8}" y="${cy - H + 0.8 * k}" font-family="sans-serif" font-size="20" fill="#fff">${m}</text>`; });
  save("sheetmoves" + half, W * 10 + 20, H * rows + 6, s);
}

// Come tomorrow: proofs of Asha, Ravi and Mom.  node tools/svg2d/lib/folklore/base/people/nale-ba-proof.mjs faces | turn | moves <name ...> | keys | shots <1 | 2> (every move in the frame of its shot) | one <move> <t> <view>   -> out/p1/*.svg (then node out/shot.cjs in.svg out.png w h [scale])
import { writeFileSync, mkdirSync } from "node:fs";
import * as NB from "../../../legend-nb-look.mjs";
import * as H from "../../cast/nb-heads.mjs";
import { camera, scene, resetIds } from "../figure.mjs";
import { MOVES } from "../moves.mjs";
import * as P from "./nale-ba.mjs";
const PEOPLE = () => ({ asha: P.makeAsha(), ravi: P.makeRavi(), mom: P.makeMom({ bag: !!process.env.BAG }) });
const OUT = "out/p1/", [what = "faces", ...arg] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
export const svg = (w, h, s, bg = "#8a5a44") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${NB.defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`;
const save = (n, w, h, s, bg) => { const d = svg(w, h, s, bg); writeFileSync(OUT + n + ".svg", d); console.log(`${OUT}${n}.svg ${w} ${h} ${(d.length / 1024).toFixed(0)} KB`); };
const label = (x, y, t, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" text-anchor="middle">${t}</text>`;
NB.resetIds(); NB.mood(process.env.MOOD ?? "night");
if (what === "faces") {
  const k = +(process.env.K ?? 150), W = k * 1.45, rows = [["asha", ["calm", "hushFear", "listening", "proud", "shout", "doubt", "thinking", "tearfulHope", "happyShut", "grin"]], ["ravi", ["calm", "joy", "hope", "giggle", "proud", "startled", "horror", "sad", "asleep"]], ["mom", ["calm", "loving", "serious", "playful", "hurry", "smileBack", "kiss"]]];
  let s = "", y = k * .8; for (const [w, L] of rows) for (const yw of [0, 40]) { L.forEach((e, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y, k, yaw: yw, expr: e, t: 0, seed: 1 }); s += h.back + h.front + (yw ? "" : label(W * (i + .5), y - k * .62, e, 16)); }); y += k * 1.35; }
  save("faces", W * 10, y - k * .5, s);
}
if (what === "headturn") { const k = 150, W = 200; let s = ""; ["asha", "ravi", "mom"].forEach((w, r) => [0, 20, 40, 65, 85, 110, 135, 160, 180, -60, -140].forEach((yw, i) => { const h = H.HEADS[w]({ x: W * (i + .5), y: 120 + r * 210, k, yaw: yw, t: 0 }); s += h.back + h.front + label(W * (i + .5), 30 + r * 210, yw, 16); })); save("headturn", W * 11, 650, s); }
if (what === "head") { const [w, e, yw = 0, k = 700] = arg, h = H.HEADS[w]({ x: 540, y: 540, k: +k, yaw: +yw, expr: e, t: 0 }); save("head", 1080, 1080, h.back + h.front); }
if (what === "turn") {
  const k = +(process.env.K ?? 130), Y = PEOPLE(), W = k * 2.15, rows = [["mom", 6.6], ["asha", 5.4], ["ravi", 4.4]].filter(([w]) => !arg.length || arg.includes(w)); let s = "", y = 0;
  for (const [w, h] of rows) { y += h * k; const mv = MOVES.stand({ a: Y[w] }); for (let i = 0; i < 8; i++) { resetIds(); const f = mv.at(1.2 + 0.0 * i), r = scene(f.people, f.solids, camera({ x: W * (i + 0.5), y: y - 0.15 * k, k, yaw: i * 45 })); s += r.svg.replaceAll('"mb', `"${w}${i}`).replaceAll("#mb", `#${w}${i}`); if (process.env.SIZE) console.log(w, i, (r.svg.length / 1024).toFixed(0)); } }
  save("turn", Math.round(W * 8), Math.round(y + 0.15 * k), s);
}
export const SHOTS = async () => { const { NB_MOVES: N } = await import("../moves-nale-ba.mjs"), Y = PEOPLE(), a = Y.asha, b = Y.ravi, m = Y.mom, a1 = P.makeAsha({ ribbons: "L" }); void a1; return {
  holdMouth: N.holdMouth({ a, b }), earOn: N.earOn({ a: b, knock: 0.9 }), earOnA: N.earOn({ a, side: "L" }), foreheadOn: N.foreheadOn({ a: b }), liftBar: N.liftBar({ a: b }), liftBarA: N.liftBar({ a }), throwOn: N.throwOn({ a }), brace: N.brace({ a }), catchBack: N.catchBack({ a, b }), tug: N.tug({ a, b }), bedKiss: N.bedKiss({ a: m }), tie: N.tie({ a, b }), umbrellaWalk: N.umbrellaWalk({ a: m }), chalkTeach: N.chalkTeach({ a: m, b: a }), runIn: N.runIn({ a }), hugBack: N.hugBack({ a }), horror: N.horror({ a: b }), proud: N.proud({ a }) }; };
const LOOK = { throwOn: [0, 0.2, 0.27, 0.34, 1], proud: [0.3, 1.05, 1.8, 2.6], hugBack: [0.4, 0.8, 1.6], runIn: [0.1, 0.4, 0.75, 1.0, 1.4], horror: [0.1, 0.4, 0.55, 0.8, 1.6], bedKiss: [0.1, 0.9, 2.2, 3.55, 4.8], chalkTeach: [0.5, 1.3, 1.9, 2.6, 3.6], tug: [0.5, 1.2, 1.9, 2.2, 3], catchBack: [0.15, 0.45, 0.6, 1.2, 2.6], umbrellaWalk: [0.3, 1.2, 1.7, 2.3, 3.6], tie: [0.1, 0.8, 1.4, 1.8, 2.6] };
if (what === "moves") {
  const S = await SHOTS(), k = +(process.env.K ?? 100), names = arg.length ? arg : Object.keys(S), W = k * 4.2, Hh = k * 6.9; let s = ""; const view = process.env.VIEW;
  names.forEach((n, r) => { const m = S[n], T = LOOK[n] ?? [0.1, 0.4, 1, 1.8, 3]; T.forEach((t, i) => { resetIds(); const f = m.at(t), tr = f.track ?? [0, 0, 0], cam = camera({ x: 0, y: 0, k, yaw: view != null ? +view : m.view }), q = cam.px([tr[0], 0, tr[2]]), two = f.people.length > 1, x = W * (i + 0.5) - q[0] - (two ? 0.4 * k : 0), y = Hh * (r + 1) - 0.25 * k - q[1], c2 = { ...camera({ x, y, k, yaw: cam.yaw }) }, R = scene(f.people, f.solids, c2);
    let dots = ""; if (!process.env.NODOTS) for (const [nm, p] of Object.entries(f.at ?? {})) for (const v of Array.isArray(p?.[0]) ? p : [p]) if (Array.isArray(v) && nm !== "shaft") { const e = c2.px(v); dots += `<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="3" fill="#0ff"/>`; }
    s += `<g>${R.svg.replaceAll('"mb', `"${n}${i}`).replaceAll("#mb", `#${n}${i}`)}${dots}</g>` + label(x, Hh * r + 16, `${n} ${t}`, 15); if (R.notes.length) console.log(n, t, R.notes.map((z) => `${z.kind} ${z.who} ${z.text}`).join(" | ")); }); });
  save("moves", Math.round(W * 5), Math.round(Hh * names.length), s);
}
if (what === "shots") {   // each move, 5 moments, whole 1080x1920 frames with the framing of the plan (the camera stands still, set on the last moment)
  const NP = await import("../../../legend-nb-plan.mjs"), S = await SHOTS(), V = (v, who, z = 1) => { const [x, y, k] = NP.VIEWS[v].people[who]; return [540 + (x - 540) * z, 960 + (y - 960) * z, k * z]; };
  const F = { holdMouth: V("CUT", "asha", 1.6), earOn: V("SPLIT", "ravi"), foreheadOn: [560, 900, 330], liftBar: [540, 1230, 330], throwOn: V("ROOM", "asha", 1.35), brace: V("BRACE", "asha"), catchBack: V("ROOM", "asha", 1.35), tug: V("BRACE", "asha"), earOnA: V("BRACE", "asha"), liftBarA: [540, 620, 330], bedKiss: V("BED", "mom"), tie: V("TIE", "asha"), umbrellaWalk: V("DUSK", "mom"), chalkTeach: V("EVE", "mom"), runIn: V("HUG", "asha"), hugBack: V("HUG", "asha"), horror: V("HUG", "ravi", 1.4), proud: V("MARKS", "asha") };
  F.holdMouth = [380, 760, 260]; F.horror = [540, 760, 260]; const names = Object.keys(F).slice(arg[0] === "2" ? 10 : 0, arg[0] === "2" ? 18 : 10), LK = { ...LOOK, proud: [0.3, 1.05, 1.8, 2.6, 2.9], hugBack: [0.2, 0.5, 1, 1.8, 2.6] }; let s = "";
  names.forEach((n, r) => { const m = S[n], T = LK[n] ?? [0.1, 0.4, 1, 1.8, 3], cam = P.camAt(m.at(T[T.length - 1]).people[0], F[n], { yaw: m.view }); if (n === "umbrellaWalk") Object.assign(cam, P.camAt(m.at(1.7).people[0], F[n], { yaw: m.view })); T.forEach((t, i) => { resetIds(); const f = m.at(t), id = `${n}${i}`, X = 1100 * (i + 5 * (r % 2)), Y = 1960 * Math.floor(r / 2); s += `<svg x="${X}" y="${Y}" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#6f4636"/>${scene(f.people, f.solids, cam).svg.replaceAll('"mb', `"${id}`).replaceAll("#mb", `#${id}`)}</svg>` + (i ? "" : `<text x="${X + 30}" y="${Y + 110}" font-size="100" font-family="sans-serif" fill="#fff">${n}</text>`); }); });
  save("shots" + (arg[0] ?? 1), 11000, 1960 * Math.ceil(names.length / 2), s);
}
if (what === "keys") {   // the two key pictures: the same moments at the size of the key (756 px wide key crop x 1.55)
  const S = await SHOTS(), T = +(arg[0] ?? 1.2); let s = ""; const put = (n, t, who, [x, y, k], mood, id) => { NB.mood(mood); resetIds(); const f = S[n].at(t), st = f.people[who], cam = P.camAt(st, [x, y, k], { yaw: S[n].view }); s += scene(f.people, f.solids, cam).svg.replaceAll('"mb', `"${id}`).replaceAll("#mb", `#${id}`); };
  put("holdMouth", T, 0, [250, 330, 250], "warm", "k1"); put("horror", 1.6, 0, [640, 310, 190], "warm", "k2"); put("hugBack", T, 0, [980, 320, 330], "warm", "k3"); save("keys", 1300, 1500, s);
}
if (what === "one") {   // one <move> <t> [view] : a single moment, env K, X0 Y0 = where the floor point stands
  const S = await SHOTS(), [n, t, v] = arg, k = +(process.env.K ?? 300), W = +(process.env.W ?? 900), Hh = +(process.env.H ?? 1100); resetIds(); const f = S[n].at(+t), st = f.people[+(process.env.WHO ?? 0)], cam = P.camAt(st, [+(process.env.X0 ?? W * 0.45), +(process.env.Y0 ?? 1.1 * k), k], { yaw: v == null ? S[n].view : +v }), R = scene(f.people, f.solids, cam); console.log(R.notes.map((z) => `${z.kind} ${z.who} ${z.text}`).slice(0, 12).join(" | ")); save(arg.out ?? `one-${n}`, W, Hh, R.svg);
}

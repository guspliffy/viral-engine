// Proof sheets of the people of Don't take the cross (A2).   node tools/svg2d/lib/folklore/cast/sc-people-proof.mjs heads|bodies|poses|motion out.svg   -> prints the size; screenshot it with any browser
import { writeFileSync, readFileSync } from "node:fs";
import * as SC from "../../legend-sc-look.mjs";
import * as SP from "../../legend-sc-plan.mjs";
import { camera, scene, resetIds } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import { SC_PEOPLE } from "../base/people/santa-compana.mjs";
import { stage, slim } from "../base/people/santa-compana-moves.mjs";
import { HEADS, soupSink } from "./sc-heads.mjs";
import { cross } from "../../legend-sc-props.mjs";
import { handAt, cuff } from "./sc-hands.mjs";
const [what = "heads", out = "/tmp/sc-people.svg"] = process.argv.slice(2), V = SP.VIEWS, BG = { night: "#22303f", evening: "#40527c", morning: "#8b949c", dawn: "#8a9a86", candle: "#4a3a38", rain: "#66727e", gold: "#c8b48c", drained: "#8d939b" };
const P = Object.fromEntries(Object.entries(SC_PEOPLE).map(([n, f]) => [n, f()])), clog = SC_PEOPLE.boy({ shoes: true }), gclog = SC_PEOPLE.girl({ shoes: true }), u = (v) => () => v, ln = (a, b) => (t) => Math.max(0, Math.min(1, (t - a) / (b - a)));
let s = "", W = 1600, H = 0; const reset = (m) => SC.mood(...[].concat(m)), txt = (x, y, t, z = 15) => `<text x="${x}" y="${y}" font-size="${z}" font-family="sans-serif" fill="#fff">${t}</text>`;
resetIds(); SC.resetIds();
const wood = (o = {}) => (g) => cross({ x: g.x, y: g.y, h: g.h, ang: g.ang, wax: 0.7, t: g.t, ...o }).svg;
if (what === "heads") {
  const w = 160, h = 172; let y = 0; reset("morning");
  Object.keys(HEADS).forEach((n, r) => { [0, 40, 90, 180].forEach((yaw, i) => [0, 1].forEach((g) => { const a = HEADS[n]({ x: 80 + (g * 4 + i) * w, y: 100 + r * (h + 14), k: 116, yaw, grey: g, expr: g ? "asleep" : i === 1 ? "kind" : "calm", seed: r + 1 }); s += a.back + a.front; })); });
  const KEY = process.env.SC_KEYS; if (KEY) s += `<image x="1290" y="8" width="305" height="122" href="data:image/jpeg;base64,${readFileSync(KEY).toString("base64")}"/>`;
  [["boy", { expr: "asleep", grey: 1, yaw: 4, roll: -4 }], ["girl", { expr: "strain", yaw: 40 }], ["oldgirl", { expr: "asleep", grey: 0.8, yaw: 48, pitch: 8 }], ["oldboy", { expr: "oldSmile", yaw: -48 }]].forEach(([n, o], i) => { const a = HEADS[n]({ x: 1365 + (i % 2) * 155, y: 235 + (i >> 1) * 190, k: 140, seed: 2, ...o }); s += a.back + a.front; });
  y = 5 * (h + 14) + 10; reset("dawn"); const E = ["kind", "sleepSmile", "nod", "fear", "holdBreath", "brave", "decide", "scream", "strain", "relief", "laugh", "laughCry", "puzzled", "empty", "wake"]; ["boy", "girl"].forEach((n, r) => E.forEach((e, i) => { const a = HEADS[n]({ x: 54 + i * 106, y: y + 66 + r * 116, k: 84, yaw: 10, expr: e, seed: 2, pitch: e === "nod" ? 14 : 0 }); s += a.back + a.front + (r ? "" : txt(8 + i * 106, y + 8, e, 12)); })); H = y + 245;
}
if (what === "bodies") { reset("morning"); H = 1420; const k = 104; Object.keys(P).forEach((n, r) => [0, -40, 90, 180].forEach((yaw, i) => [0, 1].forEach((g) => { const c = (r % 2) * 8 + g * 4 + i; void c; const f = MOVES.stand({ a: P[n] }).at(1.2), st = f.people[0]; Object.assign(st, { grey: g, mud: g * 0.8, wax: g, rim: g ? { col: "rim", side: "left" } : undefined, face: { expr: g ? "asleep" : "calm" } }); const row = r < 2 ? 0 : 1, col = r < 2 ? r * 8 + g * 4 + i : (r - 2) * 5.33 + (g * 4 + i) * 0.667, kk = r < 2 ? 0.86 * k : 0.86 * k; void col; void row; s += slim(scene(f.people, [], camera({ x: 52 + (r < 2 ? r * 800 : (r - 2) * 533) + (g * 4 + i) * (r < 2 ? 99 : 66), y: r < 2 ? 660 : 1360, k: r < 2 ? kk : kk * 0.98, yaw })).svg); }))); }
if (what === "poses" || what === "motion") {
  const cols = 8, w = W / cols, h = w * (what === "poses" ? 16 / 9 : 1.35), vb = what === "poses" ? [0, 0, 1080, 1920] : [0, 420, 1080, 1458]; let x = 0;
  const cell = (n, mood, fn) => { reset(mood); s += `<svg x="${(x % cols) * w}" y="${Math.floor(x / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}"><rect x="-999" y="-999" width="4000" height="4000" fill="${BG[[].concat(mood)[0]]}"/>${fn()}</svg>${txt((x % cols) * w + 6, Math.floor(x / cols) * h + 16, n, 13)}`; x++; };
  const ring = (c) => `<ellipse cx="${c.c[0]}" cy="${c.c[1]}" rx="${c.rx}" ry="${c.ry}" fill="none" stroke="#f0f0e8" stroke-width="16"/>`, wall = (p) => `<path d="M${p} 0V1920" stroke="#9be0e8" stroke-width="4" stroke-dasharray="14 14"/>`, rim = (side) => ({ rim: { col: "rim", side } });
  if (what === "poses") {
    // frame 0: his body from here, his near arm, fist and cross from A5's files
    cell("1 FRONT (near arm: A5)", "night", () => { const F = V.FRONT, q = stage("carryCross", { a: P.boy, cross: false, state: u({ grey: 1, mud: 0.8, ...rim("both") }) }, F.boy, { feetY: F.feetY, hide: { R: true } }).draw(0), hd = handAt("boy", "holdUs", { grip: F.cross.fist, by: "grip", k: 470, ang: -8, side: 1, grey: 1 }), c = cross({ x: F.cross.at[0], y: F.cross.at[1], h: F.cross.h, ang: F.cross.lean, near: 1, wax: 1 }); return q.svg + cuff({ who: "boy", from: q.at.boy.shoulderR, via: [330, 1330], to: hd.at.wrist, k: 400, wax: 0.3 }).svg + hd.under + c.svg + hd.over; });
    cell("28 FRONT", "night", () => stage("carryCross", { a: P.girl, h: 1.7, cross: wood(), state: u({ grey: 1, mud: 0.8, wax: 0.6, ...rim("both") }) }, V.FRONT.girl28, { feetY: 1800 }).draw(0).svg);
    cell("3 SIDE", "night", () => ring(V.SIDE.circle) + stage("handsBehind", { a: P.girl, squeeze: u(1) , state: u({ face: { expr: "holdBreath", look: [-0.7, 0] }, ...rim("left") }) }, V.SIDE.girl, { feetY: 1620 }).draw(1).svg + stage("carryCross", { a: P.boy, cross: wood(), phase: u(2), state: u({ grey: 1, mud: 0.8, wax: 0.8, ...rim("left") }) }, V.SIDE.boy, { feetY: 1620, grip: [515, 1225] }).draw(0).svg);
    cell("5 EVENING", "evening", () => stage("takes", { a: clog, reach: u(1), close: u(0.2), state: u({ face: { expr: "kind" } }) }, V.EVENING.boy, { feetY: 1700, grip: [585, 1255] }).draw(1).svg + stage("offer", { a: P.man, cross: wood(), state: u({ grey: 1, mud: 0.7, wax: 0.3 }) }, V.EVENING.man, { feetY: 1700, grip: [560, 1215] }).draw(1).svg);
    cell("6 EVENING", "evening", () => stage("takes", { a: clog, cross: wood(), reach: u(1), close: u(1), asleep: u(1), state: u({ grey: 1 }) }, V.EVENING.boy, { feetY: 1700, grip: [585, 1255] }).draw(1).svg + stage("offer", { a: P.man, cross: false, open: u(1), look: u(1), state: u({ mud: 0.7, face: { expr: "empty", look: [0, 0.6] } }) }, V.EVENING.man, { feetY: 1700 }).draw(1).svg);
    cell("6 he runs", "evening", () => stage("offer", { a: P.man, cross: false, open: u(1), look: u(1), turn: u(1), run: u(0.35), turnBy: -140, state: u({ mud: 0.7, face: { expr: "fear" } }) }, [520, 850, 255, 48], { feetY: 1700 }).draw(1).svg);
    cell("10 FIELD (base dig)", "rain", () => stage("dig", { a: gclog, state: u({ wet: 1, face: { expr: "decide", look: [0, 0.5] } }) }, V.FIELD.girl, { feetY: 1700 }).draw(1.2).svg);
    cell("14 POUR", ["candle", "night", 0.6], () => ring(V.POUR.circle) + stage("carryCross", { a: P.boy, both: true, cross: wood({ earth: 0.6 }), phase: u(1.4), state: u({ grey: 1 }) }, V.POUR.boy).draw(1).svg + stage("drawCircle", { a: P.girl, u: u(0.85), from: -150, state: u({ mud: 0.1 }) }, V.POUR.girl).draw(1).svg);
    cell("18 CIRCLE", "night", () => ring(V.CIRCLE.A.circle) + stage("drawCircle", { a: P.girl, u: u(0.2) }, V.CIRCLE.A.girl).draw(1).svg);
    cell("19 SHOULDER", "night", () => stage("carryCross", { a: P.boy, cross: wood(), state: u({ grey: 1, wax: 0.6, ...rim("both") }) }, V.SHOULDER.boy, { grip: [450, 1260] }).draw(0).svg + stage("fromBehind", { a: P.girl, state: u(rim("left")) }, V.SHOULDER.girl, { grip: V.SHOULDER.hand }).draw(1).svg);
    cell("21 GRAB (foot: A5)", "night", () => wall(V.GRAB.wall) + stage("carryCross", { a: P.boy, kneel: true, cross: false, open: u(1), state: u({ grey: 0.6 }) }, V.GRAB.boy, { grip: [790, 1190] }).draw(1).svg + stage("reachOver", { a: P.girl, cross: wood(), h: 1.43, grab: u(1), pull: u(1), state: u({ mud: 0.3, ...rim("right") }) }, V.GRAB.girl, { grip: [790, 1120] }).draw(1).svg);
    cell("22 DAWN", "dawn", () => ring(V.DAWN.circle) + stage("lookHand", { a: P.girl, state: u({ mud: 0.4, rim: { col: "rimDawn", side: "right" } }) }, V.DAWN.girl, { feetY: 1680, grip: V.DAWN.hand }).draw(1).svg);
    cell("23A HUG", "dawn", () => stage("sitUpLane", { a: P.boy, u: u(1), look: u(1), state: u({ mud: 0.8 }) }, [520, 900, 300, -12]).draw(1).svg);
    cell("23B HUG", "dawn", () => stage("flyHug", { a: P.girl, b: P.boy, state: u({ mud: 0.4 }), stateB: u({ mud: 0.8 }) }, V.HUG.B.boy, { who: 1 }).draw(0.8).svg);
    cell("27 DOOR", "candle", () => stage("walkOut", { a: clog, phase: u(3), last: 2, look: u(1), state: u({ face: { look: [-0.6, 0.3] } }) }, [540, 760, 260, 172]).draw(1).svg);
    cell("30 OLD", "night", () => stage("oldGive", { a: P.oldgirl, cross: wood({ worn: 1, wax: 0.3 }), state: u({ grey: 1, wax: 0.6, snow: 0.8, ...rim("left") }) }, V.FRONT.old.girl, { grip: [548, 1320] }).draw(1).svg + stage("oldTake", { a: P.oldboy, over: u(1), state: u({ snow: 0.8, ...rim("right") }) }, V.FRONT.old.boy, { grip: [548, 1320] }).draw(1).svg);
  } else {
    const strip = (n, mood, f, ts) => ts.forEach((t) => cell(`${n} ${t.toFixed(2)}`, mood, () => f(t))), at = (n, a = 0, z = 1 / 12) => Array.from({ length: n }, (_, i) => a + i * z);
    const gr = stage("lookHand", { a: P.boy, u: u(1), state: (t) => ({ grey: 1, greyWas: 0, greyU: t / 0.95, face: { expr: { from: "empty", to: "asleep", u: ln(0.45, 0.95)(t) } } }) }, [540, 860, 420, 14]); strip("grey runs up", "evening", (t) => gr.draw(t).svg, at(8, 0.1, 0.125));
    const F = V.SOUPB.face, I = V.SOUPI.face, sp = (n, a, o, fc) => { const q = stage("table", { a, sit: "talk" }, fc, { t0: 2 }); void n; return (v) => { const k = soupSink(v, o), hd = HEADS[a.id]({ x: fc[0], y: fc[1] + k.dy, k: fc[2], yaw: fc[3], seed: 2, ...k.head }); void q; return hd.back + hd.front + `<ellipse cx="540" cy="1480" rx="330" ry="70" fill="${SC.M.soup}" opacity=".55"/>`; }; };
    strip("soup he", "morning", sp("boy", P.boy, { sink: V.SOUPB.sink }, F), [0, 0.15, 0.28, 0.38, 0.5, 0.7, 0.85, 1]); strip("soup she", "gold", sp("girl", P.girl, { sink: V.SOUPI.sink, grey0: 0.1, laugh: true }, I), [0, 0.15, 0.28, 0.38, 0.5, 0.7, 0.85, 1]);
    const g = stage("reachOver", { a: P.girl, cross: wood(), h: 1.43, lunge: ln(0, 0.5), reach: ln(0.15, 0.85), grab: ln(0.85, 1), pull: ln(1.05, 1.2), state: u({ mud: 0.3 }) }, V.GRAB.girl, { grip: [790, 1120], t0: 1 }); strip("reachOver", "night", (t) => wall(700) + g.draw(t).svg, at(8, 0.1, 0.165));
    const f = stage("flyHug", { a: P.girl, b: P.boy, state: u({ mud: 0.4 }), stateB: u({ mud: 0.8 }) }, [500, 1000, 190, -55], { who: 1 }); strip("flyHug", "dawn", (t) => f.draw(t).svg, at(16, 0.08));
  }
  H = Math.ceil(x / cols) * h;
}
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.round(H)}" viewBox="0 0 ${W} ${Math.round(H)}"><rect width="${W}" height="${Math.round(H)}" fill="#7c8894"/>${s}</svg>`); console.log(out, W, Math.round(H), (s.length / 1024).toFixed(0) + " KB", /NaN|undefined/.test(s.replace(/base64,[^"]*/g, "")) ? "NAN" : "clean");

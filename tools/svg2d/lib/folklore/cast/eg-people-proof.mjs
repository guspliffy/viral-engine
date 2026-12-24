// Proof sheets of designer P: node tools/svg2d/lib/folklore/cast/eg-people-proof.mjs <what> [args]   -> out/eg-P/
import * as EG from "../../legend-eg-look.mjs";
import * as HD from "./eg-heads.mjs";
import { sheet, label } from "../../../../../storyboards/series/legend/egle/proof/shot.mjs";
import { makeEgle } from "../base/people/eg-egle.mjs";
import { makeKid } from "../base/people/eg-kids.mjs";
import { makeBrother } from "../base/people/eg-brothers.mjs";
import { scene, camera, resetIds } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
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
await J[what]();

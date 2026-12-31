// Movement base, step 4: the other 33 people (and Izanami alive) film by film, once round; then the 23 new moves, each with somebody else.
import { MOVES } from "../lib/folklore/base/moves.mjs";
import { PEOPLE } from "../lib/folklore/base/cases.mjs";
import { reel, HEAD, W, H, FPS } from "../lib/folklore/base/showreel.mjs";
const made = {}, who = (n) => (made[n] ??= PEOPLE[n]());
const s = (id, label, move, o, t, yaw, k, eye) => ({ id, label, move: typeof move === "string" ? MOVES[move](o) : move, t, yaw, k, eye });
const together = (L) => ({ id: "all", dur: 20, at: (t) => { const f = L.map((m) => m.at(t)); return { people: f.flatMap((q) => q.people), solids: f.flatMap((q) => q.solids) }; } });
// a family from one film: everybody turns once round on the spot
const turned = (t) => { const u = Math.min(1, Math.max(0, (t - 0.55) / 2.6)); return 360 * u * u * (3 - 2 * u); };
const film = (id, label, list, k) => { const gap = 1.75, x0 = -(list.length - 1) / 2 * gap, L = list.map((n, i) => ({ a: who(n), x: -(x0 + i * gap), z: list.length > 2 && i % 2 ? -0.4 : 0.2, seed: i * 2 })); return s("film-" + id, label, { id: "film", dur: 20, at: (t) => together(L.map((o, i) => MOVES.stand({ ...o, yaw: (i % 2 ? -1 : 1) * turned(t) }))).at(t) }, null, [0.1, 3.4], [-4, 4], k, [0, 3.1, 0]); };
const big = [0, 3.2, 0], small = [0, 2.5, 0], m = (move, label, a, t, yaw, k, eye, o = {}) => s(move + "-" + a, label, move, { a: who(a), ...o, ...(o.b ? { b: who(o.b) } : {}) }, t, yaw, k, eye);
export const SHOTS = [
  film("wendigo", "The Wendigo", ["josie", "brother"], 230), film("teke", "Teke Teke", ["mika", "tekegran", "hana"], 190), film("sayona", "La Sayona", ["sayfather", "saygirl", "saymother"], 185), film("lechuza", "La Lechuza", ["lechuzagran", "luz"], 215),
  film("selkie", "The Selkie", ["selkiedad", "inga", "selkiemom"], 185), film("jiangshi", "Jiangshi", ["walker", "jiangdad", "jianggirl", "jiangmom"], 150), film("manananggal", "Manananggal", ["mateo", "nanay"], 210), film("sandman", "The Sandman", ["mina", "emil"], 235),
  film("darkriver", "The Dark River", ["gudrun", "sister"], 215), film("envelope", "The Red Envelope", ["jun", "lin", "linmother"], 185), film("tunda", "La Tunda", ["tundamama", "nilo", "tundaluz", "abuela"], 150), film("mouths", "The wife who never eats", ["miser", "wife"], 210), film("izanami", "Izanami, still alive", ["izanami"], 225),
  m("point", "Pointing", "josie", [0.2, 3.4], [-15, 30], 270, small), m("wave", "Waving", "saygirl", [0.2, 3.4], [-20, 25], 300, [0, 2.6, 0]), m("call", "Calling", "jiangmom", [0.2, 3.4], [-12, 6], 240, [0, 3.6, 0]), m("hush", "Hush", "lin", [0.2, 3.0], [-20, 20], 300, [0, 4.2, 0]),
  m("gasp", "A gasp", "tundaluz", [0.2, 2.8], [-20, 25], 320, [0, 3.2, 0]), m("ears", "Covering the ears", "emil", [0.2, 3.2], [-25, 25], 330, [0, 2.6, 0]), m("shield", "Shielding the eyes", "walker", [0.2, 3.4], [20, -15], 250, [0, 4.0, 0]), m("pray", "Praying", "nanay", [0.2, 3.4], [15, 60], 250, [0, 2.4, 0], { kneel: true }),
  m("cold", "Cold", "inga", [0.3, 3.7], [-20, 25], 310, [0, 2.6, 0]), m("backAway", "Backing away", "mika", [0.2, 3.2], [60, 30], 230, small), m("tiptoe", "On tiptoe", "hana", [0.2, 3.4], [75, 50], 230, small),
  m("pickUp", "Picking up", "gudrun", [0.2, 3.6], [35, 60], 210, big), m("knock", "Knocking", "mateo", [0.2, 3.2], [125, 95], 200, big), m("read", "Reading", "sister", [0.2, 3.2], [-15, 40], 280, [0, 2.9, 0]), m("write", "Writing", "wife", [0.4, 3.6], [15, 45], 220, [0, 2.8, 0.6]), m("stir", "Stirring", "tundamama", [0.2, 3.6], [-15, 40], 215, [0, 3.2, 0]),
  m("sweep", "Sweeping", "tekegran", [0.2, 3.2], [20, 50], 215, big), m("dig", "Digging", "miser", [0.2, 3.6], [-45, -20], 195, [0, 2.7, 0]), m("climb", "Up a ladder", "brother", [0.2, 3.6], [150, 215], 200, [0, 3.0, 0]), m("wake", "Waking up", "mina", [0.4, 3.8], [15, 35], 190, [0.75, 2.4, 0]),
  m("behind", "Hiding behind somebody", "sayfather", [0.4, 4.2], [-5, -26], 205, big, { b: "saygirl" }), m("bothHands", "Holding both hands", "jun", [1.15, 4.5], [-10, 25], 190, big, { b: "lin" }), m("bench", "Side by side", "abuela", [0.3, 4.6], [-15, 15], 230, [0, 2.7, 0], { b: "nilo" }),
];
export const { TIMELINE, DUR, draw } = reel(SHOTS);
export { HEAD, W, H, FPS };

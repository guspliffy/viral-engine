// The Black-Eyed Children proof board (M1): every move of the boy and the girl over its whole range, each state into the next.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/black-eyed/proof/bek-moves.mjs ; headcheck --fps 12 ; armcheck / legcheck --every 0.1 ; lib/folklore/stock/proof/facecheck.mjs --every 0.1
//   sheet of 8 frames a move: node tools/svg2d/lib/folklore/cast/black-eyed-proof.mjs moves
import * as LB from "../../../../../tools/svg2d/lib/legend-bek-look.mjs";
import * as BE from "../../../../../tools/svg2d/lib/folklore/cast/black-eyed.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const { BOY, GIRL, drawBek, drawPair, pairGrip } = BE, F = 1 / 30;
const bAt = { x: 330, y: 1700, k: 270 }, gAt = { x: 740, y: 1700, k: 215 }, grip = pairGrip(bAt, gAt);
const pair = (f) => (t) => { const b = f(t, { who: "boy", grip }), g = f(t, { who: "girl", grip }); return drawPair(b.st, { ...bAt, yaw: b.yaw }, g.st, { ...gAt, yaw: g.yaw }).svg; };
const one = (who, at, f) => (t) => { const s = f(t); return drawBek(s.who ?? who, s.st, { ...at, yaw: s.yaw, ...(s.at ?? {}) }).svg; };
const hall = (c) => `<rect width="1080" height="1920" fill="${LB.M.sky1}"/><path d="M0,1660Q540,1630 1080,1662V1920H0z" fill="${LB.M.snow}"/><path d="M0,1760Q500,1720 1080,1770V1920H0z" fill="${LB.M.snowS}" opacity=".5"/>`;
// a stand-in for the other person's hand (June, Sam): a warm mitten on a jumper sleeve; no limb log, it is a prop here
const guest = (p, from, k, col = "#d9a032") => { const a = Math.atan2(p[1] - from[1], p[0] - from[0]), w = [p[0] - Math.cos(a) * 0.12 * k, p[1] - Math.sin(a) * 0.12 * k]; return `<path d="M${from}L${w}" stroke="#15152B" stroke-width="${0.36 * k}" stroke-linecap="round"/><path d="M${from}L${w}" stroke="${col}" stroke-width="${0.32 * k}" stroke-linecap="round"/><circle cx="${p[0]}" cy="${p[1]}" r="${0.17 * k}" fill="#f0c3a0" stroke="#15152B" stroke-width="${0.03 * k}"/>`; };
const withGuest = (who, at, f, p, from, col) => (t) => { const s = f(t), d = drawBek(who, s.st, { ...at, yaw: s.yaw }); return d.back + d.body + guest(p, from, at.k * 1.1, col) + d.front; };
const G1 = [330, 1190], G2 = [800, 1330];
export const SHOTS = [
  { id: "S1", name: "faceLift", dur: 1.4, mood: "lamp", f: (t) => { const b = BE.stillPair(t, { who: "boy", yaw: -30, grip }), g = BE.faceLift(t, { t0: 0.3, yaw: -35, grip }); return drawPair(b.st, { ...bAt, yaw: -30 }, g.st, { ...gAt, yaw: -35 }).svg; } },
  { id: "S2", name: "tiltPair", dur: 1.2, mood: "lamp", f: pair((t, o) => BE.tiltPair(t, { ...o, t0: 0.4 })) },
  { id: "S3", name: "eyesTo", dur: 1.4, mood: "lamp", f: pair((t, o) => BE.eyesTo(t, { ...o, t0: 0.4, from: -1, to: 1 })) },
  { id: "S4", name: "palmAir", dur: 1.9, mood: "lamp", f: (t) => { const s = BE.palmAir(t, { t0: 0.2, yaw: -82 }), d = drawBek(GIRL, s.st, { x: 640, y: 1700, k: 260, yaw: s.yaw }), p = d.pts.tip[s.hand], q = d.pts.wrist[s.hand], x = Math.min(p[0], q[0]) - 26; return d.svg + BE.frost([[x, p[1], -80, 190], [x, p[1] + 60, -140, 170], [x, q[1], 110, 180], [x, q[1] - 20, 200, 130]], (t - 0.95) / 0.7, { seed: 3 }); } },
  { id: "S5", name: "lateSmile", dur: 1.4, mood: "lamp", f: one(BOY, { x: 540, y: 2350, k: 420 }, (t) => BE.lateSmile(t, { end: 0.35, talk: 0.5 + 0.5 * Math.sin(t * 22), yaw: 12 })) },
  { id: "S6", name: "scream", dur: 1.0, mood: "lamp", f: one(BOY, { x: 540, y: 2050, k: 340 }, (t) => BE.scream(t, { t0: 0.3, hands: { L: [830, 660], R: [250, 700] } })) },
  { id: "S7", name: "curled", dur: 0.6, mood: "lamp", f: one(GIRL, { x: 600, y: 1800, k: 170 }, (t) => BE.curled(t)) },
  { id: "S8", name: "sitStep", dur: 1.6, mood: "snow", f: withGuest(GIRL, { x: 600, y: 1700, k: 270 }, (t) => BE.sitStep(t, { t0: 0.2, grip: G1 }), G1, [-40, 960]) },
  { id: "S9", name: "letGo", dur: 1.7, mood: "snow", f: withGuest(GIRL, { x: 600, y: 1700, k: 270 }, (t) => BE.letGo(t, { t0: 0.3, grip: G1 }), G1, [-40, 960]) },
  { id: "S10", name: "bootsStep", dur: 1.8, mood: "snow", f: one(BOY, {}, (t) => BE.bootsStep(t, { t0: 0.1, from: { x: 540, y: 1330, k: 150 }, to: { x: 540, y: 1720, k: 310 } })) },
  { id: "S11", name: "phoneMime", dur: 1.6, mood: "lamp", f: one(BOY, { x: 540, y: 2150, k: 340 }, (t) => BE.phoneMime(t, { t0: 0.1, talk: t > 0.7 ? 0.5 + 0.5 * Math.sin(t * 20) : 0 })) },
  { id: "S12", name: "blackHand", dur: 2.0, mood: "dark", f: one(BOY, {}, (t) => BE.blackHand(t, { grip: [540, 900], k: 420, ang: -78, pull: [90, 160] })) },
  { id: "S13", name: "takeHand", dur: 1.0, mood: "dark", f: withGuest(GIRL, { x: 480, y: 1800, k: 250 }, (t) => BE.takeHand(t, { t0: 0.2, grip: G2, yaw: 16, dim: 0.85, dimHand: 0.1 }), G2, [1040, 980]) },
  { id: "S14", name: "holdHand", dur: 1.0, mood: "dark", f: withGuest(GIRL, { x: 480, y: 1800, k: 250 }, (t) => BE.holdHand(t, { squeeze: [0.3], grip: G2, yaw: 16, dim: 0.55, nod: 0 }), G2, [1040, 980]) },
  { id: "S15", name: "leadAway", dur: 3.2, mood: "dark", f: (t) => { const s = BE.leadAway(t, { from: { x: 470, y: 1560, k: 230 }, to: { x: 450, y: 1330, k: 130 }, steps: 6 }), d = drawBek(BOY, s.st, s.at), p = d.pts.hand[s.hand], k = s.at.k; return d.back + d.body + guest(p, [p[0] + 0.5 * k, p[1] - 0.9 * k], k * 0.85, "#5f9a5a") + d.front; } },
  { id: "S16", name: "closetStand", dur: 1.2, mood: "dark", f: withGuest(GIRL, { x: 480, y: 1800, k: 250 }, (t) => BE.closetStand(t, { t0: 0.2, dimFrom: 1, dimTo: 0.75, f: 24, grip: G2 }), G2, [1040, 980]) },
  { id: "S17", name: "lookUp36", dur: 2.6, mood: "dark", f: withGuest(GIRL, { x: 480, y: 1800, k: 250 }, (t) => BE.lookUp36(t, { t0: 0.2, grip: G2 }), G2, [1040, 980]) },
];
let at = 0; export const TIMELINE = SHOTS.map((s) => { const q = { ...s, at: +at.toFixed(4), end: +(at + s.dur).toFixed(4) }; at = q.end; return q; });
export const DUR = +at.toFixed(4);
export function draw(t) { const s = TIMELINE.find((q) => t < q.end) ?? TIMELINE[TIMELINE.length - 1]; LB.resetIds(); LB.mood(s.mood); const u = Math.max(0, t - s.at); return hall() + s.f(u); }

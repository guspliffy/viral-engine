// Iron Mike Malloy: kit skin motion/model sheet (4 Dec 2026). Skin: lib/crime-malloy-mike.mjs. Target: storyboards/series/crime/malloy/design/sol/malloy-1-sheet.png
// 3 shots (each a new test, cut: "time"): "sheet" (Sol's layout: turnaround, face cards, costume cards, mittens), "states" (all face states, open coat, frost, bed, mitten states),
// "stool" (12 fps strip: stand -> sit on a stool, seat 0.95 hh, feet on the rung 0.3 hh -> slump on the bar, top 1.75 hh). hh = Mike's bare head height; k 164 = Sol's turnaround.
import { drawFigure, project, propOf, stand, sitToStand, layer, blend, lieInBed, turn, handOf, solve } from "../lib/kit.mjs";
import { surface } from "../lib/contacts.mjs";
import { mikeCh, MIKE, CRUTCH } from "../lib/crime-malloy-mike.mjs";
import { mitten } from "../lib/kit/mitten.mjs";
import { shape, ink, ell, n, smooth } from "../lib/oldcel.mjs";

export const W = 1080, H = 1920, FPS = 30;
const BG = "#724B33", GLOW = "#C68C53", INK = MIKE.ink, K = 164;
const A = mikeCh("A"), B = mikeCh("B"), C = mikeCh("C"), Dd = mikeCh("D"), HATC = mikeCh("A", { plaster: false, crutch: false });
HATC.skin.crushHat = true;
const hatOnly = mikeCh("C", { plaster: false, crutch: false });

const ground = (glowY = 700) => `<rect width="${W}" height="${H}" fill="${BG}"/><defs><radialGradient id="gl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${GLOW}" stop-opacity="0.55"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="${glowY}" rx="620" ry="520" fill="url(#gl)"/>`;
const fig = (ch, pose, x, y, k, yaw = 0, extra = {}) => drawFigure(ch, pose, { x, y, k, yaw, owner: ch.name + (extra.id ?? ""), ...extra });
const sdw = (x, y, rx, k = 164) => `<ellipse cx="${x}" cy="${y + 4}" rx="${rx}" ry="${k * 0.06}" fill="#3A2416" opacity="0.38"/>`;
const bust = (id, x0, y0, w, h, inner) => `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
// the arms hang close to the coat: wrists 0.86 hh under the shoulders and a little forward, elbows pointing back (a builder setting for "relaxed hang", not a pose of the director's)
// r3 (4 Dec): the sleeves bend 10 deg at the elbow (upper arm 2 deg back, forearm 8 deg forward), the arm leans out a little so the hands clear the coat
const hang = (ch) => {
  const P = propOf(ch.prop), h = {}, nz = (v) => { const m = Math.hypot(...v); return v.map((q) => q / m); }, u = nz([0.0, -1, -0.05]), w = nz([-0.03, -0.7, 0.7]);
  for (const [S, sd] of [["L", 1], ["R", -1]]) { const e = [sd * (P.sw + u[0] * P.ua), P.shoulder + u[1] * P.ua, u[2] * P.ua]; h[S] = { at: [e[0] + sd * w[0] * P.fa, e[1] + w[1] * P.fa, e[2] + w[2] * P.fa], elbow: e, pose: "relax" }; }
  return h;
};
const pose0 = (ch, o = {}) => ({ ...stand(0.4, { contra: 0 }, ch.prop), expr: "calm", hands: hang(ch), ...o });
const poseGlass = (ch, expr, extra = {}) => { const p = pose0(ch, { expr }); return { ...p, hands: { ...p.hands, ...extra } }; };

// ---------------------------------------------------------------- the model sheet
function sheet() {
  let s = ground(640);
  // row 1: front, true 3/4, side on one baseline (crown y 75, soles y 690)
  [[230, 0], [540, 45], [850, 90]].forEach(([x, yaw], i) => { s += sdw(x, 690, 86, K) + fig(A, pose0(A), x, 690 - 0.0, K, yaw, { id: "t" + i }); });
  // row 2/3: four expression cards (head 195 px: k 195), bust crops
  const KB = 195, card = (id, cx, cy, ch, pose, yaw, extra = {}) => bust("c" + id, cx - 215, cy - 150, 430, 300, fig(ch, pose, cx, cy + 2.95 * KB, KB, yaw, { id }));
  s += card("beam", 251, 870, A, pose0(A, { expr: "beam", head: { yaw: 18, tilt: 4, nod: 8 } }), 25);
  const pg = pose0(A, { expr: "wake" }); pg.hands = { ...pg.hands, L: { at: [0.6, 2.47, 0.75], elbow: [0.85, 2.0, -0.1], pose: "grip", glass: { w: 135, h: 258, fill: "#F4E3C966" } } };   // r3: the tumbler 0.55 fw tall (100 px at k 195), at the cheek (local units: the hand is drawn 1.55 x the kit scale)
  s += card("delight", 720, 870, A, pg, 25);
  s += card("sleep", 251, 1160, A, pose0(A, { expr: { s: "sleep", bubble: 0.8 }, head: { yaw: 10, tilt: 6, nod: 10 } }), 25);
  // slumped on the bar (r2): the head at the standing size (k 195) resting on his crossed arm, hat tipped, the tumbler beside; composed on the card (the kit stool strip keeps the full body)
  s += slumpCard(470, 1020, 560, 320);
  // lower row: three costumes, boots on y 1855, 425 px tall
  const KC = 113;
  s += sdw(405, 1855, 70, KC) + fig(B, pose0(B), 405, 1855, KC, 0, { id: "cb" });
  s += sdw(655, 1855, 60, KC) + fig(hatOnly, pose0(hatOnly), 655, 1855, KC, 0, { id: "ch" });
  { const pc = costumeC(C); s += sdw(900, 1855, 62, KC) + fig(C, pc, 900, 1855, KC, 0, { id: "cc" }); }
  // mitten studies at x 150: relaxed + open, tumbler grip
  s += mittStudy(150, 1560, "open", null) + mittStudy(150, 1720, "grip", { w: 92, h: 118, fill: "#E9B676" });
  return s;
}
function slumpCard(x0, y0, w, h) {
  // r3 (4 Dec): the head at k 195 on its side (tilt 70), hat tipped back (E.back), no collar; the cheek on a pile of two crossed coat sleeves lying on the bar top, eyes shut, mouth open, the tumbler at screen right
  const by = y0 + 282, K2 = 195, hx = x0 + 290, hy = y0 + 118;
  const wood = `<rect x="${x0}" y="${by}" width="${w}" height="${y0 + h - by}" fill="#8A5A3A"/><path d="M${x0},${by} H${x0 + w}" stroke="${INK}" stroke-width="4"/><path d="M${x0 + 30},${by + 20} h110 M${x0 + 220},${by + 30} h90 M${x0 + 380},${by + 18} h120" stroke="#5A3A24" stroke-width="3" stroke-linecap="round"/>`;
  const back = shape([[x0 - 10, by], [x0 + 10, by - 70], [x0 + 70, by - 120], [x0 + 160, by - 140], [x0 + 200, by - 100], [x0 + 200, by]], MIKE.coat, { seed: 3, w: 6, col: INK }) + shape([[x0 + 110, by - 136], [x0 + 160, by - 140], [x0 + 200, by - 100], [x0 + 200, by], [x0 + 140, by]], MIKE.coatS, { seed: 4, line: false });
  // a sleeve: a tube from the shoulder end (a) to the cuff end (b), rounded, with the lining ring at the cuff
  const sleeve = (a, b, wa, wb, seed, shade) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], nm = [-u[1], u[0]], P = (t, s2, wd) => [a[0] + dx * t + nm[0] * s2 * wd, a[1] + dy * t + nm[1] * s2 * wd], wAt = (t) => (wa + (wb - wa) * t) / 2;
    const body = [P(-0.03, 0.55, wa / 2), P(0.02, 1, wa / 2), P(0.5, 1, wAt(0.5)), P(0.92, 1, wb / 2), P(0.92, -1, wb / 2), P(0.5, -1, wAt(0.5)), P(0.02, -1, wa / 2), P(-0.03, -0.55, wa / 2)];
    const cuff = [P(0.9, 1, wb / 2 + 2), P(1.0, 0.8, wb / 2), P(1.03, 0, wb / 2), P(1.0, -0.8, wb / 2), P(0.9, -1, wb / 2 + 2)];
    return shape(body, MIKE.coat, { seed, w: 6, col: INK }) + shape([P(0.1, -0.2, wa / 2), P(0.5, -0.2, wAt(0.5)), P(0.9, -0.2, wb / 2), P(0.9, -1, wb / 2), P(0.5, -1, wAt(0.5)), P(0.1, -1, wa / 2)], shade, { seed: seed + 1, line: false }) + shape(cuff, MIKE.lining, { seed: seed + 2, w: 4, col: INK });
  };
  const pile = sleeve([x0 + 70, by - 60], [x0 + 470, by - 26], 66, 56, 5, MIKE.coatS) + sleeve([x0 + 90, by - 22], [x0 + 462, by - 74], 62, 54, 8, MIKE.coatS) + ink([[x0 + 190, by - 54], [x0 + 250, by - 66], [x0 + 330, by - 48]], { w: 3, col: INK, seed: 9 });
  // M4 (r5): the spec pose's head: tilt 25 (the face within 30 degrees of upright), hat on the crown (back 0), slack open mouth (bar), snore bubble at the nostril, the cheek on the right mitten
  const mt = mitten({ x: hx - 20, y: by - 62, ang: 90, scale: 0.62, pose: "relax", skin: MIKE.skin, skinS: MIKE.skinS, line: INK, w: 5, owner: "slump.R", cover: "sleeve pile drawn beside" });
  const hd = A.skin.head({ x: hx, y: hy, k: K2, yaw: 8, tilt: 25, nod: 0, expr: { s: "sleep", bar: true, bubble: 0.6, back: 0, noCollar: true }, blink: 0, talk: 0, owner: "slump" });
  const glass = `<path d="M${x0 + 490},${by - 100} L${x0 + 548},${by - 100} L${x0 + 542},${by} L${x0 + 496},${by}Z" fill="#F4E3C933" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x0 + 497},${by - 8} H${x0 + 541}" stroke="${INK}" stroke-width="3" opacity="0.5"/>`;
  return `<clipPath id="cslump"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#cslump)">${wood}${back}${pile}${mt}${hd}${glass}</g>`;
}
const barPlane = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="26" fill="#8A5A3A"/><path d="M${x},${y} H${x + w}" stroke="${INK}" stroke-width="3"/><path d="M${x},${y + 26} H${x + w}" stroke="${INK}" stroke-width="4"/><path d="M${x + 40},${y + 13} h70 M${x + 190},${y + 9} h60 M${x + 330},${y + 16} h90" stroke="#5A3A24" stroke-width="3" stroke-linecap="round"/>` +
  `<rect x="${x + w - 110}" y="${y - 66}" width="43" height="66" fill="#E9B67655" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
function mittStudy(x, y, pose, glass) {
  const sleeve = `<path d="M${x - 130},${y - 52} L${x - 30},${y - 44} L${x - 30},${y + 44} L${x - 130},${y + 52}Z" fill="${MIKE.coat}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  const fray = ink([[x - 40, y - 46], [x - 30, y - 22], [x - 40, y], [x - 30, y + 22], [x - 40, y + 46]], { w: 4, col: INK, seed: 4 });
  const lining = `<path d="M${x - 44},${y - 46} L${x - 30},${y - 44} L${x - 38},${y - 22} L${x - 28},${y} L${x - 38},${y + 22} L${x - 30},${y + 44} L${x - 44},${y + 46}Z" fill="${MIKE.lining}" stroke="${INK}" stroke-width="3"/>`;
  return sleeve + lining + mitten({ x: x - 32, y, ang: 90, scale: 0.465, pose, skin: MIKE.skin, skinS: MIKE.skinS, line: INK, w: 5, glass, owner: "study" + pose + ".L", cover: "sleeve stub drawn beside the study" });
}
// C: the plaster arm and the crutch (spec: hand R at o [0, -0.5, 0.4] from the shoulder; crutch peg 1.45 hh under the left hand)
function costumeC(ch) {
  const P = propOf(ch.prop), p = pose0(ch, { expr: "calm" }), sh = [-P.sw, P.shoulder, 0], peg = CRUTCH.peg();
  p.hands = { ...p.hands, R: { at: [sh[0] + 0, sh[1] - 0.5, sh[2] + 0.4], elbow: [sh[0] - 0.2, sh[1] - 0.7, sh[2] - 0.1], pose: "relax" }, L: { at: peg, elbow: [peg[0] + 0.15, peg[1] - 0.2, -0.3], pose: "hold" } };
  return p;
}
// ---------------------------------------------------------------- the states page
function states() {
  let s = ground(900) + `<text x="40" y="60" font-family="sans-serif" font-size="30" fill="#F0DDC1">face states (calm sleep sniff wake gulp beam sing shiver chew proud tired + talk)</text>`;
  const faces = [["calm", {}], ["sleep", { bubble: 0.7 }], ["sniff", { a: 0.5 }], ["wake", {}], ["gulp", { a: 0.5 }], ["beam", {}], ["sing", {}], ["shiver", { a: 0.2 }], ["chew", { a: 0.5 }], ["proud", {}], ["tired", {}], ["calm", { talk: 0.5 }]];
  faces.forEach(([f, e], i) => {
    const cx = 130 + (i % 4) * 270, cy = 200 + Math.floor(i / 4) * 250, id = "f" + i, pose = pose0(A, { expr: { s: f, ...e }, talk: e.talk ?? 0 }); if (f === "gulp") pose.head = { nod: -30 };
    s += bust(id, cx - 125, cy - 120, 250, 230, fig(A, pose, cx, cy + 2.95 * 190, 190, 20, { id }));
    s += `<text x="${cx}" y="${cy + 120}" font-family="sans-serif" font-size="22" fill="#F0DDC1" text-anchor="middle">${f}${e.talk ? " talk" : ""}</text>`;
  });
  // coat open + frost, bed, hat details
  const po = pose0(mikeCh("A", { open: 1 }), {}); s += fig(mikeCh("A", { open: 1 }), po, 150, 1560, 130, 0, { id: "open" });
  const pf = pose0(A, { expr: { s: "tired" } }); s += fig(mikeCh("A", { open: 1, frost: 1 }), pf, 400, 1560, 130, 30, { id: "frost" });
  s += `<text x="150" y="1600" font-family="sans-serif" font-size="22" fill="#F0DDC1" text-anchor="middle">open</text><text x="400" y="1600" font-family="sans-serif" font-size="22" fill="#F0DDC1" text-anchor="middle">open + frost</text>`;
  // bed D: lying, head rolled 60 deg away
  { const pb = { ...lieInBed(1, { roll: 60 }, "mike"), expr: "sleep" }; pb.hands = { ...pb.hands }; s += `<rect x="560" y="1330" width="480" height="200" fill="#8A5A3A" stroke="${INK}" stroke-width="4"/>` + fig(Dd, pb, 800, 1420, 120, 0, { id: "bed", rot: -90 }); }
  // mitten states
  ["relax", "open", "grip", "hold", "thumbup", "point"].forEach((p, i) => { const x = 110 + i * 170; s += mitten({ x, y: 1760, ang: 0, scale: 0.5, pose: p, skin: MIKE.skin, skinS: MIKE.skinS, line: INK, w: 5, glass: p === "grip" ? { w: 92, h: 118, fill: "#E9B676" } : null, bar: p === "hold" ? { d: 30, fill: MIKE.wood } : null, owner: "m" + p + ".L" }) + `<text x="${x}" y="1880" font-family="sans-serif" font-size="22" fill="#F0DDC1" text-anchor="middle">${p}</text>`; });
  return s;
}
// ---------------------------------------------------------------- stool strip
export const STOOL = { seat: 0.95, rung: 0.3, bar: 1.75 };
const KS = 240, FLOOR = 1500, X0 = 360;
export function slumpPose(u, ch = A) {   // u 0..1 from sitting upright to slumped on the bar: pitch 55, bend 20, both forearms on the bar, cheek on the right mitten
  const P = propOf(ch.prop), e = u * u * (3 - 2 * u), base = sitPose(2.2 + 1, ch);
  const p = layer(base, { pitch: 55, bend: 20, head: { nod: 18, tilt: 25 * e, yaw: 0 } }, e);
  const barZ = 0.55, y = STOOL.bar + 0.0;
  const h = (S, z) => ({ at: [(S === "L" ? 1 : -1) * 0.26, y + 0.06, 0.95 - z], elbow: [(S === "L" ? 1 : -1) * 0.5, y - 0.1, 0.4], pose: S === "R" ? "relax" : "open" });
  p.hands = { L: { ...base.hands.L, ...mixHand(base.hands.L, h("L", 0.2), e) }, R: { ...base.hands.R, ...mixHand(base.hands.R, h("R", 0), e) } };
  return p;
}
const mixHand = (a, b, u) => ({ at: a.at.map((v, i) => v + (b.at[i] - v) * u), elbow: a.elbow ? a.elbow.map((v, i) => v + (b.elbow[i] - v) * u) : b.elbow, pose: u > 0.5 ? b.pose : a.pose });
const sitPose = (t, ch = A) => sitToStand(t, { seat: STOOL.seat, dir: "down", t0: 0, dur: 2.0 }, ch.prop);
function stoolShot(t, inner = false) {
  const ch = A, Pm = propOf(ch.prop);
  let pose, feetUp = 0;
  if (t < 1.2) pose = { ...stand(t, { contra: 0, blinks: [0.5] }, ch.prop), expr: "calm" };
  else if (t < 3.2) pose = { ...sitToStand(t - 1.2, { seat: STOOL.seat, dir: "down", t0: 0, dur: 2.0 }, ch.prop), expr: "tired" };
  else { const sp = sitPose(10, ch); pose = { ...(t < 4.4 ? sp : slumpPose(Math.min(1, (t - 4.4) / 1.6), ch)), expr: t > 5.6 ? { s: "sleep", bar: true, bubble: 0.5 } : "tired" }; }
  const at = { x: X0, y: FLOOR, k: KS, yaw: 90, owner: "mike" };
  // feet up onto the rung (0.3 hh) once seated: the planted balls rise 0.3 hh in 0.5 s after the sit
  if (t > 3.2) { const u = Math.min(1, (t - 3.2) / 0.5), e = u * u * (3 - 2 * u); pose = { ...pose, feet: { L: { ...pose.feet.L, ball: [pose.feet.L.ball[0], STOOL.rung * e, pose.feet.L.ball[2] - 0.12 * e], planted: u >= 1, on: u >= 1 ? "rung" : "floor" }, R: { ...pose.feet.R, ball: [pose.feet.R.ball[0], STOOL.rung * e, pose.feet.R.ball[2] - 0.12 * e], planted: u >= 1, on: u >= 1 ? "rung" : "floor" } } }; }
  const kk = KS, sx = X0 + -0.35 * Pm.hip * kk, seatY = FLOOR - STOOL.seat * kk, rungY = FLOOR - STOOL.rung * kk, barY = FLOOR - STOOL.bar * kk;
  const stool = `<path d="M${n(sx - 0.2 * kk)},${n(seatY)} L${n(sx - 0.24 * kk)},${FLOOR} M${n(sx + 0.2 * kk)},${n(seatY)} L${n(sx + 0.24 * kk)},${FLOOR}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${n(sx - 0.22 * kk)},${n(rungY)} H${n(sx + 0.22 * kk)}" stroke="${INK}" stroke-width="8"/><rect x="${n(sx - 0.3 * kk)}" y="${n(seatY - 14)}" width="${n(0.6 * kk)}" height="16" rx="6" fill="#8A5A3A" stroke="${INK}" stroke-width="4"/>`;
  const barX = X0 + 0.3 * kk, bar = `<rect x="${n(barX)}" y="${n(barY)}" width="${n(W - barX + 20)}" height="${n(FLOOR - barY)}" fill="#5A3A24" stroke="${INK}" stroke-width="4"/><rect x="${n(barX - 10)}" y="${n(barY - 14)}" width="${n(W - barX + 30)}" height="16" fill="#8A5A3A" stroke="${INK}" stroke-width="4"/>`;
  const floor = surface("floor", [0, FLOOR], [W, FLOOR]); surface("rung", [0, rungY], [W, rungY]);
  return (inner ? "" : ground(900)) + `<line x1="0" y1="${FLOOR}" x2="${W}" y2="${FLOOR}" stroke="${INK}" stroke-width="5"/>` + bar + stool + fig(ch, pose, at.x, at.y, at.k, at.yaw, { floor, id: "st" });
}
// ---------------------------------------------------------------- timeline
const DEFS = [["sheet", 1, () => sheet()], ["states", 1, () => states()], ["stool", 7.5, (lt) => stoolShot(lt)]];
let tt = 0;
export const TIMELINE = DEFS.map(([id, dur]) => { const sh = { id, at: tt, end: tt + dur, cut: "time" }; tt += dur; return sh; });
export const DUR = tt;
export function draw(time) {
  let i = TIMELINE.findIndex((s) => time >= s.at && time < s.end); if (i < 0) i = time < 0 ? 0 : TIMELINE.length - 1;
  const sh = TIMELINE[i], lt = Math.min(Math.max(time - sh.at, 0), sh.end - sh.at - 1e-6);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS[i][2](lt)}</svg>`;
}
export const probe = () => ({ faces: [], captions: [] });
void project; void blend; void turn; void handOf; void solve; void shape; void smooth; void ell;

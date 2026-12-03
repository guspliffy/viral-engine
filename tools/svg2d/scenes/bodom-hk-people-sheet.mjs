// Lake Bodom PEOPLE in the Hinterkaifeck look: design sheets (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-PEOPLE-HK.md;
// lib tools/svg2d/lib/crime-bodom-hk-people.mjs). One still per sheet:
//   MODE=turn  node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-hk-people-sheet.mjs out/bodom/hk-people/turn.mp4 --stills 0.5 --dir out/bodom/hk-people
//   MODE=faces | MODE=sleep   (the same line)
// turn: the four teens front / 3/4 / side / back + 3 acting poses each, one k (Nils HD 240); faces: every face of 3.9 at HD 300;
// sleep: shot 1's sleeping row (D1 order from the lake-side wall: Maila, Nils, Seppo, Anja) at HD 240 / 230 / 200 / 190 in TENT DAWN.
// Labels on the margin only. Deterministic: clip time only.
import { drawTeen, teenHead, SETS, FACES } from "../lib/crime-bodom-hk-people.mjs";
import { stand, reach, walk, lieInBed, pocketAt, propOf, unproject, torso } from "../lib/kit.mjs";
import { surface } from "../lib/contacts.mjs";

const MODE = process.env.MODE || "turn";
const SZ = { turn: [3180, 4200], faces: [3000, 1900], sleep: [1300, 1260] };
export const [W, H] = SZ[MODE] || [3000, 2000];
export const FPS = 30, DUR = 1;
const BG = "#e8dcc4";
const wrap = (b, bg = BG) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
const lab = (t, x, y, sz = 28, fill = "#3a2a2a", rot = 0) => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>${t}</text>`;
const flo = (x, y, w) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.12}" fill="#3a2a2a" opacity="0.2"/>`;
const T0 = 1.0;   // the sample time of every pose (a settled stand, a reach that has arrived)

// ---------------------------------------------------------------- turn
const K_TURN = 240 / 2.1;   // one k for all (Nils HD 240; Maila / Anja 0.94 of him by their set)
const ROWS = ["nils", "maila", "seppo", "anja"];
const VIEWS = [["front", 0], ["3/4", 35], ["side", 90], ["back", 180]];
function acting(id, x, y, k) {
  const P = propOf(SETS[id]), owner = (n) => `${id}.${n}`, fl = surface(`floor.${id}.${x}`, [x - 200, y], [x + 1400, y]);
  const base = (c = 1) => stand(T0, { contra: c, blinks: [] }, SETS[id]);
  const out = [];
  if (id === "nils") {
    out.push(["laugh", drawTeen(id, base(1), { x, y, k, yaw: 10, owner: owner("laugh"), floor: fl }, { face: "laugh" })]);
    // fix r1 #5: an open hand (no single finger), palm out toward the lake (screen left, where he looks), the wrist at chest height
    // (0.6 hh under the shoulder joint); the upper arm swung 30 deg forward of hanging (elbow pole forward), the forearm out to the side
    const b2 = base(-1), sh = torso(b2, SETS[id]).sR;
    const p2 = reach(T0, { base: b2, hand: "R", target: [sh[0] - 1.0, sh[1] - 0.6, sh[2] + 0.7], t0: 0, dur: 0.6, pose: "open", lean: 0 }, SETS[id]); p2.head.yaw = -25;
    p2.hands.R.elbow = [sh[0] - 0.25, sh[1] - 1, sh[2] + 0.75];   // drawn 70 px further right than the slot (the hand clears the laugh pose)
    out.push(["open hand to the lake (reach)", drawTeen(id, p2, { x: x + 500, y, k, yaw: -20, owner: owner("point"), floor: fl }, { face: "rest" })]);
    const p3 = base(1); p3.head.yaw = 20;
    out.push(["helmet, 3/4 (7-8)", drawTeen(id, p3, { x: x + 910, y, k, yaw: 30, owner: owner("helmet"), floor: fl }, { face: "rest", helmet: true })]);
  } else if (id === "maila") {
    const p1 = base(1); p1.head.yaw = 40;
    out.push(["head turn (8)", drawTeen(id, p1, { x, y, k, yaw: 0, owner: owner("turn"), floor: fl }, { face: "rest" })]);
    out.push(["laugh", drawTeen(id, base(-1), { x: x + 430, y, k, yaw: -15, owner: owner("laugh"), floor: fl }, { face: "laugh" })]);
    const p3 = reach(T0, { base: base(1), hand: "L", target: [P.sw + 1.45, P.shoulder - 1.35, 0.2], t0: 0, dur: 0.6, pose: "open", lean: 0 }, SETS[id]);
    out.push(["open hand out (11)", drawTeen(id, p3, { x: x + 860, y, k, yaw: 0, owner: owner("reach"), floor: fl }, { face: "rest" })]);
  } else if (id === "seppo") {
    const b = base(1); delete b.hands.L; b.feet.L.ball[0] += 0.1; b.feet.R.ball[0] -= 0.1;
    const pk = pocketAt(b, SETS[id], "R"), p1 = reach(T0, { base: b, target: pk.wrist, hand: "R", t0: 0, dur: 0.6, pose: "pinch" }, SETS[id]); p1.head.yaw = 30;
    out.push(["key from pocket (9)", drawTeen(id, p1, { x, y, k, yaw: 20, owner: owner("pocket"), floor: fl }, { face: "rest" })]);
    const p2 = base(-1); p2.feet.L.ball[0] += 0.1; p2.feet.R.ball[0] -= 0.1;
    out.push(["laugh, feet wide", drawTeen(id, p2, { x: x + 430, y, k, yaw: 0, owner: owner("laugh"), floor: fl }, { face: "laugh" })]);
    out.push(["walk quiet", drawTeen(id, walk(0.9, { gait: "quiet", view: 30, blinks: [] }, SETS[id]), { x: x + 860, y, k, yaw: 30, owner: owner("walk"), floor: fl }, { face: "rest" })]);
  } else {
    const p1 = base(1), c = [0, P.hip + 0.42, 0.62 * P.torsoDepth];
    const p1b = reach(T0, { base: reach(T0, { base: p1, hand: "R", target: [c[0] - 0.12, c[1], c[2]], t0: 0, dur: 0.6, pose: "grip", lean: 0 }, SETS[id]), hand: "L", target: [c[0] + 0.12, c[1], c[2]], t0: 0, dur: 0.6, pose: "grip", lean: 0 }, SETS[id]);
    out.push(["hands in the pouch", drawTeen(id, p1b, { x, y, k, yaw: 0, owner: owner("pouch"), floor: fl }, { face: "rest" })]);
    out.push(["fear (16), head still", drawTeen(id, base(-1), { x: x + 430, y, k, yaw: -10, owner: owner("fear"), floor: fl }, { face: "fear" })]);
    out.push(["walk quiet, kerchief (7)", drawTeen(id, walk(0.9, { gait: "quiet", view: -30, blinks: [] }, SETS[id]), { x: x + 860, y, k, yaw: -30, owner: owner("walk"), floor: fl }, { face: "rest", kerchief: true })]);
  }
  return out;
}
function turnSheet() {
  let s = "";
  const X0 = 300, DX = 400, RH = 1010;
  VIEWS.forEach(([v], i) => { s += lab(v, X0 + i * DX - 30, 50, 32); });
  s += lab("acting poses (kit stand / reach / walk)", X0 + 4 * DX + 120, 50, 32);
  ROWS.forEach((id, r) => {
    const y = 120 + RH * (r + 1) - 40;
    s += lab(id.toUpperCase(), 60, y - 380, 40, "#3a2a2a", -90);
    VIEWS.forEach(([v, yaw], i) => {
      const x = X0 + i * DX, fl = surface(`floor.${id}.${v}`, [x - 150, y], [x + 150, y]), p = stand(T0, { contra: 1, blinks: [] }, SETS[id]);
      s += flo(x, y, 130) + drawTeen(id, p, { x, y, k: K_TURN, yaw, owner: `${id}.${v}`, floor: fl }, { face: "rest" });
    });
    acting(id, X0 + 4 * DX + 60, y, K_TURN).forEach(([name, svg], i) => { s += flo(X0 + 4 * DX + 60 + i * 430, y, 140) + svg + lab(name, X0 + 4 * DX + 60 + i * 430 - 150, y + 52, 24); });
  });
  return wrap(s + lab("Lake Bodom, the four in the Hinterkaifeck look: one k (Nils HD 240), shade side screen right", 20, H - 20, 26));
}

// ---------------------------------------------------------------- faces
function facesSheet() {
  const rows = [
    ["nils", [["rest"], ["laugh"], ["sleep"], ["fear"], ["window"], ["remember", {}], ["hoarse", { outfit: "hospital" }]]],
    ["maila", [["rest"], ["laugh"], ["sleep"], ["fear"], ["rest", { yaw: 40 }, "rest 3/4"]]],
    ["seppo", [["rest"], ["laugh"], ["sleep", { capOff: true }, "sleep (cap off)"], ["fear"], ["rest", { yaw: -40 }, "rest 3/4"]]],
    ["anja", [["rest"], ["laugh"], ["sleep"], ["fear"], ["rest", { yaw: 40 }, "rest 3/4"]]],
  ];
  let s = "";
  const DX = 390, X0 = 300, RH = 450;
  rows.forEach(([id, faces], r) => {
    const y = 300 + r * RH;
    s += lab(id.toUpperCase(), 60, y + 80, 36, "#3a2a2a", -90);
    faces.forEach(([f, o = {}, name], i) => { const x = X0 + i * DX; s += `<g transform="translate(${x},${y})">${teenHead(id, f, { HD: 300, ...o })}</g>` + lab(name ?? f, x - 60, y + 205, 24); });
  });
  return wrap(s + lab("faces at HD 300 (spec 3.9), shade side screen right", 20, H - 20, 26));
}

// ---------------------------------------------------------------- sleep (shot 1)
// heads to the back gable (top), feet to the door flap; the kit's front view of a lying body seen from above; bags 2.5 u wide, overlapping 0.15 u.
// rolls (spec 5.5, + = toward screen right): Maila 70 to Nils, Nils -20 to her, Seppo 25 away from Nils, Anja 70 to her wall (screen right).
const ROW = [["maila", 240, "#9c4a3a", 70], ["nils", 230, "#5f6b4a", -20], ["seppo", 200, "#3a4a66", 25], ["anja", 190, "#b8923e", 70]];
function sleepSheet() {
  const canvas = "#a9b4bf";
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="${canvas}"/><rect x="0" y="0" width="${W}" height="150" fill="#8f9fae"/>` + lab("back gable", 20, 40, 22, "#2a3440") + lab("door flap", 20, H - 20, 22, "#2a3440");
  const ks = ROW.map(([id, hd]) => hd / propOf(SETS[id]).headK), widths = ks.map((k) => 2.5 * k);
  const total = widths.reduce((a, b) => a + b, 0) - 0.15 * (ks[0] + ks[1] + ks[2]);
  let x = (W - total) / 2;
  const at = [];
  ROW.forEach(([id], i) => { const k = ks[i]; x += widths[i] / 2; at.push({ x, k }); x += widths[i] / 2 - 0.15 * k; });
  const headY = 330;   // every head centre on one line (330: room for Seppo's cap on the floor above-left of his head)
  const draws = ROW.map(([id, hd, col, roll], i) => {
    const P = propOf(SETS[id]), k = at[i].k, y = headY + P.head * k, pose0 = lieInBed(T0, { roll, blinks: [] }, SETS[id]), o = { face: "sleep", bag: col, light: "tentDawn" };
    // arms inside the bag: both hands to the thighs (the hanging arms of lieInBed reach past a 2.5 u bag on the wide sets)
    const R_ = (base, hand, target, pose = "palm") => { const q = reach(T0, { base, hand, target, t0: 0, dur: 0.5, pose, lean: 0 }, SETS[id]); q.head = pose0.head; q.blink = pose0.blink; return q; };
    let p = R_(R_(pose0, "R", [-0.5 * P.sw, P.hip - 0.1, 0.35]), "L", [0.5 * P.sw, P.hip - 0.1, 0.35]);
    if (id === "nils") { p = R_(p, "L", [-0.1, P.hip + 0.75, 0.6], "open"); p.hands.L = { ...p.hands.L, top: true }; }   // his left forearm across his bag
    if (id === "seppo") o.capOff = true;
    if (id === "maila") {   // her LEFT hand open on Nils's upper arm (figure +x = her left)
      o.fallen = true;
      const nx = at[1].x - 0.95 * at[1].k, ny_ = headY + propOf(SETS.nils).head * at[1].k - (propOf(SETS.nils).shoulder - 0.6) * at[1].k;
      p = R_(p, "L", [(nx - at[i].x) / k, (y - ny_) / k, 0.0], "open"); p.hands.L = { ...p.hands.L, top: true };
    }
    if (id === "anja") {   // both hands under her cheek (she lies rolled to her wall, screen right)
      p = R_(R_(p, "R", [0.22, P.head - 1.25, 0.7], "open"), "L", [0.6, P.head - 1.15, 0.6], "open");
      for (const S of ["L", "R"]) p.hands[S] = { ...p.hands[S], top: true, touch: { id: "anja.sleep" } };   // the cheek rests on them (meant)
    }
    return { id, p, at: { x: at[i].x, y, k, yaw: 0, dz: 0, owner: `${id}.sleep` }, o };
  });
  // drawn from the far wall in (Anja first) so Maila's hand lies over Nils
  for (const d of draws.slice().reverse()) s += drawTeen(d.id, d.p, d.at, d.o);
  ROW.forEach(([id, hd], i) => { s += lab(`${id} HD ${hd}`, at[i].x - 70, H - 60, 22, "#2a3440"); });
  return wrap(s + lab("shot 1 row, TENT DAWN; order from the lake-side wall (left)", 20, 120, 24, "#2a3440"), canvas);
}

const build = () => (MODE === "turn" ? turnSheet() : MODE === "faces" ? facesSheet() : sleepSheet());
export function draw() { return build(); }
export const TIMELINE = [{ id: MODE, at: 0, end: 0.99 }];
export const probe = () => null;

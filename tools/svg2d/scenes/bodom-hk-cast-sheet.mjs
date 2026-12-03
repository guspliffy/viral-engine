// Lake Bodom KILLER pieces + SIDE CAST in the Hinterkaifeck look: design sheets (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-PEOPLE-HK.md
// sections 6-8; lib tools/svg2d/lib/crime-bodom-hk-cast.mjs).
//   MODE=cast   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-hk-cast-sheet.mjs out/bodom/hk-cast/cast.mp4 --stills 0.5 --dir out/bodom/hk-cast
//   MODE=killer (the same line, killer.mp4)
//   MODE=moves  node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-hk-cast-sheet.mjs out/bodom/hk-cast/moves.mp4 --force "design motion sheet, no faces to frame"
//               node tools/svg2d/strips.mjs tools/svg2d/scenes/bodom-hk-cast-sheet.mjs out/bodom/hk-cast/moves.mp4 out/bodom/hk-cast/moves --fps 12
// cast: every side-cast piece in its main view + one acting pose, each at its shot size (spec 8); close pieces on the last row.
// killer: K1-K6 at shot sizes on a mid-grey ground. moves: 12 fps strips of the carpenter's walk-stop, K6 kneel-up + walk, K2 boots, the boys' binoculars.
// Labels on the margin only. Deterministic: clip time only.
import { drawCast, castMember, castSet, drawKiller, killerChar, killerOutline, gloveHand, labHand, officerHand, searchHand, bareFoot, oldShoe, crowdShoe, kioskKeeper, stickSvg, notebookSvg, handbagSvg, binocSvg } from "../lib/crime-bodom-hk-cast.mjs";
import { stand, reach, walk, kneel, lieProne, sitToStand, layer, blend, propOf, joints, project, add as vadd } from "../lib/kit.mjs";
import { surface, heldProp, logProp } from "../lib/contacts.mjs";

const MODE = process.env.MODE || "cast";
const SZ = { cast: [4400, 5900], killer: [4700, 2900], moves: [1080, 1920] };
export const [W, H] = SZ[MODE] || [1080, 1920];
const BG = MODE === "killer" ? "#8a8a8a" : "#e8dcc4";
const lab = (t, x, y, sz = 30, fill = "#3a2a2a") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const flo = (x, y, w) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.12}" fill="#3a2a2a" opacity="0.2"/>`;
const nn = (v) => Math.round(v * 10) / 10;
const T0 = 1.0;
const kOf = (id, px) => px / propOf(castSet(id)).H;   // k for a figure px tall (crown to floor)
const held = (svg, r) => `<g transform="translate(${nn(r.x)},${nn(r.y)}) rotate(${nn(r.rot)})">${svg}</g>`;
// the hand exactly as drawFigure draws it (hands.X.dir when given; kit-moves.mjs drawnHand)
function drawnHand(ch, pose, at, S) {
  const { J, Jp, P, Y } = joints(ch, pose, at), h = pose.hands[S], w = Jp["wrist" + S], A = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI;
  const ang = h.ang ?? (h.dir ? A(w, project(vadd(J["wrist" + S], h.dir), at, Y, J.pelvis)) : A(Jp["elbow" + S], w));
  return { wrist: { x: w[0], y: w[1] }, ang, scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}
const setHand = (p, S, pose) => { p.hands[S] = { ...p.hands[S], pose }; return p; };

// ================================================================ MODE=cast
function castSheet() {
  let s = lab("Lake Bodom side cast, HK look (spec 7): main view + one acting pose, each at its shot size (spec 8)", 60, 70, 40);
  const fig = (id, pose, x, y, k, yaw, owner, o = {}) => { const fl = surface(`floor.${owner}`, [x - 300, y], [x + 300, y]); return flo(x, y, 140 * k / 130) + drawCast(id, pose, { x, y, k, yaw, owner, floor: fl }, o); };
  const st = (id, c = 1) => stand(T0, { contra: c, blinks: [] }, castSet(id));
  // ---- row 1: carpenter (1000 px), P1 + P2 (900 px), the searcher (960 px)
  let y = 1240;
  { const id = "carpenter", k = kOf(id, 1000), P = propOf(castSet(id));
    s += fig(id, st(id), 260, y, k, 30, "carp.main") + lab("CARPENTER 20/21, 1000 px, coat 3/4", 90, y + 70);
    const b = st(id, -1), over = { hands: { R: { ...b.hands.R, at: vadd(b.hands.R.at, [0, 0.5, 0.15]), elbow: vadd(b.hands.R.elbow, [0, 0.25, 0.1]) } }, head: { ...b.head, nod: 8 } };
    s += fig(id, layer(b, over, 1), 820, y, k, -15, "carp.act", { face: "fear" }) + lab("stop: R hand up 0.5 u, fear", 660, y + 70); }
  { const id = "p1", k = kOf(id, 900), P = propOf(castSet(id)), owner = "p1.act";
    s += fig(id, st(id), 1350, y, k, -20, "p1.main") + lab("P1 1960, 900 px", 1230, y + 70);
    let p = reach(T0, { base: st(id, 1), hand: "L", target: [0.25, P.shoulder - 1.15, 0.85], t0: 0, dur: 0.6, pose: "grip", lean: 0 }, castSet(id)); p.head.nod = 14;
    const at = { x: 1850, y, k, yaw: 15, owner }; s += fig(id, p, at.x, y, k, 15, owner, { face: "down" });
    const r = heldProp({ id: "notebook", hand: drawnHand(castMember(id, { owner }), p, at, "L"), by: `${owner}.L`, grip: [0, 0], turn: false }); s += held(notebookSvg(k), r) + lab("writes (notebook)", 1740, y + 70); }
  { const id = "p2", k = kOf(id, 900), P = propOf(castSet(id));
    s += fig(id, st(id), 2350, y, k, 20, "p2.main") + lab("P2 1960, 900 px", 2230, y + 70);
    const p = reach(T0, { base: st(id, -1), hand: "R", target: [-(P.sw + 0.9), P.shoulder - 0.8, 0.9], t0: 0, dur: 0.6, pose: "open", lean: 0 }, castSet(id)); p.head.yaw = -30;
    s += fig(id, p, 2880, y, k, 10, "p2.act", { face: "rest" }) + lab("open hand along the shore, head turn", 2700, y + 70); }
  { const id = "conscript", k = kOf(id, 960), owner1 = "srch.main", owner2 = "srch.act";
    const p1 = setHand(st(id), "R", "grip"), at1 = { x: 3450, y, k, yaw: 0, owner: owner1 };
    s += fig(id, p1, at1.x, y, k, 0, owner1);
    const h1 = drawnHand(castMember(id, { owner: owner1 }), p1, at1, "R"), r1 = heldProp({ id: "stick.main", hand: h1, by: `${owner1}.R`, grip: [0, 0], turn: false }); s += held(stickSvg(y - r1.y + 10, { ang: 8 }), r1);
    const p2 = setHand(walk(0.95, { gait: "quiet", view: 0, blinks: [] }, castSet(id)), "R", "grip"), at2 = { x: 3980, y, k, yaw: 0, owner: owner2 };
    s += fig(id, p2, at2.x, y, k, 0, owner2, { face: "down" });
    const h2 = drawnHand(castMember(id, { owner: owner2 }), p2, at2, "R"), r2 = heldProp({ id: "stick.act", hand: h2, by: `${owner2}.R`, grip: [0, 0], turn: false }); s += held(stickSvg(y - r2.y - 30, { ang: 25 }), r2);
    s += lab("SEARCHER 25 (conscript), 960 px; walks quiet, stick", 3250, y + 70); }
  // ---- row 2: Nils 62 (HD 380 suit; HD 440 cuffed, waist up), judges (HD 220), his old shoes
  y = 2800;
  { const id = "nils62", k = 380 / 2.1, P = propOf(castSet(id));
    s += fig(id, st(id), 260, y, k, 0, "n62.main") + lab("NILS at 62 (6, 31), HD 380, suit", 90, y + 70);
    const pb = st(id, -1); pb.head.nod = 18; pb.bend = 6;
    s += fig(id, pb, 900, y, k, 0, "n62.bow", { face: "bowed" }) + lab("bowed (31): nod 18, eyes shut", 760, y + 70);
    const kc = 440 / 2.1; let pc = reach(T0, { base: st(id, 1), hand: "R", target: [-0.12, P.hip + 0.35, 0.75], t0: 0, dur: 0.6, pose: "grip", lean: 0 }, castSet(id));
    pc = reach(T0, { base: pc, hand: "L", target: [0.12, P.hip + 0.35, 0.75], t0: 0, dur: 0.6, pose: "grip", lean: 0 }, castSet(id));
    const yc = y + 520, cid = "n62cuffclip";   // waist up (shot 30): the frame cuts below the hips
    s += `<clipPath id="${cid}"><rect x="1290" y="${yc - 7.6 * kc}" width="760" height="${(7.6 - 2.2) * kc}"/></clipPath><g clip-path="url(#${cid})">` + drawCast(id, pc, { x: 1670, y: yc, k: kc, yaw: 10, owner: "n62.cuff" }, { face: "cuffed", outfit: "cuffed" }) + `</g>` + lab("cuffed (30), HD 440, waist up", 1440, y + 70); }
  { const ids = [["judgeW", 2350], ["judgeM60", 2670], ["judgeM40", 2990]];
    for (const [id, x] of ids) s += fig(id, st(id), x, y, 220 / propOf(castSet(id)).headK, 0, `${id}.main`);
    const id = "judgeM60", k = 220 / propOf(castSet(id)).headK, x = 3380;   // cast fix c1 #4: judges STAND in 31 (spec 7.7, 8): no bench, no sit-to-stand
    s += fig(id, st(id, -1), x, y, k, 90, `${id}.act`) + lab("JUDGES 31, HD 220, standing (main / profile)", 2250, y + 70); }
  { const x0 = 3850; s += oldShoe({ x: x0, y: y - 40, len: 220, dir: 1, knot: true }) + oldShoe({ x: x0 + 330, y: y - 40, len: 220, dir: 1 }) + lab("old shoes (6): L knotted", x0 - 150, y + 70);
    s += bareFoot({ x: x0, y: y - 600, len: 220, dir: 1 }) + bareFoot({ x: x0 + 330, y: y - 600, len: 200, dir: 1 }) + lab("bare feet (5) 180-260", x0 - 150, y - 480); }
  // ---- row 3: the crowd (900 px): main + walk (profile)
  y = 4000;
  { const crowd = [["suitMan", 0.5], ["bracesMan", 0.58], ["farmer", 0.66], ["scarfWoman", 0.5], ["dressWoman", 0.58]];
    crowd.forEach(([id, stp], i) => {
      const k = kOf(id, 900), x = 200 + i * 880;
      let pm = st(id, i % 2 ? -1 : 1), extra = "";
      if (id === "dressWoman") { pm = setHand(pm, "R", "grip"); const at = { x, y, k, yaw: 20, owner: `${id}.main` }; const r = heldProp({ id: "handbag", hand: drawnHand(castMember(id, { owner: at.owner }), pm, at, "R"), by: `${at.owner}.R`, grip: [0, 0], turn: false }); extra = held(handbagSvg(k), r); }
      s += fig(id, pm, x, y, k, 20, `${id}.main`) + extra;
      s += fig(id, walk(1.1, { gait: "quiet", view: 90, tune: { T: 2 * stp, stance: 2 * stp * 0.65 }, blinks: [] }, castSet(id)), x + 440, y, k, 90, `${id}.walk`);
      s += lab(`${id} (22), walk ${stp} s`, x - 120, y + 70);
    }); }
  // ---- row 4: the boys prone (bodies 700 px), BOY 2 = k x 0.93
  y = 4700;
  { const k1 = 700 / propOf("hkBoy").H, k2 = k1 * 0.93;
    const boy = (id, pose, x, yy, k, yaw, owner, binoc) => {
      const fl = surface(`floor.${owner}`, [x - 400, yy], [x + 900, yy]), at = { x, y: yy, k, yaw, owner, floor: fl }; let g = drawCast(id, pose, at, { face: "rest" });
      if (binoc) { const ch = castMember(id, { owner }), B = pose.binoc, gp = project(B.grips.R, at, yaw), hp = heldProp({ id: `binoc.${owner}`, hand: drawnHand(ch, pose, at, "R"), by: [`${owner}.R`, `${owner}.L`], grip: [0, 0], turn: false }), off = [hp.x - gp[0], hp.y - gp[1]];
        const gl = project(B.grips.L, at, yaw), dl = [gl[0] + off[0], gl[1] + off[1]]; logProp({ id: `binoc.${owner}.L`, at: dl, grip: dl, heldBy: `${owner}.L` }); g += binocSvg(B, at, project, off); }
      return g;
    };
    s += boy("boy1", lieProne(0.3, { blinks: [] }, "hkBoy"), 300, y, k1, 90, "boy1.main", true) + lab("BOY 1 (14), prone, binoculars at the eyes", 200, y + 70);
    s += boy("boy2", lieProne(0.3, { noBinoc: true, blinks: [] }, "hkBoy"), 1250, y, k2, 90, "boy2.main", false) + lab("BOY 2 (12), k x 0.93", 1150, y + 70);
    s += boy("boy1", lieProne(1.4, { lowerAt: 0.6, blinks: [] }, "hkBoy"), 2300, y, k1, 45, "boy1.act", true) + lab("binoculars lowered (34)", 2200, y + 70);
    s += boy("boy2", lieProne(1.0, { noBinoc: true, pushAt: 0.2, blinks: [] }, "hkBoy"), 3350, y, k2, 45, "boy2.act", false) + lab("BOY 2 pushes up", 3250, y + 70); }
  // ---- row 5: close pieces at their sizes
  y = 5500;
  { ["brogue", "rubber", "heel", "sandal", "police"].forEach((kind, i) => { s += crowdShoe(kind, { x: 200 + i * 340, y, len: 240, dir: 1, leg: 200 }); });
    s += lab("five shoes for the tilt (22), 240 px", 80, y + 60);
    s += labHand({ grip: [2000, 5250], pose: "pinch" }) + lab("lab hand (29) 320 px", 1850, y + 60);
    s += officerHand({ grip: [2650, 5300], pose: "grip" }) + lab("officer hand (30)", 2450, y + 60);
    s += searchHand({ grip: [3250, 5250], pose: "open" }) + lab("search hand (25)", 3150, y + 60);
    s += kioskKeeper({ x: 3800, y: y - 20, w: 300 }) + kioskKeeper({ x: 4180, y: y - 20, w: 300, turn: 1, cord: 1 }) + lab("kiosk keeper (27): rest / turn + cord", 3650, y + 60); }
  return s;
}

// ================================================================ MODE=killer (mid-grey ground)
function killerSheet() {
  let s = lab("THE KILLER, K1-K6 at shot sizes (spec 6); never a face", 60, 70, 40, "#1a1a1a");
  // K1: the cast shadow on a canvas panel, 780 px hip to crown, cut at the hip
  s += `<rect x="40" y="120" width="2560" height="1300" fill="#d8cbb0"/>`;
  s += killerOutline("stand", 0, { x: 420, y: 1330 }) + killerOutline("raise", 1.9, { x: 1100, y: 1330 }) + killerOutline("push", 1.0, { x: 1760, y: 1330 });
  s += killerOutline("arms", 0, { x: 2350, y: 1330, arms: [{ x: -100, y: 0, ang: 25 }, { x: 100, y: 0, ang: -25 }], scale: 0.0 + 1, cut: null });
  s += lab("K1 stand (15) / raise end (16) / push 1.0 s (1) / forearms 500 px (4)", 60, 1470, 30, "#1a1a1a");
  // K2: boots, knee down 700 px (k 346), walk quiet 1.15 s a step, side view; window = the frame
  { const k = 700 / 2.02, y = 1900, x = 2950, fl = surface("floor.k2", [2650, y], [4650, y]), p = walk(1.5, { gait: "quiet", steps: 2, tune: { T: 2.3, stance: 1.5 }, view: 90, blinks: [] }, "hkKiller");
    s += `<clipPath id="k2win"><rect x="2650" y="${y - 760}" width="2000" height="800"/></clipPath><g clip-path="url(#k2win)"><rect x="2650" y="${y - 760}" width="2000" height="800" fill="#7a8070"/>` + drawKiller("k2", p, { x, y, k, yaw: 90, owner: "k2", floor: fl }) + `</g>` + lab("K2 boots (13): knee to ground 700 px, sole 500 px", 2650, y + 80, 30, "#1a1a1a"); }
  // K3: the gloved hand 330 px, pinch on the key's head, then grip
  { const keyAt = [3200, 600], key = (x, y) => `<g transform="translate(${x},${y}) rotate(20)"><circle cx="0" cy="0" r="26" fill="#c9a44a" stroke="#170b08" stroke-width="5"/><circle cx="0" cy="0" r="9" fill="#d8cbb0" stroke="#170b08" stroke-width="3"/><rect x="20" y="-8" width="110" height="16" fill="#c9a44a" stroke="#170b08" stroke-width="4"/><rect x="100" y="8" width="14" height="18" fill="#c9a44a" stroke="#170b08" stroke-width="3"/></g>`;
    logProp({ id: "key", at: keyAt, grip: keyAt, heldBy: "killer.hand" });
    s += key(keyAt[0], keyAt[1]) + gloveHand({ grip: keyAt, pose: "pinch" });
    s += gloveHand({ grip: [4150, 600], pose: "grip", owner: "killer.hand2" }) + lab("K3 gloved hand (14), 330 px: pinch on the key / grip", 2700, 1000, 30, "#1a1a1a"); }
  // K4: back-3/4 at the tent wall, stand yaw 150 pitch 25, the left forearm on the canvas, 660 px as bent
  const y2 = 2700;
  { const P = propOf("hkKiller"), b = stand(T0, { contra: 1, blinks: [] }, "hkKiller"); b.root[0] = 0.18; b.pitch = 25; b.head.nod = 20;
    const p = b; p.hands.L = { at: [3.8, P.shoulder + 0.2, 0.6], elbow: [2.7, P.shoulder + 0.4, 1.3], pose: "palm" };   // the left arm raised, the forearm flat on the canvas out to the lake side
    const { Jp } = joints(killerChar("k4"), p, { x: 0, y: 0, k: 1, yaw: 150 }), top = Math.min(Jp.head[1] - 0.875, ...["wristL", "wristR"].map((j) => Jp[j][1])), k = 660 / -top;
    const fl = surface("floor.k4", [100, y2], [1000, y2]);
    s += `<rect x="40" y="${y2 - 900}" width="1000" height="940" fill="#a9b4bc"/><path d="M40,${y2 - 790}L760,${y2 - 700}L820,${y2 - 250}L40,${y2 - 250}Z" fill="#bdb6a2"/><path d="M40,${y2 - 330}L815,${y2 - 330}" stroke="#9c9580" stroke-width="6"/><path d="M300,${y2 - 760}L280,${y2 - 250}M560,${y2 - 728}L560,${y2 - 250}" stroke="#a7a08b" stroke-width="4"/>` + flo(560, y2, 200) + drawKiller("k4", p, { x: 560, y: y2, k, yaw: 150, owner: "k4", floor: fl }, { rimSide: -1 }) + lab("K4 (2): 660 px bent, flat + rim (lake left)", 60, y2 + 80, 30, "#1a1a1a"); }
  // K5: the memory figure, 640 px and 820 px
  for (const [x, px, dim] of [[1350, 640, 1], [1950, 820, 1]]) {
    const k = px / 8.7, p = stand(T0, { contra: 0, blinks: [] }, "hkKiller"); p.breath = 0; p.head.tilt = 4; p.head.nod = 10; p.root[0] = 0;
    const fl = surface(`floor.k5.${px}`, [x - 300, y2], [x + 300, y2]);
    s += drawKiller("k5", p, { x, y: y2, k, yaw: 0, owner: `k5.${px}`, floor: fl }, { dim }) + `<ellipse cx="${x}" cy="${y2 - 20}" rx="${2.2 * k}" ry="${0.6 * k}" fill="#c4cbd0" opacity="0.85"/>`;
  }
  s += lab("K5 (24): 640 / 820 px, flat, two red points", 1200, y2 + 80, 30, "#1a1a1a");
  // K6: the blond man, back view, 430 px: stand, mid kneel-up, walking away
  { const k = 430 / 8.7, xs = [2700, 3150, 3600], P = "hkKiller";
    const poses = [stand(T0, { contra: 1, blinks: [] }, P), kneel(0.35, { t0: 0, dur: 0.7, dir: "up", knees: "one" }, P), walk(0.9, { gait: "quiet", view: 180, tune: { T: 1.24, stance: 0.806 }, blinks: [] }, P)];
    poses.forEach((p, i) => { const fl = surface(`floor.k6.${i}`, [xs[i] - 150, y2], [xs[i] + 150, y2]); s += flo(xs[i], y2, 70) + drawKiller("k6", p, { x: xs[i], y: y2, k, yaw: 180, owner: `k6.${i}`, floor: fl }, { rimSide: -1 }); });
    s += lab("K6 (33): 430 px from behind: stand / kneel up / walk away", 2550, y2 + 80, 30, "#1a1a1a"); }
  return s;
}

// ================================================================ MODE=moves (12 fps strips)
const MV = [];
const mv = (id, dur, build) => MV.push({ id, dur, build });
// carpenter (20): walk quiet 4 steps at 0.55 s a step, the end settle = the stop; then the right hand rises 0.5 u and the head comes forward 8 deg, fear
mv("carpenter-walk-stop", 4.2, (t) => {
  const id = "carpenter", k = kOf(id, 1000), y = 1500, fl = surface("floor.carp", [0, y], [1080, y]), T = 1.1, tn = 4 * T / 2;
  const base = walk(t, { gait: "quiet", steps: 4, view: 60, tune: { T, stance: T * 0.65 }, blinks: [] }, castSet(id));
  const u = Math.min(1, Math.max(0, (t - (tn + 0.75)) / 0.7)), e = u * u * (3 - 2 * u);
  let p = base;
  if (u > 0) p = layer(base, { hands: { R: { ...base.hands.R, at: vadd(base.hands.R.at, [0, 0.5, 0.15]), elbow: vadd(base.hands.R.elbow, [0, 0.25, 0.1]) } }, head: { ...base.head, nod: 8 } }, e);
  return drawCast(id, p, { x: 300, y, k, yaw: 60, owner: "carp", floor: fl }, { face: t > tn + 0.6 ? "fear" : "rest" });
});
// K6 (33): kneeling, up in 0.7 s (M7), then walk quiet away at 0.62 s a step, back to us, never a head turn
mv("k6-kneelup-walk", 4.0, (t) => {
  const P = "hkKiller", k = 430 / 8.7, y = 1300, fl = surface("floor.k6", [0, y], [1080, y]), tUp = 1.2;
  const kn = kneel(t, { t0: 0.5, dur: 0.7, dir: "up", knees: "one" }, P);
  let p = kn;
  if (t >= tUp) { const wk = walk(t - tUp, { gait: "quiet", view: 180, tune: { T: 1.24, stance: 0.806 }, blinks: [] }, P); p = t - tUp < 0.3 ? blend(kn, wk, (t - tUp) / 0.3) : wk; }
  return drawKiller("k6", p, { x: 540, y, k, yaw: 180, owner: "k6", floor: fl }, { rimSide: -1 });
});
// K2 (13): two steps at 1.15 s a step, framed knee down (knee to ground 700 px)
mv("k2-boots-step", 3.2, (t) => {
  const k = 700 / 2.02, y = 1300, fl = surface("floor.k2", [0, y], [1080, y]);
  const p = walk(t, { gait: "quiet", steps: 2, view: 90, tune: { T: 2.3, stance: 1.5 }, blinks: [] }, "hkKiller");
  return `<clipPath id="k2mv"><rect x="0" y="${y - 760}" width="1080" height="800"/></clipPath><g clip-path="url(#k2mv)"><rect x="0" y="${y - 760}" width="1080" height="800" fill="#7a8070"/>` + drawKiller("k2", p, { x: 330, y, k, yaw: 90, owner: "k2", floor: fl }) + `</g>`;
});
// the boys (34): BOY 1 lowers the binoculars 0.14 H in 0.5 s from 0.6 s; BOY 2 pushes up from 1.7 s
mv("boys-binoc-lower", 2.6, (t) => {
  const k1 = 700 / propOf("hkBoy").H, k2 = k1 * 0.93;
  let s = "";
  { const owner = "boy1", y = 900, fl = surface("floor.boy1", [0, y], [1080, y]), at = { x: 200, y, k: k1, yaw: 90, owner, floor: fl }, pose = lieProne(t, { lowerAt: 0.6, blinks: [1.4] }, "hkBoy");
    s += drawCast("boy1", pose, at, { face: "rest" });
    const ch = castMember("boy1", { owner }), B = pose.binoc, gp = project(B.grips.R, at, 90), hp = heldProp({ id: "binoc", hand: drawnHand(ch, pose, at, "R"), by: ["boy1.R", "boy1.L"], grip: [0, 0], turn: false }), off = [hp.x - gp[0], hp.y - gp[1]];
    const gl = project(B.grips.L, at, 90), dl = [gl[0] + off[0], gl[1] + off[1]]; logProp({ id: "binoc.L", at: dl, grip: dl, heldBy: "boy1.L" }); s += binocSvg(B, at, project, off); }
  { const owner = "boy2", y = 1500, fl = surface("floor.boy2", [0, y], [1080, y]); s += drawCast("boy2", lieProne(t, { noBinoc: true, pushAt: 1.7, blinks: [0.9] }, "hkBoy"), { x: 220, y, k: k2, yaw: 90, owner, floor: fl }, { face: "rest" }); }
  return s;
});

// ---------------------------------------------------------------- timeline, draw, probe
let tt = 0;
export const FPS = MODE === "moves" ? 12 : 30;
export const TIMELINE = MODE === "moves" ? MV.map((d) => { const r = { id: d.id, at: tt, end: tt + d.dur, cut: "time" }; tt += d.dur; return r; }) : [{ id: MODE, at: 0, end: 0.99 }];
export const DUR = MODE === "moves" ? tt : 1;
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
export function draw(time) {
  if (MODE === "cast") return wrap(castSheet());
  if (MODE === "killer") return wrap(killerSheet());
  let i = TIMELINE.findIndex((s) => time >= s.at && time < s.end); if (i < 0) i = time < 0 ? 0 : TIMELINE.length - 1;
  const sh = TIMELINE[i], lt = Math.min(Math.max(time - sh.at, 0), sh.end - sh.at - 1e-6);
  return wrap(MV[i].build(lt) + lab(`${sh.id}  ${lt.toFixed(2)} s`, 30, 60, 34));
}
export const probe = () => null;

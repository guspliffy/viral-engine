// Base poses in the sheets' views (SHEET-RIG-PLAN, discrete views): the walk in profile and three-quarter (and their mirrors), drawn by the view node nearest the yaw, every limb in every view.
// Contact / down / passing / up: see BRISK below. Kit moves only (walk), no joint angles by eye.
// The panel beside each frame: the Talker sheet's walk (profile) and the umbrella walk of the movement sheet (three-quarter).
import { walk } from "../lib/kit/moves.mjs";
import { drawSheetFigure, poseSheet } from "../lib/kit/sheetrig.mjs";
import { solve, project, propOf, unit, sub, mul, add } from "../lib/kit/skeleton.mjs";
import { poseOf, legFK } from "./sheetrig-lean-poses-lib.mjs";
const TALKER = { box: "300x290+190+515", src: "tools/svg2d/lib/crime/design/ref-C-talker-sheet.png" }, UMB = { box: "330x500+1130+210", src: "tools/svg2d/lib/crime/design/ref-C-movement-grips.png" };
// brisk = the sheets' walk (a long stride, arms swinging): the kit's quiet gait with the stride and swing tuned through walk's own `tune` (T 0.7: contact 0.35, down 0.39, passing 0.61, up 0.66, contact of the other foot 0.70)
const BRISK = { T: 0.7, step: 0.5, arm: [24, -24], elbow: 22, clear: 0.07, push: 25, land: 14, lean: 7, bob: 0.1 };
// the walk starts from a stand and ramps up over its first step: every key is taken in the third cycle (+ 2 T); the figure is kept at the frame's centre (the pelvis' world x, z shift is taken out)
const w = (id, t, yaw, crop, tune) => [id, { crop, label: `${id.replace("walk-", "")} t=${t}`, scene: (sheet, at, shadow) => {
  const T = (tune ?? {}).T ?? 0.8, p = walk(t + 2 * T, { gait: "quiet", view: yaw, tune }, sheet.prop), c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), a = at({ owner: id, yaw });
  a.x -= (p.root[0] * c + p.root[2] * s) * a.k + (Math.abs(c) > 0.1 && Math.abs(s) > 0.1 ? Math.sign(s) * 0.5 * a.k : 0);   // 3/4: the far arm swings out to the front side, the figure sits left of centre
  return shadow + drawSheetFigure(sheet, p, a, undefined);
} }];
export const POSES = Object.fromEntries([
  w("walk-profile-quiet", 0.4, 90, TALKER),
  w("walk-profile-contact", 0.35, 90, TALKER, BRISK), w("walk-profile-down", 0.39, 90, TALKER, BRISK), w("walk-profile-passing", 0.61, 90, TALKER, BRISK), w("walk-profile-up", 0.66, 90, TALKER, BRISK), w("walk-profile-contact2", 0.7, 90, TALKER, BRISK),
  w("walk-3q-contact", 0.35, 40.2, UMB, BRISK), w("walk-3q-down", 0.39, 40.2, UMB, BRISK), w("walk-3q-passing", 0.61, 40.2, UMB, BRISK), w("walk-3q-up", 0.66, 40.2, UMB, BRISK),
  w("walk-profile-m-contact", 0.35, 270, null, BRISK), w("walk-3q-m-passing", 0.61, 319.8, null, BRISK),
]);

// ---- the base poses (joint angles in sheetrig-lean-poses-lib.mjs), each in the view its sheet panel uses, with plain-shape placeholder props (real sets come later)
const MOVE = "tools/svg2d/lib/crime/design/ref-C-movement-grips.png", INT = "tools/svg2d/lib/crime/design/ref-C-interior-poses.png", INK = "#4a2e1f";
export const HANDPX = {};   // pose id -> { wrist: [x, y], grip: [x, y] } (screen px of the near hand), for the close-up row of the montage
const poly = (pts, fill, sw = 3) => `<path d="M${pts.map((q) => q.slice(0, 2).map((v) => Math.round(v * 10) / 10).join(",")).join("L")}Z" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const rect = (x0, y0, x1, y1, fill, sw = 3) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, sw);
const line = (a, b, w, col) => `<path d="M${a.join(",")}L${b.join(",")}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const slab = (pr, y0, y1, z0, z1, fill, x = 0, hx = 0.0) => poly([pr([x, y0, z0]), pr([x, y0, z1]), pr([x, y1, z1]), pr([x, y1, z0])], fill);   // a profile-view rectangle in the (z, y) plane
const VIEWK = { deskRest: [0.66, -1.7], kneelReach: [0.64, -1.9], stairStep: [0.72, -0.9], carryBox: [0.8, 0], umbrellaWalk: [0.8, -0.3], handoffGive: [0.54, 0], handoffTake: [0.54, 0] }, TOPHH = { deskRest: 7.2, kneelReach: 6.4, stairStep: 8.0, carryBox: 8.0, umbrellaWalk: 12.4, handoffGive: 7.8 };   // pose -> [scale on k, shift of the pelvis (hh, + = right)]
const figOf = (name, id, sheet, at, o = {}) => {
  const p = poseOf(name, sheet, walk), Y = p.extra.yaw, a0 = at({ owner: id, yaw: Y, ...o.at }), [ks, sx] = VIEWK[name], a = { ...a0, k: a0.k * ks, x: a0.x + sx * a0.k * ks - (p.extra.umbrella ? (p.root[0] * Math.cos(Y * Math.PI / 180) + p.root[2] * Math.sin(Y * Math.PI / 180)) * a0.k * ks + 0.5 * a0.k * ks : 0) }, pr = (q) => project(q, a, Y);
  return { p, Y, a, pr, J: solve(p, sheet.prop).J };
};
// the measured hands are placed by poseSheet (the wrist on the wrist joint, the grip axis along the prop's axis): the scene asks where each hand's contact point and axis ended up (px) and builds its prop from them;
// the prop is then drawn BETWEEN the hand's behind and front layers (at.held)
const handsOf = (sheet, f) => poseSheet(sheet, f.p, f.a).hands;
const finish = (id, H) => { HANDPX[id] = { wrist: H.w, grip: H.contact ?? H.tip }; };
const up = (v) => (v[1] > 0 ? [-v[0], -v[1]] : v);   // a screen direction pointing up
const SCENES = {
  deskRest: (sheet, at, shadow, id) => {
    const f = figOf("deskRest", id, sheet, at), { pr, p } = f, E = p.extra, W = "#a2673f", D = "#7d4b2d", C = "#8a5636", H = (p.hands.R.shaft = [0, 0, 1], p.hands.L.shaft = [0, 0, 1], handsOf(sheet, f).R);
    const top = E.desk.top + (pr([0, E.desk.top, 0])[1] - H.contact[1]) / f.a.k;   // the desk top is where the flat hand's contact point lies (the surface the hand rests on)
    let b = shadow;
    // chair with a back (the interior sheet): rear post raked back to 4.1 hh with a ladder back (two slats, a top rail), the seat with its apron, front legs and a stretcher; all behind the figure, the thigh lies over the seat
    const rk = (y, z) => pr([0, y, z - 0.065 * Math.max(0, y - 1.5)]), post = (z0, z1, y0, y1, fill) => poly([rk(y0, z0), rk(y0, z1), rk(y1, z1), rk(y1, z0)], fill);
    b += post(-0.66, -0.5, 0, 1.5, C) + post(-0.72, -0.5, 1.5, 4.1, C) + post(-0.74, -0.46, 3.72, 4.12, D) + post(-0.72, -0.5, 3.1, 3.38, D) + post(-0.72, -0.5, 2.5, 2.78, D);
    b += slab(pr, 0, 1.45, 0.42, 0.54, C) + slab(pr, 0.55, 0.7, -0.5, 0.45, D) + slab(pr, E.seat - 0.1, E.seat + 0.02, -0.65, 0.58, D) + slab(pr, E.seat - 0.28, E.seat - 0.1, -0.5, 0.5, C);
    b += slab(pr, 0, top - 0.15, 2.45, 4.6, D) + slab(pr, top - 0.15, top, E.desk.edge, 4.7, W);
    const out = drawSheetFigure(sheet, p, f.a, undefined); finish(id, H);
    return b + out;
  },
  kneelReach: (sheet, at, shadow, id) => {   // the shelf unit stands where the near hand reaches: the folder (its top edge through the hand's contact point) sticks out of the shelf
    const f = figOf("kneelReach", id, sheet, at), { p } = f, k = f.a.k, Y = f.a.y;
    p.hands.R.shaft = [0, 0, 1];
    const H = handsOf(sheet, f).R, [cx, cy] = H.contact, xf = cx - 0.85 * k, st = cy + 0.12 * k, R = (x0, y0, x1, y1, fill, sw) => rect(x0, y0, x1, y1, fill, sw);
    let b = shadow + R(xf, st - 2.2 * k, xf + 1.6 * k, Y, "#7d8a86") + R(xf - 0.05 * k, st, xf + 1.6 * k, st + 0.1 * k, "#5d6866") + R(xf - 0.05 * k, st + 1.9 * k, xf + 1.6 * k, st + 2.0 * k, "#5d6866");
    b += R(xf + 0.3 * k, Y - 0.85 * k, xf + 1.4 * k, Y - 0.05 * k, "#d1ac7e");
    const folder = R(xf - 0.55 * k, cy, cx + 0.1 * H.s, st, "#e0bf93");
    const out = drawSheetFigure(sheet, p, { ...f.a, held: [{ svg: folder, sides: ["R"] }] }, undefined); finish(id, H);
    return b + out;
  },
  stairStep: (sheet, at, shadow, id) => {
    const f = figOf("stairStep", id, sheet, at), { pr, p } = f, k = f.a.k, S = p.extra.step, bz = p.feet.R.ball[2], by = p.feet.R.ball[1], z1 = bz - 0.75, top = Math.max(0.3, by);
    const run = 1.5, ang = Math.atan2(top, run), dir = [0, Math.sin(ang), Math.cos(ang)];   // tread depth (the sheet's stairs: rise about 0.6 of the run); the lower floor runs under the trailing foot
    p.hands.R.shaft = dir;
    const H = handsOf(sheet, f).R, [cx, cy] = H.contact, ax = up(H.axis), ax2 = ax[0] < 0 ? [-ax[0], -ax[1]] : ax;   // the rail's screen direction (rising to the right)
    let b = shadow + slab(pr, -0.12, 0, -4, z1 + 0.2, "#cdb596") + slab(pr, -0.0, top, z1, z1 + 3.2, "#cdb596") + slab(pr, top, top * 2, z1 + run, z1 + 3.4, "#c3aa8a") + slab(pr, top * 2, top * 3, z1 + 2 * run, z1 + 3.6, "#b9a082");
    let rail = "";
    for (const t of [-1.5, 0.2, 1.8]) { const q = [cx + ax2[0] * t * k, cy + ax2[1] * t * k]; rail += line(q, [q[0], q[1] + 1.9 * k], k * 0.07, "#a07a3c"); }
    rail += line([cx - ax2[0] * 0.9 * k, cy - ax2[1] * 0.9 * k], [cx + ax2[0] * 2.2 * k, cy + ax2[1] * 2.2 * k], 2 * 0.162 * H.s, "#6b3f26");
    const out = drawSheetFigure(sheet, p, { ...f.a, held: [{ svg: rail, sides: ["R"] }] }, undefined); finish(id, H);
    return b + out;
  },
  carryBox: (sheet, at, shadow, id) => {
    const f = figOf("carryBox", id, sheet, at), { p } = f, k = f.a.k;
    p.hands.L.shaft = [1, 0, 0]; p.hands.R.shaft = [1, 0, 0];
    const Hs = handsOf(sheet, f), R = Hs.R, L = Hs.L, cl = R.corner ?? R.contact, cr = L.corner ?? L.contact;   // the box's bottom corners: the near-side hand's corner is its left, the other's its right
    const x0 = Math.min(cl[0], cr[0]), x1 = Math.max(cl[0], cr[0]), yb = (cl[1] + cr[1]) / 2, w = x1 - x0, h = k * 1.05;
    const box = `<rect x="${x0}" y="${yb - h}" width="${w}" height="${h}" fill="#caa57a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${x0 - 6}" y="${yb - h - 6}" width="${w + 12}" height="${h * 0.2}" fill="#d9b88f" stroke="${INK}" stroke-width="3"/><rect x="${x0 + w * 0.33}" y="${yb - h * 0.62}" width="${w * 0.34}" height="${h * 0.26}" fill="#ecdcc0" stroke="${INK}" stroke-width="1.6"/>`;
    const out = drawSheetFigure(sheet, p, { ...f.a, held: [{ svg: box, sides: ["L", "R"] }] }, undefined); finish(id, R);
    return shadow + out;
  },
  umbrellaWalk: (sheet, at, shadow, id) => {   // the shaft passes through the fist (between the hand's layers: behind the body when the hand is behind the chest, in front of it when nearer); the dome behind / in front of the figure by the same test
    const f = figOf("umbrellaWalk", id, sheet, at), { p } = f, k = f.a.k;
    const H = handsOf(sheet, f).R, [cx, cy] = H.contact, front = f.pr(f.J.wristR)[2] > f.pr(f.J.pelvis)[2] + 0.05;
    const t2 = [cx, cy - 4.6 * k], b2 = [cx, cy + 1.1 * k], c = t2;
    const shaft = line(b2, t2, k * 0.06, "#3b2a24");
    const dome = `<path d="M${c[0] - k * 2.0},${c[1] + k * 0.45}Q${c[0] - k * 1.6},${c[1] - k * 0.8} ${c[0]},${c[1] - k * 0.9}Q${c[0] + k * 1.6},${c[1] - k * 0.8} ${c[0] + k * 2.0},${c[1] + k * 0.45}Q${c[0] + k},${c[1] + k * 0.25} ${c[0]},${c[1] + k * 0.45}Q${c[0] - k},${c[1] + k * 0.25} ${c[0] - k * 2.0},${c[1] + k * 0.45}Z" fill="#4a4546" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const out = drawSheetFigure(sheet, p, { ...f.a, held: [{ svg: shaft, sides: ["R"] }] }, undefined); finish(id, H);
    return front ? shadow + out + dome : shadow + dome + out;
  },
};
const handoff = (id, sheet, at, shadow) => {
  const K = at().k * VIEWK.handoffGive[0], X = at().x, base = (o) => at(o), g = figOf("handoffGive", id + "g", sheet, (o) => ({ ...base(o), x: X - K * 3.0 })), t = figOf("handoffTake", id + "t", sheet, (o) => ({ ...base(o), x: X + K * 3.0 }));
  g.p.hands.R.shaft = [0, 0, 1]; t.p.hands.L.shaft = [0, 0, 1];
  const Hg = handsOf(sheet, g).R, Ht = handsOf(sheet, t).L, y = (Hg.contact[1] + Ht.contact[1]) / 2, x0 = Hg.contact[0] - 0.25 * Hg.s, x1 = Ht.contact[0] + 0.25 * Ht.s;   // the envelope's ends lie under the two hands
  const env = `<rect x="${x0}" y="${y - K * 0.14}" width="${x1 - x0}" height="${K * 0.28}" rx="3" fill="#f1e5cf" stroke="${INK}" stroke-width="2.5"/>`;
  const sh = `<ellipse cx="${X - K * 3.0}" cy="${at().y - 6}" rx="${K * 0.95}" ry="${K * 0.12}" fill="#C9A894" opacity="0.55"/><ellipse cx="${X + K * 3.0}" cy="${at().y - 6}" rx="${K * 0.95}" ry="${K * 0.12}" fill="#C9A894" opacity="0.55"/>`;
  HANDPX[id] = { wrist: Hg.w, grip: Hg.contact, k: K };
  return sh + env + drawSheetFigure(sheet, g.p, g.a, undefined) + drawSheetFigure(sheet, t.p, t.a, undefined);
};
SCENES.handoffGive = (sheet, at, shadow, id) => handoff(id, sheet, at, shadow);
const mp = (id, label, crop, scene) => [id, { crop, label, topHH: TOPHH[id.replace(/^pose-/, "").replace("handoff", "handoffGive")], scene: (sheet, at, shadow) => scene(sheet, at, shadow, id) }];
Object.assign(POSES, Object.fromEntries([
  mp("pose-deskRest", "deskRest", { box: "340x470+85+210", src: INT }, SCENES.deskRest),
  mp("pose-kneelReach", "kneelReach", { box: "420x420+530+190", src: MOVE }, SCENES.kneelReach),
  mp("pose-stairStep", "stairStep", { box: "330x520+30+100", src: MOVE }, SCENES.stairStep),
  mp("pose-carryBox", "carryBox", { box: "300x520+580+160", src: INT }, SCENES.carryBox),
  mp("pose-umbrellaWalk", "umbrellaWalk", { box: "360x520+1110+150", src: MOVE }, SCENES.umbrellaWalk),
  mp("pose-handoff", "handoffGive / Take", { box: "480x500+1010+170", src: INT }, SCENES.handoffGive),
]));

// ---- runner: node tools/svg2d/scenes/sheetrig-lean-poses.mjs <outdir> [id regex]  (env SHEET = lean | compact, ONLY = a part-name regex drawn alone, SCALE = device scale)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { createRequire } = await import("node:module"), { mkdirSync } = await import("node:fs"), { execFileSync } = await import("node:child_process"), { surface } = await import("../lib/contacts.mjs");
  const { loadSheet } = await import("../lib/kit/sheetrig.mjs"), { chromium } = createRequire(resolve("tools/svg2d/render.mjs"))("playwright");
  const dir = process.argv[2], re = new RegExp(process.argv[3] ?? "."), W = 760, H = 1376, Y0 = 1330, X0 = 380, sheet = loadSheet(`tools/svg2d/lib/crime/cast/sheets/${process.env.SHEET ?? "lean"}.json`), K = sheet.views.front.landmarks.hh4;   // env SHEET=compact: the same poses on the compact base
  const floor = surface("floor", [0, Y0], [3000, Y0]), only = process.env.ONLY ? new RegExp(process.env.ONLY) : undefined;
  const at = (o = {}) => ({ x: X0, y: Y0, k: K, floor, only, ...o }), shadow = `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.SCALE ?? 1) });
  for (const [id, P] of Object.entries(POSES)) {
    if (!re.test(id)) continue;
    await page.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#FCF1E4"/>${P.scene(sheet, at, shadow)}</svg></body></html>`);
    await page.screenshot({ path: `${dir}/${id}.png`, clip: { x: 0, y: 0, width: W, height: H } });
    P.topHH && execFileSync("convert", [`${dir}/${id}.png`, "-gravity", "south", "-crop", `${W}x${Math.round(P.topHH * K * (VIEWK[id.replace(/^pose-/, "").replace("handoff", "handoffGive")]?.[0] ?? 1) + 100)}+0+0`, "+repage", `${dir}/${id}.png`]);
    P.crop && execFileSync("convert", [P.crop.src, "-crop", P.crop.box, "+repage", "-filter", "Cubic", "-resize", "x1376", `${dir}/${id}-panel.png`]);
  }
  if (process.env.MONTAGE) {   // each pose next to its sheet panel, then the hand close-ups next to the sheets' close-ups
    const CU = { "pose-stairStep": [MOVE, "490x300+20+700"], "pose-kneelReach": [MOVE, "480x300+530+700"], "pose-umbrellaWalk": [MOVE, "490x300+1030+700"], "pose-deskRest": [INT, "480x275+25+715"], "pose-carryBox": [INT, "480x275+520+715"], "pose-handoff": [INT, "500x275+995+715"] };
    const hp = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 }), tiles = [], tile = (f, l) => tiles.push("-label", l, f);
    const wt = [];
    for (const [pn, ids] of [["walk-profile-quiet", ["walk-profile-quiet", "walk-profile-contact", "walk-profile-passing", "walk-profile-up"]], ["walk-3q-contact", ["walk-3q-contact", "walk-3q-down", "walk-3q-passing", "walk-3q-m-passing"]]]) {
      if (ids[0] === "walk-3q-contact") execFileSync("convert", [`${dir}/${pn}-panel.png`, "-resize", "x420", `${dir}/${pn}-p.png`]);
      for (const id of ids) wt.push("-label", POSES[id].label, `${dir}/${id}.png`);
    }
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "x420+4+4", "-tile", "4x", ...wt, "-quality", "88", `${dir}/walks.jpg`]);
    for (const id of Object.keys(CU)) {
      const P = POSES[id], H1 = HANDPX[id]; tile(`${dir}/${id}-panel.png`, "sheet " + P.label); tile(`${dir}/${id}.png`, "rig " + P.label);
      execFileSync("convert", [CU[id][0], "-crop", CU[id][1], "+repage", "-resize", "x420", `${dir}/${id}-cu-sheet.png`]); tile(`${dir}/${id}-cu-sheet.png`, "sheet hand close-up");
      await hp.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#FCF1E4"/>${P.scene(sheet, at, shadow)}</svg></body></html>`);
      await hp.screenshot({ path: `${dir}/${id}-big.png`, clip: { x: 0, y: 0, width: W, height: H } });
      const [gx, gy] = H1.grip, r = 0.95 * K * (VIEWK[id.replace(/^pose-/, "").replace("handoff", "handoffGive")]?.[0] ?? 1) * 3;
      execFileSync("convert", [`${dir}/${id}-big.png`, "-crop", `${Math.round(r * 2)}x${Math.round(r * 1.4)}+${Math.round(gx * 3 - r)}+${Math.round(gy * 3 - r * 0.7)}`, "+repage", "-resize", "x420", `${dir}/${id}-cu.png`]); tile(`${dir}/${id}-cu.png`, "rig hand close-up");
    }
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "x420+4+4", "-tile", "4x", ...tiles, "-quality", "88", `${dir}/poses.jpg`]);
    execFileSync("convert", [`${dir}/walks.jpg`, `${dir}/poses.jpg`, "-background", "#16141c", "-gravity", "west", "-append", "-quality", "90", process.env.MONTAGE]);
  }
  await browser.close();
}

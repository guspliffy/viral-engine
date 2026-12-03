// Design self-check sheets v2 for the Gardner heist PEOPLE (DESIGN-PEOPLE.md draft 2 section 7 + FABLE-CHECK F1-F10, people parts; builder, 3 Dec 2026).
// Drawn by tools/svg2d/lib/crime-heist-people.mjs. Render path = tools/svg2d/render.mjs stills in headless Chromium + the old-cel finish
// (tools/svg2d/oldcel-finish.mjs) per still, then PIL sheets (labels on the margin only). Sets are placeholders (flat shapes in the MODE colours):
// the real rooms are the sets lib's; every figure takes its set's MODE grade (lib gradeSvg) exactly as it will in the film.
//   node storyboards/series/crime/heist/gh-people-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/)
//   GH_PART=turn|line|faces|acting|floor|inset|strips|black|frame0 (comma list; default all). Writes people-v2-turnaround.jpg, -lineup.jpg, -faces.jpg,
//   -acting.jpg, -floor.jpg (F3: shots 12, 18d, 30, 33 first), -inset.jpg, -strips.jpg (12 fps), -blackfill.jpg, frame0-people-v2.jpg, people-v2-measure.txt.
// Checks (run from the repo root; the board exports draw(t) + TIMELINE, every cell is one 1 s "shot"):
//   node tools/svg2d/headcheck.mjs storyboards/series/crime/heist/gh-people-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   node tools/svg2d/armcheck.mjs  storyboards/series/crime/heist/gh-people-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
export const W = 1080, H = 1920, FPS = 30;
const n = (v) => Math.round(v * 10) / 10;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const BGP = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="1700" width="1080" height="220" fill="#ded0b6"/>`;
const at = (s, x, y, k) => `<g transform="translate(${n(x)},${n(y)}) scale(${Math.round(k * 10000) / 10000})">${s}</g>`;
const floorSh = (x, y, w = 150) => `<ellipse cx="${n(x)}" cy="${n(y + 4)}" rx="${n(w)}" ry="14" fill="#5a4a5a" opacity="0.28"/>`;
const clip = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const NAMES = { cop_s: "COP_S (short, wide, talks)", cop_t: "COP_T (tall, thin, never talks)", guard: "GUARD (23)", guard2: "GUARD2 (25)", morning: "MORNING (45)" };
const ease = P.ease, ramp = P.ramp, lerp = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// black-fill pass (section 7.7): BF on = every figure black on mid grey, no set shapes
let BF = false;
const B = (svg, grey = "#7f7f7f") => (BF ? "" : svg);
const BG = (svg) => (BF ? `<rect width="1080" height="1920" fill="#808080"/>` : svg);
const F = (svg) => (BF ? P.blackFill(svg) : svg);
// a figure placed by its head px and head-centre y; o.mode + o.poolF [x, y, r] (frame px) = the set's grade with its pool
const put = (who, o, headPx, x, eyeY) => { const k = P.kFor(who, headPx), g = P.geo(who, o), feet = eyeY - g.hc * k, sc = (cx, cy) => [x + cx * k, feet + cy * k], cs = (X, Y) => [(X - x) / k, (Y - feet) / k];
  const gr = o.mode && !BF ? { grade: { mode: o.mode, pool: o.poolF ? [(o.poolF[0] - x) / k, (o.poolF[1] - feet) / k, o.poolF[2] / k] : null } } : {};
  const rim = who.startsWith("cop") && o.rim !== false ? { rim: o.rimC || "#7f97c8", rimW: 3 / k, rimSide: o.rimSide ?? -1 } : {};
  const oo = { ...rim, k, ...gr, ...o };
  return { k, g, feet, x, sc, cs, svg: at(P.cast(who, oo), x, feet, k), arms: (o2 = {}) => at(P.cast(who, { ...oo, ...o2, part: "arms" }), x, feet, k) }; };
// a gloved hand alone (frame px): w = its width, rot deg (0 = fingers up), ink 3 px
const gloveAt = (x, y, w, rot, pose = "palm") => { const k = 2.8 * w / (180 * 3); return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${Math.round(w / 180 * 1000) / 1000})">${P.glove(pose, k)}</g>`; };
const roll = (x, y, Lpx, Dpx, rot, k = 1) => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${k})">${P.canvasRoll(Lpx / k, Dpx / k)}</g>`;
const MAG = (len, beam) => ({ d: 30, kind: "mag", len, beam, fill: "#17161d" });

// ================================================================ 1. TURNAROUND at head 180 px (front, true 3/4, profile, back); MORNING front + 3/4
const turnCell = (who, views) => () => { const k = P.kFor(who, 180), rim = who.startsWith("cop") ? { rim: "#7f97c8", rimW: 3 / k, rimSide: -1 } : {}; let s = BGP;
  const hold = who === "guard2" ? { arms: [{ to: [-130, -340], pose: "hold", bar: MAG(110) }, "down"] } : who === "cop_t" ? { arms: ["down", { to: [100, -310], pose: "hold", bar: MAG(108) }] } : who === "cop_s" ? { arms: ["down", { to: [52, -372], elbow: [150, -520], pose: "grip" }] } : {};
  const sideHold = who === "guard2" ? { near: { to: [30, -350], pose: "hold", bar: MAG(110) } } : who === "cop_t" ? { far: { to: [10, -370], pose: "hold", bar: MAG(108) } } : {};
  views.forEach((v, i) => { const x = 270 + i * 540, c = v === "front" ? { q: 0, ...hold } : v === "3/4" ? { q: 0.7, ...hold } : v === "side" ? { side: 1, ...sideHold } : { back: true };
    s += floorSh(x, 1780, 190) + at(P.cast(who, { k, ...rim, ...c }), x, 1780, k); }); return s; };
const TURN = [];
for (const who of ["cop_s", "cop_t", "guard", "guard2"]) { TURN.push([`${NAMES[who]}: front, true 3/4`, turnCell(who, ["front", "3/4"])]); TURN.push([`${NAMES[who]}: profile, back`, turnCell(who, ["side", "back"])]); }
TURN.push([`${NAMES.morning}: front, 3/4`, turnCell("morning", ["front", "3/4"])]);

// ================================================================ 2. LINE-UP: the four men on one ground line, one scale, front view (colour + black fill)
const LINE = ["cop_s", "cop_t", "guard", "guard2"], LK = 1.0, LX = [160, 400, 650, 900];
export const capTop = (who) => { const g = P.geo(who), d = P.HD[who]; return d.hat === "cap8" ? g.hc + (-1.38 + (d.capLow || 0)) * d.hh : g.hc - 1.16 * d.hh; };
const lineCell = (black) => () => { let s = black ? `<rect width="1080" height="1920" fill="#808080"/>` : BGP; const gy = 1700;
  LINE.forEach((who, i) => { const k = LK; s += (black ? "" : floorSh(LX[i], gy, 130)) + at(P.cast(who, { k, q: 0, black, still: true }), LX[i], gy, k); });
  if (!black) for (const who of ["cop_s", "cop_t"]) { const y = gy + capTop(who) * LK; s += `<path d="M20,${n(y)}H1060" stroke="#b03030" stroke-width="2" stroke-dasharray="10 8" opacity="0.7"/>`; }
  return s; };
const LINEUP = [["line-up, colour", lineCell(false)], ["line-up, black fill", lineCell(true)]];
export function measure() { const ts = capTop("cop_s"), tt = capTop("cop_t"), d = (ts - tt), hT = 2.05 * P.HD.cop_t.hh, cs = P.W_.cop_s(), ct = P.W_.cop_t(), g = P.W_.guard();
  const m = (H) => (H / g.H * 1.78).toFixed(2);
  return [`cap tops: COP_T ${(-tt).toFixed(0)} / COP_S ${(-ts).toFixed(0)} card px above the ground; apart ${d.toFixed(0)} px = ${(d / hT).toFixed(2)} of COP_T's head (spec 110-115 px, 0.85)`,
    `shoulders (deltoid to deltoid): COP_S ${cs.bw} / COP_T ${ct.bw} = ${(cs.bw / ct.bw).toFixed(2)} x (spec: 24 % wider); shoulder : height COP_S ${(cs.bw / cs.H).toFixed(2)}, COP_T ${(ct.bw / ct.H).toFixed(2)} (spec 0.35 / 0.24)`,
    `heights with GUARD 772 = 1.78 m: COP_S ${m(cs.H)} m, COP_T ${m(ct.H)} m, GUARD2 ${m(P.W_.guard2().H)} m (spec 1.71 / 1.96)`,
    `legs (waist height / H): COP_S ${(-P.geo("cop_s").waist / cs.H).toFixed(2)}, COP_T ${(-P.geo("cop_t").waist / ct.H).toFixed(2)} (spec 0.47 / 0.53); trunk / head: COP_S ${(P.geo("cop_s").tH / (2.05 * P.HD.cop_s.hh)).toFixed(2)}, COP_T ${(P.geo("cop_t").tH / (2.05 * P.HD.cop_t.hh)).toFixed(2)}, GUARD ${(P.geo("guard").tH / (2.05 * P.HD.guard.hh)).toFixed(2)} (2.5 at most)`,
    `grade check (basement): guard shirt #cdbb93 -> ${P.gradeHex("#cdbb93", "basement")} outside the pool (spec #857f70), ${P.gradeHex("#cdbb93", "basement", true)} inside (spec #c9ae82); lobby ${P.gradeHex("#cdbb93", "lobby")} / ${P.gradeHex("#cdbb93", "lobby", true)}`,
    `ink: ${P.inkPx(180)} px at head 180, ${P.inkPx(450)} px at head 450, ${P.inkPx(760)} px at head 760, colour ${P.INK_PEOPLE}`]; }

// ================================================================ 3. FACES at head 450 px (6 per cell: 2 columns x 3 rows, each 540 x 640)
const faceAt = (who, e, i, o = {}) => { const k = P.kFor(who, 450), cx = 270 + (i % 2) * 540, y0 = 40 + Math.floor(i / 2) * 640, g = P.geo(who, o.cast || {}), id = `fc${i}`; P.setClock(o.t ?? 1.3);
  const cy = y0 + 270, oy = cy - g.hc * k + (o.dy || 0);
  return `<clipPath id="${id}"><rect x="${cx - 270}" y="${y0}" width="540" height="620"/></clipPath><g clip-path="url(#${id})">${at(P.cast(who, { q: o.q ?? 0.18, tilt: 0, ...(o.cast || {}), e: { turn: o.q ?? 0.18, ...e }, still: o.still ?? true, k }), cx, oy, k)}</g>`; };
const faceCell = (list) => () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`; list.forEach((it, i) => { if (!it) return; const [who, e, o] = it; s += who === "isab" ? isabHead(i) : faceAt(who, e, i, o || {}); }); return s; };
const isabHead = (i) => { const cx = 270 + (i % 2) * 540, y0 = 40 + Math.floor(i / 2) * 640, g = P.geo("isabella"), k = P.kFor("isabella", 450); P.setClock(1.3);
  return clip(`isab${i}`, cx - 270, y0, 540, 620, at(P.isabella({ k, candle: 1 }), cx, y0 + 270 - g.hc * k, k)); };
const FACES = [
  ["COP_S brim 0.85 / 1.0 + glint; COP_T brim 0.85 / 1.0 + glint; COP_T 3/4 (shadow clipped, lifted end); GUARD half", faceCell([
    ["cop_s", { brim: 0.85 }], ["cop_s", { brim: 1.0, glint: 0.8 }], ["cop_t", { brim: 0.85 }], ["cop_t", { brim: 1.0, glint: 0.8 }],
    ["cop_t", { brim: 0.85, look: [0.4, 0] }, { q: 0.62 }], ["guard", { mouth: "half", brow: 0.4, lid: 0, look: [0.3, 0] }, { t: 0.4 }]])],
  ["GUARD fear (o), taped tight, taped pant + the drop, older (35b); GUARD2 sleepy, shock gasp", faceCell([
    ["guard", { mouth: "o", brow: 1, shock: 0.6, look: [0.7, 0.1] }], ["guard", { mouth: "tight", tape: 1, brow: 0.5 }],
    ["guard", { mouth: "pant", tape: 1, sweat: 0.62, damp: 1, brow: 0.6, breath: 0.6 }, { q: 0.35 }], ["guard", { mouth: "line", lid: 0.35, brow: 0.3 }, { cast: { older: 1 }, q: 0.15 }],
    ["guard2", { lid: 0.42, brow: 0, mouth: "line" }], ["guard2", { shock: 0.7, brow: 0.8, mouth: "gasp", lid: 0 }]])],
  ["GUARD2 taped tight; MORNING gasp; ISABELLA with the candle pool", faceCell([
    ["guard2", { tape: 1, mouth: "tight", brow: 0.6 }], ["morning", { brow: 0.9, mouth: "gasp", look: [0.2, 0.2], shock: 0.8 }], ["isab"]])],
];

// ================================================================ placeholders (sets are the sets lib's): flat shapes in the MODE colours
const LOBBY = (top = "#3d4a72") => `<rect width="1080" height="1920" fill="${top}"/><rect y="1180" width="1080" height="740" fill="#2a3050"/>`;
const BASEMENT = (poolX = 540, poolY = 900, r = 600) => `<rect width="1080" height="1920" fill="#3a3f66"/><radialGradient id="bp" cx="${poolX}" cy="${poolY}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b07a58"/><stop offset="1" stop-color="#3a3f66"/></radialGradient><rect width="1080" height="1920" fill="url(#bp)"/><rect y="1480" width="1080" height="440" fill="#262a44"/>`;
const desk = (y, x0 = 0, x1 = 1080) => B(`<rect x="${x0}" y="${y}" width="${x1 - x0}" height="40" fill="#5a4a3e"/><rect x="${x0}" y="${y + 40}" width="${x1 - x0}" height="900" fill="#3a3040"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="6" fill="#7a6a58"/>`);

// ---- shot 1 / frame 0 (F1): the monitor card + the `press` hand from the lower right. t = shot time (press at 0.4 s, holds, lifts at 1.1 s)
export const SCREEN = { x: 200, y: 660, w: 640, h: 480 };
const shot1 = (t) => { P.setClock(t); const R = SCREEN; let s = BG(`<rect width="1080" height="1920" fill="#2a3050"/><rect y="1180" width="1080" height="740" fill="#3a3a44"/>`);
  s += B(`<rect x="${R.x - 50}" y="${R.y - 50}" width="${R.w + 100}" height="${R.h + 130}" rx="18" fill="#9a9a94" stroke="${P.INK_PEOPLE}" stroke-width="3"/><rect x="${R.x - 30}" y="${R.y - 30}" width="${R.w + 60}" height="${R.h + 60}" rx="10" fill="#2a2c2c"/><circle cx="${R.x + R.w - 10}" cy="${R.y + R.h + 52}" r="7" fill="#ffb040"/>`);
  s += BF ? "" : P.feedCard(t, R, {});
  // the buzzer (placeholder for the sets' cream mushroom in its black bezel)
  const press = ease(ramp(t, 0.32, 0.4)) * (1 - ease(ramp(t, 1.1, 1.2))), btn = [640, 1385];
  s += B(`<ellipse cx="${btn[0]}" cy="${btn[1] + 6}" rx="95" ry="60" fill="#121216" stroke="${P.INK_PEOPLE}" stroke-width="3"/><ellipse cx="${btn[0]}" cy="${btn[1] + 6 * press}" rx="52" ry="33" fill="#e8dcc0" stroke="${P.INK_PEOPLE}" stroke-width="3"/><ellipse cx="${btn[0] - 12}" cy="${btn[1] - 8 + 6 * press}" rx="22" ry="10" fill="#fff6e4" opacity="0.7"/>`);
  const hand = P.pressHand({ btn, press, slide: ease(ramp(t, 1.2, 1.8)), tremble: 3 * Math.sin(t * 2 * Math.PI * 7) * (1 - press) });
  s += F(BF ? hand : P.gradeSvg(hand, "lobby", [800, 1520, 420], 0.5));
  return s; };

// ---- shot 5: COP_S leans over the ledge toward the lens (front rule, lean 28), forearms on the ledge; GUARD's back lower RIGHT; COP_T small by the door
const shot5 = (t = 2.2) => { P.setClock(t); let s = BG(LOBBY());
  const lean = 28 * ease(ramp(t, 0.4, 1.2));
  s += B(`<rect x="150" y="430" width="230" height="560" fill="#2c3658" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`);
  const T = put("cop_t", { q: 0, e: { brim: 0.85 }, arms: [{ to: [-74, -360], pose: "hold", bar: MAG(108) }, "down"], mode: "lobby", rimC: "#e8a860" }, 150, 270, 640);
  s += F(T.svg);
  const deskY = 1290, co = { q: -0.2, lean, tilt: -10 * ease(ramp(t, 1.4, 2.0)), e: { brim: 1.0, glint: 0.6, talk: 0.6 * Math.max(0, Math.sin(t * 9)) }, mode: "lobby", poolF: [600, 1150, 500], rimC: "#e8a860" };
  const C0 = put("cop_s", co, 240, 560, 760), wl = C0.cs(330, deskY + 34), wr = C0.cs(790, deskY + 34);   // gloves spread flat at the ledge's front edge, elbows out and back
  const armsS = [{ to: wl, elbow: [wl[0] - 70, wl[1] - 90], pose: "palm" }, { to: wr, elbow: [wr[0] + 70, wr[1] - 90], pose: "palm" }], CC = put("cop_s", { ...co, arms: armsS }, 240, 560, 760);
  s += F(put("cop_s", { ...co, arms: armsS, noArms: true }, 240, 560, 760).svg);
  s += desk(deskY);
  s += F(CC.arms());
  const G = put("guard", { back: true, e: { turn: -0.25 }, breathP: 2.2, breathK: 1.6, mode: "lobby", poolF: [700, 1500, 500], noArms: true, headY: -20 * ease(ramp(t, 0.4, 1.2)) }, 300, 880, 1560);
  s += F(G.svg);
  return s; };

// ---- shot 8: GUARD in profile to the wall, head turned back 3/4, cheek ON the wall, both wrists behind in cuffs; COP_T behind (3/4 back, left third)
const shot8 = (t = 1.2) => { P.setClock(15 + t); let s = BG(`<rect width="1080" height="1920" fill="#303a5c"/><rect y="1500" width="1080" height="420" fill="#262c48"/>`) + B(`<rect x="790" width="290" height="1920" fill="#5a5470"/><rect x="786" width="6" height="1920" fill="${P.INK_PEOPLE}"/>`);
  const arr = ease(ramp(t, 0, 0.1)), jump = t > 1.0 && t < 1.15 ? -6 : 0, k = P.kFor("guard", 300), g = P.geo("guard"), wallX = 790;
  const gx = wallX - 0.205 * 772 * k - (1 - arr) * 60, feet = 1000 - g.hc * k + jump;
  const cu = [[-78, g.waist + 26], [-58, g.waist + 40]], sw = ease(ramp(t, 0.6, 1.0));
  const body = at(P.cast("guard", { side: 1, k, e: { turn: -0.55, press: 1, brow: 1, shock: 0.8, mouth: t < 0.8 ? "o" : "tight", look: [-0.9, 0.2], tailK: (1 - arr) * -20 }, still: false, breathP: 1.0, breathK: 1.6, tilt: 8, near: { to: cu[0], pose: "grip" }, far: { to: cu[1], pose: "grip" }, over: P.cuffRings([cu[0][0] + 10, cu[0][1] - 12], [cu[1][0] + 8, cu[1][1] - 10], 0.3, 0, -70, -70, { swing: 1 - sw }), grade: BF ? undefined : { mode: "lobby", pool: null } }), gx, feet, k);
  s += F(body);
  const T = put("cop_t", { back: true, e: { turn: -0.35, brim: 1.0 }, arms: [{ to: [-40, -560], pose: "grip" }, { to: [0, 0], pose: "palm" }], mode: "lobby", rimC: "#7f97c8", rimSide: 1 }, 280, 170, 640);
  const flat = T.cs(gx + 122, feet - 1480), Tp = put("cop_t", { back: true, e: { turn: -0.35, brim: 1.0 }, arms: [{ to: [-40, -560], pose: "grip" }, { to: flat, elbow: [flat[0] - 60, flat[1] - 50], pose: "palm" }], mode: "lobby", rimC: "#7f97c8", rimSide: 1 }, 280, 170, 640);
  s += F(Tp.svg);
  // COP_S: forearms + gloves only, low right: a grip on GUARD's right wrist, a pinch on the cuff's swing arm
  const cx8 = gx + (cu[0][0] + cu[1][0] + 20) / 2 * k, C = put("cop_s", { q: -0.3, e: { brim: 1 }, mode: "lobby" }, 250, cx8, 2350), w1 = C.cs(gx + cu[0][0] * k, feet + cu[0][1] * k + 10), w2 = C.cs(gx + (cu[1][0] + 20) * k, feet + (cu[1][1] + 6) * k);
  s += F(put("cop_s", { q: -0.3, e: { brim: 1 }, mode: "lobby", arms: [{ to: w1, pose: "grip" }, { to: w2, pose: "pinch", close: sw }] }, 250, cx8, 2350).arms());
  return s; };

// ---- shot 10: the lean to the ear. GUARD (left) and GUARD2 (right) heads + shoulders, 3/4 toward each other, cuffed; COP_S comes down between and behind
const shot10 = (t = 1.6) => { P.setClock(3 + t); let s = BG(LOBBY("#33406a"));
  const u = ease(ramp(t, 0.2, 1.0)), lean = 35 * u, k0 = P.kFor("guard", 300), gG = P.geo("guard"), gy = 1180;
  const Gd = put("guard", { q: 0.3, arms: "cuffed", e: { brow: 1, shock: 0.6, look: [1, 0.05], mouth: "tight", turn: 0.3 }, breathP: 2.2, breathK: 1.6, dartK: 2, mode: "lobby", poolF: [540, 1300, 700] }, 300, 230, gy);
  const G2 = put("guard2", { q: -0.3, arms: "cuffed", e: { blink: 1, brow: 0.7, mouth: "pant", turn: -0.3, breath: Math.sin(t * 5) }, mode: "lobby", poolF: [540, 1300, 700] }, 300, 880, gy + 10);
  // COP_S: his face 0.3 hh higher than GUARD's, one head-width from GUARD's left ear (screen right of GUARD), tilted 10 deg toward it
  const earX = 230 + 0.95 * P.HD.guard.hw * k0, faceX = earX + 1.15 * P.HD.cop_s.hw * P.kFor("cop_s", 340), faceY = gy - 0.3 * P.HD.guard.hh * k0 - (1 - u) * 260;
  const sh = (E, sd) => E.sc(sd * (P.W_[E === Gd ? "guard" : "guard2"]().bw * 0.62), E.g.shY + 22);
  const L = sh(Gd, -1), R = sh(G2, 1), C0 = put("cop_s", { q: 0, lean, tilt: -10 * u, e: { brim: 1.0, glint: u, talk: 0.5 * u * Math.max(0, Math.sin(t * 8)) }, mode: "lobby" }, 340, faceX, faceY);
  const wl = C0.cs(L[0] + 30, L[1] + 4), wr = C0.cs(R[0] - 30, R[1] + 4);
  const C = put("cop_s", { q: 0, lean, tilt: -10 * u, e: { brim: 1.0, glint: u, talk: 0.5 * u * Math.max(0, Math.sin(t * 8)) }, mode: "lobby", poolF: [faceX, faceY + 200, 600], arms: [{ to: wl, elbow: [wl[0] * 0.8, wl[1] + 60], pose: "palm" }, { to: wr, elbow: [wr[0] * 0.8, wr[1] + 60], pose: "palm" }] }, 340, faceX, faceY);
  s += F(C.svg) + F(Gd.svg) + F(G2.svg);
  // the gloves lie ON the outer shoulders, fingers draped forward and down over the front, thumbs behind; nothing above the ear line
  s += F(gloveAt(L[0] + 20, L[1] + 40 * u, 175, 200, "palm") + gloveAt(R[0] - 20, R[1] + 40 * u, 175, 160, "palm"));
  return s; };

// ---- shot 12: both guards on the floor, taped, cuffed (GUARD knees up round the pipe, GUARD2 legs out round the bench leg)
const shot12 = (t = 0.5) => { P.setClock(5 + t); let s = BG(BASEMENT(400, 760, 650)) + B(`<rect x="150" y="1310" width="300" height="34" rx="17" fill="#8a8e98" stroke="${P.INK_PEOPLE}" stroke-width="3"/><circle cx="150" cy="1327" r="40" fill="#a03030" stroke="${P.INK_PEOPLE}" stroke-width="3"/><rect x="820" y="1060" width="50" height="460" fill="#5a4630" stroke="${P.INK_PEOPLE}" stroke-width="3"/><rect x="640" y="1030" width="440" height="40" fill="#6a5438" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`);
  const test = Math.sin(Math.PI * cl((t - 0.8) / 0.4));
  const a = put("guard", { q: 0.6, pose: "floor", arms: "cuffed", cuffTo: "pipe", pull: test, rock: 6 * test, e: { tape: 1, mouth: "tight", sweat: 0.12, tailPipe: 1, turn: 0.55 }, tilt: 14, still: false, breathP: 2.2, breathK: 1.6, mode: "basement", poolF: [400, 760, 520] }, 170, 330, 1010);
  const b = put("guard2", { q: -0.6, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", e: { tape: 1, mouth: "pant", turn: -0.55 + 0.15 * ease(ramp(t, 0, 1)), breath: Math.sin(t * 4) }, tilt: -6, mode: "basement", poolF: [400, 760, 520] }, 170, 850, 1150);
  return s + F(a.svg + b.svg); };

// ---- shot 14: taped GUARD close (face 600 px wide), the drop running; COP_S's mouth, moustache and brim edge at the top right
const shot14 = (t = 1.0) => { P.setClock(14 + t); let s = BG(BASEMENT(500, 500, 900));
  const C = put("cop_s", { q: -0.15, e: { brim: 1.0, talk: 0.7 * Math.max(0, Math.sin(t * 7)) }, mode: "basement", poolF: [880, 120, 400] }, 900, 940, -90);
  s += F(clip("c14", 600, 0, 480, 420, C.svg));
  const rew = ease(ramp(t, 1.1, 1.4)), G = put("guard", { q: 0.35, pose: "floor", arms: "cuffed", e: { tape: 1, sweat: cl(t / 1.4), damp: 1, mouth: rew > 0.5 ? "pant" : "tight", turn: 0.35 + 0.15 * rew, hang: 0, breath: Math.sin(t * 6) }, tilt: 4 - 5 * rew, still: false, breathP: 2.2, breathK: 1.6, mode: "basement", poolF: [500, 900, 900] }, 760, 470, 1160);
  return s + F(G.svg); };

// ---- shot 18 (basement cut 1): GUARD flinches; (cut 2, = 18d): GUARD2 at the bench leg, 3/4 BACK, twisting against the cuff
const shot18a = (t = 0.15) => { P.setClock(18 + t); let s = BG(BASEMENT(520, 700, 800)) + B(`<rect x="0" y="1380" width="1080" height="40" fill="#8a8e98" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`);
  const fl = ease(ramp(t, 0, 0.1)), tr = t > 0.1 ? Math.sin(t * 60) * 2 : 0;
  const G = put("guard", { q: 0.45, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, mouth: t > 0.05 && t < 0.15 ? "gasp" : "tight", turn: 0.45 - 0.2 * fl, gaspK: 0.6 }, tilt: 10 * fl, headY: 30 * fl + tr, still: false, mode: "basement", poolF: [520, 700, 600] }, 380, 540, 820);
  return s + F(G.svg); };
const shot18d = (t = 0.3) => { P.setClock(18.6 + t); let s = BG(BASEMENT(700, 600, 800)) + B(`<rect x="250" y="700" width="60" height="760" fill="#5a4630" stroke="${P.INK_PEOPLE}" stroke-width="3"/><rect x="0" y="660" width="560" height="50" fill="#6a5438" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`);
  const pull = Math.sin(Math.PI * cl(t / 0.45)), k = P.kFor("guard2", 250);
  const G = put("guard2", { back: true, pose: "floor", legsOut: true, arms: "cuffed", cuffTo: "leg", pipeX: -0.0, pull, rock: 14 * pull, handK: 0.92, e: { tape: 1, turn: -0.3 - 0.5 * pull, mouth: pull > 0.5 ? "gasp" : "pant" }, tilt: -8 * pull, still: false, mode: "basement", poolF: [700, 600, 700] }, 250, 330, 760);
  return s + F(G.svg); };

// ---- shot 30: over GUARD's taped head (lower right corner); COP_S (left) + COP_T (right) lean INTO the lens (front rule), cropped at the knees
const shot30 = (t = 1.6) => { P.setClock(30 + t); let s = BG(BASEMENT(540, 900, 700));
  const u = ease(ramp(t, 0.4, 1.3)), kT = P.kFor("cop_t", 250), yS = 760 + 120 * (1 - u), yT = 720 + 120 * (1 - u);   // cropped at the knees: the frame's bottom edge is about knee height
  // COP_S: lean 45 into the lens, both gloves on the lower thighs (waist + 0.24 H, x +-0.4 bw), elbows out
  const gS = P.geo("cop_s"), bwS = P.W_.cop_s({}).bw, coS = { q: 0.05, lean: 45 * u, tilt: -10 * u, e: { brim: 1.0, glint: 0.8, talk: 0.5 * u * Math.max(0, Math.sin(t * 8)) }, mode: "basement", poolF: [540, 900, 600] };
  const kn = [[-0.4 * bwS, gS.waist + 0.24 * 742], [0.4 * bwS, gS.waist + 0.24 * 742]];
  const S = put("cop_s", { ...coS, arms: [{ to: kn[0], elbow: [kn[0][0] - 0.55 * bwS, (gS.shY + kn[0][1]) / 2], pose: "palm" }, { to: kn[1], elbow: [kn[1][0] + 0.55 * bwS, (gS.shY + kn[1][1]) / 2], pose: "palm" }] }, 250, 310, yS);
  // COP_T: lean 35, the Maglite at ear height pointed AT the lens (foreshortened: a short barrel + the lit lens disc), the rolls under the other arm
  const T0 = put("cop_t", { q: -0.05, lean: 35 * u, e: { brim: 0.85 }, mode: "basement" }, 250, 780, yT);
  const lamp = T0.cs(1000, yT + 170), under = T0.cs(700, yT + 640);
  const T = put("cop_t", { q: -0.05, lean: 35 * u, e: { brim: 0.85 }, mode: "basement", poolF: [540, 900, 600], held: "", arms: [{ to: under, elbow: [under[0] - 60, under[1] - 120], pose: "grip" }, { to: lamp, elbow: [lamp[0] + 30, lamp[1] + 190], pose: "grip" }] }, 250, 780, yT);
  s += F(S.svg + T.svg) + F(roll(T.sc(...under)[0] - 10, T.sc(...under)[1] - 14, 0.5 * 208 * kT * 1.3, 0.14 / 1.96 * 852 * kT, -14, 1)) + F(T.arms());
  const L = T.sc(...lamp), E = T.sc(lamp[0] + 30, lamp[1] + 190), fd = Math.hypot(L[0] - E[0], L[1] - E[1]), lx = L[0] + (L[0] - E[0]) / fd * 120, ly = L[1] + (L[1] - E[1]) / fd * 120 + 14;   // the lens ON the fist (the fist wraps the barrel behind it)
  s += F(`<g><path d="M${n(lx - 22)},${n(ly + 30)}L${n(lx - 30)},${n(ly - 4)}L${n(lx + 30)},${n(ly - 4)}L${n(lx + 22)},${n(ly + 30)}z" fill="#17161d" stroke="${P.INK_PEOPLE}" stroke-width="3"/><ellipse cx="${n(lx)}" cy="${n(ly - 8)}" rx="44" ry="40" fill="#17161d" stroke="${P.INK_PEOPLE}" stroke-width="3"/><ellipse cx="${n(lx)}" cy="${n(ly - 9)}" rx="33" ry="30" fill="${BF ? "#000" : "#f4f6ff"}"/></g>`);
  if (!BF) s += `<radialGradient id="gl30"><stop offset="0" stop-color="#f4f6ff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#e6eeff" stop-opacity="0.5"/><stop offset="1" stop-color="#e6eeff" stop-opacity="0"/></radialGradient><circle cx="${n(lx)}" cy="${n(ly - 9)}" r="190" fill="url(#gl30)"/>`;
  // GUARD's taped head from behind, its upper quarter in the lower right corner, turning away from the light
  const G = put("guard", { back: true, pose: "floor", arms: "cuffed", e: { tape: 1, turn: 0.4 * ease(ramp(t, 1.2, 1.7)) }, mode: "basement", poolF: [900, 1800, 500] }, 420, 900, 1960);
  return s + F(G.svg); };

// ---- shot 22: the profile walk along the loggia, dark men on pale arches (rim), COP_T checks the watch without breaking step
const shot22 = (t = 0.4) => { P.setClock(48 + t); let s = BG(`<rect width="1080" height="1920" fill="#c9d2e0"/><rect y="1460" width="1080" height="460" fill="#8a94aa"/>`);
  if (!BF) for (let i = 0; i < 4; i++) s += `<path d="M${-60 + i * 330},1460 V720 Q${105 + i * 330},520 ${270 + i * 330},720 V1460" fill="#e8ecf2" stroke="#7a84a0" stroke-width="40"/>`;
  const kt = P.kFor("cop_t", 113), ks = P.kFor("cop_s", 0.87 * 113 * 0.97), gT = P.geo("cop_t"), lift = Math.sin(Math.PI * cl(t / 0.9));
  const T = P.cast("cop_t", { side: 1, walk: (t * 0.75) % 1, k: kt, rim: "#7f97c8", rimW: 3 / kt, rimSide: -1, e: { brim: 0.85 }, nod: 8 * lift, grade: BF ? undefined : { mode: "court" },
    far: { to: [lerp(40, 150, lift), gT.shY + lerp(320, 200, lift)], pose: "grip", slide: lift, watch: "steel" }, near: { to: [lerp(-20, 120, lift), gT.shY + lerp(300, 220, lift)], pose: lift > 0.3 ? "thumb" : "grip", press: 0.5 } });
  const gS = P.geo("cop_s"), rl = P.canvasRoll(0.6 * 852 * 1.0, 0.14 / 1.71 * 742);
  const S = P.cast("cop_s", { side: 1, walk: (t * 0.75 + 0.5) % 1, k: ks, rim: "#7f97c8", rimW: 3 / ks, rimSide: -1, e: { brim: 1.0 }, grade: BF ? undefined : { mode: "court" }, prop: `<g transform="translate(10,${n(gS.shY + 170)}) rotate(-8)">${rl}</g>`, near: { to: [150, gS.shY + 190], elbow: [20, gS.shY + 170], pose: "grip" } });
  s += F(at(S, 280, 1500, ks) + at(T, 690, 1500, kt));
  return s; };

// ---- shot 32: two silhouettes with their rolls on the walk to the car (street-lamp rim), walking LEFT: COP_T first, rolls on his shoulder
const shot32 = (t = 0.3) => { P.setClock(60 + t); let s = BG(`<rect width="1080" height="1920" fill="#2a3452"/><rect y="1500" width="1080" height="420" fill="#1c2236"/>`);
  const kt = 560 / P.castH("cop_t"), ks = 490 / P.castH("cop_s"), gT = P.geo("cop_t"), gS = P.geo("cop_s");
  const rT = `<g transform="translate(-30,${n(gT.shY - 30)}) rotate(6)">${P.canvasRoll(600, 0.14 / 1.96 * 852)}</g><g transform="translate(-10,${n(gT.shY - 48)}) rotate(3)">${P.canvasRoll(600, 0.14 / 1.96 * 852)}</g>`;
  const T = P.cast("cop_t", { side: -1, walk: (t * 0.8) % 1, k: kt, rim: "#e8a860", rimW: 3 / kt, rimSide: 1, e: { brim: 1.0 }, grade: BF ? undefined : { mode: "street" }, propBack: rT, far: { to: [30, gT.shY - 20], elbow: [40, gT.shY + 90], pose: "grip" } });
  const rS = `<g transform="translate(0,${n(gS.shY + 200)}) rotate(-6)">${P.canvasRoll(620, 0.14 / 1.71 * 742)}</g>`;
  const S = P.cast("cop_s", { side: -1, walk: (t * 0.8 + 0.4) % 1, k: ks, rim: "#e8a860", rimW: 3 / ks, rimSide: 1, e: { brim: 1.0 }, grade: BF ? undefined : { mode: "street" }, prop: rS, near: { to: [150, gS.shY + 215], elbow: [10, gS.shY + 190], pose: "grip" } });
  return s + F(at(T, 380, 1560, kt) + at(S, 760, 1560, ks)); };

// ---- shot 33: MORNING stops dead on the bottom step (Maglite at chest height, keys slipping, gasp); GUARD's taped head big lower left, GUARD2 beyond
const shot33 = (t = 0.6) => { P.setClock(33 + t); let s = BG(`<rect width="1080" height="1920" fill="#3a3f66"/>`);
  if (!BF) { for (let i = 0; i < 6; i++) s += `<rect x="${420 + i * 10}" y="${300 + i * 190}" width="${660 - i * 20}" height="190" fill="${i % 2 ? "#5a5a78" : "#666684"}" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`; s += `<rect y="1520" width="1080" height="400" fill="#262a44"/><rect x="560" y="0" width="520" height="300" fill="#fff0d8" opacity="0.6"/>`; }
  const kM = P.kFor("morning", 200), gM = P.geo("morning"), drop = ease(ramp(t, 0.3, 0.6));
  const M = put("morning", { q: 0.5, e: { shock: 0.8, brow: 0.9, mouth: "gasp", look: [-0.3, 0.3] }, arms: [{ to: [-150, gM.shY + 160 + 60 * drop], elbow: [-170, gM.shY + 120], pose: drop > 0.5 ? "open" : "grip" }, { to: [80, gM.shY + 130], elbow: [190, gM.shY + 150], pose: "hold", bar: MAG(110, "#fff0c4") }], mode: "morning", poolF: [700, 600, 700] }, 200, 700, 520);
  s += F(M.svg);
  if (!BF) { const kp = M.sc(-150, gM.shY + 200 + 200 * drop); s += `<g transform="translate(${n(kp[0])},${n(kp[1])}) rotate(${n(30 * drop)})"><ellipse rx="16" ry="18" fill="none" stroke="#c9a44a" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<rect x="${-8 + i * 5}" y="14" width="5" height="26" fill="#b8bcc4" stroke="${P.INK_PEOPLE}" stroke-width="1.5" transform="rotate(${(i - 1.5) * 14})"/>`).join("")}</g>`; }
  const b = put("guard2", { back: true, pose: "floor", legsOut: true, arms: "cuffed", e: { tape: 1, turn: 0.4 }, mode: "basement", poolF: [400, 1300, 500] }, 190, 560, 1380);
  const a = put("guard", { back: true, pose: "floor", arms: "cuffed", cuffTo: "pipe", e: { tape: 1, turn: 0.5 * drop }, mode: "basement", poolF: [300, 1500, 600] }, 350, 280, 1560);
  return s + F(b.svg + a.svg); };

// ---- shot 37: Isabella full length, filling the canvas inside a gold frame (placeholder frame)
const shot37 = (t = 1.6) => { P.setClock(t); const R = P.isabellaRect(), k = 1500 / R.Hc, cx = 540, top = 210; let s = BG(`<rect width="1080" height="1920" fill="#2a1c22"/>`);
  if (!BF) s += `<rect x="${n(cx + R.x0 * k - 60)}" y="${top - 60}" width="${n((R.x1 - R.x0) * k + 120)}" height="${n(R.Hc * k + 120)}" fill="#b08a3a" stroke="${P.INK_PEOPLE}" stroke-width="3"/>`;
  return s + F(at(P.isabella({ k, candle: cl(t / 1.6) }), cx, top - R.y0 * k, k)); };

// ---- shot 2 (black-fill only) + shot 35: the cops at the door; the two shadow figures that become stones
const shot2 = (t = 0.6) => { P.setClock(2 + t); let s = BG(`<rect width="1080" height="1920" fill="#1e2848"/>`);
  const S = put("cop_s", { q: 0.1, walk: 0.3, e: { brim: 1 }, mode: "street", rimC: "#e8a860" }, 135, 460, 1880 - 785 + P.HD.cop_s.hh * 1.13 * P.kFor("cop_s", 135));
  const T = put("cop_t", { q: -0.1, tilt: 4, e: { brim: 1 }, mode: "street", rimC: "#e8a860", arms: ["down", { to: [110, -330], pose: "hold", bar: MAG(108) }] }, 135, 700, 1820 - 900 + P.HD.cop_t.hh * 1.13 * P.kFor("cop_t", 135));
  return s + F(T.svg + S.svg); };
const shot35 = () => { P.setClock(70); let s = BG(`<rect width="1080" height="1920" fill="#3a4a5a"/>`);
  const kt = 900 / P.castH("cop_t"), ks = 785 / P.castH("cop_s");
  const T = at(P.cast("cop_t", { q: 0, k: kt, rim: "#7f97c8", rimW: 3 / kt, rimSide: -1, still: true, arms: [{ to: [-140, -330], pose: "open" }, { to: [140, -330], pose: "open" }] }), 700, 1800, kt);
  const S = at(P.cast("cop_s", { q: 0, k: ks, rim: "#7f97c8", rimW: 3 / ks, rimSide: -1, still: true, arms: [{ to: [-175, -300], pose: "open" }, { to: [175, -300], pose: "open" }] }), 330, 1800, ks);
  return s + F(T + S); };

const ACTING = [["1: the press hand on the buzzer (t 0.45 s)", () => shot1(0.45)], ["5: COP_S over the ledge, GUARD's back", () => shot5()], ["8: GUARD on the wall, cuff closing", () => shot8()], ["10: the lean to the ear", () => shot10()],
  ["12: both guards on the floor", () => shot12()], ["14: taped close-up, the drop", () => shot14()], ["18d: GUARD2 pulling his cuff, 3/4 back", () => shot18d()], ["30: the two lean into the lens", () => shot30()],
  ["22: the profile walk, the watch", () => shot22()], ["32: two silhouettes with rolls", () => shot32()], ["33: MORNING stops on the stairs", () => shot33()], ["37: Isabella, full length", () => shot37()]];
const FLOOR = [["12: both guards on the floor (Q1: GUARD at the pipe)", () => shot12()], ["18d: GUARD2 at the bench leg, 3/4 back", () => shot18d()], ["30: the two lean in, over GUARD's head (Q3)", () => shot30()], ["33: MORNING, the guards on the floor", () => shot33()]];

// ================================================================ 5. IN-SET TEST: GUARD + COP_S in the lobby night and the basement, outside / inside the pool
const insetCell = (mode, inPool) => () => { P.setClock(1.3); const pool = inPool ? [540, 1000, 900] : [540, -2000, 300], hot = mode === "basement" ? "#b07a58" : "#c8a070";
  let s = mode === "basement" ? BASEMENT(pool[0], pool[1], inPool ? 900 : 10) : LOBBY("#3d4a72") + (inPool ? `<radialGradient id="lp" cx="540" cy="1000" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${hot}" stop-opacity="0.7"/><stop offset="1" stop-color="${hot}" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#lp)"/>` : "");
  const G = put("guard", { q: 0.4, mode, poolF: inPool ? pool : null }, 170, 300, 560), C = put("cop_s", { q: -0.4, mode, poolF: inPool ? pool : null, rimC: inPool ? "#e8a860" : "#7f97c8", rimSide: inPool ? 1 : -1 }, 170, 780, 600);
  return s + G.svg + C.svg; };
const INSET = [["lobby night, outside the lamp pool", insetCell("lobby", false)], ["lobby night, inside the lamp pool", insetCell("lobby", true)], ["basement, outside the bulb pool", insetCell("basement", false)], ["basement, inside the bulb pool", insetCell("basement", true)]];

// ================================================================ 6. STRIPS at 12 fps: frame 0 over 0-2.5 s; 8; 10; 14; 18's two basement cuts; 30
const strip = (name, fn, t0, t1) => Array.from({ length: Math.round((t1 - t0) * 12) }, (_, i) => [`${name} ${(t0 + i / 12).toFixed(2)}s`, () => fn(t0 + i / 12), name]);
const STRIPS = [...strip("frame0", shot1, 0, 2.5), ...strip("8", shot8, 0, 1.5), ...strip("10", shot10, 0, 2.0), ...strip("14", shot14, 0, 1.6), ...strip("18 cut1", shot18a, 0, 0.5), ...strip("18 cut2", shot18d, 0, 0.6), ...strip("30", shot30, 0, 2.0)];

// ================================================================ 7. BLACK FILL (every figure black on mid grey): 2, 5, 8, 10, 12, 22, 30, 32, 33, 35
const bf = (fn) => () => { BF = true; try { return fn(); } finally { BF = false; } };
const BLACK = [["2", bf(() => shot2())], ["5", bf(() => shot5())], ["8", bf(() => shot8())], ["10", bf(() => shot10())], ["12", bf(() => shot12())], ["22", bf(() => shot22())], ["30", bf(() => shot30())], ["32", bf(() => shot32())], ["33", bf(() => shot33())], ["35", bf(() => shot35())]];

// ================================================================ 8. v3 COPS (director 3 Dec: real danger, not friendly dads): faces at head 450 + the two cops front / 3/4 / lean, shot 30, the feed card
const V3FACES = [
  ["v3 COP_S front brim 1.0 + glint; COP_T front brim 1.0 + glint; COP_S 3/4 talking; COP_T 3/4 (crook)", faceCell([
    ["cop_s", { brim: 1.0, glint: 0.8 }], ["cop_t", { brim: 1.0, glint: 0.8 }], ["cop_s", { brim: 1.0, glint: 0.8, talk: 0.7 }, { q: 0.55 }], ["cop_t", { brim: 1.0, glint: 0.8, look: [-0.4, 0] }, { q: -0.55 }],
    ["cop_s", { brim: 0.85, glint: 0.6 }], ["cop_t", { brim: 0.85, glint: 0.6 }]])],
  ["v3 style check: COP_S / GUARD, COP_T / GUARD2 (same kit); COP_S + COP_T leaning 35 (chin down)", faceCell([
    ["cop_s", { brim: 1.0, glint: 0.8 }, { q: 0.25 }], ["guard", { mouth: "half", brow: 0.4, lid: 0, look: [0.3, 0] }, { t: 0.4, q: -0.25 }], ["cop_t", { brim: 1.0, glint: 0.8 }, { q: 0.25 }], ["guard2", { lid: 0.42, brow: 0, mouth: "line" }, { q: -0.25 }],
    ["cop_s", { brim: 1.0, glint: 0.8 }, { q: 0, dy: -250, cast: { lean: 35 } }], ["cop_t", { brim: 1.0, glint: 0.8 }, { q: 0, dy: -250, cast: { lean: 35 } }]])],
];
const v3Lean = () => { P.setClock(31.6); let s = BG(BASEMENT(540, 700, 800));
  const one = (who, x, y, lean, hp) => { const g = P.geo(who), bw = P.W_[who]({}).bw, H_ = P.castH(who), kn = [[-0.4 * bw, g.waist + 0.24 * H_], [0.4 * bw, g.waist + 0.24 * H_]];
    return put(who, { q: 0, lean, tilt: who === "cop_s" ? -6 : 4, e: { brim: 1.0, glint: 0.8 }, mode: "basement", poolF: [540, 700, 700], arms: [{ to: kn[0], elbow: [kn[0][0] - 0.55 * bw, (g.shY + kn[0][1]) / 2], pose: "palm" }, { to: kn[1], elbow: [kn[1][0] + 0.55 * bw, (g.shY + kn[1][1]) / 2], pose: "palm" }] }, hp, x, y).svg; };
  return s + F(one("cop_s", 290, 760, 40, 260) + one("cop_t", 800, 700, 35, 250)); };
const feedBig = (t = 0.45) => { P.setClock(t); return `<rect width="1080" height="1920" fill="#2a3050"/>` + P.feedCard(t, { x: 40, y: 560, w: 1000, h: 750 }, {}); };
const V3COPS = [["COP_S front, true 3/4", turnCell("cop_s", ["front", "3/4"])], ["COP_T front, true 3/4", turnCell("cop_t", ["front", "3/4"])], ["both lean 40 / 35 (chin down, shoulders forward)", v3Lean],
  ["5: COP_S over the ledge", () => shot5()], ["30: the two lean into the lens", () => shot30()], ["1: the feed card (shot 1, t 0.45)", () => shot1(0.45)], ["1: the feed card enlarged (t 0.45)", () => feedBig(0.45)], ["1: the feed card enlarged (t 1.25, COP_S head back)", () => feedBig(1.25)]];

export const FRAME0 = [["frame0-people-v2", () => shot1(0)]];
const PARTS = { v3faces: V3FACES, v3cops: V3COPS, turn: TURN, line: LINEUP, faces: FACES, acting: ACTING, floor: FLOOR, inset: INSET, strips: STRIPS, black: BLACK, frame0: FRAME0 };
const SEL = (process.env.GH_PART || "turn,line,faces,acting,floor,inset,strips,black,frame0").split(",");
const CELLS = SEL.flatMap((p) => PARTS[p].map((c) => ({ part: p, label: c[0], fn: c[1], group: c[2] })));
export const PANELS = CELLS;
export const DUR = CELLS.length;
export const TIMELINE = CELLS.map((c, i) => ({ id: `${c.part}-${i}`, at: i, end: i + 1 }));
export function draw(t) { const i = Math.min(CELLS.length - 1, Math.max(0, Math.floor(t + 1e-6))); setInk(1); P.setTime(1.3); return wrap(CELLS[i].fn()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process"), fs = await import("node:fs");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-heist/design/";
  fs.mkdirSync(outDir, { recursive: true });
  const PY = `
import sys, os, re, json, subprocess
from PIL import Image, ImageDraw, ImageFont
part, d, outDir, labels, groups, extra = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), json.loads(sys.argv[5]), json.loads(sys.argv[6])
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
def font(k):
    try: return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", k)
    except Exception: return ImageFont.load_default()
def still(i):
    src = [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith("-%d.00.png" % i) and not f.startswith("fin")][0]
    o = "%s/fin-%d.png" % (d, i)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
ims = [still(i) for i in range(len(labels))]
def grid(ims, labs, W, H, COLS, name, foot=None):
    PAD, LAB = 8, 30
    rows = (len(ims) + COLS - 1) // COLS
    FH = 30 * len(foot) + 16 if foot else 0
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD + FH), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 5), lab[:90], fill=(242, 234, 210), font=font(15))
    if foot:
        y0 = rows * (H + LAB + PAD) + PAD
        for j, line in enumerate(foot): dr.text((PAD + 4, y0 + 6 + 30 * j), line, fill=(242, 234, 210), font=font(17))
    sheet.save("%s/%s" % (outDir, name), quality=88); print("wrote", "%s/%s" % (outDir, name), sheet.size)
def strips(ims, labs, groups, W, H, name):
    PAD, LAB, COLS = 6, 26, 12
    rows, cur, row = [], None, []
    for im, lab, g in zip(ims, labs, groups):
        if g != cur or len(row) == COLS:
            if row: rows.append((cur, row))
            cur, row = g, []
        row.append((im, lab))
    if row: rows.append((cur, row))
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD + 120, len(rows) * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for r, (g, row) in enumerate(rows):
        y = PAD + r * (H + LAB + PAD); dr.text((PAD, y + H // 2), "shot " + g, fill=(242, 234, 210), font=font(16))
        for c, (im, lab) in enumerate(row):
            x = 120 + PAD + c * (W + PAD); sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 2, y + 4), lab.split(" ")[-1], fill=(242, 234, 210), font=font(13))
    sheet.save("%s/%s" % (outDir, name), quality=86); print("wrote", "%s/%s" % (outDir, name), sheet.size)
if part == "turn": grid(ims, labels, 540, 960, 3, "people-v2-turnaround.jpg")
elif part == "line": grid(ims, labels, 360, 640, 2, "people-v2-lineup.jpg", extra)
elif part == "faces": grid(ims, labels, 720, 1280, 3, "people-v2-faces.jpg")
elif part == "acting": grid(ims, labels, 360, 640, 4, "people-v2-acting.jpg")
elif part == "floor": grid(ims, labels, 540, 960, 4, "people-v2-floor.jpg")
elif part == "inset": grid(ims, labels, 540, 960, 4, "people-v2-inset.jpg", extra)
elif part == "black": grid(ims, labels, 360, 640, 5, "people-v2-blackfill.jpg")
elif part == "strips": strips(ims, labels, groups, 180, 320, "people-v2-strips.jpg")
elif part == "v3faces": grid(ims, labels, 720, 1280, 2, "people-v3-faces.jpg")
elif part == "v3cops": grid(ims, labels, 405, 720, 4, "people-v3-cops.jpg")
elif part == "frame0": ims[0].save("%s/frame0-people-v2.jpg" % outDir, quality=90); print("wrote frame0-people-v2.jpg", ims[0].size)
`;
  const M = measure();
  if (SEL.some((x) => !x.startsWith("v3"))) fs.writeFileSync(`${outDir}/people-v2-measure.txt`, M.join("\n") + "\n");
  for (const part of SEL) {
    const dir = `out/gh-people-v2/${part}`, cells = PARTS[part], N = cells.length; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-people-sheet.mjs", `out/gh-people-${part}.mp4`, "--stills", Array.from({ length: N }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, GH_PART: part } }); if (r.status) process.exit(r.status);
    const extra = part === "line" ? M.slice(0, 4) : part === "inset" ? [M[4]] : [];
    const p = spawnSync("python3", ["-I", "-c", PY, part, dir, outDir, JSON.stringify(cells.map((x) => x[0])), JSON.stringify(cells.map((x) => x[2] || "")), JSON.stringify(extra)], { stdio: "inherit" }); if (p.status) process.exit(p.status);
  }
}

// Design self-check sheets for the Gardner heist PEOPLE (spec DESIGN-PEOPLE.md section 7; builder typed it, 3 Dec 2026). Drawn by tools/svg2d/lib/crime-heist-people.mjs.
// Render path = tools/svg2d/render.mjs stills in headless Chromium + the old-cel finish (tools/svg2d/oldcel-finish.mjs) per still, then PIL sheets (labels on the margin only).
//   node storyboards/series/crime/heist/gh-people-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/)
//   GH_PART=chars|faces|acting|frame0 renders those parts only (comma list). Writes people-v1-characters.jpg, -faces.jpg, -acting.jpg, frame0-people-v1.jpg.
// Checks (run from the repo root, the board exports draw(t) + TIMELINE; every cell is one 1 s "shot"):
//   node tools/svg2d/headcheck.mjs storyboards/series/crime/heist/gh-people-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   node tools/svg2d/armcheck.mjs  storyboards/series/crime/heist/gh-people-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   GH_PART picks the cells they walk (default all of chars + faces + acting).
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const BG = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="1700" width="1080" height="220" fill="#ded0b6"/>`;
const at = (s, x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">${s}</g>`;
const floor = (x, y, w = 150) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="14" fill="#5a4a5a" opacity="0.28"/>`;
const NAMES = { cop_s: "COP_S (the shorter, talks)", cop_t: "COP_T (the taller, never talks)", guard: "GUARD (23)", guard2: "GUARD2 (25)", morning: "MORNING (45)" };

// ---- 1. TURNAROUND at head 180 px: front, true 3/4, profile, back (two cells per person: front + 3/4, profile + back); MORNING front + 3/4
const turnCell = (who, views, tag) => () => { const k = P.kFor(who, 180), o = { k, ...(who.startsWith("cop") ? { rim: "#7f97c8", rimW: 3 / k, rimSide: -1 } : {}) }; let s = BG;
  views.forEach((v, i) => { const x = 270 + i * 540, c = v === "front" ? { q: 0 } : v === "3/4" ? { q: 0.7 } : v === "side" ? { side: 1 } : { back: true };
    s += floor(x, 1780, 190) + at(P.cast(who, { ...o, ...c }), x, 1780, k); }); return s; };
const CHARS = [];
for (const who of ["cop_s", "cop_t", "guard", "guard2"]) { CHARS.push([`${NAMES[who]}: front, 3/4`, turnCell(who, ["front", "3/4"])]); CHARS.push([`${NAMES[who]}: profile, back`, turnCell(who, ["side", "back"])]); }
CHARS.push([`${NAMES.morning}: front, 3/4`, turnCell("morning", ["front", "3/4"])]);

// ---- 2. FACES at head 450 px (6 per cell: 2 columns x 3 rows, each 540 x 640)
// a face = the figure's own head on its own neck and collar (so the ponytail, the collar gap and the shoulders are right), the card scaled to head 450 px and clipped to its 540 x 640 cell
const faceAt = (who, e, i, o = {}) => { const k = P.kFor(who, 450) * (o.kk ?? 1), cx = 270 + (i % 2) * 540, y0 = 40 + Math.floor(i / 2) * 640, g = P.geo(who), id = `fc${i}`; P.setTime(o.t ?? 1.3);
  const cy = y0 + 250, oy = cy - g.hc * k;
  return `<clipPath id="${id}"><rect x="${cx - 270}" y="${y0}" width="540" height="620"/></clipPath><g clip-path="url(#${id})">${at(P.cast(who, { q: 0.18, tilt: 0, ...(o.cast || {}), e: { turn: 0.18, ...e }, still: o.still, k }), cx, oy, k)}</g>`; };
const FACES = [];
const faceCell = (list) => () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`; list.forEach(([who, e, o], i) => { s += faceAt(who, e, i, o || {}); }); return s; };
FACES.push(["COP_S brim 0.85 / 1.0 + glint, COP_T brim 0.85 / 1.0 + glint, GUARD half, GUARD fear", faceCell([
  ["cop_s", { brim: 0.85 }], ["cop_s", { brim: 1.0, glint: 0.8 }], ["cop_t", { brim: 0.85 }], ["cop_t", { brim: 1.0, glint: 0.8 }],
  ["guard", { mouth: "half", brow: 0.25, lid: 0.05, look: [0.3, 0] }], ["guard", { mouth: "tight", brow: 1, shock: 0.6, look: [0.7, 0.1] }]])]);
FACES.push(["GUARD taped, taped + sweat, older (35b), GUARD2 sleepy, surprised, taped", faceCell([
  ["guard", { mouth: "tight", tape: 1, brow: 0.5 }], ["guard", { mouth: "tight", tape: 1, sweat: 0.7, beads: 1 }], ["guard", { mouth: "line", lid: 0.35, brow: 0.3 }, { cast: { older: 1 } }],
  ["guard2", { lid: 0.3, brow: 0, mouth: "line" }], ["guard2", { shock: 0.7, brow: 0.8, mouth: "open", lid: 0 }], ["guard2", { tape: 1, mouth: "open" }]])]);
FACES.push(["MORNING puzzled, ISABELLA", () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`; s += faceAt("morning", { brow: 0.6, mouth: "line", look: [0.4, 0.1], shock: 0.2 }, 0); { const R = P.isabellaRect(), k = P.kFor("isabella", 450), g = P.geo("isabella"); P.setTime(1.3); s += clip("isab", 560, 40, 500, 620, at(P.isabella({ k, candle: 0.9 }), 810, 40 + 280 - g.hc * k, k)); } return s; }]);

// ---- 3. ACTING, the film's own poses (DESIGN-PEOPLE.md section 8 rows, one cell each). put() places a figure by its head px and eye-line y; positions of hands are card px -> screen.
const put = (who, o, headPx, x, eyeY) => { const k = P.kFor(who, headPx), g = P.geo(who, o), feet = eyeY - g.hc * k, sc = (cx, cy) => [x + cx * k, feet + cy * k];
  const rim = who.startsWith("cop") && o.rim !== false ? { rim: "#7f97c8", rimW: 3 / k, rimSide: -1 } : {};
  return { k, g, feet, x, sc, svg: at(P.cast(who, { ...rim, k, ...o }), x, feet, k), arms: (oo) => at(P.cast(who, { ...rim, k, ...o, ...oo, part: "arms" }), x, feet, k) }; };
const desk = (y, x0 = 0, x1 = 1080) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="40" fill="#6a5238"/><rect x="${x0}" y="${y + 40}" width="${x1 - x0}" height="700" fill="#4a3a2a"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="6" fill="#8a6c48"/>`;
const SETBG = (c = "#2a3048") => `<rect width="1080" height="1920" fill="${c}"/><rect y="1500" width="1080" height="420" fill="#1c2034"/>`;
const clip = (id, x, y, w, h, inner, extra = "") => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})" ${extra}>${inner}</g>`;
// shot 1: the guard's right forearm + hand from lower right, `thumb` on the buzzer (press 0..1); the monitor with the two fake cops (grey tones, COP_T's moustache crooked at 12 degrees)
const shot1 = (press, slide) => () => { P.setTime(0.1); let s = `<rect width="1080" height="1920" fill="#1a1e30"/><rect y="1180" width="1080" height="740" fill="#262b40"/><rect x="0" y="1170" width="1080" height="14" fill="#3a4058"/>`;
  s += `<rect x="300" y="110" width="500" height="380" rx="20" fill="#0e1018" stroke="#3a4058" stroke-width="8"/>`;
  const mon = put("cop_t", { q: 0, e: { brim: 0.85, mousTilt: 12 } }, 190, 640, 330), ms = put("cop_s", { q: 0, e: { brim: 0.85 } }, 175, 460, 370);
  s += clip("mon", 316, 126, 468, 348, `<rect x="316" y="126" width="468" height="348" fill="#586070"/>` + ms.svg + mon.svg, `style="filter:grayscale(1) contrast(0.85) brightness(1.05)"`);
  const k = 7.6, g = P.geo("guard"), Wc = [0, g.shY + 220], wx = 770, wy = 1640, ang = 150 * Math.PI / 180, hand = 212 * 0.19 * k + 20 * 0.19 * k * press - 30;
  const bx = wx - Math.sin(ang) * -hand * -1, by = wy + Math.cos(ang) * hand;   // the buzzer sits under the thumb tip, along the forearm's line
  s += `<g transform="translate(${n(bx)},${n(by)})"><ellipse cx="0" cy="26" rx="120" ry="64" fill="#10121c"/><ellipse cx="0" cy="0" rx="104" ry="54" fill="#8a1c24" stroke="#14101a" stroke-width="7"/><ellipse cx="-12" cy="-10" rx="56" ry="24" fill="#c23c40" opacity="0.7"/></g>`;
  const A = P.cast("guard", { q: 0, part: "arms", k, arms: [{ to: [16, g.shY + 12], pose: "open" }, { to: Wc, elbow: [120, g.shY + 120], pose: "thumb", press, slide, watch: "leather" }] });
  s += `<g transform="translate(${wx},${wy}) rotate(150) scale(${k}) translate(${-Wc[0]},${-Wc[1]})">${A}</g>`;
  return s; };
const A_SHOT1 = ["shot 1: thumb on the buzzer", shot1(0.9, 1)];
// shot 5: COP_S leans in over the desk (q -0.6, lean 28), GUARD behind it (q 0.6, back 6 degrees), COP_T back by the door, still
const shot5 = () => { P.setTime(2.2); let s = SETBG("#2a3048");
  const T = put("cop_t", { q: 0, e: { brim: 0.85 }, arms: [{ to: [-70, -170], pose: "hold", bar: { d: 30, fill: "#101018" } }, "down"] }, 150, 890, 840), Gd = put("guard", { q: 0.6, lean: -6, e: { mouth: "line", brow: 0.5, look: [-0.7, 0.1] }, breathP: 2.2, breathK: 1.6, dartK: 2, arms: [{ to: [-60, -330], pose: "grip" }, { to: [90, -330], pose: "grip" }] }, 220, 330, 800);
  const deskY = 1180; s += T.svg + Gd.svg + desk(deskY, 0, 1080);
  const co = { q: -0.6, lean: 28, tilt: -12, e: { brim: 1.0, glint: 0.6, mouth: "open" } }, C0 = put("cop_s", co, 240, 800, 780), tgt = [(520 - C0.x) / C0.k, (deskY - 8 - C0.feet) / C0.k];
  const CC = put("cop_s", { ...co, arms: [{ to: tgt, elbow: [tgt[0] + (-120), tgt[1] + (120)], pose: "palm" }, { to: [92, C0.g.waist + 4], elbow: [190, C0.g.shY + 120], pose: "grip" }] }, 240, 800, 780);
  return s + CC.svg; };
// shot 8: GUARD in profile to the wall, head turned back 3/4, cheek on the wall (press), hands behind in loose fists, the cuff closing; COP_T behind (3/4 back, cropped), COP_S's arms low right
const shot8 = () => { P.setTime(15.9); let s = `<rect width="1080" height="1920" fill="#303650"/><rect x="760" width="320" height="1920" fill="#5a4a46"/><rect x="756" width="6" height="1920" fill="#241c20"/>`;
  const k = P.kFor("guard", 300), g = P.geo("guard"), feet = 1000 - g.hc * k, gx = 700;
  const T = put("cop_t", { back: true, q: 0, lean: 10, e: { turn: -0.3, brim: 1.0 }, arms: [{ to: [-30, -330], pose: "palm" }, { to: [60, -150], pose: "grip" }] }, 280, 330, 760);
  s += T.svg;
  const cu = [[-70, g.waist + 30], [-40, g.waist + 44]];
  s += at(P.cast("guard", { side: 1, k, e: { turn: -0.55, press: 1, brow: 1, shock: 0.8, mouth: "o", look: [-0.9, 0.2], brim: 0 }, still: false, breathP: 1.0, breathK: 1.6, nod: 0, near: { to: cu[0], pose: "grip" }, far: { to: cu[1], pose: "grip" }, over: P.cuffRings([cu[0][0] + 6, cu[0][1] - 4], [cu[1][0] - 2, cu[1][1] + 6], 0, 0) }), gx, feet, k);
  const Cs = put("cop_s", { q: -0.4, e: { brim: 1.0 }, arms: [{ to: [-140, -520], pose: "grip" }, { to: [-30, -520], pose: "pinch", close: 0.9 }] }, 250, 460, 1650);
  s += Cs.svg; return s; };
// shot 10: the lean to the ears: GUARD (left) and GUARD2 (right) heads + shoulders, turned to the wall = toward us; COP_S comes down between and behind, a glove on each outer shoulder
const shot10 = () => { P.setTime(3.4); let s = SETBG("#303650");
  const C = put("cop_s", { q: 0, lean: 35, tilt: 0, e: { brim: 1.0, glint: 1, mouth: "tight" }, arms: [{ to: [-230, -420], elbow: [-250, -560], pose: "palm" }, { to: [230, -420], elbow: [250, -560], pose: "palm" }] }, 340, 540, 700);
  const Gd = put("guard", { q: 0.5, tilt: 4, e: { brow: 1, shock: 0.6, look: [-1, 0.1], mouth: "tight", turn: 0.45 }, breathP: 2.2, breathK: 1.6, dartK: 2 }, 300, 270, 1010), G2 = put("guard2", { q: -0.5, tilt: -4, e: { blink: 1, brow: 0.7, mouth: "open", turn: -0.45 } }, 300, 810, 1020);
  s += C.svg + Gd.svg + G2.svg;
  const sh = (E, sd) => E.sc(sd * 110, E.g.shY + 40);
  const L = sh(Gd, -1), R = sh(G2, 1), cs = C.sc(0, 0);
  const glv = (x, y, w, rot) => `<g transform="translate(${n(x)},${n(y)}) rotate(${rot}) scale(${n(w / 168)})">${P.glove("palm", 1)}</g>`;
  return s + glv(L[0] - 30, L[1] + 40, 175, 28) + glv(R[0] + 30, R[1] + 40, 175, -28) + `<!-- ${cs} -->`; };
// shot 12: both guards on the floor, taped, cuffed (GUARD knees up round the pipe, GUARD2 legs out round the bench leg)
const shot12 = () => { P.setTime(5.1); let s = `<rect width="1080" height="1920" fill="#2a2e44"/><rect y="1400" width="1080" height="520" fill="#1c2034"/><rect x="170" y="500" width="34" height="1020" fill="#8a8e98" stroke="#14101a" stroke-width="5"/><rect x="760" y="1160" width="46" height="360" fill="#5a4630" stroke="#14101a" stroke-width="5"/>`;
  const a = put("guard", { q: 0.6, pose: "floor", arms: "cuffed", cuffTo: "pipe", pipeX: -30, pull: 0.2, e: { tape: 1, mouth: "tight", sweat: 0.0, beads: 1, turn: 0.4 }, tilt: 12, still: false, breathP: 2.2, breathK: 1.6 }, 170, 330, 940);
  const b = put("guard2", { q: -0.6, pose: "floor", arms: "cuffed", cuffTo: "leg", pipeX: 20, pull: 0.2, e: { tape: 1, mouth: "open", turn: -0.4 }, tilt: -8 }, 170, 740, 1180);
  return s + a.svg + b.svg; };
// shot 14: taped GUARD close, sweat running; COP_S's mouth, moustache and brim edge at the top right
const shot14 = () => { P.setTime(1.1); let s = SETBG("#2a2e44");
  const C = put("cop_s", { q: 0.1, e: { brim: 1.0, mouth: "line" } }, 640, 900, 140);
  s += clip("c14", 560, 0, 520, 560, C.svg);
  const G = put("guard", { q: 0.35, pose: "floor", arms: "cuffed", e: { tape: 1, sweat: 0.55, beads: 1, mouth: "tight", turn: 0.3, hang: 0 }, tilt: 6, still: false, breathP: 2.2, breathK: 1.6 }, 760, 470, 1250);
  return s + G.svg; };
// shot 18 (basement cut 2): GUARD2 on the floor, 3/4 back, the cuffs toward camera, twisting hard against the chain (pull 1, shoulders rock 14), head swinging to profile
const shot18 = () => { P.setTime(0.4); let s = `<rect width="1080" height="1920" fill="#2a2e44"/><rect y="1350" width="1080" height="570" fill="#1c2034"/><rect x="740" y="900" width="60" height="520" fill="#5a4630" stroke="#14101a" stroke-width="5"/>`;
  const G = put("guard2", { back: true, q: 0, pose: "floor", arms: "cuffed", cuffTo: "leg", pipeX: 0, pull: 1, rock: 14, cuffsShown: true, handK: 0.92, e: { tape: 1, turn: -0.8, mouth: "open" }, tilt: -10, still: false }, 330, 420, 760);
  return s + G.svg; };
// shot 30: low camera: the two cops lean over the guards (COP_S hands on his knees, talks; COP_T flashlight at ear height, a rolled canvas under his other arm)
const shot30 = () => { P.setTime(2.6); let s = SETBG("#232840");
  const gd = put("guard", { q: 0.6, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "tight", turn: 0.5 }, tilt: 10 }, 200, 300, 1420), g2 = put("guard2", { q: -0.6, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "line" } }, 200, 760, 1500);
  const A = put("cop_s", { q: 0.4, lean: 38, tilt: 10, e: { brim: 1.0, glint: 0.8, mouth: "line" }, arms: [{ to: [-70, -240], elbow: [-210, -430], pose: "palm" }, { to: [90, -240], elbow: [210, -430], pose: "palm" }] }, 260, 300, 700);
  const B = put("cop_t", { q: -0.4, lean: 30, tilt: -10, e: { brim: 1.0, mouth: "line" }, arms: [{ to: [-120, -640], elbow: [-230, -480], pose: "hold", bar: { d: 34, fill: "#101018" } }, { to: [60, -380], pose: "grip" }] }, 260, 930, 700);
  s += A.svg + B.svg + gd.svg + g2.svg;
  s += `<g transform="translate(${n(B.x + 80)},${n(B.feet - 480)}) rotate(-80)"><rect x="-190" y="-26" width="380" height="52" rx="26" fill="#c8b890" stroke="#14101a" stroke-width="5"/></g>`;
  return s; };
const n = (v) => Math.round(v * 10) / 10;
// shot 22: the balcony walk (profile, rim), COP_T lifts his left forearm and checks the watch; COP_S behind with the roll under his arm
const shot22 = () => { P.setTime(48.2); let s = `<rect width="1080" height="1920" fill="#c9d2e0"/><rect y="1500" width="1080" height="420" fill="#9aa4b8"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${40 + i * 270},1500 V760 Q${175 + i * 270},560 ${310 + i * 270},760 V1500" fill="#e4e8ef" stroke="#8a93a8" stroke-width="10"/>`;
  const kt = 700 / P.castH("cop_t"), ks = 640 / P.castH("cop_s");
  const S = at(P.cast("cop_s", { side: 1, walk: 0.55, k: ks, rim: "#7f97c8", rimW: 3 / ks, rimSide: -1, near: { to: [60, -380], pose: "grip" }, far: { to: [-50, -380], pose: "grip" } }), 300, 1560, ks);
  const T = at(P.cast("cop_t", { side: 1, walk: 0.05, k: kt, rim: "#7f97c8", rimW: 3 / kt, rimSide: -1, far: { to: [170, P.geo("cop_t").shY + 190], pose: "grip", slide: 1, watch: "steel" }, near: { to: [130, P.geo("cop_t").shY + 200], pose: "thumb", press: 0.5 }, e: { brim: 1.0 }, nod: 8 }), 700, 1590, kt);
  return s + S + T + `<g transform="translate(250,1130) rotate(-12)"><rect x="-120" y="-24" width="330" height="48" rx="24" fill="#d9c8a0" stroke="#14101a" stroke-width="5"/></g>`; };
// shot 32: two silhouettes with their rolls on the walk to the car (street lamp rim)
const shot32 = () => { P.setTime(60); let s = `<rect width="1080" height="1920" fill="#2a3452"/><rect y="1500" width="1080" height="420" fill="#1c2236"/>`;
  const kt = 560 / P.castH("cop_t"), ks = 510 / P.castH("cop_s");
  const T = at(P.cast("cop_t", { side: 1, walk: 0.3, k: kt, rim: "#e8a860", rimW: 3 / kt, rimSide: 1, near: { to: [60, -560], elbow: [150, -520], pose: "grip" }, e: { brim: 1.0 } }), 700, 1560, kt);
  const S = at(P.cast("cop_s", { side: 1, walk: 0.8, k: ks, rim: "#e8a860", rimW: 3 / ks, rimSide: 1, e: { brim: 1.0, turn: 0 } }), 330, 1560, ks);
  return s + S + T + `<g transform="translate(700,1130) rotate(-14)"><rect x="-150" y="-22" width="340" height="44" rx="22" fill="#d9c8a0"/><rect x="-150" y="6" width="340" height="44" rx="22" fill="#cdb98c"/></g><g transform="translate(340,1300) rotate(-6)"><rect x="-170" y="-22" width="380" height="44" rx="22" fill="#d9c8a0"/></g>`; };
// shot 33: MORNING on the stairs, flashlight at chest height, keys slipping; GUARD + GUARD2 taped on the floor low in the foreground
const shot33 = () => { P.setTime(0.6); let s = `<rect width="1080" height="1920" fill="#3a3e58"/>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${200 + i * 20}" y="${760 + i * 150}" width="${700 - i * 40}" height="150" fill="${i % 2 ? "#4a4c66" : "#565874"}" stroke="#14101a" stroke-width="4"/>`;
  s += `<rect y="1500" width="1080" height="420" fill="#262a40"/>`;
  const M = put("morning", { q: 0.5, e: { shock: 0.8, brow: 0.9, mouth: "open", look: [0.4, 0.3] }, arms: [{ to: [-170, -380], elbow: [-170, -480], pose: "open" }, { to: [150, -520], elbow: [180, -420], pose: "hold", bar: { d: 34, fill: "#101018" } }] }, 240, 540, 560);
  const a = put("guard", { back: true, q: 0, pose: "floor", arms: "cuffed", cuffsShown: true, cuffTo: "pipe", e: { tape: 1, turn: -0.5, mouth: "open" } }, 200, 250, 1620), b = put("guard2", { q: -0.6, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "open" } }, 200, 820, 1700);
  return s + M.svg + a.svg + b.svg; };
export const ACTING = [A_SHOT1, ["shot 5: COP_S leans on the desk", shot5], ["shot 8: GUARD on the wall, cuffs closing", shot8], ["shot 10: the lean to the ears", shot10], ["shot 12: both guards on the floor", shot12], ["shot 14: taped close-up", shot14], ["shot 18: GUARD2 pulling his cuff", shot18], ["shot 30: the two lean over the guards", shot30], ["shot 22: the balcony walk with the watch", shot22], ["shot 32: two silhouettes with rolls", shot32], ["shot 33: MORNING on the stairs", shot33]];
// ---- frame 0: shot 1, the guard's hand on the buzzer over a plain dark placeholder (hover at t 0: no press yet, the cuff still over the wrist)
export const FRAME0 = [["frame0-people", () => { P.setTime(0); return shot1(0, 0)(); }]];

const PARTS = { chars: CHARS, faces: FACES, acting: ACTING, frame0: FRAME0 };
const SEL = (process.env.GH_PART || "chars,faces,acting").split(",");
const CELLS = SEL.flatMap((p) => PARTS[p].map((c) => ({ part: p, label: c[0], fn: c[1] })));
export const PANELS = CELLS;
export const DUR = CELLS.length;
// TIMELINE for headcheck / armcheck: every cell is a 1 s shot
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
part, d, outDir, labels = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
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
def grid(ims, labs, W, H, COLS, name):
    PAD, LAB = 8, 30
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 5), lab[:70], fill=(242, 234, 210), font=font(15))
    sheet.save("%s/%s" % (outDir, name), quality=88); print("wrote", "%s/%s" % (outDir, name), sheet.size)
if part == "chars": grid(ims, labels, 540, 960, 3, "people-v1-characters.jpg")
elif part == "faces": grid(ims, labels, 720, 1280, 3, "people-v1-faces.jpg")
elif part == "acting": grid(ims, labels, 360, 640, 4, "people-v1-acting.jpg")
elif part == "frame0": ims[0].save("%s/frame0-people-v1.jpg" % outDir, quality=90); print("wrote frame0-people-v1.jpg", ims[0].size)
`;
  for (const part of SEL) {
    const dir = `out/gh-people/${part}`, cells = PARTS[part], n = cells.length; fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-people-sheet.mjs", `out/gh-people-${part}.mp4`, "--stills", Array.from({ length: n }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, GH_PART: part } }); if (r.status) process.exit(r.status);
    const p = spawnSync("python3", ["-I", "-c", PY, part, dir, outDir, JSON.stringify(cells.map((x) => x[0]))], { stdio: "inherit" }); if (p.status) process.exit(p.status);
  }
}

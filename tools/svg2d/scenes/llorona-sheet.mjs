// Design sheet v2 for lib/legend-llorona.mjs (LL): La Llorona, "the baby monitor". One still per design (t = index + 0.5).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/llorona-sheet.mjs out/llorona/sheet/sheet.mp4 --stills $(seq -s, 0.5 1 20.5) --dir out/llorona/sheet
//   cd out/llorona/sheet && montage $(ls sheet-*.png | sort -t- -k2 -n) -tile 7x3 -geometry 320x569+4+4 -background '#111' -quality 84 ../design-sheet-v2.jpg
// 0 FRAME 0: the monitor in my hand; on its screen she is bent over the crib, Mateo under her hair, a drop falls
// 1 the night-vision states (empty / prints / step in / bent / head tilts) + the parent unit at sound level 3
// 2 L02/L19 the NV push-in: her head turned toward the lens, a glint in the gap of her hair
// 3 L03 warm day: me holding Mateo by the tree, Mom (cardigan) watching · 4 L04 Mom at the front door, pointing back
// 5 L06 the back yard at dusk, the dry wash · 6 L07 memory: little me in bed, Mom on its edge (painted)
// 7 L08 painted memory: María and her boys watch the man ride away · 8 L10 the wash running in the rain, her walking it
// 9 L13 me on the couch at night, the monitor on the arm · 10 L15 my face in the monitor's green glow
// 11 L21 running down the hall, the monitor swinging · 12 L22 water seeping under his door · 13 L24 the nursery wide
// 14 L26 the handprint stopping at the rosary · 15 L26 her real hand sliding back from the beads
// 16 L27 dawn: Mom lowers the rosary over my head · 17 L31 the last shot: the glow dies, the power light stays
// 18 La Llorona poses: stand / step / bend / walk · 19 cast line-up · 20 L14 the speaker grille, the bars barely lit
import * as L from "../lib/legend.mjs";
import * as LL from "../lib/legend-llorona.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 21;
const { lerp, clamp, blinkAmt } = L;
const svg = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LL.defs()}${b}${grade ? LL.grade() : ""}${LL.vignette()}</svg>`;
const NU = LL.NURSERY, LV = LL.LIVING;
// a sub-picture (a full 1080x1920 drawing) scaled into a box
const box = (x, y, w, h, inner, vbw = W, vbh = H) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vbw} ${vbh}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${inner}</svg>`;
const bokeh = () => [[90, 120, 34], [250, 60, 26], [880, 90, 30], [1010, 210, 22], [700, 40, 20], [160, 260, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${["#ffb347", "#ff7a5a", "#ffd27a"][i % 3]}" opacity="0.25" filter="url(#lblur)"/>`).join("");

export function draw(t) {
  L.resetIds(); LL.resetIds();
  const k = Math.floor(t + 1e-6), u = t - k;
  let body = "";
  if (k === 0 || k === 2) {  // FRAME 0 / the NV push-in, on the parent unit in my hand
    LL.mood("night"); const c = LL.LIVTV.cam.pov, s = LL.livingTV(c, t, { tree: 1, hall: 1 });
    const scr = k === 0 ? LL.nvScreen(t, { state: "bend", drop: u }) : LL.nvScreen(t, { state: "close", u });
    const pu = LL.parentUnit(552, 830, 86 + u * 2, { screen: scr, on: 1, bars: k === 0 ? 1.4 : 3.2, rot: -3.5, glow: 1, dim: 1 });
    body = s.back + `<rect width="${W}" height="${H}" fill="#000" opacity="0.45"/>` + bokeh() + pu.svg;
  } else if (k === 1) {     // the NV states + the parent unit
    LL.mood("night");
    const states = [["empty", 1], ["prints", 1], ["step", 0.6], ["bend", 1], ["tilt", 1]];
    body = `<rect width="${W}" height="${H}" fill="#0a0c10"/>`;
    states.forEach(([st, uu], i) => { const col = i % 2, row = Math.floor(i / 2), x = 30 + col * 520, y = 30 + row * 640; body += `<rect x="${x - 6}" y="${y - 6}" width="${492}" height="${612}" rx="10" fill="#1a1c1e"/>` + box(x, y, 480, 600, LL.nvScreen(t, { state: st, u: uu }), LL.NV_W, LL.NV_H); });
    body += LL.parentUnit(810, 1560, 26, { screen: LL.nvScreen(t, { state: "bend" }), bars: 3, rot: 4, hand: 0 }).svg;
  } else if (k === 3) {     // L03 warm day by the tree
    LL.mood("day"); const c = { x: -0.35, y: 1.3, z: 1.2, h0: 1000 }, s = LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 });
    const m = LL.me(c, { X: -0.45, Z: 3.9, dir: 1, hold: "baby", hands: { near: [12, -112], far: [8, -120] }, smile: 0.7, look: 0.2, tilt: -5, blink: blinkAmt(t, [0.3]) }, t);
    const mo = LL.mom(c, { X: 0.55, Z: 4.25, dir: -1, soft: 1, worry: 0.55, smile: 0.4, look: 0.6, hands: { near: [10, -98], far: [14, -96] } }, t);
    body = s.back + mo.svg + m.svg + s.front;
  } else if (k === 4) {     // L04 Mom at the door: upright, half turned, pointing straight back down the hall
    LL.mood("night", "day", 0.35); const c = LL.FRONT.cam.door, s = LL.frontDoor(c, t, { open: 0.85, car: 1 });
    const dp = L.P(c, 0, 0, LL.FRONT.z), sweep = lerp(-0.35, 0.25, u), a0 = L.P(c, -0.4, 0.05, LL.FRONT.z), a1 = L.P(c, 0.4, 0.05, LL.FRONT.z), b0 = L.P(c, -0.4 + sweep - 0.6, 0.003, 1.6), b1 = L.P(c, 0.4 + sweep + 0.6, 0.003, 1.6);
    const beam = `<path d="M${a0.x},${a0.y} L${a1.x},${a1.y} L${b1.x},${b1.y} L${b0.x},${b0.y} Z" fill="#fff4d8" opacity="0.13" filter="url(#lblur8)" style="mix-blend-mode:screen"/>`;
    body = s.back + beam + LL.mom(c, { ...LL.FRONT.mom, dir: -1, point: 1, hands: { near: [-56, -124] }, talk: 0.6, worry: 0.8, look: -0.6, tilt: -4 }, t).svg + s.front;
  } else if (k === 5) {     // L06 the back yard at dusk, the dry wash
    LL.mood("dusk"); const c = { x: 0.3, y: 2.1, z: 6.0, h0: 640 }, s = LL.yard(c, t, { water: 0, rain: 0 });
    body = s.back + s.wash + s.ground + LL.me(c, { X: 0.35, Z: 8.3, dir: 1, away: 1, view: 0 }, t).svg + s.props;
  } else if (k === 6) {     // L07 memory: little me in bed, Mom sitting on its edge
    LL.mood("memory"); const c = { x: 0.85, y: 1.05, z: 1.5, h0: 980, f: 1150 }, s = LL.nursery(c, t, { kid: 1, open: 0, rain: 0, heater: 0, nightlight: 1, look: -0.5, worry: 0.5 });
    body = LL.paint(s.back + LL.mom(c, { X: 0.25, Z: 3.22, dir: 1, soft: 1, sit: 1, talk: 0.3, worry: 0.3, smile: 0.3, look: 0.4, tilt: 6 }, t).svg + s.front, 1);
  } else if (k === 7) {     // L08 painted memory: María and her boys watch him ride away with the bride
    LL.mood("memory"); const c = LL.RIVER.cam.wide, s = LL.river(c, t);
    const r = LL.rider(c, { ...LL.RIVER.rider, dir: 1, walk: t, size: 1 }, t).svg;
    body = LL.paint(s.back + r + LL.boy(c, { X: -1.05, Z: 3.1, hat: 1 }, t).svg + LL.maria(c, { ...LL.RIVER.maria }, t).svg + LL.boy(c, { X: -0.12, Z: 2.9, size: 0.85 }, t).svg + s.front, 2);
  } else if (k === 8) {     // L10 the wash running in the rain: her white figure walking the water, solid to the water line
    LL.mood("night"); const c = { x: -1.0, y: 1.1, z: 9.0, h0: 20, f: 2600 }, s = LL.yard(c, t, { water: 1, rain: 1, night: 1 });
    const hz = { X: lerp(-1.25, -1.0, u), Y: -LL.YARD.depth, Z: LL.YARD.her.Z }, her = LL.llorona(c, { ...hz, dir: 1, pose: "walk", walk: lerp(0, 0.3, u), glow: 1, groundY: 0 }, t).svg;
    const wy = L.P(c, hz.X, -LL.YARD.depth + 1.05 * 0.72, hz.Z).y, cid = "rf" + Math.floor(t * 100);
    const refl = `<clipPath id="${cid}"><rect x="0" y="${wy}" width="${W}" height="${H - wy}"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(0,${2 * wy}) scale(1,-1)" opacity="0.28">${her}</g>` + [0, 1, 2, 3].map((i) => `<path d="M${200 + i * 40},${wy + 20 + i * 26} q${200 - i * 30},-6 ${400 - i * 60},0" stroke="#dfeaff" stroke-width="2" fill="none" opacity="0.35"/>`).join("") + `</g>`;
    body = s.back + her + s.wash + refl + s.ground + s.props;
  } else if (k === 9) {     // L13 me on the couch at night, the monitor on the arm
    LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 1, nvState: "empty", bars: 0.4 });
    const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.9, lookY: 0.3, worry: 0.2, glow: { x: 14, y: -150, a: 0.5 }, hands: { far: [36, -64], near: [16, -60] } }, t);
    body = s.back + m.svg + s.front;
  } else if (k === 10 || k === 17) {  // L15 my face in the monitor's green glow / L31 the glow dies, the power light stays
    LL.mood("night"); const on = k === 10 ? 1 : 0, c = { x: 0.12, y: 1.22, z: 3.72, h0: 760 }, s = LL.living(c, t, { tree: 0.55, rain: 1, monitor: 0, monitorOnArm: 0 });
    const m = LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.2, lookY: 0.7, worry: 0.9, shock: on ? 0.1 : 0.3, glow: on ? { x: 9, y: -140, r: 26, a: 0.95, under: 1 } : { x: 9, y: -140, r: 20, a: 0.08 }, eyeGlint: on ? { col: "#9dffb8" } : { kind: "dots" }, hands: { far: [30, -68], near: [20, -70] } }, t);
    const ub = LL.unitBack(m.face.x + 200, m.face.y + 720, 25, { on, power: 1, rot: -16 });
    body = s.back + `<rect width="${W}" height="${H}" fill="#020308" opacity="${on ? 0.4 : 0.55}"/>` + m.svg + s.front + ub;
  } else if (k === 11) {    // L21 running down the hall, the monitor swinging in my hand, its bars dropping
    LL.mood("night"); const c = LL.HALL.cam.run, s = LL.hall(c, t, { under: 1, water: 0.25 });
    const Z = 2.1 + u * 0.6, m = LL.me(c, { X: 0.05, Z, dir: 1, view: 0, away: 1, run: Z, lean: 6, hold: "monitor", bars: lerp(4, 1.5, u), hands: { near: [-27, -100 + 7 * Math.sin(Z / (LL.STRIDE.me * 1.55) * Math.PI * 2)] } }, t);
    const gp = L.P(c, 0.05, 0.002, Z + 0.4);
    body = s.back + LL.pool(gp.x, gp.y, [gp.s * 0.8, gp.s * 0.5], LL.LIGHT.monitor, [0.06, 0.08], 4, 0.3) + m.svg + s.front;
  } else if (k === 12) {    // L22 water seeping under his door
    LL.mood("night"); const c = LL.HALL.cam.door, s = LL.hall(c, t, { under: 1, water: 0.7 + u * 0.2 });
    body = s.back + s.front;
  } else if (k === 13) {    // L24 the nursery: sash up, curtain soaked and blowing in, puddle, footprints, Mateo asleep
    LL.mood("night"); const c = NU.cam.wide, s = LL.nursery(c, t, { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1, hand: 1, prints: 1, heater: 1, nightlight: 1, hallLight: 1 });
    body = s.back + s.front;
  } else if (k === 14 || k === 15) {  // L26 the handprint stops at the rosary / her real hand sliding back from it
    LL.mood("night"); const c = NU.cam.hand, s = LL.nursery(c, t, { open: 1, wet: 1, rain: 1, hand: 1, puddle: 1, prints: 1, hallLight: 0.9, rosaryWarm: 1, rosaryK: 1.2, herHand: k === 15 ? { back: 0.04 + 0.05 * u } : null });
    body = s.back + s.front;
  } else if (k === 16) {    // L27 grey dawn: Mom lowers the rosary over my bowed head; I sit against the crib holding Mateo
    LL.mood("dawn"); const c = { x: 0.1, y: 1.1, z: 1.6, h0: 900 }, s = LL.nursery(c, t, { open: 0, wet: 0.6, dawn: 1, prints: 0.3, puddle: 0.6, heater: 0, nightlight: 0, rosary: 0, baby: 0 });
    const m = LL.me(c, { X: 0.16, Z: 3.5, dir: 1, floorSit: 1, hold: "cradle", hands: { near: [24, -24], far: [8, -40] }, worry: 0.6, look: 0.5, lookY: 0.7, tilt: 14, blink: 0.6 }, t);
    const mo = LL.mom(c, { X: -0.32, Z: 3.22, dir: 1, coat: 1, rosary: 1, lean: 8, hands: { near: [44, lerp(-112, -104, u)], far: [50, lerp(-114, -106, u)] }, worry: 0.9, look: 0.5, lookY: 0.6, tilt: 10 }, t);
    body = s.back + s.front + m.svg + mo.svg;
  } else if (k === 18) {    // La Llorona: stand / step / bend / walk
    LL.mood("night");
    body = `<rect width="${W}" height="${H}" fill="#0c1220"/>` + [0, 1].map((r) => `<rect x="0" y="${r * 960 + 0.5 * L.P({ x: 0, y: 0.95, z: -0.4, h0: 960 }, 0, 0, 1.3).y}" width="${W}" height="${960 - 0.5 * L.P({ x: 0, y: 0.95, z: -0.4, h0: 960 }, 0, 0, 1.3).y}" fill="#162030"/>`).join("");
    const cell = (i, st) => { const x = (i % 2) * 540, y = Math.floor(i / 2) * 960, c = { x: 0, y: 0.95, z: -0.4, h0: 960 }; return box(x, y, 540, 960, LL.llorona(c, { X: 0, Z: 1.3, ...st }, t).svg, 1080, 1920); };
    body += cell(0, { pose: "stand", dir: 1 }) + cell(1, { pose: "step", u: 0.7, dir: 1 }) + cell(2, { pose: "bend", u: 1, dir: 1, tilt: 0.6 }) + cell(3, { pose: "walk", walk: 0.35, dir: -1 });
  } else if (k === 19) {    // cast line-up (heights true to each other)
    LL.mood("day"); const c = { x: 0.2, y: 1.0, z: -1.5, h0: 900 };
    body = `<rect width="${W}" height="${H}" fill="#efe4d0"/><rect y="${L.P(c, 0, 0, 2).y}" width="${W}" height="${H}" fill="#d8c8ae"/>`;
    body += LL.llorona(c, { X: -0.92, Z: 2, dir: 1, pose: "stand", glow: 0.4, drip: 1 }, t).svg + LL.me(c, { X: -0.38, Z: 2, dir: 1, hold: "baby", hands: { near: [12, -112], far: [8, -120] }, smile: 0.4 }, t).svg + LL.mom(c, { X: 0.12, Z: 2, dir: -1, talk: 0, worry: 0.4, smile: 0.3 }, t).svg +
      LL.mom(c, { X: 0.6, Z: 2, dir: -1, soft: 1, worry: 0.2, smile: 0.5 }, t).svg + LL.maria(c, { X: 1.06, Z: 2 }, t).svg + LL.boy(c, { X: 1.36, Z: 1.95, hat: 1 }, t).svg;
    const lp = L.P(c, 0.95, 0.15, 1.4); body += `<rect x="${lp.x - 70}" y="${lp.y - 10}" width="190" height="130" rx="14" fill="#f4f0e8" stroke="#1a1328" stroke-width="2"/>` + LL.littleMe(lp.x + 25, lp.y + 60, 3.2, { look: 0.3, worry: 0.3 });
  } else {                  // 20 L14 the speaker grille, close; the bars barely lit
    LL.mood("night"); const c = LV.cam.couch, s = LL.living(c, t, { tree: 1, rain: 1, monitor: 0, monitorOnArm: 0 });
    body = s.back + `<rect width="${W}" height="${H}" fill="#000" opacity="0.55"/>` + LL.parentUnit(560, -260, 190, { screen: LL.nvScreen(t, { state: "empty" }), bars: 0.6 + 0.25 * Math.sin(t * 9), rot: -6, hand: 0 }).svg;
  }
  return svg(body, k !== 1);
}

// SomeOnesCrime ep 1, Hinterkaifeck (Bavaria 1922): episode design in the old-cel look (Opus design, 29 Nov 2026).
// Cast, props, sets and the night grade. Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D). Board:
// storyboards/series/crime/hinterkaifeck/. Rules: never show the crime, never show the killer (only his eye, his prints,
// his hollow in the hay), the two children only as small figures in warm scenes, never near-black (one bright thing).
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, masonry, grain, eye, teeth, hand, glint, shadowPoly, setInk } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, fillP, h2, cen, vsub, vdot, vnorm, vadd, toneL, face3, line3, card } from "./oldcel3d.mjs";
export { mkCam };
PAL.ink = "#2a1a14";   // Fable MUST 5: warmer, browner ink for this episode (mutates the shared palette in this process only)
const PI = Math.PI, rect = (x, y, w, h) => pp(x, y, x + w, y, x + w, y + h, x, y + h);

// ================================================================ colour script
// Day/dawn = pale lilac snow world (cold, quiet). Night = indigo multiply over the same colours with warm holes where a
// lantern burns (the lantern is always the brightest thing). Interiors = amber. Never pure black: darkest = HK.nightD.
export const HK = {
  night: "#2b3147", nightD: "#1b2440", snow: "#f1f0f8", snowS: "#b4c0da", snowD: "#8fa3c4", lampWood: "#b8834a", halo: "#f2a03d",
  lamp: "#ffd98a", lampHot: "#fff4cf", lampD: "#f2a03d", plaster: "#d9d2bf", plasterS: "#b9b2dc",
  timber: "#84523a", timberD: "#5e3729", plank: "#b07a52", plankD: "#8a5a3e", hay: "#e9bb55", hayS: "#c78a3c", hayD: "#9c6534",
  felt: "#52403e", wool: "#7b7c9c", woolD: "#5c5d80", widow: "#3b3350", widowS: "#2c2640", loden: "#5f7a5a", lodenS: "#4a5f48",
  forest: "#26384a", forestD: "#1e2c3c", skyDawn: "#cfd3e6", skyDawnLo: "#f1dcc6", skyNight: "#1b2440", skyNightLo: "#2b3a58",
  tile: "#5f8f7a", tileS: "#466e5e", bedA: "#5873dc", iron: "#4b4660", paper: "#f2ead2",
};

// ================================================================ night grade + light
// One overlay for the whole frame: indigo multiply everywhere except soft holes at the lights, then a warm screen glow.
// lights: [{ x, y, r, k }] in screen px (k = strength 0..1). amt: how dark the night is (0 day .. 1 deep night).
export function nightGrade(lights = [], amt = 0.85, id = "ng") {
  // Fable MUST 4: no airbrush. Light = 3 hard-edged flat rings per lamp (pool, mid ring, edge), slightly hand-cut.
  let mask = `<mask id="${id}m"><rect width="1080" height="1920" fill="#fff"/>`, glow = "";
  lights.forEach((L, i) => {
    const k = L.k ?? 1, sd = 9100 + i * 7;
    [[1.0, 0.35], [0.66, 0.65], [0.38, 1]].forEach(([rr, o], j) => { mask += shape(ell(L.x, L.y, L.r * rr, L.r * rr * 0.92, 18), "#000", { seed: sd + j, jit: L.r * 0.025, line: false }).replace("/>", ` opacity="${n(o * k)}"/>`); });
    glow += shape(ell(L.x, L.y, L.r * 0.38, L.r * 0.35, 14), HK.halo, { seed: sd + 5, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(0.3 * k)}" style="mix-blend-mode:soft-light"/>`);
  });
  mask += `</mask>`;
  const col = mix("#ffffff", "#56607a", clamp(amt));
  return `<defs>${mask}</defs><rect width="1080" height="1920" fill="${col}" mask="url(#${id}m)" style="mix-blend-mode:multiply"/>` + glow;
}

// ================================================================ props
// storm lantern, hung from its ring at (0,0); about 190 px tall. lit 0..1, flick = flame wobble phase
export function lantern(o = {}) {
  const { lit = 1, flick = 0, seed = 3100 } = o; let s = "";
  s += ink(pp(-34, 70, -46, 18, -20, -2, 0, 0, 20, -2, 46, 18, 34, 70), { seed, w: 3.4 });   // wire bail
  s += shape(pp(-30, 48, -14, 30, 14, 30, 30, 48, 38, 66, -38, 66), HK.iron, { seed: seed + 1, w: 3.2 }) + shape(ell(0, 28, 9, 6, 6), HK.iron, { seed: seed + 2, w: 2.6 });
  const glass = pp(-36, 70, -50, 110, -52, 140, -42, 172, 42, 172, 52, 140, 50, 110, 36, 70);
  s += shape(glass, lit ? mix(HK.lamp, "#ffffff", 0.25 * lit) : "#c9c3dc", { seed: seed + 3, w: 3.2 });
  if (lit) { const fl = 1 + 0.12 * Math.sin(flick * 23) + 0.06 * Math.sin(flick * 41); s += shape(pp(0, 158 - 40 * fl, -12, 140, -9, 156, 0, 162, 9, 156, 12, 140), HK.lampHot, { seed: seed + 4, line: false }) + shape(pp(0, 150 - 22 * fl, -6, 146, 0, 158, 6, 146), "#ffffff", { line: false }) + glint(-26, 104, 12); }
  for (const x of [-30, 0, 30]) s += ink(pp(x * 0.8, 70, x * 1.3, 120, x, 172), { seed: seed + 6 + x, w: 3 });
  s += shape(pp(-50, 172, 50, 172, 56, 196, -56, 196), HK.iron, { seed: seed + 9, w: 3.4 }) + dashRow(pp(-48, 184, 48, 184), { seed: seed + 10, gap: 14, len: 6, col: PAL.cream, op: 0.7 });
  return s;
}
// the eye in the gap: the one sight of the man in the attic. Centre (0,0), r = eye radius (design px).
export function atticEye(o = {}) {
  const { r = 60, look = [0.05, 0.75], blink = 0, lid = 0.28, seed = 3200, lamp = 1 } = o; let s = "";
  const sk = mix(PAL.skinS, HK.lampD, 0.35 * lamp);
  s += `<linearGradient id="eyesk${seed}" x1="0" x2="1"><stop offset="0" stop-color="${HK.nightD}"/><stop offset="0.3" stop-color="${sk}"/><stop offset="0.7" stop-color="${sk}"/><stop offset="1" stop-color="${HK.nightD}"/></linearGradient><rect x="${-r * 3.4}" y="${-r * 1.4}" width="${r * 6.8}" height="${r * 2.8}" fill="url(#eyesk${seed})"/>`;   // skin in the slit, lost in the dark at both ends
  s += shape(pp(-r * 1.7, r * 0.35, r * 1.7, r * 0.4, r * 1.9, r * 1.4, -r * 1.9, r * 1.4), mix(sk, "#ffe0a8", 0.3 * lamp), { line: false });   // under-lit cheek
  s += eye(0, 0, r, { look, lid, blink, seed: seed + 1, skin: shade(sk, 0.2), white: mix(PAL.lilac, "#fff2da", 0.4 * lamp), bags: 2 });
  if (!blink) s += shape(ell(r * 0.22 + look[0] * r * 0.5, r * 0.05 + look[1] * r * 0.25, r * 0.07, r * 0.06, 6), "#fff6de", { line: false });  // the lantern caught in the eye
  s += ink(pp(-r * 1.6, -r * 0.55, -r * 0.6, -r * 0.95, r * 0.5, -r * 0.9, r * 1.5, -r * 0.5), { seed: seed + 3, w: r * 0.1 + 3 });          // brow hair, just a few
  s += ticks(-r * 1.6, -r * 1.0, r * 3.2, r * 0.3, 16, { seed: seed + 4, len: r * 0.22, ang: -0.4, angVar: 0.3, col: PAL.ink, op: 0.9 });
  return s;
}
// boot print in snow, toe up (-y), design px, about 70 x 170
export function bootPrint(o = {}) { const { seed = 3300, col = HK.snowD, left = 1 } = o; return shape(pp(-26, -70, -10, -84, 16, -80, 30, -56, 26, -10, 18, 30, 24, 60, 8, 82, -14, 80, -22, 56, -20, 20, -32, -20), col, { seed, jit: 2, w: 2.4 }) + ink(pp(-18, 8 * left, 18, 4 * left), { seed: seed + 1, w: 2.4, col: PAL.red, op: 0.6 }) + ticks(-20, -70, 40, 140, 6, { seed: seed + 2, len: 9, col: shade(col, 0.4) }); }
export function newspaper(o = {}) {   // folded paper lying flat-ish, (0,0) centre, ~360 x 250. No letters: squiggle columns only.
  const { seed = 3400, wet = 0 } = o; let s = "";
  s += poly(pp(-180, -110, 170, -128, 186, 112, -168, 126), mix(HK.paper, HK.snowS, wet * 0.4), { seed, w: 4.4 });
  s += poly(pp(-180, -110, -10, -118, 0, 122, -168, 126), mix(HK.paper, "#c9cbd8", 0.5), { seed: seed + 1, w: 3.4 }) + poly(pp(150, 116, 186, 112, 178, 70), shade(HK.paper, 0.25), { seed: seed + 7, w: 2.6 });   // folded broadsheet, one dog-ear
  s += poly(pp(-150, -92, -30, -96, -28, -64, -148, -60), "#6c6a72", { seed: seed + 2, w: 2.2 }) + poly(pp(20, -96, 150, -100, 151, -88, 21, -84), "#8a8890", { seed: seed + 8, w: 2 });   // masthead bars (no lettering)
  for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) { const x0 = c ? 22 : -150, y = -40 + i * 24 + (c ? -40 : 0); if (y < 100) s += fine(pp(x0, y, x0 + 50, y + 2, x0 + 120 * (0.7 + 0.3 * h2(i, c)), y), { seed: seed + 10 + c * 9 + i, w: 2.4, col: PAL.ink, op: 0.55 }); }
  s += shape(pp(30, -100, 150, -104, 152, -50, 32, -46), mix(HK.wool, HK.paper, 0.4), { seed: seed + 30, w: 2.2 });   // one photo block
  return s;
}
export function suitcase(o = {}) {   // carried by the handle at (0,0); about 300 x 220
  const { seed = 3500 } = o; let s = "";
  s += tube(pp(-40, 24, -36, -8, 36, -8, 40, 24), [16, 16, 16, 16], HK.timberD, { seed, w: 3 });
  s += shape(pp(-150, 24, 150, 24, 158, 230, -158, 230), mix(HK.timber, PAL.rust, 0.3), { seed: seed + 1, jit: 2, w: 3.8 });
  s += shape(pp(60, 24, 150, 24, 158, 230, 70, 230), shade(mix(HK.timber, PAL.rust, 0.3), 0.35), { line: false });
  for (const x of [-100, 100]) s += shape(rect(x - 12, 24, 24, 206), HK.timberD, { seed: seed + 2 + x, w: 2.6 });
  for (const x of [-40, 40]) s += shape(rect(x - 10, 30, 20, 18), PAL.gold, { seed: seed + 6 + x, w: 2.2 });
  return s + dashRow(pp(-150, 120, 150, 120), { seed: seed + 9, gap: 16, len: 7 }) + crack(-130, 60, 40, 0.6, { seed: seed + 11, depth: 0, w: 2 });
}
export function keyNail(o = {}) {   // the empty nail where the house keys hung: a rusty nail, its shadow ring on the plaster
  const { seed = 3600, keys = false } = o; let s = shape(ell(0, 40, 54, 54, 12), mix(HK.plaster, HK.plasterS, 0.55), { line: false }) + shape(ell(0, 0, 9, 9, 8), HK.iron, { seed, w: 2.4 }) + ink(pp(0, 0, 0, 10), { seed: seed + 1, w: 3 });
  if (keys) s += shape(ell(0, 40, 36, 36, 12), "none", { seed: seed + 2, w: 5 }) + tube(pp(10, 70, 18, 120, 22, 150), [14, 12, 12], HK.iron, { seed: seed + 3 }) + tube(pp(-12, 70, -22, 116, -20, 138), [14, 12, 12], HK.iron, { seed: seed + 4 });
  return s;
}
export function brokenLock(o = {}) {   // a padlock hanging open on a bent hasp, fresh splinters on the door. (0,0) = staple
  const { seed = 3700, swing = 0 } = o; let s = "";
  s += shape(pp(-110, -40, 10, -46, 14, 40, -106, 44), HK.iron, { seed, w: 3.2 }) + dots(-100, -36, 100, 70, 6, { seed: seed + 1, col: PAL.cream, op: 0.5 });
  s += poly(pp(-30, -110, 40, -118, 70, -60, 30, -40, 20, -80, -20, -76), HK.plank, { seed: seed + 2, w: 2.8 }) + ticks(-30, -120, 110, 80, 9, { seed: seed + 3, len: 16, ang: 0.9, col: PAL.red });   // splintered wood
  s += g(ink(pp(-30, 0, -34, -60, 0, -76, 34, -60, 30, 0), { seed: seed + 4, w: 9, col: HK.iron }) + shape(pp(-56, 0, 56, 0, 60, 110, -60, 110), "#9b8f7a", { seed: seed + 5, w: 3.4 }) + shape(ell(0, 52, 10, 14, 6), PAL.ink, { line: false }), { x: 40, y: 10, r: 18 + swing });
  return s;
}
export function cow(o = {}) {   // side view, feet at 0,0, facing +x, ~ 900 x 560 px. Plain brown Bavarian Fleckvieh, white face
  const { seed = 3800, chew = 0, look = 0 } = o; let s = "";
  for (const [x, sd] of [[-300, 1], [-230, 2], [210, 3], [280, 4]]) s += tube(pp(x, -230, x + 6, -110, x, -14), [70, 54, 46], sd % 2 ? "#b96c3e" : "#a35b33", { seed: seed + sd, w: 3.4 }) + shape(pp(x - 26, -20, x + 26, -20, x + 28, 6, x - 28, 6), PAL.ink, { line: false });
  s += shape(pp(-380, -440, -150, -470, 180, -470, 330, -430, 360, -250, 290, -180, -200, -170, -370, -230, -400, -330), "#c47744", { seed: seed + 6, jit: 4, w: 4 });
  s += shape(pp(-120, -460, 60, -470, 40, -330, -60, -300, -160, -380), PAL.cream, { seed: seed + 7, w: 3 }) + shape(pp(150, -300, 280, -260, 260, -190, 140, -190), PAL.cream, { seed: seed + 8, w: 3 });
  s += tube(pp(-380, -400, -440, -300, -430, -180), [20, 14, 10], "#c47744", { seed: seed + 9 }) + shape(ell(-430, -170, 18, 26, 7), PAL.ink, { line: false });
  const hx = 400 + look * 10, hy = -420 + 6 * Math.sin(chew * 9);
  let h = shape(pp(-60, -80, 70, -70, 130, 40, 120, 120, 40, 150, -40, 110, -70, 20), PAL.cream, { seed: seed + 10, jit: 2, w: 3.6 }) + shape(pp(30, 90, 130, 70, 140, 130, 60, 160, 20, 130), PAL.skinH, { seed: seed + 11, w: 3 });
  h += shape(ell(70, 122, 7, 5, 6), PAL.ink, { line: false }) + shape(ell(110, 116, 7, 5, 6), PAL.ink, { line: false }) + eye(0, -10, 16, { look: [0.6, 0.2], lid: 0.5, seed: seed + 12, bags: 1 });
  h += shape(pp(-60, -70, -120, -110, -110, -60), "#c47744", { seed: seed + 13, w: 3 }) + tube(pp(-30, -76, -40, -130, -10, -150), [18, 12, 6], PAL.cream, { seed: seed + 14 }) + tube(pp(40, -72, 60, -120, 90, -134), [18, 12, 6], PAL.cream, { seed: seed + 15 });
  return s + g(h, { x: hx, y: hy }) + ticks(-360, -460, 700, 260, 14, { seed: seed + 16, len: 18, ang: PI / 2, angVar: 0.3 });
}
// the weapon as it was found: a long wooden handle wrapped in a dark rag, lying between joists. No blade shown.
export function bundle(o = {}) { const { seed = 3900 } = o; return tube(pp(-300, 10, 0, 0, 300, -10), [34, 32, 32, 30], HK.lampWood, { seed, w: 3.4 }) + grain(-280, -14, 560, 24, { seed: seed + 1 }) + shape(pp(150, -50, 330, -60, 370, 0, 330, 50, 160, 46, 120, 0), "#4a3c4c", { seed: seed + 2, jit: 4, w: 3.6 }) + ticks(150, -50, 200, 90, 10, { seed: seed + 3, len: 22, ang: 0.3, col: PAL.ink, op: 0.6 }); }

// ================================================================ cast (flat cards, feet at 0,0, design px, adult ~ 760 px)
// Shared rig. o: body = coat/dress colour, skirt (long to the boots), apron, legs (trousers colour), arms = [left, right]
// pose names: down | lantern (forearm forward, lantern hangs at belt height) | lampUp (lantern raised above the head) |
// case (suitcase at the knee) | mouth (hand at the mouth, scared) | reach (arm out to the side) | hold (hands together)
// walk = phase 0..1 (0 = standing), back = seen from behind, sh = in shadow (flat blue-violet), lit = lantern underlight 0..1
const ARM = { down: [0.15, 0.46, 0.2, 0.9], lantern: [0.25, 0.62, 0.62, 0.58], lampUp: [0.45, 0.18, 0.38, -0.12], case: [0.12, 0.5, 0.16, 0.95], mouth: [0.42, 0.62, 0.12, 0.12], reach: [0.7, 0.32, 1.25, 0.28], hold: [0.32, 0.6, 0.06, 0.62] };
export function person(o) {
  const { seed = 4000, bw = 110, bh = 330, legH = 230, body = HK.wool, bodyS, skirt = false, apron = null, legs = HK.felt, boot = HK.timberD, arms = ["down", "down"], walk = 0, back = false, sh = false, head, headY = 0, collar = null, buttons = true, hunch = 0, lampLit = 1, flick = 0, carry = null } = o;
  const C = (c) => (sh ? shade(c, 0.5) : c), H = legH + bh, sw = Math.sin(walk * PI * 2) * (walk ? 1 : 0); let s = "", front = "";
  // legs + boots (men) / boot tips under the skirt (women)
  if (!skirt) for (const sd of [-1, 1]) {
    const st = sd * sw * 60, fx = sd * bw * 0.36 + st, ax = pp(sd * bw * 0.36, -legH - 10, sd * bw * 0.38 + st * 0.45, -legH * 0.48, fx, -24);
    s += tube(ax, [bw * 0.48, bw * 0.42, bw * 0.36], C(legs), { seed: seed + 10 + sd, w: 3.4 }) + ink(pp(sd * bw * 0.3, -legH * 0.55, sd * bw * 0.36 + st * 0.5, -legH * 0.45), { seed: seed + 12 + sd, w: 2.6, col: PAL.red, op: 0.7 });
    s += shape(pp(fx - bw * 0.26, -46, fx + bw * 0.22, -50, fx + bw * 0.5 * (back ? -sd * 0.2 + 0.6 : 1), -12, fx + bw * 0.46, 6, fx - bw * 0.28, 6), C(boot), { seed: seed + 14 + sd, w: 3.4 });
  } else for (const sd of [-1, 1]) { const fx = sd * bw * 0.4 + sd * sw * 30; s += shape(pp(fx - 32, -26, fx + 28, -30, fx + 54, -6, fx + 46, 6, fx - 34, 6), C(boot), { seed: seed + 14 + sd, w: 3 }); }
  // torso / dress
  const top = -H, sho = bw * 0.62, hip = bw * (skirt ? 0.95 : 0.66), hu = hunch * 30;
  const tor = skirt ? pp(-sho * 0.8, top + hu, -sho - 6, top + 40 + hu, -bw * 0.7, top + bh * 0.42, -hip * 1.15, -legH * 0.4, -hip * 1.3, -10, hip * 1.3, -10, hip * 1.15, -legH * 0.4, bw * 0.7, top + bh * 0.42, sho + 6, top + 40 + hu, sho * 0.8, top + hu)
                    : pp(-sho * 0.8, top + hu, -sho - 6, top + 40 + hu, -bw * 0.68, top + bh * 0.5, -hip, -legH + 30, -hip * 1.02, -legH + 70, hip * 1.02, -legH + 70, hip, -legH + 30, bw * 0.68, top + bh * 0.5, sho + 6, top + 40 + hu, sho * 0.8, top + hu);
  s += shape(tor, C(body), { seed: seed + 20, jit: 3, w: 4 });
  const sideS = skirt ? pp(sho * 0.3, top + hu, sho + 6, top + 40 + hu, bw * 0.7, top + bh * 0.42, hip * 1.15, -legH * 0.4, hip * 1.3, -10, hip * 0.6, -10, bw * 0.5, top + bh * 0.5) : pp(sho * 0.3, top + hu, sho + 6, top + 40 + hu, bw * 0.68, top + bh * 0.5, hip, -legH + 30, hip * 1.02, -legH + 70, hip * 0.45, -legH + 70, bw * 0.45, top + bh * 0.5);
  s += shape(sideS, C(bodyS || shade(body, 0.32)), { line: false });
  if (skirt) for (const x of [-0.6, -0.15, 0.35, 0.8]) s += ink(pp(x * bw * 0.6, top + bh * 0.55, x * bw * 0.9 + sw * 8, -legH * 0.4, x * bw * 1.15 + sw * 14, -16), { seed: seed + 30 + x * 10, w: 3, col: PAL.red, op: 0.75 });
  if (!back) {
    if (apron) s += shape(pp(-bw * 0.62, top + bh * 0.48, bw * 0.62, top + bh * 0.48, bw * 0.85, -legH * 0.3, bw * 0.7, -40, -bw * 0.7, -40, -bw * 0.85, -legH * 0.3), C(apron), { seed: seed + 40, jit: 2, w: 3.2 }) + ink(pp(-bw * 0.66, top + bh * 0.5, 0, top + bh * 0.53, bw * 0.66, top + bh * 0.5), { seed: seed + 41, w: 4, col: C(shade(apron, 0.4)) });
    if (collar) s += shape(pp(-bw * 0.42, top - 4 + hu, 0, top + 46 + hu, bw * 0.42, top - 4 + hu, bw * 0.3, top + 30 + hu, 0, top + 62 + hu, -bw * 0.3, top + 30 + hu), C(collar), { seed: seed + 42, w: 2.8 });
    if (buttons && !skirt) for (let i = 0; i < 4; i++) s += shape(ell(4, top + 70 + i * 52 + hu, 8, 8, 7), C(o.btn || PAL.cream), { seed: seed + 44 + i, w: 2 }) + dots(0, top + 66 + i * 52 + hu, 8, 8, 2, { seed: seed + 90 + i, col: PAL.ink, r0: 1.4, op: 0.9 }) + ink(pp(-12, top + 76 + i * 52 + hu, -4, top + 72 + i * 52 + hu), { seed: seed + 95 + i, w: 1.6, col: PAL.red, op: 0.6 });   // buttons with two holes + a stitched buttonhole
    if (!skirt) s += ink(pp(0, top + 60 + hu, 4, -legH + 66), { seed: seed + 49, w: 3, col: PAL.red, op: 0.8 });
  }
  s += ticks(-bw * 0.6, top + 40, bw * 1.2, bh * 0.5, 7, { seed: seed + 50, len: 16, ang: PI / 2, angVar: 0.2 });
  // v3 detail: stitched side seams + hem, cloth folds at the waist, knit rows (o.knit), elbow/knee patches (o.patch)
  const stc = o.stitch || mix(C(body), "#ffffff", 0.35);
  for (const sd of [-1, 1]) s += dashRow(pp(sd * sho * 0.82, top + 50 + hu, sd * bw * 0.66, top + bh * 0.5, sd * (skirt ? hip * 1.1 : hip * 0.98), skirt ? -legH * 0.45 : -legH + 60), { seed: seed + 100 + sd, gap: 13, len: 6, ang: 0.2, col: stc, op: 0.75, tw: 2.2 });
  s += dashRow(skirt ? pp(-hip * 1.25, -22, 0, -16, hip * 1.25, -22) : pp(-hip * 0.98, -legH + 58, 0, -legH + 62, hip * 0.98, -legH + 58), { seed: seed + 103, gap: 12, len: 6, ang: 0.1, col: stc, op: 0.7, tw: 2.2 });
  for (const sd of [-1, 1]) s += fine(pp(sd * bw * 0.2, top + bh * 0.55, sd * bw * 0.32, top + bh * 0.62, sd * bw * 0.28, top + bh * 0.7), { seed: seed + 105 + sd, w: 2.2 });
  if (o.knit) for (let r = 0; r < 7; r++) s += dashRow(pp(-sho * 0.7, top + 40 + r * bh * 0.09 + hu, sho * 0.7, top + 40 + r * bh * 0.09 + hu), { seed: seed + 110 + r, gap: 11, len: 9, ang: r % 2 ? 0.6 : -0.6, col: PAL.red, op: 0.45, tw: 2.2 });
  if (o.patch && !back) for (const [px, py] of (o.patch.at || [[-0.35, -legH * 0.5]])) { const X = px * bw, Y_ = py, pc = C(o.patch.col || shade(body, 0.2)); s += poly(pp(X - 22, Y_ - 24, X + 24, Y_ - 22, X + 22, Y_ + 24, X - 24, Y_ + 22), pc, { seed: seed + 120 + X, w: 2.4 }) + dashRow(pp(X - 22, Y_ - 24, X + 24, Y_ - 22, X + 22, Y_ + 24, X - 24, Y_ + 22, X - 22, Y_ - 24), { seed: seed + 121 + X, gap: 8, len: 6, col: PAL.cream, op: 0.8, tw: 2 }); }
  // arms (drawn after the body; in back view the arms go behind except "lampUp")
  [-1, 1].forEach((sd, i) => {
    const P = ARM[arms[i]] || ARM.down, shx = sd * sho * 0.92, shy = top + 34 + hu, L = bh * 0.95, swing = arms[i] === "down" ? -sd * sw * 0.2 : 0;
    const ex = shx + sd * P[0] * L * 0.55 + swing * L * 0.3, ey = shy + P[1] * L * 0.55, hx = shx + sd * P[2] * L * 0.55 + swing * L * 0.6, hy = shy + P[3] * L * 0.55 + (arms[i] === "down" ? L * 0.08 : 0);
    const mx = arms[i] === "mouth" ? -sd * bw * 0.05 : hx, my = arms[i] === "mouth" ? top - 40 + headY : hy;
    const hr = bw * 0.16, arm = tube(pp(shx, shy, ex, ey, mx, my), [bw * 0.4, bw * 0.36, bw * 0.3], C(body), { seed: seed + 60 + i, w: 3.4 }) + fine(pp(ex - bw * 0.12, ey - 6, ex, ey + 4, ex + bw * 0.12, ey - 4), { seed: seed + 64 + i, w: 2.2 }) + dashRow(pp(mx - bw * 0.15, my - 8, mx + bw * 0.15, my - 8), { seed: seed + 66 + i, gap: 7, len: 5, col: stc, op: 0.8, tw: 2 }) + shape(pp(mx - hr, my - 2, mx + hr, my - 2, mx + hr * 1.05, my + hr * 1.3, mx + hr * 0.5, my + hr * 1.75, mx - hr * 0.5, my + hr * 1.75, mx - hr * 1.05, my + hr * 1.3), C(PAL.skin), { seed: seed + 62 + i, w: 2.6, jit: 1 }) + tube(pp(mx - sd * hr * 0.9, my + hr * 0.2, mx - sd * hr * 1.5, my + hr * 0.8), [hr * 0.55, hr * 0.45], C(PAL.skin), { seed: seed + 68 + i, w: 2.4 }) + [-0.35, 0.05, 0.45].map((u, k) => fine(pp(mx + u * hr, my + hr * 1.1, mx + u * hr, my + hr * 1.7), { seed: seed + 70 + i * 3 + k, w: 1.8 })).join("");
    if (arms[i] === "lantern" || arms[i] === "lampUp") front += g(lantern({ lit: lampLit, flick, seed: seed + 70 }), { x: mx, y: my + 4, sx: 0.85, r: 3 * Math.sin(flick * 3) });
    if (arms[i] === "case") front += g(suitcase({ seed: seed + 80 }), { x: mx, y: my + 10, sx: 0.8, r: 2 });
    if (o.handTool && o.handTool[i]) front += g(o.handTool[i].svg, { x: mx, y: my + hr * 0.9, r: o.handTool[i].r || 0 });   // a tool gripped in this hand (card px, grip at 0,0)
    if (back && arms[i] !== "lampUp") s = arm + s; else front = arm + front;
  });
  if (head) s += g(head, { x: 0, y: top - 6 + headY + hu - (o.hs ?? 1.6) * 40 + 40, r: hunch * -4, sx: o.hs ?? 1.6 });   // cartoon proportion: big heads (like the approved test)
  return s + front;
}

// ---- heads (centre 0,0, chin at about +hh). e = { look:[x,y], blink, mouth:"line"|"o"|"tight"|"open", brow (-1 worried .. 1 hard), lit (underlight 0..1), back }
const headBase = (seed, hw, hh, jowl, e, sk = PAL.skin) => {
  const L = e.lit || 0, SK = mix(sk, "#ffd9a0", 0.25 * L), SKS = mix(PAL.skinS, HK.lampD, 0.2 * L);
  let h = shape(pp(0, -hh, -hw * 0.82, -hh * 0.82, -hw, -hh * 0.1, -hw * jowl, hh * 0.52, -hw * 0.6, hh, 0, hh * 1.08, hw * 0.6, hh, hw * jowl, hh * 0.52, hw, -hh * 0.1, hw * 0.82, -hh * 0.82), SK, { seed, jit: 3 });
  h += shape(pp(hw * 0.35, -hh * 0.9, hw * 0.82, -hh * 0.82, hw, -hh * 0.1, hw * jowl, hh * 0.52, hw * 0.6, hh, hw * 0.3, hh * 0.9, hw * 0.55, hh * 0.2, hw * 0.4, -hh * 0.4), SKS, { line: false });
  if (L) h += shape(pp(-hw * 0.7, hh * 0.35, 0, hh * 0.25, hw * 0.7, hh * 0.35, hw * 0.4, hh * 0.9, -hw * 0.4, hh * 0.9), mix(SK, HK.lampHot, 0.35 * L), { line: false });   // the lantern from below
  return { h, SK, SKS };
};
const face = (seed, hw, hh, e, o = {}) => {
  const { er: er0 = hw * 0.16, ey = -hh * 0.08, ex = hw * 0.32, nose = 1, bags = 2, browCol = PAL.ink, browW = 5 } = o, lk = e.look || [0, 0], br = e.brow || 0, SKS = o.SKS, er = Math.max(er0 * 1.3, hw * 0.19); let h = "";   // Fable MUST 6: readable eyes
  for (const sd of [-1, 1]) {
    h += eye(sd * ex + lk[0] * 4, ey, er, { look: lk, lid: e.lid ?? 0.42, blink: e.blink || 0, shock: e.shock || 0, seed: seed + 3 + sd, skin: SKS, bags, white: "#f4f0ea" });
    h += ink(pp(sd * ex * 0.35, ey - er * 1.7 - br * sd * 0 + (br < 0 ? -er * 0.4 : er * 0.2), sd * ex, ey - er * 2.1 + (br > 0 ? er * 0.5 : 0), sd * ex * 1.7, ey - er * 1.6 + (br < 0 ? er * 0.6 : -er * 0.1)), { seed: seed + 6 + sd, w: browW, col: browCol, taper: 0.35 });
  }
  const ny = hh * 0.32 * nose; h += shape(pp(lk[0] * 6 - hw * 0.08, ey + er * 0.6, lk[0] * 9 - hw * 0.18 * nose, ny, lk[0] * 9, ny + hh * 0.08, lk[0] * 9 + hw * 0.16 * nose, ny, lk[0] * 6 + hw * 0.06, ey + er * 0.6), PAL.skinH, { seed: seed + 9, w: 2.8 });
  if (bags >= 2) for (const sd of [-1, 1]) { h += fine(pp(sd * (ex + er * 1.25), ey - er * 0.1, sd * (ex + er * 1.6), ey - er * 0.35), { seed: seed + 80 + sd, w: 1.8 }) + fine(pp(sd * (ex + er * 1.25), ey + er * 0.25, sd * (ex + er * 1.6), ey + er * 0.4), { seed: seed + 82 + sd, w: 1.8 }); }   // crow's feet
  if (bags >= 2) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.2, hh * 0.3, sd * hw * 0.36, hh * 0.5, sd * hw * 0.34, hh * 0.66), { seed: seed + 84 + sd, w: 2 });   // nose-to-mouth folds
  if (bags >= 3) h += fine(pp(-hw * 0.3, -hh * 0.42, 0, -hh * 0.46, hw * 0.3, -hh * 0.42), { seed: seed + 86, w: 1.8 });
  const my = hh * (0.5 + 0.1 * nose), m = e.mouth || "line";
  if (m === "o") h += shape(ell(lk[0] * 6, my + 6, hw * 0.13, hh * 0.12, 7), PAL.mouth, { seed: seed + 10, w: 2.6 });
  else if (m === "open") h += shape(pp(lk[0] * 6 - hw * 0.22, my, lk[0] * 6 + hw * 0.22, my, lk[0] * 6 + hw * 0.14, my + hh * 0.18, lk[0] * 6 - hw * 0.14, my + hh * 0.18), PAL.mouth, { seed: seed + 10, w: 2.6 }) + teeth(lk[0] * 6 - hw * 0.12, lk[0] * 6 + hw * 0.12, my + 1, 7, 3, { seed: seed + 11 });
  else if (m === "tight") h += ink(pp(lk[0] * 6 - hw * 0.24, my + 6, lk[0] * 6, my + 4, lk[0] * 6 + hw * 0.24, my + 8), { seed: seed + 10, w: 3.6 });
  else h += ink(pp(lk[0] * 6 - hw * 0.26, my + 2, lk[0] * 6, my - 2, lk[0] * 6 + hw * 0.26, my + 4), { seed: seed + 10, w: 3.2 });
  return h;
};
// ANDREAS (63): tall, gaunt, stooped; long hollow face, deep-set eyes, big grey walrus moustache, bushy grey brows,
// grey stubble, black felt hat with a dented crown. Hard man, few words. The lead of the first half.
export function andreasHead(e = {}) {
  const seed = 4100, hw = 58, hh = 92; const { h: b0, SKS } = headBase(seed, hw, hh, 0.9, e); let h = b0;
  if (e.back) return shape(pp(0, -hh, -hw * 0.82, -hh * 0.82, -hw * 1.02, -hh * 0.1, -hw * 0.95, hh * 0.6, -hw * 0.5, hh * 0.95, hw * 0.5, hh * 0.95, hw * 0.95, hh * 0.6, hw * 1.02, -hh * 0.1, hw * 0.82, -hh * 0.82), "#5e5868", { seed: seed + 50, jit: 3, w: 3.4 }) + shape(ell(-hw * 1.0, -hh * 0.05, hw * 0.13, hh * 0.2, 7), PAL.skinS, { seed: seed + 23, w: 3 }) + shape(ell(hw * 1.0, -hh * 0.05, hw * 0.13, hh * 0.2, 7), PAL.skinS, { seed: seed + 24, w: 3 }) + ticks(-hw * 0.8, -hh * 0.5, hw * 1.6, hh * 1.2, 12, { seed: seed + 51, len: 12, ang: PI / 2, angVar: 0.3, col: "#3a3442" }) + (e.noHat ? "" : andreasHat(seed));
  h += shape(pp(-hw * 0.6, hh * 0.05, -hw * 0.75, hh * 0.45, -hw * 0.45, hh * 0.6), SKS, { line: false }) + shape(pp(hw * 0.45, hh * 0.05, hw * 0.7, hh * 0.45, hw * 0.4, hh * 0.6), shade(SKS, 0.2), { line: false });   // hollow cheeks
  h += face(seed, hw, hh, e, { er: hw * 0.15, ex: hw * 0.32, nose: 1.35, bags: 3, browCol: "#d8d2c8", browW: 9, SKS });
  h += dots(-hw * 0.8, hh * 0.45, hw * 1.6, hh * 0.55, 26, { seed: seed + 20, col: "#8f8898", r0: 1.5 });
  const my = hh * 0.62; h += shape(pp(-hw * 0.12, my - 22, -hw * 0.5, my - 10, -hw * 0.78, my + 30, -hw * 0.6, my + 22, -hw * 0.3, my + 10, 0, my + 2, hw * 0.3, my + 10, hw * 0.6, my + 22, hw * 0.78, my + 30, hw * 0.5, my - 10, hw * 0.12, my - 22), "#d8d2c8", { seed: seed + 21, jit: 2, w: 3.2 }) + ticks(-hw * 0.6, my - 16, hw * 1.2, 34, 12, { seed: seed + 22, len: 12, ang: PI / 2, angVar: 0.4, col: "#8f8898" });
  h += shape(ell(-hw * 1.02, 0, hw * 0.18, hh * 0.26, 7), PAL.skin, { seed: seed + 23, w: 3 }) + shape(ell(hw * 1.02, 0, hw * 0.18, hh * 0.26, 7), SKS, { seed: seed + 24, w: 3 });
  for (let i = 0; i < 2; i++) h += fine(pp(-hw * 0.4, -hh * 0.52 - i * 14, 0, -hh * 0.56 - i * 14, hw * 0.4, -hh * 0.5 - i * 14), { seed: seed + 25 + i });
  if (e.nightcap) h += andreasCap(seed);
  return h + (e.noHat ? "" : andreasHat(seed));
}
// his knitted night cap (in bed): off-white, ribbed brim, the tip flops to the side with a tassel
const andreasCap = (seed) => shape(pp(-64, -40, -70, -92, -40, -128, 10, -136, 60, -120, 110, -96, 150, -40, 136, -14, 104, -64, 66, -70, 64, -40), "#ece6da", { seed: seed + 60, jit: 2, w: 3.4 }) + shape(pp(-68, -52, 66, -52, 68, -30, -70, -30), "#d9d0c2", { seed: seed + 61, w: 3 }) + dashRow(pp(-64, -41, 0, -40, 64, -41), { seed: seed + 62, gap: 9, len: 16, col: PAL.red, op: 0.6 }) + dashRow(pp(-40, -110, 40, -112, 110, -80), { seed: seed + 63, gap: 14, len: 8, ang: 0.6, col: PAL.red, op: 0.45 }) + shape(ell(146, -14, 16, 16, 8), PAL.rust, { seed: seed + 64, w: 2.4 }) + ticks(132, -30, 30, 34, 8, { seed: seed + 65, len: 10, ang: 1.4, col: PAL.red });
const andreasHat = (seed) => shape(pp(-118, -48, -64, -62, -60, -150, -20, -162, 0, -140, 22, -164, 62, -150, 64, -62, 118, -48, 0, -30), "#3a3036", { seed: seed + 30, jit: 2, w: 3.6 }) + ink(pp(-62, -70, 0, -60, 62, -70), { seed: seed + 31, w: 8, col: "#1f1a22" }) + shape(pp(-60, -150, -20, -162, -10, -150, -50, -110), mix("#3a3036", "#fff", 0.15), { line: false });
// CÄZILIA (72): small and round, black headscarf knotted under the chin, deep smile lines, small round glasses.
export function wifeHead(e = {}) {
  const seed = 4200, hw = 56, hh = 62; const { h: b0, SKS } = headBase(seed, hw, hh, 1.25, e); let h = b0;
  h += face(seed, hw, hh, e, { er: hw * 0.15, ex: hw * 0.3, nose: 0.9, bags: 2, SKS });
  for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.3, -hh * 0.08, hw * 0.24, hw * 0.22, 10), "none", { seed: seed + 40 + sd, w: 3 });
  h += fine(pp(-hw * 0.55, hh * 0.3, -hw * 0.62, hh * 0.6, -hw * 0.45, hh * 0.8), { seed: seed + 44 }) + fine(pp(hw * 0.55, hh * 0.3, hw * 0.62, hh * 0.6, hw * 0.45, hh * 0.8), { seed: seed + 45 });
  h += shape(pp(0, -hh * 1.25, -hw * 1.05, -hh * 0.85, -hw * 1.25, hh * 0.2, -hw * 1.0, hh * 0.9, -hw * 0.7, hh * 0.5, -hw * 0.85, -hh * 0.2, -hw * 0.5, -hh * 0.65, 0, -hh * 0.72, hw * 0.5, -hh * 0.65, hw * 0.85, -hh * 0.2, hw * 0.7, hh * 0.5, hw * 1.0, hh * 0.9, hw * 1.25, hh * 0.2, hw * 1.05, -hh * 0.85), HK.widow, { seed: seed + 46, jit: 2, w: 3.4 });
  h += shape(ell(0, hh * 1.02, hw * 0.12, hh * 0.1, 7), HK.widow, { seed: seed + 47, w: 2.6 }) + tube(pp(0, hh * 1.05, -hw * 0.2, hh * 1.3), [12, 8], HK.widow, { seed: seed + 48, w: 2.4 }) + tube(pp(0, hh * 1.05, hw * 0.24, hh * 1.26), [12, 8], HK.widow, { seed: seed + 49, w: 2.4 }) + dashRow(pp(-hw * 0.9, -hh * 0.6, 0, -hh * 0.9, hw * 0.9, -hh * 0.6), { seed: seed + 48, gap: 16, len: 9, col: "#8c86b0" });
  return h;
}
// VIKTORIA (35): widowed in the war; slim, long neck, dark hair in a low bun, a tired kind face, black dress, white collar.
export function viktoriaHead(e = {}) {
  const seed = 4300, hw = 50, hh = 74; const { h: b0, SKS } = headBase(seed, hw, hh, 0.85, e); let h = b0;
  const hair = "#4a2e2a";
  if (e.back) return h + shape(pp(0, -hh * 1.05, -hw * 1.05, -hh * 0.6, -hw * 1.08, hh * 0.4, -hw * 0.5, hh * 0.85, hw * 0.5, hh * 0.85, hw * 1.08, hh * 0.4, hw * 1.05, -hh * 0.6), hair, { seed: seed + 50, w: 3.4 }) + shape(ell(0, hh * 0.75, hw * 0.55, hh * 0.35, 9), hair, { seed: seed + 51, w: 3.2 }) + dashRow(pp(-hw * 0.4, hh * 0.7, 0, hh * 0.55, hw * 0.4, hh * 0.7), { seed: seed + 52, gap: 10, len: 12, col: PAL.ink });
  h += face(seed, hw, hh, e, { er: hw * 0.17, ex: hw * 0.3, nose: 1.0, bags: 2, SKS });
  h += shape(pp(0, -hh * 1.06, -hw * 1.0, -hh * 0.72, -hw * 1.08, -hh * 0.05, -hw * 0.86, -hh * 0.3, -hw * 0.3, -hh * 0.55, 0, -hh * 0.5, hw * 0.3, -hh * 0.55, hw * 0.86, -hh * 0.3, hw * 1.08, -hh * 0.05, hw * 1.0, -hh * 0.72), hair, { seed: seed + 60, jit: 2, w: 3.4 });
  h = shape(ell(hw * 0.75, -hh * 0.55, hw * 0.42, hh * 0.34, 9), hair, { seed: seed + 61, w: 3.2 }) + h; h += dashRow(pp(-hw * 0.8, -hh * 0.5, -hw * 0.2, -hh * 0.92), { seed: seed + 62, gap: 12, len: 14, ang: 0.6, col: PAL.ink, op: 0.6 }) + dashRow(pp(hw * 0.8, -hh * 0.5, hw * 0.2, -hh * 0.92), { seed: seed + 63, gap: 12, len: 14, ang: -0.6, col: PAL.ink, op: 0.6 });
  return h;
}
// LITTLE CÄZILIA (7): two short braids with red ribbons, round face, freckles. Only in warm scenes, never in danger.
export function girlHead(e = {}) {
  const seed = 4400, hw = 52, hh = 54; const { h: b0, SKS } = headBase(seed, hw, hh, 1.05, e); let h = "";
  for (const sd of [-1, 1]) { const ax = pp(sd * hw * 0.7, hh * 0.2, sd * hw * 1.05, hh * 0.9, sd * hw * 1.0, hh * 1.7); h += tube(ax, [30, 26, 18], "#b8653a", { seed: seed + 30 + sd, w: 3 }) + dashRow(ax, { seed: seed + 32 + sd, gap: 11, len: 14, ang: 1.1, col: PAL.ink }) + shape(pp(sd * hw * 1.0 - 22, hh * 1.66, sd * hw * 1.0 + 22, hh * 1.6, sd * hw * 1.0 + 26, hh * 1.84, sd * hw * 1.0 - 24, hh * 1.88), PAL.rust, { seed: seed + 34 + sd, w: 2.4 }); }
  h += b0 + face(seed, hw, hh, e, { er: hw * 0.2, ex: hw * 0.3, nose: 0.6, bags: 0, SKS }) + dots(-hw * 0.6, hh * 0.1, hw * 1.2, hh * 0.3, 10, { seed: seed + 20, col: PAL.rust });
  h += shape(pp(0, -hh * 1.08, -hw * 1.0, -hh * 0.7, -hw * 1.02, -hh * 0.05, -hw * 0.6, -hh * 0.4, 0, -hh * 0.48, hw * 0.6, -hh * 0.4, hw * 1.02, -hh * 0.05, hw * 1.0, -hh * 0.7), "#b8653a", { seed: seed + 40, w: 3.2 }) + ink(pp(0, -hh * 1.06, 0, -hh * 0.5), { seed: seed + 41, w: 2.6 });
  return h;
}
// THE OLD MAID (Kreszenz, 60s): thin and bony, grey hair under a faded blue scarf, big frightened eyes, she looks UP.
export function oldMaidHead(e = {}) {
  const seed = 4500, hw = 48, hh = 80; const { h: b0, SKS } = headBase(seed, hw, hh, 0.8, e); let h = b0;
  h += face(seed, hw, hh, { look: [0, -1], lid: 0.2, ...e }, { er: hw * 0.2, ex: hw * 0.3, nose: 1.2, bags: 3, SKS });
  h += fine(pp(-hw * 0.5, hh * 0.25, -hw * 0.66, hh * 0.65), { seed: seed + 20 }) + fine(pp(hw * 0.5, hh * 0.25, hw * 0.66, hh * 0.65), { seed: seed + 21 });
  h += shape(pp(0, -hh * 1.2, -hw * 1.1, -hh * 0.8, -hw * 1.2, hh * 0.1, -hw * 0.9, -hh * 0.1, -hw * 0.6, -hh * 0.55, 0, -hh * 0.62, hw * 0.6, -hh * 0.55, hw * 0.9, -hh * 0.1, hw * 1.2, hh * 0.1, hw * 1.1, -hh * 0.8), "#7f8fc4", { seed: seed + 30, jit: 2, w: 3.4 }) + dashRow(pp(-hw * 0.6, -hh * 0.6, 0, -hh * 0.7, hw * 0.6, -hh * 0.6), { seed: seed + 31, gap: 9, len: 10, col: "#d9d6e6", op: 0.9 });
  return h;
}
// THE NEW MAID (Maria, 44): sturdy, round cheeks, a small dark felt hat with a pin, plain travelling coat, one suitcase.
// She is the most sympathetic face: kind, a little shy, hopeful. Her only scene is arriving.
export function newMaidHead(e = {}) {
  const seed = 4600, hw = 60, hh = 70; const { h: b0, SKS } = headBase(seed, hw, hh, 1.15, e); let h = b0;
  h += face(seed, hw, hh, { mouth: "line", ...e }, { er: hw * 0.15, ex: hw * 0.3, nose: 0.9, bags: 1, SKS }) + shape(ell(-hw * 0.55, hh * 0.35, hw * 0.16, hh * 0.1, 7), "#f6a29b", { line: false }) + shape(ell(hw * 0.55, hh * 0.35, hw * 0.16, hh * 0.1, 7), "#f6a29b", { line: false });
  h += shape(pp(-hw * 1.05, -hh * 0.4, -hw * 0.9, -hh * 0.95, 0, -hh * 1.12, hw * 0.9, -hh * 0.95, hw * 1.05, -hh * 0.4, 0, -hh * 0.55), "#6b4a40", { seed: seed + 30, w: 3.2 });
  h += shape(pp(-hw * 1.3, -hh * 0.72, -hw * 0.75, -hh * 0.95, -hw * 0.6, -hh * 1.45, hw * 0.6, -hh * 1.45, hw * 0.75, -hh * 0.95, hw * 1.3, -hh * 0.72, 0, -hh * 0.62), HK.widow, { seed: seed + 31, jit: 2, w: 3.4 }) + glint(hw * 0.5, -hh * 1.05, 10, PAL.gold) + ink(pp(-hw * 0.7, -hh * 0.98, 0, -hh * 0.9, hw * 0.7, -hh * 0.98), { seed: seed + 32, w: 6, col: PAL.rust });
  return h;
}
// NEIGHBOUR (Lorenz, 40s, a strong farmer): broad, flat cap, short dark beard. Extras reuse him with other seeds/colours.
export function neighbourHead(e = {}, o = {}) {
  const { seed = 4700, beard = "#4a3430", cap = "#4f4a40" } = o, hw = 66, hh = 74; const { h: b0, SKS } = headBase(seed, hw, hh, 1.2, e); let h = b0;
  h += face(seed, hw, hh, e, { er: hw * 0.13, ex: hw * 0.3, nose: 1.1, bags: 1, SKS });
  h += poly(pp(-hw * 0.95, hh * 0.25, -hw * 0.5, hh * 0.55, 0, hh * 0.5, hw * 0.5, hh * 0.55, hw * 0.95, hh * 0.25, hw * 0.75, hh * 1.0, 0, hh * 1.22, -hw * 0.75, hh * 1.0), beard, { seed: seed + 20, w: 2.6 }) + ink(pp(-hw * 0.24, hh * 0.66, 0, hh * 0.63, hw * 0.24, hh * 0.67), { seed: seed + 21, w: 3.2, col: PAL.cream });
  h += shape(pp(-hw * 1.05, -hh * 0.4, -hw * 0.95, -hh * 0.95, 0, -hh * 1.1, hw * 1.0, -hh * 0.9, hw * 1.6, -hh * 0.55, hw * 1.05, -hh * 0.42, 0, -hh * 0.52), cap, { seed: seed + 30, jit: 2, w: 3.4 }) + dashRow(pp(-hw * 0.9, -hh * 0.6, 0, -hh * 0.98, hw * 0.9, -hh * 0.7), { seed: seed + 31, gap: 12, len: 9 });
  return h;
}
// POLICE (1922 Bavarian gendarme): dark green greatcoat, peaked cap with a small brass badge, waxed moustache.
export function policeHead(e = {}, o = {}) {
  const { seed = 4800 } = o, hw = 60, hh = 76; const { h: b0, SKS } = headBase(seed, hw, hh, 1.05, e); let h = b0;
  if (e.back) {   // seen from behind: no face, the spiked helmet over a cropped neck, two ears
    return b0 + shape(pp(-hw * 0.7, hh * 0.1, -hw * 0.8, hh * 0.7, -hw * 0.45, hh * 1.0, hw * 0.45, hh * 1.0, hw * 0.8, hh * 0.7, hw * 0.7, hh * 0.1), "#6a4a38", { seed: seed + 40, jit: 2, w: 3.2 }) + shape(ell(-hw * 1.0, hh * 0.1, hw * 0.14, hh * 0.2, 7), PAL.skinS, { seed: seed + 41, w: 3 }) + shape(ell(hw * 1.0, hh * 0.1, hw * 0.14, hh * 0.2, 7), PAL.skinS, { seed: seed + 42, w: 3 })
      + shape(pp(-hw * 1.15, hh * 0.15, -hw * 1.1, -hh * 0.7, -hw * 0.6, -hh * 1.3, 0, -hh * 1.42, hw * 0.6, -hh * 1.3, hw * 1.1, -hh * 0.7, hw * 1.15, hh * 0.15, 0, hh * 0.28), "#1f2a26", { seed: seed + 30, w: 4 }) + shape(pp(-hw * 0.5, -hh * 1.15, 0, -hh * 1.3, hw * 0.3, -hh * 1.1, 0, -hh * 0.4), "#33403a", { line: false })
      + poly(pp(-10, -hh * 1.38, 10, -hh * 1.38, 4, -hh * 1.8, -4, -hh * 1.8), PAL.gold, { seed: seed + 31, w: 2.6 }) + ink(pp(-hw * 1.12, hh * 0.1, 0, hh * 0.2, hw * 1.12, hh * 0.1), { seed: seed + 33, w: 7, col: "#111a16" });
  }
  h += face(seed, hw, hh, { brow: 1, ...e }, { er: hw * 0.14, ex: hw * 0.3, nose: 1.15, bags: 2, SKS });
  h += ink(pp(-hw * 0.7, hh * 0.38, -hw * 0.3, hh * 0.52, 0, hh * 0.46, hw * 0.3, hh * 0.52, hw * 0.7, hh * 0.38), { seed: seed + 20, w: 10, col: "#3a2a26", taper: 0.45 });
  h += shape(pp(-hw * 1.15, -hh * 0.35, -hw * 1.05, -hh * 0.9, -hw * 0.6, -hh * 1.3, 0, -hh * 1.42, hw * 0.6, -hh * 1.3, hw * 1.05, -hh * 0.9, hw * 1.15, -hh * 0.35, 0, -hh * 0.5), "#1f2a26", { seed: seed + 30, w: 4 }) + shape(pp(-hw * 0.4, -hh * 1.2, 0, -hh * 1.32, hw * 0.4, -hh * 1.2), "#33403a", { line: false });   // Pickelhaube shell
  h += poly(pp(-10, -hh * 1.38, 10, -hh * 1.38, 4, -hh * 1.8, -4, -hh * 1.8), PAL.gold, { seed: seed + 31, w: 2.6 }) + shape(pp(-hw * 0.35, -hh * 0.95, 0, -hh * 1.18, hw * 0.35, -hh * 0.95, 0, -hh * 0.7), PAL.gold, { seed: seed + 32, w: 2.4 }) + ink(pp(-hw * 1.05, -hh * 0.42, 0, -hh * 0.52, hw * 1.05, -hh * 0.42), { seed: seed + 33, w: 7, col: "#111a16" });
  return h;
}
// presets: whole figures. Pass e (head expression) and pose overrides.
export const andreas = (o = {}) => person({ seed: 4150, bw: 104, bh: 350, legH: 260, body: HK.wool, bodyS: HK.woolD, legs: "#4b4250", collar: PAL.cream, hunch: 0.35, patch: { col: HK.woolD, at: [[0.36, -130], [-0.5, -520]] }, btn: "#3a3036", head: andreasHead({ ...(o.e || {}), back: o.back, noHat: o.noHat }), ...o });
export const wife = (o = {}) => person({ seed: 4250, bw: 112, bh: 250, legH: 190, body: HK.widow, bodyS: HK.widowS, skirt: true, apron: "#7d8ec8", hunch: 0.5, knit: true, head: wifeHead(o.e || {}), ...o });
export const viktoria = (o = {}) => person({ seed: 4350, bw: 92, bh: 300, legH: 230, body: HK.widow, bodyS: HK.widowS, skirt: true, collar: PAL.cream, head: viktoriaHead({ ...(o.e || {}), back: o.back }), headY: -14, ...o });
export const girl = (o = {}) => person({ seed: 4450, bw: 74, bh: 170, legH: 120, body: PAL.rust, skirt: true, apron: PAL.cream, arms: ["hold", "hold"], head: girlHead({ mouth: "line", ...(o.e || {}) }), ...o }) + (o.doll === false ? "" : g(ragDoll(), { x: 0, y: -170, sx: 0.8 }));
export function ragDoll(o = {}) { const { seed = 4470 } = o; return shape(pp(-30, 0, -40, 60, -24, 110, 24, 110, 40, 60, 30, 0), "#c9b48a", { seed, w: 3 }) + shape(ell(0, -30, 30, 32, 9), PAL.cream, { seed: seed + 1, w: 3 }) + shape(ell(-10, -34, 4, 4, 6), PAL.ink, { line: false }) + shape(ell(10, -34, 4, 4, 6), PAL.ink, { line: false }) + ink(pp(-8, -18, 0, -14, 8, -18), { seed: seed + 2, w: 2.2 }) + dashRow(pp(-26, -54, 0, -64, 26, -54), { seed: seed + 3, gap: 8, len: 12, col: PAL.rust, op: 1, tw: 4 }); }
// the little boy (2) asleep in a wooden cradle: only in the Stube, warm, never in danger
export function cradle(o = {}) { const { seed = 4480, rock = 0 } = o; let s = ""; s += poly(pp(-200, -60, 200, -60, 170, 80, -170, 80), HK.timber, { seed, w: 4 }) + grain(-190, -50, 380, 120, { seed: seed + 1 }); for (const sd of [-1, 1]) s += shape(pp(sd * 220, 120, sd * 40, 60, sd * 60, 90, sd * 200, 140), HK.timberD, { seed: seed + 2 + sd, w: 3.4 }); s += shape(pp(-150, -60, -120, -110, 110, -110, 150, -60), "#e9ecf8", { seed: seed + 5, w: 3.4, plaid: { id: "crd", a: "#c94a3a", b: "#ffffff", gap: 40, x0: -200, x1: 200, y0: -140, y1: 0, cx: 0, cy: -80 } }) + shape(ell(-80, -100, 40, 34, 9), PAL.skin, { seed: seed + 6, w: 3 }) + eye(-92, -104, 7, { blink: 1, seed: seed + 7, bags: 0 }) + eye(-68, -104, 7, { blink: 1, seed: seed + 8, bags: 0 }) + shape(pp(-122, -112, -110, -138, -80, -142, -50, -132, -42, -112), "#b8653a", { seed: seed + 9, w: 2.6 }); return g(s, { r: 3 * Math.sin(rock) }); }
export const oldMaid = (o = {}) => person({ seed: 4550, bw: 82, bh: 300, legH: 220, body: "#6f6a8a", skirt: true, apron: "#d9d0c0", hunch: 0.4, arms: ["mouth", "down"], head: oldMaidHead(o.e || {}), ...o });
export const newMaid = (o = {}) => person({ seed: 4650, bw: 112, bh: 300, legH: 220, body: "#8a5a4a", bodyS: "#6b4238", skirt: true, arms: ["down", "case"], head: newMaidHead(o.e || {}), ...o });
export const neighbour = (o = {}) => person({ seed: 4750, bw: 126, bh: 320, legH: 240, body: "#6b5238", bodyS: "#54402b", legs: "#4b4250", patch: { col: "#54402b", at: [[0.3, -110]] }, head: neighbourHead(o.e || {}, o.ho || {}), ...o });
export const gendarme = (o = {}) => { const f = person({ seed: 4850, bw: 112, bh: 340, legH: 250, body: "#3f5a45", bodyS: "#2f4535", legs: "#2a2a36", collar: PAL.rust, head: policeHead({ ...(o.e || {}), back: o.back }), buttons: true, btn: PAL.gold, ...o }); return f + poly(pp(-84, -420, 84, -420, 86, -388, -86, -388), "#2a1f1a", { seed: 4890, w: 3 }) + poly(pp(-14, -424, 14, -424, 14, -384, -14, -384), PAL.gold, { seed: 4891, w: 2.4 }); };   // belt + buckle

// ================================================================ 3D sets
// cel tone in the cold light (dawn/day: light from the low east, left of frame; night: the same, darker by the grade)
const SUNL = vnorm([-0.5, 0.8, -0.35]);
const T3 = (c, nr) => toneL(c, nr, SUNL);
export const planks3 = (K, x0, x1, z0, z1, y, wdt, o = {}) => {   // ceiling/floor boards along z, laid from x0 to x1
  const { col = HK.plank, colD = HK.plankD, seed = 5000, gapCol = HK.nightD, gap = 0.012, skip = () => false, nr = [0, y > 1.5 ? -1 : 1, 0] } = o; let s = "";
  for (let i = 0, x = x0; x < x1 - 0.01; i++, x += wdt) {
    if (skip(x, x + wdt)) continue;
    const c = h2(i, 3) < 0.35 ? colD : mix(col, colD, h2(i, 5) * 0.4), P = [[x + gap, y, z0], [x + wdt - gap, y, z0], [x + wdt - gap, y, z1], [x + gap, y, z1]];
    s += face3(K, P, T3(c, nr), { seed: seed + i, w: 2.8, nr });
    for (let k = 0; k < 3; k++) { const zz = z0 + (z1 - z0) * h2(i, k, 7), xx = x + wdt * (0.25 + 0.5 * h2(i, k, 9)); s += line3(K, [xx, y, zz], [xx + 0.004, y, zz + 0.25], { seed: seed + i * 7 + k, w: 2.2, col: PAL.red, op: 0.7 }); }
  }
  return fillP(P3(K, [[x0, y + (nr[1] < 0 ? 0.01 : -0.01), z0], [x1, y + (nr[1] < 0 ? 0.01 : -0.01), z0], [x1, y + (nr[1] < 0 ? 0.01 : -0.01), z1], [x0, y + (nr[1] < 0 ? 0.01 : -0.01), z1]]), gapCol) + s;
};
export const box3 = (K, a, b, col, seed, o = {}) => {   // axis-aligned beam/box from corner a to b, visible faces only, inked
  const [x0, y0, z0] = a, [x1, y1, z1] = b, F = [
    [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]], [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
    [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]], [[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]],
    [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]], [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]]];
  return F.map(([P, nr], i) => face3(K, P, (o.tone || T3)(col, nr), { seed: seed + i, w: o.w || 3, nr })).join("");
};

// ---- SET A: the attic hatch from below (frame 0, and the modern ending with o.modern). Camera from camHatch(t), looking
// up with "up" = world +z, so the hatch sits square in frame. Ceiling at y = 2.6, boards along x (horizontal on screen),
// hatch opening x -0.45..0.45, z 0.4..1.2; ABOVE it on screen the slit between two boards (z 1.4..1.52) with the eye;
// the ladder rises from the bottom of frame into the hatch; the lantern hangs on its right rail (the brightest thing).
export const HATCH = { y: 2.6, eye: [-0.2, 2.606, 1.5], lantern: [-0.1, 1.95, 0.12], gap: [-0.95, 0.55, 1.41, 1.59] };
// Fable MUST 1: frame 0 starts CLOSE on the eye (gap = frame wide, eye ~55 % of frame width), then a slow pull back
// (ease-in: almost still for the first 1.5 s) reveals hatch, ladder and lantern by o.dur.
export function camHatch(t, o = {}) {
  const E = HATCH.eye, { from = [E[0], E[1] - 0.44, E[2] - 0.01], to = [0.08, 0.78, 0.22], dur = 6, look = [E[0], E[1], E[2] + 0.002], lookTo = [0.0, 2.6, 1.05] } = o, u = clamp(t / dur), e = u * u * u * (u * (u * 6 - 15) + 10);
  const C = [lerp(from[0], to[0], e) + 0.004 * Math.sin(t * 0.9), lerp(from[1], to[1], e), lerp(from[2], to[2], e)], T = [lerp(look[0], lookTo[0], e), lerp(look[1], lookTo[1], e), lerp(look[2], lookTo[2], e)];
  return mkCam(C, T, 1250, [0, 0, 1]);
}
// the eye's act in S1: looking aside, pupil snaps to camera at 0.5 s, one blink at 0.9 s, then stares
export const eyeAct = (t) => ({ look: t < 0.5 ? [0.7, 0.45] : [0.02, 0.12], blink: t > 0.9 && t < 1.02 ? 1 : 0 });
const NRD = [0, -1, 0];
export const LAMPUP = vnorm([0.15, -1, -0.35]), LAMPIN = vnorm([0.3, 0.7, -0.7]);   // interiors: light from the lantern below / in front, not the sun
export function setHatch(K, t, o = {}) {
  const box3L = (K_, A, B, col, sd, o_ = {}) => box3(K_, A, B, col, sd, { ...o_, tone: T3 });
  const T3 = (c, nr) => toneL(c, nr, LAMPUP);
  const { modern = false, morning = false, open = 0, eye: showEye = !modern, blink = 0, lamp = !modern, flick = t, ladder = !modern } = o, Y = HATCH.y; let s = "";
  const wall = modern ? (morning ? "#f6eddd" : "#e9e6ee") : HK.plaster, bw = 0.2;
  s += `<rect width="1080" height="1920" fill="${modern ? (morning ? "#f2e4cc" : "#cfd0e6") : mix(HK.plaster, HK.plasterS, 0.5)}"/>`;
  for (const sd of [-1, 1]) { const x = sd * 1.3; s += face3(K, [[x, 0, -3], [x, Y, -3], [x, Y, 5], [x, 0, 5]], T3(wall, [-sd, 0, 0]), { seed: 5100 + sd, nr: [-sd, 0, 0], w: 3.4 }); }
  const [gx0, gx1, gz0, gz1] = HATCH.gap, hz0 = 0.4, hz1 = 1.2, hx0 = -0.45, hx1 = 0.45;
  if (modern) s += face3(K, [[-1.3, Y, -3], [1.3, Y, -3], [1.3, Y, 5], [-1.3, Y, 5]], T3(morning ? "#fff6e6" : "#f3f1f6", NRD), { seed: 5110, nr: NRD });
  else {
    s += fillP(P3(K, [[-1.3, Y + 0.01, -3], [1.3, Y + 0.01, -3], [1.3, Y + 0.01, 5], [-1.3, Y + 0.01, 5]]), HK.nightD);
    for (let i = 0, z = -3; z < 5; i++, z += bw) {
      const c = h2(i, 3) < 0.3 ? HK.plankD : mix(HK.plank, HK.plankD, h2(i, 5) * 0.4), seg = [];
      if (z + bw > gz0 && z < gz1) seg.push([-1.3, gx0], [gx1, 1.3]); else seg.push([-1.3, 1.3]);
      for (const [a, b] of seg) {
        s += face3(K, [[a, Y, z + 0.008], [b, Y, z + 0.008], [b, Y, z + bw - 0.008], [a, Y, z + bw - 0.008]], T3(c, NRD), { seed: 5120 + i * 3 + a * 7, w: 2.8, nr: NRD });
        for (let k = 0; k < 3; k++) { const xx = a + (b - a) * h2(i, k, 7), zz = z + bw * (0.3 + 0.4 * h2(i, k, 9)); s += line3(K, [xx, Y, zz], [xx + 0.3, Y, zz + 0.006], { seed: 5150 + i * 7 + k, w: 2.2, col: PAL.red, op: 0.7 }); }
      }
    }
    const gap = P3(K, [[gx0, Y - 0.002, gz0], [gx1, Y - 0.002, gz0], [gx1, Y - 0.002, gz1], [gx0, Y - 0.002, gz1]]);
    if (gap) {
      s += `<clipPath id="gapc"><path d="${pth(gap)}Z"/></clipPath>` + fillP(gap, HK.nightD);
      if (showEye) { const ea = o.eyeAct || { blink, look: [0.05, 0.75] }, c = card(K, HATCH.eye, 0.0015, () => atticEye({ blink: ea.blink, look: ea.look, lamp: 1 }), { minZ: 0.2 }); if (c) s += `<g clip-path="url(#gapc)">${c.svg}</g>`; }
      for (const [z, sd] of [[gz0, 1], [gz1, -1]]) s += face3(K, [[gx0, Y, z], [gx1, Y, z], [gx1, Y + 0.035, z], [gx0, Y + 0.035, z]], sd > 0 ? HK.lampWood : HK.plankD, { seed: 5135 + sd, w: 3.4 });   // board thickness, the near edge lit
      s += poly(gap, "none", { seed: 5130, w: 4.6 });
      for (const x of [gx0, gx1]) { const p = proj(K, [x, Y, (gz0 + gz1) / 2]); if (p) s += ticks(p[0] - 26, p[1] - 40, 52, 80, 6, { seed: 5131 + x * 10, len: 18, ang: 0, angVar: 0.4, col: PAL.red }); }   // splinters where the board was pried
    }
  }
  if (!modern) for (const z of [-0.9, 2.3]) s += box3L(K, [-1.3, Y - 0.16, z], [1.3, Y, z + 0.14], HK.timber, 5140 + z * 10);
  s += fillP(P3(K, [[hx0, Y - 0.001, hz0], [hx1, Y - 0.001, hz0], [hx1, Y - 0.001, hz1], [hx0, Y - 0.001, hz1]]), HK.nightD);
  if (open > 0.02 && modern) { const m = card(K, [0, Y + 0.3, 0.8], 0.0016, () => dots(-260, -260 + (t * 40) % 60, 520, 520, 18, { seed: 5150, col: "#b9b6dc", op: 0.35 })); if (m) s += m.svg; }
  // lid: hinged on the far edge (z = hz1), swings down toward the camera by `open`
  const a = open * PI * 0.47, L = hz1 - hz0, lp = (x, d) => [x, Y - Math.sin(a) * d - 0.004, hz1 - Math.cos(a) * d];
  const lid = [lp(hx0, 0), lp(hx1, 0), lp(hx1, L), lp(hx0, L)], lidCol = modern ? (morning ? "#f3e8d4" : "#e3e0ea") : mix(HK.plank, HK.timber, 0.35);
  s += face3(K, lid, T3(lidCol, vnorm([0, -Math.cos(a), -Math.sin(a)])), { seed: 5160, w: 4 });
  if (!modern) { for (let i = 1; i < 4; i++) s += line3(K, lp(lerp(hx0, hx1, i / 4), 0.02), lp(lerp(hx0, hx1, i / 4), L - 0.02), { seed: 5161 + i, w: 2.6 }); for (const d of [0.14, L - 0.26]) s += face3(K, [lp(hx0 + 0.05, d), lp(hx1 - 0.05, d), lp(hx1 - 0.05, d + 0.12), lp(hx0 + 0.05, d + 0.12)].map((q) => [q[0], q[1] - 0.025, q[2]]), T3(HK.timber, NRD), { seed: 5165 + d * 10, w: 3.4 }); for (const x of [-0.3, 0.3]) s += face3(K, [lp(x - 0.03, -0.08), lp(x + 0.03, -0.08), lp(x + 0.045, 0.46), lp(x - 0.045, 0.46)].map((q) => [q[0], q[1] - 0.03, q[2]]), "#2e2a36", { seed: 5170 + x * 10, w: 3 }); const r0 = proj(K, lp(0, L - 0.1)); if (r0) s += shape(ell(r0[0], r0[1] + 10, 20, 15, 10), "none", { seed: 5175, w: 5.5, col: HK.iron }); }
  if (modern) { const c0 = proj(K, lp(0, L - 0.05)); if (c0) s += ink(pp(c0[0], c0[1], c0[0] + 4, c0[1] + 170, c0[0] + 2, c0[1] + 320), { seed: 5176, w: 3 }) + poly(pp(c0[0] - 8, c0[1] + 316, c0[0] + 12, c0[1] + 316, c0[0] + 10, c0[1] + 360, c0[0] - 6, c0[1] + 360), "#f4f4f8", { seed: 5177, w: 2.6 }); const sd_ = proj(K, [-0.7, Y - 0.01, 2.0]); if (sd_) s += shape(ell(sd_[0], sd_[1], 46, 38, 14), "#f7f7fa", { seed: 5178, w: 3.4 }) + shape(ell(sd_[0], sd_[1], 18, 15, 10), "#e2e2ea", { seed: 5179, w: 2.2 }) + shape(ell(sd_[0] + 24, sd_[1] - 8, 4, 4, 6), "#7bd17b", { line: false }); const sw = proj(K, [1.299, 1.25, -0.2]); if (sw) s += poly(pp(sw[0] - 30, sw[1] - 46, sw[0] + 30, sw[1] - 46, sw[0] + 30, sw[1] + 46, sw[0] - 30, sw[1] + 46), "#f7f7fa", { seed: 5180, w: 3 }) + poly(pp(sw[0] - 12, sw[1] - 20, sw[0] + 12, sw[1] - 20, sw[0] + 12, sw[1] + 20, sw[0] - 12, sw[1] + 20), "#e6e6ee", { seed: 5181, w: 2.2 }); }   // pull cord, smoke detector, light switch = today
  for (const [A, B] of [[[hx0 - 0.06, Y - 0.03, hz0 - 0.06], [hx1 + 0.06, Y, hz0]], [[hx0 - 0.06, Y - 0.03, hz1], [hx1 + 0.06, Y, hz1 + 0.06]], [[hx0 - 0.06, Y - 0.03, hz0], [hx0, Y, hz1]], [[hx1, Y - 0.03, hz0], [hx1 + 0.06, Y, hz1]]]) s += box3L(K, A, B, modern ? "#ffffff" : HK.timber, 5180 + Math.round(A[0] * 10 + A[2] * 3), { w: 2.6 });
  if (ladder) {   // rails from the floor (behind the camera) up to the near edge of the hatch
    const R = (x, u) => [x, lerp(0, Y, u), lerp(-0.7, hz0 - 0.02, u)];
    for (let i = 1; i < 10; i++) s += line3(K, R(-0.3, i / 10), R(0.3, i / 10), { seed: 5195 + i, w: 11, col: HK.timberD, taper: 0.03 }) + line3(K, R(-0.29, i / 10 + 0.004), R(0.29, i / 10 + 0.004), { seed: 5185 + i, w: 5, col: HK.timber, taper: 0.03 });
    for (const x of [-0.3, 0.3]) s += line3(K, R(x, 0.05), R(x, 1), { seed: 5191 + x * 10, w: 22, col: HK.timberD, taper: 0.01 }) + line3(K, R(x - 0.008, 0.05), R(x - 0.008, 1), { seed: 5193 + x * 10, w: 11, col: HK.timber, taper: 0.01 });
  }
  if (morning) { const sun = (pts, op) => { const q = P3(K, pts); return q ? `<path d="${pth(q)}Z" fill="#ffe2a0" opacity="${op}" style="mix-blend-mode:multiply"/>` : ""; }; s += sun([[-1.3, Y - 0.003, -0.6], [-0.1, Y - 0.003, -0.6], [0.9, Y - 0.003, 3.4], [-1.3, Y - 0.003, 3.4]], 0.5) + sun([[-1.3, 0.0, 1.2], [-1.3, 0.0, 3.6], [-1.3, Y, 4.6], [-1.3, Y, 2.0]], 0.45) + sun([[hx0 - 0.06, Y - 0.002, hz0 - 0.06], [hx1 + 0.06, Y - 0.002, hz0 - 0.06], [hx1 + 0.06, Y - 0.002, hz0], [hx0 - 0.06, Y - 0.002, hz0]], 0.6); }
  if (lamp) { const c = card(K, HATCH.lantern, 0.0012, () => lantern({ lit: 1, flick, seed: 5200 }), { r: 4 * Math.sin(t * 1.3) }); if (c) s += c.svg; }
  return s;
}
export const hatchLights = (K) => { const p = proj(K, vadd(HATCH.lantern, [0, -0.15, 0])), q = proj(K, [0.0, HATCH.y, 0.9]), e = proj(K, HATCH.eye); return [p && { x: p[0], y: p[1], r: 700, k: 1 }, q && { x: q[0], y: q[1], r: 640, k: 0.6 }, e && { x: e[0], y: e[1] + 420, r: 620, k: 0.8 }].filter(Boolean); };

// ---- SET B: the farm in the snow. World: the farm's long front faces -z (toward the field and the camera side); the
// forest edge runs along z = 34..60. One long Einfirsthof under one roof: house (x 0..9, white plaster, 2 storeys) +
// stable and barn (x 9..23, dark boards, big barn door). Boot prints run from the forest (x -8, z 34) to the house door.
export const FARM = { door: [4.2, 0, -0.02], barnDoor: [16.5, 0, -0.02], prints0: [-7, 0, 21], chimney: [3.0, 0, 5.0], well: [-4, 0, -5], dung: [19, 0, -5], tileGap: [6.0, 6.03, 2.435] };   // tileGap: the two shifted tiles, front roof slope (u 0.55)
export const FL = { x0: 0, x1: 24, z0: 0, z1: 10, h: 3.3, rh: 5.6, xh: 9 };   // Fable MUST 7: low Einfirsthof, one storey under a steep roof with a big attic
export function forestCards(K, t, o = {}) {   // fir trees: flat inked cards in three rows, far rows paler; returns [{z,svg}]
  const { night = 0 } = o, out = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
    const x = -40 + i * 3.4 + h2(i, row) * 2.2, z = 24 + row * 6 + h2(i, row, 2) * 3, hgt = 17 + h2(i, row, 3) * 9, base = mix(HK.forest, night ? HK.skyNight : HK.skyDawn, row * 0.2);
    const c = card(K, [x, 0, z], hgt / 1000, () => { let q = ""; for (let k = 0; k < 5; k++) { const y0 = -k * 190, w = 330 - k * 55; q += shape(pp(-w, y0, 0, y0 - 300, w, y0, w * 0.6, y0 + 10, 0, y0 - 20, -w * 0.6, y0 + 10), k % 2 ? base : shade(base, 0.15), { seed: 6000 + i * 9 + row * 50 + k, jit: 8, w: 3 }) + dashRow(pp(-w * 0.8, y0 - 6, -w * 0.2, y0 - 40), { seed: 6001 + i + k, gap: 28, len: 14, col: HK.snow, op: 0.9, tw: 4 }); } return q + shape(rect(-24, 0, 48, 60), HK.timberD, { seed: 6002 + i, w: 2.6 }); }, { ax: 0, ay: 60 });
    if (c) out.push(c);
  }
  return out;
}
export function setFarm(K, t, o = {}) {
  const { night = 0, smoke = 0, lit = night > 0.3 ? 1 : 0, prints = 1, barnOpen = 0, extra = [] } = o; let s = "";
  // sky + ground
  const sky = night ? [HK.skyNight, HK.skyNightLo] : [HK.skyDawn, HK.skyDawnLo];
  s += `<linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><rect width="1080" height="1920" fill="url(#fsky)"/>`;
  if (night) for (let i = 0; i < 40; i++) { const p = proj(K, [Math.sin(i * 7.3) * 300, 60 + h2(i, 1) * 200, 400]); if (p) s += glint(p[0], p[1], 3 + h2(i, 2) * 4, "#e8e6ff"); }
  s += face3(K, [[-200, 0, -200], [200, 0, -200], [200, 0, 300], [-200, 0, 300]], night ? "#c9cbef" : HK.snow, { seed: 6100, line: false });
  const yard = [{ pos: FARM.well, mpp: 0.0032, build: () => wellDraw() }, { pos: FARM.dung, mpp: 0.0036, build: () => dungDraw() }];
  const all = forestCards(K, t, { night }).concat(yard.concat(extra).map((e) => card(K, e.pos, e.mpp || 0.0024, e.build, e.o || {})).filter(Boolean));
  const backC = all.filter((c) => c.z > 25).sort((a, b) => b.z - a.z), frontC = all.filter((c) => c.z <= 25).sort((a, b) => b.z - a.z);
  s += backC.map((c) => c.svg).join("");
  for (let i = 0; i < 70; i++) { const x = -40 + h2(i, 4) * 80, z = -12 + h2(i, 5) * 50; s += line3(K, [x, 0, z], [x + 1.4 + h2(i, 6), 0, z + 0.05], { seed: 6110 + i, w: 2.4, col: HK.snowD, op: 0.7 }); }   // drift lines
  // boot prints: pairs every 0.8 m from the forest to the door, none leading away
  if (prints) { const [ax, , az] = FARM.prints0, [bx, , bz] = FARM.door, N = Math.round(Math.hypot(bx - ax, bz - az) / 0.75 * prints); for (let i = 0; i < N; i++) { const u = i / Math.round(Math.hypot(bx - ax, bz - az) / 0.75), x = lerp(ax, bx, u) + (i % 2 ? 0.16 : -0.16), z = lerp(az, bz, u); s += face3(K, [[x - 0.08, 0.004, z - 0.17], [x + 0.08, 0.004, z - 0.17], [x + 0.1, 0.004, z + 0.04], [x + 0.06, 0.004, z + 0.17], [x - 0.07, 0.004, z + 0.17], [x - 0.09, 0.004, z + 0.02]], i % 3 ? HK.snowD : shade(HK.snowD, 0.2), { seed: 6300 + i, w: 2.6 }); } }
  // the building: walls, then roof
  const { x0, x1, z0, z1, h, rh, xh } = FL, zc = (z0 + z1) / 2, cards = [];
  const wallFace = (P, c, sd, nr) => face3(K, P, T3(c, nr), { seed: sd, w: 3.8, nr });
  s += wallFace([[x0, 0, z0], [xh, 0, z0], [xh, h, z0], [x0, h, z0]], HK.plaster, 6400, [0, 0, -1]) + wallFace([[xh, 0, z0], [x1, 0, z0], [x1, h, z0], [xh, h, z0]], HK.timber, 6401, [0, 0, -1]);
  s += wallFace([[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], HK.plaster, 6402, [0, 0, 1]);
  s += wallFace([[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h + rh, zc], [x0, h, z0]], HK.plaster, 6403, [-1, 0, 0]) + wallFace([[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h + rh, zc], [x1, h, z0]], HK.timber, 6404, [1, 0, 0]);
  // barn boards (vertical lines) + barn door
  for (let x = xh + 0.35; x < x1; x += 0.35) s += line3(K, [x, 0.05, z0 - 0.002], [x, h - 0.05, z0 - 0.002], { seed: 6410 + x * 10, w: 2.2, col: HK.timberD, op: 0.9 });
  const bd = FARM.barnDoor[0], bdw = 3.6, bdh = 4.0, ob = barnOpen;
  s += face3(K, [[bd - bdw / 2, 0, z0 - 0.01], [bd + bdw / 2, 0, z0 - 0.01], [bd + bdw / 2, bdh, z0 - 0.01], [bd - bdw / 2, bdh, z0 - 0.01]], HK.nightD, { seed: 6420, w: 3.6 });
  const leaf = (sd) => { const hx = bd + sd * bdw / 2, a = ob * 1.3, ex = hx - sd * Math.cos(a) * bdw / 2, ez = z0 - 0.02 - Math.sin(a) * bdw / 2; return face3(K, [[hx, 0, z0 - 0.02], [ex, 0, ez], [ex, bdh, ez], [hx, bdh, z0 - 0.02]], T3(mix(HK.timber, PAL.rust, 0.25), [0, 0, -1]), { seed: 6421 + sd, w: 3.6 }) + line3(K, [hx, 0.2, z0 - 0.03], [ex, bdh - 0.2, ez - 0.01], { seed: 6423 + sd, w: 7, col: HK.timberD }); };
  s += leaf(-1) + leaf(1);
  // house windows (4 x 2, small, white frames, green shutters) + door
  const win = (cx, cy, sd) => { const w = 0.56, hh = 0.72, gl = lit ? (h2(cx, cy) < 0.6 ? HK.lamp : HK.nightD) : mix(HK.skyDawn, HK.forestD, 0.5); let q = face3(K, [[cx - w / 2, cy - hh / 2, z0 - 0.01], [cx + w / 2, cy - hh / 2, z0 - 0.01], [cx + w / 2, cy + hh / 2, z0 - 0.01], [cx - w / 2, cy + hh / 2, z0 - 0.01]], gl, { seed: sd, w: 3.4 }); q += line3(K, [cx, cy - hh / 2, z0 - 0.02], [cx, cy + hh / 2, z0 - 0.02], { seed: sd + 1, w: 4, col: PAL.cream }) + line3(K, [cx - w / 2, cy + 0.08, z0 - 0.02], [cx + w / 2, cy + 0.08, z0 - 0.02], { seed: sd + 2, w: 4, col: PAL.cream }); for (const k of [-1, 1]) q += face3(K, [[cx + k * w / 2, cy - hh / 2, z0 - 0.02], [cx + k * (w / 2 + 0.3), cy - hh / 2, z0 - 0.02], [cx + k * (w / 2 + 0.3), cy + hh / 2, z0 - 0.02], [cx + k * w / 2, cy + hh / 2, z0 - 0.02]], T3(HK.loden, [0, 0, -1]), { seed: sd + 3 + k, w: 2.8 }); return q; };
  for (const cx of [1.4, 2.8, 6.2, 7.6]) for (const cy of [1.55]) s += win(cx, cy, 6500 + cx * 10 + cy) + face3(K, [[cx - 0.4, cy - 0.42, z0 - 0.01], [cx + 0.4, cy - 0.42, z0 - 0.01], [cx + 0.42, cy - 0.38, z0 - 0.14], [cx - 0.42, cy - 0.38, z0 - 0.14]], "#f6f6fc", { seed: 6560 + cx * 10 + cy, w: 2.2 });
  const [dx] = FARM.door; s += face3(K, [[dx - 0.55, 0, z0 - 0.01], [dx + 0.55, 0, z0 - 0.01], [dx + 0.55, 2.1, z0 - 0.01], [dx - 0.55, 2.1, z0 - 0.01]], T3(HK.timberD, [0, 0, -1]), { seed: 6550, w: 3.6 }) + face3(K, [[dx - 0.75, 2.1, z0 - 0.02], [dx + 0.75, 2.1, z0 - 0.02], [dx + 0.75, 2.4, z0 - 0.02], [dx - 0.75, 2.4, z0 - 0.02]], T3(HK.timber, [0, 0, -1]), { seed: 6551, w: 3 });
  s += line3(K, [x0, 0.6, z0 - 0.01], [xh, 0.6, z0 - 0.01], { seed: 6552, w: 2.4, col: PAL.red, op: 0.6 });   // plinth line
  // roof: two slopes with eaves overhang, snow on top (pale) + dark eave edge
  const ov = 0.7, sl = (sg) => { const ze = sg < 0 ? z0 - ov : z1 + ov, ye = h - ov * rh / (zc - z0); return [[x0 - ov, ye, ze], [x1 + ov, ye, ze], [x1 + ov, h + rh, zc], [x0 - ov, h + rh, zc]]; };
  for (const sg of [-1, 1]) {
    const P = sl(sg), up = vnorm([0, zc - z0, sg * rh]); if (vdot(up, vsub(K.C, cen(P))) <= 0) continue;
    const thick = P.slice(0, 2).map((q) => [q[0], q[1] - 0.25, q[2]]); s += face3(K, [P[0], P[1], thick[1], thick[0]], HK.timberD, { seed: 6604 + sg, w: 3 });   // roof edge
    s += face3(K, P, T3(night ? "#dcdcf4" : "#f8f6fc", up), { seed: 6600 + sg, w: 4 });
    for (let k = 1; k < 7; k++) { const u = k / 7, A = [x0 + (x1 - x0) * h2(k, sg) * 0.8, lerp(P[0][1], P[3][1], u), lerp(P[0][2], P[3][2], u)]; s += line3(K, A, [A[0] + 3 + h2(k, sg) * 5, A[1], A[2]], { seed: 6610 + k + sg * 9, w: 2.2, col: HK.snowS, op: 0.8 }); }
    for (let k = 0; k < 18; k++) { const x = x0 - ov + (x1 - x0 + 2 * ov) * (k + 0.5) / 18, e = [x, P[0][1] - 0.25, P[0][2]]; s += line3(K, e, [x + 0.02, e[1] - 0.25 - h2(k, 9) * 0.5, e[2]], { seed: 6620 + k, w: 6, col: "#e9f0ff", taper: 0.6 }); }   // icicles
  }
  // the two shifted roof tiles (o.tileGap, default on): a dark slit in the snow on the front slope, bare tiles round it
  if (o.tileGap !== false) { const P = sl(-1), up = vnorm([0, zc - z0, -rh]), U = [1, 0, 0], V = vnorm(vsub(P[3], P[0])), G = FARM.tileGap, at = (a, b, d = 0.03) => vadd(vadd(vadd(G, U, a), V, b), up, d);
    if (vdot(up, vsub(K.C, G)) > 0) { s += face3(K, [at(-0.55, -0.32), at(0.6, -0.3), at(0.62, 0.34), at(-0.5, 0.36)], "#8a4e3a", { seed: 6670, w: 3 }); for (let k = 0; k < 5; k++) s += line3(K, at(-0.55 + k * 0.24, -0.3, 0.035), at(-0.55 + k * 0.24, 0.34, 0.035), { seed: 6671 + k, w: 2.2, col: "#5a3028" }); s += face3(K, [at(-0.24, -0.12, 0.04), at(0.26, -0.1, 0.04), at(0.24, 0.02, 0.04), at(-0.25, 0.0, 0.04)], HK.nightD, { seed: 6677, w: 3.4 }) + face3(K, [at(-0.25, 0.0, 0.07), at(0.24, 0.02, 0.07), at(0.22, 0.2, 0.07), at(-0.27, 0.18, 0.07)], "#9c5c44", { seed: 6678, w: 3 }); } }
  // snow drift along the wall foot, a woodpile under the eaves, snow on the sills
  s += face3(K, [[x0 - 0.3, 0, z0 - 0.6], [x1 + 0.3, 0, z0 - 0.6], [x1 + 0.3, 0.35, z0 - 0.02], [x0 - 0.3, 0.35, z0 - 0.02]], T3(night ? "#d0d2f0" : HK.snow, [0, 0.8, -0.6]), { seed: 6630, w: 3 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const x = 6.0 + k * 0.28 + (r % 2) * 0.14, y = 0.2 + r * 0.26, cp = proj(K, [x, y, z0 - 0.45]); if (cp) { const rr = 0.13 * K.f3 / toCam(K, [x, y, z0 - 0.45])[2]; if (rr > 2) s += shape(ell(cp[0], cp[1], rr, rr, 9), mix(HK.plank, PAL.cream, 0.3), { seed: 6640 + r * 9 + k, w: 2.4, jit: rr * 0.06 }) + shape(ell(cp[0], cp[1], rr * 0.4, rr * 0.4, 7), "none", { seed: 6660 + r * 9 + k, w: 1.8, col: PAL.red }); } }
  for (let i = 0; i < 40; i++) { const x = x0 + 0.3 + h2(i, 11) * (xh - 0.6), y = 0.8 + h2(i, 12) * (h - 1.2); s += line3(K, [x, y, z0 - 0.012], [x + 0.03, y + 0.18, z0 - 0.012], { seed: 6700 + i, w: 2.2, col: PAL.red, op: 0.6 }); }   // plaster marks
  // chimney + smoke
  const [cxx, , czz] = FARM.chimney; s += box3(K, [cxx - 0.35, h + rh - 1.0, czz - 0.35], [cxx + 0.35, h + rh + 1.0, czz + 0.35], mix(HK.plaster, PAL.rust, 0.3), 6650);
  { // the attic vent: seated IN the front roof slope (it used to float at the wall plane above the eave), only when the slope faces the camera
    const ov_ = 0.7, ye = h - ov_ * rh / (zc - z0), ze = z0 - ov_, upN = vnorm([0, zc - z0, -rh]), at = (x, u) => vadd([x, ye + (h + rh - ye) * u, ze + (zc - ze) * u], upN, 0.03);
    if (vdot(upN, vsub(K.C, at(4.5, 0.43))) > 0) s += face3(K, [at(4.1, 0.38), at(4.9, 0.38), at(4.9, 0.47), at(4.1, 0.47)], HK.nightD, { seed: 6655, w: 3 }) + line3(K, at(4.1, 0.385), at(4.9, 0.385), { seed: 6656, w: 5, col: HK.snowS });
  }
  if (smoke) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, p = proj(K, [cxx - u * 3.2 + 0.6 * Math.sin(u * 5 + t * 0.8), h + rh + 1.3 + u * 7, czz]); if (p) pts.push(p); } if (pts.length > 3) { const sc = K.f3 / Math.max(1, toCam(K, [cxx, h + rh, czz])[2]); s += `<g opacity="${n(smoke)}">` + tube(pts, [0.6, 0.9, 1.2, 1.5, 1.8].map((v) => v * sc), mix("#e9e6f4", HK.wool, 0.3), { seed: 6660, w: 3.4 }) + dashRow(pts, { seed: 6661, gap: 22, len: 14, col: HK.wool, op: 0.8 }) + `</g>`; } }
  return s + frontC.map((c) => c.svg).join("");
}
function wellDraw() { let s = ""; s += poly(pp(-260, 0, 260, 0, 240, -300, -240, -300), mix(HK.plaster, "#9a948a", 0.5), { seed: 6800, w: 4 }) + masonry(-240, -300, 480, 300, { seed: 6801, course: 60, cracks: 1 }); s += shape(pp(-280, -300, 280, -300, 270, -330, -270, -330), "#f4f4fb", { seed: 6802, jit: 4, w: 3.4 }); for (const x of [-200, 200]) s += poly(pp(x - 16, -320, x + 16, -320, x + 14, -760, x - 14, -760), HK.timber, { seed: 6803 + x, w: 3 }); s += poly(pp(-300, -740, 0, -900, 300, -740, 280, -720, 0, -860, -280, -720), HK.timberD, { seed: 6806, w: 3.6 }) + shape(pp(-300, -745, 0, -905, 300, -745, 0, -880), "#f4f4fb", { seed: 6807, jit: 3, w: 3 }); s += tube(pp(-200, -620, 0, -616, 200, -620), [30, 30, 30], HK.timberD, { seed: 6808 }) + ink(pp(0, -616, 2, -440), { seed: 6809, w: 3 }) + poly(pp(-40, -440, 40, -440, 34, -360, -34, -360), HK.timber, { seed: 6810, w: 3 }); return s; }
function dungDraw() { return shape(pp(-420, 0, -380, -120, -200, -230, 40, -260, 260, -200, 400, -90, 430, 0), "#6e5236", { seed: 6820, jit: 10, w: 4 }) + shape(pp(-300, -150, -120, -230, 60, -250, 240, -190, 120, -170, -100, -160), "#f4f4fb", { seed: 6821, jit: 8, w: 3 }) + ticks(-380, -220, 780, 210, 40, { seed: 6822, len: 26, ang: -0.3, angVar: 1, col: HK.hayS, op: 0.9 }) + ink(pp(240, -200, 260, -420), { seed: 6823, w: 6, col: HK.timber }) + ink(pp(250, -420, 230, -470, 270, -470), { seed: 6824, w: 4, col: HK.iron }); }
const vcross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- hay pile (flat card, base centre at 0,0, ~1300 x 520 px). hollow = the man-shaped hollow pressed into it ("some say")
export function hayPile(o = {}) {
  const { seed = 7000, hollow = 0, w = 650, h = 520 } = o; let s = "";
  const top = pp(-w, 0, -w * 0.92, -h * 0.35, -w * 0.6, -h * 0.8, -w * 0.15, -h, w * 0.3, -h * 0.92, w * 0.75, -h * 0.6, w * 0.98, -h * 0.2, w, 0);
  s += shape(top, HK.hay, { seed, jit: 10, w: 4 }) + shape(pp(w * 0.2, -h * 0.9, w * 0.75, -h * 0.6, w * 0.98, -h * 0.2, w, 0, w * 0.1, 0, w * 0.3, -h * 0.5), HK.hayS, { line: false });
  if (hollow) {   // seen from above-ish: a head dent, shoulders, body, flattened straw lines radiating out
    const hp = pp(-w * 0.42, -h * 0.66, -w * 0.3, -h * 0.82, -w * 0.12, -h * 0.84, w * 0.08, -h * 0.86, w * 0.3, -h * 0.82, w * 0.42, -h * 0.68, w * 0.3, -h * 0.6, w * 0.06, -h * 0.62, -w * 0.12, -h * 0.6, -w * 0.3, -h * 0.58);
    s += g(shape(pp(-w * 0.7, -h * 0.6, -w * 0.62, -h * 0.82, -w * 0.4, -h * 0.86, w * 0.1, -h * 0.9, w * 0.5, -h * 0.84, w * 0.62, -h * 0.66, w * 0.45, -h * 0.56, -w * 0.1, -h * 0.55, -w * 0.5, -h * 0.54), "#7a5a2a", { seed: seed + 1, jit: 3, w: 4.4 }) + shape(ell(-w * 0.56, -h * 0.72, w * 0.11, h * 0.12, 9), "#6a4a22", { seed: seed + 2, w: 3.4 }) + shape(pp(-w * 0.4, -h * 0.62, w * 0.5, -h * 0.66, w * 0.55, -h * 0.6, -w * 0.4, -h * 0.57), "#5e4220", { line: false }), { extra: `opacity="${n(hollow)}"` });   // a man-length dent, head at the left
    s += dashRow(pp(-w * 0.4, -h * 0.6, w * 0.4, -h * 0.64), { seed: seed + 3, gap: 14, len: 20, ang: 0.15, col: HK.hayS, op: hollow }) + dashRow(pp(-w * 0.4, -h * 0.85, w * 0.4, -h * 0.88), { seed: seed + 4, gap: 14, len: 20, ang: -0.15, col: HK.hayS, op: hollow });
  }
  s += ticks(-w * 0.95, -h * 0.95, w * 1.9, h * 0.95, 140, { seed: seed + 5, len: 30, ang: -0.3, angVar: 0.9, col: HK.hayD, op: 0.8, inside: (x, y) => y > -h * (1 - (x / w) ** 2) * 0.95 });
  s += ticks(-w * 0.9, -h * 0.9, w * 1.8, h * 0.9, 60, { seed: seed + 6, len: 26, ang: 0.4, angVar: 0.8, col: "#fbe39a", op: 0.9, tw: 3, inside: (x, y) => y > -h * (1 - (x / w) ** 2) * 0.9 });
  for (let i = 0; i < 9; i++) s += ink(pp(-w * 0.9 + i * w * 0.22, 0, -w * 0.9 + i * w * 0.22 + 20, 34, -w * 0.9 + i * w * 0.22 + 46, 50), { seed: seed + 10 + i, w: 2.4, col: HK.hayD });   // stray straw on the floor
  return s;
}
// ---- SET C: the attic inside. Floor y = 0, ridge y = 3.3 over x = 0, eaves at x = +-3.6; rafters every 0.9 m along z.
// The hatch hole in the floor at x 0.4..1.3, z -0.4..0.4 glows from the lantern below until Andreas climbs through.
export const ATTIC = { hatch: [0.85, 0, 0], hay: [[-2.3, 0, 3.2, 0], [1.9, 0, 5.6, 1], [-1.6, 0, 8.5, 0]] };
export function setAttic(K, t, o = {}) {
  const box3L = (K_, A, B, col, sd, o_ = {}) => box3(K_, A, B, col, sd, { ...o_, tone: T3 });
  const T3 = (c, nr) => toneL(c, nr, LAMPIN);
  const { hollow = 0, hatchGlow = 1, extra = [] } = o; let s = `<rect width="1080" height="1920" fill="${HK.nightD}"/>`;
  const rf = (sd, z) => [sd * 3.6, 0, z], rt = (z) => [0, 3.3, z], nrm = (sd) => vnorm([-sd * 3.3, -3.6, 0]);
  // roof undersides (boards along z), floor boards, then rafters + collars + the purlin, back to front
  for (const sd of [-1, 1]) { s += face3(K, [rf(sd, -3), rt(-3), rt(14), rf(sd, 14)], T3(HK.plankD, nrm(sd)), { seed: 7100 + sd, w: 3 }); for (let k = 1; k < 12; k++) { const u = k / 12, A = [sd * 3.6 * (1 - u), 3.3 * u, -3], B = [sd * 3.6 * (1 - u), 3.3 * u, 14]; s += line3(K, A, B, { seed: 7110 + k + sd * 20, w: 2.6, col: HK.nightD, op: 0.9 }); } }
  for (let i = 0; i < 18; i++) { const x = -3.6 + i * 0.4; if (x + 0.4 > 0.4 && x < 1.3) { s += face3(K, [[x + 0.01, 0, -3], [x + 0.39, 0, -3], [x + 0.39, 0, -0.4], [x + 0.01, 0, -0.4]], T3(h2(i, 2) < 0.3 ? HK.plankD : HK.plank, [0, 1, 0]), { seed: 7200 + i, w: 2.6 }) + face3(K, [[x + 0.01, 0, 0.4], [x + 0.39, 0, 0.4], [x + 0.39, 0, 14], [x + 0.01, 0, 14]], T3(h2(i, 2) < 0.3 ? HK.plankD : HK.plank, [0, 1, 0]), { seed: 7230 + i, w: 2.6 }); } else s += face3(K, [[x + 0.01, 0, -3], [x + 0.39, 0, -3], [x + 0.39, 0, 14], [x + 0.01, 0, 14]], T3(h2(i, 2) < 0.3 ? HK.plankD : HK.plank, [0, 1, 0]), { seed: 7200 + i, w: 2.6 }); }
  const hh = P3(K, [[0.4, 0.001, -0.4], [1.3, 0.001, -0.4], [1.3, 0.001, 0.4], [0.4, 0.001, 0.4]]); if (hh) s += poly(hh, mix(HK.nightD, HK.lamp, 0.85 * hatchGlow), { seed: 7260, w: 4 });
  const items = [];
  for (let z = -2.7; z < 14; z += 0.9) items.push([z, () => { let q = ""; for (const sd of [-1, 1]) { const a = rf(sd, z), b = rt(z), a2 = vadd(a, nrm(sd), 0.2), b2 = vadd(b, nrm(sd), 0.2); q += face3(K, [a, b, [b[0], b[1], z + 0.16], [a[0], a[1], z + 0.16]].map((p) => vadd(p, nrm(sd), 0.2)), T3(HK.timber, nrm(sd)), { seed: 7300 + Math.round(z * 10) + sd, w: 3 }) + face3(K, [a, b, b2, a2], T3(HK.timber, [0, 0, -1]), { seed: 7320 + Math.round(z * 10) + sd, w: 3, nr: [0, 0, -1] }); } if (Math.round(z / 0.9) % 2 === 0) q += box3L(K, [-1.5, 2.0, z], [1.5, 2.18, z + 0.16], HK.timber, 7350 + Math.round(z * 10)); return q; }]);
  extra.concat(ATTIC.hay.map(([x, y, z, hol], i) => ({ pos: [x, y, z], mpp: 0.0026, build: () => hayPile({ seed: 7400 + i * 20, hollow: hol ? hollow : 0 }) }))).forEach((e) => { const c = card(K, e.pos, e.mpp || 0.0024, e.build, e.o || {}); if (c) items.push([e.pos[2] + 0.05, () => c.svg]); });
  items.sort((a, b) => b[0] - a[0]).forEach(([, f]) => { s += f(); });
  return s;
}
// ================================================================ flat rooms (design px 1080 x 1920, drawn for a slow push with oldcel plane())
const beamCeil = (y0, y1, seed) => { let s = poly(pp(-200, -200, 1280, -200, 1280, y1, -200, y1), shade(HK.plank, 0.25), { line: false }); for (let i = -3; i < 12; i++) { const x = i * 120; s += ink(pp(540 + (x - 540) * 1.6, -200, x, y1), { seed: seed + i, w: 3, col: HK.nightD, op: 0.8 }); } for (const y of [y0, (y0 + y1) / 2 + 40]) s += poly(pp(-200, y - 22, 1280, y - 22, 1280, y + 22, -200, y + 22), HK.timber, { seed: seed + 50 + y, w: 3.4 }) + grain(-200, y - 18, 1480, 34, { seed: seed + 60 + y }); return s; };
export function crucifixCorner(o = {}) { const { seed = 7600 } = o; return poly(pp(-90, 0, 90, 0, 70, 30, -70, 30), HK.timber, { seed, w: 3 }) + poly(pp(-12, -220, 12, -220, 12, 0, -12, 0), HK.timberD, { seed: seed + 1, w: 3 }) + poly(pp(-70, -170, 70, -170, 70, -148, -70, -148), HK.timberD, { seed: seed + 2, w: 3 }) + shape(pp(-6, -168, 6, -168, 8, -80, -8, -80), PAL.gold, { seed: seed + 3, w: 2 }) + ink(pp(-60, -160, 0, -150, 60, -160), { seed: seed + 4, w: 5, col: PAL.gold }) + shape(ell(0, -184, 9, 10, 7), PAL.gold, { seed: seed + 5, w: 2 }) + tube(pp(-110, 40, -60, 90, 0, 100, 60, 90, 110, 40), [8, 10, 10, 10, 8], "#6e8f4a", { seed: seed + 6, w: 2.4 }); }   // with a dried palm/box sprig
// BEDROOM: the old couple in the big painted bed under a blue-white checked featherbed; above them the ceiling boards = the attic floor
export function bedroom(t, o = {}) {
  const { eyesOpen = 1, look = [0, -1], dust = 0, wifeAwake = 0 } = o; let s = `<rect width="1080" height="1920" fill="${HK.plaster}"/>`;
  s += beamCeil(160, 560, 7700) + ink(pp(-200, 560, 1280, 560), { seed: 7710, w: 4.4 });
  s += g(crucifixCorner({}), { x: 860, y: 900 }) + poly(rect(140, 680, 220, 300), mix(HK.skyNight, "#8c95d8", 0.4), { seed: 7720, w: 4 }) + ink(pp(250, 680, 250, 980), { seed: 7721, w: 5, col: PAL.cream }) + ink(pp(140, 830, 360, 830), { seed: 7722, w: 5, col: PAL.cream }) + dots(150, 690, 200, 280, 14, { seed: 7723, col: "#ffffff", op: 0.7 }) + poly(rect(126, 980, 248, 22), PAL.cream, { seed: 7724, w: 3 });
  s += masonry(0, 600, 1080, 500, { seed: 7725, course: 64, cracks: 1 }).replace(/opacity="0.8"/g, 'opacity="0.25"');
  // headboard: painted farm furniture (blue-green, red + white flower dabs)
  const hb = pp(110, 1500, 120, 1080, 300, 1010, 540, 990, 780, 1010, 960, 1080, 970, 1500);
  s += poly(hb, "#4f7f86", { seed: 7730, w: 4.4 }) + poly(pp(170, 1450, 180, 1120, 540, 1050, 900, 1120, 910, 1450), "#5f9198", { seed: 7731, w: 3 });
  for (const [x, y] of [[540, 1150], [380, 1180], [700, 1180]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; s += shape(ell(x + Math.cos(a) * 26, y + Math.sin(a) * 26, 18, 14, 7), k % 2 ? PAL.cream : PAL.rust, { seed: 7740 + x + k, w: 2.2 }); } s += shape(ell(x, y, 12, 12, 7), PAL.gold, { seed: 7750 + x, w: 2 }) + tube(pp(x - 90, y + 40, x - 40, y + 30, x, y + 60), [10, 8, 6], "#3e6a4a", { seed: 7752 + x, w: 2 }); }
  // pillows + heads + featherbed
  s += shape(pp(170, 1380, 210, 1300, 470, 1290, 520, 1380, 480, 1460, 200, 1460), PAL.cream, { seed: 7760, w: 3.6 }) + shape(pp(560, 1380, 600, 1300, 870, 1290, 910, 1380, 870, 1460, 590, 1460), PAL.cream, { seed: 7761, w: 3.6 });
  s += g(andreasHead({ look, blink: eyesOpen ? 0 : 1, lid: 0.15, mouth: "tight", brow: -0.6, noHat: true }), { x: 340, y: 1340, sx: 1.05, r: -6 });
  s += g(wifeHead({ blink: wifeAwake ? 0 : 1, look: [0.6, -0.2] }), { x: 730, y: 1350, sx: 1.05, r: 8 });
  const fb = pp(40, 1930, 60, 1500, 200, 1430, 540, 1450, 880, 1430, 1020, 1500, 1040, 1930);
  s += shape(fb, "#e9ecf8", { seed: 7770, jit: 6, w: 4.4, plaid: { id: "bedp", a: HK.bedA, b: "#ffffff", gap: 96, ang: -4, x0: 0, x1: 1080, y0: 1400, y1: 1940, cx: 540, cy: 1700 } });
  s += shape(pp(40, 1930, 60, 1500, 200, 1430, 300, 1600, 260, 1930), PAL.shadow, { line: false }).replace("/>", ' style="mix-blend-mode:multiply" opacity="0.4"/>');
  for (const x of [300, 540, 780]) s += ink(pp(x, 1470, x + 20, 1700, x - 10, 1920), { seed: 7780 + x, w: 3.4, col: PAL.red, op: 0.7 });
  // dust sifting from the board gaps when the steps go over
  if (dust) for (let i = 0; i < 14; i++) { const x = 160 + h2(i, 1) * 760, y = 560 + ((t * 260 + h2(i, 2) * 900) % 900); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + h2(i, 3) * 3)}" fill="#f2e6c8" opacity="${n(0.8 * dust)}"/>`; }
  return s;
}
// STUBE (the family room): green tiled stove, corner bench, table, crucifix corner, hanging oil lamp, snow at the window.
// seats: [{ who, x, e, arms }] people sitting behind the table (the table hides their legs)
export function stube(t, o = {}) {
  const { seats = [], lamp = 1 } = o; let s = `<rect width="1080" height="1920" fill="${HK.plaster}"/>`;
  s += beamCeil(120, 420, 7800) + ink(pp(-200, 420, 1280, 420), { seed: 7810, w: 4.4 });
  s += poly(pp(-200, 1450, 1280, 1450, 1280, 1930, -200, 1930), HK.plank, { seed: 7811, w: 3.6 }) + grain(-200, 1460, 1480, 460, { seed: 7812, dens: 0.6 });
  s += poly(rect(700, 600, 260, 330), mix(HK.skyDawn, "#ffffff", 0.3), { seed: 7820, w: 4 }) + ink(pp(830, 600, 830, 930), { seed: 7821, w: 6, col: HK.timber }) + ink(pp(700, 760, 960, 760), { seed: 7822, w: 6, col: HK.timber }) + shape(pp(700, 930, 960, 930, 960, 880, 880, 900, 800, 870, 700, 900), "#ffffff", { seed: 7823, w: 2.6 });
  s += g(crucifixCorner({}), { x: 1000, y: 560, sx: 0.8 });
  // Kachelofen (left): green tiles in a grid, bench around it
  s += poly(pp(-40, 640, 330, 640, 350, 1470, -40, 1470), HK.tile, { seed: 7830, w: 4.2 }); for (let y = 700; y < 1460; y += 92) for (let x = -40 + ((y / 92) % 2) * 46; x < 340; x += 92) s += shape(pp(x + 8, y + 8, x + 84, y + 8, x + 84, y + 84, x + 8, y + 84), h2(x, y) < 0.5 ? HK.tile : mix(HK.tile, "#ffffff", 0.18), { seed: 7840 + x + y, w: 2.6, jit: 1.5 });
  s += poly(pp(-40, 600, 360, 600, 370, 650, -50, 650), mix(HK.tile, PAL.cream, 0.3), { seed: 7831, w: 3.4 }) + shadowPoly(pp(250, 640, 350, 640, 350, 1470, 250, 1470));
  // people behind the table
  for (const st of seats) s += g(st.fig, { x: st.x, y: 1560, sx: st.sx || 0.82 });
  // table + cloth, bread, cups
  s += poly(pp(240, 1330, 1080, 1330, 1080, 1420, 240, 1420), HK.timber, { seed: 7850, w: 4 }) + poly(pp(220, 1300, 1080, 1300, 1080, 1345, 220, 1345), "#f2ecdc", { seed: 7851, w: 3.4 }) + dashRow(pp(230, 1335, 1080, 1335), { seed: 7852, gap: 18, len: 8, col: PAL.rust, op: 0.9 });
  s += poly(pp(300, 1420, 330, 1420, 330, 1700, 300, 1700), HK.timberD, { seed: 7853, w: 3 }) + g(shape(pp(-70, 0, -52, -30, 0, -38, 52, -30, 70, 0, 50, 26, -50, 26), "#c98a4a", { seed: 7854, jit: 3 }), { x: 560, y: 1290 }) + shape(pp(760, 1240, 820, 1240, 812, 1300, 768, 1300), PAL.cream, { seed: 7855, w: 3 });
  // hanging oil lamp
  s += ink(pp(620, 420, 620, 560), { seed: 7860, w: 3 }) + g(lantern({ lit: lamp, flick: t, seed: 7861 }), { x: 620, y: 560, sx: 0.9 });
  return s;
}

// ================================================================ THE WITNESS (channel cat, Jonny's pick 29 Nov): sits hidden in every case
// Sitting pose for scenes, paws at (0,0), about 520 px tall incl. ears; the bust (head + chest) comes from the host design.
import { cat as witnessBust } from "../channel/someonescrime/hosts.mjs";
export function witness(o = {}) {
  const { tail = 0, seed = 7900 } = o, CAT = "#2b2430"; let s = "";
  s += tube(pp(150, -30, 260, 10 + 30 * Math.sin(tail), 300, 160 + 40 * Math.sin(tail * 0.7), 270, 300), [52, 46, 40, 30], CAT, { seed, w: 3.6 });   // tail hanging over the edge
  s += shape(pp(-190, 0, -210, -120, -160, -250, -60, -300, 60, -300, 160, -250, 215, -120, 190, 0), CAT, { seed: seed + 1, jit: 4, w: 4 });           // haunches
  s += ticks(-180, -280, 360, 260, 18, { seed: seed + 2, len: 22, ang: PI / 2, angVar: 0.4, col: "#5a4e62" });
  for (const x of [-70, 60]) s += shape(ell(x, -10, 46, 22, 8), CAT, { seed: seed + 3 + x, w: 3.2 }) + fine(pp(x - 14, -20, x - 12, 6), { seed: seed + 5 + x, col: "#5a4e62" }) + fine(pp(x + 12, -20, x + 14, 6), { seed: seed + 6 + x, col: "#5a4e62" });
  return s + g(witnessBust({}), { x: 0, y: -520, sx: 0.5 });
}
export const g2 = (svg, x, y, sx = 0.9) => g(svg, { x, y, sx });

// ================================================================ bed cards (the couple / the narrator lying on a pillow)
// inBed: a head card lying on a pillow: the pillow dent shadow behind it, the head tilted. (0,0) = head centre.
export const inBed = (head, o = {}) => { const { tilt = 0, dent = 1 } = o; return shape(ell(0, 40, 150, 105, 16), "#b9a89c", { line: false }).replace("/>", ` opacity="${n(0.55 * dent)}" style="mix-blend-mode:multiply"/>`) + g(head, { r: tilt }); };
// two fists clutching the featherbed edge (k = 0..1 how hard: knuckles whiten, the cloth gathers). (0,0) = centre of the grip
export function quiltGrip(o = {}) {
  const { k = 1, seed = 4950, plain = false } = o; let s = "";
  const cl = plain ? "#c9d3ea" : "#e9ecf8";
  s += shape(pp(-260, 20, -200, -30 - 20 * k, -80, -10, 0, -40 - 26 * k, 90, -8, 200, -34 - 20 * k, 260, 20, 240, 70, -240, 70), cl, { seed, jit: 3, w: 3.6, plaid: plain ? undefined : { id: `qg${seed}`, a: HK.bedA, b: "#ffffff", gap: 56, ang: -6, x0: -300, x1: 300, y0: -120, y1: 120, cx: 0, cy: 0 } });
  for (const x of [-150, 140]) for (let i = 0; i < 4; i++) { const fx = x - 54 + i * 36, sk = mix(PAL.skin, "#ffe6dc", 0.35 * k); s += shape(pp(fx - 18, 30, fx - 20, -14, fx - 8, -30, fx + 8, -30, fx + 20, -14, fx + 18, 30), sk, { seed: seed + 10 + i + x, w: 2.8 }) + fine(pp(fx - 10, -10, fx, -16, fx + 10, -10), { seed: seed + 20 + i + x, w: 2 }) + shape(ell(fx, -22, 6, 5, 6), mix(PAL.skinH, "#ffffff", 0.3), { line: false }); }
  return s + ink(pp(-230, 40, -120, 30, 0, 44, 120, 30, 230, 44), { seed: seed + 40, w: 2.6, col: PAL.red, op: 0.6 });
}
// THE NARRATOR TODAY (only in the modern bedroom): 30s, short messy dark hair, light stubble, grey T-shirt collar
export function sleeperHead(e = {}) {
  const seed = 4960, hw = 56, hh = 70; const { h: b0, SKS } = headBase(seed, hw, hh, 1.0, e); let h = b0;
  h += face(seed, hw, hh, e, { er: hw * 0.17, ex: hw * 0.31, nose: 1.0, bags: 2, SKS }) + dots(-hw * 0.75, hh * 0.35, hw * 1.5, hh * 0.6, 34, { seed: seed + 20, col: "#6a5a5a", r0: 1.2, op: 0.6 });
  h += shape(pp(0, -hh * 1.1, -hw * 0.95, -hh * 0.8, -hw * 1.05, -hh * 0.1, -hw * 0.8, -hh * 0.35, -hw * 0.5, -hh * 0.62, -hw * 0.1, -hh * 0.5, hw * 0.3, -hh * 0.66, hw * 0.75, -hh * 0.42, hw * 1.05, -hh * 0.05, hw * 1.0, -hh * 0.78), "#3b2a26", { seed: seed + 30, jit: 3, w: 3.4 });
  for (let i = 0; i < 6; i++) h += ink(pp(-hw * 0.7 + i * hw * 0.28, -hh * 0.95, -hw * 0.6 + i * hw * 0.28 + 6, -hh * 0.7), { seed: seed + 40 + i, w: 2.2, col: "#6b5048", op: 0.9 });
  return h + shape(pp(-hw * 0.9, hh * 1.05, -hw * 0.3, hh * 1.25, hw * 0.3, hh * 1.25, hw * 0.9, hh * 1.05, hw * 1.1, hh * 1.4, -hw * 1.1, hh * 1.4), "#8f93a8", { seed: seed + 50, w: 3 });
}
// LITTLE JOSEF (2): round head, wisps of light hair, big eyes, rosy cheeks, a blue smock and bib. Only at the warm table.
export function boyHead(e = {}) {
  const seed = 4980, hw = 50, hh = 48; const { h: b0, SKS } = headBase(seed, hw, hh, 1.15, e); let h = b0;
  h += face(seed, hw, hh, { mouth: "o", ...e }, { er: hw * 0.21, ex: hw * 0.32, nose: 0.5, bags: 0, SKS }) + shape(ell(-hw * 0.6, hh * 0.35, hw * 0.18, hh * 0.12, 7), "#f6a29b", { line: false }) + shape(ell(hw * 0.6, hh * 0.35, hw * 0.18, hh * 0.12, 7), "#f6a29b", { line: false });
  for (let i = 0; i < 7; i++) h += ink(pp(-hw * 0.5 + i * hw * 0.16, -hh * 0.82, -hw * 0.45 + i * hw * 0.16 + 8 * Math.sin(i * 2), -hh * 1.12, -hw * 0.4 + i * hw * 0.16 + 14, -hh * 1.2), { seed: seed + 30 + i, w: 3, col: "#c08a4a" });
  return h + shape(ell(hw * 1.0, -hh * 0.05, hw * 0.16, hh * 0.24, 7), PAL.skin, { seed: seed + 40, w: 2.6 }) + shape(ell(-hw * 1.0, -hh * 0.05, hw * 0.16, hh * 0.24, 7), PAL.skin, { seed: seed + 41, w: 2.6 });
}
export const josef = (o = {}) => person({ seed: 4990, bw: 62, bh: 120, legH: 70, body: "#8fa6d8", bodyS: "#6f86bc", legs: "#8fa6d8", skirt: false, apron: "#f4ead8", arms: ["hold", "reach"], buttons: false, head: boyHead(o.e || {}), hs: 1.25, ...o });

// THE MECHANIC (Albert Hofner, 1922): wiry, oil-stained blue overalls over a collarless shirt, flat cap pushed back,
// a pencil behind the ear, whistling. He fixes the motor in the shed, never looks up.
export function mechanicHead(e = {}) {
  const seed = 5010, hw = 56, hh = 72; const { h: b0, SKS } = headBase(seed, hw, hh, 1.0, e); let h = b0;
  if (e.back) return b0 + shape(pp(-hw * 0.8, hh * 0.05, -hw * 0.85, hh * 0.7, -hw * 0.45, hh * 1.0, hw * 0.45, hh * 1.0, hw * 0.85, hh * 0.7, hw * 0.8, hh * 0.05), "#6a4a38", { seed: seed + 40, jit: 2, w: 3.2 }) + shape(pp(-hw * 1.1, -hh * 0.1, -hw * 1.05, -hh * 0.85, -hw * 0.3, -hh * 1.12, hw * 0.6, -hh * 1.05, hw * 1.1, -hh * 0.7, hw * 1.12, -hh * 0.1, 0, hh * 0.08), "#4b4a58", { seed: seed + 30, jit: 2, w: 3.4 }) + dashRow(pp(-hw * 0.9, -hh * 0.5, 0, -hh * 0.9, hw * 0.9, -hh * 0.5), { seed: seed + 31, gap: 11, len: 8 }) + shape(ell(-hw * 1.02, hh * 0.1, hw * 0.15, hh * 0.22, 7), PAL.skin, { seed: seed + 35, w: 3 }) + shape(ell(hw * 1.02, hh * 0.1, hw * 0.15, hh * 0.22, 7), SKS, { seed: seed + 36, w: 3 });
  h += face(seed, hw, hh, { mouth: "o", ...e }, { er: hw * 0.15, ex: hw * 0.31, nose: 1.15, bags: 1, SKS }) + dots(-hw * 0.7, hh * 0.3, hw * 1.4, hh * 0.6, 30, { seed: seed + 20, col: "#7a6a6a", r0: 1.3, op: 0.7 }) + shape(ell(-hw * 0.45, hh * 0.5, hw * 0.16, hh * 0.08, 6), "#4a3a38", { line: false }).replace("/>", ' opacity="0.35"/>');
  h += shape(pp(-hw * 1.08, -hh * 0.35, -hw * 1.0, -hh * 0.85, -hw * 0.3, -hh * 1.12, hw * 0.6, -hh * 1.05, hw * 1.15, -hh * 0.7, hw * 1.7, -hh * 0.5, hw * 1.1, -hh * 0.38, 0, -hh * 0.5), "#4b4a58", { seed: seed + 30, jit: 2, w: 3.4 }) + dashRow(pp(-hw * 0.9, -hh * 0.55, 0, -hh * 0.95, hw * 1.0, -hh * 0.7), { seed: seed + 31, gap: 11, len: 8 }) + ink(pp(-hw * 0.9, -hh * 0.42, hw * 1.0, -hh * 0.45), { seed: seed + 32, w: 3, col: PAL.red, op: 0.6 });
  h += shape(pp(-hw * 1.05, -hh * 0.35, -hw * 1.12, hh * 0.1, -hw * 0.95, -hh * 0.05), "#6b4a3a", { seed: seed + 33, w: 2.4 }) + tube(pp(hw * 0.95, -hh * 0.55, hw * 1.25, -hh * 0.05), [9, 8], PAL.gold, { seed: seed + 34, w: 2 });
  return h + shape(ell(-hw * 1.02, 0, hw * 0.17, hh * 0.24, 7), PAL.skin, { seed: seed + 35, w: 3 }) + shape(ell(hw * 1.02, 0, hw * 0.17, hh * 0.24, 7), SKS, { seed: seed + 36, w: 3 });
}
export const mechanic = (o = {}) => { const ov = "#4f6aa8"; const f = person({ seed: 5050, bw: 104, bh: 320, legH: 250, body: ov, bodyS: "#3c5288", legs: ov, boot: "#3a2a22", collar: "#d9d0c0", buttons: false, arms: ["reach", "hold"], head: mechanicHead({ ...(o.e || {}), back: o.back }), patch: { col: "#3c5288", at: [[0.25, -120]] }, stitch: PAL.cream, ...o }); return f + (o.back ? "" : poly(pp(-44, -500, 44, -500, 40, -420, -40, -420), ov, { seed: 5060, w: 2.6 }) + dashRow(pp(-44, -500, 44, -500, 40, -420, -40, -420, -44, -500), { seed: 5061, gap: 9, len: 6, col: PAL.cream, op: 0.9 }) + [-40, 40].map((x, k) => shape(ell(x, -560, 9, 9, 7), PAL.gold, { seed: 5062 + k, w: 2 })).join("") + shape(ell(30, -300, 40, 22, 9), "#2a2430", { line: false }).replace("/>", ' opacity="0.35"/>') + tube(pp(54, -470, 60, -400), [10, 8], "#c9c3b4", { seed: 5064, w: 2 })); };
// FRANZISKA (Maria's younger sister, 30s): slim, quick, a knitted red-brown shawl crossed over her chest, hair in a
// braided crown, kind eyes; she walks Maria to the farm and leaves again.
export function franziskaHead(e = {}) {
  const seed = 5110, hw = 52, hh = 68; const { h: b0, SKS } = headBase(seed, hw, hh, 0.95, e); let h = "";
  const hair = "#7a4a30";
  h += shape(ell(0, -hh * 0.2, hw * 1.12, hh * 1.0, 16), hair, { seed: seed + 1, w: 3.2 }) + b0;
  h += face(seed, hw, hh, { mouth: "line", ...e }, { er: hw * 0.18, ex: hw * 0.3, nose: 0.85, bags: 1, SKS }) + shape(ell(-hw * 0.55, hh * 0.32, hw * 0.15, hh * 0.09, 7), "#f6a29b", { line: false }) + shape(ell(hw * 0.55, hh * 0.32, hw * 0.15, hh * 0.09, 7), "#f6a29b", { line: false });
  h += shape(pp(0, -hh * 1.1, -hw * 1.02, -hh * 0.75, -hw * 1.05, -hh * 0.1, -hw * 0.8, -hh * 0.4, -hw * 0.3, -hh * 0.58, hw * 0.3, -hh * 0.58, hw * 0.8, -hh * 0.4, hw * 1.05, -hh * 0.1, hw * 1.02, -hh * 0.75), hair, { seed: seed + 2, jit: 2, w: 3.2 });
  const crown = pp(-hw * 1.05, -hh * 0.75, -hw * 0.5, -hh * 1.12, hw * 0.5, -hh * 1.12, hw * 1.05, -hh * 0.75); h += tube(crown, [26, 30, 30, 26], mix(hair, "#a86a40", 0.4), { seed: seed + 3, w: 2.8 }) + dashRow(crown, { seed: seed + 4, gap: 12, len: 16, ang: 1.0, col: PAL.ink, op: 0.8 });
  for (let i = 0; i < 4; i++) h += fine(pp(-hw * 0.6 + i * hw * 0.35, -hh * 0.62, -hw * 0.5 + i * hw * 0.35, -hh * 0.9), { seed: seed + 10 + i, col: "#4a2e20" });
  return h;
}
export const franziska = (o = {}) => { const f = person({ seed: 5150, bw: 96, bh: 290, legH: 220, body: "#5a7a4e", bodyS: "#44603a", skirt: true, apron: "#e6d9b8", head: franziskaHead({ ...(o.e || {}) }), headY: -10, ...o }); if (o.back) return f; const top = -510, sh = "#d49a2a"; return f + shape(pp(-70, top - 4, 0, top + 120, 70, top - 4, 92, top + 60, 60, top + 190, 0, top + 230, -60, top + 190, -92, top + 60), sh, { seed: 5160, jit: 2, w: 3.4 }) + Array.from({ length: 5 }, (_, i) => dashRow(pp(-80 + i * 6, top + 20 + i * 38, 0, top + 80 + i * 36, 80 - i * 6, top + 20 + i * 38), { seed: 5161 + i, gap: 12, len: 10, ang: 0.8, col: PAL.red, op: 0.7 })).join("") + [-40, -10, 20, 50].map((x, k) => ink(pp(x, top + 230, x + 4, top + 290), { seed: 5170 + k, w: 4, col: sh })).join(""); };

// Only in the mirror, PART B: shots 18-31 (composer SB, 23 Dec 2026). The framings: legend-bd-scene-b-kit.mjs. Spec: storyboards/series/legend/balete-drive/SHOT-SPEC.md.
// draw(shot, t, x): t = board second, x = the board's kit (t0, t1, cues, word, talk). Every shot is keyed on x.cues / x.word, never on bare seconds. One function per shot, S["18"] ...
import * as K from "./legend-bd-scene-b-kit.mjs";
const { BD, BP, OUT, LD, E, M, lerp, clamp, ez, er, ramp, keyed, pulse, expr, scr, glow, blinkAt, r1 } = K, { hash } = BD;
const S = {};
export function draw(shot, t, x) { if (!S[shot]) throw new Error(`scene-b: no shot "${shot}" (${Object.keys(S).join(", ")})`); return S[shot](t, x); }
// a slow camera move over the whole shot: linear, so it never stops inside it
const push = (t, x, z0, z1, p, d = [0, 0]) => { const u = (t - x.t0) / (x.t1 - x.t0); return [lerp(z0, z1, u), p, [d[0] * u, d[1] * u], 0]; };
// lightning: a hard first stroke, a gap, a second one, then it dies away
const flash = (t, t0) => { const u = t - t0; return u < 0 ? 0 : u < 0.1 ? 1 : u < 0.19 ? 0.35 : u < 0.36 ? 0.95 : 0.95 * Math.exp(-(u - 0.36) * 3.2); };
// SHOT 1 AND SHOT 31 ARE ONE PICTURE: the push of shot 1 (legend-bd-scene-a.mjs "1") second for second; 31 runs on after shot 1's end, ever slower, so the mirror's right edge stays in the picture
export const FRONT_PUSH = { z0: 1.002, z1: 1.042, at: [420, 900], dur: 2.2333 };
const frontCam = (s) => { const { z0, z1, at, dur } = FRONT_PUSH, v = (z1 - z0) / dur, r = s - dur; return [r <= 0 ? z0 + v * s : z1 + 0.024 * (1 - Math.exp(-r * v / 0.024)), at, [0, 0], 0]; };

// 18: lightning, the tree wide as a house. He brakes on "tree": the nose dips, the roots that hang over the road swing against the glass
S["18"] = (t, x) => {
  const c = x.cues, tb = c.brake, near = ramp(t, x.t0 - 0.35, tb + 0.55), br = er(t, tb, tb + 0.22) * (1 - 0.8 * er(t, tb + 0.42, tb + 0.8)), kick = pulse(t, tb + 0.3, 1.15, 1.7), drive = 1 - er(t, tb, tb + 0.6), f = flash(t, c.flash2) * 0.9, z = ramp(t, tb - 0.75, tb + 0.55), zz = 1 - (1 - z) ** 2;
  // the nearest roots of the curtain: they come at the glass from above and knock on it when he stands
  const hang = () => { if (z <= 0) return ""; const L = [[-60, 620, 26, 1], [120, 420, 18, 2], [262, 760, 30, 3], [420, 380, 16, 4], [860, 560, 24, 6], [980, 800, 34, 7], [1090, 480, 22, 8]].map(([px, len, w, seed]) => ({ x: 540 + (px - 540) * lerp(0.55, 1.08, zz), y: lerp(-260, 60, zz), len: len * lerp(0.55, 1.12, zz) + 120, w: w * lerp(0.5, 1.15, zz), seed, tone: 0.75 })); return `<g opacity="${r1(10 * clamp(z * 4)) / 10}">${OUT.hangs(L, t, { p: OUT.pal(0.05), iw: 5, wind: 0.2 - 1.9 * kick - 0.7 * br, sway: 1.1, rim: 0.7 })}</g>`; };
  return K.out({ t, mood: ["road", "night", 0.25], street: "OUT_TREE", world: { near, brake: br, flash: Math.max(f, 0.06), creep: 0.35 + 0.06 * (t - x.t0) }, hang, mirror: "towel", drive, steer: 3 * Math.sin((t - x.t0) * 2.1) * drive, taxi: { track: 8 * Math.min(t - x.t0, tb - x.t0 + 0.3) , towelSince: 9, flash: f * 0.7 },
    him: { grip: 0.35 + 0.65 * er(t, tb - 0.1, tb + 0.1), breath: 1.6 }, cam: [1.03 + 0.03 * ramp(t, x.t0, tb) + 0.022 * br, [560, 900], [0, -16 * br + 9 * pulse(t, tb + 0.34, 2.2, 5)], 0.35 * kick] });
};

// 19: behind him the dent rises, creaking, THEN the door swings open by itself. One step in the water, nobody
S["19"] = (t, x) => {
  const c = x.cues, u0 = c.seatUp, d0 = c.backDoor, st = clamp((t - u0) / 0.95), step = (Math.floor(st * 5) + ez(clamp((st * 5 % 1) * 1.9))) / 5, press = 1 - (st >= 1 ? 1 : step) - 0.06 * pulse(t, u0 + 0.98, 3, 5), shiver = 0.09 * Math.max(0, pulse(t, d0 + 0.62, 5, 5)), door = ramp(t, d0, d0 + 0.85), jolt = pulse(t, d0 + 0.8, 3.2, 6);
  const sp = t - (d0 + 0.62), to = er(t, d0 - 0.1, d0 + 0.75);      // the step is heard and seen as soon as the door is open; the camera drifts to it
  return K.rear({ t, press: clamp(press + shiver), door, over: nightIn(ramp(door, 0.45, 1)) + (sp > 0 && sp < 0.75 ? stepInWater(72, 1470, sp) : ""), cam: [lerp(1.02, 1.06, ramp(t, x.t0, d0)) + 0.34 * to, [lerp(-60, 0, to), lerp(1180, 1150, to)], [58 * to + 2.4 * jolt, 3 * jolt], 0], taxi: { lamp: door > 0 ? 0.2 + 0.8 * ez(ramp(t, d0 + 0.1, d0 + 0.3)) * (hash(Math.floor(t * 15)) > 0.25 || t > d0 + 0.5 ? 1 : 0.35) : 0 },
    him: { breath: 0.15, sweat: 1, headYaw: 0, headPitch: 1.5 * er(t, u0 + 0.1, u0 + 0.5) - 2 * er(t, d0 + 0.05, d0 + 0.2), shrug: 0.25 * er(t, u0, u0 + 0.4) + 0.5 * er(t, d0 + 0.02, d0 + 0.14), look: [-0.1 * er(t, d0, d0 + 0.2), 0] } });
};
// outside the open door the night is black: the lamp in the roof does not reach out there
const nightIn = (a) => (a <= 0 ? "" : `<linearGradient id="nightg" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="860"><stop offset="0" stop-color="${E.ink}" stop-opacity="0"/><stop offset="1" stop-color="${E.ink}" stop-opacity="${r1(10 * 0.6 * a) / 10}"/></linearGradient><path d="M-90 600H164L167 1500L120 1560H-90Z" fill="url(#nightg)"/>`);
// a foot nobody sees comes down in the water: a crown of drops, a ring that runs out
function stepInWater(x, y, s) {
  const u = s / 0.7; let d = ""; for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.08 + 0.84 * (i / 10)), v = 300 + 190 * hash(i * 3), px = x + Math.cos(a) * v * s * 0.72, py = y + Math.sin(a) * v * s * 1.5 + 620 * s * s, r = (5 + 6.5 * hash(i)) * (1 - 0.5 * u); if (py > y + 14) continue; d += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="${r1(r * 0.75)}" ry="${r1(r * 1.35)}"/>`; }
  const ring = (k, w, a) => `<ellipse cx="${x}" cy="${y}" rx="${r1((20 + 120 * u) * k)}" ry="${r1((7 + 40 * u) * k)}" fill="none" stroke="${E.drop}" stroke-width="${r1(w * (1 - u))}" opacity="${r1(10 * a * (1 - u)) / 10}"/>`;
  return `<clipPath id="stepw"><path d="M-20 460H168V1660H-20Z"/></clipPath><g clip-path="url(#stepw)">${ring(1, 9, 1)}${ring(0.55, 6, 0.9)}<g fill="${E.drop}" stroke="${E.ink}" stroke-width="1.6">${d}</g></g>`;
}

// 20: the warmest picture in the taxi. He pulls the towel off: only the back seat. A beat. He laughs, wipes his eyes. The three dents are still there
S["20"] = (t, x) => {
  const c = x.cues, p0 = c.towelOff - 0.42, pl = ramp(t, p0, p0 + 1.3), e0 = x.word("L18", "empty.") + 0.12, eu = ramp(t, e0, e0 + 1.75), la = er(t, c.towelOff + 1.2, c.towelOff + 1.7), ha = la * (0.35 + 0.65 * (1 - er(t, x.t1 - 0.7, x.t1))), shake = ha * Math.abs(Math.sin((t - x.t0) * 11.5)), lamp = er(t, x.t0 + 0.12, x.t0 + 0.3);
  const away = (u) => (u <= 0 || u >= 1 ? 0 : er(u, 0.01, 0.045) * (1 - er(u, 0.93, 0.97)));      // the arm goes up: the cloth is pulled flat, the dents come back when the hand is on the wheel again
  const free = pl > 0 && pl < 1 ? { do: "pull", u: pl, fly: false } : eu > 0 && eu < 1 ? { do: "eyes", u: eu } : undefined, up = er(t, x.t0 + 0.1, x.t0 + 0.35);
  return K.frontIn({ t, mood: "hope", drive: 0, mirror: pl > 0.83 ? "empty" : "towel", pull: ramp(pl, 0.29, 0.63), pressed: 0.7 * (1 - away(pl)) * (1 - away(eu)), taxi: { lamp: 0.95 * lamp, warm: 0.45 + 0.35 * lamp, towelSince: 9 }, cam: push(t, x, 1.045, 1.0, [560, 620]),
    him: { dashClip: true, free, mirror: { x0: 20, x1: 1000, y0: 262, y1: 738 }, dashAt: [330, 2060], expr: expr(t, [[0, "dread"], [c.towelOff + 0.25, "eyesUp", 0.25], [c.towelOff + 0.95, "relief", 0.35], [c.towelOff + 1.35, "laughCry", 0.4]]), talk: x.talk("L19", t), sweat: 0.6, tear: 0.5 * er(t, e0 - 0.3, e0 + 0.6) * (1 - er(t, e0 + 0.9, e0 + 1.1)), headPitch: -9 * up * (1 - la) + 7 * er(t, e0, e0 + 0.4) * (1 - er(t, e0 + 1.3, e0 + 1.8)) + 2.5 * shake, headRoll: -4 * la * Math.sin((t - x.t0) * 2.3) , headYaw: -9 * er(t, p0 + 0.1, p0 + 0.45) * (1 - er(t, p0 + 0.9, p0 + 1.3)), shrug: 0.45 * (1 - er(t, c.towelOff + 0.7, c.towelOff + 1.3)) + 0.3 * shake, lean: 0.12 * la, blink: la > 0.3 ? 0 : blinkAt(t, 3) } });
};

// 21: the white lamp dies; a beat; then the metal round it folds inward by itself, four jerks. Behind the glass he starts up; his door opens
S["21"] = (t, x) => {
  const c = x.cues, out = c.lampOut, u = t - out, lr = t < out - 0.62 ? 1 : t >= out ? 0 : [1, 0.25, 0.9, 0.1, 0.7, 1, 0.3, 0.8][Math.min(7, Math.floor((t - out + 0.62) / 0.0775))], jerk = c.dents.reduce((a, d, i) => a + pulse(t, d, 5.5, 7) * [1, 0.8, 1.1, 0.7][i], 0), d0 = c.dents[0], dr = ramp(t, c.dents[3] + 0.12, x.t1 - 0.02);
  const seen = er(t, out + 0.1, out + 0.3), up = er(t, d0 + 0.05, d0 + 0.22) - 0.12 * pulse(t, d0 + 0.22, 2.5, 5);
  return K.nose({ t, world: { way: 0, rain: 0.32, car: { right: u >= 0 ? "dead" : "white", lightR: lr, lightL: 1, dent: ramp(t, c.dentFrom, c.dentTo), driverDoor: ez(dr), inside: 0.75 + 0.25 * ez(dr), bounce: 7 * jerk, roll: 0.35 * jerk, wipe: BP.WIPE(t).a } },
    cam: [1 + 0.05 * ramp(t, x.t0, x.t1) + 0.075 * er(t, out - 0.25, d0 + 1.1), [905, 1200], [3 * jerk, 5 * jerk], 0],
    him: { towel: "none", expr: expr(t, [[0, "dadSmile"], [out - 0.45, "smileDies", 0.25], [out + 0.12, "puzzled", 0.25], [d0 + 0.04, "brake", 0.12], [c.dents[2], "dread", 0.3]]), headPitch: lerp(-2, 9, seen), headYaw: 7 * seen, look: [0.35 * seen, 0.5 * seen], lean: 0.5 * seen, shrug: 0.7 * up } });
};

// 22: the shoe. He looks from the dent down to it; on "knows" his face goes empty. One root tightens
S["22"] = (t, x) => {
  const c = x.cues, w = (n) => x.word("L21", n), a = w("shoe."), k = w("knows"), ey = er(t, a - 0.3, a - 0.1), hd = er(t, a - 0.18, a + 0.3), kn = er(t, k, k + 0.5), g = er(t, k - 0.2, k + 1.2);
  const grow = () => OUT.grow([[1010, 1530], [930, 1560], [850, 1512], [770, 1470], [690, 1476], [610, 1540], [560, 1622]], 40, 13, lerp(0.34, 1, g), { iw: 6, seed: 23, t });
  // the street, the car and he stand 1.27 x nearer than the plan; the yellow lamp shines up into his face. On "knows": brows up in the middle, corners down, the eyes close for a moment
  const Z = 1.27, P = [985, 1330], L = [P[0] + Z * (290 - P[0]), P[1] + Z * (994 - P[1])], bm = 0.93 + 0.07 * Math.sin(t * 9.1) * Math.sin(t * 2.3), shut = er(t, k + 0.12, k + 0.34) * (1 - er(t, k + 0.72, k + 0.98));
  return K.shoe({ t, near: Z, nearAt: P, world: { beam: bm, lampAt: L, lampK: Z }, grow, cam: push(t, x, 1.0, 1.08, [900, 1000]),
    him: { expr: expr(t, [[0, { name: "puzzled", mx: 0, ms: -0.6 }], [a - 0.05, "dread", 0.35], [k, { name: "knows", ms: -1.35, mo: 0.004, mr: 0, mw: 0.92, bi: 0.074, bo: -0.04, wr: 1, nl: 1 }, 0.4]]), headYaw: keyed(t, [[x.t0, -30], [a - 0.18, -30], [a + 0.3, -20]]), headPitch: lerp(4, 11, hd) + 5 * kn, headRoll: -5 * kn, look: [lerp(-0.7, -0.35, ey), lerp(0.2, 0.75, ey)], shrug: 0.55 * (1 - kn), breath: 1.3 - 0.9 * kn, under: 0.95 * bm, wet: 0.4, tear: 0.35 * er(t, k + 0.7, x.t1), blink: Math.max(shut, t > a - 0.1 ? 0 : blinkAt(t, 3)) } });
};

// 23: that night, three quick pictures
S["23a"] = (t, x) => { const s = t - x.t0, u = s / (x.t1 - x.t0); return K.nose({ view: "RACE_FRONT", t, world: { come: 0.12 + 0.86 * u ** 1.6, way: -26 * s, rain: 0.9, car: { bounce: 5 * Math.sin(t * 23) * (0.4 + u), roll: 0.5 * Math.sin(t * 9.3) } }, cam: [1 + 0.05 * u, [540, 1200], [0, 0], 1.6 * Math.sin(s * 2.4) - 0.8], him: { towel: "none", expr: "forced", look: [0, 0.1] } }); };
S["23b"] = (t, x) => {
  const s = t - x.t0, sl = keyed(s, [[0, -0.55], [0.12, -0.6], [0.72, 1], [0.95, 0.86], [1.4, 0.1]]), lag = keyed(s, [[0, -0.35], [0.24, -0.6], [0.92, 1.15], [1.18, 0.8], [1.5, 0.25]]), lt = (s * 1.35) % 1.05, lx = lerp(1500, -420, lt);
  return K.raceSeat({ t, taxi: { slide: sl, slideLag: lag, track: 22 * s }, cam: [1.05 + 0.03 * s, [560, 1200], [-14 * sl, 3 * Math.sin(t * 27)], -3.2 * sl], over: scr(`<path d="M${r1(lx - 130)} -40L${r1(lx + 150)} -40L${r1(lx - 230)} 1960L${r1(lx - 560)} 1960Z" fill="${E.yellow}" opacity=".16"/><path d="M${r1(lx - 50)} -40L${r1(lx + 80)} -40L${r1(lx - 320)} 1960L${r1(lx - 470)} 1960Z" fill="${E.yellowL}" opacity=".16"/>`) });
};
S["23c"] = (t, x) => {
  const c = x.cues, s = t - x.t0, on = t >= c.dress && t < c.bang, way = 26 * s + 9 * s * s;
  // four frames: she stands ON the road, solid, white in both lamps, arms thrown up, the face seen
  const lit = (W) => { if (!on) return ""; const d = W.at("dress"), z = 1 + 0.28 * ramp(t, c.dress, c.bang), k = (d.h * 1.1 / 5.85) * z, Y = d.y + 78, w = K.womanBody("blink", { face: true, x: d.x - 20, y: Y - 5.33 * k, k, t, expr: "shock", look: [-0.1, 0.35], blink: 0, roll: 5, wet: 0.3, rim: E.yellowL }), sh = `<ellipse cx="${r1(d.x - 14)}" cy="${r1(Y - 0.02 * k)}" rx="${r1(1.0 * k)}" ry="${r1(0.12 * k)}" fill="${E.ink}" opacity=".55"/>`; return scr(glow(d.x, d.y - 230, 460, 560, E.yellowL, 0.45)) + sh + K.lampLit(w.svg, { x: d.x, w: 2.4 * k, y0: Y, y1: Y - 6.7 * k, a: 0.9 }); };
  return K.out({ t, mood: "past", street: "RACE_BEAM", world: { way }, lit, mirror: "open", drive: 1, steer: keyed(s, [[0, -7], [0.7, 6], [1.3, -4], [1.46, on ? 13 : -4]]), taxi: { old: true, reflect: false, phone: false, track: way, towelSince: 0 }, him: { grip: 0.7 }, cam: [1.02 + 0.05 * (s / 1.6) ** 2, [560, 1000], [4 * Math.sin(t * 19), 5 * Math.sin(t * 25)], 1.1 * Math.sin(s * 3.1)] });
};

// 24: what his mirror saw. The camera HOLDS. She lifts one hand; his hands grip, the road falls away; the rain takes her
S["24"] = (t, x) => {
  const c = x.cues, L = "L23", up = er(t, x.word(L, "her") - 0.15, x.word(L, "in") + 0.75), a0 = c.away + 0.3, away = ramp(t, a0, x.t1 + 0.35), go = er(t, a0 - 0.1, a0 + 0.7), s = Math.max(0, t - a0), way = 3.2 * s * s * (s < 1.4 ? 1 : 0) + (s >= 1.4 ? 3.2 * 1.96 + 8.96 * (s - 1.4) : 0), tn = er(t, x.word("L24", "turn") - 0.1, x.word("L24", "turn") + 0.3);
  return K.past({ t, away, u: up * (1 - 0.35 * er(t, a0 + 1.2, a0 + 2.4)), big: lerp(1.5, 1.2, ez(away * 2)), lift: 62 * (1 - away) ** 3, drive: 0.16 + 0.84 * go, steer: 0, world: { way }, taxi: { track: way }, him: { grip: 0.15 + 0.55 * er(t, c.away - 0.15, c.away + 0.05) + 0.3 * tn, breath: 1.6 } });
};

// 25: right behind him the roots part, SHE STANDS THERE, big: her lamp comes on and falls over his shoulder and cheek, the other half stays in the dark, a hand of roots feels round the curtain's edge. He does not turn; only his eyes go to the side
S["25"] = (t, x) => {
  const c = x.cues, li = LD.flicker(t, c.light2), a = x.word("L25", "Look"), feel = er(t, c.light2 + 0.15, c.light2 + 0.45), sd = er(t, a - 0.12, a + 0.1);
  return K.reveal({ t, grip: ramp(t, c.part + 0.55, c.part + 2.1), her: { look: [lerp(0.1, -0.35, sd), lerp(0.2, 0.75, sd)] }, part: ramp(t, c.part, c.part + 1.4), light: li, creep: 20 + (t - x.t0), talk: x.talk("L25", t), cam: push(t, x, 1.0, 1.05, [600, 760]),
    him: { yaw: 5, expr: expr(t, [[0, "guilt"], [c.light2 + 0.12, "torn", 0.35]]), headPitch: -7 * feel, headYaw: 6 + 2 * sd, look: [0.85 * sd, lerp(0.35, -0.1, feel) ], shrug: 0.15 + 0.5 * feel, breath: 1.2 - 0.9 * feel, sweat: 0.6, tear: 0.35 * er(t, a, x.t1) } });
};

// 26: the open warm door, the cake, his girl. The engine shakes the car. From "done" on three root fingers feel in from the left
S["26"] = (t, x) => { const d = x.word("L26", "done"), q = [1.5 * Math.sin(t * 53), 2.2 * Math.sin(t * 61 + 1)], sw = er(t, x.t0, x.t0 + 0.5); return K.pov({ t, u: 0.98 * er(t, d - 0.45, x.t1 - 0.25), shake: q, cam: [lerp(1.0, 1.1, ramp(t, x.t0, x.t1)), [420, 850], [q[0] * 0.5 + 9 * Math.sin((t - x.t0) * 1.7), q[1] * 0.5 + 6 * Math.sin((t - x.t0) * 2.6) - 6 * sw], 0.35 * Math.sin((t - x.t0) * 1.3)] }); };

// 27: he shuts his eyes, turns with shut eyes, opens them: afraid, then soft
S["27"] = (t, x) => {
  const c = x.cues, w = x.word("L27", "turns"), s0 = c.shutEyes, o0 = c.openEyes, yaw = -38 * er(t, w - 0.25, o0 - 0.1) - 2.5 * pulse(t, o0 - 0.12, 1.4, 4), tu = er(t, w - 0.3, o0), tr = Math.sin(t * 19) * 0.5 * (1 - er(t, s0, s0 + 0.4));
  return K.turn({ t, light: [lerp(60, 720, tu), lerp(820, 940, tu), 0.34 + 0.2 * tu], cam: push(t, x, 1.045, 1.09, [540, 880]),
    him: { expr: expr(t, [[0, "torn"], [s0, "shutCalm", 0.32], [o0, "afraid", 0.16], [o0 + 0.26, "open", 0.25]]), headYaw: yaw, headPitch: 5 * er(t, s0, s0 + 0.5) - 6 * er(t, w - 0.1, o0 + 0.1), headRoll: -3 * Math.sin(Math.PI * tu) + tr * 0.4, tear: 0.1 + 0.75 * er(t, s0 + 0.2, x.t1), look: [-0.35 * er(t, o0, o0 + 0.2), 0.1], breath: 1.4, shrug: 0.5 * (1 - er(t, s0, s0 + 0.9)), rim: E.rimWarm, blink: 0 } });
};

// 28: no monster. Her arm of roots, his hand in it, the fingers close
S["28"] = (t, x) => {
  const c = x.cues, h = c.hold, give = keyed(t, [[x.t0, 0.42], [x.t0 + 0.1, 0.44], [h + 0.42, 1]]), close = er(t, h + 0.42, h + 1.0), so = x.word("L28", "sorry.");
  const co = er(t, x.t0 + 0.02, x.t0 + 0.75); return K.hand({ t, u: lerp(0.3, 1, co), to: [lerp(742, 632, co), lerp(1300, 1392, co)], give, close, step: er(t, x.t0 + 0.05, h + 0.2), cam: push(t, x, 1.0, 1.1, [650, 1040]),
    woman: { expr: expr(t, [[0, "pleads"], [h + 0.45, "forgives", 0.6]]), look: [-0.35, 0.05 + 0.25 * er(t, h, h + 0.4) - 0.3 * er(t, h + 0.8, h + 1.1)], blink: blinkAt(t, 7), roll: -2 - 3 * er(t, h + 0.5, h + 1.2), pitch: 3 * er(t, h, h + 0.4) - 3 * er(t, h + 0.8, h + 1.2) },
    // HE LOOKS AT HER, from the first frame: full profile, the eye open and wet on her face; it never leaves her, only the head bows a little on "sorry"
    him: { talk: x.talk("L28", t), headYaw: -50, expr: { name: "sorry", open: 0.98, low: 0.1, ms: -0.8 }, look: [0.7, -0.35], headPitch: -7 + 5 * er(t, so - 0.1, so + 0.3), tear: 0.3 + 0.5 * er(t, x.t0, x.t1), lit: "right", rim: E.rimWarm, warm: 0.8, wet: 0.4, blink: 0 } });
};

// 29: the taxi alone. Its back door falls shut by itself. HOLD
S["29"] = (t, x) => { const c = x.cues, s0 = c.backDoorShut, u = ramp(t, s0 - 0.2, s0), a = 0.86 + 0.05 * Math.sin((t - x.t0) * 6), bd = a * (1 - u * u), rk = pulse(t, s0, 2.6, 4.2); return K.door({ t, cam: [1.14, [430, 1330], [0, 0], 0], world: { rain: 0.85, car: { backDoor: bd < 0.02 ? 0 : bd, bounce: 7 * rk, roll: 0.55 * rk, inside: 0.8 - 0.35 * er(t, s0, s0 + 0.06), sign: 0.5 } } }); };

// 30: the phone wakes up. The girl, nose almost on the camera, looks past us
S["30"] = (t, x) => {
  const c = x.cues, s = t - c.awake, lit = s < 0 ? 0.04 : [0.5, 0.2, 0.9, 0.6][Math.floor(s * 20)] ?? 1, b = x.word("L29", "back?"), wh = x.word("L29", "Why"), n = er(t, c.awake + 0.05, c.awake + 0.75), sd = er(t, wh - 0.15, wh + 0.1), tilt = er(t, x.word("L29", "in"), b + 0.25), sm = er(t, x.t1 - 0.42, x.t1 - 0.12);
  return K.phone({ t, mood: ["hope", "night", 0.35], world: { near: 1, creep: 0.8, flash: 0 }, phone: { lit, girl: { k: 242 * lerp(1.1, 1.36, n), y: lerp(870, 925, n), pose: "lean", u: 0.35 + 0.65 * n, near: 0.35 + 0.6 * n, expr: expr(t, [[0, "puzzled"], [x.t1 - 0.45, "happy", 0.5]]), talk: x.talk("L29", t), look: [0.75 * sd - 0.1 * sm, -0.05], yaw: 10 * sd, pitch: -2, roll: 9 * tilt + 1.5 * Math.sin(t * 1.9), blink: blinkAt(t, 5) } }, cam: push(t, x, 1.32, 1.36, [541, 1700]) });
};

// 31 = frame 0. His seat is free. In the mirror two. Her eye goes out in 0.25 s (twice as fast as it came on), so 0.3 s of the dark pair is left before the black
S["31"] = (t, x) => { const s = t - x.t0; return K.frontIn({ t: s, mood: "night", drive: 0, driver: false, who: "both", light: LD.flicker(t < x.cues.lastOff ? 0 : (t - x.cues.lastOff) * 2, 0, { off: true }), cam: frontCam(s), two: { y: 470 } }); };
void M; void BD;

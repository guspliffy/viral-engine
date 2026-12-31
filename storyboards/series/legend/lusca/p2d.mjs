// The Lusca, slice p2d: shots 7 (F-DRAG: the hand drags the rope down), 13 (F-FOREST: the forest of arms holds the hull), 22 (SHAFT: the light falls, the eye opens), 23 (SHAFT: the light goes out).
// Built from proof/scene-flat.mjs (7, 13, 22) + SHOT-SPEC-P1.md (7, 13) + SHOT-SPEC-P2.md (22, 23) + briefs/C1-slice-notes.md (p2d line). No people. u = t - x.t0 (board seconds).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import * as SEA from "../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import { rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { scene, warmPalms } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const f2 = (v) => +v.toFixed(1);

// ---------------------------------------------------------------- shot 7: the line is cut (6): a short frayed stub on the bow, the loose end 150 px below it, already falling. the pale hand has the line, the anchor hangs under it.
// from 11.35 (u 0.25) hand + arm + line + anchor go straight down as ONE (the whole arm is one shape, moved by the hand's own path); the anchor passes the rim into the black first; hand gone 12.45, last end gone 12.60
const BOW7 = [542, 590], K7 = 124, mix = LU.mix;
const fall7 = (u) => { const v = (u - 0.25) / 1.1, c = clamp(v); return 912 + 10 * sm(u / 0.2) + 1100 * c * c * (1.6 - 0.6 * c) + (v > 1 ? 1100 * 1.4 * (v - 1) : 0); };
function anchor7(x, y, rot, dark) {   // a dark iron anchor, 190 px high; (x, y) = its ring
  const c = (h) => mix(h, M.hole, dark), iron = c("#2a3048"), lit = c("#66759c"), ink = c(E.ink);
  const shank = "M-9,18L9,18L12,150L-12,150Z", stock = "M-62,34Q0,26 62,34L62,50Q0,42 -62,50Z", arms = "M-88,92Q-84,176 0,192Q84,176 88,92L112,118L104,72L62,98L78,104Q66,146 0,156Q-66,146 -78,104L-62,98L-104,72L-112,118Z";
  return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)})" stroke-linejoin="round"><circle cx="0" cy="4" r="17" fill="none" stroke="${ink}" stroke-width="17"/><circle cx="0" cy="4" r="17" fill="none" stroke="${iron}" stroke-width="9"/>`
    + `<path d="${arms}${shank}${stock}" fill="${iron}" stroke="${ink}" stroke-width="7" paint-order="stroke"/><path d="M-5,56L-7,146M-84,104Q-76,166 -10,182M-56,38Q-30,33 -14,33M14,33Q36,34 56,38M84,104Q80,140 56,160" fill="none" stroke="${lit}" stroke-width="5" stroke-linecap="round"/></g>`;
}
function shot7(t, x) {
  const u = t - x.t0;
  return scene(x, t, { boat: { place: { local: LP.BOAT.cleat, px: BOW7 } }, lusca: () => {
    const y = fall7(u), p = [BOW7[0], y], go = sm((u - 0.25) / 0.35), dark = 0.75 * sm((y - 1480) / 420);
    const G = K.ropeGrip(t, { line: [[p[0], y - 70], [p[0], y + 70]], u: 0.5, view: "palm", lean: 28, root: [p[0] + 270, y + 2050], rootDir: -100, via: [[p[0] + 285, y + 520]], k: K7, seed: 6, fat: 0.62, life: 0.001, sway: 0.25, dark, owner: "lusca.drag", holds: "rope" });
    // the free end: at u 0 it is 150 px under the bow; it sinks and folds over, then streams after the hand
    const end = [p[0] + lerp(24 + 34 * sm(u / 0.3), 10, go) + 14 * Math.sin(7 * u) * go, y - lerp(172 - 110 * u, 300, go)], bulge = lerp(62 + 44 * sm(u / 0.3), -16 * Math.sin(8 * u), go);
    const above = ropeSvg([p, [p[0] + bulge, lerp(y - 80, y - 110, go)], [p[0] + lerp(bulge * 0.7, 10, go), lerp(y - 190 + 60 * u, y - 215, go)], end], "cutEnd", t, { k: K7, seed: 3 });
    const an = [p[0] + 7 * Math.sin(2.1 * t) * (1 - go), y + 290], low = ropeSvg([p, an], "taut", t, { k: K7 }) + anchor7(an[0], an[1] + 12, 5 * Math.sin(2.1 * t + 0.6) * (1 - 0.7 * go), 0.9 * sm((y + 400 - 1500) / 300));
    const stub = ropeSvg([BOW7, [BOW7[0] + 3 + 5 * Math.sin(5 * u) * Math.exp(-u), BOW7[1] + 58]], "cutEnd", t, { k: K7, seed: 5 });
    const off = y - 340 > 1920;
    return { front: stub + (off ? "" : low + G.back + above + G.front) };
  } });
}

// ---------------------------------------------------------------- shot 13: the forest. six palms flat on the planks from the start, two arrive at 29.3 and 29.7 (u 1.0, 1.4); the hands stay where they are on the hull, only the arms flex.
// the oars: each turns round its pin on the gunwale, the blades beat at the water and the hull does not move
function oars13(c, t, u) {
  return [[-52, -1], [84, 1]].map(([X, s], i) => {
    const g = c.b.at("gunNear", X), ph = (u + i * 0.06) * Math.PI * 2, a = (s < 0 ? 206 : -26) + s * 15 * Math.sin(ph), tw = 0.62 + 0.38 * Math.cos(ph), w = 36 * Math.max(0.3, tw), kk = g.k / 107;
    let tr = ""; const r = a * Math.PI / 180, tip = [g.x + Math.cos(r) * 290 * kk, g.y + Math.sin(r) * 290 * kk];
    for (let j = 0; j < 9; j++) { const h = LU.hash(61 + i * 11 + j), q = (t * 0.9 + h) % 1; tr += `<circle cx="${f2(tip[0] + (h - 0.5) * 90 - s * 20 * Math.cos(ph))}" cy="${f2(tip[1] + 40 - 150 * q)}" r="${f2((6 + 8 * h) * (1 - 0.4 * q))}" fill="${M.bubble}" fill-opacity=".3" stroke="${M.foam}" stroke-width="2" opacity="${f2(1 - 0.7 * q)}"/>`; }
    const pin = `<g transform="translate(${f2(g.x)} ${f2(g.y)}) scale(${f2(kk * 10) / 10})"><path d="M-17,14V-4A17,17 0 0 1 17,-4V14Z" fill="#2a3048" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-3" r="5" fill="#66759c"/></g>`;
    return tr + `<g transform="translate(${f2(g.x)} ${f2(g.y)}) rotate(${a.toFixed(2)}) scale(${kk.toFixed(3)})" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"><path d="M-46,-12H190V12H-46Z" fill="${M.oar}"/>`
      + `<path d="M176,-12Q210,${f2(-w)} 260,${f2(-w)}H318Q336,${f2(-w)} 336,0Q336,${f2(w)} 318,${f2(w)}H260Q210,${f2(w)} 176,12Z" fill="${M.oar}"/><path d="M296,${f2(-w + 2)}H318Q334,${f2(-w)} 334,0Q334,${f2(w)} 318,${f2(w - 2)}H296Z" fill="${M.stripe}" stroke="none"/><path d="M-40,5H180M200,0H290" stroke="${mix(M.oar, E.ink, 0.4)}" stroke-width="3" opacity=".6"/></g>` + pin;
  }).join("");
}
function shot13(t, x) {
  const u = t - x.t0;
  return scene(x, t, { boat: true, lusca: (c) => {
    const line = [-120, -80, -40, 0, 40, 80, 120].map((X) => { const q = c.b.at("keel", X); return [q.x, q.y + 6]; });
    return { front: oars13(c, t, x.row ?? 0.3) + K.forest(line, u, { k: 112, n: 8, times: [-2, -2, -2, -2, -2, -2, 1.0, 1.4] }).svg };
  } });
}

// ---------------------------------------------------------------- shots 22, 23: the shaft. the eye fills the hole BEHIND the last ring of rock: shut (very dark violet) from 52.4, open in place 53.30-53.70 (12 f), above the grade.
// the boat sinks past it on the left; its lantern burns beside the eye, mirrored in it, until the blackout at 54.75; the reflection dies 4 f later
const EYE = [540, 1212], EW = 580, OUT = 54.75, LAST = [364, 1392], eyeLook = (p) => { const dx = p[0] - EYE[0], dy = p[1] - EYE[1], l = Math.hypot(dx, dy) || 1; return [clamp(dx / l), clamp(dy / l)]; };
const lamp22 = (t) => (t >= OUT ? 1 - clamp((t - OUT) / 0.05) : t < 54.1 ? 1 : 0.86 + 0.1 * Math.sin(t * 31) - (t >= 54.62 && t < 54.69 ? 0.4 : 0));
// the mouth of the last ring of rock (ring 9 of SEA's shaft: the same wobble), px
const RING = (cam) => { const z = 2007; return "M" + Array.from({ length: 72 }, (_, m) => { const a = m / 72 * Math.PI * 2, r = 0.985 * 700 * (1 + 0.06 * Math.sin(a * 3 + 9 * 1.7) + 0.045 * Math.sin(a * 5 - 9 * 2.9) + 0.02 * Math.sin(a * 9 + 9 * 4.1)), q = cam.project([Math.cos(a) * r, Math.sin(a) * r, -z]); return `${f2(q.x)},${f2(q.y)}`; }).join("L") + "Z"; };
function shaft(t, x, o = {}) {
  const u = t - x.t0, on = lamp22(t), wake = sm((t - 52.15) / 0.3), open = sm((t - 53.3) / 0.4), nat = SEA.shaft(x.TIM.sets.shaft_d.reduce((v, [a, d], i, l) => (i && t >= l[i - 1][0] ? lerp(l[i - 1][1], d, clamp((t - l[i - 1][0]) / (a - l[i - 1][0]))) : v), 0.06), t, { light: 1 });
  const go = sm((t - 52.0) / 1.7), at = [lerp(nat.x, LAST[0], go), lerp(nat.y, LAST[1], go)];
  return scene(x, t, {
    shaft: { light: { x: at[0], y: at[1], on } }, boat: { opts: { light: on } },
    lusca: (c) => { const w = K.walls(u, { light: at, lit: on, n: 20, far: 6, seed: 3, keep: 205, clear: { at: EYE, w: 584 } }); c.__w = w; return { front: w.front + (on > 0.05 ? warmPalms(w.pts, at) : "") }; },
    extra: (c) => {
      let above = "";
      if (wake > 0) {
        const V = x.view.scale, id = LU.uid("ring"), wrap = (s) => (V ? `<g transform="translate(${V[1]} ${V[2]}) scale(${V[0]}) translate(${-V[1]} ${-V[2]})">${s}</g>` : s);
        const dead = clamp((t - OUT) / 0.05), L = lerp(lerp(0.2, 1, open), 0, dead), look = eyeLook(at), refl = open * (t < OUT + 4 / 30 ? (t < OUT ? 1 : 0.9) : 0), rx = EYE[0] - 0.245 * EW, ry = EYE[1] + 0.035 * EW, B = c.b;
        const spark = refl > 0 ? `<circle cx="${f2(rx)}" cy="${f2(ry)}" r="34" fill="${E.lantern}" opacity="${f2(0.45 * refl)}"/><circle cx="${f2(rx)}" cy="${f2(ry)}" r="19" fill="${E.lanternCore}" opacity="${f2(refl)}"/>` : "";
        const eye = `<clipPath id="${id}"><path d="${RING(c.cam)}"/></clipPath><g clip-path="url(#${id})">${K.eye(open, u, { at: EYE, w: EW, light: L, look, glint: false }).svg}${spark}</g>`;
        const boat = `<g opacity="${f2(t < OUT ? 1 : on)}">${B.back}${B.inside}${B.front}</g><g style="mix-blend-mode:screen">${c.S.mid ?? ""}${B.glow ?? ""}${c.S.light}</g>`;   // the boat hangs between us and the eye
        above = `<g opacity="${wake.toFixed(3)}">${wrap(eye + boat)}</g>`;
      }
      return { back: c.__w.back, above: above + (o.over ? o.over(t, u) : "") };
    },
  });
}
// shot 23: after the blackout only the dark; bubbles rise toward us, one, then six, the last covers the frame at 55.25
function bubbles23(t) {
  const W = 1080, out = [], b = (x0, y0, r, t0, sp, k) => { const s = t - t0; if (s < 0) return; const y = y0 - sp * s, x = x0 + 14 * Math.sin(5 * s + k), g = 1 + 0.5 * s; out.push(`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r * g)}" fill="#bfd4dc" fill-opacity=".10" stroke="#cfe3ea" stroke-opacity=".35" stroke-width="3"/>`); };
  b(430, 1900, 26, 54.55, 700, 0);
  [[260, 36], [610, 30], [760, 44], [880, 28], [500, 40], [350, 34]].forEach(([bx, r], i) => b(bx, 1950, r, 54.85 + 0.07 * i, 800, i + 1));
  const s = clamp((t - 55.0) / 0.25), big = s > 0 ? `<circle cx="540" cy="${f2(2100 - 700 * s)}" r="${f2(150 + 1300 * s * s)}" fill="#a9c4cf" fill-opacity="${f2(0.5 * sm(s))}" stroke="#cfe3ea" stroke-opacity="${f2(0.4 * s)}" stroke-width="6"/>` : "";
  return out.join("") + big + (s > 0.6 ? `<rect width="${W}" height="1920" fill="#9fb9c4" fill-opacity="${f2(0.45 * sm((s - 0.6) / 0.4))}"/>` : "");
}

export const shots = [
  { shot: 7, draw: shot7 },
  { shot: 13, draw: shot13 },
  { shot: 22, draw: (t, x) => shaft(t, x) },
  { shot: 23, draw: (t, x) => shaft(t, x, { over: (tt) => bubbles23(tt) }) },
];

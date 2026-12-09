// P2 slice of the Kelpie board: STORY.md shots 12-25 (31.9 - 64.6 s; shot 14 does not exist in the story, 13 covers L12-L15). Contract: top of ../board.mjs.
// Staged straight from the STORY.md shot lines + POSES.md (no spec). Contacts are computed: placeTip() puts Calum's fingertip on the kelpie's nose from the drawn parts.
import { lochShoreSet, camXform, figureFilter as lochFilter, gradeNight } from "../../../../../tools/svg2d/lib/folklore/cast/sets/loch-shore.mjs";
import { drawKelpieLong } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie-long.mjs";
import { drawKelpie, blendKelpie } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie.mjs";
import { drawKelpieHead } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie-heads.mjs";
import { drawCalum } from "../../../../../tools/svg2d/lib/folklore/cast/calum.mjs";
import { drawCalumC2 } from "../../../../../tools/svg2d/lib/folklore/cast/calum-c2.mjs";
import { drawIsla } from "../../../../../tools/svg2d/lib/folklore/cast/isla.mjs";
import { drawHand } from "../../../../../tools/svg2d/lib/folklore/cast/hands.mjs";
import { seatOnKelpie, backLine } from "../../../../../tools/svg2d/lib/folklore/cast/ride.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
const NIGHT = 0.3;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---- composition helpers (as p1): set layers + actors in the actor plane + front + light
const loch = (t, cam, night = NIGHT) => lochShoreSet({ t, cam, night });
const frame = (S, actors, cam, k = 0.5) => gradeNight(S.back + S.mid + `<g transform="${camXform(cam, 1)}">${actors}</g>` + S.front + S.light, k);
const blurBack = (S) => `<g filter="blur(10px)">${S.back}${S.mid}</g>${S.light}`;
const camOn = (P, z) => { const m = 540 * (z - 1) * 0.9, n = 960 * (z - 1) * 0.9; return { z, x: clamp(z * (P.x - 540), -m, m), y: clamp(z * (P.y - 960), -n, n) }; };   // centre P, pan clamped so no set edge shows
const lerpCam = (a, b, w) => ({ z: a.z + (b.z - a.z) * w, x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w });

// ---- measuring drawn parts (screen px): bbox / lowest point / extreme point of the groups named by a regexp
const pts = (svg, re) => { const out = []; for (const m of svg.matchAll(/<g data-part="([^"]+)">(.*?)<\/g>/gs)) if (re.test(m[1])) for (const q of m[2].matchAll(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g)) out.push([+q[1], +q[2]]); return out; };
const bbox = (p) => p.length ? [Math.min(...p.map((a) => a[0])), Math.min(...p.map((a) => a[1])), Math.max(...p.map((a) => a[0])), Math.max(...p.map((a) => a[1]))] : [0, 0, 0, 0];
const noseOf = (svg) => { const p = pts(svg, /^head$/); return p.length ? p.reduce((a, b) => (b[1] > a[1] ? b : a)) : { 0: 0, 1: 0 }; };      // the lowest point of the head = the muzzle of a lowered head
const noseFront = (svg, dir = 1) => { const p = pts(svg, /^head$/); return p.length ? p.reduce((a, b) => (dir * b[0] > dir * a[0] ? b : a)) : [0, 0]; };   // the extreme point toward dir (+1 right)
const tipOf = (svg) => { const p = pts(svg, /^handF$/); return p.length ? p.reduce((a, b) => (b[0] < a[0] ? b : a)) : [0, 0]; };   // fingertip of a Calum drawn facing left = the leftmost hand point
// draw(x, y) -> svg of Calum; moved so that his fingertip lands on `tip` (+ off): computed from the drawn hand, never by eye
function placeTip(draw, tip, off = [0, 0], dyOnly = false) {
  const a = draw(0, 0), m = tipOf(a);
  return draw(tip[0] + off[0] - m[0], dyOnly ? 0 : tip[1] + off[1] - m[1]);
}

// ---- the tar: a tapered ribbon from a to b (sags a little), thin where it is stretched
function strand(a, b, w0, t, sag = 10) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, c = [(a[0] + b[0]) / 2 + nx * sag * Math.sin(t * 3), (a[1] + b[1]) / 2 + ny * sag * Math.sin(t * 3) + sag];
  const P = (s) => [(1 - s) * (1 - s) * a[0] + 2 * s * (1 - s) * c[0] + s * s * b[0], (1 - s) * (1 - s) * a[1] + 2 * s * (1 - s) * c[1] + s * s * b[1]];
  const hw = (s) => 0.5 * w0 * (0.35 + 0.65 * Math.abs(2 * s - 1) ** 1.5), left = [], right = [];
  for (let i = 0; i <= 14; i++) { const s = i / 14, p = P(s), q = P(Math.min(1, s + 0.01)), r = P(Math.max(0, s - 0.01)), dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, w = hw(s);
    left.push([p[0] - dy / d * w, p[1] + dx / d * w]); right.push([p[0] + dy / d * w, p[1] - dx / d * w]); }
  const path = "M" + left.map((p) => p.map(f1).join(",")).join("L") + "L" + right.reverse().map((p) => p.map(f1).join(",")).join("L") + "Z";
  return `<path d="${path}" fill="#120f1d" stroke="#2c2646" stroke-width="1.2"/>`;
}
const drips = (x, y, t, n = 6, sp = 38) => Array.from({ length: n }, (_, i) => { const ph = ((t * 0.9 + i * 0.37) % 1), dx = (i - n / 2) * sp; return `<ellipse cx="${f1(x + dx)}" cy="${f1(y + ph * 70)}" rx="2.2" ry="${f1(4 + 4 * ph)}" fill="#9fb4e0" opacity="${f1(0.7 * (1 - ph))}"/>`; }).join("");
const spray = (x, y, t, n = 9, s = 1) => Array.from({ length: n }, (_, i) => { const ph = (t * 1.6 + i * 0.211) % 1, a = -Math.PI * (0.15 + 0.7 * ((i * 0.618) % 1)), r = 40 * s * ph; return `<ellipse cx="${f1(x + Math.cos(a) * r * 1.2)}" cy="${f1(y + Math.sin(a) * r + 38 * s * ph * ph)}" rx="${f1(2.6 * s)}" ry="${f1(3.4 * s)}" fill="#c9d2f2" opacity="${f1(0.8 * (1 - ph))}"/>`; }).join("");
const wadeAt = (S, svg, x, feetY, depth, t, height = 460) => S.wade({ svg, x, surfaceY: feetY - depth, depth, height, t });

// ---- the long kelpie with riders on seats 1..n (computed on the back line by seatOnKelpie). o.of(i) -> { view, expr, dy, behind, opacity, skip } for seat i+1
function ride({ view = "tqkneel", x = 830, y = 1190, H = 66, stretch = 4, pose = {}, t, id = "kr", n = 9, step, x0 = -1.5, riderView = "front", of = () => ({}), tilt = 32, tar = false }) {
  const k = drawKelpieLong(view, x, y, H, { stretch, pose: { ground: true, ...pose }, t, id: id + "k" }), st = step ?? 0.9 * stretch / 4;
  let back = "", front = "", blots = ""; const bl = (() => { try { return backLine(k); } catch { return null; } })();
  for (let i = n - 1; i >= 0; i--) {
    const o = of(i) ?? {}; if (o.skip) continue;
    try { const px = x + (x0 - i * st) * H, r = seatOnKelpie(k, { seat: i + 1, view: o.view ?? riderView, x: px, H, id: `${id}r${i}`, maxTilt: tilt, ...(o.expr ? { expr: o.expr } : {}) }).svg;
      const g = `<g transform="translate(0 ${f1(o.dy ?? 0)})" opacity="${o.opacity ?? 1}">${r}</g>`; if (o.behind) back += g; else front += g;
      if (tar && bl && bl(px) != null) blots += `<ellipse cx="${f1(px)}" cy="${f1(bl(px) + 0.1 * H)}" rx="${f1(0.8 * H)}" ry="${f1(0.2 * H)}" fill="#120f1d" opacity="0.85"/>`; } catch (e) { /* off the back line: skipped */ }
  }
  return { k, behind: back, riders: blots + front };
}
const laugh = (i, t, a = 2.5) => ({ dy: a * Math.sin(2 * Math.PI * 1.6 * t + i * 1.3) });
const scared = (i) => ([2, 5, 8].includes(i) ? {} : { expr: "shock" });   // seats 3,6,9 (index 2,5,8)... resi heads (seats 2, 6, 9) keep their own; see below
const fear = (i) => ([1, 5, 8].includes(i) ? {} : { expr: "shock" });

export function build(K) {
  const at = K.at, E = K.E, tr = K.tr;
  const KX = 830, KY = 1190, KH = 66;
  return [
    // 12 close on the kneel (stand -> half-kneel -> kneel, clean leg fold) while Isla claps; for 2 frames its eye goes flat (cut to the flat head, K2).
    { id: "12", at: at("L11", "start", 0, 31.9), fn: (u, x) => {
      const cam = { z: 1.0 + 0.04 * u / 2.9, x: 0, y: 0 }, S = loch(x.t, cam, 0.4), H = 100, kx = 640, ky = 1290;
      const w1 = E((u - 0.35) / 0.13), w2 = E((u - 1.0) / 0.13);
      const horse = w2 > 0 || u > 1.0 ? blendKelpie({ from: "half", to: "bowl", u: w2, x: kx, y: ky, H, id: "h12b", poseFrom: { t: x.t }, poseTo: { t: x.t } }) : blendKelpie({ from: "stand", to: "half", u: w1, x: kx, y: ky, H, id: "h12a" });
      const clap = drawIsla({ view: "clap", x: 190, y: 1530, H: 118, pose: { ground: true }, id: "i12" });
      const isla = `<g transform="translate(0 ${f1(-10 * Math.abs(Math.sin(u * 9)))})">${clap}</g>`;
      const kel = S.wade({ svg: horse, x: kx, surfaceY: ky - 26, depth: 26, height: 560, t: x.t });
      const flat = u >= 1.55 && u < 1.55 + 2 / 30;
      if (flat) return blurBack(S) + `<g transform="translate(430 1230)">${drawKelpieHead("flat", 0, 0, 270, { t: x.t, id: "fl12" })}</g>`;
      return frame(S, S.haze({ x: 540, y: ky - 100, w: 1080, h: 280, t: x.t }) + kel + `<g style="filter:${lochFilter(190, 1530, x.t, NIGHT)}">${isla}</g>`, cam, 0.4); } },

    // 13 ONE continuous side-on shot, slow pull back: Isla swings on, then the others (1, 2, 5, 9 on the counts), the back stretches behind her per child; Calum jumps at the high side and never looks.
    { id: "13", at: at("L12", "start", 0, 34.8), fn: (u, x) => {
      const s0 = at("L12", "start", 0, 34.8), tb = [];
      tb[0] = 0.5; tb[1] = at("L13", "start", 0.2, 36.2) - s0;
      for (let j = 0; j < 3; j++) tb[2 + j] = at("L14", "start", 0.1 + 0.28 * j, 37.0 + 0.28 * j) - s0;
      for (let j = 0; j < 4; j++) tb[5 + j] = at("L15", "start", 0.1 + 0.3 * j, 38.0 + 0.3 * j) - s0;
      const cnt = tb.reduce((a, b) => a + E((u - b + 0.3) / 0.6), 0), stretch = 2.5 + 1.5 * clamp((cnt - 1) / 8);
      const H = 62, kx = 800, ky = 1250, end = at("L16", "start", 0, 39.3) - s0, cam = lerpCam(camOn({ x: 620, y: 1150 }, 1.45), { z: 1, x: 0, y: 0 }, E(u / Math.max(1, end)));
      const S = loch(x.t, cam, 0.35);
      const of = (i) => { const e = u - tb[i]; if (e < 0) return { skip: true }; const rise = e < 0.3;
        if (e < 0.55) return { view: "mount", behind: rise, dy: rise ? (1 - e / 0.3) * 1.2 * H : 0, opacity: clamp(e / 0.12) };
        return { view: i === 0 && u > tb[1] + 0.3 ? "wave" : "side", ...laugh(i, x.t, 1.5) }; };
      const r = ride({ view: "kneel", x: kx, y: ky, H, stretch, t: x.t, id: "s13", riderView: "side", x0: -1.2, step: 0.78, of, tilt: 20 });
      const kel = wadeAt(S, r.behind + r.k + r.riders, kx, ky, 22, x.t, 520);
      const cy = 1445 - 70 * Math.abs(Math.sin(u * 5.2)), cal = `<g style="filter:${lochFilter(300, 1445, x.t, 0.35)}">${drawCalum({ view: "jump", x: 330, y: cy, H: 96, pose: { ground: true }, id: "c13" })}</g>`;
      return frame(S, S.haze({ x: 540, y: ky - 120, w: 1080, h: 300, t: x.t }) + kel + cal, cam, 0.4); } },

    // 15 wide: nine in a row on a back longer than a boat; it stretches once more on "longer"; the last kid sits where the tail should be.
    { id: "15", at: at("L16", "start", 0, 39.3), fn: (u, x) => {
      const cam = { z: 1 + 0.04 * u / 3.3, x: 0, y: 0 }, S = loch(x.t, cam, 0.35), lg = at("L16", "start", 1.9, 41.2) - at("L16", "start", 0, 39.3), stretch = 3.7 + 0.3 * E((u - lg) / 0.5);
      const r = ride({ x: KX, y: KY, H: KH, stretch, t: x.t, id: "s15", of: (i) => laugh(i, x.t) });
      return frame(S, S.haze({ x: 540, y: KY - 120, w: 1080, h: 300, t: x.t }) + wadeAt(S, r.k + r.riders, KX, KY, 30, x.t, 500), cam, 0.4); } },

    // 16 medium: Calum jumps for the back, can't reach, slides off.
    { id: "16", at: at("L17", "start", 0, 42.6), fn: (u, x) => {
      const cam = camOn({ x: 760, y: 1250 }, 1.6), S = loch(x.t, cam, 0.35), r = ride({ x: KX, y: KY, H: KH, stretch: 4, t: x.t, id: "s16", of: (i) => laugh(i, x.t) });
      const up = E((u - 0.25) / 0.45), down = E((u - 0.75) / 0.6), hgt = 150 * up * (1 - down), slide = 24 * down;
      const view = u < 0.25 ? "tq" : u < 1.35 ? "jump" : "tq", cx = 700 + 28 * down, cy = 1420 - hgt;
      const cal = `<g transform="rotate(${f1(-10 * down)} ${f1(cx)} ${f1(cy)})" style="filter:${lochFilter(cx, cy, x.t, 0.35)}">${drawCalum({ view, x: cx, y: cy + slide * 0, H: 96, pose: { ground: true }, id: "c16" })}</g>`;
      return frame(S, wadeAt(S, r.k + r.riders, KX, KY, 30, x.t, 500) + cal, cam, 0.4); } },

    // 17 low angle from Calum: nine faces laughing down from the long back (his back in the bottom corner).
    { id: "17", at: at("L18", "start", 0, 44.3), fn: (u, x) => {
      const cam = camOn({ x: 600, y: 1090 }, 1.9), S = loch(x.t, cam, 0.35), r = ride({ x: KX, y: KY, H: KH, stretch: 4, t: x.t, id: "s17", of: (i) => laugh(i, x.t, 4) });
      const cal = `<g style="filter:${lochFilter(300, 1920, x.t, 0.35)}">${drawCalum({ view: "back", x: 250, y: 1990, H: 190, pose: { ground: true, head: 12 }, id: "c17" })}</g>`;
      return frame(S, wadeAt(S, r.k + r.riders, KX, KY, 30, x.t, 500), cam, 0.4) + cal; } },

    // 18 medium: the kelpie turns its huge head down to Calum, slow and gentle (calm beat). Calum looks up.
    { id: "18", at: at("L19", "start", 0, 46.1), fn: (u, x) => {
      const cam = camOn({ x: 720, y: 1230 }, 1.6), S = loch(x.t, cam, 0.35), e = E(u / 3.0), K18 = 620;
      const r = ride({ x: K18, y: KY, H: KH, stretch: 4, t: x.t, id: "s18", pose: { neck: -22 * e, head: -14 * e }, of: (i) => ({ dy: 1.2 * Math.sin(x.t * 1.1 + i) }) });
      const cal = drawCalum({ view: "tq", x: 840, y: 1420, H: 96, flip: -1, pose: { ground: true, head: 14 * e }, id: "c18" });
      return frame(S, wadeAt(S, r.k + r.riders, K18, KY, 30, x.t, 500) + `<g style="filter:${lochFilter(840, 1420, x.t, 0.35)}">${cal}</g>`, cam, 0.4); } },

    // 19 [I6] close two-shot: its eye soft; he lifts one finger and strokes the nose (frame 0 completed). On "one finger" the eye goes flat.
    { id: "19", at: at("L20", "start", 0, 51.2), fn: (u, x) => {
      const S = loch(x.t, { z: 1.3, x: 0, y: 0 }, 0.35), hx = 150, hy = 1050, HH = 250, flatW = E((u - 1.7) / 0.13);
      const soft = drawKelpieHead("soft", hx, hy, HH, { t: x.t, id: "so19" }), flat = drawKelpieHead("flat", hx, hy, HH, { t: x.t, id: "fl19" }), nf = noseFront(soft, 1), nose = [nf[0] - 6, nf[1] + 40];
      const touch = E((u - 0.3) / 0.7), stroke = u > 1.0 ? 16 * Math.sin((u - 1.0) * 5) * E((u - 1.0) / 0.3) : 0;
      const cal = placeTip((px, py) => drawCalumC2({ view: "reach", x: px, y: py, H: 215, flip: -1, pose: {}, id: "c19" }), nose, [40 * (1 - touch), stroke - 6]);
      return blurBack(S) + `<g opacity="${f1(1 - flatW)}">${soft}</g><g opacity="${f1(flatW)}">${flat}</g>` + cal; } },

    // 20 (silent) macro: the finger pulls back and the skin of the nose comes with it, stretching like tar.
    { id: "20", at: at("L20", "end", 0, 53.8), cap: false, fn: (u, x) => {
      const S = loch(x.t, { z: 1.3, x: 0, y: 0 }, 0.35), nz = [330, 1010], pull = E((u - 0.1) / 0.6) * 170, tipx = 805 + pull;
      const nose = `<g transform="translate(${nz[0]} ${nz[1]}) scale(${f1(3.2)})">${drawKelpieHead("muzzle", 0, 0, 100, { t: x.t, id: "mz20" })}</g>`;
      const hand = `<g transform="translate(${f1(tipx + 160)} 1015)">${drawHand("index", 0, 0, 380, { id: "ih20", flip: -1 })}</g>`;
      return blurBack(S) + nose + strand([790, 1020], [tipx + 4, 1015], 120 - 0.35 * pull, x.t) + hand; } },

    // 21 medium: Calum pulls with his whole arm; the finger stays glued, the nose skin stretching; above him the kids stop laughing.
    { id: "21", at: at("L21", "start", 0, 54.9), fn: (u, x) => {
      const cam = camOn({ x: 780, y: 1200 }, 1.6), S = loch(x.t, cam, 0.35), K21 = 620;
      const r = ride({ x: K21, y: KY, H: KH, stretch: 4, t: x.t, id: "s21", pose: { neck: -22, head: -14 }, of: (i) => ({ ...fear(i), dy: 1.5 * Math.sin(x.t * 2 + i) }) });
      const nose = noseOf(r.k), pull = 10 + 36 * E(u / 1.2), shake = 3 * Math.sin(u * 17);
      const cal = placeTip((px, py) => drawCalumC2({ view: "pull", x: px, y: py, H: 96, flip: -1, pose: { ground: true }, id: "c21" }), [nose[0] + pull, nose[1] + 0 + shake], [0, 0], false);
      const tip = tipOf(cal);
      return frame(S, wadeAt(S, r.k + r.riders, K21, KY, 30, x.t, 500) + strand([nose[0], nose[1]], [tip[0], tip[1]], 9, x.t, 3) + `<g style="filter:${lochFilter(tip[0], 1420, x.t, 0.35)}">${cal}</g>`, cam, 0.4); } },

    // 22 whip-pan up the back (1.5 s): the big boy screaming, hands and legs held by the hide; the others pulling, all stuck.
    { id: "22", at: at("L23", "start", 0, 57.4), fn: (u, x) => {
      const w = E(u / 1.5), cam = lerpCam(camOn({ x: 900, y: 1380 }, 1.7), camOn({ x: 560, y: 1070 }, 1.85), w), S = loch(x.t, cam, 0.35);
      const r = ride({ x: KX, y: KY, H: KH, stretch: 4, t: x.t, id: "s22", tar: true, of: (i) => ([1, 5, 8].includes(i) ? { view: "front", dy: 2 * Math.sin(x.t * 9 + i) } : { view: "lean", dy: 2 * Math.sin(x.t * 9 + i * 2) }) });
      const blur = f1(9 * Math.sin(Math.PI * clamp(u / 1.5)));
      return `<g style="filter:blur(${blur}px)">` + frame(S, wadeAt(S, r.k + r.riders, KX, KY, 30, x.t, 500), cam, 0.4) + `</g>`; } },

    // 23 [I7] low wide: it stands (kneel -> stand dissolve, legs unfolding), nine kids lifted high on a back like a bridge; Calum yanked onto his toes by the finger.
    { id: "23", at: at("L24", "start", 0, 59.4), fn: (u, x) => {
      const cam = lerpCam({ z: 1.0, x: 0, y: 0 }, { z: 1.0, x: 0, y: -50 }, E((u - 0.3) / 1.6)), S = loch(x.t, cam, 0.35), w = E((u - 0.6) / 0.13), H = 70, kx = 780, ky = 1250;
      const of = (i) => ({ ...fear(i), view: "front", dy: 2 * Math.sin(x.t * 8 + i) });
      const a = ride({ view: "tqkneel", x: kx, y: ky, H, stretch: 4, t: x.t, id: "a23", of, pose: { neck: -18, head: -10 } });
      const b = ride({ view: "tq", x: kx, y: ky, H, stretch: 4, t: x.t, id: "b23", of, pose: { neck: -30, head: -16 } });
      const na = noseOf(a.k), nb = noseOf(b.k), nose = [na[0] + (nb[0] - na[0]) * w, na[1] + (nb[1] - na[1]) * w];
      const toes = E((u - 0.8) / 0.9), cal = placeTip((px, py) => drawCalumC2({ view: "hang", x: px, y: py, H: 100, flip: -1, pose: { ground: true }, id: "c23" }), nose, [0, 0]);
      const tip = tipOf(cal);
      return frame(S, wadeAt(S, `<g opacity="${f1(1 - w)}">${a.k + a.riders}</g><g opacity="${f1(w)}">${b.k + b.riders}</g>`, kx, ky, 30, x.t, 520) + strand(nose, tip, 9, x.t, 3) + `<g style="filter:${lochFilter(tip[0], 1440, x.t, 0.35)}">${cal}</g>`, cam, 0.4); } },

    // 24 (silent) medium: the mane slides and drips into long black loch weed (0.9 -> 1.8 KH); the head turns to the water.
    { id: "24", at: at("L24", "end", 0.1, 61.3), cap: false, fn: (u, x) => {
      const S = loch(x.t, { z: 1.3, x: 0, y: 0 }, 0.4), hx = 520, hy = 1130, HH = 300, turn = 16 * E((u - 0.2) / 0.9);
      const head = drawKelpieHead("flat", hx, hy, HH, { t: x.t, id: "fl24" }), bb = bbox(pts(head, /^mane|^head$/)), len = (0.9 + 0.9 * E(u / 1.1)) * 0.75 * HH;
      let weed = ""; for (let j = 0; j < 12; j++) { const px = bb[0] + (bb[2] - bb[0]) * (0.05 + 0.55 * j / 11), py = bb[1] + (bb[3] - bb[1]) * (0.15 + 0.2 * (j % 3) / 2), l = len * (0.6 + 0.4 * ((j * 0.37) % 1)), sw = 14 * Math.sin(x.t * 1.4 + j);
        weed += `<path d="M${f1(px)} ${f1(py)} C${f1(px - 20 + sw)} ${f1(py + l * 0.35)} ${f1(px + 16 - sw)} ${f1(py + l * 0.7)} ${f1(px + sw * 0.6)} ${f1(py + l)}" stroke="${j % 3 ? "#0c130f" : "#1c2a21"}" stroke-width="${f1(7 + (j % 4))}" fill="none" stroke-linecap="round"/>` + drips(px + sw * 0.6, py + l - 6, x.t + j * 0.13, 1); }
      return blurBack(S) + `<g transform="rotate(${f1(turn)} ${hx} ${hy})">${head}${weed}</g>`; } },

    // 25 wide from the water: it walks in (3/4 long stand, water at the knee from frame 1, bob 0.04 H + splash), kids on top, Calum dragged over the stones by one finger.
    { id: "25", at: at("L25", "start", 0, 62.8), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = loch(x.t, cam, 0.35), H = 70 - 3 * u, kx = 560 + 45 * u, ky = 1290 - 22 * u + 0.04 * H * Math.sin(u * 7.5);
      const r = ride({ view: "tq", x: kx, y: ky, H, stretch: 4, t: x.t, id: "s25", pose: { neck: -30, head: -16 }, of: (i) => ({ ...fear(i), view: "front", dy: 2.5 * Math.sin(x.t * 7.5 + i) }) });
      const nose = noseOf(r.k), cal = placeTip((px, py) => drawCalumC2({ view: "pull", x: px, y: py, H: 92, flip: -1, pose: { ground: true }, id: "c25" }), nose, [26 + 8 * Math.sin(u * 6), 0]), tip = tipOf(cal);
      return frame(S, S.haze({ x: 540, y: 1150, w: 1080, h: 300, t: x.t }) + wadeAt(S, r.k + r.riders, kx, ky + 0.0, 0.27 * 7 * H, x.t, 7 * H) + spray(kx, ky - 0.27 * 7 * H, x.t, 10, 1.3) + strand(nose, tip, 9, x.t, 3) + `<g style="filter:${lochFilter(tip[0], 1400, x.t, 0.35)}">${cal}</g>` + spray(tip[0] + 30, 1395, x.t + 0.2, 8, 1.0), cam, 0.4); } },
  ];
}

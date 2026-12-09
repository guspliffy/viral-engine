// P3 slice of the Kelpie board: STORY.md shots 26-41 (64.6 s to the end; hard cut mid-kneel). Contract: top of ../board.mjs. Staged from the STORY.md shot lines + POSES.md; helpers copied from p1.mjs.
import { drawKelpieWalk } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie-walk.mjs";
import { underwaterSet } from "../../../../../tools/svg2d/lib/folklore/cast/sets/underwater.mjs";
import { drawRider } from "../../../../../tools/svg2d/lib/folklore/cast/ride.mjs";
import { drawCalumAny } from "../../../../../tools/svg2d/lib/folklore/cast/calum-c3.mjs";
import { lochShoreSet, camXform, figureFilter as lochFilter, A as LA, gradeNight } from "../../../../../tools/svg2d/lib/folklore/cast/sets/loch-shore.mjs";
import { croftOutsideSet, A as OA, figureFilter as outFilter } from "../../../../../tools/svg2d/lib/folklore/cast/sets/croft-outside.mjs";
import { croftDoorViewSet, A as DA, figureFilter as doorFilter } from "../../../../../tools/svg2d/lib/folklore/cast/sets/croft-door-view.mjs";
import { hillPathSet, A as HA, figureFilter as hillFilter } from "../../../../../tools/svg2d/lib/folklore/cast/sets/hill-path.mjs";
import { drawKelpieLong } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie-long.mjs";
import { drawKelpie } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie.mjs";
import { drawKelpieHead } from "../../../../../tools/svg2d/lib/folklore/cast/kelpie-heads.mjs";
import { drawCalum } from "../../../../../tools/svg2d/lib/folklore/cast/calum.mjs";
import { drawCalumC2 } from "../../../../../tools/svg2d/lib/folklore/cast/calum-c2.mjs";
import { drawCalumC3 } from "../../../../../tools/svg2d/lib/folklore/cast/calum-c3.mjs";
import { drawMamaShawl } from "../../../../../tools/svg2d/lib/folklore/cast/mama-shawl.mjs";
import { drawIsla } from "../../../../../tools/svg2d/lib/folklore/cast/isla.mjs";
import { boykOn } from "../../../../../tools/svg2d/lib/folklore/cast/boyk.mjs";
import { drawHand } from "../../../../../tools/svg2d/lib/folklore/cast/hands.mjs";
import { seatOnKelpie } from "../../../../../tools/svg2d/lib/folklore/cast/ride.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
const NIGHT = 0.25;   // dusk at the start of the story (guess)
const sheen = (id) => id;

// ---- composition helpers: set layers + actors in the actor plane + front + light
const loch = (t, cam, night = NIGHT) => lochShoreSet({ t, cam, night });
const frame = (S, actors, cam, k = 0.5) => gradeNight(S.back + S.mid + `<g transform="${camXform(cam, 1)}">${actors}</g>` + S.front + S.light, k);
const blurBack = (S, z = 1) => `<g filter="blur(10px)">${S.back}${S.mid}</g>${S.light}`;   // water backdrop for the macros: the water still moves, out of focus
const dissolve = (a, b, w) => `<g opacity="${f1(1 - w)}">${a}</g><g opacity="${f1(w)}">${b}</g>`;

// ---- the long kelpie with its riders (seats 1..9), computed on the back line (seatOnKelpie)
function kelpieRide({ view = "tqkneel", x, y, H, stretch = 4, n = 9, t, pose = {}, riderView = "front", firstView, step = 0.9, x0 = -1.5, id = "kr", tilt = 32 }) {
  const k = drawKelpieLong(view, x, y, H, { stretch, pose: { ground: true, ...pose }, t, id: id + "k" });
  let riders = "";
  for (let i = n - 1; i >= 0; i--) {   // far (hind) first
    const seat = i + 1, v = i === 0 && firstView ? firstView : riderView;
    try { riders += seatOnKelpie(k, { seat, view: v, x: x + (x0 - i * step) * H, H, id: `${id}r${i}`, maxTilt: tilt }).svg; } catch (e) { /* off the back line: the rider is skipped */ }
  }
  return { k, riders };
}
const drips = (x, y, t, n = 6) => Array.from({ length: n }, (_, i) => { const ph = ((t * 0.9 + i * 0.37) % 1), dx = (i - n / 2) * 38; return `<ellipse cx="${f1(x + dx)}" cy="${f1(y + ph * 70)}" rx="2.2" ry="${f1(4 + 4 * ph)}" fill="#9fb4e0" opacity="${f1(0.7 * (1 - ph))}"/>`; }).join("");

// ---- the kelpie standing far away in the loch, facing up the hill (shots 5, 6, 8c): front drawing at the plate's scale
const farKelpie = (x, y, H, t) => drawKelpie({ view: "front", x, y, H, pose: { ground: true }, t, id: "fk" });

// ---- P3 helpers
const NG = 0.6;   // night grade for the drowning (moonlit)
// a figure at the waterline: svgFn(feetY) draws the figure with its feet at feetY; depth = "knee" | "waist" | "chest" | "chin" | px
const wd = (S, svgFn, x, surfY, depth, height, t) => S.wade({ svg: svgFn(surfY + S.wadeDepth(depth, height)), x, surfaceY: surfY, depth, height, t });
const splash = (x, y, u, n = 14, R = 160) => { let s = ""; for (let i = 0; i < n; i++) { const a = Math.PI * (0.08 + 0.84 * i / (n - 1)), k = Math.min(1, u / 0.7), r = R * (0.4 + 0.6 * ((i * 7) % 5) / 4) * k, g = 380 * u * u;
  s += `<ellipse cx="${f1(x + Math.cos(a) * r * 1.2)}" cy="${f1(y - Math.sin(a) * r * 1.4 + g * 0.2)}" rx="${f1(7 * (1 - u * 0.6))}" ry="${f1(12 * (1 - u * 0.6))}" fill="#dfe8ff" opacity="${f1(Math.max(0, 0.9 * (1 - u / 1.1)))}"/>`; }
  for (let j = 0; j < 3; j++) { const k = Math.max(0, u - j * 0.18); s += `<ellipse cx="${x}" cy="${y}" rx="${f1(40 + 260 * k)}" ry="${f1(10 + 60 * k)}" fill="none" stroke="#c9d2f2" stroke-width="4" opacity="${f1(Math.max(0, 0.8 - k * 0.9))}"/>`; } return s; };
const rings = (x, y, t, n = 3) => Array.from({ length: n }, (_, j) => { const k = ((t * 0.35 + j / n) % 1); return `<ellipse cx="${x}" cy="${y}" rx="${f1(20 + 150 * k)}" ry="${f1(5 + 36 * k)}" fill="none" stroke="#aab4e6" stroke-width="3" opacity="${f1(0.55 * (1 - k))}"/>`; }).join("");
const waterOver = (y, t, c = "#1b2a52", op = 0.78) => { let p = `M-20 1930 L-20 ${f1(y)}`; for (let x = -20; x <= 1100; x += 40) p += ` L${x} ${f1(y + 5 * Math.sin(x * 0.02 + t * 2.3) + 3 * Math.sin(x * 0.05 - t * 3.1))}`; return `<path d="${p} L1100 1930 Z" fill="${c}" opacity="${op}"/><path d="${p.replace(/^M-20 1930 L/, "M")}" fill="none" stroke="#cfe6d6" stroke-width="5" opacity="0.8"/>`; };
const cap = (x, y, t) => `<g transform="translate(${f1(x)} ${f1(y + 3 * Math.sin(t * 1.7))}) rotate(${f1(5 * Math.sin(t * 1.1))})"><ellipse cx="0" cy="8" rx="52" ry="12" fill="#10131f" opacity="0.5"/><path d="M-50 6 Q-40 -34 0 -36 Q42 -34 50 6 Q0 18 -50 6Z" fill="#b3262e" stroke="#2a0d12" stroke-width="3"/><circle cx="0" cy="-37" r="6" fill="#8e1c24" stroke="#2a0d12" stroke-width="2"/></g>`;

export function build(K) {
  const at = K.at, E = K.E;
  return [
    // 26 (silent 1.5) drag: Calum's boots in the shallows, digging in, losing; water to his knees. The long kelpie walks into the loch, kids on top.
    { id: "26", at: at("L25", "end", 0.0, 64.6), cap: false, fn: (u, x) => {
      const cam = { z: 1.06, x: 0, y: 0 }, S = loch(x.t, cam, 0.5), H = 66, ky = 1235 - 18 * u, kx = 740, cx = 520 + 40 * u;
      const { k, riders } = kelpieRide({ view: "tq", x: kx, y: ky, H, stretch: 4, t: x.t, riderView: "front", step: 0.95, x0: -1.3, id: "d" });
      const kel = S.wade({ svg: k + riders, x: kx, surfaceY: ky - 30, depth: "knee", height: 5.6 * H, t: x.t });
      const cal = wd(S, (fy) => `<g style="filter:${lochFilter(cx, fy, x.t, 0.5)}">${drawCalumC2({ view: "pull", x: cx, y: fy, H: 92, pose: { ground: true }, id: "c26" })}</g>`, cx, 1310, "knee", 3.76 * 92, x.t);
      return frame(S, S.haze({ x: 540, y: ky - 120, w: 1080, h: 300, t: x.t }) + kel + cal + splash(cx + 30, 1330, (u * 1.3) % 1, 6, 70), cam, 0.5); } },
    // 27 (L26) medium from the back: Isla, glued, screaming at him.
    { id: "27", at: at("L26", "start", 0, 66.4), fn: (u, x) => {
      const cam = { z: 1.2, x: 0, y: 0 }, S = loch(x.t, cam, 0.5), H = 120, ky = 1480, kx = 720;
      const { k, riders } = kelpieRide({ view: "kneel", x: kx, y: ky, H, stretch: 3, n: 1, t: x.t, firstView: "lean", x0: -1.1, id: "i27" });
      const far = drawCalumC2({ view: "pull", x: 260, y: 1150 + 0.27 * 3.76 * 46, H: 46, pose: { ground: true }, id: "c27" });
      return frame(S, S.wade({ svg: far, x: 260, surfaceY: 1150, depth: "knee", height: 3.76 * 46, t: x.t }) + S.wade({ svg: k + riders, x: kx, surfaceY: ky - 40, depth: 40, height: 700, t: x.t }) + drips(kx - 40, ky - 300, x.t, 4), cam, 0.5); } },
    // 28a (L27) close: his boot jams against a big rock; he leans back with everything; the kelpie STOPS, neck straining.
    { id: "28a", at: at("L27", "start", 0, 67.8), fn: (u, x) => {
      const cam = { z: 1.15, x: 0, y: 0 }, S = loch(x.t, cam, 0.5), cx = 380 - 6 * Math.sin(u * 11), H = 130;
      const kel = drawKelpie({ view: "stand", x: 880, y: 1130, H: 50, pose: { ground: true, neck: -14 - 4 * Math.sin(u * 9), head: -8 }, t: x.t, id: "k28" });
      const cal = wd(S, (fy) => `<g style="filter:${lochFilter(cx, fy, x.t, 0.5)}">${drawCalumC2({ view: "brace", x: cx, y: fy, H, pose: { ground: true }, id: "c28" })}</g>`, cx, 1330, "knee", 3.76 * H, x.t);
      return frame(S, S.wade({ svg: kel, x: 880, surfaceY: 1100, depth: "knee", height: 280, t: x.t }) + cal, cam, 0.5); } },
    // 28b (L27 +2.2) the rock tips and rolls; he is pulled under to the chest.
    { id: "28b", at: at("L27", "start", 2.2, 70.0), fn: (u, x) => {
      const cam = { z: 1.15, x: 0, y: 0 }, S = loch(x.t, cam, 0.5), H = 130, cx = 380 + 60 * E(u / 1.2), d = 0.27 + 0.43 * E((u - 0.5) / 1.4);
      const kel = drawKelpie({ view: "stand", x: 880, y: 1130 - 10 * u, H: 50, pose: { ground: true, neck: -10, head: -8 }, t: x.t, id: "k28b" });
      const rock = `<g transform="translate(${f1(300 - 200 * E(u / 1.2))} ${f1(1330 + 20 * E(u / 1.2))}) rotate(${f1(-360 * E(u / 1.2))})"><ellipse rx="70" ry="52" fill="#2d3248" stroke="#0c0e15" stroke-width="5"/><path d="M-40 -18 Q0 -34 38 -14" stroke="#4d5674" stroke-width="5" fill="none"/></g>`;
      const view = u < 0.55 ? "brace" : "hang", hh = 3.76 * H;
      const sy = 1330 - 60 * E(u / 1.5), cal = S.wade({ svg: `<g style="filter:${lochFilter(cx, sy + d * hh, x.t, 0.5)}">${drawCalumC2({ view, x: cx, y: sy + d * hh, H, pose: { ground: true }, id: "c28b" })}</g>`, x: cx, surfaceY: sy, depth: d * hh, height: hh, t: x.t });
      return frame(S, S.wade({ svg: kel, x: 880, surfaceY: 1100, depth: "knee", height: 280, t: x.t }) + rock + cal, cam, 0.5); } },
    // 29 (L28) camera at the waterline: chest, then chin; the kids above already at the horse's shoulders in water.
    { id: "29", at: at("L28", "start", 0, 72.1), fn: (u, x) => {
      const cam = { z: 1.1, x: 0, y: 0 }, S = loch(x.t, cam, 0.6), H = 140, hh = 3.76 * H, cx = 360, sy = 1180, d = 0.7 + 0.16 * E(u / 2.2) + 0.01 * Math.sin(u * 3);
      const cal = S.wade({ svg: `<g style="filter:${lochFilter(cx, sy + d * hh, x.t, 0.6)}">${drawCalumC2({ view: "hang", x: cx, y: sy + d * hh, H, pose: { ground: true }, id: "c29" })}</g>`, x: cx, surfaceY: sy, depth: d * hh, height: hh, t: x.t });
      const H2 = 64, ky = 1060, kd = 0.5 + 0.2 * E(u / 2.5), kh = 5.6 * H2, k = kelpieRide({ view: "tq", x: 770, y: ky + kd * kh, H: H2, stretch: 4, t: x.t, riderView: "front", step: 0.95, x0: -1.3, id: "g" });
      return frame(S, S.wade({ svg: k.k + k.riders, x: 770, surfaceY: ky, depth: kd * kh, height: kh, t: x.t }) + cal + rings(cx, sy + 14, x.t), cam, 0.6); } },
    // 30 (silent 2.4) [I8] split frame: above, his chin at the waterline, he looks from the blade to the stuck finger; below, his free hand closes round the knife; the blade opens.
    { id: "30", at: at("L28", "end", 0.1, 75.3), cap: false, fn: (u, x) => {
      const S = loch(x.t, { z: 1.5, x: 0, y: 0 }, 0.6), U = underwaterSet({ t: x.t, cam: { z: 1, x: 0, y: 0 } }), wl = 960;
      const head = drawCalum({ view: "close", expr: "fear", x: 540 + 3 * Math.sin(u * 13), y: wl + 10, H: 330, pose: { head: u > 1.5 ? 14 * E((u - 1.5) / 0.4) : -10 * E(u / 0.5) }, id: "c30" });
      const open = E((u - 1.3) / 0.25), hand = `<g opacity="${f1(1 - open)}">${drawHand("pocket", 460, 1500 - 20 * E(u / 1.2), 420, { id: "hp" })}</g><g opacity="${f1(open)}">${drawHand("knife", 460, 1480, 420, { id: "hk" })}</g>`;
      return `<defs><clipPath id="c30t"><rect x="0" y="0" width="1080" height="${wl}"/></clipPath><clipPath id="c30b"><rect x="0" y="${wl}" width="1080" height="1000"/></clipPath></defs>`
        + `<g clip-path="url(#c30t)">${S.back + S.mid}${head}${S.light}</g><g clip-path="url(#c30b)"><g transform="translate(0 615)">${U.back + U.mid}</g>${hand}<g transform="translate(0 615)">${U.front + U.light}</g></g>` + U.meniscus({ y: wl, t: x.t }); } },
    // 31 (L30) close at the waterline: water at his lips, whispering Mama's words, shaking; the knife rises toward his own hand (off frame bottom).
    { id: "31", at: at("L30", "start", 0, 77.7), fn: (u, x) => {
      const S = loch(x.t, { z: 1.5, x: 0, y: 0 }, 0.6), sh = 4 * Math.sin(u * 31) + 2 * Math.sin(u * 17);
      const head = drawCalum({ view: "close", expr: "fear", x: 540 + sh, y: 1060, H: 380, pose: { head: 4 * Math.sin(u * 2), mouth: 0.4 + 0.3 * Math.sin(u * 9) }, id: "c31" });
      return S.back + S.mid + head + waterOver(1000 - 6 * E(u / 3), x.t) + `<g transform="translate(${f1(sh)} 0)">${drawHand("knife", 420, 1850 - 120 * E(u / 2.4), 380, { id: "k31", rot: -14 })}</g>` + S.light; } },
    // 32 (silent 1.4) flash white 2 frames, BLACK 0.8 s, then a big splash. No blade on skin, no blood.
    { id: "32", at: at("L30", "end", 0.1, 79.6), cap: false, fn: (u, x) => {
      if (u < 0.067) return `<rect width="1080" height="1920" fill="#fff"/>`;
      if (u < 0.87) return `<rect width="1080" height="1920" fill="#000"/>`;
      const v = u - 0.87, S = loch(x.t, { z: 1.2, x: 0, y: 0 }, 0.6);
      return frame(S, splash(560, 1180, v, 18, 260), { z: 1.2, x: 0, y: 0 }, 0.6); } },
    // 33 (L31) wide: Calum stumbling back into the shallows, right hand in his sleeve at his chest; out on the loch the long back sinks with the nine; the water closes.
    { id: "33", at: at("L31", "start", 0, 81.3), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = loch(x.t, cam, 0.6), H = 110, cx = 330 - 30 * E(u / 1.2) , H2 = 50, ky = 1010, kh = 5.6 * H2, kd = (0.4 + 1.1 * E(u / 2.6)) * kh;
      const k = kelpieRide({ view: "tq", x: 720, y: ky + kd, H: H2, stretch: 4, t: x.t, riderView: "front", step: 0.95, x0: -1.3, id: "s" });
      const cal = wd(S, (fy) => `<g style="filter:${lochFilter(cx, fy, x.t, 0.6)}">${drawCalum({ view: "clutch", x: cx, y: fy, H, pose: { ground: true }, id: "c33" })}</g>`, cx, 1320, "knee", 3.76 * H, x.t);
      return frame(S, S.wade({ svg: k.k + k.riders, x: 720, surfaceY: ky, depth: kd, height: kh, t: x.t }) + cal + (u > 2 ? rings(720, ky + 8, x.t - 2) : ""), cam, 0.6); } },
    // 34 (silent) flat loch, one small wool cap floating.
    { id: "34", at: at("L31", "end", 0.1, 83.9), cap: false, fn: (u, x) => {
      const cam = { z: 1.2, x: 0, y: 0 }, S = loch(x.t, cam, 0.6);
      return frame(S, rings(560, 1140, x.t + 0.3) + cap(560, 1130, x.t), cam, 0.6); } },
    // 35 (silent) the kelpie's head rises from the flat water, looks straight at Calum, sinks without a ripple.
    { id: "35", at: at("L31", "end", 0.9, 84.7), cap: false, fn: (u, x) => {
      const cam = { z: 1.2, x: 0, y: 0 }, S = loch(x.t, cam, 0.6), H = 150, d = 520 - 470 * E(u / 0.5) + 470 * E((u - 1.1) / 0.5);
      const head = S.wade({ svg: drawKelpieHead("front", 540, 1100 + d, H, { t: x.t, id: "h35" }), x: 540, surfaceY: 1100, depth: d, height: 560, t: x.t });
      return frame(S, cap(820, 1190, x.t) + head, cam, 0.6); } },
    // 36 tracking: Calum runs up the hill path toward the croft light, hand hidden in his sleeve. He doesn't look back.
    { id: "36", at: at("L31", "end", 2.2, 86.0), cap: false, fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = hillPathSet({ t: x.t, cam }), v = ["run1", "run2", "run3", "run4"][Math.floor(u * 8) % 4], p = HA.path.at(0.55 - 0.45 * u / 1.4), p1 = HA.path.at(0.55 - 0.45 * (u + 0.1) / 1.4);
      return S.back + S.mid + `<g transform="${S.xf.ground}"><g style="filter:${hillFilter(p.x, p.y, x.t)}">${drawCalumC3({ view: v, x: p.x, y: p.y, H: p.scale, flip: p1.x < p.x ? -1 : 1, pose: { ground: true }, id: "c36" })}</g></g>` + S.front + S.light; } },
    // 37 (L32) medium: the croft door flies open, Mama in the light, looking past him down the hill for the others.
    { id: "37", at: at("L32", "start", 0, 87.4), fn: (u, x) => {
      const cam = { z: 3.4, x: 312, y: -120 }, door = E(u / 0.3), S = croftOutsideSet({ t: x.t, cam, door }), d = OA.doorway;
      const mama = drawMamaShawl({ view: "tq", x: d.x + 4, y: d.y, H: d.scale, pose: { ground: true, head: -6 * E(u / 1.2) }, id: "m37" });
      return S.back + `<g transform="${S.xf.house}">${u > 0.2 ? `<g opacity="${f1(E((u - 0.2) / 0.2))}" style="filter:${outFilter(d.x, d.y, x.t, 1)}">${mama}</g>` : ""}</g>` + S.mid + S.front + S.light; } },
    // 38a (silent 1.4) close: Mama pulls his sleeve back: four fingers and a thumb, the stump in shadow (clean, no blood).
    { id: "38a", at: at("L32", "end", 0.1, 89.3), cap: false, fn: (u, x) => {
      const S = croftDoorViewSet({ t: x.t, cam: { z: 1.3, x: 0, y: 0 } }), sw = E((u - 0.45) / 0.2);
      return `<g filter="blur(10px)">${S.back}${S.mid}</g>${S.light}<g opacity="${f1(1 - sw)}">${drawHand("cuff", 380 + 80 * E(u / 0.5), 1000, 600, { id: "cf" })}</g><g opacity="${f1(sw)}">${drawHand("stump", 700, 1000, 560, { flip: -1, id: "st" })}</g>`; } },
    // 38b her hand goes to her mouth.
    { id: "38b", at: at("L32", "end", 0.9, 90.1), cap: false, fn: (u, x) => {
      const S = croftDoorViewSet({ t: x.t, cam: { z: 1.3, x: 0, y: 0 } }), th = DA.threshold;
      return `<g filter="blur(6px)">${S.back}${S.mid}</g>${S.light}<g transform="translate(${f1(540 + 3 * Math.sin(u * 15))} 1980) scale(${f1(1 + 0.03 * u)}) translate(-540 -1980)">${drawMamaShawl({ view: "mouth", x: 540, y: 1980, H: 300, pose: { ground: true }, id: "m38" })}</g>`; } },
    // 39 (L34) medium: Mama pulls him inside against her, staring past him down the dark hill.
    { id: "39", at: at("L34", "start", 0, 91.0), fn: (u, x) => {
      const cam = { z: 3.4, x: 312, y: -120 }, S = croftOutsideSet({ t: x.t, cam, door: 1 }), d = OA.doorway, m = E(u / 1.5);
      const cal = drawCalum({ view: "clutch", x: d.x - 34 + 26 * m, y: d.y, H: d.scale * 0.85, pose: { ground: true }, id: "c39" });
      const mama = drawMamaShawl({ view: "embrace", x: d.x + 10 + 6 * m, y: d.y, H: d.scale, pose: { ground: true }, id: "m39" });
      return S.back + `<g transform="${S.xf.house}"><g style="filter:${outFilter(d.x, d.y, x.t, 1)}">${cal}${mama}</g></g>` + S.mid + S.front + S.light; } },
    // 40 (L35) over Mama's shoulder, down the path: a wet black shape climbing the hill toward the croft, closer than ever (K4 side walk, last steps front walk).
    { id: "40", at: at("L35", "start", 0, 93.5), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = hillPathSet({ t: x.t, cam }), uu = 0.5 - 0.22 * u / 2.5, p = HA.path.at(uu), p1 = HA.path.at(uu - 0.02), front = false /* no side->front swap mid-shot: LEG_POP at 94.73 s */, H = p.scale * 0.7;
      const horse = front ? drawKelpieWalk("front", Math.floor(u * 3) % 2, p.x, p.y, H, { t: x.t, id: "w40" }) : drawKelpieWalk("side", Math.min(3, Math.floor(u * 2.05)) /* one cycle, no w4->w1 wrap (LEG_POP) */, p.x, p.y, H, { flip: p1.x < p.x ? -1 : 1, t: x.t, id: "w40" });
      const mama = drawMamaShawl({ view: "back", x: 150, y: 1960, H: 150, pose: { ground: true }, id: "m40" });
      return S.back + S.mid + `<g transform="${S.xf.ground}">${horse}${drips(p.x, p.y - H * 2, x.t, 5)}</g>` + S.front + S.light + mama; } },
    // 41 (silent 1.8) [I10] wide from inside the door: at the croft gate the dripping kelpie stops, looks at the door, and slowly KNEELS. HARD CUT mid-kneel (end of the video).
    { id: "41", at: at("L35", "end", 0.2, 96.0), cap: false, fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = croftDoorViewSet({ t: x.t, cam }), g = DA.gate, H = g.scale * 1.0, kneel = E((u - 0.35) / 1.4);
      const horse = drawKelpie({ view: kneel < 0.02 ? "tq" : "tqhalf", x: g.x, y: g.y, H, pose: { ground: true }, t: x.t, id: "k41" });
      return S.layers.far + S.layers.near + `<g transform="${S.xf.gate}">${horse}${drips(g.x, g.y - 3.4 * H, x.t, 6)}</g>` + S.mid + S.front + S.light; } },
  ];
}

// P1 slice of the Kelpie board: STORY.md shots 1-11 (0 - 31.9 s). Contract: top of ../board.mjs. Staged from the STORY.md shot lines + POSES.md (no spec).
// FIRST DRAFT (builder P1 ran out of context before its first still): every shot is typed, none was looked at yet. Numbers marked (guess) need one look.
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

export function build(K) {
  const at = K.at, E = K.E;
  return [
    // 1 [I1] FRAME 0: the whole kelpie kneeling at the waterline, nine kids on a long back, Calum's one finger toward its nose. Slow push in; the back grows 200 px by 1.8 s.
    { id: "1", at: at("L01", "start", 0, 0), fn: (u, x) => {
      const cam = { z: 1 + 0.05 * u / 3.2, x: 0, y: 0 }, S = loch(x.t, cam), H = 66, ky = 1190, kx = 830, st = 3.6 + 0.4 * E((u - 0.3) / 1.5);
      const { k, riders } = kelpieRide({ x: kx, y: ky, H, stretch: st, t: x.t, pose: { head: -14 * E((u - 0.3) / 0.8) } });
      const kel = S.wade({ svg: k + riders, x: kx, surfaceY: ky - 30, depth: 30, height: 500, t: x.t });
      const cal = drawCalumC2({ view: "reach", x: 960, y: 1420, H: 92, pose: { ground: true }, id: "c1" });
      return frame(S, S.haze({ x: 540, y: ky - 120, w: 1080, h: 300, t: x.t }) + kel + `<g style="filter:${lochFilter(960, 1420, x.t, NIGHT)}">${cal}</g>`, cam); } },
    // 2 [I2] macro: fingertip an inch from the nose, nostril breathes, whisker hairs lean toward the finger; cut before contact.
    { id: "2", at: at("L02", "start", 0, 3.2), cap: false, fn: (u, x) => {
      const S = loch(x.t, { z: 1.3, x: 0, y: 0 }), br = 1 + 0.012 * Math.sin(2 * Math.PI * 0.9 * u), lean = 1.5 * E(u / 2);
      const nose = `<g transform="translate(330 540) scale(${f1(br * 3.3)}) rotate(${f1(-lean)})">${drawKelpieHead("muzzle", 0, 0, 100, { t: x.t, id: "mz" })}</g>`;   // the muzzle's flat crop edges (top, left) sit off the page
      const fin = `<g transform="translate(${f1(1092 - 34 * E(u / 2.2) + 3 * Math.sin(u * 9))} 520) scale(-1 1)">${drawHand("index", 0, 0, 500, { id: "ih" })}</g>`;   // the finger comes in from the right, tip an inch off the nose
      return blurBack(S) + nose + fin; } },
    // 3 its eye opens, wet black, slot pupil; nine kids reflected. Slight push.
    { id: "3", at: at("L03", "start", 0, 5.4), cap: false, fn: (u, x) => {
      const S = loch(x.t, { z: 1.3, x: 0, y: 0 }), z = 2.4 + 0.12 * u / 1.4, open = E(u / 0.5);
      const kids = Array.from({ length: 9 }, (_, i) => `<circle cx="${f1(-40 + i * 10)}" cy="${f1(32 + 2 * (i % 2))}" r="3.4" fill="#d9b88a" opacity="0.55"/>`).join("");
      const dark = `<defs><radialGradient id="eyebg" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#1a1f2e"/><stop offset="1" stop-color="#0b0d14"/></radialGradient><mask id="eym" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="520"><rect x="-260" y="-260" width="520" height="520" fill="#000"/><rect x="-168" y="-168" width="336" height="336" rx="40" fill="#fff" filter="blur(16px)"/></mask></defs><rect width="1080" height="1920" fill="url(#eyebg)" opacity="0.9"/>`;   // the eye drawing's rounded crop edge fades into the dark head
      return blurBack(S) + dark + `<g transform="translate(540 960) scale(${f1(z)})"><g mask="url(#eym)"><g transform="scale(1 ${f1(0.25 + 0.75 * open)})">${drawKelpieHead("eye", 0, 0, 100, { t: x.t, id: "ey" })}</g></g>${kids}</g>`; } },
    // 4 [I3] Isla pushes off, her palms won't leave the hide (tar strand); the horse starts to rise (dissolve kneel -> stand over the last 4 frames).
    { id: "4", at: at("L04", "start", 0, 6.8), fn: (u, x) => {
      const cam = { z: 1.08, x: 0, y: 0 }, S = loch(x.t, cam), H = 70, ky = 1210, kx = 800, w = E((u - 2.6) / 0.14);
      const a = kelpieRide({ x: kx, y: ky, H, stretch: 4, n: 4, t: x.t, firstView: "push", id: "a", step: 1.2, x0: -1.4 });
      const b = kelpieRide({ view: "tq", x: kx, y: ky, H, stretch: 4, n: 4, t: x.t, pose: {}, id: "b", step: 1.2, x0: -1.4 });
      const hy = ky - 4.2 * H + 3 * Math.sin(u * 14), strand = `<path d="M${kx - 1.4 * H} ${f1(ky - 3.1 * H)} Q${kx - 1.4 * H - 12} ${f1(hy)} ${kx - 1.4 * H} ${f1(hy - 40 * E(u / 1.5))}" stroke="#161227" stroke-width="7" fill="none" opacity="0.8"/>`;
      return frame(S, S.wade({ svg: dissolve(a.k + a.riders + strand, b.k + b.riders, w), x: kx, surfaceY: ky - 30, depth: 30, height: 560, t: x.t }), cam); } },
    // 4b low wide: the kelpie at full height against the dusk sky, nine kids lifted; hard cut on the top of the rise.
    { id: "4b", at: at("L04", "end", 0.3, 9.7), cap: false, fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = loch(x.t, cam), H = 78, ky = 1280, kx = 790;
      const { k, riders } = kelpieRide({ view: "tq", x: kx, y: ky, H, stretch: 4, t: x.t, id: "u", riderView: "front", step: 0.95, x0: -1.3 });
      return frame(S, S.wade({ svg: k + riders, x: kx, surfaceY: ky - 26, depth: 26, height: 620, t: x.t }), cam); } },
    // 5 croft doorway, dusk: Calum on the step pulling on a boot; far down the hill the black horse stands in the loch facing up; the big kids run down.
    { id: "5", at: at("L05", "start", 0, 10.7), fn: (u, x) => {
      const cam = { z: 1.02 + 0.03 * u / 3.3, x: 12 * u, y: 0 }, S = croftDoorViewSet({ t: x.t, cam }), th = DA.threshold;
      const cal = drawCalum({ view: "sit", x: th.x - 60, y: th.y, H: th.scale, pose: { ground: true }, id: "c5" });
      let kids = ""; for (let i = 0; i < 6; i++) { const p = DA.path.at(Math.min(1, 0.25 + 0.1 * i + 0.13 * u)); kids += `<g style="filter:${doorFilter(p.x, p.y, x.t)}">${drawIsla({ view: Math.floor((u * 6 + i) % 2) ? "runA" : "runB", x: p.x, y: p.y, H: p.scale * 0.9, pose: { ground: true }, id: "k5" + i })}</g>`; }
      return S.layers.far + `<g transform="${S.xf.far}">${farKelpie(DA.lochFar.x, DA.lochFar.surfaceY + 2, DA.lochFar.scale * 2.0, x.t)}</g>` + S.layers.near + `<g transform="${S.xf.gate}">${kids}</g>` + S.mid + `<g transform="${S.xf.threshold}"><g style="filter:${doorFilter(th.x, th.y, x.t)}">${cal}</g></g>` + S.front + S.light; } },
    // 6 wide over Calum's shoulder: nine big kids race down the path to the shore toward the black shape; he hops after them, one boot on.
    { id: "6", at: at("L06", "start", 0, 14.0), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = hillPathSet({ t: x.t, cam }); let kids = "";
      for (let i = 0; i < 9; i++) { const p = HA.path.at(Math.min(0.98, 0.3 + 0.045 * i + 0.16 * u / 2.5)); kids += `<g style="filter:${hillFilter(p.x, p.y, x.t)}">${drawIsla({ view: (Math.floor(u * 6) + i) % 2 ? "runA" : "runB", x: p.x + 10 * (i % 3 - 1), y: p.y, H: p.scale * 0.9, pose: { ground: true }, id: "k6" + i })}</g>`; }
      const c = HA.path.at(0.1), bob = Math.abs(Math.sin(u * 9)) * 14;
      const cal = `<g style="filter:${hillFilter(c.x, c.y, x.t)}">${drawCalum({ view: "back", x: c.x, y: c.y - bob, H: c.scale, pose: { ground: true }, id: "c6" })}</g>`;
      return S.back + S.mid + `<g transform="${S.xf.ground}">${kids}${cal}</g>` + S.front + S.light; } },
    // 7 Calum stumbles on the path; nobody turns round.
    { id: "7", at: at("L07", "start", 0, 16.5), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = hillPathSet({ t: x.t, cam }); let kids = "";
      for (let i = 0; i < 9; i++) { const p = HA.path.at(Math.min(0.99, 0.62 + 0.03 * i + 0.1 * u)); kids += drawIsla({ view: (Math.floor(u * 6) + i) % 2 ? "runA" : "runB", x: p.x, y: p.y, H: p.scale * 0.9, pose: { ground: true }, id: "k7" + i }); }
      const c = HA.path.at(0.12), fall = E(u / 0.4);
      const cal = fall < 0.5 ? drawCalumC3({ view: "run2", x: c.x, y: c.y, H: c.scale, pose: { ground: true }, id: "c7" }) : drawCalumC3({ view: "crawl", x: c.x, y: c.y, H: c.scale, pose: { ground: true }, id: "c7" });
      return S.back + S.mid + `<g transform="${S.xf.ground}">${kids}<g style="filter:${hillFilter(c.x, c.y, x.t)}">${cal}</g></g>` + S.front + S.light; } },
    // 8a Mama catches his collar, kneels, buttons his coat. (croft outside, doorway)
    { id: "8a", at: at("L08", "start", 0, 17.9), fn: (u, x) => {
      const S = croftDoorViewSet({ t: x.t, cam: { z: 1.04, x: 0, y: 0 } }), th = DA.threshold;   // door view (the people are big there); Mama stands (drawMamaShawl "kneel" renders nothing visible: NaN bbox, so tq)
      const mama = drawMamaShawl({ view: "tq", x: th.x - 100, y: th.y, H: th.scale, pose: { ground: true }, id: "m8" }), cal = drawCalum({ view: "tq", x: th.x + 50, y: th.y, H: th.scale, pose: { ground: true }, id: "c8" });
      return S.layers.far + `<g transform="${S.xf.far}">${farKelpie(DA.lochFar.x, DA.lochFar.surfaceY + 2, DA.lochFar.scale * 2.0, x.t)}</g>` + S.layers.near + S.mid + `<g transform="${S.xf.threshold}"><g style="filter:${doorFilter(th.x, th.y, x.t)}">${cal}${mama}</g></g>` + S.front + S.light; } },
    // 8b insert: his hand slides the little folding knife into his coat pocket (macro), croft backdrop with the loch glint behind.
    { id: "8b", at: at("L08", "start", 2.6, 20.5), cap: false, fn: (u, x) => {
      const S = croftDoorViewSet({ t: x.t, cam: { z: 1.3, x: 0, y: 0 } });
      return `<g filter="blur(8px)">${S.back}${S.mid}</g>${S.light}<g transform="translate(540 1000) translate(${f1(120 - 160 * E(u / 1.8))} 0)">${drawHand("pocket", 0, 0, 480, { id: "kn" })}</g>`; } },
    // 8c rack focus past them through the doorway: far down, the black horse in the shallows, facing the house. Neither looks.
    { id: "8c", at: at("L08", "start", 5.1, 23.0), fn: (u, x) => {
      const cam = { z: 1.04, x: 0, y: 0 }, S = croftDoorViewSet({ t: x.t, cam }), th = DA.threshold, bl = f1(3 * (1 - E(u / 1.6)));
      const pair = drawMamaShawl({ view: "tq", x: th.x - 90, y: th.y, H: th.scale, pose: { ground: true }, id: "m8c" }) + drawCalum({ view: "front", x: th.x + 40, y: th.y, H: th.scale, pose: { ground: true }, id: "c8c" });
      return S.layers.far + `<g transform="${S.xf.far}">${farKelpie(DA.lochFar.x, DA.lochFar.surfaceY + 2, DA.lochFar.scale * 2.0, x.t)}</g>` + S.layers.near + S.mid + `<g transform="${S.xf.threshold}" style="filter:blur(${bl}px)">${pair}</g>` + S.front + S.light; } },
    // 9 (silent 1.0) Calum nods, Mama turns inside; the moment she is gone he runs.
    { id: "9", at: at("L08", "end", 0.2, 25.3), cap: false, fn: (u, x) => {
      const cam = { z: 1.1, x: 0, y: 0 }, S = croftOutsideSet({ t: x.t, cam, door: 0.8 - 0.5 * E((u - 0.5) / 0.4) }), d = OA.doorway;
      const mama = drawMamaShawl({ view: u < 0.4 ? "tq" : "back", x: d.x + 20 + 40 * E((u - 0.4) / 0.6), y: d.y, H: d.scale, pose: { ground: true }, id: "m9" });
      const cal = drawCalum({ view: "tq", x: d.x - 40 - (u > 0.7 ? 300 * (u - 0.7) : 0), y: d.y, H: d.scale, pose: { ground: true, head: 8 * Math.sin(u * 10) }, id: "c9" });
      return S.back + `<g transform="${S.xf.house}">${cal}${mama}</g>` + S.mid + S.front + S.light; } },
    // 10 tracking: Calum runs down the hill path, the loch growing, coat flapping (run1..run4 swapped on the beat).
    { id: "10", at: at("L09", "start", 0, 26.6), fn: (u, x) => {
      const cam = { z: 1.0, x: 0, y: 0 }, S = hillPathSet({ t: x.t, cam }), v = ["run1", "run2", "run3", "run4"][Math.floor(u * 8) % 4], p = HA.path.at(0.08 + 0.5 * u / 2.5);
      return S.back + S.mid + `<g transform="${S.xf.ground}"><g style="filter:${hillFilter(p.x, p.y, x.t)}">${drawCalumC3({ view: v, x: p.x, y: p.y, H: p.scale, pose: { ground: true }, id: "c10" })}</g></g>` + S.front + S.light; } },
    // 11 wide: nine kids in a ring round the beautiful black horse; water drips from it, the weed mane glistens; it lowers its head to them.
    { id: "11", at: at("L10", "start", 0, 29.1), fn: (u, x) => {
      const cam = { z: 1.0 + 0.03 * u / 2.8, x: 0, y: 0 }, S = loch(x.t, cam, 0.5), H = 76, ky = 1230, kx = 540;
      const horse = drawKelpie({ view: "stand", x: kx, y: ky, H, pose: { ground: true, neck: -18 * E(u / 2), head: -10 * E(u / 2) }, t: x.t, id: "h11" });
      let ring = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8), kx2 = kx + 420 * Math.cos(a) * (i % 2 ? 1 : -1) * 0.9 + (i - 4) * 12, ky2 = 1330 + 90 * Math.sin(a) + 20 * (i % 3);
        ring += (i % 2 ? drawIsla : boykOn)({ view: ["tq", "profile", "back"][i % 3], x: kx2, y: ky2, H: 0.8 * LA.water.scaleAt(ky2), flip: kx2 < kx ? 1 : -1, pose: { ground: true }, id: "r11" + i }); }
      return frame(S, S.wade({ svg: horse, x: kx, surfaceY: ky - 24, depth: 24, height: 500, t: x.t }) + drips(kx - 100, ky - 330, x.t) + ring, cam, 0.5); } },
  ];
}

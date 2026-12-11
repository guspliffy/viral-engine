// Folklore stock proof (K2, 11 Dec 2026, Jorogumo): the three lying moves of stock/lie.mjs, each start to end AND into the move that follows it in the story.
// One 12 fps TIMELINE, two panels a frame (top y 0..960 side view, bottom 960..1920 the 3/4-from-above view), a plain set drawn from the same numbers.
//   lieSide     girl (day: blusa + red skirt): asleep on the rock, foot in the pool (lids fakeSleep), three lid pulses (slit 4 f), slides 0.3 hh,
//               legs sink to the knees, wakes (sits up, shout, wrist up to a grab point)
//   futon.man   father: eyes shut -> open -> sits up in 14 f (quilt to the lap) -> scoots to the wall, knees up, axe across them -> head drops asleep (1 s)
//   futon.cast  girl (night, palenight look) top: shut -> open -> looks at the door; grandmother bottom: eyes open, sits up
//   drag        girl (night): dragged feet first on her front, clawing in turn (side view top, from above bottom, heading 25 deg), legs cut by a dark corner;
//               then pulled back out by the arms (reverse, hands held at a point ahead of her)
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/lie.mjs     (also armcheck / legcheck / facecheck.mjs --every 0.1, contactcheck)
//   LIE_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/lie.mjs [dir]            -> the sheets lie-moves.jpg (k 80) + lie-moves-k40.jpg + lie-moves-k150.jpg
import { logSurface } from "../../../contacts.mjs";
import { resetIds, makeStock } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { actor } from "../actions.mjs";
import { holdProp } from "../hold.mjs";
import { lieSide, drawLie, futonLie, drawFuton, dragFeetFirst, drawDrag } from "../lie.mjs";
import { smooth } from "../../../kit/skeleton.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
const ease = smooth, PH = 960, WALL = "#2d2644", GREY = "#cfc6d8";
const night = { top: "#e6e2ee", topS: "#c4c0d6" };
// stand-ins for the director's presets (girl-redskirt / girl-palenight are not committed): the same child slots, the DESIGN 3 colours
const girlDay = makeStock("child", { owner: "girl", head: "round", hair: "bob", face: "freckles", garment: "blusa", palette: "llano", colours: { skirt: "#d23a34", skirtS: "#a3262a", top: "#f4efe6", topS: "#d9d2c8" } });
const girlNight = makeStock("child", { owner: "girlN", head: "round", hair: "bob", face: "freckles", garment: "nightshirt", palette: "cream", colours: night });
const father = makeStock("man", { owner: "father", head: "square", hair: "crop", face: "clean" });
const gran = preset("granny-kappogi", { owner: "gran" });
const aGirl = actor(girlDay, { dir: 1 }), aNight = actor(girlNight, { dir: 1 }), aMan = actor(father, { dir: 1 }), aGran = actor(gran, { dir: 1 });
const label = (t, x, y, k) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${Math.max(14, 0.3 * k)}" fill="${GREY}">${t}</text>`;
const panel = (y0, inner) => `<svg x="0" y="${y0}" width="${W}" height="${PH}" viewBox="0 ${y0} ${W} ${PH}" overflow="hidden"><rect y="${y0}" width="${W}" height="${PH}" fill="${WALL}"/>${inner}</svg>`;

const SHOTS = [];
const shot = (id, dur, f) => SHOTS.push({ id, dur, f });
const ripple = (x0, x1, y, k, u, rows = 4) => Array.from({ length: rows }, (_, r) => { const pts = []; for (let x = x0; x <= x1; x += 12) pts.push(`${x},${(y + 0.16 * k * (r + 1) + Math.sin(x / (0.7 * k) + u * 3.1 + r * 1.7) * 0.05 * k).toFixed(1)}`); return `<polyline points="${pts.join(" ")}" fill="none" stroke="#7fc4b3" stroke-width="${Math.max(2, 0.03 * k)}" opacity="0.7"/>`; }).join("");

// ================================================================== lieSide scene (k, y0 panel top)
export function sceneLieSide(view, u, k, y0) {
  const s = k / 88, surf = y0 + 480 * s, edge = 720 * s, water = surf + 0.42 * k, x = edge - 1.62 * k;
  const ease2 = (a, d) => ease((u - a) / d), grab = [edge - 0.25 * k, surf - 2.1 * k];
  const st = lieSide(aGirl, u, { k, x, y: surf, edge, water, dir: 1, view, footIn: 1, pulse: [1.2, 2.0, 2.8], slide: { t0: 3.0, dur: 1.4, d: 0.3 }, sink: (t) => ease2(4.0, 1.0), wake: (t) => ease2(5.0, 0.7), grabAt: grab });
  let g = `<rect x="0" y="${surf}" width="${edge}" height="${0.6 * k}" fill="#8a6a40" stroke="#1a1020" stroke-width="3"/><rect x="${edge}" y="${water}" width="${W - edge}" height="${PH}" fill="#1f5a52"/>${ripple(edge, W, water, k, u)}`;
  g += drawLie(girlDay, st);
  g += `<line x1="${st.foot[0]}" y1="${st.foot[1]}" x2="${edge + 3.2 * k}" y2="${surf - 2.8 * k}" stroke="#d9e2ee" stroke-width="2"/>${label("lieSide " + view, 20, y0 + 40, k)}`;
  g += `<circle cx="${grab[0]}" cy="${grab[1]}" r="5" fill="#f0f"/>`;
  return g;
}
shot("lieSide", 6.0, (u) => { resetIds(); return panel(0, sceneLieSide("side", u, 88, 0)) + panel(PH, sceneLieSide("above", u, 88, PH)); });

// ================================================================== futon scene
const axeProp = (k, id = "axe") => ({ id, grip: [0, 0], k: 1, turn: false, rot0: 0, draw: (x, y, rot) => `<g transform="translate(${x},${y}) rotate(${rot})"><line x1="${-0.9 * k}" y1="0" x2="${0.9 * k}" y2="0" stroke="#6b4a2a" stroke-width="${0.09 * k}" stroke-linecap="round"/><path d="M${0.7 * k},${-0.3 * k} L${1.0 * k},${-0.3 * k} L${1.05 * k},${0.2 * k} L${0.7 * k},${0.12 * k} Z" fill="#8c95a3" stroke="#1a1020" stroke-width="${0.03 * k}"/></g>` });
export function sceneFuton(who, view, u, k, y0, o = {}) {
  const s = k / 88, mat = y0 + 660 * s, pillow = [3.0 * k, mat - 0.85 * k], person = who === "man" ? father : who === "girl" ? girlNight : gran, A = who === "man" ? aMan : who === "girl" ? aNight : aGran;
  const wallX = o.wall ? pillow[0] - 0.9 * k : null, st = futonLie(A, u, { k, pillow, mat, dir: 1, view, quilt: o.quilt ?? "indigo", ...(wallX != null ? { wall: wallX } : {}), ...o.args });
  let g = `<rect x="${0.6 * k}" y="${mat}" width="${10.4 * k}" height="${0.42 * k}" fill="#c9b8a0" stroke="#1a1020" stroke-width="3"/><rect x="${0.6 * k}" y="${mat + 0.42 * k}" width="${W}" height="${0.12 * k}" fill="#5a4a3a"/>`;
  g += `<rect x="${pillow[0] - 0.8 * k}" y="${mat - 0.36 * k}" width="${1.6 * k}" height="${0.36 * k}" rx="${0.16 * k}" fill="#e8e2d4" stroke="#1a1020" stroke-width="3"/>`;
  if (wallX != null) g += `<rect x="${wallX - 1.2 * k}" y="${mat - 7 * k}" width="${1.2 * k}" height="${8 * k}" fill="#3b3354" stroke="#1a1020" stroke-width="3"/>`;
  g += drawFuton(person, st);
  if (o.axe && st.knees > 0.5 && st.uS >= 1) { const a = holdProp(person, st.pose, st.at, st.near, axeProp(k, `axe-${view}`)); g += a.svg; }
  return g + label(`futon.${who} ${view}`, 20, y0 + 40, k);
}
shot("futon.man", 7.0, (u) => {
  resetIds();
  const mk = (view, y0) => panel(y0, sceneFuton("man", view, u, 70, y0, { wall: true, axe: true, args: { eyes: u < 0.8 ? "shut" : "look", lookAt: [900, 560 + y0], sitUp: 2.2, wallSit: 3.0, axe: true, doze: 5.0 } }));
  return mk("side", 0) + mk("above34", PH);
});
shot("futon.cast", 5.5, (u) => {
  resetIds();
  const g = (view, y0) => panel(y0, sceneFuton("girl", view, u, 88 * 0.9, y0, { quilt: "pink", args: { eyes: u < 1.5 ? "shut" : u < 3.2 ? "open" : "look", lookAt: [900, 560 + y0] } }));
  const n = (view, y0) => panel(y0, sceneFuton("gran", view, u, 88 * 0.8, y0, { quilt: "rust", args: { eyes: "open", sitUp: 1.5 } }));
  return g("side", 0) + n("side", PH);
});

// the two 3D views: from the feet end (looking up the futon, man) and from straight above (girl): shut -> open -> sits up
shot("futon.views", 4.5, (u) => {
  resetIds();
  return panel(0, sceneFuton("man", "feet", u, 70, 0, { args: { eyes: u < 1 ? "shut" : "open", sitUp: 2.6 } })) + panel(PH, sceneFuton("girl", "above", u, 80, PH, { quilt: "pink", args: { eyes: u < 1 ? "shut" : "open", sitUp: 2.6 } }));
});

// ================================================================== drag scene
export function sceneDrag(view, u, k, y0) {
  const s = k / 88, floor = y0 + 700 * s, corner = 8.4 * k, tt = u, heading = view === "above" ? 25 : 0, x0 = 1.8 * k;
  const st = dragFeetFirst(aNight, tt, { k, x: x0, y: floor, pelY: y0 + 330 * s, heading, speed: 1.2, view, reverseAt: 3.0, revDur: 0.5, cut: tt < 3.4 ? { c: [corner, y0], n: [1, 0] } : null });
  let g = view === "above" ? `<rect x="0" y="${y0}" width="${W}" height="${PH}" fill="#8a6a40" opacity="0.55"/>` : `<rect x="0" y="${floor}" width="${W}" height="${PH}" fill="#8a6a40"/>`;
  if (view === "above") { for (let i = 0; i < 14; i++) g += `<line x1="0" y1="${y0 + i * 70 * s}" x2="${W}" y2="${y0 + i * 70 * s}" stroke="#5a3f1e" stroke-width="2" opacity="0.5"/>`; }
  g += tt < 3.4 ? `<rect x="${corner}" y="${y0}" width="${W}" height="${PH}" fill="#07060c"/>` : "";
  g += drawDrag(girlNight, st);
  return g + label(`drag ${view}${st.rev > 0.5 ? " (pulled back by the arms)" : ""}`, 20, y0 + 40, k);
}
shot("drag", 6.0, (u) => { resetIds(); return panel(0, sceneDrag("side", u, 88, 0)) + panel(PH, sceneDrag("above", u, 88, PH)); });

export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); s.at = t0; t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export function draw(t) {
  const sh = SHOTS.find((s) => t < s.at + s.dur) ?? SHOTS.at(-1);
  logSurface({ id: "floor", a: [0, 700], b: [W, 700] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${sh.f(Math.min(t - sh.at, sh.dur))}</svg>`;
}
export { drawLayered };

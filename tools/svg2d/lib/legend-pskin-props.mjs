// Painted Skin (China, legend): THE PROPS (builder D, 11 Dec 2026). Design: design/DESIGN-SETS.md section 3. Hand-painted flat shapes + swelling ink, no gradients, no blur,
// NO writing anywhere. Colours ONLY from legend-pskin-look.mjs (PK.M / PK.E; mixes of two keys are the only colour maths). Deterministic: hash seeds, no random, no clock; flames flicker by t.
// ============================== USAGE ==============================
//   import * as PP from "./legend-pskin-props.mjs";   per frame: PK.resetIds(); PK.mood(th) FIRST (props read PK.M at draw time, so they follow the mood and the dawn).
//   Every prop is drawn by ONE call  PP.brush(st) -> svg string,  st = { x, y, k, rot = 0, t = 0, ...own keys }:
//     x, y   screen px of the GRIP POINT (origin of the drawing; the hand's grip lands here);  k = px per cm there (a hero brush: k 9.5 -> 220 px long);  rot = degrees, clockwise,
//     0 = the prop in its REST pose below;  t = seconds (flames, strands, swing).   The kinds are also in PP.PROPS = { brush, whisk, sword, gourd, lamp, candle, silk, stick } and PP.draw(kind, st).
//   GRIP POINT + REST POSE (cm, +y down; origin = the grip; the long axis is vertical at rot 0):
//     brush   grip = middle of the handle.   Bristles DOWN: cream base #f4ead8 on 45 % of their 9.8 cm, crimson tip #d0303c on 55 % (5.4 cm = 50 px at k 9.5), one highlight; butt 8.5 cm above the grip. Length 24, handle 1.2 thick.  Hero k 9.5 = 230 px.
//     whisk   grip = middle of the red handle. HANGING pose: handle 22 cm (butt at -11), the hair hangs from the lower end (+11) down 40-50 cm. st { torn 0|1, swing -1..1 (pendulum, + = hair swings screen right),
//             n 16 (strands), sil: a colour = draw it as a flat silhouette in that colour (the shadow on the door paper) }. torn: handle with a ragged end + 4 short ragged strands.
//     sword   grip = middle of the grip (the red-wound hilt). Blade UP: pommel at +9, guard at -9, blade to -74. Peach wood, warm tan, carved guard. st { sil }.
//     gourd   grip = the waist between the two bulbs (that is where the cord is tied and the hand holds it). Neck + cork UP. Height 31 cm (bulbs r 5 / 7.5), cord tails hang 10 cm below.
//             st { cork 0..1 (0 = in the neck, 1 = flown 24 cm up and 14 sideways, turning), jump 0..1 (a hop: 5 cm up + a tilt, shot 30), cork drawn at the neck when 0 }.
//     lamp    grip = the ring handle of a small ceramic oil dish (13 cm wide, spout right, wick flame 3.5 cm).  st { level 0..1 (flame height, 0 = out, a wisp), t }.  PP.lampStand(st) = the same dish on its
//             85 cm wooden stand, origin = the floor centre of the stand (the bedroom uses it; st { level, fallen 0|1 }).
//     candle  grip = the ring handle of a dish candlestick (st.handle false: a plain dish, grip = the dish centre).  Candle 9 cm, flame 3 cm.  st { level 0..1, handle }.
//     silk    grip = the pinched top corner; the cloth hangs down: 36 wide x 52 long, drape folds, red hem.  st { sway -1..1, drape 0..1 (1 = hanging full, 0 = a bunched fist of cloth) }.
//     stick   grip = a hand's height on the madman's stick: it runs 48 cm above the grip (forked knob) and 80 cm below (to the ground).  Crooked wood, one knot.
//   PP.whiskStrands(t, st = { x, y, k, n = 7, seed = 1, len = 40 }) -> svg: loose pale hairs drifting in the air (shots 17, 22-23), each an S-curve that moves with t; (x, y) = the centre, k px per cm.
//   PP.flame(h, t, seed, level) -> svg at the origin (the wick tip), cm units: 4 flat teardrops (outer, mid, inner, core), flicker by t. Use it inside a <g transform scale(k)>.
//   PP.holdSpec(kind, k, st = {}) -> the object stock/hold.mjs holdProp wants: { id, grip: [0, 0], k: 1, turn: true, rot0, draw(x, y, rot) }, the prop drawn at scale k, grip at [0, 0].  rot0 per kind in PP.ROT0
//     (set by the in-hand proof, storyboards/series/legend/painted-skin/proof/props-bench.mjs).   PP.SIZE = { kind: { len, w, hero } } cm, for the board.
// PP.silhouette(kind, st) = the same prop in the flat shadow colour (PK.E.shadowPaper) for the paper (whisk + sword natively, the others by a colour-matrix filter).
// Heart: NEVER an organ; the bedroom draws it only as a silhouette / a warm red glow from below frame (PK.E.heartGlow).
// Deterministic: no random, no wall clock.
import * as PK from "./legend-pskin-look.mjs";
const { M, E, n, hash, mix, INK } = PK;

// ---------------------------------------------------------------- helpers
const wrap = (st, inner) => `<g transform="translate(${n(st.x || 0)} ${n(st.y || 0)}) rotate(${n(st.rot || 0)}) scale(${n(st.k || 1)})">${inner}</g>`;
const px = (st, w) => n(w / (st.k || 1));                  // a line width in screen px, in cm units
const P2 = (a) => "M" + a.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
const tcl = (c) => mix(c, M.shelf, 0.35 * Math.max(0, Math.min(1, PK.threat())));                  // props keep their own colour (they are the story) but sink a little in threat frames
const jade = () => tcl(mix(mix(E.demonRim, M.paper, 0.3), M.jar, 0.22)), jadeD = () => mix(jade(), M.jar, 0.55), jadeL = () => mix(jade(), M.paper, 0.6);
const gold = () => tcl(mix(E.lampPool, E.candle, 0.5)), goldD = () => mix(gold(), INK, 0.5);
const redTip = () => mix(M.charm, M.lacquer, 0.25), redTipD = () => mix(M.lacquer, INK, 0.3);
const peach = () => tcl(mix(mix(E.candle, M.floor, 0.55), M.mat, 0.25)), peachD = () => mix(peach(), INK, 0.5), peachL = () => mix(peach(), M.paper, 0.45);
const hairC = () => mix(M.paper, M.plaster, 0.35), hairD = () => mix(M.paper, INK, 0.55);
const wood = () => mix(M.floor, M.comb, 0.5), woodD = () => mix(M.comb, INK, 0.4);

// ---------------------------------------------------------------- flame: flat painted teardrops, flicker by t, no glow
export function flame(h, t = 0, seed = 1, level = 1) {
  if (level <= 0.02) return `<path d="M0,0 C-0.4,${n(-h * 0.5)} 0.5,${n(-h * 0.9)} 0.2,${n(-h * 1.4)}" fill="none" stroke="${M.shelf}" stroke-width="0.25" opacity=".45"/>`;   // a wisp of smoke from the dead wick
  const L = Math.min(1, level), lean = Math.sin(t * 9.3 + seed * 3) * 0.1 + Math.sin(t * 15.7 + seed) * 0.06, hh = h * (0.55 + 0.45 * L) * (1 + 0.06 * Math.sin(t * 12.1 + seed * 2) + 0.04 * Math.sin(t * 19 + seed)), w = hh * 0.36;
  const drop = (s, col, op) => { const H2 = hh * s, W2 = w * s, tx = lean * H2;
    return `<path d="M0,0 C${n(-W2)},${n(-H2 * 0.25)} ${n(-W2 * 0.7 + tx * 0.3)},${n(-H2 * 0.7)} ${n(tx)},${n(-H2)} C${n(W2 * 0.7 + tx * 0.3)},${n(-H2 * 0.7)} ${n(W2)},${n(-H2 * 0.25)} 0,0Z" fill="${col}" opacity="${op}"/>`; };
  return drop(1, E.lantern, 0.9) + drop(0.82, E.lampPool, 1) + drop(0.6, E.lamp, 1) + drop(0.3, mix(E.candle, E.moon, 0.6), 1);
}

// swelling ink outline path in cm units
const outline = (st, d, w = 1.7, col = INK, op = 0.85) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${px(st, w)}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
const shape = (st, d, fill, w = 1.7) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${px(st, w)}" stroke-linejoin="round" stroke-opacity=".85"/>`;

// ---------------------------------------------------------------- jade brush
export function brush(st = {}) {
  const hw = 0.6, y0 = -8.5, y1 = 5.2, Lb = 9.8;   // Lb = bristle length (X3: red tip = 55 % = 5.4 cm = 50 px at the hero k 9.2-9.5)
  let s = "";
  s += shape(st, `M${-hw},${y0 + 0.5} Q${-hw},${y0} 0,${y0} Q${hw},${y0} ${hw},${y0 + 0.5} L${hw},${y1} L${-hw},${y1}Z`, jade());
  s += `<path d="M${-hw + 0.35},${y0 + 0.9} L${-hw + 0.35},${y1 - 0.2}" stroke="${jadeL()}" stroke-width="0.28" stroke-linecap="round" fill="none"/>`;             // the long highlight
  s += `<path d="M${hw - 0.22},${y0 + 0.7} L${hw - 0.22},${y1 - 0.1}" stroke="${jadeD()}" stroke-width="0.3" fill="none" opacity=".7"/>`;                          // the shaded side
  s += `<ellipse cx="0" cy="${y0 + 0.2}" rx="${hw * 0.7}" ry="0.22" fill="${jadeL()}" opacity=".8"/>`;
  s += `<path d="M-0.2,-4.6 q0.5,-0.6 0.1,-1.3 M0.2,-1.2 q-0.4,-0.5 -0.1,-1.1" stroke="${jadeD()}" stroke-width="0.14" fill="none" opacity=".55"/>`;                // jade veins
  // the gold band
  s += shape(st, `M${-hw - 0.1},${y1 - 1.5} L${hw + 0.1},${y1 - 1.5} L${hw + 0.1},${y1 + 0.5} L${-hw - 0.1},${y1 + 0.5}Z`, gold(), 1.5);
  s += `<path d="M${-hw - 0.1},${y1 - 0.5} L${hw + 0.1},${y1 - 0.5}" stroke="${goldD()}" stroke-width="0.14" fill="none"/><path d="M${-hw + 0.1},${y1 - 1.3} L${-hw + 0.1},${y1 + 0.3}" stroke="${mix(gold(), M.paper, 0.6)}" stroke-width="0.2"/>`;
  // the bristles (X3 fix, 11 Dec 2026): cream base on the first 45 % of their length, crimson #d0303c tip on the last 55 % (red = the film's signal colour), one highlight
  const bd = `M${-hw + 0.05},${y1 + 0.5} C${-hw - 0.35},${n(y1 + 0.5 + Lb * 0.36)} ${-0.25},${n(y1 + 0.5 + Lb * 0.7)} 0,${n(y1 + 0.5 + Lb)} C0.25,${n(y1 + 0.5 + Lb * 0.7)} ${hw + 0.35},${n(y1 + 0.5 + Lb * 0.36)} ${hw - 0.05},${y1 + 0.5}Z`;
  const split = y1 + 0.5 + 0.45 * Lb, cid = PK.uid("bt"), tipC = mix("#d0303c", INK, 0.06 * Math.max(0, Math.min(1, PK.threat()))), tipD = mix("#d0303c", INK, 0.4);
  s += `<path d="${bd}" fill="#f4ead8"/>`;
  s += `<clipPath id="${cid}"><rect x="-2" y="${n(split)}" width="4" height="12"/></clipPath><path d="${bd}" fill="${tipC}" clip-path="url(#${cid})"/>`;
  s += `<path d="M${-hw - 0.2},${n(split)} L${hw + 0.2},${n(split)}" stroke="${tipD}" stroke-width="0.12" opacity=".55" fill="none"/>`;
  s += `<path d="M-0.18,${y1 + 0.9} Q-0.3,${n(y1 + Lb * 0.4)} -0.12,${n(y1 + Lb * 0.58)} M0.2,${y1 + 1} Q0.3,${n(y1 + Lb * 0.4)} 0.1,${n(y1 + Lb * 0.56)}" stroke="#d9cdb4" stroke-width="0.11" fill="none" opacity=".7"/>`;   // hair lines in the cream base
  s += `<path d="M${-hw + 0.3},${n(split + 0.5)} Q${-hw + 0.25},${n(y1 + Lb * 0.75)} -0.12,${n(y1 + Lb * 0.85)}" stroke="${mix("#d0303c", M.paper, 0.55)}" stroke-width="0.16" fill="none" opacity=".85" stroke-linecap="round"/>`;   // the one highlight
  s += `<path d="${bd}" fill="none" stroke="${INK}" stroke-width="${px(st, 1.7)}" stroke-linejoin="round" stroke-opacity=".85"/>`;
  return wrap(st, s);
}

// ---------------------------------------------------------------- horse-tail whisk
export function whisk(st = {}) {
  const torn = st.torn ? 1 : 0, sw = Math.max(-1, Math.min(1, st.swing || 0)), N = torn ? 4 : st.n || 16, sil = st.sil;
  const C = (a, b) => (sil || (b ? b() : a())), cHand = () => (sil ? sil : redTip());
  const h0 = -11, h1 = 11;
  let s = "";
  // hair first (behind the binding): each strand a tapered curve from the lower handle end
  for (let i = 0; i < N; i++) {
    const u = N === 1 ? 0.5 : i / (N - 1), r = hash(300 + i * 3.1 + torn * 90);
    const len = torn ? 7 + r * 9 : 38 + r * 11, x0 = (u - 0.5) * 2.4, bend = sw * 13 * Math.pow(len / 48, 1.6), spread = (u - 0.5) * (torn ? 6 : 5.2) * (len / 45);
    const kink = torn ? (r - 0.5) * 5 : 0, xe = x0 + bend + spread + kink, ye = h1 + len;
    const d = `M${n(x0)},${h1 - 0.5} C${n(x0 + bend * 0.15)},${n(h1 + len * 0.35)} ${n(x0 + bend * 0.55 + spread * 0.5)},${n(h1 + len * 0.7)} ${n(xe)},${n(ye)}`;
    s += `<path d="${d}" fill="none" stroke="${sil || hairD()}" stroke-width="${px(st, sil ? 4.4 : 3.6)}" stroke-linecap="round"/>`;
    if (!sil) s += `<path d="${d}" fill="none" stroke="${i % 3 === 0 ? mix(hairC(), M.plaster, 0.5) : hairC()}" stroke-width="${px(st, 2)}" stroke-linecap="round"/>`;
  }
  // the binding (brass wire) and the red wooden handle
  s += sil ? `<path d="${P2([[-1.5, h1 - 2.2], [1.5, h1 - 2.2], [1.8, h1 + 1.2], [-1.8, h1 + 1.2]])}" fill="${sil}"/>`
    : shape(st, `M-1.45,${h1 - 2} L1.45,${h1 - 2} L1.7,${h1 + 1.1} L-1.7,${h1 + 1.1}Z`, gold(), 1.4) + `<path d="M-1.6,${h1 - 0.6} L1.6,${h1 - 0.6}" stroke="${goldD()}" stroke-width="0.14" fill="none"/>`;
  const hw = 0.95;
  const bot = torn ? [[-hw, h1 - 2], [-hw, 3.5], [-0.3, 2.6], [0.1, 4], [0.7, 2.2], [hw, 3.4], [hw, h1 - 2]] : [[-hw, h1 - 2], [hw, h1 - 2]];
  const hd = `M${-hw},${h0 + 0.5} Q${-hw},${h0} 0,${h0} Q${hw},${h0} ${hw},${h0 + 0.5} L${hw},${n(bot.at(-1)[1])} ${torn ? bot.slice().reverse().slice(1).map((p) => `L${p[0]},${p[1]}`).join(" ") : `L${-hw},${h1 - 2}`}Z`;
  s += sil ? `<path d="${hd}" fill="${sil}"/>` : shape(st, hd, cHand(), 1.6) + `<path d="M${-hw + 0.3},${h0 + 1} L${-hw + 0.3},${torn ? 2 : h1 - 2.5}" stroke="${mix(redTip(), M.paper, 0.45)}" stroke-width="0.22" fill="none" opacity=".8"/>`
    + `<path d="M-0.2,${h0 + 4} l0.5,0.4 M0,${h0 + 8} l0.5,-0.3 M-0.3,${h0 + 12} l0.4,0.4" stroke="${redTipD()}" stroke-width="0.14" fill="none" opacity=".6"/>`;
  // the carved knob at the butt + the hanging loop of cord
  s += sil ? `<ellipse cx="0" cy="${h0 - 0.6}" rx="1.25" ry="1" fill="${sil}"/>` : shape(st, `M-1.2,${h0 + 0.4} Q-1.3,${h0 - 1.4} 0,${h0 - 1.5} Q1.3,${h0 - 1.4} 1.2,${h0 + 0.4}Z`, gold(), 1.4);
  s += `<path d="M0,${h0 - 1.4} q-2.2,-3 0,-5 q2.2,2 0,5" fill="none" stroke="${sil || M.charm}" stroke-width="${px(st, 2.2)}" stroke-linecap="round"/>`;
  return wrap(st, s);
}

// loose strands drifting in the air (centre x, y; k px per cm); the board draws it over the scene
export function whiskStrands(t = 0, st = {}) {
  const N = st.n || 7, seed = st.seed || 1, len = st.len || 40, k = st.k || 1;
  let s = "";
  for (let i = 0; i < N; i++) {
    const r = hash(seed * 17 + i * 5.7), r2 = hash(seed * 29 + i * 3.3), ph = t * (0.9 + r * 0.7) + r2 * 6.28, L = len * (0.6 + r * 0.5);
    const ox = (r - 0.5) * len * 1.1, oy = (r2 - 0.5) * len * 0.8 + Math.sin(ph * 0.7) * 3;
    const pts = [0, 1, 2, 3, 4].map((j) => { const u = j / 4; return [ox + (u - 0.5) * L * Math.cos(r2 * 1.2 - 0.3) + Math.sin(ph + u * 4.5) * 4 * u, oy + (u - 0.5) * L * Math.sin(r2 * 1.2 - 0.3) * 0.8 + Math.cos(ph * 0.8 + u * 3.5) * 3.5 * u]; });
    const d = `M${n(pts[0][0] * k)},${n(pts[0][1] * k)} C${n(pts[1][0] * k)},${n(pts[1][1] * k)} ${n(pts[2][0] * k)},${n(pts[2][1] * k)} ${n(pts[3][0] * k)},${n(pts[3][1] * k)} S${n(pts[4][0] * k)},${n(pts[4][1] * k)} ${n(pts[4][0] * k + 2)},${n(pts[4][1] * k)}`;
    s += `<path d="${d}" fill="none" stroke="${hairD()}" stroke-width="${n(Math.max(2.6, 0.32 * k))}" stroke-linecap="round" opacity=".9"/><path d="${d}" fill="none" stroke="${hairC()}" stroke-width="${n(Math.max(1.4, 0.18 * k))}" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${n(st.x || 0)} ${n(st.y || 0)})">${s}</g>`;
}

// ---------------------------------------------------------------- wooden sword (peach wood)
export function sword(st = {}) {
  const sil = st.sil, c1 = sil || peach(), c2 = sil || peachD(), cw = sil || redTip();
  let s = "";
  const blade = `M-1.6,-10 L-1.6,-68 Q-1.4,-72 0,-75 Q1.4,-72 1.6,-68 L1.6,-10Z`;
  s += sil ? `<path d="${blade}" fill="${sil}"/>` : shape(st, blade, c1, 1.7);
  if (!sil) {
    s += `<path d="M0,-12 L0,-71" stroke="${peachD()}" stroke-width="0.22" fill="none" opacity=".7"/><path d="M-1.05,-12 L-1.05,-67" stroke="${peachL()}" stroke-width="0.35" fill="none" opacity=".8"/>`;
    for (let i = 0; i < 9; i++) { const y = -14 - i * 6.2, r = hash(40 + i); s += `<path d="M${n(-1.1 + r * 0.6)},${n(y)} q0.9,${n(-1 - r)} 2,${n(-0.2)}" stroke="${peachD()}" stroke-width="0.14" fill="none" opacity=".55"/>`; }   // wood grain flecks
    s += `<path d="M1.6,-12 L1.6,-66" stroke="${peachD()}" stroke-width="0.45" opacity=".5" fill="none"/>`;
  }
  // the carved guard: a curved bar, ends turned up in a curl, a notch at the centre
  const guard = `M-6.5,-12.2 Q-7.8,-12.4 -7.4,-9.8 Q-6,-10.6 -4.8,-9.2 L-1.6,-8 L1.6,-8 L4.8,-9.2 Q6,-10.6 7.4,-9.8 Q7.8,-12.4 6.5,-12.2 Q3.5,-11.6 1.6,-11.2 L-1.6,-11.2 Q-3.5,-11.6 -6.5,-12.2Z`;
  s += sil ? `<path d="${guard}" fill="${sil}"/>` : shape(st, guard, mix(peach(), peachD(), 0.35), 1.6) + `<path d="M-5.2,-10.6 q1,0.8 2,0 M3.2,-10.6 q1,0.8 2,0" stroke="${peachL()}" stroke-width="0.18" fill="none"/>`;
  // grip wound with red cord, pommel
  const gr = `M-1.25,-8 L1.25,-8 L1.4,8 L-1.4,8Z`;
  s += sil ? `<path d="${gr}" fill="${sil}"/>` : shape(st, gr, peachD(), 1.5);
  if (!sil) for (let i = 0; i < 6; i++) s += `<path d="M-1.35,${-7 + i * 2.5} L1.35,${-5.6 + i * 2.5}" stroke="${cw}" stroke-width="0.7" opacity=".95"/>`;
  s += sil ? `<ellipse cx="0" cy="9.6" rx="2" ry="1.7" fill="${sil}"/>` : shape(st, `M-2,9.2 Q-2.1,11.4 0,11.5 Q2.1,11.4 2,9.2Z`, c1, 1.5) + `<path d="M0,11.4 q-0.8,3 0.4,5.6" stroke="${cw}" stroke-width="${px(st, 2.4)}" fill="none" stroke-linecap="round"/><ellipse cx="0.4" cy="17.4" rx="0.6" ry="1.2" fill="${cw}"/>`;
  return wrap(st, s);
}

// ---------------------------------------------------------------- gourd (two bulbs, cork, cord)
export function gourd(st = {}) {
  const ck = Math.max(0, Math.min(1, st.cork || 0)), jp = Math.max(0, Math.min(1, st.jump || 0));
  const gc = () => tcl(mix(mix(E.lampPool, M.floor, 0.4), M.bell, 0.2)), gcL = () => mix(gc(), M.paper, 0.45), gcD = () => mix(gc(), INK, 0.4);
  let s = "";
  const dy = -5 * Math.sin(jp * Math.PI), tilt = 8 * Math.sin(jp * Math.PI * 2);
  s += `<g transform="translate(0 ${n(dy)}) rotate(${n(tilt)})">`;
  // lower bulb, waist, upper bulb as one outline
  const body = "M-2.1,-1.2 C-3.6,0 -7.5,0.8 -7.6,6 C-7.7,11.6 -3.5,14 0,14 C3.5,14 7.7,11.6 7.6,6 C7.5,0.8 3.6,0 2.1,-1.2 C3.2,-2.2 5.2,-3.8 5.1,-8 C5,-12.4 1.8,-14.4 0,-14.4 C-1.8,-14.4 -5,-12.4 -5.1,-8 C-5.2,-3.8 -3.2,-2.2 -2.1,-1.2Z";
  s += shape(st, body, gc(), 1.9);
  s += `<path d="M-5.9,2.4 C-6.9,5 -6.7,9 -4.4,11.4" stroke="${gcL()}" stroke-width="0.7" fill="none" stroke-linecap="round" opacity=".85"/><path d="M-3.7,-6 C-4.1,-8.4 -3.4,-11 -1.6,-12.5" stroke="${gcL()}" stroke-width="0.55" fill="none" stroke-linecap="round" opacity=".85"/>`;
  s += `<path d="M6.2,3 C7.1,7 5.2,11.3 1.8,12.9" stroke="${gcD()}" stroke-width="0.8" fill="none" stroke-linecap="round" opacity=".6"/><path d="M4.2,-6 C4.3,-9.6 2.4,-12.2 0.8,-13" stroke="${gcD()}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M-0.2,13.8 q0.6,0.7 1.3,0.1 M-3.2,-13.2 l1.2,-0.3" stroke="${gcD()}" stroke-width="0.25" fill="none" opacity=".7"/>`;   // the dry stalk scar + a freckle
  // the neck + the cork
  s += shape(st, "M-1.1,-14 L-1.2,-17.2 L1.2,-17.2 L1.1,-14Z", mix(gc(), gcD(), 0.3), 1.5);
  const cx = 14 * ck, cy = -24 * ck, cr = ck * 300 + 0, cork = shape(st, "M-1.5,-20.4 L1.5,-20.4 L1.3,-17 L-1.3,-17Z", wood(), 1.5) + `<path d="M-1,-19.6 l1,0.3 M-0.6,-18.4 l1,-0.1" stroke="${woodD()}" stroke-width="0.15" fill="none" opacity=".7"/>`;
  s += ck > 0 ? `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(cr)} 0 -18.6)">${cork}</g>` : cork.replace(/-20\.4/g, "-19.4").replace(/-19\.6/g, "-18.6");
  // the cord: a knot at the waist, a loop round the neck, two tails with beads
  s += `<path d="M-6,-1.4 C-2,-0.2 2,-0.2 6,-1.4" stroke="${INK}" stroke-width="${px(st, 3.4)}" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-6,-1.4 C-2,-0.2 2,-0.2 6,-1.4" stroke="${M.charm}" stroke-width="${px(st, 2)}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-0.4,-0.6 C-3,4 -3.4,8 -2.4,11.6 M0.8,-0.6 C3,4 3.6,7 3,10.4" stroke="${INK}" stroke-width="${px(st, 3)}" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-0.4,-0.6 C-3,4 -3.4,8 -2.4,11.6 M0.8,-0.6 C3,4 3.6,7 3,10.4" stroke="${M.charm}" stroke-width="${px(st, 1.7)}" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="-2.4" cy="12.3" rx="0.8" ry="1.1" fill="${gold()}" stroke="${INK}" stroke-width="${px(st, 1)}"/><ellipse cx="3" cy="11.1" rx="0.8" ry="1.1" fill="${gold()}" stroke="${INK}" stroke-width="${px(st, 1)}"/>`;
  s += "</g>";
  return wrap(st, s);
}

// ---------------------------------------------------------------- oil lamp (small ceramic dish, ring handle) + the lamp on its stand
function dish(st, level, t, seed) {
  let s = "";
  const bowl = () => mix(M.jar, M.plaster, 0.35), bowlD = () => mix(M.jar, INK, 0.35);
  s += shape(st, "M-5.5,-1.6 C-5.5,2.2 -3,4 0,4 C3,4 5.4,2.2 5.6,-1.6 L7.8,-2.8 L5.3,-0.6 L-5.5,-0.6Z", bowl(), 1.7);            // bowl with a pinched spout on the right
  s += `<path d="M-5.6,-1.2 L5.6,-1.2" stroke="${bowlD()}" stroke-width="0.35" fill="none"/><ellipse cx="0" cy="-1" rx="5.2" ry="0.9" fill="${mix(M.bell, INK, 0.55)}" stroke="${INK}" stroke-width="${px(st, 1.2)}"/>`;   // the oil
  s += `<path d="M-3.6,0.5 C-3.7,2 -2.4,3 -1,3.2" stroke="${mix(bowl(), M.paper, 0.6)}" stroke-width="0.5" fill="none" stroke-linecap="round" opacity=".8"/>`;
  s += shape(st, "M-2.4,4 L2.4,4 L2.8,5.3 L-2.8,5.3Z", bowlD(), 1.4);                                                                           // foot
  s += `<path d="M7.7,-2.7 L7.9,-3.6" stroke="${INK}" stroke-width="${px(st, 1.6)}" stroke-linecap="round"/>` + `<g transform="translate(7.8 -3.5)">${flame(3.6, t, seed, level)}</g>`;
  return s;
}
export function lamp(st = {}) {
  const lv = st.level ?? 1, t = st.t || 0;
  let s = `<path d="M-5.2,-0.2 C-9.5,-1 -10.4,3.6 -6,3.4 M-5.4,0.4 C-8.5,0.2 -8.8,2.6 -5.8,2.7" fill="none" stroke="${INK}" stroke-width="${px(st, 2.6)}" stroke-linecap="round" opacity=".85"/><path d="M-5.2,-0.2 C-9.5,-1 -10.4,3.6 -6,3.4" fill="none" stroke="${mix(M.jar, M.plaster, 0.35)}" stroke-width="${px(st, 1.3)}" stroke-linecap="round"/>`;
  s += dish(st, lv, t, 3);
  return wrap({ ...st }, `<g transform="translate(-7.6 -0.6)">${s}</g>`);
}
export function lampStand(st = {}) {
  const lv = st.level ?? 1, t = st.t || 0, k = st.k || 1;
  let s = "";
  // stand: a foot cross, a turned post 85 cm, a small wooden tray; the dish sits on the tray (or lies on the floor when fallen)
  s += shape(st, "M-14,0 L14,0 L12,-3.5 L-12,-3.5Z", woodD(), 1.6) + shape(st, "M-1.8,-3.5 L1.8,-3.5 L1.4,-78 L-1.4,-78Z", wood(), 1.6);
  for (const y of [-20, -48, -70]) s += shape(st, `M-2.6,${y} L2.6,${y} L2.2,${y - 2.6} L-2.2,${y - 2.6}Z`, woodD(), 1.2);
  s += `<path d="M-0.9,-6 L-0.9,-74" stroke="${mix(wood(), M.paper, 0.35)}" stroke-width="0.4" fill="none" opacity=".8"/>`;
  s += shape(st, "M-9,-78 L9,-78 L8,-82 L-8,-82Z", woodD(), 1.6) + shape(st, "M-6.5,-82 L6.5,-82 L6,-85 L-6,-85Z", wood(), 1.3);
  if (st.fallen) s += `<g transform="translate(18 -1.5) rotate(-74 0 0)">${dish(st, 0, t, 3)}</g>`;
  else s += `<g transform="translate(-0.6 -89.3)">${dish(st, lv, t, 3)}</g>`;
  return wrap(st, s);
}

// ---------------------------------------------------------------- candle in a dish
export function candle(st = {}) {
  const lv = st.level ?? 1, t = st.t || 0, hd = st.handle !== false, wax = () => mix(E.candle, E.moon, 0.6), waxD = () => mix(wax(), INK, 0.35);
  let s = "";
  const dishC = () => mix(M.bell, M.comb, 0.4);
  if (hd) s += `<path d="M-4.6,1.4 C-9,0.8 -9.4,6.2 -5,5.8" fill="none" stroke="${INK}" stroke-width="${px(st, 2.6)}" stroke-linecap="round" opacity=".85"/><path d="M-4.6,1.4 C-9,0.8 -9.4,6.2 -5,5.8" fill="none" stroke="${dishC()}" stroke-width="${px(st, 1.3)}" stroke-linecap="round"/>`;
  s += shape(st, "M-5,3 C-5,6 -3,7 0,7 C3,7 5,6 5,3 L6.4,1.8 L-6.4,1.8Z", dishC(), 1.7);
  s += `<path d="M-3.8,4 C-3.6,5.4 -2.4,6 -1,6.1" stroke="${mix(dishC(), M.paper, 0.45)}" stroke-width="0.4" fill="none" stroke-linecap="round"/>`;
  s += shape(st, "M-1.15,1.9 L-1.15,-6.8 Q0,-7.3 1.15,-6.8 L1.15,1.9Z", wax(), 1.5);
  s += `<path d="M-0.6,1 L-0.6,-6" stroke="${mix(wax(), M.paper, 0.7)}" stroke-width="0.3" fill="none" opacity=".9"/><path d="M0.7,-6.6 q0.3,1.6 0,2.6 M-0.9,-6.2 q-0.1,1 0.1,1.6" stroke="${waxD()}" stroke-width="0.25" fill="none" opacity=".7"/>`;
  s += `<path d="M0,-6.9 L0,-7.8" stroke="${INK}" stroke-width="${px(st, 1.6)}" stroke-linecap="round"/><g transform="translate(0 -7.7)">${flame(3.1, t, 7, lv)}</g>`;
  return wrap(st, `<g transform="translate(0 ${hd ? -3.8 : -3.2})">${s}</g>`);
}

// ---------------------------------------------------------------- silk cloth
export function silk(st = {}) {
  const sway = Math.max(-1, Math.min(1, st.sway || 0)), dr = st.drape == null ? 1 : Math.max(0, Math.min(1, st.drape));
  const cl = () => mix(M.charm, M.paper, 0.6), clD = () => mix(M.cloth, INK, 0.4), hem = () => mix(M.charm, M.lacquer, 0.2);
  const W2 = 7 + 11 * dr, Ln = 14 + 38 * dr, sx = sway * 6 * dr;
  let s = "";
  const bodyD = `M${-W2 * 0.12},0 L${W2 * 0.12},0 C${n(W2 * 0.55)},${n(Ln * 0.2)} ${n(W2 * 0.7 + sx * 0.4)},${n(Ln * 0.6)} ${n(W2 * 0.5 + sx)},${n(Ln)} Q${n(sx * 0.9)},${n(Ln + 2.6)} ${n(-W2 * 0.5 + sx)},${n(Ln)} C${n(-W2 * 0.7 + sx * 0.4)},${n(Ln * 0.6)} ${n(-W2 * 0.55)},${n(Ln * 0.2)} ${-W2 * 0.12},0Z`;
  s += shape(st, bodyD, cl(), 1.7);
  for (const f of [-0.55, -0.2, 0.18, 0.55]) s += `<path d="M${n(f * W2 * 0.3)},${n(Ln * 0.08)} C${n(f * W2 * 0.8)},${n(Ln * 0.4)} ${n(f * W2 * 0.8 + sx * 0.5)},${n(Ln * 0.7)} ${n(f * W2 * 0.9 + sx)},${n(Ln * 0.97)}" stroke="${clD()}" stroke-width="${px(st, 1.5)}" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += `<path d="M${n(-W2 * 0.5 + sx)},${n(Ln - 1.2)} Q${n(sx * 0.9)},${n(Ln + 1.4)} ${n(W2 * 0.5 + sx)},${n(Ln - 1.2)}" stroke="${hem()}" stroke-width="${px(st, 5)}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(-W2 * 0.2)},0.4 C${n(-W2 * 0.3)},${n(Ln * 0.3)} ${n(-W2 * 0.45)},${n(Ln * 0.6)} ${n(-W2 * 0.4 + sx)},${n(Ln * 0.9)}" stroke="${mix(cl(), M.paper, 0.6)}" stroke-width="${px(st, 3)}" fill="none" opacity=".6"/>`;
  s += `<ellipse cx="0" cy="0.2" rx="${n(W2 * 0.16)}" ry="1.1" fill="${clD()}" stroke="${INK}" stroke-width="${px(st, 1.3)}"/>`;   // the pinched fist of cloth
  return wrap(st, s);
}

// ---------------------------------------------------------------- the madman's stick
export function stick(st = {}) {
  const w = 1.5;
  const pts = [[0.4, 80], [-0.6, 52], [-1.5, 26], [-0.4, 4], [1.2, -14], [0.6, -30], [-0.3, -44]];
  const left = pts.map(([x, y]) => [x - w * (0.8 + hash(60 + y) * 0.3), y]), right = pts.map(([x, y]) => [x + w * (0.8 + hash(61 + y) * 0.3), y]).reverse();
  let s = shape(st, P2([...left, [-1.2, -47], [-0.5, -49], [0.6, -48], [1.2, -45], ...right]), wood(), 1.8);
  s += `<path d="M${pts.map((p) => `${n(p[0] - 0.6)},${n(p[1])}`).join("L")}" stroke="${mix(wood(), M.paper, 0.35)}" stroke-width="0.4" fill="none" opacity=".8"/>`;
  s += `<path d="M${pts.map((p) => `${n(p[0] + 0.7)},${n(p[1])}`).join("L")}" stroke="${woodD()}" stroke-width="0.45" fill="none" opacity=".6"/>`;
  // the knot, and two twig stubs at the top (a fork)
  s += `<ellipse cx="-1.1" cy="38" rx="1.1" ry="1.7" fill="${woodD()}" stroke="${INK}" stroke-width="${px(st, 1.2)}" opacity=".9"/>`;
  s += shape(st, "M0.6,-44 L2.8,-50 L3.9,-49 L1.8,-42Z", wood(), 1.5) + shape(st, "M-0.4,-45 L-2.6,-51.5 L-1.4,-52.2 L0.7,-45Z", wood(), 1.5);
  s += `<path d="M-1.2,60 l1.6,0.6 M-0.2,18 l1.5,-0.5 M0.6,-22 l1.2,0.5" stroke="${woodD()}" stroke-width="0.25" fill="none" opacity=".7"/>`;
  s += `<path d="M-2.6,80 L2.6,80" stroke="${woodD()}" stroke-width="${px(st, 3.2)}" stroke-linecap="round"/>`;   // the worn ferrule end on the ground
  return wrap(st, s);
}

// ---------------------------------------------------------------- registry, sizes, hold specs
export const PROPS = { brush, whisk, sword, gourd, lamp, candle, silk, stick };
export const draw = (kind, st) => PROPS[kind](st);
export const SIZE = { brush: { len: 24, w: 1.2, hero: 9.5 }, whisk: { len: 70, w: 12, hero: 5 }, sword: { len: 92, w: 14, hero: 3.6 }, gourd: { len: 31, w: 15, hero: 10 }, lamp: { len: 13, w: 13, hero: 14 },
  candle: { len: 16, w: 13, hero: 14 }, silk: { len: 52, w: 36, hero: 7 }, stick: { len: 128, w: 3, hero: 2.6 } };
export const ROT0 = { brush: 180, whisk: 180, sword: 180, gourd: 180, lamp: 180, candle: 180, silk: 180, stick: 180 };   // 180 = the rest pose stays upright in a hand that hangs / carries forward (the stock hand angle is 180 then); a raised arm: pass st.rot0 (in-hand proof, props-bench.mjs)
export const holdSpec = (kind, k, st = {}) => ({ id: kind, grip: [0, 0], k: 1, turn: true, rot0: st.rot0 ?? ROT0[kind] ?? 0, draw: (x, y, rot) => PROPS[kind]({ ...st, x, y, k, rot }) });
// flat shadow colour: whisk + sword draw it themselves (st.sil); the others go through a colour-matrix filter (every opaque pixel -> shadowPaper, no blur)
export function silhouette(kind, st = {}) {
  if (kind === "whisk" || kind === "sword") return PROPS[kind]({ ...st, sil: E.shadowPaper });
  const id = PK.uid("sil"), c = E.shadowPaper, v = [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3));
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${v[0]}  0 0 0 0 ${v[1]}  0 0 0 0 ${v[2]}  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${PROPS[kind](st)}</g>`;
}

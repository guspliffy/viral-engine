// Legend "Hachishakusama" (Japan, 2008 internet legend): the eight-shaku woman in a white summer dress and a wide white
// hat; she glides behind the hedge, borrows the voice of someone you trust, and only her shadow gives her away: she has
// to bend to fit under the door. Design by Opus 5.5 (29 Nov 2026), on the conventions of legend-drude.mjs and Fable's
// legend-sandman / korea / taiwan sets: hand-made, every wobble seeded with hash(), no Math.random, no clock, painted
// light = flat hand-cut blobs in screen blend. No lettering anywhere (charms carry abstract brush marks only).
//
// SPACE  2D screen space (1080 x 1920). Sets are drawn in set px and framed by cam = { x, y, z } (the set point at the
//        frame centre, z = zoom): frame(cam, svg). Most sets build their depth with persp(): s = f / Z px per metre.
//        Characters are in cm, feet at 0, up = -y; kenta/grandpa/grandma/uncle/hachi(x, y, k, st) put the feet at (x, y)
//        with k px per cm and return { svg, face {x,y,r} } in the coordinates they were drawn in (wrap with camPt(cam, p)).
// LIGHT  every set takes night 0..1: colours multiply toward the indigo moon tint (tone()); dawn and rain are tints too.
//        Lamps, the hallway glow and moonbeams keep their own colour. HER white (PAL.white) is never toned: she is the
//        brightest thing in every frame she is in (her hat gets a faint cold halo at night).
// SCALE  she is 240 cm (hat crown 246): the hedge is 210 cm, Grandpa 160, Grandma 146, Kenta 138, a door lintel 180.
// PLANTS the frame-0 hat returns as the shadow's brim on the shoji and on the home door at the end; Grandpa's bad right
//        knee (hand on it, stairs) is what the fake voice lacks; the four salt cones are white in daylight first.
//
// API
//   resetIds()  defs()  vignette(a)  grade()  frame(cam, svg)  camPt(cam, p)  persp(c)  tone(c, u)  PAL = palette
//   CAST   kenta(x, y, k, st)    st { dir 1|-1, night, pj 0|1 (pajamas), net 0|1, cage 0|1, walk (phase) + stride 0..1,
//                                lookUp 0..1, shock 0..1, sit 0|1 (on the futon, knees up), blanket true|colour (sit: the quilt
//                                pulled up over the knees, held in both fists), pour 0..1 (two hands tilt a bowl),
//                                breath 0..1 (held: lips pressed, cheeks in, eyes huge), squeeze 0|1 (eyes shut tight),
//                                eyes 0..1, look, lookY, blink, mouth, talk, worry, tear, fx (face turn -1..1), tilt deg,
//                                adult 0|1 (Kenta at ~25: hoodie, same cowlick) }
//          grandpa(x, y, k, st)  st { dir, night, mood "calm"|"stern"|"pale"|"scared", talk, cup 0|1 (yunomi at the chest),
//                                knee 0..1 (right hand on the bad knee, a slight dip), sit 0|1 (cross-legged), down 0..1
//                                (stepping down the stairs toward us), hold 0..1 (seated, his hand reaches to the side),
//                                feet "bare"|"geta", look, lookY, fx, tilt }
//          grandma(x, y, k, st)  st { dir, night, worry 0..1, eyes 0..1, squeeze, reach 0..1 (hand forward, palm in), clasp 0|1 }
//          uncle(x, y, k, st)    st { v 0|1|2 (three men), dir, night, eyes "down"|"shut"|"open", seat 0|1 (bust, seated),
//                                lean deg, arm 0..1 (arm across to the side, around Kenta) }
//          hachi(x, y, k, st)    the full figure, face never shown. st { dir, night, glide 0..1 (lean, hem trails), sway (phase),
//                                arm 0..1 (right arm up to the hedge top), chin 0..1 (pale chin + lips under the brim), t }
//          hat(x, y, w, o)       the white sun hat alone: (x, y) = brim centre, w = brim half width px. o { pitch -1 (from
//                                above) .. 1 (from below), tilt deg, t (brim flutter), shade 0..1 (dark under the brim), glow }
//          hachiHand(x, y, k, o) her long pale hand, one joint too many; origin = the wrist. o { rot deg (finger direction,
//                                90 = down), curl 0..1, spread 0..1, press 0|1 (flat on glass: pads whiten), arm cm (forearm
//                                drawn back from the wrist), flip 0|1, sil colour (draw as a flat shadow), wrist 0|1 (a tapered
//                                wrist stub for a hand drawn alone, default 0) }
//          hachiShadow(o)        her frontal shadow in cm (feet 0, 240 cm) as one flat shape, animatable from upright to ducked.
//                                o { bend 0..1 = the duck, driven from the planted feet up: knees + hips drop (0..0.5), the spine
//                                bends + the shoulders hunch (0.15..0.7), the neck curls + the head and the sun-hat brim tilt
//                                (0.35..0.95); at 1 the brim clears the rail. lean 0..1 (toward the gap, one arm drifts), side 1|-1,
//                                rail cm (default 180), clear cm (brim gap under the rail, 3), col }. Returns { svg, head, hat box
//                                {x0,x1,y0,y1,cx}, hip, tilt }: the feet never move, so a board can match position across cuts.
//          shadowPlant(o)        feet x (cm from a panel centre) that centres the fully ducked figure + hat on that panel. o { rail }
//          castShadow(hs, x, y, k, a)  paper/glass cast of a hachiShadow (feet at x,y, k px/cm): penumbra + core, blur in cm so the
//                                focus is the same in the room wide, the shoji close and the home door.
//          heads at any size: kentaHead(st) kentaProfile(st) grandpaHead(st) grandmaHead(st) uncleHead(st) (head space cm)
//   FRAME0 window(t, o)          inside the farmhouse: Kenta (side/back) with Grandma's hand over his eyes, the hat gliding
//                                along the hedge outside. o { push 0..1, glide 0..1, fingers 0..1 (her hand slides over the hedge
//                                top, wrist hidden in a leaf clump), leafPush 0..1 (fingers dig in, leaves pressed + falling), grip, night }
//   SETS   hedge(t, o)           day lane: Kenta with net looks up, the hat on the hedge, Grandpa small at the far end.
//                                o { cam (HEDGE.cam.wide|hat|kenta), glide 0..1, fingers 0..1, leafPush 0..1, kenta st, grandpa st }
//          paddies(t, o)         wide day: rice fields, the farmhouse in its hedge, mountains, a tiny white figure. o { cam, her 0..1 }
//          engawa(t, o)          the living room open to the veranda; Grandpa with tea. o { cam (ENGAWA.cam.wide|grandpa|cup),
//                                fall 0..1 (the cup drops 0..0.8, breaks 0.8..1), grandpa st, kenta st | null }
//          stairs(t, o)          narrow steep stairs from below, Grandpa coming down, hand on the knee. o { cam, creak 0..1, grandpa st }
//          room(t, o)            upstairs 6-tatami room at night. o { cam "wide"|"futon"|"door"|"window"|"bowl"|{x,y,z}, night, black
//                                0..1 or [4] (salt cones blacken), tap 0..1 (charms tremble, a hand presses the window paper),
//                                shadow 0..1 (the bent shadow on the door), kenta st | null, lamp 0..1, dawn 0..1,
//                                open 0..1 (door slides open), grandpa st | null (in the doorway) }
//          shojiShadow(t, o)     THE MOMENT: the shoji close, lit from the hallway; her shadow ducks. o { bend 0..1 (animate it),
//                                lean, push 0..1 (z to 1.22: the lintel + threshold stay in frame), glow, gap (hall slit, default 1;
//                                pass 0 for closed panels), shadow 0..1 (fade) }. Returns { svg, head, feet } (screen points).
//          kentaClose(t, o)      Kenta's face at night, moon + lantern; the lattice light stays on the wall behind him. o { breath,
//                                tear, eyes, look, hand 0..1 (his own right arm: hand on his chest at 0, fingertips on his mouth at 1;
//                                omit = no arm), shadow 0..1 (her ducked head + brim slide in from the right across brow + eyes), push }
//          saltLine(t, o)        his hands pour salt along the shoji. o { pour 0..1 (trail length on the room-side floor; the bowl's
//                                low rim rides above its end), tip 0..1 (bowl tilt), fill 0..1 (salt left in the bowl; default empties
//                                with tip), exit 0..1 (bowl + both hands + sleeves leave right together; default 1 once pour = 1),
//                                feet 0..1 (hem + ankles on the paper), toes 0..1 (her long toes' shadow slides under the door onto
//                                the salt), origin px (contact x, default 540), black 0..1 (spreads from origin), push }. Falling
//                                grains are drawn from t.
//          morning(t, o)         dawn, Grandpa at the open door, every bowl black. o { cam, grandpa st, kenta st }
//          van(t, o)             inside the kei van: uncles packed around Kenta (eyes shut), Grandpa holds his hand; her dress
//                                and long hand on the side window. o { cam (VAN.cam.wide|window|hands|{x,y,z}), scroll 0..1, her 0..1
//                                (wide: default 0 = windows clear), enter 0..1 (window: she slides in from behind the pillar),
//                                stride 0..1 + phase (window: hip travel, sleeve + hem swing; phase default t * 1.15), press 0..1
//                                (window: wrist to the pane, palm + fingertips flatten, pressure mark), squeeze 0..1 (hands) }.
//                                Wide: seated on the bench cushion, knees in the seat gap; the white-shirt uncle's arm rests round
//                                Kenta on his far shoulder (window cam: the same arm, sleeve + elbow + hand on his shoulder).
//          jizo(t, o)            the stone Jizo at the village edge, red bib, little roof. o { cam, pass 0..1 (the van drives by),
//                                wheelTurn deg (the van's wheel angle; default rolls with the van: travel / wheel radius) }
//          jizoBroken(t, o)      the same statue broken in the rain, the head on the ground. o { cam, rain 0..1 }
//          homeDoor(t, o)        ending (E4): a modern kid's bedroom at night seen from the bed, the phone lying in a duvet fold;
//                                the full-height frosted-glass door (lintel = the door head), her shadow ducks under it.
//                                o { bend 0..1 (animate it), lean, push (keeps the lintel in frame), glow }
//   (every set returns { svg, faces }; faces are screen circles for probe())
//   DETAIL (30 Nov) every drawing calls a texture layer from one line (grain, fibres, pebbles, riceDetail, laneDetail,
//          tatamiDetail, shojiDetail, vanCabin, vanLaps, jizoWeather, faceShade, kentaCloth ...); shoji() and keiVan() take
//          o.detail = 0 to draw the old flat version.
import { W, H, INK, n, lerp, clamp, hash, mix, headPath } from "./legend.mjs";

// ---------------------------------------------------------------- helpers
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
let LWF = 1; // outline factor, set by lwk() while a character draws
const ik = (w = 1, c = INK) => `stroke="${c}" stroke-width="${n(+w * LWF)}" stroke-linejoin="round"`;
const lwk = (k, f, px = 2.5) => { const p = LWF; LWF = Math.min(1, px / (0.7 * k)); try { return f(); } finally { LWF = p; } };
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-3000" y="-3000" width="8000" height="8000" fill="${fill}" ${extra}/>`;
const poly = (a, fill, extra = "") => `<path d="M${a.map(pt).join(" L")} Z" fill="${fill}" ${extra}/>`;
const seg = (a, b, col, w, extra = "") => `<path d="M${pt(a)} L${pt(b)}" stroke="${col}" stroke-width="${n(w)}" ${extra}/>`;
const P2 = (x, y) => ({ x, y });
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
// a needle spray (cedar / hedge clump): sharp tips, soft valleys
const spiky = (x, y, r, seed, fill, extra = "", cnt = 13, sq = 0.85) => { const a = []; for (let i = 0; i < cnt * 2; i++) { const an = i / (cnt * 2) * TAU + jit(seed + i, 0.06), rr = r * (i % 2 ? 0.78 + jit(seed + i * 3.3, 0.06) : 1.05 + jit(seed + i * 1.7, 0.12)); a.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr * sq }); } return poly(a, fill, extra); };
const glow = (x, y, rx, ry, id, a = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})" opacity="${op(a)}"/>`;
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
const noise1 = (x, seed) => Math.sin(x + seed * 1.7) * 0.5 + Math.sin(x * 2.31 + seed * 3.1) * 0.3 + Math.sin(x * 5.17 + seed * 0.7) * 0.2;
const G = (tf, body, extra = "") => `<g transform="${tf}" ${extra}>${body}</g>`;
const tl = (x, y, r = 0, s = 1) => `translate(${n(x)},${n(y)})${r ? ` rotate(${n(r)})` : ""}${s !== 1 ? ` scale(${(+s).toFixed(4)})` : ""}`;
const J = (a) => a.map((p) => `${n(p[0])},${n(p[1])}`).join(" L");
let UID = 0;
const uid = (p) => `hs${p}${UID++}`;
export function resetIds() { UID = 0; }
// one-point perspective: s = f / Z px per metre; X right, Y up (m), Z away from the camera
export const persp = (c) => (X, Y, Z) => { const s = c.f / Math.max(0.05, Z); return { x: c.cx + X * s, y: c.hy + (c.eye - Y) * s, s }; };

// ---------------------------------------------------------------- palette + light
export const PAL = {
  white: "#fcfcf7", whiteS: "#dde1e8", whiteD: "#b4bac6", hair: "#0c0a10", hairL: "#3c3b4c", skinH: "#e6d8cf", skinHS: "#c9b3ad", knuckH: "#c09a9a", nailH: "#b8a8a8",
  tint: "#2a3478", moon: "#a9c4f2", moonHi: "#e2ecff", warm: "#ffc46a", warmHi: "#ffe0a0", deep: "#06080f",
  cedar: "#1b3526", cedarM: "#2a4e36", cedarL: "#4a7743", cedarHi: "#8fae5a", jade: "#78b277", jadeS: "#4e8c5c", jadeL: "#a8cf86", water: "#9cc9c6",
  sky: "#86bde6", skyLo: "#c9dcdc", mtn: ["#a9bfd4", "#819dba", "#5b7a92", "#3f5f62"],
  wood: "#c4a77f", woodS: "#977854", woodD: "#5a4230", woodDD: "#36281c", hinoki: "#d8c098", hinokiS: "#b39a70",
  plaster: "#e4d9c2", plasterS: "#c4b596", earth: "#a6865e", earthS: "#82663f", tile: "#4a5562", tileS: "#333b46", tileL: "#6b7887",
  tatami: "#cbbd82", tatamiS: "#a69860", tatamiL: "#ddd29c", heri: "#2d3a2b", paper: "#ede4ce", paperS: "#d6c9ab", lit: "#ffd593",
  salt: "#efede6", saltS: "#cfccc3", saltB: "#231f1d", red: "#c8392f", redS: "#962620",
};
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
// the night: colours multiply toward the indigo tint (u 0..1); tint(): any other light (dawn peach, rain grey)
export const tone = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, PAL.tint), clamp(u) * 0.86));
export const tint = (c, col, u = 0) => (u <= 0 ? c : mix(c, mul(c, col), clamp(u)));
const T = (obj, u) => { const o = {}; for (const k in obj) o[k] = typeof obj[k] === "string" && obj[k][0] === "#" ? tone(obj[k], u) : obj[k]; return o; };

export function defs() {
  return `<defs>
  <radialGradient id="hsvig" cx="0.5" cy="0.47" r="0.75"><stop offset="0.55" stop-color="#05040b" stop-opacity="0"/><stop offset="1" stop-color="#05040b" stop-opacity="0.75"/></radialGradient>
  <radialGradient id="hssoft"><stop offset="0" stop-color="#0a0812" stop-opacity="0.5"/><stop offset="1" stop-color="#0a0812" stop-opacity="0"/></radialGradient>
  <radialGradient id="hswarm"><stop offset="0" stop-color="#ffd890" stop-opacity="0.85"/><stop offset="0.35" stop-color="#ffb860" stop-opacity="0.32"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
  <radialGradient id="hscold"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
  <radialGradient id="hshalo"><stop offset="0" stop-color="#eef4ff" stop-opacity="0.5"/><stop offset="0.5" stop-color="#cfdcff" stop-opacity="0.16"/><stop offset="1" stop-color="#cfdcff" stop-opacity="0"/></radialGradient>
  <radialGradient id="hspaper" cx="0.45" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffe7b4"/><stop offset="0.45" stop-color="#f6c477"/><stop offset="1" stop-color="#b9783e"/></radialGradient>
  <radialGradient id="hsfrost" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffe3b0"/><stop offset="0.5" stop-color="#e9b874"/><stop offset="1" stop-color="#9a6a3c"/></radialGradient>
  <radialGradient id="hsmoonp" cx="0.6" cy="0.25" r="0.9"><stop offset="0" stop-color="#c4d6f6"/><stop offset="0.6" stop-color="#7d93c4"/><stop offset="1" stop-color="#46588c"/></radialGradient>
  <radialGradient id="hsphone"><stop offset="0" stop-color="#d8ecff" stop-opacity="0.7"/><stop offset="0.4" stop-color="#8fb8f0" stop-opacity="0.22"/><stop offset="1" stop-color="#6a90d0" stop-opacity="0"/></radialGradient>
  <linearGradient id="hsskyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f93d0"/><stop offset="0.55" stop-color="#8cc0e4"/><stop offset="1" stop-color="#cfe0da"/></linearGradient>
  <linearGradient id="hsskyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a1c"/><stop offset="0.6" stop-color="#16214a"/><stop offset="1" stop-color="#34446e"/></linearGradient>
  <linearGradient id="hsskyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6aa0"/><stop offset="0.6" stop-color="#d8a8b0"/><stop offset="1" stop-color="#f6d2a6"/></linearGradient>
  <linearGradient id="hsskyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5866"/><stop offset="1" stop-color="#8b96a0"/></linearGradient>
  <linearGradient id="hsdark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0806" stop-opacity="0"/><stop offset="1" stop-color="#0a0806" stop-opacity="0.6"/></linearGradient>
  <radialGradient id="hssky"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.35"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
  <linearGradient id="hssun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient>
  <linearGradient id="hsbeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d8ff" stop-opacity="0.42"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0.03"/></linearGradient>
  <linearGradient id="hsunder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc060" stop-opacity="0.9"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></linearGradient>
  <linearGradient id="hsbrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14141c" stop-opacity="0.95"/><stop offset="0.7" stop-color="#1c1e28" stop-opacity="0.85"/><stop offset="1" stop-color="#1c1e28" stop-opacity="0"/></linearGradient>
  <filter id="hsblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="hsblur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="hsSB1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.7"/></filter>
  <filter id="hsSB2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter>
  <filter id="hsblur3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="hsgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;
}
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#hsvig)" opacity="${op(a)}"/>`;
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#hsgrain)" opacity="0.55"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), r: (p.r || 0) * (cam.z ?? 1) });
const lerpCam = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) });

// ---------------------------------------------------------------- face parts (head space: cm)
// an almond eye with a small pupil (grown-up look): inner corner low, outer corner a touch higher
function eye(x, y, r, o = {}) {
  const open = clamp(o.open ?? 1), side = o.side ?? 1, shock = clamp(o.shock || 0), lid = o.lid || INK, lw = r * 0.2;
  const h = r * (0.52 + shock * 0.3) * Math.max(0.05, open);
  if (open < 0.15) {
    const sq = o.squeeze ? 1 : 0;
    return `<path d="M${n(x - r)},${n(y - sq * r * 0.12)} Q${n(x)},${n(y + r * (0.36 - sq * 0.3))} ${n(x + r)},${n(y - r * 0.06 - sq * r * 0.12)}" stroke="${lid}" stroke-width="${n(lw * (1 + sq * 0.3))}" fill="none" stroke-linecap="round"/>` +
      [0.55, 0.85].map((u) => { const lx = x + side * (u - 0.5) * 2 * r; return `<path d="M${n(lx)},${n(y + r * 0.2)} l${n(side * r * 0.1)},${n(r * 0.22)}" stroke="${lid}" stroke-width="${n(lw * 0.45)}" stroke-linecap="round"/>`; }).join("") +
      (sq ? `<path d="M${n(x - r * 0.95)},${n(y - r * 0.62)} q${n(r * 0.95)},${n(-r * 0.32)} ${n(r * 1.9)},${n(r * 0.06)} M${n(x - r * 0.7)},${n(y + r * 0.55)} q${n(r * 0.7)},${n(r * 0.22)} ${n(r * 1.4)},0 M${n(x + side * r * 1.05)},${n(y - r * 0.2)} l${n(side * r * 0.35)},${n(-r * 0.12)} M${n(x + side * r * 1.05)},${n(y + r * 0.05)} l${n(side * r * 0.35)},${n(r * 0.1)}" stroke="${o.crease || "#b5826a"}" stroke-width="${n(lw * 0.42)}" fill="none" stroke-linecap="round"/>` : "");
  }
  const id = uid("e"), xi = x - side * r, xo = x + side * r, yi = y + h * 0.18, yo = y - h * 0.22;
  const top = `M${n(xi)},${n(yi)} C${n(x - side * r * 0.45)},${n(y - h * 1.2)} ${n(x + side * r * 0.5)},${n(y - h * 1.15)} ${n(xo)},${n(yo)}`;
  const shape = `${top} C${n(x + side * r * 0.45)},${n(y + h * 0.95)} ${n(x - side * r * 0.5)},${n(y + h * 1.0)} ${n(xi)},${n(yi)} Z`;
  const ir = r * lerp(0.5, 0.36, shock) * (o.irisK ?? 1), ix = x + (o.look ?? 0) * r * 0.42, iy = y - h * 0.05 + (o.lookY ?? 0) * h * 0.4, pu = ir * (o.pupil ?? 0.42);
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.white || "#f3eee6"}"/>` +
    `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#3a2418"}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="none" stroke="${o.irisD || "#160c08"}" stroke-width="${n(ir * 0.22)}"/>` +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(pu)}" fill="#07050a"/><circle cx="${n(ix + ir * 0.38)}" cy="${n(iy - ir * 0.36)}" r="${n(ir * 0.26)}" fill="#fff" opacity="${op(o.glint ?? 0.95)}"/>` +
    `<path d="${top}" stroke="#000" stroke-opacity="0.2" stroke-width="${n(h * 0.55)}" fill="none"/></g>` +
    `<path d="${top}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${n(xo)},${n(yo)} l${n(side * r * 0.22)},${n(-r * 0.12)}" stroke="${lid}" stroke-width="${n(lw * 0.7)}" stroke-linecap="round"/>` +
    (o.fold ? `<path d="M${n(xi + side * r * 0.2)},${n(y - h * 1.0 - r * 0.25)} Q${n(x)},${n(y - h * 1.3 - r * 0.3)} ${n(xo - side * r * 0.1)},${n(yo - r * 0.3)}" stroke="${o.fold}" stroke-width="${n(lw * 0.45)}" fill="none" stroke-linecap="round"/>` : "") +
    `<path d="M${n(xi + side * r * 0.3)},${n(y + h * 0.85)} Q${n(x)},${n(y + h * 1.05)} ${n(xo - side * r * 0.15)},${n(y + h * 0.55)}" stroke="${o.under || "#b07a64"}" stroke-width="${n(lw * 0.35)}" fill="none" stroke-linecap="round" opacity="0.6"/>`;
}
const brow = (x, y, w, lift, worry, side, col, sw, stern = 0) => `<path d="M${n(x - w * side)},${n(y - worry * 1.1 - lift + stern * 0.8)} Q${n(x)},${n(y - 1.1 - lift - worry * 0.4 + stern * 0.2)} ${n(x + w * side)},${n(y + 0.2 - lift + worry * 0.5 - stern * 0.5)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
function mouth(x, y, w, kind, o = {}) {
  const lip = o.lip || "#8a3a3e", t = o.t || 0, sw = o.sw ?? 0.7;
  if (kind === "smile") return `<path d="M${n(x - w)},${n(y - 0.4)} Q${n(x)},${n(y + w * 0.6)} ${n(x + w)},${n(y - 0.4)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  if (kind === "worry") return `<path d="M${n(x - w * 0.8)},${n(y + 0.35)} Q${n(x)},${n(y - 0.6)} ${n(x + w * 0.8)},${n(y + 0.4)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  if (kind === "grim") return `<path d="M${n(x - w * 0.85)},${n(y + 0.6)} Q${n(x - w * 0.3)},${n(y - 0.15)} ${n(x)},${n(y - 0.1)} Q${n(x + w * 0.3)},${n(y - 0.15)} ${n(x + w * 0.85)},${n(y + 0.6)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  if (kind === "pressed") return `<path d="M${n(x - w * 0.5)},${n(y + 0.2)} Q${n(x)},${n(y - 0.12)} ${n(x + w * 0.5)},${n(y + 0.2)}" stroke="${lip}" stroke-width="${n(sw * 1.25)}" fill="none" stroke-linecap="round"/><path d="M${n(x - w * 0.62)},${n(y - 0.1)} q-0.25,0.35 0,0.7 M${n(x + w * 0.62)},${n(y - 0.1)} q0.25,0.35 0,0.7" stroke="${o.crease || lip}" stroke-width="0.3" fill="none" opacity="0.7"/>`;
  if (kind === "tremble") { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return `${n(x - w * 0.8 + u * w * 1.6)},${n(y + Math.sin(u * 9 + t * 40) * 0.3)}`; }); return `<path d="M${p.join(" L")}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (kind === "o" || kind === "talk") {
    const a = kind === "o" ? (o.open ?? 1) : (o.open ?? 0.5);
    if (a < 0.1) return `<path d="M${n(x - w * 0.7)},${n(y)} Q${n(x)},${n(y + 0.4)} ${n(x + w * 0.7)},${n(y)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
    const ww = kind === "o" ? w * 0.5 : w * 0.75, hh = kind === "o" ? 1 + a * 2 : 0.5 + a * 1.9;
    return `<path d="M${n(x - ww)},${n(y)} Q${n(x)},${n(y - hh * 0.45)} ${n(x + ww)},${n(y)} Q${n(x)},${n(y + hh)} ${n(x - ww)},${n(y)} Z" fill="${o.inner || "#4a1820"}" stroke="${INK}" stroke-width="0.5"/>` +
      (kind === "talk" && a > 0.4 ? `<path d="M${n(x - ww * 0.6)},${n(y + 0.05)} Q${n(x)},${n(y - hh * 0.28)} ${n(x + ww * 0.6)},${n(y + 0.05)}" stroke="#f1ece2" stroke-width="0.5" fill="none"/>` : "");
  }
  return `<path d="M${n(x - w * 0.7)},${n(y + 0.05)} Q${n(x)},${n(y + 0.02)} ${n(x + w * 0.7)},${n(y + 0.05)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
}
// hair as filled locks along S-curves (from legend-drude.mjs): ribbons w0 at the root, w1 at the tip
export function locks(o) {
  const { cnt = 20, seed = 1, t = 0, sway = 1, col = PAL.hair, colL = PAL.hairL, w0 = 14, w1 = 2, wave = 1 } = o;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = cnt > 1 ? i / (cnt - 1) : 0.5;
    const x0 = lerp(o.x0, o.x1, u) + jit(seed + i * 7.1, (o.x1 - o.x0) / cnt * 0.5), y0 = o.y0 + (o.yJit ? jit(seed + i * 9.1, o.yJit) : 0) + (o.arc ? -Math.sin(u * Math.PI) * o.arc : 0);
    const L = o.len * (0.8 + hash(seed + i * 3.7) * 0.32);
    let x3 = x0 + (o.lean || 0) * L + (o.spread || 0) * (u - 0.5) * L + jit(seed + i * 1.3, L * 0.05), y3 = y0 + L;
    const sw = Math.sin(t * 0.9 + i * 0.7 + seed) * 6 * sway;
    const dx = x3 - x0, dy = y3 - y0, LL = Math.hypot(dx, dy) || 1, nx = -dy / LL, ny = dx / LL, wv = LL * 0.06 * wave * (hash(seed + i * 5.3) > 0.5 ? 1 : -1);
    const p1 = { x: x0 + dx * 0.33 + nx * wv + sw * 0.3, y: y0 + dy * 0.33 + ny * wv }, p2 = { x: x0 + dx * 0.66 - nx * wv + sw * 0.8, y: y0 + dy * 0.66 - ny * wv }, p3 = { x: x3 + sw, y: y3 };
    const B = (v) => { const a = 1 - v; return { x: a * a * a * x0 + 3 * a * a * v * p1.x + 3 * a * v * v * p2.x + v * v * v * p3.x, y: a * a * a * y0 + 3 * a * a * v * p1.y + 3 * a * v * v * p2.y + v * v * v * p3.y }; };
    const N = 12, Lp = [], Rp = [], ww = (w0 + jit(seed + i * 4.4, w0 * 0.25));
    for (let j = 0; j <= N; j++) { const v = j / N, a = B(Math.max(0, v - 0.02)), b = B(Math.min(1, v + 0.02)), q = B(v), tl2 = Math.hypot(b.x - a.x, b.y - a.y) || 1, mx = -(b.y - a.y) / tl2, my = (b.x - a.x) / tl2, w = lerp(ww, w1, v) / 2; Lp.push({ x: q.x + mx * w, y: q.y + my * w }); Rp.push({ x: q.x - mx * w, y: q.y - my * w }); }
    const shade = hash(seed + i * 6.1) > 0.72 ? mix(col, colL, 0.35) : col;
    s += `<path d="M${Lp.map(pt).join(" L")} L${Rp.reverse().map(pt).join(" L")} Z" fill="${shade}" stroke="${o.ink ? INK : shade}" stroke-width="${o.ink ? o.ink : 0.4}" opacity="${op(o.op ?? 1)}"/>`;
    if (i % 3 === 0 && !o.flat) { const a = B(0.12), b = B(0.4), c = B(0.62); s += `<path d="M${pt(a)} Q${pt(b)} ${pt(c)}" stroke="${colL}" stroke-width="${n(Math.max(0.3, ww * 0.12))}" fill="none" stroke-linecap="round" opacity="0.5"/>`; }
  }
  return s;
}
// limbs: every outline first, then every fill (so joints merge). list of { p: [[x,y]...], w, c, lw }
function bones(list) {
  const d = (b) => `M${J(b.p)}`;
  return list.map((b) => `<path d="${d(b)}" stroke="${b.ink || INK}" stroke-width="${n(b.w + (b.lw ?? 1.2) * LWF)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
    list.map((b) => `<path d="${d(b)}" stroke="${b.c}" stroke-width="${n(b.w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + (b.sh ? `<path d="${d(b)}" stroke="${b.sh}" stroke-width="${n(b.w * 0.32)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(b.w * 0.3 * (b.shs ?? 1))},0)" opacity="0.55"/>` : "")).join("");
}
// a sleeve: round at the shoulder (a), cut straight at the hem (b)
function sleeve(a, b, w0, w1, fill, lw = 1.1, hemCol) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), r0 = w0 / 2, r1 = w1 / 2;
  return `<path d="M${n(a[0] + nx * r0)},${n(a[1] + ny * r0)} L${n(b[0] + nx * r1)},${n(b[1] + ny * r1)} L${n(b[0] - nx * r1)},${n(b[1] - ny * r1)} L${n(a[0] - nx * r0)},${n(a[1] - ny * r0)} A${n(r0)},${n(r0)} 0 0 0 ${n(a[0] + nx * r0)},${n(a[1] + ny * r0)} Z" fill="${fill}"/><path d="M${n(a[0] + nx * r0)},${n(a[1] + ny * r0)} L${n(b[0] + nx * r1)},${n(b[1] + ny * r1)} L${n(b[0] - nx * r1)},${n(b[1] - ny * r1)} L${n(a[0] - nx * r0)},${n(a[1] - ny * r0)}" fill="none" ${ik(lw)}/>` + (hemCol ? `<path d="M${n(b[0] + nx * r1 * 0.9 - Math.cos(ang) * 1)},${n(b[1] + ny * r1 * 0.9 - Math.sin(ang) * 1)} L${n(b[0] - nx * r1 * 0.9 - Math.cos(ang) * 1)},${n(b[1] - ny * r1 * 0.9 - Math.sin(ang) * 1)}" stroke="${hemCol}" stroke-width="${n(lw * 0.8)}"/>` : "");
}
// a human hand, fingers along +x, rotated by ang (deg); s = hand length (cm). kind open | fist | grip | flat
function hand(x, y, ang, s, skin, skinS, kind = "open", o = {}) {
  const fl = o.flip ? -1 : 1, pw = s * 0.46, lw = s * 0.035;
  let f = "", out = "";
  if (kind === "fist" || kind === "grip") {
    out += `<path d="M0,${n(-pw * 0.48)} Q${n(s * 0.18)},${n(-pw * 0.62)} ${n(s * 0.44)},${n(-pw * 0.56)} Q${n(s * 0.62)},${n(-pw * 0.46)} ${n(s * 0.62)},0 Q${n(s * 0.62)},${n(pw * 0.48)} ${n(s * 0.44)},${n(pw * 0.56)} Q${n(s * 0.18)},${n(pw * 0.62)} 0,${n(pw * 0.48)} Z" fill="${skin}" ${ik(n(lw))}/>`;
    out += [-0.3, 0, 0.3].map((v) => `<path d="M${n(s * 0.5)},${n(pw * (v - 0.14))} q${n(s * 0.08)},${n(pw * 0.14)} 0,${n(pw * 0.28)}" stroke="${skinS}" stroke-width="${n(lw * 0.8)}" fill="none"/>`).join("");
    out += `<path d="M${n(s * 0.12)},${n(fl * pw * 0.5)} Q${n(s * 0.34)},${n(fl * pw * 0.42)} ${n(s * 0.46)},${n(fl * pw * 0.16)}" stroke="${INK}" stroke-width="${n(s * 0.13)}" fill="none" stroke-linecap="round"/><path d="M${n(s * 0.12)},${n(fl * pw * 0.5)} Q${n(s * 0.34)},${n(fl * pw * 0.42)} ${n(s * 0.46)},${n(fl * pw * 0.16)}" stroke="${skin}" stroke-width="${n(s * 0.1)}" fill="none" stroke-linecap="round"/>`;
  } else {
    const curl = clamp(o.curl || 0), spread = o.spread ?? 0.3, flat = kind === "flat";
    const fing = [0, 1, 2, 3].map((i) => {
      const yy = (-0.36 + i * 0.24) * pw * fl, len = s * (0.46 + [0.0, 0.05, 0.03, -0.07][i]), a0 = (i - 1.5) * spread * 7 * RAD * fl;
      const k1 = { x: s * 0.44, y: yy }, a1 = a0 + curl * 0.7, k2 = { x: k1.x + Math.cos(a0) * len * 0.5, y: k1.y + Math.sin(a0) * len * 0.5 }, k3 = { x: k2.x + Math.cos(a1 * fl) * len * 0.5, y: k2.y + Math.sin(a1 * fl) * len * 0.5 };
      return [k1, k2, k3];
    });
    const fw = s * (flat ? 0.11 : 0.1);
    f += fing.map((q) => `<path d="M${q.map(pt).join(" L")}" stroke="${INK}" stroke-width="${n(fw + lw * 2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    f += fing.map((q) => `<path d="M${q.map(pt).join(" L")}" stroke="${skin}" stroke-width="${n(fw)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${n(q[1].x - fw * 0.3)},${n(q[1].y - fw * 0.35)} l${n(fw * 0.25)},${n(fw * 0.7)}" stroke="${skinS}" stroke-width="${n(lw * 0.7)}"/>`).join("");
    f += handNails(fing, fw, skin, skinS, lw);
    out += f + `<path d="M0,${n(-pw * 0.44)} L${n(s * 0.46)},${n(-pw * 0.52)} Q${n(s * 0.53)},0 ${n(s * 0.46)},${n(pw * 0.52)} L0,${n(pw * 0.42)} Q${n(-s * 0.04)},0 0,${n(-pw * 0.44)} Z" fill="${skin}" ${ik(n(lw))}/>`;
    out += `<path d="M${n(s * 0.16)},${n(-pw * 0.1)} q${n(s * 0.14)},${n(pw * 0.14)} ${n(s * 0.26)},${n(pw * 0.04)}" stroke="${skinS}" stroke-width="${n(lw * 0.8)}" fill="none"/>`;
    const th = [{ x: s * 0.1, y: fl * pw * 0.42 }, { x: s * 0.3, y: fl * pw * 0.78 }, { x: s * 0.46, y: fl * pw * (0.82 - curl * 0.3) }];
    out += `<path d="M${th.map(pt).join(" L")}" stroke="${INK}" stroke-width="${n(s * 0.13 + lw * 2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${th.map(pt).join(" L")}" stroke="${skin}" stroke-width="${n(s * 0.13)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return G(tl(x, y, ang), out);
}
const handAt = (J2, s, C, kind, o) => { const [e, w] = [J2[J2.length - 2], J2[J2.length - 1]], a = Math.atan2(w[1] - e[1], w[0] - e[0]) / RAD; return hand(w[0], w[1], a + (o?.rot || 0), s, C.skin, C.skinS, kind, o); };

// ---------------------------------------------------------------- KENTA (10): cowlick, sunburned nose, sky-blue T-shirt
const KENTA = { skin: "#eab48a", skinS: "#cc8e66", lip: "#b0605a", burn: "#e4664f", hair: "#1b1a22", hairS: "#08080d", hairL: "#4f5a78", iris: "#3a2418", irisD: "#1a0e08",
  shirt: "#7cbde6", shirtS: "#5296c4", shirtL: "#a8d6f2", shorts: "#c4ad77", shortsS: "#9a8450", sock: "#efece4", shoe: "#3d5f8f", shoeS: "#2b4570", sole: "#ebe5d6",
  pj: "#c6cacf", pjS: "#9fa5ad", pjPipe: "#6f7f98", net: "#d6eac2", pole: "#d6b068", cage: "#5aa846", cageS: "#3b8030", bowl: "#d9d2c2", bowlS: "#a89f8c", bowlB: "#3f5a86",
  hoodie: "#4a5c5f", hoodieS: "#33424a", hoodieL: "#62777a", jeans: "#3e5574", jeansS: "#2b3f5c" };
export function kentaHead(st = {}, C = KENTA) {
  const fx = st.fx ?? 0, ex = fx * 2.4, ad = st.adult ? 1 : 0, ry = ad ? 11.4 : 10.6, rx = ad ? 8.9 : 9.4;
  const sq = !!st.squeeze, open = sq ? 0 : (1 - (st.blink || 0)) * (st.eyes ?? 1), shock = clamp(Math.max(st.shock || 0, (st.breath || 0) * 0.9)), worry = clamp(st.worry || 0), br = clamp(st.breath || 0), t = st.t || 0;
  let s = "";
  s += `<path d="M${-rx - 0.8},1 C${-rx - 2},-9 -6,-14 0.5,-13.6 C7,-14 ${rx + 2},-9 ${rx + 0.8},1 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  s += [-1, 1].map((g) => { const ox = g * (rx - 0.2) + ex * 0.25; return `<path d="M${n(ox)},-0.6 q${g * 2.5},-0.8 ${g * 2.4},2.2 q${-g * 0.2},2.8 ${-g * 2.7},2 Z" fill="${C.skin}" ${ik(0.45)}/><path d="M${n(ox + g * 0.5)},0.6 q${g * 1.1},0 ${g * 1},1.6" stroke="${C.skinS}" stroke-width="0.45" fill="none"/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0, rx, ry, fx * 0.35, 1)}" fill="${C.skin}" ${ik(0.55)}/>`;
  s += faceShade(headPath(ex * 0.2, 0, rx, ry, fx * 0.35, 1), ex * 0.2, 0, rx, ry, fx, C.skinS);
  s += `<path d="M${n(-fx * rx * 0.9)},${n(-6)} Q${n(-fx * rx * 1.02)},${n(2)} ${n(-fx * rx * 0.7 + ex * 0.2)},${n(ry - 1.5)}" stroke="${C.skinS}" stroke-width="${n(Math.max(0, Math.abs(fx) - 0.3) * 1.6)}" fill="none" opacity="0.35"/>`;
  
  if (!ad) s += `<ellipse cx="${n(ex * 1.08)}" cy="3.3" rx="1.15" ry="0.75" fill="${C.burn}" opacity="0.25"/><ellipse cx="${n(ex - 5.4)}" cy="4" rx="1.9" ry="1" fill="${C.burn}" opacity="0.12"/><ellipse cx="${n(ex + 5.4)}" cy="4" rx="1.9" ry="1" fill="${C.burn}" opacity="0.12"/>` + [0, 1, 2, 3].map((i) => `<circle cx="${n(ex * 1.08 + jit(i * 3.1, 1.6))}" cy="${n(3 + jit(i * 5.1, 0.5))}" r="0.16" fill="#f6d2b8" opacity="0.9"/>`).join("");
  else s += `<path d="M${n(ex - 5.6)},${n(2.4)} q1.6,0.6 3,0.2 M${n(ex + 5.6)},${n(2.4)} q-1.6,0.6 -3,0.2" stroke="${C.skinS}" stroke-width="0.35" fill="none" opacity="0.7"/>`;
  // fringe + crown + the cowlick
  const N = 9, fr = [];
  for (let i = 0; i <= N; i++) { const u = i / N; fr.push({ x: lerp(rx + 0.4, -rx - 0.4, u) + ex * 0.4 + (i % 2 ? fx * 0.6 : 0), y: i === 0 || i === N ? -0.5 : i % 2 ? -3.4 - hash(i * 7.3 + ad) * 1.3 - (ad ? 0.6 : 0) : -6.4 - hash(i * 2.1) * 0.8 }); }
  let fd = `M${pt(fr[0])}`;
  for (let i = 1; i <= N; i++) { const a = fr[i - 1], b = fr[i]; fd += ` Q${n((a.x + b.x) / 2 + (i % 2 ? 0.6 : -0.3))},${n(Math.max(a.y, b.y) - 0.6)} ${pt(b)}`; }
  fd += ` C${-rx - 1.4},-9 -6,-13.8 0.5,-13.4 C7,-13.8 ${rx + 1.4},-9 ${pt(fr[0])} Z`;
  s += `<path d="${fd}" fill="${C.hair}" ${ik(0.55)}/>`;
  s += [-6, -3, 0.5, 3.6, 6.4].map((px, i) => `<path d="M${n(px * 0.9 + ex * 0.2)},-12.4 Q${n(px + ex * 0.3 + 0.8)},-9 ${n(px * 1.05 + ex * 0.4)},${n(-5.6 - hash(i) * 0.8)}" stroke="${C.hairS}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`).join("");
  s += `<path d="M${n(-6 + ex * 0.2)},-10.4 Q${n(-1 + ex * 0.3)},-12.6 ${n(4 + ex * 0.3)},-11.2" stroke="${C.hairL}" stroke-width="0.7" fill="none" stroke-linecap="round" opacity="0.45"/>`;
  s += kentaHairDetail(rx, ex, C, ad);
  const cx0 = 1.6 + ex * 0.3;
  s += `<path d="M${n(cx0 - 1.6)},-12.6 Q${n(cx0 - 1.4)},-17.6 ${n(cx0 + 3.8)},-17.6 Q${n(cx0 + 1.4)},-16.2 ${n(cx0 + 1.6)},-12.8 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  // eyes, brows, nose, mouth
  const ey = 0.9, lk = st.look ?? 0, lky = st.lookY ?? 0, er = ad ? 2.15 : 2.3;
  s += eye(ex - 3.9, ey, er, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: -1, squeeze: sq, crease: C.skinS, under: C.skinS });
  s += eye(ex + 3.9, ey, er, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: 1, squeeze: sq, crease: C.skinS, under: C.skinS });
  const lift = shock * 1.3 + (st.lift || 0) + (st.lookUp || 0) * 0.6;
  s += brow(ex - 3.9, -2.4, 2.1, lift, Math.max(worry, sq ? 0.6 : 0, br * 0.7), -1, C.hairS, 0.75, sq ? 0.6 : 0) + brow(ex + 3.9, -2.4, 2.1, lift, Math.max(worry, sq ? 0.6 : 0, br * 0.7), 1, C.hairS, 0.75, sq ? 0.6 : 0);
  s += `<path d="M${n(ex * 1.08 + 0.1)},${n(1.6)} q${n(0.8 + fx * 0.6)},1.4 ${n(-0.3)},2.1 q-0.5,0.15 -0.9,-0.1" stroke="${C.skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  const mk = br > 0.3 ? "pressed" : sq ? "grim" : st.mouth || (shock > 0.5 ? "o" : worry > 0.5 ? "worry" : "flat");
  s += mouth(ex * 1.02, 6.5, 2.2, (st.talk || 0) > 0.1 ? "talk" : mk, { open: (st.talk || 0) > 0.1 ? st.talk : st.mouthOpen ?? 0.6, t, lip: C.lip, crease: C.skinS, inner: "#5a2028" });
  if (st.tear) { const v = clamp(st.tear); s += `<path d="M${n(ex - 5.6)},${n(2 + v * 3)} q-0.2,0.8 -0.15,1.6" stroke="#dbeeff" stroke-width="0.45" fill="none" stroke-linecap="round" opacity="0.4"/><path d="M${n(ex - 5.8)},${n(3.4 + v * 3.4)} q-0.6,0.9 0,1.3 q0.6,-0.4 0,-1.3 Z" fill="#eaf6ff" opacity="0.92"/>`; }
  return s;
}
// Kenta in profile, facing +x (frame 0: Grandma's hand covers the eye)
export function kentaProfile(st = {}, C = KENTA) {
  let s = "";
  s += `<path d="M-3.2,7.8 L-2.6,15 L5.6,15 L5.2,8.4 Z" fill="${C.skin}" ${ik(0.5)}/><path d="M-2.8,9 L-2.4,15 L0.6,15 Z" fill="${C.skinS}" opacity="0.5"/>`;
  const face = `M-7,6.6 C-10.8,3.6 -11,-7.4 -5,-11.4 C0,-14.2 6.6,-11.6 8.5,-5.6 C9,-3.8 9.1,-2.2 9.3,-1.2 C9.1,-0.2 8.8,0.6 9,1.2 C9.6,2 10.6,2.9 10.9,3.6 C11,4.1 10.5,4.4 9.7,4.5 C9.8,5 10,5.4 9.8,5.8 C9.5,6.1 9.2,6.2 9.4,6.6 C9.6,7.1 9.4,7.5 8.8,7.8 C8.6,8.3 9,8.9 8.7,9.5 C8.2,10.4 6.4,10.6 4.8,10.2 C2.6,9.8 0.4,8.6 -1.4,7.6 C-3,7 -5,7.4 -7,6.6 Z`;
  s += `<path d="${face}" fill="${C.skin}" ${ik(0.55)}/>`;
  s += `<path d="M1,9.2 C3,10 5.4,10.4 7,9.8" stroke="${C.skinS}" stroke-width="0.9" fill="none" opacity="0.6"/><ellipse cx="9.6" cy="3.3" rx="1.4" ry="0.9" fill="${C.burn}" opacity="0.55"/><ellipse cx="6" cy="3.6" rx="2" ry="1.1" fill="${C.burn}" opacity="0.28"/>`;
  s += `<path d="M9.6,4.4 q-0.6,0.3 -1,0" stroke="${C.skinS}" stroke-width="0.4" fill="none"/><path d="M9.4,6.25 l-0.9,0.1" stroke="${C.lip}" stroke-width="0.5" stroke-linecap="round"/>`;
  s += `<path d="M-0.4,-1.2 q-2.4,-0.6 -2.6,2.2 q0,3 2.4,3.2 q1.2,0 1.2,-1.2" fill="${C.skin}" ${ik(0.45)}/><path d="M-1.1,0 q-1.2,0.2 -1.1,1.6 q0.2,1 1,1" stroke="${C.skinS}" stroke-width="0.45" fill="none"/>`;
  if (!st.covered) s += `<path d="M6.4,0.4 Q7.4,-0.6 8.3,0 Q7.6,1.1 6.6,0.9 Z" fill="#f3eee6" ${ik(0.3)}/><circle cx="7.7" cy="0.25" r="0.5" fill="${C.iris}"/><path d="M6.2,0.1 Q7.4,-0.9 8.5,-0.1" stroke="${INK}" stroke-width="0.4" fill="none"/><path d="M6,-2.2 Q7.4,-2.9 8.6,-2.2" stroke="${C.hairS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  const hair = `M8.6,-4.2 L8.2,-5.6 L7.4,-3.6 L6.6,-5.8 L5.2,-4 L4.6,-6.4 L3.2,-5.8 C2.6,-4.8 2.2,-3.2 2.4,-1.4 L1.8,-0.8 C0.8,-1.4 -1.6,-2 -2.8,-1 C-4.4,0.4 -5.6,3.4 -6.8,5.8 C-9.6,4 -11.2,-1 -10.6,-5.4 C-9.8,-10.2 -5.6,-13.6 -0.4,-13.8 C4.2,-13.8 7.8,-11 8.8,-7.2 Z`;
  s += `<path d="${hair}" fill="${C.hair}" ${ik(0.55)}/>`;
  s += `<path d="M-6,-6 Q-2,-11.6 4.4,-11.4 M-8.4,-2 Q-6.4,-8 -1,-9.4 M-6.6,2.6 Q-6.8,-2 -4,-4.6" stroke="${C.hairL}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  s += `<path d="M-4.6,-12.8 Q-5.6,-17.8 -0.4,-18 Q-2.6,-16.2 -1.8,-13.2 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  return s;
}
// standing / walking / sitting Kenta. kid body in cm: feet 0, knees -37, hips -68, shoulders -101, head centre -122
export const kenta = (x, y, k, st = {}) => lwk(k, () => kenta_(x, y, k, st));
function kenta_(x, y, k, st = {}) {
  const ad = st.adult ? 1 : 0, C = T(KENTA, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, pj = !!st.pj, sit = !!st.sit, pour = clamp(st.pour || 0), shock = clamp(st.shock || 0), lu = clamp(st.lookUp || 0);
  const Y = ad ? 1.26 : 1, sx = ad ? 1.22 : 1, top = ad ? C.hoodie : pj ? C.pj : C.shirt, topS = ad ? C.hoodieS : pj ? C.pjS : C.shirtS;
  let s = `<ellipse cx="0" cy="0" rx="${sit ? 26 : 16}" ry="3" fill="url(#hssoft)"/>`;
  let headY = -120 * Y, headX = d * 0.6, tilt = (st.tilt || 0) - lu * d * 12;
  const arms = [];
  if (sit) {
    // on the futon, knees up, arms round the shins
    headY = -66; headX = d * 0.5;
    s += `<path d="M-13,-46 Q-15,-24 -14,-4 Q0,0 14,-4 Q15,-24 13,-46 Q0,-49 -13,-46 Z" fill="${top}" ${ik(0.7)}/>`;
    s += bones([{ p: [[-6, -6], [-7, -40]], w: 10.5, c: pj ? C.pj : C.shorts }, { p: [[6, -6], [7, -40]], w: 10.5, c: pj ? C.pj : C.shorts }]);
    s += bones([{ p: [[-7, -40], [-8, -3]], w: 8.2, c: pj ? C.pj : C.skin, sh: pj ? C.pjS : C.skinS }, { p: [[7, -40], [8, -3]], w: 8.2, c: pj ? C.pj : C.skin, sh: pj ? C.pjS : C.skinS, shs: -1 }]);
    s += [-1, 1].map((g) => `<path d="M${g * 4.4},-3 Q${g * 4},1.2 ${g * 8},1.4 Q${g * 12.6},1.2 ${g * 11.6},-3.4 Z" fill="${C.skin}" ${ik(0.55)}/><path d="M${g * 6},0.4 l0,-1.4 M${g * 8},0.8 l0,-1.4 M${g * 10},0.6 l0,-1.4" stroke="${C.skinS}" stroke-width="0.35"/>`).join("");
    if (pj) s += [-1, 1].map((g) => `<path d="M${g * 3.2},-8 L${g * 12.6},-8" stroke="${C.pjS}" stroke-width="1.2"/>`).join("");
    s += `<path d="M-6,-46 L0,-41 L6,-46" fill="none" stroke="${pj ? C.pjPipe : C.shirtS}" stroke-width="1.1"/>`;
    for (const g of [-1, 1]) arms.push({ J: [[g * 12.5, -44], [g * 18, -30], [g * 4.4, -34]], g });
  } else {
    // legs (walk cycle when st.walk is set)
    const wk = st.walk != null, ph = (st.walk || 0) * TAU, A = (st.stride ?? 1) * (wk ? 1 : 0);
    const leg = (g) => { const p = ph + (g > 0 ? Math.PI : 0), sw = Math.sin(p) * A, lift = Math.max(0, -Math.cos(p)) * A; const hip = [g * 5 * sx, -68 * Y], an = [g * 5.4 * sx + d * sw * 9, (-6 - lift * 5) * Y], kn = [lerp(hip[0], an[0], 0.5) + d * (2 + lift * 4), -37 * Y - lift * 3]; return { hip, kn, an, g, lift }; };
    const L2 = [leg(-1), leg(1)].sort((a, b) => b.lift - a.lift);
    for (const l of L2) {
      const lower = ad ? C.jeans : pj ? C.pj : C.skin;
      s += bones([{ p: [l.hip, l.kn, l.an], w: ad ? 8.6 : 7.4, c: lower, sh: ad ? C.jeansS : pj ? C.pjS : C.skinS }]);
      if (!ad && !pj) s += `<path d="M${n(l.an[0] - 3.4)},${n(l.an[1] - 4.6)} L${n(l.an[0] + 3.4)},${n(l.an[1] - 4.6)} L${n(l.an[0] + 3.2)},${n(l.an[1] + 0.4)} L${n(l.an[0] - 3.2)},${n(l.an[1] + 0.4)} Z" fill="${C.sock}" ${ik(0.5)}/>`;
      const fx0 = l.an[0], fy0 = l.an[1] + 6 * Y;
      if (pj) s += `<path d="M${n(fx0 - 3.6)},${n(fy0 - 6)} Q${n(fx0 - 4)},${n(fy0)} ${n(fx0)},${n(fy0)} L${n(fx0 + d * 8)},${n(fy0 - 0.4)} Q${n(fx0 + d * 9.4)},${n(fy0 - 2.6)} ${n(fx0 + d * 4)},${n(fy0 - 5)} Z" fill="${C.skin}" ${ik(0.5)}/>`;
      else s += `<path d="M${n(fx0 - d * 4.4)},${n(fy0 - 0.4)} Q${n(fx0 - d * 4.8)},${n(fy0 - 6.6)} ${n(fx0)},${n(fy0 - 6.4)} Q${n(fx0 + d * 7)},${n(fy0 - 5)} ${n(fx0 + d * 9.6)},${n(fy0 - 1.6)} L${n(fx0 + d * 9.6)},${n(fy0)} L${n(fx0 - d * 4.4)},${n(fy0)} Z" fill="${ad ? "#d8d4cc" : C.shoe}" ${ik(0.6)}/><path d="M${n(fx0 - d * 4.6)},${n(fy0 - 1.4)} L${n(fx0 + d * 9.8)},${n(fy0 - 1.4)}" stroke="${C.sole}" stroke-width="1.6"/><path d="M${n(fx0 + d * 1)},${n(fy0 - 5.6)} l${n(d * 3)},${n(1.4)} M${n(fx0 + d * 2.4)},${n(fy0 - 6)} l${n(d * 3)},${n(1.4)}" stroke="${C.sole}" stroke-width="0.6"/>`;
    }
    // shorts / pyjama trousers top / jeans seat
    if (!ad && !pj) s += `<path d="M${-12},${-74} L12,-74 L${n(13.6 + L2[0].kn[0] * 0.1)},-45 L1.4,-43.6 L0,-56 L-1.4,-43.6 L${n(-13.6 + L2[1].kn[0] * 0.1)},-45 Z" fill="${C.shorts}" ${ik(0.7)}/><path d="M${d * 7},-72 L${d * 7.6},-50 M-2,-72 L-1,-60" stroke="${C.shortsS}" stroke-width="0.6"/><path d="M${d * 3},-70 q${d * 4},1 ${d * 7},-0.4" stroke="${C.shortsS}" stroke-width="0.5" fill="none"/>`;
    if (pj) s += `<path d="M-12.4,-74 L12.4,-74 L13,-58 L0,-56 L-13,-58 Z" fill="${C.pj}" ${ik(0.6)}/>`;
    // torso
    const ty0 = -104 * Y, ty1 = -66 * Y, tw = 13.4 * sx;
    s += `<path d="M${-tw},${ty0} Q0,${ty0 - 3} ${tw},${ty0} L${tw + 1},${n(lerp(ty0, ty1, 0.6))} L${tw + 0.6},${ty1} Q0,${ty1 + 3} ${-tw - 0.6},${ty1} L${-tw - 1},${n(lerp(ty0, ty1, 0.6))} Z" fill="${top}" ${ik(0.75)}/>`;
    s += `<path d="M${d * tw * 0.4},${ty0 + 2} Q${d * tw * 0.9},${n(lerp(ty0, ty1, 0.5))} ${d * tw * 0.8},${ty1 - 1} L${d * (tw + 0.4)},${ty1 - 1} L${d * (tw + 0.8)},${n(lerp(ty0, ty1, 0.6))} L${d * tw},${ty0} Z" fill="${topS}" opacity="0.55"/>`;
    if (pj) s += `<path d="M-5,${ty0 - 0.6} L0,${ty0 + 7} L5,${ty0 - 0.6} M0,${ty0 + 7} L0,${ty1 + 1}" stroke="${C.pjPipe}" stroke-width="0.9" fill="none"/>` + [12, 20, 28].map((dy) => `<circle cx="0.9" cy="${ty0 + dy}" r="0.8" fill="#eef0f2" ${ik(0.3)}/>`).join("") + `<path d="M-6,${ty0 - 0.4} L-3,${ty0 + 4} L0,${ty0 + 7} M6,${ty0 - 0.4} L3,${ty0 + 4} L0,${ty0 + 7}" stroke="${INK}" stroke-width="0.4" fill="none"/>`;
    else if (ad) s += `<path d="M-7,${ty0 - 1} Q0,${ty0 + 8} 7,${ty0 - 1} Q8,${ty0 - 4} 0,${ty0 - 3} Q-8,${ty0 - 4} -7,${ty0 - 1} Z" fill="${C.hoodieL}" ${ik(0.5)}/><path d="M-2.4,${ty0 + 4} l-0.4,10 M2.4,${ty0 + 4} l0.4,10" stroke="#e8e4da" stroke-width="0.7"/><path d="M-9,${ty1 - 16} L9,${ty1 - 16} L10,${ty1 - 4} L-10,${ty1 - 4} Z" fill="none" stroke="${C.hoodieS}" stroke-width="0.8"/>`;
    else s += `<path d="M-5,${ty0 - 0.5} Q0,${ty0 + 3.6} 5,${ty0 - 0.5}" stroke="${C.shirtS}" stroke-width="1.6" fill="none"/><path d="M${-tw + 1},${ty1 - 1.4} Q0,${ty1 + 1.4} ${tw - 1},${ty1 - 1.4}" stroke="${C.shirtS}" stroke-width="0.6" fill="none"/>`;
    s += kentaCloth(C, d, ty0, ty1, tw, pj, ad);
    // arms by pose
    const SH = ty0 + 3;
    for (const g of [-1, 1]) {
      let A2 = [[g * tw * 0.95, SH], [g * 15.5 * sx, SH + 21 * Y], [g * 15 * sx, SH + 38 * Y]];
      if (shock > 0) A2 = [[g * tw * 0.95, SH], [lerp(g * 15.5, g * 20, shock), lerp(SH + 21, SH + 14, shock)], [lerp(g * 15, g * 15, shock), lerp(SH + 38, SH + 2, shock)]];
      if (pour > 0 || st.hold === "bowl") A2 = [[g * tw * 0.95, SH], [g * 15, SH + 18], [g * 8, SH + 15 - pour * 2]];
      if (st.net && g === d) A2 = [[g * tw * 0.95, SH], [g * 17, SH + 18], [g * 18 + d * lu * 4, SH + 22 - lu * 12]];
      if (st.desk) A2 = [[g * tw * 0.95, SH], [g * 17, SH + 22], [g * 8, SH + 20]];
      arms.push({ J: A2, g });
    }
  }
  // back arm, head, front arm
  const drawArm = (a) => {
    const sleeveEnd = [lerp(a.J[0][0], a.J[1][0], ad ? 1.55 : 0.5), lerp(a.J[0][1], a.J[1][1], ad ? 1.55 : 0.5)];
    let o = bones([{ p: a.J, w: ad ? 5.8 : 5, c: C.skin, sh: C.skinS }]);
    const sl = ad ? [a.J[0], a.J[1], [lerp(a.J[1][0], a.J[2][0], 0.55), lerp(a.J[1][1], a.J[2][1], 0.55)]] : [a.J[0], sleeveEnd];
    o += ad ? bones([{ p: sl, w: 8.6, c: top, lw: 1.1 }]) : sleeve(a.J[0], sleeveEnd, 8.4, 7.6, top, 1.1, topS);
    const hk = sit ? "fist" : pour > 0 || st.net && a.g === d ? "grip" : shock > 0.5 ? "open" : "open";
    o += handAt(a.J, ad ? 16 : 13, C, hk, { flip: a.g * d < 0 ? 1 : 0, spread: shock, curl: shock > 0.5 ? 0 : 0.5 });
    return o;
  };
  const back = arms.filter((a) => a.g !== d), front = arms.filter((a) => a.g === d);
  s = back.map(drawArm).join("") + s;
  // the cicada cage (strap over the shoulder, cage at the hip)
  if (st.cage && !sit) {
    const cx = -d * 15, cy = -64;
    s += `<path d="M${d * 11},-101 Q${-d * 2},-84 ${n(cx)},${cy - 10}" stroke="#2f6a2a" stroke-width="1.2" fill="none"/>`;
    s += `<rect x="${n(cx - 5.4)}" y="${cy - 9}" width="10.8" height="13" rx="1.2" fill="${C.cage}" ${ik(0.6)}/>` + [-3.4, -1.2, 1, 3.2].map((dx) => `<path d="M${n(cx + dx)},${cy - 7} L${n(cx + dx)},${cy + 2.6}" stroke="${C.cageS}" stroke-width="0.55"/>`).join("") + `<rect x="${n(cx - 6)}" y="${cy - 10.4}" width="12" height="2.4" rx="0.8" fill="${C.cageS}" ${ik(0.5)}/>`;
    s += `<path d="M${n(cx - 2.4)},${cy - 3} q1.6,-1.6 3.6,-0.4 q0.4,2.8 -1.8,3.6 q-2,-0.8 -1.8,-3.2 Z" fill="#4a3a26" ${ik(0.3)}/><path d="M${n(cx - 2.2)},${cy - 2.6} l-1.4,4 M${n(cx + 1.4)},${cy - 2.8} l1.6,3.8" stroke="#cfe2e8" stroke-width="0.9" opacity="0.8"/>`;
  }
  // neck seated in the collar: it runs into the torso and the collar is laid over its base (no gap, no slit)
  const cb = headY + 17 * Y;
  s += `<path d="M${n(headX - 2.7)},${n(headY + 8)} L-3,${n(cb + 3)} L3,${n(cb + 3)} L${n(headX + 2.7)},${n(headY + 8)} Z" fill="${C.skin}" ${ik(0.5)}/><path d="M${n(headX - 2.6)},${n(headY + 9.5)} Q${n(headX)},${n(headY + 11.5)} ${n(headX + 2.6)},${n(headY + 9.5)}" stroke="${C.skinS}" stroke-width="1.6" fill="none" opacity="0.45"/>`;
  if (!ad) s += `<path d="M-8.4,${n(cb - 0.6)} Q0,${n(cb + 4.2)} 8.4,${n(cb - 0.6)} L8.4,${n(cb + 4.6)} L-8.4,${n(cb + 4.6)} Z" fill="${top}"/>` + (pj ? `<path d="M-7.6,${n(cb - 0.4)} Q-3,${n(cb + 2.4)} 0,${n(cb + 5.6)} Q3,${n(cb + 2.4)} 7.6,${n(cb - 0.4)}" stroke="${C.pjPipe}" stroke-width="1.1" fill="none"/><path d="M-6.6,${n(cb - 0.2)} Q0,${n(cb + 3.2)} 6.6,${n(cb - 0.2)}" stroke="${topS}" stroke-width="0.6" fill="none"/>` : `<path d="M-6.2,${n(cb - 0.5)} Q0,${n(cb + 3.9)} 6.2,${n(cb - 0.5)}" stroke="${topS}" stroke-width="1.5" fill="none"/>`);
  if (sit && st.blanket) {
    const B = st.blanket === true ? "#1e2f52" : st.blanket, BS = mix(B, "#000000", 0.3), BL = mix(B, "#ffffff", 0.18);
    s += `<path d="M-7.5,-37.5 Q0,-33.6 7.5,-37.5 C12.5,-37 17.5,-31 19.5,-22 C21,-12 24,-5 27,0.5 Q0,3.6 -27,0.5 C-24,-5 -21,-12 -19.5,-22 C-17.5,-31 -12.5,-37 -7.5,-37.5 Z" fill="${B}" ${ik(0.7)}/>`;
    s += `<path d="M-7.2,-37.2 Q0,-33.4 7.2,-37.2 L7.4,-35.6 Q0,-31.8 -7.4,-35.6 Z" fill="#dfe3ee" ${ik(0.4)}/>` + [[-8, -29], [8, -29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="${BL}" opacity="0.6"/>`).join("");
    s += [[5, -34, 11, -20, 16, -3], [-5, -34, -11, -20, -16, -3], [2, -33.5, 3, -18, 5, -1], [-2, -33.5, -3, -18, -5, -1], [13, -27, 18, -14, 22, -2], [-13, -27, -18, -14, -22, -2]].map(([a, b, c, d2, e, f], i) => `<path d="M${a},${b} Q${c},${d2} ${e},${f}" stroke="${BS}" stroke-width="${i < 2 ? 1 : 0.7}" fill="none" opacity="0.8"/>`).join("");
    s += back.map(drawArm).join("");
  }
  s += G(tl(headX, headY, tilt), kentaHead({ ...st, fx: st.fx ?? d * 0.35, lookY: st.lookY ?? (lu ? -1 : 0), ...((st.night || 0) > 0.3 ? { worry: Math.max(st.worry || 0, 0.7), mouth: st.mouth === "smile" ? "worry" : st.mouth || "worry" } : {}) }, C));
  if (ad && !sit) s += `<path d="M-10,${n(headY + 14)} Q0,${n(headY + 22)} 10,${n(headY + 14)}" stroke="${C.hoodieS}" stroke-width="3" fill="none"/>`;
  s += front.map(drawArm).join("");
  // the net (pole in the front hand, hoop + mesh bag at the top)
  if (st.net && !sit) {
    const hnd = front[0].J[2], ang = (-62 - lu * 18) * RAD * (d > 0 ? 1 : -1), dx = Math.cos(ang) * d, dy = Math.sin(ang) * (d > 0 ? 1 : -1);
    const ux = d > 0 ? Math.cos(-62 * RAD - lu * 18 * RAD) : -Math.cos(-62 * RAD - lu * 18 * RAD), uy = Math.sin(-62 * RAD - lu * 18 * RAD);
    const p0 = { x: hnd[0] - ux * 30, y: hnd[1] - uy * 30 }, p1 = { x: hnd[0] + ux * 110, y: hnd[1] + uy * 110 };
    s += `<path d="M${pt(p0)} L${pt(p1)}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M${pt(p0)} L${pt(p1)}" stroke="${C.pole}" stroke-width="1.5" stroke-linecap="round"/>`;
    const hc = { x: p1.x + ux * 12, y: p1.y + uy * 12 }, id = uid("nt");
    s += `<path d="M${n(hc.x - 12)},${n(hc.y)} Q${n(hc.x - 8)},${n(hc.y + 26)} ${n(hc.x + 2)},${n(hc.y + 30)} Q${n(hc.x + 8)},${n(hc.y + 20)} ${n(hc.x + 12)},${n(hc.y)} Z" fill="${C.net}" opacity="0.55" ${ik(0.5)}/>`;
    s += `<clipPath id="${id}"><path d="M${n(hc.x - 12)},${n(hc.y)} Q${n(hc.x - 8)},${n(hc.y + 26)} ${n(hc.x + 2)},${n(hc.y + 30)} Q${n(hc.x + 8)},${n(hc.y + 20)} ${n(hc.x + 12)},${n(hc.y)} Z"/></clipPath><g clip-path="url(#${id})" opacity="0.6">${Array.from({ length: 9 }, (_, i) => `<path d="M${n(hc.x - 14 + i * 3.4)},${n(hc.y)} l6,30 M${n(hc.x + 14 - i * 3.4)},${n(hc.y)} l-6,30" stroke="#8fae7a" stroke-width="0.35"/>`).join("")}</g>`;
    s += `<ellipse cx="${n(hc.x)}" cy="${n(hc.y)}" rx="12.4" ry="3.6" fill="none" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${n(hc.x)}" cy="${n(hc.y)}" rx="12.4" ry="3.6" fill="none" stroke="#e8e2d0" stroke-width="0.9"/>`;
  }
  // the salt bowl (pour)
  if (pour > 0 || st.hold === "bowl") {
    const bx = d * 2, by = -104 * Y + 3 + 16, rot = d * pour * 38;
    s += G(tl(bx, by, rot), `<path d="M-10,-3 Q-9,7 0,8 Q9,7 10,-3 Z" fill="${C.bowl}" ${ik(0.6)}/><ellipse cx="0" cy="-3" rx="10" ry="2.8" fill="${PAL.salt}" ${ik(0.5)}/><path d="M-8,1 Q0,4 8,1" stroke="${C.bowlB}" stroke-width="0.8" fill="none"/>`);
    if (pour > 0.2) s += Array.from({ length: 14 }, (_, i) => `<circle cx="${n(bx + d * 10 + jit(i * 3.3, 0.8))}" cy="${n(by + 2 + i * 3.2)}" r="${n(0.35 + hash(i) * 0.3)}" fill="${PAL.salt}"/>`).join("");
  }
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)})`, s), face: { x: x + headX * k, y: y + headY * k, r: 14 * k } };
}

// ---------------------------------------------------------------- GRANDPA (jiichan, ~75): thin, bald crown, round glasses, indigo jinbei
const GRAMPS = { skin: "#d8a47c", skinS: "#b6825c", skinL: "#efc8a2", hair: "#ebe9e3", hairS: "#b4b0a7", iris: "#2e2016", irisD: "#140c08", glass: "#a08e66", lip: "#965850",
  jin: "#2c3b6a", jinS: "#1e2a50", jinL: "#475b8e", jinDot: "#c2cbe2", tie: "#e9e4d6", geta: "#c9a66e", getaS: "#8e6c3c", strap: "#2a2230",
  cup: "#8ea594", cupS: "#668070", cupL: "#c4d4c4", cupRim: "#6b4a34", tea: "#a6b84a" };
export function grandpaHead(st = {}, C = GRAMPS) {
  const fx = st.fx ?? 0, ex = fx * 2.2, mood = st.mood || "calm", t = st.t || 0;
  const pale = mood === "pale" ? 1 : clamp(st.pale || 0), scared = mood === "scared" ? 1 : 0, stern = mood === "stern" ? 1 : 0;
  const skin = mix(C.skin, "#e9dccb", pale * 0.15), skinS = mix(C.skinS, "#c9b29a", pale * 0.15), glass = "#5a4a32";
  let s = "";
  s += [-1, 1].map((g) => { const ox = g * 8.5 + ex * 0.25; return `<path d="M${n(ox)},-2 q${g * 3.2},-1.4 ${g * 3},2.6 q${-g * 0.2},4 ${-g * 3.2},3.6 Z" fill="${skin}" ${ik(0.45)}/><path d="M${n(ox + g * 0.6)},-0.4 q${g * 1.4},0.2 ${g * 1.2},2.4 q-0.2,1 ${-g * 0.6},1.2" stroke="${skinS}" stroke-width="0.45" fill="none"/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0, 8.6, 11.4, fx * 0.4, 1.02)}" fill="${skin}" ${ik(0.55)}/>`;
  s += faceShade(headPath(ex * 0.2, 0, 8.6, 11.4, fx * 0.4, 1.02), ex * 0.2, 0, 8.6, 11.4, fx, skinS, 0.28);
  s += `<ellipse cx="${n(-1.6 + ex * 0.3)}" cy="-9.2" rx="3.8" ry="1.6" fill="${C.skinL}" opacity="0.75"/><path d="M${n(-fx * 7.6)},-6 Q${n(-fx * 8.8)},2 ${n(-fx * 6)},10" stroke="${skinS}" stroke-width="${n(Math.abs(fx) * 1.6)}" fill="none" opacity="0.4"/>`;
  // white side hair: soft tufts over the ears
  s += [-1, 1].map((g) => { const ox = g * 8.7 + ex * 0.2; return [[-0.2, -5, 1.5, 2.1, 20], [0.9, -2.2, 1.7, 2.3, -10], [0.5, 0.9, 1.3, 1.8, 15]].map(([dx, dy, rx, ry, r]) => `<ellipse cx="${n(ox + g * dx)}" cy="${dy}" rx="${rx}" ry="${ry}" transform="rotate(${g * r} ${n(ox + g * dx)} ${dy})" fill="${C.hair}" stroke="${C.hairS}" stroke-width="0.3"/>`).join("") + `<path d="M${n(ox + g * 1.6)},-6.4 q${g * 1.2},-0.4 ${g * 1.6},0.6 M${n(ox + g * 2.4)},-2.6 q${g * 0.9},0 ${g * 1.2},0.9" stroke="${C.hair}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`; }).join("");
  s += grandpaHairDetail(ex, C);
  // six wrinkles in skin shade: two on the forehead, a crow's foot each side, the two folds by the mouth
  s += `<path d="M${n(ex - 4)},-6.2 Q${n(ex)},${n(-6.9 - stern * 0.3)} ${n(ex + 4)},-6.2 M${n(ex - 3.4)},-4.6 Q${n(ex)},${n(-5.2 - stern * 0.3)} ${n(ex + 3.4)},-4.6 M${n(ex - 7)},1.6 l-1.3,0.7 M${n(ex + 7)},1.6 l1.3,0.7 M${n(ex - 2.6)},4.6 Q${n(ex - 4)},7 ${n(ex - 3)},9.2 M${n(ex + 2.6)},4.6 Q${n(ex + 4)},7 ${n(ex + 3)},9.2" stroke="${skinS}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  // stubble, soft grey
  for (let i = 0; i < 60; i++) { const a = hash(i * 1.7) * Math.PI, rr = 0.55 + hash(i * 3.9) * 0.45, px = ex * 1.05 + Math.cos(a) * 7.2 * rr, py = 6.4 + Math.sin(a) * 4.6 * rr; if (Math.abs(px - ex) < 2.2 && Math.abs(py - 8.6) < 0.8) continue; s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(0.09 + hash(i) * 0.06)}" fill="#b8b0a4" opacity="0.45"/>`; }
  // eyes (hooded) + glasses
  const open = (1 - (st.blink || 0)) * (st.eyes ?? 1) * (stern ? 0.75 : 1), sh = scared ? 1 : pale * 0.6, lk = st.look ?? 0, lky = st.lookY ?? 0;
  s += eye(ex - 3.6, 0.6, 1.95, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock: sh, side: -1, fold: skinS, under: skinS, white: "#ece6dc" });
  s += eye(ex + 3.6, 0.6, 1.95, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock: sh, side: 1, fold: skinS, under: skinS, white: "#ece6dc" });
  const lift = sh * 1.2, wor = scared ? 1 : pale * 0.7;
  s += brow(ex - 3.7, -2.4, 2.3, lift, wor, -1, C.hair, 1.15, stern) + brow(ex + 3.7, -2.4, 2.3, lift, wor, 1, C.hair, 1.15, stern);
  s += brow(ex - 3.7, -2.4, 2.3, lift, wor, -1, C.hairS, 0.4, stern) + brow(ex + 3.7, -2.4, 2.3, lift, wor, 1, C.hairS, 0.4, stern);
  s += [-1, 1].map((g) => `<circle cx="${n(ex + g * 3.7)}" cy="0.7" r="3.1" fill="#ffffff" fill-opacity="0.08" stroke="${glass}" stroke-width="0.5"/><path d="M${n(ex + g * 3.7 - 1.6)},-1.2 q1,-0.9 2.2,-0.6" stroke="#fff" stroke-width="0.35" fill="none" opacity="0.3"/>`).join("") + `<path d="M${n(ex - 0.7)},0.1 q0.7,-0.7 1.4,0 M${n(ex - 6.8)},0.3 L${n(-8.6 + ex * 0.2)},-0.6 M${n(ex + 6.8)},0.3 L${n(8.6 + ex * 0.2)},-0.6" stroke="${glass}" stroke-width="0.5" fill="none"/>`;
  // nose, mouth
  s += `<path d="M${n(ex * 1.1 + 0.2)},${n(1.2)} q${n(0.4 + fx * 0.7)},2 ${n(0.9 + fx * 0.4)},3.6 q-0.4,0.9 -1.5,0.6 q-0.7,0.4 -1.3,-0.1" stroke="${skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  const mk = (st.talk || 0) > 0.1 ? "talk" : scared ? "o" : pale ? "tremble" : stern ? "grim" : "flat";
  s += mouth(ex * 1.05, 8.4, 2.4, mk, { open: (st.talk || 0) > 0.1 ? st.talk : 0.55, t, lip: C.lip, inner: "#3a1418" });
  if (pale > 0.3) s += `<path d="M${n(ex + 7.4)},-4 q0.8,1.4 0,2.2 q-0.8,-0.8 0,-2.2 Z" fill="#e6f2fa" opacity="0.85" ${ik(0.2)}/>`;
  return s;
}
// grandpa: thin, stooped. feet 0, knees -44, hips -80, shoulders -126, head centre -146
export const grandpa = (x, y, k, st = {}) => lwk(k, () => {
  const r = grandpa_(x, y, k, st), b = clamp(st.bow || 0);
  if (!b) return r;
  // bow 0..1: the whole body pitches forward about the hips (setting something down on the floor); the face follows
  const d = (st.dir ?? 1) < 0 ? -1 : 1, a = d * b * 42 * RAD, pv = { x, y: y - 80 * k }, c = Math.cos(a), sn = Math.sin(a), rot = (q) => ({ ...q, x: pv.x + (q.x - pv.x) * c - (q.y - pv.y) * sn, y: pv.y + (q.x - pv.x) * sn + (q.y - pv.y) * c });
  // the legs stay planted: the figure is drawn twice, the part below the hips as it is, the part above rotated about the hips
  const cu = uid("gbu"), cl = uid("gbl");
  return { ...r, svg: `<clipPath id="${cu}"><rect x="${n(x - 400 * k)}" y="${n(y - 600 * k)}" width="${n(800 * k)}" height="${n(520 * k)}"/></clipPath><clipPath id="${cl}"><rect x="${n(x - 400 * k)}" y="${n(pv.y)}" width="${n(800 * k)}" height="${n(200 * k)}"/></clipPath><g clip-path="url(#${cl})">${r.svg}</g><g transform="rotate(${n(a / RAD)} ${n(pv.x)} ${n(pv.y)})"><g clip-path="url(#${cu})">${r.svg}</g></g>`, face: rot(r.face) };
});
function grandpa_(x, y, k, st = {}) {
  const C = T(GRAMPS, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, kn = clamp(st.knee || 0), sit = !!st.sit, dn = clamp(st.down || 0), hold = clamp(st.hold || 0);
  let s = `<ellipse cx="0" cy="0" rx="${sit ? 30 : 18}" ry="3" fill="url(#hssoft)"/>`;
  const dip = kn * 4 + dn * 3, sy = sit ? 72 : 0;
  let headX = d * 2.4, headY = -142 + dip + sy, arms = [];
  // legs
  if (sit) {
    s += `<path d="M-30,-4 Q-24,-14 -8,-12 L8,-12 Q24,-14 30,-4 Q20,2 6,-1 L-6,-1 Q-20,2 -30,-4 Z" fill="${C.jin}" ${ik(0.7)}/>`;
    s += `<path d="M-26,-4 Q-14,-6 -2,-2 M26,-4 Q14,-6 2,-2" stroke="${C.jinS}" stroke-width="0.8" fill="none"/>`;
    s += [-1, 1].map((g) => `<path d="M${g * 4},-1 Q${g * 6},3 ${g * 12},2 Q${g * 14},-1 ${g * 10},-3 Z" fill="${C.skin}" ${ik(0.5)}/>`).join("");
  } else {
    const L = (g) => { const hip = [g * 6.5, -80 + dip], down = g === -1 ? dn : clamp(st.dnR || 0), an = [g * 5.6 + d * down * 2, -6 + down * 22], knee = g === 1 && kn ? [g * 6 + d * 3, -42 + kn * 4] : [g * 5.8 + d * (down * 3), -44 + down * 14 + dip * 0.4]; return { hip, knee, an, g }; };
    for (const l of [L(-1), L(1)]) {
      s += bones([{ p: [l.knee, l.an], w: 4.6, c: C.skin, sh: C.skinS }]);
      const fx0 = l.an[0], fy0 = l.an[1] + 6;
      if (st.feet === "geta") s += `<path d="M${n(fx0 - 5)},${n(fy0 - 3)} L${n(fx0 + 6)},${n(fy0 - 3)} L${n(fx0 + 6)},${n(fy0 - 1.6)} L${n(fx0 - 5)},${n(fy0 - 1.6)} Z" fill="${C.geta}" ${ik(0.5)}/><path d="M${n(fx0 - 3.6)},${n(fy0 - 1.6)} l0,1.6 M${n(fx0 + 3.8)},${n(fy0 - 1.6)} l0,1.6" stroke="${C.getaS}" stroke-width="1.6"/>`;
      s += `<path d="M${n(fx0 - 3)},${n(fy0 - 3.4)} Q${n(fx0 - 3.6)},${n(fy0 - 7.6)} ${n(fx0)},${n(fy0 - 7.4)} L${n(fx0 + d * 6.8)},${n(fy0 - 4.6)} Q${n(fx0 + d * 7.8)},${n(fy0 - 3.2)} ${n(fx0 + d * 6)},${n(fy0 - 3)} Z" fill="${C.skin}" ${ik(0.5)}/>` + (st.feet === "geta" ? `<path d="M${n(fx0 + d * 2.6)},${n(fy0 - 3.4)} L${n(fx0 + d * 1)},${n(fy0 - 6.6)} L${n(fx0 - d * 2.4)},${n(fy0 - 3.4)}" stroke="${C.strap}" stroke-width="0.9" fill="none"/>` : "");
      // shorts leg
      s += `<path d="M${n(l.hip[0] - 7)},${n(l.hip[1] - 4)} L${n(l.hip[0] + 7)},${n(l.hip[1] - 4)} L${n(l.knee[0] + 6.4)},${n(l.knee[1] + 1)} L${n(l.knee[0] - 6.4)},${n(l.knee[1] + 1)} Z" fill="${C.jin}" ${ik(0.6)}/><path d="M${n(l.knee[0] - 6.4)},${n(l.knee[1] - 2.2)} L${n(l.knee[0] + 6.4)},${n(l.knee[1] - 2.2)}" stroke="${C.jinL}" stroke-width="0.7"/>`;
    }
    s += grandpaKnee(L(1), C);
  }
  // the jinbei top (wrap collar, side ties, kasuri dashes)
  const ty0 = -126 + dip + sy, ty1 = -76 + dip + sy + (sit ? 4 : 0), lean = (kn * 3 + dn * 2) * d, id = uid("jb");
  const body = `M${n(-16 + lean)},${ty0} Q${n(lean)},${ty0 - 3} ${n(16 + lean)},${ty0} L18,${n(ty1 - 10)} L17,${ty1} Q0,${ty1 + 3} -17,${ty1} L-18,${n(ty1 - 10)} Z`;
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${C.jin}" ${ik(0.75)}/>`;
  s += `<g clip-path="url(#${id})">${Array.from({ length: 46 }, (_, i) => { const px = -16 + hash(i * 2.7) * 32, py = ty0 + 2 + hash(i * 5.3) * (ty1 - ty0); return `<path d="M${n(px)},${n(py)} l1.2,0 M${n(px + 0.6)},${n(py - 0.6)} l0,1.2" stroke="${C.jinDot}" stroke-width="0.35" opacity="0.7"/>`; }).join("")}<path d="M${d * 6},${ty0} L${d * 18},${ty0 + 4} L${d * 18},${ty1} L${d * 9},${ty1} Z" fill="${C.jinS}" opacity="0.45"/></g>`;
  s += `<path d="M${n(-6 + lean)},${ty0 - 1} L${n(5 + lean * 0.5)},${ty0 + 22} L${n(5)},${ty1 + 1}" stroke="${C.jinL}" stroke-width="2.4" fill="none"/><path d="M${n(-6 + lean)},${ty0 - 1} L${n(5 + lean * 0.5)},${ty0 + 22} L${n(5)},${ty1 + 1}" stroke="${INK}" stroke-width="0.5" fill="none"/><path d="M${n(6 + lean)},${ty0 - 1} L${n(-1 + lean * 0.5)},${ty0 + 12}" stroke="${C.jinL}" stroke-width="2" fill="none"/>`;
  s += `<path d="M${n(-3 + lean)},${ty0 - 1} L${n(0 + lean)},${ty0 + 6} L${n(3 + lean)},${ty0 - 1}" fill="${C.skinS}"/>`;
  s += `<path d="M${n(5.4 + lean * 0.4)},${ty0 + 24} l3,1 l-0.6,3 M${n(5.4 + lean * 0.4)},${ty0 + 24} l3,-1.6" stroke="${C.tie}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  s += grandpaCloth(C, d, ty0, ty1, lean, sit);
  // arms by pose
  const SH = ty0 + 3;
  for (const g of [-1, 1]) {
    let A2 = [[g * 15 + lean, SH], [g * 18, SH + 24], [g * 16, SH + 44]], kind = "open", rot = 0;
    if (st.cup && g === d) { A2 = [[g * 15 + lean, SH], [g * 17, SH + 24], [g * 6, SH + 22]]; kind = "grip"; }
    // relax 0..1: the cup hand opens and the arm eases down to the lap (the cup is let go, the arm pulls away from its path)
    if (st.cup && g === d && st.relax) { const lap = [[g * 15 + lean, SH], [g * 20, SH + 22], [g * 14, SH + 36]], u = clamp(st.relax); A2 = A2.map((q, i) => [lerp(q[0], lap[i][0], u), lerp(q[1], lap[i][1], u)]); kind = u > 0.4 ? "open" : "grip"; }
    // reach 0..1: the near arm goes out to the side at chest height (a hand on a sliding door's stile)
    if (st.reach && g === d) { const u = clamp(st.reach); A2 = [[g * 15 + lean, SH], [g * lerp(18, 28, u), SH + lerp(24, 12, u)], [g * lerp(16, 40, u), SH + lerp(44, 6, u)]]; }
    if (st.cup && g === -d) { A2 = [[g * 15 + lean, SH], [g * 15, SH + 26], [d * 1, SH + 28]]; }
    if (kn > 0 && g === 1) { A2 = [[g * 15 + lean, SH], [g * 17 + d * 2, SH + 22], [g * 7 + d * 4, -55 + dip * 0.5]]; rot = 0; }
    if (dn > 0 && g === -1 && st.rail !== 0) { A2 = [[g * 15 + lean, SH], [g * 24, SH + 10], [g * 30, SH - 4]]; }
    if (sit && !st.cup) A2 = [[g * 15 + lean, SH], [g * 20, SH + 22], [g * 14, SH + 36]];
    if (hold > 0 && g === -d) A2 = [[g * 15 + lean, SH], [g * 17, SH + 22], [lerp(g * 14, g * -6, hold), SH + 34]];
    arms.push({ J: A2, g, kind });
  }
  const drawArm = (a) => bones([{ p: a.J, w: 4.6, c: C.skin, sh: C.skinS }]) + sleeve(a.J[0], [lerp(a.J[0][0], a.J[1][0], 0.85), lerp(a.J[0][1], a.J[1][1], 0.85)], 9.6, 10.6, C.jin, 1.1, C.jinL) + handAt(a.J, 15, C, a.kind, { flip: a.g * d < 0 ? 1 : 0, curl: 0.6 });
  s = arms.filter((a) => a.g !== d).map(drawArm).join("") + s;
  s += `<path d="M${n(headX - 3)},${n(headY + 9)} L${n(lean * 0.5 - 3.2)},${n(ty0 + 2)} L${n(lean * 0.5 + 3.2)},${n(ty0 + 2)} L${n(headX + 3)},${n(headY + 9)} Z" fill="${C.skin}" ${ik(0.5)}/><path d="M${n(headX - 1.2)},${n(headY + 12)} L${n(lean * 0.5 - 1)},${n(ty0)} M${n(headX + 1.4)},${n(headY + 12)} L${n(lean * 0.5 + 1.2)},${n(ty0)}" stroke="${C.skinS}" stroke-width="0.5"/>`;
  s += G(tl(headX, headY, (st.tilt || 0) + d * 3, 1.12), grandpaHead({ ...st, fx: st.fx ?? d * 0.3 }, C));
  s += arms.filter((a) => a.g === d).map(drawArm).join("");
  if (st.cup && !st.noCup) { const h = arms.find((a) => a.g === d).J[2]; s += yunomi(h[0] - d * 2, h[1] - 4, 1, C, 0); }
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)})`, s), face: { x: x + headX * k, y: y + headY * k, r: 14 * k } };
}
// the tea cup (yunomi): celadon glaze, a dark drip band; cm, centre of the base at (x, y + 5)
function yunomi(x, y, sc = 1, C = GRAMPS, tilt = 0, steam = 1) {
  let s = `<path d="M-3.4,-5 L3.4,-5 L3,4.4 Q0,5.4 -3,4.4 Z" fill="${C.cup}" ${ik(0.45)}/><path d="M-3.3,-2.6 Q0,-1.4 3.3,-2.6 L3.2,-1.4 Q0,-0.2 -3.2,-1.4 Z" fill="${C.cupS}"/><path d="M-2.4,-4 L-2.2,3.6" stroke="${C.cupL}" stroke-width="0.6" opacity="0.8"/>`;
  s += `<ellipse cx="0" cy="-5" rx="3.4" ry="0.9" fill="${C.tea}" stroke="${C.cupRim}" stroke-width="0.4"/>`;
  if (steam) s += `<path d="M-1,-6.4 q-1.2,-2 0,-4 q1.2,-2 0,-4 M1.4,-6.6 q1,-1.6 0,-3.2" stroke="#ffffff" stroke-width="0.4" fill="none" opacity="0.35"/>`;
  return G(tl(x, y, tilt, sc), s);
}

// ---------------------------------------------------------------- GRANDMA (baachan, ~72): small, grey bun, apron over plum
const BAA = { skin: "#edc29f", skinS: "#cd9876", hair: "#b8b4b0", hairS: "#8a8682", hairL: "#e0ddd8", iris: "#33231a", irisD: "#160c08", lip: "#a65e58", blush: "#e59a86",
  top: "#7a3e5d", topS: "#582943", topL: "#9b5c7c", apron: "#e3d6b2", apronS: "#c2b288", apronC: "#b7a178", monpe: "#4a4a5e", monpeS: "#34344a", slip: "#6e4a3a", pin: "#7a4a26" };
export function grandmaHead(st = {}, C = BAA) {
  const fx = st.fx ?? 0, ex = fx * 2.2, sq = !!st.squeeze, open = sq ? 0 : (1 - (st.blink || 0)) * (st.eyes ?? 0.85), wor = clamp(st.worry ?? 0.3);
  let s = "";
  s += `<ellipse cx="${n(-ex * 0.6)}" cy="-11.6" rx="5.6" ry="4.4" fill="${C.hair}" ${ik(0.5)}/><path d="M${n(-ex * 0.6 - 4)},-12.4 q4,-2.8 8,0 M${n(-ex * 0.6 - 3.4)},-10.6 q3.4,-2 6.8,0" stroke="${C.hairS}" stroke-width="0.45" fill="none"/><path d="M${n(-ex * 0.6 + 2)},-14.6 l5,-2.6" stroke="${C.pin}" stroke-width="0.9" stroke-linecap="round"/><circle cx="${n(-ex * 0.6 + 7.2)}" cy="-17.3" r="0.7" fill="${C.pin}"/>`;
  s += [-1, 1].map((g) => { const ox = g * 8.6 + ex * 0.25; return `<path d="M${n(ox)},-0.4 q${g * 2.2},-0.4 ${g * 2},2.4 q${-g * 0.2},2.4 ${-g * 2.4},1.8 Z" fill="${C.skin}" ${ik(0.45)}/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0.4, 8.8, 10.2, fx * 0.35, 1)}" fill="${C.skin}" ${ik(0.55)}/>`;
  s += faceShade(headPath(ex * 0.2, 0.4, 8.8, 10.2, fx * 0.35, 1), ex * 0.2, 0.4, 8.8, 10.2, fx, C.skinS, 0.28);
  s += `<path d="M-9.2,1.2 C-10.4,-9 -5,-12.4 0,-12.2 C5,-12.4 10.4,-9 9.2,1.2 Q8.4,-3.6 6.4,-6 Q2.4,-8.4 ${n(ex * 0.3)},-8.6 Q-3,-8.4 -6.4,-6 Q-8.4,-3.6 -9.2,1.2 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  s += [-6.4, -3.6, -1, 1.6, 4.2, 6.6].map((px) => `<path d="M${n(px * 0.4 + ex * 0.3)},-8.6 Q${n(px * 0.7)},-10.2 ${n(px * 0.8)},${n(-11.6 + (px / 8) ** 2 * 3.2)}" stroke="${C.hairS}" stroke-width="0.4" fill="none"/>`).join("") + `<path d="M-5,-10.6 Q0,-12.2 4,-11" stroke="${C.hairL}" stroke-width="0.9" fill="none" opacity="0.8"/>`;
  s += grandmaHairDetail(ex, C);
  s += eye(ex - 3.6, 1.2, 1.9, { open, side: -1, squeeze: sq, look: st.look ?? 0, lookY: st.lookY ?? 0.3, iris: C.iris, irisD: C.irisD, fold: C.skinS, under: C.skinS, crease: C.skinS, white: "#ede6dc" });
  s += eye(ex + 3.6, 1.2, 1.9, { open, side: 1, squeeze: sq, look: st.look ?? 0, lookY: st.lookY ?? 0.3, iris: C.iris, irisD: C.irisD, fold: C.skinS, under: C.skinS, crease: C.skinS, white: "#ede6dc" });
  s += brow(ex - 3.6, -1.8, 2, 0.2, wor, -1, C.hairS, 0.7) + brow(ex + 3.6, -1.8, 2, 0.2, wor, 1, C.hairS, 0.7);
  s += `<path d="M${n(ex - 6.6)},2.6 l-1,0.6 M${n(ex + 6.6)},2.6 l1,0.6 M${n(ex - 3)},-4.6 q3,-0.8 6,0 M${n(ex - 3.4)},5.4 Q${n(ex - 4.6)},7.4 ${n(ex - 3.4)},8.8 M${n(ex + 3.4)},5.4 Q${n(ex + 4.6)},7.4 ${n(ex + 3.4)},8.8" stroke="${C.skinS}" stroke-width="0.42" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(ex - 5.6)}" cy="5" rx="2" ry="1.2" fill="${C.blush}" opacity="0.4"/><ellipse cx="${n(ex + 5.6)}" cy="5" rx="2" ry="1.2" fill="${C.blush}" opacity="0.4"/><circle cx="${n(ex + 4.6)}" cy="-3.2" r="0.35" fill="${C.skinS}" opacity="0.6"/>`;
  s += `<path d="M${n(ex * 1.08 + 0.2)},${n(2.4)} q${n(0.8 + fx * 0.5)},1.6 ${n(-0.2)},2.4 q-0.6,0.2 -1,-0.1" stroke="${C.skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  s += mouth(ex * 1.04, 7.6, 2, (st.talk || 0) > 0.1 ? "talk" : wor > 0.5 ? "worry" : "smile", { open: st.talk, lip: C.lip });
  return s;
}
// grandma: feet 0, knees -40, hips -70, shoulders -110, head centre -126
export const grandma = (x, y, k, st = {}) => lwk(k, () => grandma_(x, y, k, st));
function grandma_(x, y, k, st = {}) {
  const C = T(BAA, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, rc = clamp(st.reach || 0);
  let s = `<ellipse cx="0" cy="0" rx="17" ry="3" fill="url(#hssoft)"/>`;
  s += [-1, 1].map((g) => `<path d="M${g * 3},-30 L${g * 3.6},-6 L${g * 9},-6 L${g * 9.6},-30 Z" fill="${C.monpe}" ${ik(0.6)}/><path d="M${g * 3},-6.4 L${g * 9.4},-6.4" stroke="${C.monpeS}" stroke-width="1.4"/><path d="M${g * 3},-1 Q${g * 3},-6 ${g * 6},-6 Q${g * 9 + d * 3},-6 ${g * 9 + d * 4},-1 Q${g * 6},0.6 ${g * 3},-1 Z" fill="${C.slip}" ${ik(0.55)}/>`).join("");
  s += `<path d="M-15,-74 Q-17,-50 -14,-28 Q0,-25 14,-28 Q17,-50 15,-74 Z" fill="${C.monpe}" ${ik(0.7)}/>`;
  const id = uid("tp"), body = `M-14.6,-112 Q0,-115 14.6,-112 L17,-90 L16,-64 Q0,-61 -16,-64 L-17,-90 Z`;
  s += `<path d="${body}" fill="${C.top}" ${ik(0.75)}/><path d="M${d * 5},-112 L${d * 16.6},-90 L${d * 15.6},-65 L${d * 9},-64 Z" fill="${C.topS}" opacity="0.45"/>`;
  s += `<path d="M-6,-112.6 L4,-84 M6,-112.6 L-1,-96" stroke="${C.topL}" stroke-width="2" fill="none"/><path d="M-6,-112.6 L4,-84" stroke="${INK}" stroke-width="0.45" fill="none"/><path d="M-3,-113 L0,-106 L3,-113" fill="#efe8da"/>`;
  // the apron: bib + skirt, fine check, ties
  const ap = `M-9,-100 L9,-100 L10,-76 Q14,-74 15,-40 Q0,-36 -15,-40 Q-14,-74 -10,-76 Z`, aid = uid("ap");
  s += `<clipPath id="${aid}"><path d="${ap}"/></clipPath><path d="${ap}" fill="${C.apron}" ${ik(0.7)}/><g clip-path="url(#${aid})">${Array.from({ length: 12 }, (_, i) => `<path d="M${-16 + i * 3},-102 L${-16 + i * 3},-36" stroke="${C.apronC}" stroke-width="0.35" opacity="0.6"/><path d="M-16,${-100 + i * 5.4} L16,${-100 + i * 5.4}" stroke="${C.apronC}" stroke-width="0.35" opacity="0.6"/>`).join("")}<path d="M${d * 4},-100 L${d * 14},-40 L${d * 16},-40 L${d * 10},-100 Z" fill="${C.apronS}" opacity="0.5"/></g>`;
  s += `<path d="M-9,-100 L-11,-112 M9,-100 L11,-112" stroke="${C.apronS}" stroke-width="1.6"/><path d="M-11,-62 l6,0 l0,6 l-6,0 Z" fill="none" stroke="${C.apronS}" stroke-width="0.7"/>`;
  s += grandmaCloth(C, d);
  const arms = [];
  for (const g of [-1, 1]) {
    let A2 = [[g * 14, -108], [g * 17, -88], [g * 14, -72]];
    if (st.clasp) A2 = [[g * 14, -108], [g * 17, -88], [g * 3, -84]];
    if (rc > 0 && g === d) A2 = [[g * 14, -108], [lerp(g * 17, g * 24, rc), lerp(-88, -98, rc)], [lerp(g * 14, g * 40, rc), lerp(-72, -112, rc)]];
    arms.push({ J: A2, g });
  }
  const drawArm = (a) => bones([{ p: a.J, w: 4.8, c: C.skin, sh: C.skinS }]) + bones([{ p: [a.J[0], a.J[1]], w: 8, c: C.top, lw: 1.1 }]) + sleeve(a.J[1], [lerp(a.J[1][0], a.J[2][0], 0.45), lerp(a.J[1][1], a.J[2][1], 0.45)], 8, 8.6, C.top, 1.1, C.topS) + handAt(a.J, 14, C, "open", { flip: a.g * d < 0 ? 1 : 0, curl: rc > 0 && a.g === d ? 0.2 : 0.5, spread: 0.1 });
  s = arms.filter((a) => a.g !== d).map(drawArm).join("") + s;
  s += `<path d="M-2.6,-118 L-3,-110 L3,-110 L2.6,-118 Z" fill="${C.skinS}" ${ik(0.5)}/>`;
  s += G(tl(d * 1.4, -126, (st.tilt || 0) + d * 2), grandmaHead({ ...st, fx: st.fx ?? d * 0.3, worry: st.worry ?? 0.3 }, C));
  s += arms.filter((a) => a.g === d).map(drawArm).join("");
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)})`, s), face: { x: x + d * 1.4 * k, y: y - 126 * k, r: 13 * k } };
}

// ---------------------------------------------------------------- UNCLES (three grown men: work shirts, towels round the neck)
// three different men: v0 178 cm, broad, ~55, work coverall + neck towel, grey temples; v1 168 cm, thin, ~42, white
// undershirt + a towel tied round his head, moustache; v2 160 cm, round, ~30, green polo. Skin in the family's range.
const UNC = [
  { skin: "#d9a37c", skinS: "#b8805a", hair: "#4a4846", hairS: "#2a2826", hairG: "#aaa69e", shirt: "#6d7c8c", shirtS: "#53606e", shirtL: "#8c9aa8", towel: "#efece2", towelS: "#c9c4b4", stripe: "#3f6aa0", pants: "#6d7c8c", shoe: "#3a3430", lip: "#94544a", iris: "#2a1a10" },
  { skin: "#e1ac86", skinS: "#c08c66", hair: "#2c2824", hairS: "#141210", shirt: "#e9e7de", shirtS: "#c6c3b8", shirtL: "#f2f0e8", towel: "#e4ecf2", towelS: "#b8c6d2", stripe: "#3f6aa0", pants: "#45484e", shoe: "#2e2c2a", lip: "#9a564c", iris: "#2a1a10" },
  { skin: "#e7b590", skinS: "#c8946e", hair: "#1e1c20", hairS: "#0a0a0c", shirt: "#4f8a64", shirtS: "#3a6c4c", shirtL: "#73a886", towel: "#e8e1cf", towelS: "#c4bca6", stripe: "#b04a3a", pants: "#b9a682", shoe: "#5a4632", lip: "#9a5a50", iris: "#2a1a10" }];
export function uncleHead(st = {}, C = UNC[0]) {
  const v = st.v || 0, fx = st.fx ?? 0, ex = fx * 2.3, ey = st.eyes || "down", RX = [9.6, 8.7, 10.3][v], RY = [11.8, 12, 11.1][v], hs = RX / 9.4;
  let s = "";
  s += [-1, 1].map((g) => { const ox = g * (RX - 0.1) + ex * 0.25; return `<path d="M${n(ox)},-0.8 q${g * 2.6},-0.8 ${g * 2.5},2.4 q${-g * 0.2},3 ${-g * 2.8},2.2 Z" fill="${C.skin}" ${ik(0.45)}/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0, RX, RY, fx * 0.38, v === 2 ? 1.12 : 1.04)}" fill="${C.skin}" ${ik(0.55)}/>`;
  s += faceShade(headPath(ex * 0.2, 0, RX, RY, fx * 0.38, v === 2 ? 1.12 : 1.04), ex * 0.2, 0, RX, RY, fx, C.skinS, 0.3);
  let hr = "";
  if (v === 0) hr = `<path d="M-9.6,-1 C-10.6,-11 -5,-13.8 0,-13.6 C5,-13.8 10.6,-11 9.6,-1 Q8.6,-5.6 7,-8.6 Q0,-9.8 -7,-8.6 Q-8.6,-5.6 -9.6,-1 Z" fill="${C.hair}" ${ik(0.5)}/>` + [-1, 1].map((g) => `<path d="M${g * 9.6},-1 Q${g * 9.8},-4.6 ${g * 8.2},-7.4 L${g * 7.2},-6.6 Q${g * 8.2},-3.6 ${g * 8.6},-0.6 Z" fill="${C.hairG}"/>`).join("") + Array.from({ length: 30 }, (_, i) => `<circle cx="${n(jit(i * 3.1, 7))}" cy="${n(-9.6 - hash(i * 1.7) * 3.6)}" r="0.22" fill="${C.hairG}" opacity="0.7"/>`).join("");
  else if (v === 1) hr = `<path d="M-9.6,0 C-10.8,-8 -8,-12.6 -4,-13.4 Q0,-11.6 4,-13.4 C8,-12.6 10.8,-8 9.6,0 Q9,-6 7.4,-8.6 Q4,-10 3,-9.4 Q0,-10.6 -3,-9.4 Q-4,-10 -7.4,-8.6 Q-9,-6 -9.6,0 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  else hr = `<path d="M-9.8,1 C-11,-10 -5,-14.6 1,-14.2 C7,-14.4 11,-10 9.8,1 L9,-3 Q8,-5.4 6,-6.2 Q2,-6.6 -3,-7.2 Q-6,-9 ${n(-8 + ex * 0.3)},-4.6 Q-9,-2 -9.8,1 Z" fill="${C.hair}" ${ik(0.5)}/><path d="M-3,-7.2 Q2,-11 8,-7.4 M-5,-12.2 Q1,-14.2 6,-11.8" stroke="${C.hairS}" stroke-width="0.5" fill="none"/>`;
  s += G(`scale(${n(hs)},1)`, hr) + G(`scale(${n(hs)},1)`, uncleHairDetail(v, ex, C));
  if (v === 1) s += G(`scale(${n(hs)},1)`, `<path d="M-10.2,-6.8 Q0,-9.4 10.2,-6.8 L10.2,-3.6 Q0,-6.2 -10.2,-3.6 Z" fill="${C.towel}" ${ik(0.5)}/><path d="M-10,-5.2 Q0,-7.8 10,-5.2" stroke="${C.stripe}" stroke-width="0.5" fill="none" stroke-dasharray="1.4 1"/><circle cx="9.6" cy="-5.2" r="1.7" fill="${C.towel}" ${ik(0.45)}/><path d="M10.4,-4.4 q2.4,1.2 2.6,4 l-1.4,0.2 q-0.4,-2.4 -2,-3.4 Z M10.8,-5.6 q2.6,-0.4 3.8,1.6 l-1.2,0.6 q-1,-1.4 -2.8,-1.2 Z" fill="${C.towel}" ${ik(0.45)}/>`);
  const open = ey === "shut" ? 0 : ey === "down" ? 0.38 : 1, lky = ey === "down" ? 1 : 0;
  s += eye(ex - 3.9, 1, 2.05, { open, side: -1, lookY: lky, iris: C.iris, fold: C.skinS, under: C.skinS, white: "#ebe4d8" }) + eye(ex + 3.9, 1, 2.05, { open, side: 1, lookY: lky, iris: C.iris, fold: C.skinS, under: C.skinS, white: "#ebe4d8" });
  s += brow(ex - 3.9, -2.2, 2.4, 0, 0.6, -1, C.hairS, v === 0 ? 1.3 : 0.95, 0.4) + brow(ex + 3.9, -2.2, 2.4, 0, 0.6, 1, C.hairS, v === 0 ? 1.3 : 0.95, 0.4);
  s += `<path d="M${n(ex * 1.08 + 0.2)},${n(1.6)} q${n(0.9 + fx * 0.6)},2.2 ${n(-0.1)},3 q-0.8,0.3 -1.4,-0.1" stroke="${C.skinS}" stroke-width="0.65" fill="none" stroke-linecap="round"/>`;
  if (v === 0) { s += `<path d="M${n(ex - 4)},-6.4 Q${n(ex)},-7.1 ${n(ex + 4)},-6.4 M${n(ex - 3.2)},-5 Q${n(ex)},-5.6 ${n(ex + 3.2)},-5 M${n(ex - 6.8)},1.4 l-1.3,0.7 M${n(ex + 6.8)},1.4 l1.3,0.7 M${n(ex - 2.8)},4.8 Q${n(ex - 3.9)},6.6 ${n(ex - 3.1)},8.8 M${n(ex + 2.8)},4.8 Q${n(ex + 3.9)},6.6 ${n(ex + 3.1)},8.8" stroke="${C.skinS}" stroke-width="0.42" fill="none" stroke-linecap="round"/>`; for (let i = 0; i < 50; i++) { const a = hash(i * 1.9) * Math.PI, rr = 0.6 + hash(i * 3.3) * 0.4; s += `<circle cx="${n(ex + Math.cos(a) * 7.8 * rr)}" cy="${n(6.6 + Math.sin(a) * 4.8 * rr)}" r="0.16" fill="#6a6460" opacity="0.5"/>`; } }
  if (v === 1) s += `<path d="M${n(ex - 4.4)},-6.8 Q${n(ex)},-7.3 ${n(ex + 4.4)},-6.8" stroke="${C.skinS}" stroke-width="0.35" fill="none" opacity="0.6"/><path d="M${n(ex - 2.6)},6.4 Q${n(ex)},5.4 ${n(ex + 2.6)},6.4 Q${n(ex)},7.2 ${n(ex - 2.6)},6.4 Z" fill="${C.hair}"/>`;
  if (v === 2) s += `<ellipse cx="${n(ex - 5.6)}" cy="4.6" rx="2" ry="1.2" fill="#e08a70" opacity="0.18"/><ellipse cx="${n(ex + 5.6)}" cy="4.6" rx="2" ry="1.2" fill="#e08a70" opacity="0.18"/><path d="M${n(ex - 3)},${n(RY - 0.6)} Q${n(ex)},${n(RY + 0.4)} ${n(ex + 3)},${n(RY - 0.6)}" stroke="${C.skinS}" stroke-width="0.4" fill="none" opacity="0.6"/>`;
  s += mouth(ex * 1.04, 8.2, 2.4, "grim", { lip: C.lip });
  return s;
}
// uncle: feet 0, hips -90, shoulders -142, head centre -160 (then scaled per man). seat: cut at the lap (y 0 = the seat)
export const uncle = (x, y, k, st = {}) => lwk(k, () => uncle_(x, y, k, st));
function uncle_(x, y, k, st = {}) {
  const v = st.v || 0, C = T(UNC[v], st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, seat = !!st.seat, oy = seat ? 82 : 0, am = clamp(st.arm || 0);
  const HS = [1.035, 0.977, 0.93][v], WS = [1.14, 0.86, 1.1][v];
  let s = "", sF = "";
  if (!seat) {
    s += `<ellipse cx="0" cy="0" rx="20" ry="3.4" fill="url(#hssoft)"/>`;
    s += bones([{ p: [[-6, -88], [-6.4, -46], [-6.6, -7]], w: 9.4, c: C.pants }, { p: [[6, -88], [6.4, -46], [6.6, -7]], w: 9.4, c: C.pants }]);
    s += [-1, 1].map((g) => `<path d="M${g * 3},-1 Q${g * 2.6},-8 ${g * 7},-8 Q${g * 11 + d * 4},-7 ${g * 11 + d * 5},-1 Z" fill="${C.shoe}" ${ik(0.55)}/>`).join("");
  } else s += `<path d="M-22,-2 Q-20,-12 -12,-14 L12,-14 Q20,-12 22,-2 Z" fill="${C.pants}" ${ik(0.6)}/>`;
  const ty0 = -144 + oy, ty1 = -86 + oy, lean = st.lean || 0;
  const body = v === 2 ? `M-18.5,${ty0} Q0,${ty0 - 3} 18.5,${ty0} L20.6,${ty1 - 26} Q23,${ty1 - 8} 19.6,${ty1} Q0,${ty1 + 4} -19.6,${ty1} Q-23,${ty1 - 8} -20.6,${ty1 - 26} Z`
    : `M-18.5,${ty0} Q0,${ty0 - 3} 18.5,${ty0} L20,${ty1 - 20} L19,${ty1} Q0,${ty1 + 3} -19,${ty1} L-20,${ty1 - 20} Z`;
  s += `<path d="${body}" fill="${C.shirt}" ${ik(0.8)}/><path d="M${d * 7},${ty0} L${d * 19.6},${ty0 + 6} L${d * 19},${ty1} L${d * 10},${ty1} Z" fill="${C.shirtS}" opacity="0.5"/>`;
  if (v === 0) s += `<path d="M0,${ty0 + 3} L0,${ty1}" stroke="${C.shirtS}" stroke-width="1"/><rect x="-0.8" y="${ty0 + 14}" width="1.6" height="3" fill="#c8ccd2"/><path d="M${-d * 13},${ty0 + 11} l8,0 l0,8 l-8,0 Z M${-d * 13},${ty0 + 13} l8,0" fill="none" stroke="${C.shirtS}" stroke-width="0.7"/><path d="M-19.5,${ty1 - 14} Q0,${ty1 - 11} 19.5,${ty1 - 14}" stroke="${C.shirtS}" stroke-width="1" fill="none"/><path d="M-8,${ty0 - 1} L-3,${ty0 + 7} L0,${ty0 + 3} L3,${ty0 + 7} L8,${ty0 - 1}" fill="${C.shirtL}" ${ik(0.5)}/>`;
  else if (v === 1) s += `<path d="M-6.4,${ty0 - 1.4} Q0,${ty0 + 5} 6.4,${ty0 - 1.4}" fill="${C.skin}" ${ik(0.5)}/><path d="M-12,${ty0 + 30} Q-8,${ty0 + 40} -12,${ty1 - 4} M12,${ty0 + 30} Q8,${ty0 + 40} 12,${ty1 - 4}" stroke="${C.shirtS}" stroke-width="0.6" fill="none"/>`;
  else s += `<path d="M-7.6,${ty0 - 1.6} L-0.8,${ty0 + 4.6} L-1.6,${ty0 - 1} Z M7.6,${ty0 - 1.6} L0.8,${ty0 + 4.6} L1.6,${ty0 - 1} Z" fill="${C.shirtL}" ${ik(0.5)}/><path d="M0,${ty0 + 3} L0,${ty0 + 13}" stroke="${C.shirtS}" stroke-width="0.8"/>` + [6, 10].map((dy) => `<circle cx="0.9" cy="${ty0 + dy}" r="0.7" fill="#f0ece2" ${ik(0.25)}/>`).join("") + `<path d="M-15,${ty1 - 14} Q0,${ty1 - 4} 15,${ty1 - 14}" stroke="${C.shirtS}" stroke-width="0.8" fill="none" opacity="0.7"/>`;
  if (v === 0) {
    s += `<path d="M-11,${ty0 - 1} Q0,${ty0 - 6} 11,${ty0 - 1} L11,${ty0 + 3} Q0,${ty0 - 2} -11,${ty0 + 3} Z" fill="${C.towel}" ${ik(0.6)}/>`;
    s += [-1, 1].map((g) => `<path d="M${g * 5},${ty0 + 1} Q${g * 8},${ty0 + 12} ${g * 6.6},${ty0 + 26} L${g * 11.6},${ty0 + 26} Q${g * 12.4},${ty0 + 12} ${g * 11},${ty0 + 1} Z" fill="${C.towel}" ${ik(0.6)}/><path d="M${g * 6.8},${ty0 + 21} L${g * 11.8},${ty0 + 21}" stroke="${C.stripe}" stroke-width="1.2"/>`).join("");
  }
  s += uncleCloth(C, v, d, ty0, ty1);
  const arms = [];
  for (const g of [-1, 1]) {
    let A2 = [[g * 18, ty0 + 3], [g * 21, ty0 + 27], [g * 17, ty0 + 48]];
    if (seat) A2 = [[g * 18, ty0 + 3], [g * 22, ty0 + 28], [g * 10, ty0 + 52]];
    if (am > 0 && g === d) A2 = [[g * 18, ty0 + 3], [lerp(g * 22, g * 30, am), lerp(ty0 + 28, ty0 + 12, am)], [lerp(g * 10, g * 44 / WS, am), lerp(ty0 + 52, ty0 + 14, am)]];
    arms.push({ J: A2, g });
  }
  const at = (a, u) => [lerp(a.J[1][0], a.J[2][0], u), lerp(a.J[1][1], a.J[2][1], u)], at1 = (a, u) => [lerp(a.J[0][0], a.J[1][0], u), lerp(a.J[0][1], a.J[1][1], u)];
  const drawArm = (a) => bones([{ p: a.J, w: 6, c: C.skin, sh: C.skinS }]) +
    (v === 0 ? bones([{ p: [a.J[0], a.J[1], at(a, 0.9)], w: 8.6, c: C.shirt, lw: 1.1 }]) + `<path d="M${n(at(a, 0.88)[0] - 4.4)},${n(at(a, 0.88)[1])} l8.8,0" stroke="${C.shirtS}" stroke-width="1.4"/>`
      : v === 1 ? bones([{ p: [a.J[0], at1(a, 0.32)], w: 8.6, c: C.shirt, lw: 1.1 }])
      : bones([{ p: [a.J[0], at1(a, 0.45)], w: 9.8, c: C.shirt, lw: 1.1 }]) + `<path d="M${n(at1(a, 0.42)[0] - 4.6)},${n(at1(a, 0.42)[1])} l9.2,0" stroke="${C.shirtS}" stroke-width="1.2"/>`) +
    handAt(a.J, 18, C, "open", { flip: a.g * d < 0 ? 1 : 0, curl: 0.6 });
  s = arms.filter((a) => a.g !== d).map(drawArm).join("") + s;
  sF = arms.filter((a) => a.g === d).map(drawArm).join("");
  const hy = -160 + oy, nw = [4.6, 3.4, 4.4][v];
  let out = G(`scale(${WS},${HS})`, s);
  out += `<path d="M${-nw},${n(hy * HS + 10)} L${n(-nw - 0.2)},${n((ty0 - 2) * HS)} L${n(nw + 0.2)},${n((ty0 - 2) * HS)} L${nw},${n(hy * HS + 10)} Z" fill="${C.skinS}" ${ik(0.5)}/>`;
  out += G(tl(d * 0.6 * WS, hy * HS, lean + d * 2), uncleHead({ ...st, v, fx: st.fx ?? d * 0.25 }, C));
  out += G(`scale(${WS},${HS})`, sF);
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)})`, out), face: { x: x + d * 0.6 * WS * k, y: y + hy * HS * k, r: 14 * k } };
}

// ---------------------------------------------------------------- HACHISHAKUSAMA: 240 cm, white dress + wide white hat, black hair
// the hat alone. (x, y) = brim centre, w = brim half width (px). Never toned: stays the brightest thing.
export function hat(x, y, w, o = {}) {
  const pitch = clamp(((o.pitch ?? 0.15) + 1) / 2) * 2 - 1, t = o.t || 0, ry = w * (0.11 + Math.abs(pitch) * 0.22), cw = w * 0.42, ch = w * 0.4;
  const pts = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, fl = 1 + Math.sin(a * 3 + t * 2.2) * 0.012 + jit(i * 2.3 + 5, 0.012); return { x: Math.cos(a) * w * fl, y: Math.sin(a) * ry * fl + (Math.sin(a) > 0 ? 0 : 0) + Math.cos(a * 2) * w * 0.02 }; });
  const brim = blob(pts), id = uid("ht");
  let s = "";
  if (o.glow) s += `<ellipse cx="0" cy="${n(-ch * 0.3)}" rx="${n(w * 1.7)}" ry="${n(w * 1.0)}" fill="url(#hshalo)" opacity="${op(o.glow)}"/>`;
  const crown = `M${n(-cw)},${n(pitch > 0 ? -ry * 0.2 : 0)} C${n(-cw * 1.04)},${n(-ch * 0.8)} ${n(-cw * 0.7)},${n(-ch * 1.1)} 0,${n(-ch * 1.08)} C${n(cw * 0.7)},${n(-ch * 1.1)} ${n(cw * 1.04)},${n(-ch * 0.8)} ${n(cw)},${n(pitch > 0 ? -ry * 0.2 : 0)} Z`;
  const band = `M${n(-cw * 1.01)},${n(-ch * 0.12)} Q0,${n(-ch * 0.12 + ry * 0.5)} ${n(cw * 1.01)},${n(-ch * 0.12)} L${n(cw * 1.01)},${n(-ch * 0.34)} Q0,${n(-ch * 0.34 + ry * 0.5)} ${n(-cw * 1.01)},${n(-ch * 0.34)} Z`;
  const lw = Math.max(0.6, w * 0.022);
  const crownSvg = `<path d="${crown}" fill="${PAL.white}" ${ik(n(lw))}/><path d="M${n(cw * 0.35)},${n(-ch * 1.02)} C${n(cw * 0.9)},${n(-ch * 0.9)} ${n(cw)},${n(-ch * 0.4)} ${n(cw * 0.96)},${n(-ch * 0.05)}" stroke="${PAL.whiteS}" stroke-width="${n(cw * 0.18)}" fill="none" opacity="0.7"/>` +
    Array.from({ length: 5 }, (_, i) => `<path d="M${n(-cw * 0.92)},${n(-ch * (0.42 + i * 0.12))} Q0,${n(-ch * (0.42 + i * 0.12) + ry * 0.35)} ${n(cw * 0.92)},${n(-ch * (0.42 + i * 0.12))}" stroke="${PAL.whiteS}" stroke-width="${n(lw * 0.45)}" fill="none" opacity="0.55"/>`).join("") +
    `<path d="${band}" fill="#f1f1ec" ${ik(n(lw * 0.7))}/><path d="M${n(-cw * 0.6)},${n(-ch * 0.2)} q${n(-cw * 0.3)},${n(-ch * 0.22)} ${n(-cw * 0.52)},${n(-ch * 0.05)} q${n(cw * 0.12)},${n(ch * 0.2)} ${n(cw * 0.52)},${n(ch * 0.05)} M${n(-cw * 0.6)},${n(-ch * 0.18)} l${n(-cw * 0.2)},${n(ch * 0.42 + Math.sin(t * 3) * ch * 0.05)} M${n(-cw * 0.55)},${n(-ch * 0.18)} l${n(-cw * 0.02)},${n(ch * 0.46)}" stroke="${PAL.whiteD}" stroke-width="${n(lw * 0.8)}" fill="#f1f1ec" stroke-linecap="round"/>`;
  const brimSvg = `<path d="${brim}" fill="${pitch > 0.05 ? "#e9ecf0" : PAL.white}" ${ik(n(lw))}/>` +
    `<clipPath id="${id}"><path d="${brim}"/></clipPath><g clip-path="url(#${id})">` +
    [0.55, 0.7, 0.85].map((u) => `<ellipse cx="0" cy="0" rx="${n(w * u)}" ry="${n(ry * u)}" fill="none" stroke="${PAL.whiteS}" stroke-width="${n(lw * 0.45)}" opacity="0.7"/>`).join("") +
    Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return `<path d="M${n(Math.cos(a) * w * 0.5)},${n(Math.sin(a) * ry * 0.5)} L${n(Math.cos(a) * w * 0.98)},${n(Math.sin(a) * ry * 0.98)}" stroke="${PAL.whiteS}" stroke-width="${n(lw * 0.3)}" opacity="0.45"/>`; }).join("") +
    (pitch > 0.05 ? `<ellipse cx="0" cy="${n(-ry * 0.25)}" rx="${n(w * 0.46)}" ry="${n(ry * 0.5)}" fill="${PAL.whiteD}" opacity="0.5"/>` : `<path d="M${n(-w)},0 Q0,${n(ry * 1.4)} ${n(w)},0" stroke="${PAL.whiteS}" stroke-width="${n(ry * 0.35)}" fill="none" opacity="0.6"/>`) + `</g>`;
  s += pitch > 0.05 ? crownSvg + brimSvg : brimSvg + crownSvg;
  if (o.shade) s += `<ellipse cx="0" cy="${n(ry * 1.2)}" rx="${n(w * 0.55)}" ry="${n(ry * 1.3)}" fill="#0c0c14" opacity="${op(o.shade * 0.5)}" filter="url(#hsblur2)"/>`;
  return G(tl(x, y, o.tilt || 0), s);
}
// her hand: long pale fingers with FOUR segments (one joint too many). origin = the wrist, k px per cm
export function hachiHand(x, y, k, o = {}) {
  const curl = clamp(o.curl ?? 0.4), spread = o.spread ?? 0.3, fl = o.flip ? -1 : 1, sil = o.sil, press = !!o.press;
  const skin = sil || PAL.skinH, skinS = sil || PAL.skinHS, lw = sil ? 0 : k === 1 ? 0.28 * LWF : Math.min(0.28, 3 / k), ink = sil ? "none" : INK;
  let s = "";
  if (o.arm) s += `<path d="M0,-1.7 L${n(-o.arm)},-2.1 L${n(-o.arm)},2.1 L0,1.6 Z" fill="${skin}" stroke="${ink}" stroke-width="${lw}"/>` + (sil ? "" : `<path d="M${n(-o.arm * 0.9)},0.9 L-1,0.7" stroke="${skinS}" stroke-width="0.6" opacity="0.6"/>`);
  const fingers = [0, 1, 2, 3].map((i) => {
    const y0 = (-2.6 + i * 1.75) * fl, segs = [4.6, 4.1, 3.7, 3.1].map((l) => l * [0.94, 1.05, 1.0, 0.82][i]), out = [{ x: 9.4 + (i === 1 || i === 2 ? 0.4 : 0), y: y0 }];
    let a = (i - 1.5) * spread * 0.16 * fl;
    segs.forEach((L, j) => { a += curl * (j === 0 ? 0.15 : 0.42) * fl; const p = out[out.length - 1]; out.push({ x: p.x + Math.cos(a) * L, y: p.y + Math.sin(a) * L }); });
    return out;
  });
  const fw = (j) => 1.72 - j * 0.19;
  // fingers: tapered segments, knuckle swellings at every joint
  for (const f of fingers) {
    for (let j = 0; j < f.length - 1; j++) s += `<path d="M${pt(f[j])} L${pt(f[j + 1])}" stroke="${ink}" stroke-width="${n(fw(j) + lw * 2)}" stroke-linecap="round"/>`;
  }
  for (const f of fingers) {
    for (let j = 0; j < f.length - 1; j++) s += `<path d="M${pt(f[j])} L${pt(f[j + 1])}" stroke="${skin}" stroke-width="${n(fw(j))}" stroke-linecap="round"/>`;
    if (!sil) {
      for (let j = 1; j < f.length - 1; j++) { const p = f[j], q = f[j + 1], a = Math.atan2(q.y - p.y, q.x - p.x), nx = -Math.sin(a), ny = Math.cos(a), w2 = fw(j) * 0.4; s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(fw(j) * 0.6)}" fill="${skin}"/><ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(fw(j) * 0.42)}" ry="${n(fw(j) * 0.3)}" transform="rotate(${n(a / RAD)} ${n(p.x)} ${n(p.y)})" fill="${PAL.knuckH}" opacity="0.2"/><path d="M${n(p.x + nx * w2 - Math.cos(a) * 0.2)},${n(p.y + ny * w2 - Math.sin(a) * 0.2)} q${n(Math.cos(a) * 0.4)},${n(Math.sin(a) * 0.4)} ${n(-nx * w2 * 2)},${n(-ny * w2 * 2)}" stroke="${skinS}" stroke-width="0.14" fill="none" opacity="0.35"/>`; }
      const e = f[f.length - 1], p = f[f.length - 2], a = Math.atan2(e.y - p.y, e.x - p.x);
      s += `<ellipse cx="${n(e.x - Math.cos(a) * 0.55)}" cy="${n(e.y - Math.sin(a) * 0.55)}" rx="0.75" ry="0.48" transform="rotate(${n(a / RAD)} ${n(e.x - Math.cos(a) * 0.55)} ${n(e.y - Math.sin(a) * 0.55)})" fill="${press ? "#f4f4f0" : PAL.nailH}" stroke="${INK}" stroke-width="0.15"/>`;
      if (press) s += `<circle cx="${n(e.x - Math.cos(a) * 1.3)}" cy="${n(e.y - Math.sin(a) * 1.3)}" r="0.7" fill="#ffffff" opacity="0.75"/>`;
    }
  }
  if (!sil && !o.arm && o.wrist) s += hachiWrist(skin, ink, lw);
  // the palm: narrow, long; tendons
  s += `<path d="M0,-2.2 C3,-3.2 7,-3.6 9.8,-3.2 C10.6,-1 10.6,2 9.8,${n(3.6 * fl)} C7,${n(4 * fl)} 3,${n(3 * fl)} 0,${n(2 * fl)} Z" fill="${skin}" stroke="${ink}" stroke-width="${lw}"/>`;
  if (!sil) s += [-1.8, 0, 1.8].map((v) => `<path d="M1.4,${n(v * 0.6 * fl)} L8.6,${n(v * 1.2 * fl)}" stroke="${skinS}" stroke-width="0.25" opacity="0.7"/>`).join("") + (press ? `<path d="M2,-1.4 Q6,-2.6 9,-1.6 Q9.6,1.4 8.4,2.6 Q5,3 2,1.6 Z" fill="#f4ebe4" opacity="0.6"/>` : "");
  if (!sil) s += hachiHandJoin(fingers, fl, skin, skinS, lw, k);
  // the thumb: also too long, three segments
  const th = [{ x: 2, y: 2.4 * fl }]; let ta = (55 - curl * 25) * RAD * fl;
  [3.6, 3.2, 2.6].forEach((L) => { const p = th[th.length - 1]; th.push({ x: p.x + Math.cos(ta) * L, y: p.y + Math.sin(ta) * L }); ta -= 0.35 * fl; });
  s += `<path d="M${th.map(pt).join(" L")}" stroke="${ink}" stroke-width="${n(1.7 + lw * 2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${th.map(pt).join(" L")}" stroke="${skin}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return G(`${tl(x, y, o.rot ?? 90)} scale(${k.toFixed(4)})`, s);
}
// the full figure (far away, the board, the scale sheet). feet 0, hem -44, hips -122, shoulders -190, head centre -217, hat -228
export const hachi = (x, y, k, st = {}) => lwk(k, () => hachi_(x, y, k, st));
function hachi_(x, y, k, st = {}) {
  const d = (st.dir ?? 1) < 0 ? -1 : 1, gl = clamp(st.glide || 0), t = st.t || 0, sw = Math.sin((st.sway ?? 0) * TAU) * 1.5, arm = clamp(st.arm || 0), nt = clamp(st.night || 0);
  const Wt = PAL.white, Ws = PAL.whiteS, Wd = PAL.whiteD, skin = PAL.skinH, skinS = PAL.skinHS, hair = PAL.hair, hairL = PAL.hairL;
  let s = "";
  if (nt > 0) s += `<ellipse cx="0" cy="-130" rx="70" ry="150" fill="url(#hshalo)" opacity="${op(nt * 0.7)}"/>`;
  s += `<ellipse cx="0" cy="0" rx="22" ry="3.4" fill="url(#hssoft)"/>`;
  // back hair: one smooth sheet, cut blunt at the elbow
  s += `<path d="M-10.6,-226 C-14.2,-200 -15.2,-172 -14.8,-142 L14.8,-142 C15.2,-172 14.2,-200 10.6,-226 Z" fill="${hair}"/>`;
  // legs + bare feet (pale, very thin)
  for (const g of [-1, 1]) {
    s += bones([{ p: [[g * 4.4, -50], [g * 4, -7]], w: 3.2, c: skin, sh: skinS, lw: 0.9 }]);
    s += `<path d="M${g * 4 - 1.8},-6 Q${g * 4 - 2},-1 ${g * 4 + d * 1},0 L${g * 4 + d * 8.6},-0.2 Q${g * 4 + d * 9.4},-1.6 ${g * 4 + d * 5},-3.4 Q${g * 4 + d * 2},-6.6 ${g * 4 + 1.6},-7 Z" fill="${skin}" ${ik(0.45)}/>`;
  }
  // the dress: bodice + a long A-line skirt to the shins, soft folds, the hem trails when she glides
  const hem = Array.from({ length: 11 }, (_, i) => { const u = i / 10, xx = lerp(-25, 25, u) - d * gl * 7 * (0.5 + u * 0.5) + sw * u, yy = -44 + Math.sin(u * 9 + t * 2) * 1.2 + jit(i * 3.7, 0.6) - gl * (u * d > 0 ? 3 : 0); return { x: xx, y: yy }; });
  const skirt = `M-8,-142 C-12,-110 -20,-80 ${pt(hem[0])} ${hem.slice(1).map((p, i) => `Q${n((hem[i].x + p.x) / 2)},${n(Math.max(hem[i].y, p.y) + 2)} ${pt(p)}`).join(" ")} C20,-80 12,-110 8,-142 Z`;
  s += `<path d="${skirt}" fill="${Wt}" ${ik(0.7)}/>`;
  s += dressFolds(hem, d, gl, sw);
  s += `<path d="M${d * 2},-140 C${d * 8},-110 ${d * 16},-80 ${d * 22},-46 L${d * 25},-46 C${d * 19},-82 ${d * 12},-112 ${d * 8},-142 Z" fill="${Ws}" opacity="0.6"/>`;
  s += `<path d="M-15,-188 Q-10,-186 -6,-189 Q0,-184 6,-189 Q10,-186 15,-188 L11,-160 L8.5,-142 Q0,-139 -8.5,-142 L-11,-160 Z" fill="${Wt}" ${ik(0.7)}/>`;
  s += `<path d="M-8.6,-143 Q0,-140 8.6,-143" stroke="${Wd}" stroke-width="1" fill="none"/><path d="M-9,-170 Q0,-166 9,-170" stroke="${Ws}" stroke-width="0.6" fill="none"/>`;
  s += `<path d="M-6,-189 Q0,-182 6,-189" fill="${skin}" ${ik(0.5)}/><path d="M-4,-187 q2,1 3,0 M1,-187 q2,1 3,0" stroke="${skinS}" stroke-width="0.35" fill="none"/>`;
  // arms: long and thin, hands to the knees; cap sleeves end high on the arm
  const armJ = (g) => {
    if (arm > 0 && g === d) return [[g * 14, -187], [lerp(g * 19, g * 24, arm), lerp(-142, -198, arm)], [lerp(g * 18, g * 30, arm), lerp(-97, -214, arm)]];
    return [[g * 14, -187], [g * 18.5 + sw * 0.3, -142], [g * 17.5 + sw * 0.6, -97]];
  };
  for (const g of [-1, 1]) {
    const A2 = armJ(g);
    s += bones([{ p: A2, w: 3.6, c: skin, sh: skinS, lw: 0.9 }]);
    s += bones([{ p: [A2[0], [lerp(A2[0][0], A2[1][0], 0.2), lerp(A2[0][1], A2[1][1], 0.2)]], w: 6.4, c: Wt, lw: 0.9 }]);
    const a = Math.atan2(A2[2][1] - A2[1][1], A2[2][0] - A2[1][0]) / RAD;
    s += `<g transform="translate(${n(A2[2][0])},${n(A2[2][1])}) rotate(${n(a - 90)})">${hachiHand(0, 0, 1, { rot: 90, curl: arm > 0 && g === d ? 0.75 : 0.25, spread: 0.15, flip: g < 0 ? 1 : 0 })}</g>`;
  }
  // neck + face (in the brim's shadow) + front hair + the hat
  s += `<path d="M-3,-205 L-3.2,-188 L3.2,-188 L3,-205 Z" fill="${skinS}" ${ik(0.5)}/>`;
  s += `<path d="${headPath(0, -217, 7.8, 10.6, 0, 1)}" fill="#14141c"/>`;
  // front hair: two smooth sheets either side of the shaded face, over the shoulders, blunt at the elbow
  s += [-1, 1].map((g) => `<path d="M${g * 9.8},-224 C${g * 10.6},-205 ${g * 11.6},-178 ${g * 12.8},-142 L${g * 6.6},-142 C${g * 6.2},-172 ${g * 5.6},-198 ${g * 4.4},-212 Q${g * 6.4},-219.6 ${g * 9.8},-224 Z" fill="${hair}"/><path d="M${g * 8.6},-214 C${g * 9.2},-196 ${g * 9.8},-172 ${g * 10.4},-146" stroke="${hairL}" stroke-width="0.5" fill="none" opacity="0.7"/>`).join("");
  s += herHairStrands(t);
  s += hat(0, -223, 36, { pitch: st.pitch ?? 0.05, tilt: d * 3, t, shade: 1 });
  const body = gl ? `rotate(${n(d * gl * 3)})` : "";
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)}) ${body}`, s), face: { x, y: y - 217 * k, r: 12 * k }, hat: { x, y: y - 223 * k, w: 36 * k } };
}
// her shadow, frontal, one flat colour, in cm (feet 0): she is 240 cm, the rail (door top) is `rail` cm (180). bend 0: she
// stands and the rail cuts her at the chest. bend 1: she sinks ~45 cm on bent knees, the neck curves sideways, the head
// tilts 45 deg and the frame-0 hat (72 cm brim, crown, ribbon tail) is pressed just under the rail; the hair hangs plumb,
// cut blunt at the elbow. Returns { svg, head } (head centre in cm).
export function hachiShadow(o = {}) {
  const d = clamp(o.bend ?? 1), le = clamp(o.lean || 0), sd = o.side ?? 1, col = o.col || "#2a1a10", rail = o.rail ?? 180, clear = o.clear ?? 3;
  const sm = (a, c, v) => { const u = clamp((v - a) / (c - a)); return u * u * (3 - 2 * u); };
  // the frame-0 sun hat in the head frame: a flat brim ellipse (74 cm) + the low crown
  const HAT = Array.from({ length: 24 }, (_, i) => [37 * Math.cos(i * Math.PI / 12), -4 + 8 * Math.sin(i * Math.PI / 12)]).concat([[-11, -14], [11, -14], [0, -18.5], [-6, -17.5], [6, -17.5]]);
  // the duck, driven from the planted feet up: knees + hips (k1), spine bend + shoulder hunch (k2), neck curl + head tilt (k3)
  const build = (dd, extra) => {
    const k1 = sm(0, 0.5, dd), k2 = sm(0.15, 0.7, dd), k3 = sm(0.35, 0.95, dd), kx = sm(0.25, 1, dd), k4 = sm(0.5, 1, dd);
    // k4 (Sol r2): the last third of the duck hinges hard at the hips: knees go deeper, the spine pitches forward ~20 deg more, the shoulders drop
    const hip = { x: -sd * (2 * k2 + 7 * k4), y: -118 + 34 * k1 + 12 * k4 + extra * kx };
    const sp = sd * (9 * k2 + 6 * le + 20 * k4) * RAD, fs = 1 - 0.28 * k2 - 0.1 * k4, cS = Math.cos(sp), sS = Math.sin(sp);
    const Tq = (x, y) => ({ x: hip.x + x * cS - y * fs * sS, y: hip.y + x * sS + y * fs * cS });
    const shY = -78 - 4 * k2, nbY = -84 + 4 * k2, NB = Tq(0, nbY), nA = sp + sd * 28 * k3 * RAD, NL = 20 - 11 * k3;
    const hc = { x: NB.x + Math.sin(nA) * NL, y: NB.y - Math.cos(nA) * NL }, nc = { x: NB.x + Math.sin(sp) * NL * 0.55, y: NB.y - Math.cos(sp) * NL * 0.55 };
    const ht = sd * 26 * k3 + 0.4 * sp / RAD, cT = Math.cos(ht * RAD), sT = Math.sin(ht * RAD);
    const R = (x, y) => ({ x: hc.x + x * cT - y * sT, y: hc.y + x * sT + y * cT });
    return { k1, k2, k3, hip, Tq, shY, nbY, NB, nc, hc, ht, R };
  };
  const topOf = (B) => Math.min(...HAT.map(([x, y]) => B.R(x, y).y));
  const need = -rail + clear, ex = Math.max(0, need - topOf(build(1, 0)));
  const B = build(d, ex), { k1, k2, hip, Tq, shY, nbY, NB, nc, hc, ht, R } = B;
  let s = "";
  // dress: plumb from the waist, the hem dropping to the floor as the hips go down; ankles + feet below it
  const WL = Tq(-8.5, -24), WR = Tq(8.5, -24), hemY = Math.min(-4, (WL.y + WR.y) / 2 + 126), hx0 = hip.x * 0.5, hw = 17 + 4 * k1;
  for (const g of [-1, 1]) {
    const kx = g * (7 + 8 * k1);
    s += `<path d="M${g * 2.6},0 Q${n(kx - g * 2)},${n(hemY * 0.5)} ${n(g * 3.6)},${n(hemY)} L${n(g * 7.4)},${n(hemY)} Q${n(kx + g * 2)},${n(hemY * 0.5)} ${g * 5.6},0 Z" fill="${col}"/><path d="M${g * 1.6},0.8 Q${g * 1.4},-2.4 ${g * 4.2},-2.4 Q${g * 7.4},-2.4 ${g * 7.8},0.8 Z" fill="${col}"/>`;
  }
  s += `<path d="M${pt(WL)} C${n(WL.x - 3)},${n(lerp(WL.y, hemY, 0.4))} ${n(hx0 - hw + 3)},${n(lerp(WL.y, hemY, 0.75))} ${n(hx0 - hw)},${n(hemY)} Q${n(hx0)},${n(hemY + 2.5)} ${n(hx0 + hw)},${n(hemY)} C${n(hx0 + hw - 3)},${n(lerp(WR.y, hemY, 0.75))} ${n(WR.x + 3)},${n(lerp(WR.y, hemY, 0.4))} ${pt(WR)} Z" fill="${col}"/>`;
  // bodice: one smooth contour, the shoulders hunched up round the sinking neck
  const P2 = (x, y) => pt(Tq(x, y));
  s += `<path d="M${P2(-8.5, -24)} Q${P2(-12.5, -40)} ${P2(-13, -56)} L${P2(-16.5, shY + 3)} C${P2(-15.5, shY - 3)} ${P2(-8, nbY - 1.5)} ${P2(0, nbY - 1.5)} C${P2(8, nbY - 1.5)} ${P2(15.5, shY - 3)} ${P2(16.5, shY + 3)} L${P2(13, -56)} Q${P2(12.5, -40)} ${P2(8.5, -24)} Z" fill="${col}"/>`;
  // arms hang plumb from the shoulders, one stroke into each hand (wrist joined); the reach arm drifts toward the gap
  for (const g of [-1, 1]) {
    const reach = g === sd ? le : 0, S = Tq(g * 14.5, shY + 4), L = Math.min(92, -28 - S.y);
    const E = { x: S.x + g * (4 + 2 * k1), y: S.y + L * 0.5 }, Wr = { x: S.x + g * (6 + 2 * k1 + reach * 7), y: S.y + L - reach * 5 };
    s += `<path d="M${pt(S)} Q${pt(E)} ${pt(Wr)}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const a = Math.atan2(Wr.y - E.y, Wr.x - E.x) / RAD, wd = { x: Wr.x - Math.cos(a * RAD) * 3, y: Wr.y - Math.sin(a * RAD) * 3 };
    s += `<circle cx="${n(Wr.x)}" cy="${n(Wr.y)}" r="3.4" fill="${col}"/><path d="M${pt(wd)} L${n(Wr.x + Math.cos(a * RAD) * 5)},${n(Wr.y + Math.sin(a * RAD) * 5)}" stroke="${col}" stroke-width="6.4" stroke-linecap="round"/>` + hachiHand(Wr.x, Wr.y, 1, { rot: a, curl: 0.2 + reach * 0.2, spread: 0.3, sil: col, flip: g < 0 ? 1 : 0, arm: 8 });
  }
  // the neck: one thick curve from between the shoulders into the head
  const hb = R(0, 7);
  s += `<path d="M${n(NB.x)},${n(NB.y + 5)} Q${pt(nc)} ${pt(hb)}" stroke="${col}" stroke-width="8.5" fill="none" stroke-linecap="round"/>`;
  // hair: plumb from the head, narrowing into three soft points just past the shoulders
  const sides = [-8.5, 8.5].map((x) => R(x, 1)), xL = Math.min(...sides.map((p) => p.x)), xR = Math.max(...sides.map((p) => p.x)), cut = Math.max(Tq(0, shY).y + 34, hc.y + 26), wv = xR - xL;
  s += `<path d="M${n(xL)},${n(hc.y - 2)} C${n(xL - 1)},${n(lerp(hc.y, cut, 0.5))} ${n(xL + wv * 0.05)},${n(cut - 8)} ${n(xL + wv * 0.12)},${n(cut)} L${n(xL + wv * 0.3)},${n(cut - 5)} L${n(xL + wv * 0.5)},${n(cut + 1.5)} L${n(xL + wv * 0.7)},${n(cut - 5)} L${n(xL + wv * 0.88)},${n(cut)} C${n(xR - wv * 0.05)},${n(cut - 8)} ${n(xR + 1)},${n(lerp(hc.y, cut, 0.5))} ${n(xR)},${n(hc.y - 2)} Z" fill="${col}"/>`;
  // head + hat, tilted together: brim a flat ellipse, the crown, the ribbon bow at the back
  s += G(tl(hc.x, hc.y, ht), `<ellipse cx="0" cy="1" rx="8" ry="10" fill="${col}"/><ellipse cx="0" cy="-4" rx="37" ry="8" fill="${col}"/><path d="M-12.5,-6 C-13,-12 -9,-18.5 0,-18.5 C9,-18.5 13,-12 12.5,-6 Z" fill="${col}"/><path d="M${n(-11.8 * sd)},-8.5 q${n(-5 * sd)},-4.5 ${n(-8 * sd)},-1 q${n(3 * sd)},3.4 ${n(8 * sd)},1.2 Z M${n(-12.2 * sd)},-8 q${n(-6 * sd)},5 ${n(-9 * sd)},10 l${n(1.6 * sd)},0.4 q${n(1.2 * sd)},-4.2 ${n(3.4 * sd)},-7.6 Z" fill="${col}"/>`);
  const hp = HAT.map(([x, y]) => R(x, y)), hat = { x0: Math.min(...hp.map((p) => p.x)), x1: Math.max(...hp.map((p) => p.x)), y0: Math.min(...hp.map((p) => p.y)), y1: Math.max(...hp.map((p) => p.y)) };
  hat.cx = (hat.x0 + hat.x1) / 2;
  return { svg: s, head: { x: hc.x, y: hc.y }, hat, hip: { ...hip }, tilt: ht };
}
// where to plant her feet so the fully ducked hat sits centred on a panel: feet x (cm, relative to the panel centre)
export const shadowPlant = (o = {}) => -0.5 * hachiShadow({ bend: 1, lean: 0.3, rail: o.rail, side: o.side }).hat.cx;
// cast a hachiShadow onto paper/glass at (x = feet, y = floor) with k px per cm: a soft penumbra + a firmer core,
// the blur measured in cm so the focus matches from the wide to the close-up
export function castShadow(hs, x, y, k, a = 1) {
  return `<g opacity="${op(0.5 * a)}">${G(`${tl(x, y)} scale(${k.toFixed(4)})`, `<g filter="url(#hsSB2)">${hs.svg}</g>`)}</g><g opacity="${op(0.88 * a)}">${G(`${tl(x, y)} scale(${k.toFixed(4)})`, `<g filter="url(#hsSB1)">${hs.svg}</g>`)}</g>`;
}

// ---------------------------------------------------------------- SET PARTS
const Pq = (P, a) => a.map((p) => P(p[0], p[1], p[2]));
// summer cumulus: shade layer, body, sunlit tops, a flat base
function cloud(x, y, w, seed, o = {}) {
  const c = o.c || "#e6eaea", sh = o.sh || "#b5c4d2", hi = o.hi || "#f0f1ec";
  const puffs = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return { x: x + (u - 0.5) * w * 0.86 + jit(seed + i, w * 0.04), y: y - Math.sin(u * Math.PI) * w * 0.24 - hash(seed + i * 3) * w * 0.08, r: w * (0.1 + Math.sin(u * Math.PI) * 0.11 + hash(seed + i * 5) * 0.05) }; });
  if (o.tower) puffs.push(...[0.3, 0.5, 0.7].map((u, i) => ({ x: x + (u - 0.5) * w * 0.4, y: y - w * (0.42 + i % 2 * 0.06), r: w * 0.14 })), { x: x, y: y - w * 0.58, r: w * 0.12 });
  let s = puffs.map((p, i) => cut(p.x, p.y + p.r * 0.1, p.r, p.r * 0.9, seed + i * 7, sh)).join("");
  s += puffs.map((p, i) => cut(p.x - p.r * 0.1, p.y - p.r * 0.1, p.r * 0.9, p.r * 0.8, seed + i * 7 + 1, c)).join("");
  s += puffs.filter((_, i) => i % 2 === 0).map((p, i) => cut(p.x - p.r * 0.28, p.y - p.r * 0.36, p.r * 0.45, p.r * 0.34, seed + i * 11, hi, `opacity="0.85"`)).join("");
  s += `<path d="M${n(x - w * 0.48)},${n(y + w * 0.04)} Q${n(x)},${n(y + w * 0.1)} ${n(x + w * 0.48)},${n(y + w * 0.04)} Q${n(x)},${n(y + w * 0.14)} ${n(x - w * 0.48)},${n(y + w * 0.04)} Z" fill="${sh}" opacity="0.9"/>`;
  return s;
}
// a mountain ridge from x0 to x1 (screen), base yb, height amp, filled down to `bot`
function ridge(x0, x1, yb, amp, seed, fill, bot, extra = "", freq = 0.006) {
  const p = [];
  for (let x = x0; x <= x1 + 1; x += 14) p.push({ x, y: yb - amp * (0.55 + 0.45 * noise1(x * freq, seed)) });
  return `<path d="M${n(x0)},${n(bot)} L${p.map(pt).join(" L")} L${n(x1)},${n(bot)} Z" fill="${fill}" ${extra}/>`;
}
// cedar spires standing on a ridge line
function spires(x0, x1, yb, amp, seed, fill, h, step = 16, freq = 0.006) {
  let d = "";
  for (let x = x0, i = 0; x <= x1; x += step * (0.7 + hash(seed + i) * 0.6), i++) { const y = yb - amp * (0.55 + 0.45 * noise1(x * freq, seed)) + 4, hh = h * (0.6 + hash(seed + i * 3) * 0.7), w = hh * 0.32; d += `M${n(x - w)},${n(y)} L${n(x - w * 0.3)},${n(y - hh * 0.6)} L${n(x)},${n(y - hh)} L${n(x + w * 0.3)},${n(y - hh * 0.6)} L${n(x + w)},${n(y)} Z `; }
  return `<path d="${d}" fill="${fill}"/>`;
}
// a Japanese cedar (sugi): straight trunk, layered drooping tiers, sunlit left edges
function cedarTree(x, y, h, seed, C = {}, night = 0) {
  const dk = tone(C.d || PAL.cedar, night), md = tone(C.m || PAL.cedarM, night), lt = tone(C.l || PAL.cedarL, night), tr = tone("#5a3a26", night);
  let s = `<path d="M${n(x - h * 0.018)},${n(y)} L${n(x - h * 0.008)},${n(y - h)} L${n(x + h * 0.008)},${n(y - h)} L${n(x + h * 0.018)},${n(y)} Z" fill="${tr}"/>`;
  for (let j = 0; j < 9; j++) { const u = j / 8, yy = y - h + u * h * 0.78, w = h * (0.035 + u * 0.13); s += spiky(x + jit(seed + j, w * 0.15), yy + w * 0.2, w, seed + j * 5, dk, "", 11, 0.42); }
  for (let j = 0; j < 9; j++) { const u = j / 8, yy = y - h + u * h * 0.78, w = h * (0.035 + u * 0.13); s += spiky(x - w * 0.25 + jit(seed + j, w * 0.15), yy, w * 0.7, seed + j * 5 + 2, md, "", 10, 0.38); if (u > 0.15) s += spiky(x - w * 0.5, yy - w * 0.08, w * 0.32, seed + j * 9, lt, `opacity="0.85"`, 8, 0.4); }
  return s;
}
// one hedge clump: dark body, mid sprays, a sunlit patch, needle strokes
function clump(x, y, r, seed, C, lit = 1) {
  let s = spiky(x + r * 0.08, y + r * 0.14, r * 1.05, seed, C.d, "", 13, 0.8);
  s += spiky(x - r * 0.06, y - r * 0.06, r * 0.85, seed + 1, C.m, "", 12, 0.78);
  if (lit > 0.05) { s += spiky(x - r * 0.28, y - r * 0.34, r * 0.46, seed + 2, C.l, `opacity="${op(0.5 + lit * 0.5)}"`, 9, 0.7); s += [0, 1, 2].map((i) => { const a = -2.2 + i * 0.5 + jit(seed + i, 0.2); return `<path d="M${n(x - r * 0.3 + Math.cos(a) * r * 0.2)},${n(y - r * 0.3 + Math.sin(a) * r * 0.2)} l${n(Math.cos(a) * r * 0.45)},${n(Math.sin(a) * r * 0.45)}" stroke="${C.h}" stroke-width="${n(Math.max(0.6, r * 0.05))}" stroke-linecap="round" opacity="${op(lit * 0.8)}"/>`; }).join(""); }
  s += leafCluster(x - r * 0.1, y - r * 0.15, r * 0.85, seed + 101, C, lit);
  return s;
}
const hedgeCols = (night, rain = 0) => { const f = (c) => tint(tone(c, night), "#9aa6b0", rain * 0.5); return { base: f("#10241a"), d: f(PAL.cedar), m: f(PAL.cedarM), l: f(PAL.cedarL), h: f(PAL.cedarHi) }; };
// a trimmed hedge face (frontal): x0..x1, top line y0 (wobbly), down to y1
function hedgeFace(x0, x1, y0, y1, o = {}) {
  const C = hedgeCols(o.night || 0, o.rain || 0), r = o.r || 38, seed = o.seed || 7, topY = (x) => y0 + noise1(x * 0.012, seed) * r * 0.25;
  const tp = []; for (let x = x0; x <= x1 + 1; x += 12) tp.push({ x, y: topY(x) });
  let s = `<path d="M${n(x0)},${n(y1)} L${tp.map(pt).join(" L")} L${n(x1)},${n(y1)} Z" fill="${C.base}"/>`;
  const rows = Math.ceil((y1 - y0) / (r * 0.72));
  for (let j = rows; j >= 0; j--) for (let x = x0 - r * 0.5, i = 0; x < x1 + r; x += r * 0.95, i++) {
    const yy = y0 + j * r * 0.72 + jit(seed + i * 13 + j * 7, r * 0.18) + r * 0.32, xx = x + jit(seed + i * 5 + j * 11, r * 0.25) + (j % 2) * r * 0.45;
    if (yy - r * 0.4 < topY(xx)) continue;
    const lit = j === 0 ? 1 : Math.max(0, 0.55 - j * 0.07);
    s += clump(xx, yy, r * (0.9 + hash(seed + i + j * 3) * 0.25), seed + i * 17 + j * 3, C, lit * (o.light ?? 1));
  }
  s += tp.filter((_, i) => i % 2 === 0).map((p, i) => spiky(p.x, p.y + r * 0.22, r * 0.5, seed + i * 23, C.l, `opacity="${op(0.9 * (o.light ?? 1))}"`, 9, 0.6)).join("");
  s += `<path d="M${n(x0)},${n(y1 - r)} L${n(x1)},${n(y1 - r)} L${n(x1)},${n(y1)} L${n(x0)},${n(y1)} Z" fill="#000" opacity="0.25"/>`;
  return s;
}
// the utility pole: concrete, cross-arm, insulators, a transformer can (s = px per metre)
function pole(x, yb, s, night = 0, tf = 0) {
  const c = tone("#9c9a92", night), cS = tone("#6e6c66", night), h = 9 * s, w = 0.16 * s;
  let o = `<path d="M${n(x - w * 0.6)},${n(yb)} L${n(x - w * 0.4)},${n(yb - h)} L${n(x + w * 0.4)},${n(yb - h)} L${n(x + w * 0.6)},${n(yb)} Z" fill="${c}" ${ik(Math.max(0.5, s * 0.02))}/><path d="M${n(x + w * 0.1)},${n(yb)} L${n(x + w * 0.15)},${n(yb - h)} L${n(x + w * 0.4)},${n(yb - h)} L${n(x + w * 0.6)},${n(yb)} Z" fill="${cS}"/>`;
  o += rect(x - 0.9 * s, yb - h + 0.5 * s, 1.8 * s, 0.1 * s, tone("#5a5a56", night)) + [-0.75, -0.25, 0.25, 0.75].map((u) => `<rect x="${n(x + u * s - 0.05 * s)}" y="${n(yb - h + 0.36 * s)}" width="${n(0.1 * s)}" height="${n(0.16 * s)}" fill="${tone("#d8d4c8", night)}"/>`).join("");
  if (tf) o += `<rect x="${n(x - 0.62 * s)}" y="${n(yb - h + 1.6 * s)}" width="${n(0.44 * s)}" height="${n(0.8 * s)}" rx="${n(0.08 * s)}" fill="${tone("#8a8e88", night)}" ${ik(Math.max(0.4, s * 0.015))}/>`;
  for (let i = 0; i < 6; i++) o += `<path d="M${n(x - w * 0.5)},${n(yb - 1.8 * s - i * 0.45 * s)} l${n(w)},0" stroke="${cS}" stroke-width="${n(Math.max(0.4, s * 0.02))}"/>`;
  o += poleDetail(x, yb, s, night);
  return o;
}
// the farmhouse (minka) from the front: stone footing, dark posts, white plaster, engawa, a heavy tiled hip-gable roof
function minka(x, yb, s, night = 0, o = {}) {
  const C = T({ wall: PAL.plaster, wallS: PAL.plasterS, post: "#4a3424", tile: PAL.tile, tileS: PAL.tileS, tileL: PAL.tileL, stone: "#9a968a", glass: "#7da2b8", wood: PAL.wood, woodS: PAL.woodS }, night);
  const w = 11 * s, hw = 3 * s, L = x - w / 2, lw = Math.max(0.5, s * 0.03);
  let q = rect(L - 0.3 * s, yb - 0.5 * s, w + 0.6 * s, 0.5 * s, C.stone, ik(lw));
  q += rect(L, yb - hw - 0.5 * s, w, hw, C.wall, ik(lw));
  for (let i = 0; i <= 8; i++) q += rect(L + i * w / 8 - 0.1 * s, yb - hw - 0.5 * s, 0.2 * s, hw, C.post);
  q += rect(L, yb - 0.5 * s - hw * 0.55, w, 0.14 * s, C.post);
  for (let i = 1; i < 7; i++) { const gx = L + i * w / 8 + 0.15 * s; q += rect(gx, yb - 0.5 * s - hw * 0.5, w / 8 - 0.3 * s, hw * 0.5, C.glass, ik(lw * 0.6)) + `<path d="M${n(gx + 0.1 * s)},${n(yb - 0.5 * s - hw * 0.45)} l${n(0.5 * s)},${n(hw * 0.4)}" stroke="#e8f0f2" stroke-width="${n(s * 0.06)}" opacity="0.5"/>`; }
  q += rect(L - 0.2 * s, yb - 0.62 * s, w + 0.4 * s, 0.14 * s, C.woodS);
  // lower eave
  q += `<path d="M${n(L - 1.2 * s)},${n(yb - hw - 0.3 * s)} L${n(L + w + 1.2 * s)},${n(yb - hw - 0.3 * s)} L${n(L + w + 0.4 * s)},${n(yb - hw - 1.0 * s)} L${n(L - 0.4 * s)},${n(yb - hw - 1.0 * s)} Z" fill="${C.tile}" ${ik(lw)}/>`;
  // the big roof: hip below, gable above
  const ry0 = yb - hw - 0.9 * s, ry1 = ry0 - 3.6 * s;
  q += `<path d="M${n(L - 1.6 * s)},${n(ry0)} L${n(L + w + 1.6 * s)},${n(ry0)} L${n(L + w - 1.4 * s)},${n(ry1)} L${n(L + 1.4 * s)},${n(ry1)} Z" fill="${C.tile}" ${ik(lw)}/>`;
  for (let i = 1; i < 9; i++) { const v = i / 9, y2 = lerp(ry0, ry1, v); q += `<path d="M${n(lerp(L - 1.6 * s, L + 1.4 * s, v))},${n(y2)} L${n(lerp(L + w + 1.6 * s, L + w - 1.4 * s, v))},${n(y2)}" stroke="${C.tileS}" stroke-width="${n(s * 0.06)}"/>`; }
  for (let i = 0; i < 26; i++) { const u = i / 25, xb = lerp(L - 1.2 * s, L + w + 1.2 * s, u), xt = lerp(L + 1.6 * s, L + w - 1.6 * s, u); q += `<path d="M${n(xb)},${n(ry0)} L${n(xt)},${n(ry1)}" stroke="${C.tileL}" stroke-width="${n(s * 0.03)}" opacity="0.5"/>`; }
  q += `<path d="M${n(x - 2.8 * s)},${n(ry1)} L${n(x)},${n(ry1 - 2 * s)} L${n(x + 2.8 * s)},${n(ry1)} Z" fill="${C.wall}" ${ik(lw)}/><path d="M${n(x - 2 * s)},${n(ry1 - 0.2 * s)} L${n(x)},${n(ry1 - 1.5 * s)} L${n(x + 2 * s)},${n(ry1 - 0.2 * s)}" stroke="${C.post}" stroke-width="${n(s * 0.12)}" fill="none"/>`;
  q += `<path d="M${n(L + 1.1 * s)},${n(ry1 + 0.1 * s)} L${n(x - 3.2 * s)},${n(ry1 + 0.1 * s)} L${n(x)},${n(ry1 - 2.3 * s)} L${n(x + 3.2 * s)},${n(ry1 + 0.1 * s)} L${n(L + w - 1.1 * s)},${n(ry1 + 0.1 * s)}" stroke="${C.tileS}" stroke-width="${n(s * 0.28)}" fill="none" stroke-linejoin="round"/>`;
  q += `<path d="M${n(x - 3.3 * s)},${n(ry1 + 0.2 * s)} q${n(-0.3 * s)},${n(-0.5 * s)} ${n(-0.1 * s)},${n(-0.8 * s)} M${n(x + 3.3 * s)},${n(ry1 + 0.2 * s)} q${n(0.3 * s)},${n(-0.5 * s)} ${n(0.1 * s)},${n(-0.8 * s)}" stroke="${C.tileS}" stroke-width="${n(s * 0.3)}" fill="none" stroke-linecap="round"/>`;
  if (o.kura) { const kx = x + w / 2 + 2.6 * s, kw = 3.6 * s, kh = 4.4 * s; q += rect(kx, yb - kh, kw, kh, C.wall, ik(lw)) + rect(kx, yb - kh * 0.3, kw, kh * 0.3, tone("#3a3a40", night)) + `<path d="M${n(kx - 0.5 * s)},${n(yb - kh)} L${n(kx + kw / 2)},${n(yb - kh - 1.4 * s)} L${n(kx + kw + 0.5 * s)},${n(yb - kh)} Z" fill="${C.tile}" ${ik(lw)}/>` + rect(kx + kw * 0.38, yb - kh * 0.7, kw * 0.24, kh * 0.22, tone("#2c2c30", night)); }
  q += minkaDetail(x, yb, s, night);
  return q;
}
// a field of rice in perspective (quad corners in world X, Z on the ground), rows along Z
function riceField(P, X0, X1, Z0, Z1, seed, night = 0, o = {}) {
  const g = (Y) => Y ?? o.y ?? 0, a = P(X0, g(), Z0), b = P(X1, g(), Z0), c = P(X1, g(), Z1), d = P(X0, g(), Z1);
  const base = tone(mix(PAL.jade, PAL.jadeS, hash(seed) * 0.5), night), row = tone(PAL.jadeS, night), hi = tone(PAL.jadeL, night);
  let s = poly([a, b, c, d], base);
  const rows = Math.max(4, Math.round((X1 - X0) / 0.6));
  for (let i = 1; i < rows; i++) { const u = i / rows, p = P(lerp(X0, X1, u), g(), Z0), q = P(lerp(X0, X1, u), g(), Z1); s += `<path d="M${pt(p)} L${pt(q)}" stroke="${i % 3 ? row : hi}" stroke-width="${n(Math.max(0.5, p.s * 0.09))}" opacity="0.55"/>`; }
  if (o.water) for (let i = 0; i < 6; i++) { const p = P(lerp(X0, X1, hash(seed + i * 3)), g(), lerp(Z0, Z1, hash(seed + i * 7))); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.8)}" ry="${n(p.s * 0.08)}" fill="${tone(PAL.water, night)}" opacity="0.5"/>`; }
  if (o.tufts && a.s > 25) for (let i = 0; i < o.tufts; i++) { const X = lerp(X0, X1, hash(seed + i * 1.3)), Z = lerp(Z0, Z0 + (Z1 - Z0) * 0.4, hash(seed + i * 2.9)), p = P(X, g(), Z), h2 = p.s * 0.55; s += [-0.5, -0.15, 0.2, 0.5].map((k, j) => `<path d="M${n(p.x)},${n(p.y)} q${n(k * h2 * 0.3)},${n(-h2 * 0.5)} ${n(k * h2 * 0.8)},${n(-h2 * (0.9 + j % 2 * 0.2))}" stroke="${j % 2 ? hi : row}" stroke-width="${n(Math.max(0.6, p.s * 0.025))}" fill="none" stroke-linecap="round"/>`).join(""); }
  s += riceDetail(P, X0, X1, Z0, Z1, g(), seed, night, rows);
  return s;
}
function grassTufts(pts, h, col, col2, seed) {
  return pts.map((p, i) => [-0.6, -0.2, 0.15, 0.55].map((k, j) => `<path d="M${n(p.x)},${n(p.y)} q${n(k * h * 0.3)},${n(-h * 0.55)} ${n(k * h * 0.7 + jit(seed + i * 4 + j, h * 0.1))},${n(-h * (0.8 + hash(seed + i + j) * 0.4))}" stroke="${j % 2 ? col2 : col}" stroke-width="${n(Math.max(0.6, h * 0.06))}" fill="none" stroke-linecap="round"/>`).join("")).join("");
}
// hydrangea (ajisai): leaf mass + blue/violet flower heads
function hydrangea(x, y, r, seed, night = 0) {
  let s = cut(x, y, r * 1.2, r * 0.8, seed, tone("#2f5a34", night)) + cut(x - r * 0.4, y - r * 0.2, r * 0.6, r * 0.4, seed + 1, tone("#457a44", night));
  for (let i = 0; i < 4; i++) { const fx = x + jit(seed + i * 3, r * 0.8), fy = y - r * 0.3 + jit(seed + i * 5, r * 0.3), fc = tone(["#6f86c8", "#8f7cc0", "#7aa0d8", "#9a8ad0"][i], night); s += cut(fx, fy, r * 0.38, r * 0.32, seed + i * 9, fc, ik(Math.max(0.4, r * 0.02))) + Array.from({ length: 7 }, (_, j) => `<circle cx="${n(fx + jit(seed + i * 11 + j, r * 0.26))}" cy="${n(fy + jit(seed + i * 13 + j, r * 0.2))}" r="${n(r * 0.05)}" fill="${tone("#e4e8f6", night)}" opacity="0.7"/>`).join(""); }
  return s;
}
// a stone lantern (toro)
function toro(x, yb, s, night = 0) {
  const c = tone("#8e8c84", night), cS = tone("#67655e", night), cL = tone("#b4b2a8", night), m = tone("#5e7a42", night), lw = Math.max(0.5, s * 0.025);
  let o = rect(x - 0.22 * s, yb - 0.15 * s, 0.44 * s, 0.15 * s, cS, ik(lw)) + rect(x - 0.08 * s, yb - 0.75 * s, 0.16 * s, 0.6 * s, c, ik(lw));
  o += `<path d="M${n(x - 0.25 * s)},${n(yb - 0.75 * s)} L${n(x + 0.25 * s)},${n(yb - 0.75 * s)} L${n(x + 0.2 * s)},${n(yb - 0.88 * s)} L${n(x - 0.2 * s)},${n(yb - 0.88 * s)} Z" fill="${c}" ${ik(lw)}/>` + rect(x - 0.17 * s, yb - 1.16 * s, 0.34 * s, 0.28 * s, c, ik(lw)) + rect(x - 0.08 * s, yb - 1.1 * s, 0.16 * s, 0.14 * s, tone("#2a2620", night));
  o += `<path d="M${n(x - 0.36 * s)},${n(yb - 1.16 * s)} Q${n(x)},${n(yb - 1.24 * s)} ${n(x + 0.36 * s)},${n(yb - 1.16 * s)} L${n(x + 0.1 * s)},${n(yb - 1.4 * s)} L${n(x - 0.1 * s)},${n(yb - 1.4 * s)} Z" fill="${c}" ${ik(lw)}/><circle cx="${n(x)}" cy="${n(yb - 1.46 * s)}" r="${n(0.07 * s)}" fill="${c}" ${ik(lw)}/>`;
  o += `<path d="M${n(x - 0.3 * s)},${n(yb - 1.18 * s)} Q${n(x - 0.1 * s)},${n(yb - 1.22 * s)} ${n(x + 0.05 * s)},${n(yb - 1.2 * s)}" stroke="${m}" stroke-width="${n(s * 0.04)}" opacity="0.8"/>` + `<path d="M${n(x - 0.06 * s)},${n(yb - 0.7 * s)} l0,${n(0.5 * s)}" stroke="${cL}" stroke-width="${n(s * 0.03)}" opacity="0.6"/>`;
  return o;
}
// the fūrin wind chime: glass bell with a painted goldfish, clapper, a blank paper strip (no lettering)
function furin(x, y, s, t, night = 0) {
  const sw = Math.sin(t * 1.7) * 6;
  let o = `<path d="M${n(x)},${n(y)} L${n(x)},${n(y + 0.08 * s)}" stroke="${tone("#3a2a1a", night)}" stroke-width="${n(s * 0.006)}"/>`;
  const b = `<path d="M${n(-0.05 * s)},${n(0.13 * s)} C${n(-0.05 * s)},${n(0.07 * s)} ${n(0.05 * s)},${n(0.07 * s)} ${n(0.05 * s)},${n(0.13 * s)} Z" fill="${tone("#d6ecf2", night)}" opacity="0.75" ${ik(Math.max(0.4, s * 0.003))}/><path d="M${n(-0.03 * s)},${n(0.115 * s)} q${n(0.02 * s)},${n(-0.015 * s)} ${n(0.035 * s)},${n(0.003 * s)} q${n(-0.01 * s)},${n(0.012 * s)} ${n(-0.035 * s)},${n(-0.003 * s)} Z" fill="${tone("#d8402e", night)}"/><path d="M0,${n(0.12 * s)} L0,${n(0.2 * s)}" stroke="${tone("#a08040", night)}" stroke-width="${n(s * 0.003)}"/>`;
  const strip = `<path d="M${n(-0.018 * s)},${n(0.2 * s)} L${n(0.018 * s)},${n(0.2 * s)} L${n(0.02 * s)},${n(0.33 * s)} L${n(-0.016 * s)},${n(0.33 * s)} Z" fill="${tone("#bcd8ec", night)}" ${ik(Math.max(0.4, s * 0.002))}/><path d="M${n(-0.012 * s)},${n(0.29 * s)} q${n(0.012 * s)},${n(-0.008 * s)} ${n(0.025 * s)},0" stroke="${tone("#6a90c0", night)}" stroke-width="${n(s * 0.003)}" fill="none"/>`;
  return o + G(`${tl(x, y + 0.08 * s, sw * 0.4)}`, b + G(`rotate(${n(sw)} 0 ${n(0.2 * s)})`, strip));
}
// the salt cone (morishio) on a small dish; black 0..1: it darkens from the base and the side facing the danger
function saltCone(x, y, r, black = 0, seed = 1, night = 0) {
  const bk = clamp(black), c = tone(mix(PAL.salt, PAL.saltB, bk * 0.92), night * 0.8), cS = tone(mix(PAL.saltS, "#100d0c", bk), night * 0.8), lw = Math.max(0.5, r * 0.04);
  let s = `<ellipse cx="${n(x)}" cy="${n(y + r * 0.05)}" rx="${n(r * 1.5)}" ry="${n(r * 0.42)}" fill="${tone("#e4ddd0", night * 0.85)}" ${ik(lw)}/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.25)}" ry="${n(r * 0.3)}" fill="${tone("#cfc6b6", night * 0.85)}"/>`;
  s += `<path d="M${n(x - r)},${n(y)} Q${n(x - r * 0.5)},${n(y - r * 0.9)} ${n(x - r * 0.08)},${n(y - r * 1.55)} Q${n(x)},${n(y - r * 1.62)} ${n(x + r * 0.08)},${n(y - r * 1.55)} Q${n(x + r * 0.5)},${n(y - r * 0.9)} ${n(x + r)},${n(y)} Q${n(x)},${n(y + r * 0.22)} ${n(x - r)},${n(y)} Z" fill="${c}" ${ik(lw)}/>`;
  s += `<path d="M${n(x + r * 0.2)},${n(y - r * 1.3)} Q${n(x + r * 0.55)},${n(y - r * 0.6)} ${n(x + r * 0.85)},${n(y - r * 0.04)} L${n(x + r)},${n(y)} Q${n(x + r * 0.5)},${n(y - r * 0.9)} ${n(x + r * 0.08)},${n(y - r * 1.55)} Z" fill="${cS}" opacity="0.7"/>`;
  for (let i = 0; i < 16; i++) { const u = hash(seed + i * 3.1), v = hash(seed + i * 7.3), px = x + (u - 0.5) * r * 1.6 * (1 - v * 0.8), py = y - v * r * 1.4; s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.035)}" fill="${bk > 0.5 ? tone("#e8e4da", night) : tone("#ffffff", night * 0.6)}" opacity="${op(bk > 0.5 ? 0.5 * (1 - bk) + 0.15 : 0.8)}"/>`; }
  if (bk > 0) for (let i = 0; i < 12; i++) { const px = x + jit(seed + i * 9.1, r * 0.9), py = y - hash(seed + i * 4.4) * r * 0.5 * (1 + bk); s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.05)}" fill="#0c0a0a" opacity="${op(bk)}"/>`; }
  return s;
}
// a paper charm (ofuda): abstract brush marks + a red seal; nothing readable
function ofuda(x, y, w, h, rot, seed, night = 0) {
  // a paper charm with pictures only: a red sun, a black twin-peak mountain, a scalloped wave band (no strokes that read as letters)
  const p = tone("#efe5c8", night * 0.8), ink2 = tone("#1c1614", night * 0.3), red = tone("#c23a2e", night * 0.7), blu = tone("#3a5a8a", night * 0.5);
  let s = rect(-w / 2, -h / 2, w, h, p, ik(Math.max(0.5, w * 0.02))) + rect(-w / 2 + w * 0.08, -h / 2 + w * 0.08, w * 0.84, h - w * 0.16, "none", `stroke="${red}" stroke-width="${n(w * 0.025)}"`);
  s += `<circle cx="${n(jit(seed, w * 0.04))}" cy="${n(-h * 0.26)}" r="${n(w * 0.2)}" fill="${red}"/>`;
  s += `<path d="M${n(-w * 0.32)},${n(h * 0.12)} L${n(-w * 0.12)},${n(-h * 0.08)} L${n(0)},${n(h * 0.02)} L${n(w * 0.12)},${n(-h * 0.12)} L${n(w * 0.32)},${n(h * 0.12)} Z" fill="${ink2}"/>`;
  s += `<path d="M${n(-w * 0.32)},${n(h * 0.3)} ${[0, 1, 2, 3].map((i) => `Q${n(-w * 0.24 + i * w * 0.16)},${n(h * 0.22)} ${n(-w * 0.16 + i * w * 0.16)},${n(h * 0.3)}`).join(" ")} L${n(w * 0.32)},${n(h * 0.36)} L${n(-w * 0.32)},${n(h * 0.36)} Z" fill="${blu}"/>`;
  return G(tl(x, y, rot), s);
}
// a small wooden seated Buddha on a lotus base with a flame halo (s px per cm, 22 cm tall)
function buddha(x, y, s, night = 0, glow = 0) {
  const w = tone("#8a5a32", night * 0.85), wS = tone("#5e3a1e", night * 0.85), wL = tone("#b88450", night * 0.85), gold = tone("#c8a050", night * 0.7);
  let o = `<path d="M-10,-4 Q0,-10 10,-4 L9,0 L-9,0 Z" fill="${wS}" ${ik(0.5)}/>` + [-7, -3.5, 0, 3.5, 7].map((px) => `<path d="M${px - 2.2},-4.4 Q${px},-8 ${px + 2.2},-4.4" fill="${w}" ${ik(0.35)}/>`).join("");
  o += `<path d="M-6,-23 C-11,-31 -9,-44 0,-46 C9,-44 11,-31 6,-23 Z" fill="${gold}" opacity="0.8" ${ik(0.4)}/><path d="M-4.6,-25 C-8,-31 -7,-41 0,-42.4 C7,-41 8,-31 4.6,-25 Z" fill="${wS}"/>`;
  o += `<path d="M-8.4,-6 Q-9,-13 -5,-18 L5,-18 Q9,-13 8.4,-6 Q0,-4 -8.4,-6 Z" fill="${w}" ${ik(0.45)}/><path d="M-4,-17 Q-1,-11 3,-7 M4,-17 Q5,-12 6.6,-8" stroke="${wS}" stroke-width="0.4" fill="none"/><ellipse cx="0" cy="-9" rx="3" ry="1.4" fill="${wL}" ${ik(0.3)}/>`;
  o += `<circle cx="0" cy="-22.6" r="3.6" fill="${w}" ${ik(0.45)}/><circle cx="0" cy="-26.4" r="1.6" fill="${w}" ${ik(0.35)}/><path d="M-1.6,-22.4 q0.8,0.4 1.4,0 M0.4,-22.4 q0.8,0.4 1.4,0 M-0.6,-20.4 q0.6,0.3 1.2,0" stroke="${wS}" stroke-width="0.25" fill="none"/><path d="M-1.6,-25 q-1.4,1.4 0,2.8" stroke="${wL}" stroke-width="0.5" fill="none"/>`;
  if (glow) o += `<circle cx="0" cy="-22" r="12" fill="url(#hswarm)" opacity="${op(glow * 0.5)}" ${SCR}/>`;
  return G(`${tl(x, y)} scale(${s.toFixed(4)})`, o);
}
// a paper floor lantern (andon): wooden frame, four paper sides, a warm light inside (s px per cm, 60 cm tall)
function andon(x, y, s, lit = 1, night = 0) {
  const fr = tone("#3e2a1a", night * 0.6), pa = lit > 0.1 ? mix(tone("#e8dcc0", night), "#ffd88c", lit) : tone("#e8dcc0", night);
  let o = `<path d="M-11,0 L-11,-8 M11,0 L11,-8" stroke="${fr}" stroke-width="2.4"/>`;
  o += rect(-12, -56, 24, 48, pa, ik(0.8)) + rect(-12, -56, 24, 48, "none", `stroke="${fr}" stroke-width="2"`) + `<path d="M0,-56 L0,-8 M-12,-32 L12,-32" stroke="${fr}" stroke-width="1.2"/>`;
  o += rect(-13.5, -60, 27, 4, fr) + rect(-13.5, -10, 27, 3, fr);
  if (lit > 0.1) o += `<ellipse cx="0" cy="-30" rx="9" ry="14" fill="#fff2c8" opacity="${op(lit * 0.6)}" filter="url(#hsblur2)"/>`;
  return G(`${tl(x, y)} scale(${s.toFixed(4)})`, o);
}
// a shoji panel: frame, kumiko grid, paper. o { paper (fill), bars (colour), cols, rows, inner (svg drawn on the paper under the
// bars, clipped to the paper), lw }
function shoji(x, y, w, h, o = {}) {
  const fw = o.fw ?? w * 0.06, bars = o.bars || "#4a3020", id = uid("sj"), px = x + fw, py = y + fw, pw = w - fw * 2, ph = h - fw * 2.6, cols = o.cols ?? 3, rows = o.rows ?? 7, bw = o.bw ?? Math.max(1.2, w * 0.016);
  let s = `<clipPath id="${id}"><rect x="${n(px)}" y="${n(py)}" width="${n(pw)}" height="${n(ph)}"/></clipPath>`;
  s += rect(px, py, pw, ph, o.paper || PAL.paper);
  s += `<g clip-path="url(#${id})">${o.inner || ""}${Array.from({ length: rows }, (_, i) => `<path d="M${n(px)},${n(py + (i + 1) * ph / (rows + 1) + 1.5)} L${n(px + pw)},${n(py + (i + 1) * ph / (rows + 1) + 1.5)}" stroke="${o.seam || "#000"}" stroke-width="${n(bw * 0.25)}" opacity="0.12"/>`).join("")}${o.detail === 0 ? "" : shojiDetail(px, py, pw, ph, cols, rows, bw, o)}</g>`;
  for (let i = 1; i <= cols; i++) s += rect(px + i * pw / (cols + 1) - bw / 2, py, bw, ph, bars);
  for (let i = 1; i <= rows; i++) s += rect(px, py + i * ph / (rows + 1) - bw / 2, pw, bw, bars);
  s += `<path d="M${n(x)},${n(y)} L${n(x + w)},${n(y)} L${n(x + w)},${n(y + h)} L${n(x)},${n(y + h)} Z M${n(px)},${n(py)} L${n(px)},${n(py + ph)} L${n(px + pw)},${n(py + ph)} L${n(px + pw)},${n(py)} Z" fill="${o.frame || bars}" fill-rule="evenodd" ${ik(o.lw ?? 1.2)}/>`;
  if (o.frameL) s += `<path d="M${n(x + fw * 0.3)},${n(y + fw * 0.3)} L${n(x + fw * 0.3)},${n(y + h - fw * 0.3)}" stroke="${o.frameL}" stroke-width="${n(fw * 0.2)}" opacity="0.6"/>`;
  return s;
}
// a tatami mat in perspective: quad (world X/Z on the floor), weave along `along`, cloth borders (heri) on the long sides
function tatami(P, X0, X1, Z0, Z1, along, C, seed) {
  const q = Pq(P, [[X0, 0, Z0], [X1, 0, Z0], [X1, 0, Z1], [X0, 0, Z1]]);
  let s = poly(q, mix(C.tatami, C.tatamiS, hash(seed) * 0.35), ik(Math.max(0.5, q[0].s * 0.004)));
  const N = along === "z" ? Math.round((X1 - X0) / 0.03) : Math.round((Z1 - Z0) / 0.03);
  for (let i = 1; i < N; i += 2) { const u = i / N; const [a, b] = along === "z" ? [P(lerp(X0, X1, u), 0, Z0), P(lerp(X0, X1, u), 0, Z1)] : [P(X0, 0, lerp(Z0, Z1, u)), P(X1, 0, lerp(Z0, Z1, u))]; s += `<path d="M${pt(a)} L${pt(b)}" stroke="${C.tatamiS}" stroke-width="${n(Math.max(0.3, a.s * 0.004))}" opacity="0.35"/>`; }
  const hw = 0.035;
  const heri = along === "z" ? [[[X0, Z0], [X0 + hw, Z0], [X0 + hw, Z1], [X0, Z1]], [[X1 - hw, Z0], [X1, Z0], [X1, Z1], [X1 - hw, Z1]]] : [[[X0, Z0], [X1, Z0], [X1, Z0 + hw], [X0, Z0 + hw]], [[X0, Z1 - hw], [X1, Z1 - hw], [X1, Z1], [X0, Z1]]];
  s += heri.map((h2) => poly(Pq(P, h2.map(([a, b]) => [a, 0, b])), C.heri)).join("");
  s += tatamiDetail(P, X0, X1, Z0, Z1, along, C, seed);
  return s;
}
const TAT = (night, dawn = 0) => { const f = (c) => tint(tone(c, night), "#ffd8b8", dawn * 0.3); return { tatami: f(PAL.tatami), tatamiS: f(PAL.tatamiS), heri: f(PAL.heri) }; };

// ---------------------------------------------------------------- DETAIL LAYERS (30 Nov, Jonny on draft 3: "more detail, lean
// more to reality"). Hand-made texture laid over the existing shapes: seeded wobble, wood grain, paper fibres, pebbles,
// stitches, chipped edges. Flat colours only (no gradients), every mark seeded with hash(). Each drawing calls its layer from
// one line, so the shapes and the motion code stay as they were.
const QM = (q) => (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) });
// a hand-drawn line a -> b: a polyline with seeded sideways wobble (amp px)
const wobble = (a, b, seed, amp, seg = 6) => { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; return Array.from({ length: seg + 1 }, (_, i) => { const u = i / seg, w = i === 0 || i === seg ? 0 : jit(seed + i * 3.7, amp); return { x: a.x + dx * u + nx * w, y: a.y + dy * u + ny * w }; }); };
const wline = (a, b, seed, amp, col, w, extra = "") => `<path d="M${wobble(a, b, seed, amp).map(pt).join(" L")}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// wood grain inside a screen quad [tl, tr, br, bl]; the grain runs along u (tl -> tr). o { lines, w, op, amp, knots }
function grain(q, col, seed, o = {}) {
  const m = QM(q), N = o.lines ?? 7, a = o.op ?? 0.45, len = Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y), wid = Math.hypot(q[3].x - q[0].x, q[3].y - q[0].y);
  if (len < 6 || wid < 3) return "";
  const w = o.w ?? Math.max(0.5, Math.min(2.2, wid / N * 0.18)), amp = (o.amp ?? 0.35) / N;
  let d = "";
  for (let i = 0; i < N; i++) {
    const v0 = (i + 0.5 + jit(seed + i * 1.3, 0.3)) / N, ph = hash(seed + i * 7.1) * 6, u0 = hash(seed + i * 2.9) * 0.25, u1 = 1 - hash(seed + i * 4.3) * 0.25;
    d += "M" + Array.from({ length: 11 }, (_, j) => { const u = lerp(u0, u1, j / 10); return pt(m(u, Math.min(0.98, Math.max(0.02, v0 + Math.sin(u * 4.4 + ph) * amp + noise1(u * 9, seed + i) * amp * 0.5)))); }).join(" L") + " ";
  }
  let s = `<path d="${d}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" opacity="${op(a)}"/>`;
  for (let i = 0; i < (o.knots ?? 1); i++) { if (hash(seed + i * 9.9) > 0.6) continue; const c = m(0.2 + hash(seed + i * 5.5) * 0.6, 0.25 + hash(seed + i * 6.6) * 0.5), r = Math.min(len * 0.05, wid * 0.16), an = Math.atan2(q[1].y - q[0].y, q[1].x - q[0].x) / RAD; s += `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(r)}" ry="${n(r * 0.45)}" transform="rotate(${n(an)} ${n(c.x)} ${n(c.y)})" fill="none" stroke="${col}" stroke-width="${n(w)}" opacity="${op(a)}"/><ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(r * 0.35)}" ry="${n(r * 0.2)}" transform="rotate(${n(an)} ${n(c.x)} ${n(c.y)})" fill="${col}" opacity="${op(a)}"/>`; }
  return s;
}
// paper texture in a rect: short curled fibres, a few faint water stains, one or two tiny tears/patches. o { n, stains, op }
function fibres(x, y, w, h, seed, col, o = {}) {
  if (w < 8 || h < 8) return "";
  const N = o.n ?? Math.min(90, Math.round(w * h / 2600)), sz = Math.max(3, Math.min(w, h) * 0.035);
  let d = "";
  for (let i = 0; i < N; i++) { const px = x + hash(seed + i * 1.7) * w, py = y + hash(seed + i * 2.3) * h, a = hash(seed + i * 3.1) * TAU, L = sz * (0.6 + hash(seed + i * 4.7)); d += `M${n(px)},${n(py)} q${n(Math.cos(a) * L * 0.5 + jit(seed + i, L * 0.3))},${n(Math.sin(a) * L * 0.5 + jit(seed + i * 2, L * 0.3))} ${n(Math.cos(a) * L)},${n(Math.sin(a) * L)} `; }
  let s = `<path d="${d}" stroke="${col}" stroke-width="${n(Math.max(0.5, sz * 0.09))}" fill="none" stroke-linecap="round" opacity="${op(o.op ?? 0.35)}"/>`;
  for (let i = 0; i < (o.stains ?? 2); i++) { const cx = x + (0.15 + hash(seed + i * 8.1) * 0.7) * w, cy = y + (0.15 + hash(seed + i * 9.3) * 0.7) * h, r = Math.min(w, h) * (0.06 + hash(seed + i * 5.2) * 0.08); s += cut(cx, cy, r, r * 0.8, seed + i * 13, o.stain || "#a88a50", `opacity="0.12"`, 10, 0.22) + cut(cx, cy, r * 1.02, r * 0.82, seed + i * 13, "none", `stroke="${o.stain || "#a88a50"}" stroke-width="${n(Math.max(0.5, r * 0.05))}" opacity="0.16"`, 10, 0.22); }
  return s;
}
// pebbles on the ground (world quad X0..X1, Z0..Z1 at height Y): irregular stones, shadow under, light on top. density near
function pebbles(P, X0, X1, Z0, Z1, Y, cnt, seed, night = 0, cols = ["#9a8e78", "#b8ab90", "#7e7464", "#a89a84", "#c8bca2"]) {
  let s = "", sh = "";
  for (let i = 0; i < cnt; i++) {
    const Z = Z0 + (Z1 - Z0) * hash(seed + i * 7.7) ** 2.2, p = P(lerp(X0, X1, hash(seed + i * 3.1)), Y, Z), r = p.s * (0.012 + hash(seed + i * 5.3) ** 2 * 0.04);
    if (r < 0.6) continue;
    sh += `<ellipse cx="${n(p.x + r * 0.25)}" cy="${n(p.y + r * 0.35)}" rx="${n(r * 1.1)}" ry="${n(r * 0.45)}"/>`;
    s += cut(p.x, p.y, r, r * 0.62, seed + i * 11, tone(cols[i % cols.length], night), r > 4 ? ik(Math.max(0.4, r * 0.08)) : "", 8, 0.22);
    if (r > 2.5) s += cut(p.x - r * 0.25, p.y - r * 0.22, r * 0.45, r * 0.22, seed + i * 17, tone("#e8e0cc", night), `opacity="0.55"`, 7, 0.2);
  }
  return `<g fill="#3a2e20" opacity="0.35">${sh}</g>` + s;
}
// a sagging wire through screen points (near -> far), sag = fraction of span
const sagWire = (pts, sag, col, w) => `<path d="M${pt(pts[0])} ${pts.slice(1).map((b, i) => { const a = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y); return `Q${n((a.x + b.x) / 2)},${n((a.y + b.y) / 2 + L * sag * 2)} ${pt(b)}`; }).join(" ")}" stroke="${col}" stroke-width="${n(w)}" fill="none"/>`;
// summer haze over the far fields: three flat milky bands with ragged tops along the horizon y, then pollen/dust motes
function haze(x0, x1, y, h, seed, col = "#fff6dc", motes = 40) {
  let s = "";
  [[1, 0.1], [0.62, 0.09], [0.3, 0.08]].forEach(([k, a], j) => { const top = []; for (let x = x0; x <= x1 + 1; x += 60) top.push({ x, y: y - h * k + noise1(x * 0.004, seed + j * 3) * h * 0.25 }); s += `<path d="M${n(x0)},${n(y + h * 0.15)} L${top.map(pt).join(" L")} L${n(x1)},${n(y + h * 0.15)} Z" fill="${col}" opacity="${a}"/>`; });
  for (let i = 0; i < motes; i++) s += `<circle cx="${n(lerp(x0, x1, hash(seed + i * 4.1)))}" cy="${n(y - h * 2.5 + hash(seed + i * 6.3) * h * 5)}" r="${n(0.8 + hash(seed + i) * 1.6)}" fill="#fff8e0" opacity="${op(0.25 + hash(seed + i * 2) * 0.35)}"/>`;
  return s;
}
// rice detail on one field (called from riceField): near rows get water between them with sky glints and plant clumps along
// the row lines; every field gets a raised earth levee (aze) with a grass fringe on its near edge
function riceDetail(P, X0, X1, Z0, Z1, Y, seed, night, rows) {
  const a = P(X0, Y, Z0), b = P(X1, Y, Z0);
  let s = "";
  // the levee on the near edge
  const lv = Pq(P, [[X0 - 0.15, Y + 0.12, Z0 - 0.35], [X1 + 0.15, Y + 0.12, Z0 - 0.35], [X1 + 0.15, Y + 0.12, Z0 - 0.05], [X0 - 0.15, Y + 0.12, Z0 - 0.05]]);
  if (lv[0].y - lv[3].y < -0.6 || a.s > 4) { s += poly(lv, tone("#a89668", night)) + poly([lv[3], lv[2], P(X1 + 0.15, Y, Z0 - 0.05), P(X0 - 0.15, Y, Z0 - 0.05)], tone("#7e6c44", night)); if (a.s > 14) { const gN = Math.min(40, Math.round((b.x - a.x) / 14)); s += `<path d="${Array.from({ length: gN }, (_, i) => { const p = P(lerp(X0, X1, (i + hash(seed + i)) / gN), Y + 0.12, Z0 - 0.2), h2 = p.s * (0.08 + hash(seed + i * 3) * 0.08); return `M${n(p.x)},${n(p.y)} q${n(jit(seed + i * 5, h2 * 0.4))},${n(-h2 * 0.6)} ${n(jit(seed + i * 7, h2 * 0.6))},${n(-h2)}`; }).join(" ")}" stroke="${tone("#6e9a48", night)}" stroke-width="${n(Math.max(0.6, a.s * 0.01))}" fill="none" stroke-linecap="round"/>`; } }
  // rows close enough to read: water strips between them, glints, then the plant clumps along each row
  const rowPx = (b.x - a.x) / rows;
  if (rowPx < 7) return s;
  const zCut = Math.min(Z1, Z0 * rowPx / 7), water = tone(mix(PAL.water, "#46664e", 0.55), night), glint = tone("#e6f4f4", night * 0.8), plantD = tone("#3f7a48", night), plantL = tone("#8ec070", night);
  let wd = "", gd = "", pd = "", ld = "";
  for (let i = 0; i < rows; i++) {
    const X = lerp(X0, X1, (i + 0.5) / rows), q = Pq(P, [[X - 0.13, Y, Z0], [X + 0.13, Y, Z0], [X + 0.13, Y, zCut], [X - 0.13, Y, zCut]]);
    wd += `M${q.map(pt).join(" L")} Z `;
    for (let j = 0; j < 3; j++) { const Z = lerp(Z0, zCut, hash(seed + i * 7 + j * 3.3) ** 1.5), p = P(X + jit(seed + i + j * 9, 0.08), Y, Z), L = p.s * (0.06 + hash(seed + i * 3 + j) * 0.06); gd += `M${n(p.x - L)},${n(p.y)} l${n(L * 2)},0 `; }
  }
  for (let i = 0; i <= rows; i++) {
    const X = lerp(X0, X1, i / rows);
    for (let Z = Z0 + 0.05, j = 0; Z < zCut && j < 160; j++) {
      const p = P(X + jit(seed + i * 31 + j, 0.025), Y, Z), q2 = P(X, Y, Z + 0.3), dpx = Math.max(1, p.y - q2.y), h2 = p.s * (0.22 + hash(seed + i * 5 + j * 1.3) * 0.08);
      for (let k2 = -1; k2 <= 1; k2++) { const lean = k2 * 0.35 + jit(seed + i * 3 + j * 7 + k2, 0.15); (k2 === 0 ? ld += `M${n(p.x)},${n(p.y)} q${n(lean * h2 * 0.3)},${n(-h2 * 0.6)} ${n(lean * h2 * 0.9)},${n(-h2)} ` : pd += `M${n(p.x)},${n(p.y)} q${n(lean * h2 * 0.3)},${n(-h2 * 0.6)} ${n(lean * h2 * 0.9)},${n(-h2 * 0.85)} `); }
      Z += Math.max(0.12, 0.3 * 6 / dpx);
    }
  }
  const sw = Math.max(0.6, a.s * 0.012);
  return s + `<path d="${wd}" fill="${water}" opacity="0.42"/><path d="${gd}" stroke="${glint}" stroke-width="${n(Math.max(0.8, a.s * 0.012))}" stroke-linecap="round" opacity="0.7"/><path d="${pd}" stroke="${plantD}" stroke-width="${n(sw)}" fill="none" stroke-linecap="round"/><path d="${ld}" stroke="${plantL}" stroke-width="${n(sw)}" fill="none" stroke-linecap="round"/>`;
}
// leaf clusters on a hedge/tree clump close to the camera: single leaves in light and mid green, dark gaps between them
function leafCluster(x, y, r, seed, C, lit = 1) {
  if (r < 12) return "";
  const N = Math.min(34, Math.round(r / 3)), L = Math.max(3, r * 0.24);
  let dl = "", dm = "", dg = "";
  for (let i = 0; i < N; i++) {
    const an = hash(seed + i * 2.1) * TAU, rr = r * Math.sqrt(hash(seed + i * 3.7)) * 0.9, cx = x + Math.cos(an) * rr, cy = y + Math.sin(an) * rr * 0.8, a = -0.6 + jit(seed + i * 5.3, 1.1), l = L * (0.7 + hash(seed + i) * 0.5);
    const tip = { x: cx + Math.cos(a) * l, y: cy + Math.sin(a) * l }, nx = -Math.sin(a) * l * 0.3, ny = Math.cos(a) * l * 0.3, mx = (cx + tip.x) / 2, my = (cy + tip.y) / 2;
    const leaf = `M${n(cx)},${n(cy)} Q${n(mx + nx)},${n(my + ny)} ${pt(tip)} Q${n(mx - nx)},${n(my - ny)} ${n(cx)},${n(cy)} Z `;
    if (cy < y - r * 0.15 && lit > 0.2) dl += leaf; else dm += leaf;
    if (i % 3 === 0) dg += `M${n(cx + jit(seed + i * 9, r * 0.2))},${n(cy + r * 0.12)} l${n(L * 0.4)},${n(L * 0.25)} l${n(-L * 0.5)},${n(L * 0.2)} Z `;
  }
  return `<path d="${dg}" fill="${C.base || "#10241a"}" opacity="0.8"/><path d="${dm}" fill="${mix(C.m, C.l, 0.35)}" stroke="${C.d}" stroke-width="${n(Math.max(0.4, L * 0.07))}"/><path d="${dl}" fill="${mix(C.l, C.h, 0.3 * lit)}" stroke="${C.d}" stroke-width="${n(Math.max(0.4, L * 0.07))}" opacity="${op(0.7 + lit * 0.3)}"/>`;
}
// the lane: wheel ruts with crumbled edges, tyre marks, dry-mud cracks, pebbles, a puddle in a rut, weeds on the middle
// strip, water + concrete joints in the side ditch
function laneDetail(P, X0, X1, night = 0) {
  const tn = (c) => tone(c, night);
  let s = "";
  for (const X of [-0.8, 0.8]) for (const e of [-1, 1]) {
    const pts = []; for (let Z = 1.05; Z < 45; Z *= 1.07) pts.push(P(X + e * 0.22 + jit(Z * 13 + X + e, 0.03), 0, Z));
    s += `<path d="M${pts.map(pt).join(" L")}" stroke="${tn(e < 0 ? "#8a7550" : "#dccaa0")}" stroke-width="${n(3)}" fill="none" stroke-linejoin="round"/>`;
  }
  // tyre tread chevrons inside the ruts, near
  let tr = "";
  for (const X of [-0.8, 0.8]) for (let Z = 1.1, i = 0; Z < 9; Z *= 1.045, i++) { const p = P(X - 0.12, 0, Z), q = P(X + 0.12, 0, Z), m = P(X, 0, Z * 1.02); tr += `M${pt(p)} L${pt(m)} L${pt(q)} `; }
  s += `<path d="${tr}" stroke="${tn("#a08a62")}" stroke-width="2" fill="none" opacity="0.55"/>`;
  // dry-mud cracks between the ruts
  let cr = "";
  for (let i = 0; i < 50; i++) { const Z = 1.2 + hash(i * 4.4) ** 2 * 12, X = lerp(-0.5, 0.5, hash(i * 2.2)) + (hash(i * 9) > 0.5 ? 1.15 : 0) * (hash(i) > 0.5 ? 1 : -1), p = P(X, 0, Z), L = p.s * 0.12; cr += `M${n(p.x)},${n(p.y)} l${n(jit(i * 3, L))},${n(jit(i * 5, L * 0.2))} l${n(jit(i * 7, L))},${n(jit(i * 11, L * 0.2))} `; }
  s += `<path d="${cr}" stroke="${tn("#9a8460")}" stroke-width="1.2" fill="none" opacity="0.6"/>`;
  s += pebbles(P, X0 + 0.1, X1 - 0.2, 1.05, 30, 0, 260, 401, night);
  // a puddle in the left rut, the sky in it
  { const c = P(-0.8, 0, 3.4), w = 0.2 * c.s, h = 0.05 * c.s; s += cut(c.x, c.y, w * 1.08, h * 1.25, 77, tn("#7a6644"), "", 12, 0.12) + cut(c.x, c.y, w, h, 78, tn("#a8cce4"), "", 12, 0.12) + `<path d="M${n(c.x - w * 0.6)},${n(c.y - h * 0.2)} l${n(w * 0.5)},0 M${n(c.x + w * 0.1)},${n(c.y + h * 0.3)} l${n(w * 0.4)},0" stroke="#f0f8ff" stroke-width="2" opacity="0.8"/>` + cut(c.x - w * 0.3, c.y - h * 0.1, w * 0.25, h * 0.3, 79, tn("#e6eef0"), `opacity="0.6"`, 8, 0.2); }
  // weeds along the grass strip
  s += weeds(Array.from({ length: 36 }, (_, i) => { const Z = 1.1 * 1.09 ** i, p = P(jit(i * 3.3, 0.12), 0, Z); return { x: p.x, y: p.y, h: p.s * 0.1 }; }).filter((p) => p.h > 3), tn("#5c8a44"), tn("#9cc062"), 61);
  return s;
}
// weeds whose height follows perspective (pts carry h)
function weeds(pts, col, col2, seed) {
  return pts.map((p, i) => [-0.6, -0.2, 0.15, 0.55].map((k, j) => `<path d="M${n(p.x)},${n(p.y)} q${n(k * p.h * 0.3)},${n(-p.h * 0.55)} ${n(k * p.h * 0.7 + jit(seed + i * 4 + j, p.h * 0.1))},${n(-p.h * (0.8 + hash(seed + i + j) * 0.4))}" stroke="${j % 2 ? col2 : col}" stroke-width="${n(Math.max(0.6, p.h * 0.06))}" fill="none" stroke-linecap="round"/>`).join("")).join("");
}
// the concrete ditch beside the lane: water with glints, joints every 2 m, a moss line at the waterline
function ditchDetail(P, X0, X1, night = 0) {
  const tn = (c) => tone(c, night);
  let s = poly(Pq(P, [[X0 + 0.04, -0.12, 1], [X1 - 0.04, -0.12, 1], [X1 - 0.04, -0.12, 60], [X0 + 0.04, -0.12, 60]]), tn("#5e7e86"));
  let j = "", g = "";
  for (let Z = 2; Z < 60; Z += 2) { const a = P(X0, 0, Z), b = P(X1, 0, Z), c = P(X1, -0.12, Z); j += `M${pt(a)} L${pt(b)} L${pt(c)} `; }
  for (let i = 0; i < 26; i++) { const Z = 1.2 + hash(i * 3.9) ** 2 * 25, p = P(lerp(X0 + 0.06, X1 - 0.06, hash(i * 1.9)), -0.12, Z), L = p.s * 0.05; g += `M${n(p.x - L)},${n(p.y)} l${n(L * 2)},0 `; }
  s += `<path d="${j}" stroke="${tn("#7a786e")}" stroke-width="1.4" fill="none"/><path d="${g}" stroke="#eaf6f8" stroke-width="1.6" opacity="0.75"/>`;
  s += `<path d="M${Array.from({ length: 30 }, (_, i) => pt(P(X1 - 0.04, -0.1, 1 * 1.15 ** i))).join(" L")}" stroke="${tn("#4e6a34")}" stroke-width="3" fill="none" opacity="0.8"/>`;
  return s;
}
// moss and cracks over the stone footing of the hedge (same stones as hedge(): Z *= 1.12 from 1.2)
function footingDetail(P, X, night = 0) {
  let s = "", cr = "";
  for (let Z = 1.2, i = 0; Z < 40; Z *= 1.12, i++) {
    const a = P(X, 0, Z), b = P(X, 0, Z * 1.12), w = Math.abs(a.x - b.x) * 0.5, cx = (a.x + b.x) / 2, top = P(X, 0.42, Z).y, lw = Math.max(0.5, a.s * 0.006);
    if (w < 2) continue;
    s += cut(cx - w * 0.2, top + 0.03 * a.s, w * 0.5, 0.025 * a.s, i * 7 + 3, tone("#5e7a36", night), `opacity="0.85"`, 10, 0.3) + cut(cx + w * 0.4, P(X, 0.2, Z).y, w * 0.25, 0.02 * a.s, i * 7 + 5, tone("#6e8a3e", night), `opacity="0.7"`, 8, 0.3);
    cr += `M${n(cx - w * 0.3)},${n(P(X, 0.3, Z).y)} l${n(w * 0.15)},${n(0.04 * a.s)} l${n(w * 0.1)},${n(0.02 * a.s)} M${n(cx + w * 0.2)},${n(P(X, 0.12, Z).y)} l${n(-w * 0.1)},${n(0.03 * a.s)} `;
    if (w > 10) s += `<path d="M${n(cx - w * 0.6)},${n(P(X, 0.05, Z).y)} l${n(w * 0.3)},0 M${n(cx + w * 0.1)},${n(P(X, 0.34, Z).y)} l${n(w * 0.25)},0" stroke="${tone("#c8c4b6", night)}" stroke-width="${n(lw * 2)}" opacity="0.6"/>`;
  }
  return s + `<path d="${cr}" stroke="${tone("#5a564c", night)}" stroke-width="1.2" fill="none" opacity="0.8"/>`;
}
// the utility pole close up: concrete streaks, a step bolt row, a blank metal plate, the yellow-black guard on the stay
function poleDetail(x, yb, s, night = 0) {
  if (s < 4) return "";
  const h = 9 * s, w = 0.16 * s;
  let o = `<path d="${Array.from({ length: 5 }, (_, i) => { const xx = x + (i / 4 - 0.5) * w * 0.8; return `M${n(xx)},${n(yb - h * (0.1 + hash(i * 3 + x) * 0.3))} l${n(jit(i, 0.5))},${n(-h * (0.2 + hash(i * 5 + x) * 0.3))}`; }).join(" ")}" stroke="${tone("#7e7c74", night)}" stroke-width="${n(Math.max(0.5, s * 0.015))}" opacity="0.6"/>`;
  o += rect(x - w * 0.42, yb - 2.6 * s, w * 0.84, 0.5 * s, tone("#d8d8ce", night), ik(Math.max(0.4, s * 0.01))) + rect(x - w * 0.42, yb - 2.6 * s, w * 0.84, 0.07 * s, tone("#3a6aa0", night));
  o += cut(x, yb - 0.05 * s, w * 0.9, 0.12 * s, x, tone("#6a5a40", night), `opacity="0.5"`, 8, 0.2);
  if (s > 10) { const gx = x - 1.6 * s; o += `<path d="M${n(x - w * 0.3)},${n(yb - h * 0.75)} L${n(gx)},${n(yb)}" stroke="${tone("#3a3a3e", night)}" stroke-width="${n(Math.max(0.6, s * 0.012))}"/>` + Array.from({ length: 6 }, (_, i) => { const u0 = 0.82 + i * 0.03, a = { x: lerp(x - w * 0.3, gx, u0), y: lerp(yb - h * 0.75, yb, u0) }, b = { x: lerp(x - w * 0.3, gx, u0 + 0.03), y: lerp(yb - h * 0.75, yb, u0 + 0.03) }; return `<path d="M${pt(a)} L${pt(b)}" stroke="${tone(i % 2 ? "#1e1e20" : "#e8c032", night)}" stroke-width="${n(s * 0.09)}"/>`; }).join(""); }
  return o;
}
// the farmhouse roof close: round tile ends along both eaves, a stacked ridge (noshi) with a ridge-end tile, plaster stains,
// a rain gutter and downpipe. Same frame as minka()
function minkaDetail(x, yb, s, night = 0) {
  if (s < 1.6) return "";
  const tn = (c) => tone(c, night), w = 11 * s, hw = 3 * s, L = x - w / 2, ry0 = yb - hw - 0.9 * s, ry1 = ry0 - 3.6 * s, ey = yb - hw - 0.3 * s;
  let o = "";
  // round tile ends (tomoe) along the two eaves
  const ends = (x0, x1, y, r) => { let d = "", e = ""; for (let xx = x0; xx <= x1; xx += r * 2.3) { d += `M${n(xx - r)},${n(y)} a${n(r)},${n(r)} 0 1,0 ${n(r * 2)},0 a${n(r)},${n(r)} 0 1,0 ${n(-r * 2)},0 `; e += `M${n(xx - r * 0.4)},${n(y)} a${n(r * 0.4)},${n(r * 0.4)} 0 1,0 ${n(r * 0.8)},0 `; } return `<path d="${d}" fill="${tn("#5a6572")}" stroke="${tn("#262c34")}" stroke-width="${n(Math.max(0.4, r * 0.15))}"/><path d="${e}" stroke="${tn("#2e3640")}" stroke-width="${n(Math.max(0.3, r * 0.12))}" fill="none"/>`; };
  o += ends(L - 1.1 * s, L + w + 1.1 * s, ey + 0.05 * s, 0.12 * s) + ends(L - 1.5 * s, L + w + 1.5 * s, ry0 + 0.05 * s, 0.13 * s);
  // tile lines (vertical channels) get a light/dark pair so the roof reads as rows of round tiles
  let ch = ""; for (let i = 0; i < 40; i++) { const u = i / 39, xb = lerp(L - 1.4 * s, L + w + 1.4 * s, u), xt = lerp(L + 1.5 * s, L + w - 1.5 * s, u); ch += `M${n(xb + 0.06 * s)},${n(ry0)} L${n(xt + 0.05 * s)},${n(ry1)} `; }
  o += `<path d="${ch}" stroke="${tn("#283039")}" stroke-width="${n(s * 0.035)}" opacity="0.55"/>`;
  // the ridge: stacked noshi tiles, a cap, ridge-end tiles
  o += rect(L + 1.3 * s, ry1 - 0.32 * s, w - 2.6 * s, 0.32 * s, tn("#3a424c"), ik(Math.max(0.4, s * 0.02))) + [0.08, 0.16, 0.24].map((dy) => `<path d="M${n(L + 1.3 * s)},${n(ry1 - dy * s)} L${n(L + w - 1.3 * s)},${n(ry1 - dy * s)}" stroke="${tn("#5e6874")}" stroke-width="${n(s * 0.025)}"/>`).join("");
  o += [L + 1.2 * s, L + w - 1.2 * s].map((ex) => `<path d="M${n(ex - 0.3 * s)},${n(ry1)} L${n(ex - 0.3 * s)},${n(ry1 - 0.5 * s)} Q${n(ex)},${n(ry1 - 0.75 * s)} ${n(ex + 0.3 * s)},${n(ry1 - 0.5 * s)} L${n(ex + 0.3 * s)},${n(ry1)} Z" fill="${tn("#4a525c")}" ${ik(Math.max(0.4, s * 0.02))}/>`).join("");
  // rain streaks on the plaster under the eave, a gutter + downpipe at the right corner
  o += `<path d="${Array.from({ length: 14 }, (_, i) => { const xx = L + (0.04 + hash(i * 3.3 + 1) * 0.92) * w, y0 = yb - hw - 0.5 * s; return `M${n(xx)},${n(y0 + 0.02 * s)} l${n(jit(i, 0.05 * s))},${n(hw * (0.15 + hash(i * 5.1) * 0.35))}`; }).join(" ")}" stroke="${tn("#a89c84")}" stroke-width="${n(Math.max(0.5, s * 0.05))}" opacity="0.45"/>`;
  o += rect(L - 1.2 * s, ey - 0.02 * s, w + 2.4 * s, 0.09 * s, tn("#6e7076")) + rect(L + w - 0.25 * s, ey, 0.1 * s, hw + 0.25 * s, tn("#6e7076"), ik(Math.max(0.3, s * 0.01)));
  return o;
}

// tatami close: the rush straws run across the mat (fine light/dark lines parallel to the short side), sun-faded and worn
// patches, a woven line along each heri border, a dark seam round the mat
function tatamiDetail(P, X0, X1, Z0, Z1, along, C, seed) {
  const hw = 0.035, cross = (u) => along === "z" ? [P(X0 + hw, 0, lerp(Z0, Z1, u)), P(X1 - hw, 0, lerp(Z0, Z1, u))] : [P(lerp(X0, X1, u), 0, Z0 + hw), P(lerp(X0, X1, u), 0, Z1 - hw)];
  const N = Math.round((along === "z" ? Z1 - Z0 : X1 - X0) / 0.012);
  let d1 = "", d2 = "", last = null;
  for (let i = 1; i < N; i++) { const [a, b] = cross(i / N); if (last && Math.hypot(a.x - last.x, a.y - last.y) < 2.6) continue; last = a; if (i % 3) d1 += `M${pt(a)} L${pt(b)} `; else d2 += `M${pt(a)} L${pt(b)} `; }
  const q = Pq(P, [[X0, 0, Z0], [X1, 0, Z0], [X1, 0, Z1], [X0, 0, Z1]]), m = QM([q[3], q[2], q[1], q[0]]), sw = Math.max(0.4, q[0].s * 0.0016);
  let s = `<path d="${d1}" stroke="${C.tatamiS}" stroke-width="${n(sw)}" opacity="0.32"/><path d="${d2}" stroke="${mix(C.tatami, "#ffffff", 0.25)}" stroke-width="${n(sw)}" opacity="0.3"/>`;
  // faded / worn patches
  for (let i = 0; i < 2; i++) { const c = m(0.2 + hash(seed + i * 3.3) * 0.6, 0.2 + hash(seed + i * 4.4) * 0.6), r = Math.abs(q[1].x - q[0].x) * (0.12 + hash(seed + i) * 0.12); s += cut(c.x, c.y, r, r * 0.35, seed * 7 + i, i ? mix(C.tatami, "#ffffff", 0.18) : mix(C.tatami, C.tatamiS, 0.5), `opacity="0.35"`, 12, 0.25); }
  // the heri: a woven centre line + a fine stitch along the inner edge
  const heri = along === "z" ? [[X0 + hw * 0.5, X0 + hw * 0.5], [X1 - hw * 0.5, X1 - hw * 0.5]] : [[Z0 + hw * 0.5], [Z1 - hw * 0.5]];
  s += heri.map((h2) => { const [a, b] = along === "z" ? [P(h2[0], 0, Z0), P(h2[0], 0, Z1)] : [P(X0, 0, h2[0]), P(X1, 0, h2[0])]; return `<path d="M${pt(a)} L${pt(b)}" stroke="${mix(C.heri, "#c8c0a0", 0.35)}" stroke-width="${n(Math.max(0.5, a.s * 0.006))}" stroke-dasharray="${n(Math.max(1.5, a.s * 0.02))} ${n(Math.max(1, a.s * 0.012))}" opacity="0.7"/>`; }).join("");
  return s + poly(q, "none", `stroke="${mix(C.tatamiS, "#000000", 0.4)}" stroke-width="${n(Math.max(0.6, q[0].s * 0.004))}" opacity="0.6"`);
}
// shoji paper close: fibres, faint stains, one re-papered pane whiter than the rest, a light edge on each kumiko bar
function shojiDetail(px, py, pw, ph, cols, rows, bw, o = {}) {
  const seed = Math.round(px * 7 + py * 3) % 997, cw = pw / (cols + 1), rh = ph / (rows + 1);
  let s = fibres(px, py, pw, ph, seed, o.fibre || "#8a6a3a", { op: 0.28, stains: 2 });
  const pc = Math.floor(hash(seed + 1) * (cols + 1)), pr = Math.floor(hash(seed + 2) * (rows + 1));
  s += rect(px + pc * cw + bw / 2, py + pr * rh + bw / 2, cw - bw, rh - bw, "#ffffff", `opacity="0.12"`);
  if (bw >= 3) { let d = ""; for (let i = 1; i <= cols; i++) d += `M${n(px + i * cw - bw * 0.25)},${n(py)} l0,${n(ph)} `; for (let i = 1; i <= rows; i++) d += `M${n(px)},${n(py + i * rh - bw * 0.25)} l${n(pw)},0 `; s += `<path d="${d}" stroke="${o.light || "#c8a070"}" stroke-width="${n(bw * 0.18)}" opacity="0.35"/>`; }
  return s;
}
// the low table close: grain rings across the top, a worn rim, the tea tin, a folded hand towel
function tableDetail(tb, tk, tn) {
  const id = uid("tbg"), rx = 46 * tk, ry = 12 * tk, cy = tb.y - 3 * tk;
  let s = `<clipPath id="${id}"><ellipse cx="${n(tb.x)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><g clip-path="url(#${id})">`;
  s += Array.from({ length: 9 }, (_, i) => { const y0 = cy - ry + (i + 0.5) * ry * 2 / 9; return `<path d="M${n(tb.x - rx)},${n(y0)} C${n(tb.x - rx * 0.4)},${n(y0 + jit(i * 3.3 + 1, ry * 0.12))} ${n(tb.x + rx * 0.3)},${n(y0 + jit(i * 5.1 + 2, ry * 0.14))} ${n(tb.x + rx)},${n(y0 + jit(i * 7.7, ry * 0.08))}" stroke="${tn("#4a2e1a")}" stroke-width="${n(Math.max(0.5, tk * 0.5))}" fill="none" opacity="0.5"/>`; }).join("");
  s += `<ellipse cx="${n(tb.x + rx * 0.2)}" cy="${n(cy - ry * 0.2)}" rx="${n(rx * 0.22)}" ry="${n(ry * 0.18)}" fill="none" stroke="${tn("#4a2e1a")}" stroke-width="${n(Math.max(0.5, tk * 0.4))}" opacity="0.45"/><path d="M${n(tb.x - rx * 0.7)},${n(cy - ry * 0.4)} q${n(rx * 0.3)},${n(-ry * 0.1)} ${n(rx * 0.6)},0" stroke="${tn("#9a7048")}" stroke-width="${n(tk * 1.4)}" fill="none" opacity="0.35"/></g>`;
  // the tea tin (matte green, a gold band, the lid) and the folded towel
  s += G(`${tl(tb.x - 34 * tk, cy + 1 * tk)} scale(${tk.toFixed(4)})`, `<path d="M-3.4,0 L-3.4,-11 L3.4,-11 L3.4,0 Q0,1.2 -3.4,0 Z" fill="${tn("#3e6a48")}" ${ik(0.4)}/><path d="M-3.4,-11 Q0,-10 3.4,-11 L3.4,-12.6 Q0,-11.6 -3.4,-12.6 Z" fill="${tn("#2e5238")}" ${ik(0.35)}/><ellipse cx="0" cy="-12.6" rx="3.4" ry="0.9" fill="${tn("#4e7a58")}" ${ik(0.3)}/><path d="M-3.4,-6.4 Q0,-5.4 3.4,-6.4 L3.4,-5.4 Q0,-4.4 -3.4,-5.4 Z" fill="${tn("#c8a24a")}"/><path d="M-2.4,-10 L-2.4,-1" stroke="${tn("#6e9a78")}" stroke-width="0.5" opacity="0.8"/>`);
  s += G(`${tl(tb.x + 2 * tk, cy + 5 * tk)} scale(${tk.toFixed(4)})`, `<path d="M-9,0 L-8,-2.6 L8,-3 L9,0 Q0,1 -9,0 Z" fill="${tn("#e8e2d2")}" ${ik(0.35)}/><path d="M-8.6,-1.2 L8.6,-1.6" stroke="${tn("#4a6a9a")}" stroke-width="0.5" stroke-dasharray="1.2 0.8"/><path d="M-8,-2.6 L8,-3" stroke="${tn("#c8c0ae")}" stroke-width="0.4"/>`);
  return s;
}
// a round paper fan (uchiwa) lying on the floor: bamboo ribs fanning from the handle, a painted goldfish
function uchiwa(x, y, k, rot, tn) {
  const ribs = Array.from({ length: 15 }, (_, i) => { const a = (-150 + i * 120 / 14) * RAD; return `M0,-1 L${n(Math.cos(a) * 11.4)},${n(-11 + Math.sin(a) * 11.4 + 11)}`; }).join(" ");
  return G(`${tl(x, y, rot)} scale(${k.toFixed(4)})`, `<ellipse cx="0" cy="-11" rx="11.5" ry="10.5" fill="${tn("#e4e2da")}" ${ik(0.45)}/><path d="${ribs}" stroke="${tn("#c8b48a")}" stroke-width="0.25" opacity="0.8"/><path d="M-3,-12 q3,-3 6,0 q-1,2 -3,2 q-2,0 -3,-2 Z M3,-12 l2.4,-1.6 l-0.4,3 Z" fill="${tn("#d84a32")}"/><path d="M-6,-6 q4,2 8,0 q3,-1 5,1" stroke="${tn("#7aa0d8")}" stroke-width="0.6" fill="none"/><path d="M-0.8,-0.6 L-0.8,9 L0.8,9 L0.8,-0.6 Z" fill="${tn("#b89a62")}" ${ik(0.35)}/>`);
}
// the living room around Grandpa: grain on the lintel, beam, ceiling boards + veranda planks (nail heads), plaster texture,
// the uchiwa on the tatami. P = persp(ENGAWA)
function engawaDetail(P, tn, night = 0) {
  let s = grain(Pq(P, [[-1.8, 2.35, 4.2], [1.8, 2.35, 4.2], [1.8, 1.8, 4.2], [-1.8, 1.8, 4.2]]), tn("#5e4430"), 211, { lines: 9, knots: 2 });
  s += grain(Pq(P, [[-1.8, 1.86, 4.18], [1.8, 1.86, 4.18], [1.8, 1.76, 4.18], [-1.8, 1.76, 4.18]]), tn("#2e1e14"), 223, { lines: 3, op: 0.5 });
  for (let i = 0; i < 8; i++) s += grain(Pq(P, [[-1.8 + i * 0.45 + 0.02, 2.35, 4.2], [-1.8 + i * 0.45 + 0.02, 2.35, 0.8], [-1.8 + (i + 1) * 0.45 - 0.02, 2.35, 0.8], [-1.8 + (i + 1) * 0.45 - 0.02, 2.35, 4.2]]), tn("#5a402a"), 240 + i, { lines: 4, op: 0.4, knots: 1 });
  for (let i = 0; i < 6; i++) { const z0 = 4.2 + i * 0.13, z1 = z0 + 0.13; s += grain(Pq(P, [[-1.8, 0, z0 + 0.01], [1.8, 0, z0 + 0.01], [1.8, 0, z1 - 0.01], [-1.8, 0, z1 - 0.01]]), tn("#9a7446"), 260 + i, { lines: 3, op: 0.5, knots: 2 }); s += [-1.2, 0, 1.2].map((X) => { const p = P(X + jit(i * 3 + X, 0.05), 0, z0 + 0.03); return `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="1.6" fill="${tn("#5a4632")}"/>`; }).join(""); }
  // the veranda edge: sun-bleached and chipped along the front
  { const a = P(-1.8, 0, 4.2), b = P(1.8, 0, 4.2); s += `<path d="M${pt(a)} L${pt(b)}" stroke="${tn("#f0d6a8")}" stroke-width="3" opacity="0.6"/>` + Array.from({ length: 12 }, (_, i) => { const p = P(-1.7 + hash(i * 3.1) * 3.4, 0, 4.2); return `<path d="M${n(p.x)},${n(p.y)} l3,3 l4,-3 Z" fill="${tn("#6a4a2e")}"/>`; }).join(""); }
  s += uchiwa(P(0.0, 0, 2.25).x, P(0.0, 0, 2.25).y, P(0, 0, 2.25).s / 100 * 0.8, -64, tn);
  return s;
}
// the upstairs room: grain on the posts + the beam + ceiling boards, plaster with a crack and stains, a hanging calendar
// without any lettering (a picture + a grid of blank day squares, Sundays red), the uchiwa by the futon
function roomDetail(P, R, tn, night = 0) {
  const Z = R.back, X = R.X, wood = tn("#3a2616");
  let s = "";
  for (const px of [-X, -0.3, X - 0.06]) s += grain(Pq(P, [[px + 0.005, 2.4, Z], [px + 0.005, 0, Z], [px + 0.075, 0, Z], [px + 0.075, 2.4, Z]]), wood, 300 + Math.round(px * 10), { lines: 3, op: 0.5, knots: 1 });
  s += grain(Pq(P, [[-X, 1.88, Z], [X, 1.88, Z], [X, 1.8, Z], [-X, 1.8, Z]]), wood, 311, { lines: 3, op: 0.5, knots: 2 });
  for (let i = 0; i < 9; i++) { const x0 = -X + i * 2 * X / 9, x1 = -X + (i + 1) * 2 * X / 9; s += grain(Pq(P, [[x0 + 0.01, 2.4, Z], [x0 + 0.01, 2.4, 0.8], [x1 - 0.01, 2.4, 0.8], [x1 - 0.01, 2.4, Z]]), tn("#5e4430"), 320 + i, { lines: 3, op: 0.35 }); }
  // plaster: a hairline crack from the window corner, damp stains low on the wall
  { const a = P(R.win.x1, R.win.y1, Z), b = P(R.win.x1 + 0.12, R.win.y1 + 0.28, Z), c = P(R.win.x1 + 0.08, R.win.y1 + 0.5, Z); s += `<path d="M${pt(a)} L${pt({ x: (a.x + b.x) / 2 + 3, y: (a.y + b.y) / 2 })} L${pt(b)} L${pt(c)}" stroke="${tn("#8a7c60")}" stroke-width="1.2" fill="none" opacity="0.8"/>`; }
  [[-1.0, 0.25], [0.9, 0.2]].forEach(([x0, y0], i) => { const p = P(x0, y0, Z); s += cut(p.x, p.y, 0.18 * p.s, 0.08 * p.s, 330 + i, tn("#a89a78"), `opacity="0.3"`, 12, 0.3); });
  // the calendar on the post between the window and the door: a picture of a mountain, a grid of blank squares
  { const q = Pq(P, [[-0.42, 1.62, Z - 0.01], [-0.31, 1.62, Z - 0.01], [-0.31, 1.25, Z - 0.01], [-0.42, 1.25, Z - 0.01]]), m = QM(q), k = q[1].x - q[0].x;
    s += `<path d="M${pt(m(0.5, -0.06))} L${pt(m(0.3, 0))} M${pt(m(0.5, -0.06))} L${pt(m(0.7, 0))}" stroke="${tn("#2a2018")}" stroke-width="1"/>` + poly(q, tn("#f0ead8"), ik(0.8)) + poly([m(0.08, 0.05), m(0.92, 0.05), m(0.92, 0.42), m(0.08, 0.42)], tn("#9cc0d8")) + `<path d="M${pt(m(0.08, 0.42))} L${pt(m(0.4, 0.16))} L${pt(m(0.6, 0.3))} L${pt(m(0.92, 0.12))} L${pt(m(0.92, 0.42))} Z" fill="${tn("#4a6a5a")}"/>`;
    let g = ""; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const a = m(0.1 + c * 0.118, 0.5 + r * 0.09); g += `<rect x="${n(a.x)}" y="${n(a.y)}" width="${n(k * 0.08)}" height="${n(k * 0.06)}" fill="${tn(c === 0 ? "#c84a3a" : "#8a8478")}" opacity="0.7"/>`; }
    s += g; }
  return s;
}
// the quilt (kakebuton) close: an indigo kasuri pattern of small crosses, quilting stitches, the white collar cloth
function quiltDetail(d, P, fu, tn) {
  const id = uid("qd");
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  let x = ""; for (let i = 0; i < 70; i++) { const p = P(lerp(fu.x0 - 0.04, fu.x1 + 0.04, hash(i * 2.7 + 5)), fu.h + 0.02 + hash(i * 3.9) * 0.1, lerp(2.06, 2.5, hash(i * 1.3))), r = Math.max(1.2, p.s * 0.008); x += `M${n(p.x - r)},${n(p.y)} l${n(r * 2)},0 M${n(p.x)},${n(p.y - r)} l0,${n(r * 2)} `; }
  s += `<path d="${x}" stroke="${tn("#c8d4e8")}" stroke-width="1.2" opacity="0.55"/>`;
  s += [0.33, 0.66].map((u) => { const a = P(lerp(fu.x0, fu.x1, u), fu.h + 0.12, 2.5), b = P(lerp(fu.x0, fu.x1, u) + 0.03, 0.02, 2.06); return `<path d="M${pt(a)} Q${n((a.x + b.x) / 2 - 8)},${n((a.y + b.y) / 2)} ${pt(b)}" stroke="${tn("#a8b8d4")}" stroke-width="1.2" stroke-dasharray="4 4" fill="none" opacity="0.6"/>`; }).join("");
  return s + `</g>`;
}
// the steep stairs close: worn pale centres on every tread nosing, chips on the edges, grain on risers + treads, rail
// brackets, and the light from the room below washing up the lowest treads and the walls
function stairsDetail(P, step, N, top, tn) {
  let s = "";
  for (let i = N - 1; i >= 0; i--) {
    const a = step(i), b = step(i + 1);
    s += grain(Pq(P, [[-0.42, b.Y - 0.01, a.Z], [0.42, b.Y - 0.01, a.Z], [0.42, a.Y + 0.01, a.Z], [-0.42, a.Y + 0.01, a.Z]]), tn("#3a2412"), 400 + i, { lines: 4, op: 0.45, knots: 1 });
    const c = P(0.02 + jit(i, 0.04), b.Y, a.Z - 0.02), w = 0.15 * c.s;
    s += cut(c.x, c.y, w, 0.012 * c.s, 410 + i, tn("#d8a468"), `opacity="0.45"`, 12, 0.25);
    if (hash(i * 7.7) > 0.4) { const p = P(-0.36 + hash(i * 3) * 0.72, b.Y, a.Z), r = 0.016 * p.s; s += cut(p.x, p.y + r * 0.3, r * 1.4, r * 0.5, 420 + i, tn("#2e1c0e"), `opacity="0.8"`, 7, 0.35); }
  }
  // rail brackets
  for (let i = 1; i < N; i += 4) { const st = step(i), p = P(-0.4, st.Y + 0.9, st.Z), q = P(-0.45, st.Y + 0.84, st.Z); s += `<path d="M${pt(p)} L${n(p.x)},${n(p.y + (q.y - p.y) * 0.6)} L${pt(q)}" stroke="${tn("#4a3c30")}" stroke-width="${n(Math.max(1, p.s * 0.01))}" fill="none"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1, p.s * 0.008))}" fill="${tn("#6a5a48")}"/>`; }
  s += `<path d="M${pt(P(-0.405, 0.92, 1.4))} L${pt(P(-0.405, top.Y + 0.92, top.Z))}" stroke="${tn("#c89a64")}" stroke-width="2" opacity="0.6"/>`;
  // the light from below: warm flat steps of light on the lowest treads, up the wainscot and the plaster
  const wash = [[0, 0.55], [1, 0.4], [2, 0.26], [3, 0.14]].map(([i, a]) => { const st = step(i), nx = step(i + 1); return poly(Pq(P, [[-0.45, nx.Y, st.Z - 0.3], [0.45, nx.Y, st.Z - 0.3], [0.45, nx.Y, st.Z], [-0.45, nx.Y, st.Z]]), "#ffb860", `opacity="${a}"`); }).join("");
  const walls = [-1, 1].map((sd) => [[1.2, 0.26], [0.7, 0.18]].map(([h, a]) => poly(Pq(P, [[sd * 0.449, -0.2, 1.4], [sd * 0.449, h + 0.4, 1.4 + h * 0.6], [sd * 0.449, h, 2.4], [sd * 0.449, -0.2, 2.2]]), "#ffb860", `opacity="${a}"`)).join("")).join("");
  return s + `<g ${SCR}>${wash}${walls}</g>`;
}

// the van cabin close: stitched seams + piping on the bench and the front seats, headrest posts, a perforated headliner
// with a dome light and grab handles, the driver (cropped at the left edge, his arm to the wheel), the laps on the cushion
function vanCabin(t, N) {
  const st = (d, c = "#2a3038", w = 2.4) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.8"/>`;
  let s = "";
  // headliner: perforation dots, a dome light, two grab handles over the side windows
  let dots = ""; for (let y = 40; y < 340; y += 26) for (let x = -80 + (y / 26 % 2) * 13; x < 1180; x += 26) dots += `M${x},${y} l0.1,0 `;
  s += `<path d="${dots}" stroke="#b4ae9e" stroke-width="3.4" stroke-linecap="round" opacity="0.7"/>`;
  s += `<rect x="470" y="250" width="140" height="56" rx="14" fill="#e8e4d8" ${ik(2)}/><rect x="484" y="262" width="112" height="32" rx="8" fill="#f6f0d8"/><path d="M490,270 l100,0" stroke="#fffaf0" stroke-width="4" opacity="0.8"/>`;
  s += [[110, 300, -22], [960, 300, 22]].map(([x, y, r]) => G(tl(x, y, r), `<path d="M-60,0 Q-60,34 -40,34 L40,34 Q60,34 60,0" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-60,0 Q-60,34 -40,34 L40,34 Q60,34 60,0" stroke="#6a6e76" stroke-width="16" fill="none" stroke-linecap="round"/>`)).join("");
  // bench back: three seat backs divided by stitched seams, piping along the top, a worn patch
  s += st("M375,770 Q370,960 372,1180 M705,770 Q710,960 708,1180") + `<path d="M196,772 L884,772" stroke="#6e7886" stroke-width="5" opacity="0.8"/>` + st("M200,800 Q540,790 880,800", "#3a424e", 2) + cut(540, 1010, 90, 40, 701, "#6a7482", `opacity="0.35"`, 12, 0.2);
  s += [[300, 690], [640, 690]].map(([x, y]) => `<rect x="${x + 34}" y="${y + 88}" width="9" height="30" fill="#9a9ca2" ${ik(1.4)}/><rect x="${x + 97}" y="${y + 88}" width="9" height="30" fill="#9a9ca2" ${ik(1.4)}/>` + st(`M${x + 14},${y + 20} Q${x + 70},${y + 12} ${x + 126},${y + 20}`, "#3e4652", 2)).join("");
  return s;
}
function vanLaps(seat, k, N) {
  const U = UNC.map((u) => T(u, N)), KC = T(KENTA, N), GC = T(GRAMPS, N);
  const lap = (x, hw, pants, pantsS, kneeY, shin, shinS, shoe, kid = 0) => {
    // one lap: the thighs come toward us from the hips on the cushion (lit tops in the cloth colour, the knee fronts a shade
    // darker), a crease between them, the cushion pressed down round the hips; shins drop into the foot-well
    let o = `<path d="M${n(x - hw * 1.08)},${seat - 4} Q${n(x)},${seat + 10} ${n(x + hw * 1.08)},${seat - 4}" stroke="#2e343e" stroke-width="7" fill="none" opacity="0.5"/>`;
    for (const g of [-1, 1]) {
      const kx = x + g * hw * 0.5, kw = hw * (kid ? 0.44 : 0.52);
      if (shin) o += `<path d="M${n(kx - kw * 0.5)},${kneeY} L${n(kx - kw * 0.42)},${kneeY + 170} L${n(kx + kw * 0.42)},${kneeY + 170} L${n(kx + kw * 0.5)},${kneeY} Z" fill="${shin}" ${ik(2)}/><path d="M${n(kx + kw * 0.18)},${kneeY + 14} L${n(kx + kw * 0.22)},${kneeY + 160}" stroke="${shinS}" stroke-width="${n(kw * 0.28)}" opacity="0.5"/>` + (shoe ? `<path d="M${n(kx - kw * 0.6)},${kneeY + 150} Q${n(kx)},${kneeY + 140} ${n(kx + kw * 0.6)},${kneeY + 150} L${n(kx + kw * 0.7)},${kneeY + 190} L${n(kx - kw * 0.7)},${kneeY + 190} Z" fill="${shoe}" ${ik(2)}/>` : "");
    }
    const L = x - hw, R = x + hw, kL = x - hw * 1.02, kR = x + hw * 1.02;
    o += `<path d="M${n(L)},${seat - 14} L${n(R)},${seat - 14} Q${n(kR + 2)},${n(kneeY - 10)} ${n(kR - 4)},${kneeY} Q${n(x + hw * 0.5)},${n(kneeY + 22)} ${n(x + 3)},${kneeY + 4} Q${n(x)},${kneeY} ${n(x - 3)},${kneeY + 4} Q${n(x - hw * 0.5)},${n(kneeY + 22)} ${n(kL + 4)},${kneeY} Q${n(kL - 2)},${n(kneeY - 10)} ${n(L)},${seat - 14} Z" fill="${pants}" ${ik(2.2)}/>`;
    o += `<path d="M${n(kL + 3)},${n(kneeY - 6)} Q${n(x - hw * 0.5)},${n(kneeY + 10)} ${n(x - 2)},${n(kneeY - 2)} M${n(x + 2)},${n(kneeY - 2)} Q${n(x + hw * 0.5)},${n(kneeY + 10)} ${n(kR - 3)},${n(kneeY - 6)}" stroke="${pantsS}" stroke-width="${n(hw * 0.16)}" fill="none" opacity="0.75" stroke-linecap="round"/>`;
    o += `<path d="M${n(x)},${seat - 10} Q${n(x + 2)},${n((seat + kneeY) / 2)} ${n(x)},${kneeY} M${n(x - hw * 0.55)},${seat - 8} q${n(hw * 0.2)},14 ${n(hw * 0.12)},${n(kneeY - seat - 4)} M${n(x + hw * 0.62)},${seat - 6} q${n(-hw * 0.16)},12 ${n(-hw * 0.06)},${n(kneeY - seat - 8)}" stroke="${pantsS}" stroke-width="2.4" fill="none" opacity="0.7"/>`;
    return o;
  };
  // left to right: the broad uncle, the thin uncle, Kenta (shorts, bare knees, socks + shoes), Grandpa (jinbei shorts, thin
  // shins, bare feet), the round uncle. Knees come toward us over the cushion edge
  let s = lap(250, 80, U[0].pants, U[0].shirtS, 1352, U[0].pants, U[0].shirtS, U[0].shoe) + lap(406, 62, U[1].pants, mix(U[1].pants, "#000000", 0.35), 1356, U[1].pants, mix(U[1].pants, "#000000", 0.35), U[1].shoe) + lap(826, 80, U[2].pants, mix(U[2].pants, "#000000", 0.3), 1352, U[2].pants, mix(U[2].pants, "#000000", 0.3), U[2].shoe);
  s += lap(668, 62, GC.jin, GC.jinS, 1360, GC.skin, GC.skinS, null);
  // Kenta: shorts to above the knee, then bare knees + shins down into the gap, socks and blue shoes at the floor
  s += [-1, 1].map((g) => { const kx = 540 + g * 25; return `<path d="M${kx - 20},1350 Q${kx - 24},1386 ${kx - 8},1394 Q${kx + 12},1396 ${kx + 20},1380 L${kx + 20},1350 Z" fill="${KC.skin}" ${ik(2)}/><path d="M${kx - 9},1378 q9,-7 18,0" stroke="${KC.skinS}" stroke-width="2.4" fill="none"/>`; }).join("") + lap(540, 50, KC.shorts, KC.shortsS, 1350, KC.skin, KC.skinS, KC.shoe, 1) + [-1, 1].map((g) => `<rect x="${540 + g * 25 - 17}" y="${1350 + 128}" width="34" height="18" fill="${KC.sock}" ${ik(1.6)}/>`).join("");
  return s;
}
// the driver: cropped at the left edge, a grey work jacket, his near arm to the wheel at the bottom left (hand at ten o'clock)
function vanDriver(N) {
  const J = tone("#5e6662", N), JS = tone("#454c4a", N), sk = tone("#d49a72", N), skS = tone("#b07a54", N);
  let s = `<path d="M-120,1920 L-120,1360 Q-40,1300 90,1330 Q170,1360 180,1460 L190,1920 Z" fill="${J}" ${ik(3)}/><path d="M40,1330 L60,1920" stroke="${JS}" stroke-width="5"/><path d="M-20,1400 l60,0 l0,50 l-60,0 Z" fill="none" stroke="${JS}" stroke-width="3"/>`;
  s += sleeve([120, 1400], [250, 1640], 110, 96, J, 3, JS) + bones([{ p: [[250, 1640], [318, 1760]], w: 62, c: sk, sh: skS, lw: 3 }]);
  // the wheel: rim seen at a slant, the column going down
  s += `<ellipse cx="200" cy="1900" rx="250" ry="130" fill="none" stroke="${INK}" stroke-width="44"/><ellipse cx="200" cy="1900" rx="250" ry="130" fill="none" stroke="#2a2c30" stroke-width="34"/><path d="M70,1830 q60,-30 140,-34" stroke="#4a4e56" stroke-width="8" fill="none" opacity="0.7"/>`;
  s += lwk(4.2, () => hand(322, 1768, 40, 17 * 4.2, sk, skS, "fist", { flip: 1 })) + `<path d="M260,1838 Q330,1790 400,1806" stroke="#2a2c30" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M270,1826 Q330,1792 392,1800" stroke="#4a4e56" stroke-width="6" fill="none" opacity="0.8"/>`;
  return s;
}
// weathering on the Jizo (statue cm frame): pitted stone, hairline cracks, moss in the folds and on the plinth, lichen,
// the bib's cloth folds, frayed hem and sun-faded red, the knitted cap's ribs. f = the rain tint
function jizoWeather(f, broken, top) {
  let s = "", pit = "";
  for (let i = 0; i < 70; i++) { const y = -34 - hash(i * 2.9) * (Math.abs(top) - 34), half = 20 - (Math.abs(y) - 34) / 62 * 8, x = jit(i * 4.3, half * 0.9); pit += `M${n(x)},${n(y)} l0.6,0.3 `; }
  for (let i = 0; i < 30; i++) pit += `M${n(jit(i * 7.1, 30))},${n(-2 - hash(i * 3.3) * 26)} l0.6,0.3 `;
  s += `<path d="${pit}" stroke="${f("#6a665c")}" stroke-width="1.1" stroke-linecap="round" opacity="0.7"/>`;
  s += `<path d="M14,-40 l-3,-8 l2,-6 l-3,-7 M-17,-50 l3,-5 l-1,-6 M-30,-12 l5,-4 l3,2" stroke="${f("#4e4a42")}" stroke-width="0.6" fill="none"/>`;
  s += [[-18, -36, 5, 2.2], [17, -38, 4, 2], [-8, -31, 6, 1.6], [-34, -14, 5, 3], [30, -2, 6, 2.4], [-14, -92, 3, 1.4]].map(([x, y, rx, ry], i) => cut(x, y, rx, ry, 600 + i, f(i % 2 ? "#5e7e30" : "#7a9a3e"), `opacity="0.9"`, 9, 0.35)).join("");
  s += [[4, -44, 1.4], [-10, -54, 1], [12, -60, 1.2], [-20, -20, 1.6], [22, -8, 1.2]].map(([x, y, r], i) => cut(x, y, r, r * 0.8, 620 + i, f(i % 2 ? "#d8b048" : "#c8c8a8"), `opacity="0.8"`, 7, 0.3)).join("");
  // bib folds, a faded band, the frayed hem
  s += `<path d="M-8,-86 Q-6,-78 -9,-70 M2,-85 Q4,-76 1,-66 M10,-86 Q8,-79 10,-71" stroke="${f("#7a1a16")}" stroke-width="0.7" fill="none" opacity="0.8"/><path d="M-14,-86 Q0,-79 14,-86 L14,-84 Q0,-77 -14,-84 Z" fill="${f("#e07060")}" opacity="0.45"/>`;
  s += `<path d="${Array.from({ length: 12 }, (_, i) => { const x = -11 + i * 2, y = -70 + Math.abs(x) * 0.5 + (x > -1 && x < 1 ? 7 : 0); return `M${x},${n(y + 0.5)} l${n(jit(i * 3, 0.4))},${n(1 + hash(i) * 1.2)}`; }).join(" ")}" stroke="${f("#a8302a")}" stroke-width="0.4"/>`;
  return s;
}
function jizoCapRibs(f) { return `<path d="${Array.from({ length: 9 }, (_, i) => { const x = -8 + i * 2; return `M${x},-4.6 Q${n(x * 0.85)},-9 ${n(x * 0.5)},-12.6`; }).join(" ")}" stroke="${f("#8a1e1a")}" stroke-width="0.4" fill="none" opacity="0.8"/>`; }
// the country road edge (jizo set): asphalt speckle, cracks + a patch, a crumbled edge with gravel, a wobbly side line
function roadDetail(P, f) {
  let sp = "";
  for (let i = 0; i < 220; i++) { const p = P(lerp(-14, 14, hash(i * 1.9)), 0, lerp(6.2, 9, hash(i * 3.1))); sp += `M${n(p.x)},${n(p.y)} l1,0.4 `; }
  let s = `<path d="${sp}" stroke="${f("#9a9a9c")}" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`;
  s += poly(Pq(P, [[1.2, 0, 7.0], [3.8, 0, 7.0], [3.9, 0, 7.8], [1.1, 0, 7.9]]), f("#5e5e62"), `opacity="0.7"`);
  s += `<path d="M${pt(P(-3, 0, 6.6))} L${pt(P(-2.2, 0, 7.2))} L${pt(P(-2.4, 0, 7.9))} M${pt(P(-2.2, 0, 7.2))} L${pt(P(-1.4, 0, 7.3))}" stroke="${f("#4a4a4e")}" stroke-width="1.6" fill="none"/>`;
  const edge = Array.from({ length: 60 }, (_, i) => P(-14 + i * 0.47, 0, 6.2 - hash(i * 5.1) * 0.12));
  s += `<path d="M${edge.map(pt).join(" L")}" stroke="${f("#8a8270")}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
  s += `<path d="M${Array.from({ length: 50 }, (_, i) => pt(P(-14 + i * 0.57, 0, 6.3 + jit(i * 2.3, 0.015)))).join(" L")}" stroke="${f("#e4e2d6")}" stroke-width="3.4" fill="none"/>`;
  s += pebbles(P, -14, 14, 5.7, 6.2, 0, 90, 811, 0, ["#8a8476", "#a8a294", "#6e6a60"].map(f));
  return s;
}
// the grass verge by the Jizo: flat patches of darker + sun-dried grass, blade strokes thick near, clover, a worn path
function vergeDetail(P, f) {
  let s = [[-3, 4.2, 2.2], [2.6, 3.4, 1.6], [-1.2, 1.6, 1.4], [4, 1.4, 1.8], [-5, 2.2, 1.6]].map(([X, Z, r], i) => { const p = P(X, 0, Z); return cut(p.x, p.y, r * p.s * 0.5, r * p.s * 0.12, 830 + i, f(i % 2 ? "#6a8a3e" : "#94a85a"), `opacity="0.55"`, 12, 0.3); }).join("");
  s += poly(Pq(P, [[-0.9, 0.001, 2.75], [0.4, 0.001, 2.75], [0.9, 0.001, 6.2], [-0.2, 0.001, 6.2]]), f("#9a9468"), `opacity="0.45"`);
  let d = "";
  for (let i = 0; i < 420; i++) { const Z = 0.5 + hash(i * 2.9) ** 1.6 * 5.6, p = P(lerp(-8, 8, hash(i * 1.7)), 0, Z), h = p.s * (0.05 + hash(i * 3.1) * 0.05), lean = jit(i * 5.3, 0.5); if (p.x < -200 || p.x > 1300) continue; d += `M${n(p.x)},${n(p.y)} q${n(lean * h * 0.3)},${n(-h * 0.5)} ${n(lean * h)},${n(-h)} `; }
  s += `<path d="${d}" stroke="${f("#4e7434")}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  s += Array.from({ length: 16 }, (_, i) => { const p = P(lerp(-5, 5, hash(i * 7.1)), 0, 1 + hash(i * 4.3) * 4), r = p.s * 0.02; return [0, 120, 240].map((a) => `<circle cx="${n(p.x + Math.cos(a * RAD) * r)}" cy="${n(p.y + Math.sin(a * RAD) * r * 0.5)}" r="${n(r * 0.8)}" fill="${f("#5e8a3e")}"/>`).join(""); }).join("");
  return s;
}
// the kei van from the side, close enough to read: two-tone body, panel seams, the sliding-door rail, door handles, a mirror
// on its stalk, bumpers, a blank plate, dirt on the sills, tyres with tread and hubs that turn (turn deg)
function keiVanBody(o) {
  const b = o.col || "#a6c4bc", bS = "#7e9e96", bL = "#c4dcd6", gl = "#3a4a54", turn = o.turn || 0;
  let s = `<ellipse cx="0" cy="2" rx="190" ry="10" fill="url(#hssoft)"/>`;
  s += `<path d="M-170,-24 L-170,-150 Q-168,-176 -140,-178 L120,-178 Q150,-176 158,-150 L176,-90 Q182,-70 180,-24 Z" fill="${b}" ${ik(1.6)}/>`;
  s += `<path d="M-170,-60 L180,-60 L180,-24 L-170,-24 Z" fill="${bS}" opacity="0.45"/><path d="M-166,-172 Q-120,-176 140,-174" stroke="${bL}" stroke-width="3" fill="none"/>`;
  s += `<path d="M-160,-150 L-160,-96 L-60,-96 L-60,-166 L-140,-166 Q-158,-164 -160,-150 Z M-50,-166 L-50,-96 L60,-96 L60,-166 Z M70,-166 L118,-166 Q140,-164 146,-146 L162,-96 L70,-96 Z" fill="${gl}" ${ik(1.2)}/>`;
  s += `<path d="M-150,-160 L-130,-104 M-40,-160 L-20,-104 M80,-160 L100,-104" stroke="#8aa0ac" stroke-width="5" opacity="0.35"/>`;
  s += [-110, -10, 30].map((hx2) => `<circle cx="${hx2}" cy="-118" r="14" fill="#1e2228"/>`).join("") + `<circle cx="100" cy="-118" r="13" fill="#1e2228"/>`;
  // seams: the sliding door (rail along the lower body), the front door, the bonnet line; handles
  s += `<path d="M-60,-170 L-60,-28 M64,-170 L64,-28 M150,-96 L170,-34 M-60,-92 L-170,-92" stroke="${bS}" stroke-width="2.2" fill="none"/><path d="M-170,-50 L-60,-50" stroke="#5a6a66" stroke-width="3"/>`;
  s += rect(-80, -86, 16, 5, "#5a5a5a", ik(0.6)) + rect(44, -86, 16, 5, "#5a5a5a", ik(0.6));
  // the mirror on its stalk at the A-pillar
  s += `<path d="M140,-108 L156,-118" stroke="#2a2a2e" stroke-width="3"/><path d="M152,-132 L170,-132 L172,-110 L154,-110 Z" fill="#2a2a2e" ${ik(1)}/>`;
  // bumpers, a blank plate, lamps, dirt on the sill
  s += rect(-176, -34, 40, 14, "#8a8a88", ik(1)) + rect(150, -34, 34, 14, "#8a8a88", ik(1)) + `<rect x="168" y="-90" width="12" height="16" rx="3" fill="#f4e8b8" ${ik(1)}/><rect x="-174" y="-70" width="8" height="14" rx="2" fill="#c8483a" ${ik(0.8)}/>`;
  s += `<path d="M-170,-30 ${Array.from({ length: 18 }, (_, i) => `L${-160 + i * 19},${n(-36 - hash(i * 3.3) * 8)}`).join(" ")} L180,-30 L180,-24 L-170,-24 Z" fill="#8a7a5a" opacity="0.45"/>`;
  // wheels: arch shadow, tyre with tread blocks, a steel wheel with lug nuts and holes that turn
  for (const wx of [-110, 110]) {
    s += `<path d="M${wx - 38},-24 A38,38 0 0,1 ${wx + 38},-24 Z" fill="#14161a"/>`;
    const tread = Array.from({ length: 18 }, (_, i) => { const a = (i * 20) * RAD; return `M${n(Math.cos(a) * 26)},${n(Math.sin(a) * 26)} L${n(Math.cos(a) * 30)},${n(Math.sin(a) * 30)}`; }).join(" ");
    const holes = [0, 1, 2, 3, 4, 5].map((i) => { const a = i * 60 * RAD; return `<ellipse cx="${n(Math.cos(a) * 9.5)}" cy="${n(Math.sin(a) * 9.5)}" rx="2.6" ry="1.8" transform="rotate(${i * 60} ${n(Math.cos(a) * 9.5)} ${n(Math.sin(a) * 9.5)})" fill="#4a4a4c"/>`; }).join("");
    const lugs = [0, 1, 2, 3].map((i) => { const a = (i * 90 + 45) * RAD; return `<circle cx="${n(Math.cos(a) * 4.6)}" cy="${n(Math.sin(a) * 4.6)}" r="1.1" fill="#d8d8d4" ${ik(0.3)}/>`; }).join("");
    s += `<circle cx="${wx}" cy="-20" r="30" fill="#1e1e22" ${ik(1.4)}/>` + G(`translate(${wx},-20) rotate(${n(turn)})`, `<path d="${tread}" stroke="#3a3a40" stroke-width="2.4"/><circle r="17" fill="#b4b4b0" ${ik(1)}/><circle r="15" fill="none" stroke="#8a8a86" stroke-width="1"/>${holes}<circle r="6.4" fill="#c8c8c4" ${ik(0.6)}/>${lugs}<path d="M-12,-8 A14,14 0 0,1 8,-12" stroke="#e8e8e4" stroke-width="1.4" fill="none" opacity="0.7"/>`);
  }
  return s;
}

// ---------------------------------------------------------------- DETAIL: people (cm, in each body's own frame)
// two-tone skin: a flat shade on the far side of the face and under the jaw, clipped to the head shape (no gradient)
function faceShade(d, hx, hy, rx, ry, fx, col, a = 0.32) {
  const id = uid("fs"), g = fx > 0.05 ? -1 : 1;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="${a}"><ellipse cx="${n(hx + g * rx * 1.18)}" cy="${n(hy + ry * 0.2)}" rx="${n(rx * 0.62)}" ry="${n(ry * 1.2)}" fill="${col}"/><ellipse cx="${n(hx)}" cy="${n(hy + ry * 1.28)}" rx="${n(rx * 0.95)}" ry="${n(ry * 0.42)}" fill="${col}"/></g>`;
}
// fine strands over a hair mass: lines from a crown point fanning down to an edge, dark + light, a few loose flyaways
function strands(cx, cy, pts, seed, dark, light, w = 0.28) {
  let d = "", l = "";
  pts.forEach((p, i) => { const mx = (cx + p.x) / 2 + jit(seed + i * 3.1, 0.8), my = (cy + p.y) / 2 - 0.6 + jit(seed + i * 5.3, 0.5), seg = `M${n(cx + jit(seed + i, 1.2))},${n(cy + jit(seed + i * 2, 0.6))} Q${n(mx)},${n(my)} ${n(p.x)},${n(p.y)} `; if (i % 3 === 1) l += seg; else d += seg; });
  return `<path d="${d}" stroke="${dark}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${l}" stroke="${light}" stroke-width="${n(w * 0.9)}" fill="none" stroke-linecap="round" opacity="0.45"/>`;
}
function kentaHairDetail(rx, ex, C, ad) {
  const pts = Array.from({ length: 14 }, (_, i) => { const u = i / 13; return { x: lerp(rx * 0.86, -rx * 0.86, u) + ex * 0.4, y: -7 - Math.sin(u * Math.PI) * 0.5 - hash(i * 3.3 + ad) * 0.9 }; });
  let s = strands(0.8 + ex * 0.3, -13, pts, 31, C.hairS, C.hairL, 0.26);
  // a sheen band across the crown (flat), split fringe tips, two flyaway hairs
  s += `<path d="M${n(-6.4 + ex * 0.3)},-9.6 Q${n(ex * 0.3)},-12.4 ${n(6 + ex * 0.3)},-10 Q${n(ex * 0.3)},-11.4 ${n(-6.4 + ex * 0.3)},-9.6 Z" fill="${C.hairL}" opacity="0.35"/>`;
  s += `<path d="M${n(-rx * 0.7)},-11.2 q-1.2,-1.4 -0.4,-2.6 M${n(rx * 0.55)},-12 q1.4,-0.9 1.2,-2.2" stroke="${C.hair}" stroke-width="0.22" fill="none" stroke-linecap="round"/>`;
  return s;
}
// clothes: the T-shirt (armhole seams, drag folds from the armpit, a stitched hem, collar rib), the shorts (side seam, pocket,
// stitched hems, crotch folds). d = facing
function kentaCloth(C, d, ty0, ty1, tw, pj, ad) {
  const st = (dd, c, w = 0.3) => `<path d="${dd}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="0.9 0.6" stroke-linecap="round" opacity="0.8"/>`;
  const top = ad ? C.hoodieS : pj ? C.pjS : C.shirtS;
  let s = [-1, 1].map((g) => `<path d="M${n(g * (tw - 3))},${n(ty0 - 0.4)} Q${n(g * (tw - 4))},${n(ty0 + 5)} ${n(g * (tw - 0.8))},${n(ty0 + 10)}" stroke="${top}" stroke-width="0.4" fill="none" opacity="0.8"/>`).join("");
  s += `<path d="M${n(d * (tw - 1.5))},${n(ty0 + 11)} Q${n(d * 6)},${n(ty0 + 18)} ${n(d * 2)},${n(ty1 - 7)} M${n(-d * (tw - 1.5))},${n(ty0 + 12)} Q${n(-d * 8)},${n(ty0 + 20)} ${n(-d * 6)},${n(ty1 - 9)} M${n(-tw * 0.6)},${n(ty1 - 4)} q${n(tw * 0.3)},-1.2 ${n(tw * 0.6)},0.2" stroke="${top}" stroke-width="0.45" fill="none" opacity="0.65"/>`;
  s += st(`M${n(-tw + 1)},${n(ty1 - 2.6)} Q0,${n(ty1 + 0.2)} ${n(tw - 1)},${n(ty1 - 2.6)}`, top);
  if (!pj && !ad) {
    s += `<path d="M${n(d * 12.8)},-64 L${n(d * 13.4)},-46.5 M${n(d * 9)},-64 q${n(d * 2.6)},2.6 ${n(d * 3.8)},6" stroke="${C.shortsS}" stroke-width="0.45" fill="none"/>` + st(`M-13.2,-47.6 L-2,-46.2 M2,-46.2 L13.2,-47.6`, C.shortsS) + `<path d="M-1.2,-56 l-2.4,6 M1.2,-56 l2.6,5.6 M-6,-52 q2,1 4,0.4" stroke="${C.shortsS}" stroke-width="0.4" fill="none" opacity="0.8"/>`;
  }
  return s;
}
// Grandpa's work clothes: the jinbei hem stitched, chest drag folds, a side slit, a striped tenugui towel tucked in his
// waistband; on the shorts a darker patch over the bad right knee, sewn on with big stitches
function grandpaCloth(C, d, ty0, ty1, lean, sit = 0) {
  const st = (dd, c, w = 0.35) => `<path d="${dd}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="1 0.7" opacity="0.85"/>`;
  let s = st(`M-16.4,${n(ty1 - 1.6)} Q0,${n(ty1 + 1.4)} 16.4,${n(ty1 - 1.6)}`, C.jinL) + `<path d="M${n(-d * 17.6)},${n(ty1 - 7)} l${n(d * 0.6)},7 M${n(d * 9 + lean)},${n(ty0 + 6)} Q${n(d * 12)},${n(ty0 + 16)} ${n(d * 15)},${n(ty0 + 20)} M${n(-d * 8 + lean)},${n(ty0 + 5)} Q${n(-d * 12)},${n(ty0 + 14)} ${n(-d * 15)},${n(ty0 + 17)}" stroke="${C.jinS}" stroke-width="0.55" fill="none"/>`;
  const tx = -d * 11, ty = ty1 - 3;
  if (!sit) s += `<path d="M${n(tx - 3)},${n(ty)} L${n(tx + 3)},${n(ty)} L${n(tx + 3.4 + d * 0.6)},${n(ty + 14)} Q${n(tx)},${n(ty + 15)} ${n(tx - 2.6 + d * 0.6)},${n(ty + 14)} Z" fill="${C.tie}" ${ik(0.4)}/><path d="M${n(tx - 2.8)},${n(ty + 4)} L${n(tx + 3.1)},${n(ty + 4)} M${n(tx - 2.7)},${n(ty + 11)} L${n(tx + 3.3)},${n(ty + 11)}" stroke="${C.jinL}" stroke-width="0.8"/><path d="M${n(tx)},${n(ty + 1)} l${n(d * 0.4)},12" stroke="#c8c0ae" stroke-width="0.35"/>`;
  return s;
}
function grandpaKnee(l, C) {
  const x = l.knee[0], y = l.knee[1] - 6;
  return `<path d="M${n(x - 4.6)},${n(y - 4)} L${n(x + 4.4)},${n(y - 4.4)} L${n(x + 4.8)},${n(y + 3.6)} L${n(x - 4.4)},${n(y + 3.8)} Z" fill="${C.jinS}" ${ik(0.35)}/><path d="M${n(x - 4.2)},${n(y - 3.4)} L${n(x + 4)},${n(y - 3.8)} L${n(x + 4.3)},${n(y + 3.1)} L${n(x - 4)},${n(y + 3.3)} Z" fill="none" stroke="${C.jinDot}" stroke-width="0.3" stroke-dasharray="0.8 0.6"/>`;
}
// Grandma: folds in the plum top, the apron hem stitched and hanging in soft folds, creases at the monpe knees
function grandmaCloth(C, d) {
  const st = (dd, c) => `<path d="${dd}" stroke="${c}" stroke-width="0.35" fill="none" stroke-dasharray="0.9 0.6" opacity="0.85"/>`;
  let s = `<path d="M-14,-96 Q-10,-92 -9,-86 M14,-96 Q10,-92 9,-86 M${d * 15},-76 Q${d * 12},-72 ${d * 10},-70" stroke="${C.topS}" stroke-width="0.55" fill="none" opacity="0.9"/>`;
  s += st("M-14.6,-42.4 Q0,-38.6 14.6,-42.4", C.apronC) + `<path d="M-7,-72 Q-8,-56 -9,-42 M3,-74 Q4,-58 5,-41 M10,-70 Q11,-56 12,-42" stroke="${C.apronS}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
  s += [-1, 1].map((g) => `<path d="M${g * 4.4},-20 q${g * 2},1.4 ${g * 4},0 M${g * 4.2},-14 q${g * 2},1 ${g * 4.2},-0.4" stroke="${C.monpeS}" stroke-width="0.5" fill="none"/>`).join("");
  return s;
}
function grandmaHairDetail(ex, C) {
  const bx = -ex * 0.6;
  let s = `<path d="M${n(bx - 5)},-11 Q${n(bx)},-16.6 ${n(bx + 5)},-11 M${n(bx - 4.4)},-12.6 Q${n(bx + 0.6)},-15.6 ${n(bx + 4)},-10.4 M${n(bx - 2.6)},-14.6 Q${n(bx + 2)},-15.4 ${n(bx + 3)},-12.6" stroke="${C.hairS}" stroke-width="0.3" fill="none"/>`;
  s += strands(ex * 0.3, -8.4, Array.from({ length: 12 }, (_, i) => { const u = i / 11, a = Math.PI * (1.05 + u * 0.9); return { x: Math.cos(a) * 9 + ex * 0.2, y: -2 + Math.sin(a) * 9.6 }; }), 57, C.hairS, C.hairL, 0.24);
  return s + `<path d="M-8.4,-6 q-0.8,-1.6 -0.2,-3 M8.2,-6.4 q1,-1.4 0.4,-3" stroke="${C.hairL}" stroke-width="0.25" fill="none"/>`;
}
function grandpaHairDetail(ex, C) {
  return [-1, 1].map((g) => { const ox = g * 8.7 + ex * 0.2; return `<path d="M${n(ox - g * 0.6)},-6.6 q${g * 1.4},0.6 ${g * 1.8},2.4 M${n(ox)},-4.4 q${g * 1.6},0.8 ${g * 1.6},3 M${n(ox + g * 0.4)},-1.6 q${g * 1.2},0.8 ${g * 1},2.6 M${n(ox - g * 0.2)},0.6 q${g},0.6 ${g * 0.6},2" stroke="${C.hairS}" stroke-width="0.22" fill="none" stroke-linecap="round"/>`; }).join("");
}
// the three uncles: each one's own wear. v0 a pen clipped in the coverall pocket + knee-worn sleeves, v1 the ribbed
// undershirt, v2 the polo's rib collar and a sweat mark under the arm
function uncleCloth(C, v, d, ty0, ty1) {
  if (v === 0) return `<rect x="${n(-d * 11.6)}" y="${ty0 + 8}" width="1.1" height="5" fill="#2a3a6a" ${ik(0.3)}/><path d="M-19.5,${ty1 - 6} Q0,${ty1 - 3} 19.5,${ty1 - 6} M${d * 3},${ty0 + 20} q${d * 4},2 ${d * 8},1" stroke="${C.shirtS}" stroke-width="0.5" fill="none" stroke-dasharray="1 0.7"/>`;
  if (v === 1) return `<path d="${Array.from({ length: 14 }, (_, i) => `M${-16 + i * 2.5},${ty0 + 8} L${-16.4 + i * 2.5},${ty1 - 1}`).join(" ")}" stroke="${C.shirtS}" stroke-width="0.25" opacity="0.45"/>`;
  return `<path d="M-6.6,${ty0 - 0.6} Q0,${ty0 + 2.6} 6.6,${ty0 - 0.6}" stroke="${C.shirtS}" stroke-width="0.7" fill="none" stroke-dasharray="0.5 0.4"/>` + cut(d * 16, ty0 + 16, 3, 5, 77, C.shirtS, `opacity="0.35"`, 9, 0.2);
}
function uncleHairDetail(v, ex, C) {
  if (v === 0) return "";
  const pts = Array.from({ length: 10 }, (_, i) => { const u = i / 9; return { x: lerp(-8.6, 8.6, u) + ex * 0.2, y: v === 1 ? -9.6 : -6.8 - Math.sin(u * Math.PI) * 0.6 }; });
  return strands(ex * 0.2, -13.4, pts, 70 + v, C.hairS, mix(C.hair, "#8a8a9a", 0.4), 0.26);
}
// fingertips: nails with a pale moon on every open hand, a crease at each middle joint
function handNails(fing, fw, skin, skinS, lw) {
  return fing.map((q) => { const a = Math.atan2(q[2].y - q[1].y, q[2].x - q[1].x), c = { x: q[2].x - Math.cos(a) * fw * 0.32, y: q[2].y - Math.sin(a) * fw * 0.32 }; return `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(fw * 0.32)}" ry="${n(fw * 0.27)}" transform="rotate(${n(a / RAD)} ${n(c.x)} ${n(c.y)})" fill="${mix(skin, "#ffffff", 0.4)}" stroke="${skinS}" stroke-width="${n(lw * 0.5)}"/><path d="M${n(q[1].x + Math.cos(a) * fw * 0.1 - Math.sin(a) * fw * 0.3)},${n(q[1].y + Math.sin(a) * fw * 0.1 + Math.cos(a) * fw * 0.3)} l${n(Math.sin(a) * fw * 0.6)},${n(-Math.cos(a) * fw * 0.6)}" stroke="${skinS}" stroke-width="${n(lw * 0.5)}" opacity="0.7"/>`; }).join("");
}
// HER: the dress with weight. Fold valleys widen from the waist to the hem (flat shade, tapered), the hem rolls with them,
// a stitched hem line, small gathers under the waist seam
function dressFolds(hem, d, gl, sw) {
  let s = "", vd = "";
  const xs = [-17, -10.5, -4.5, 1.5, 7.5, 13, 18.5];
  xs.forEach((x0, i) => { const u = (x0 + 25) / 50, hp = hem[Math.round(u * 10)], tx = x0 * 0.32, w1 = 1.4 + hash(i * 3.7) * 1.4, bx = hp.x + jit(i * 5, 0.8);
    vd += `M${n(tx - 0.25)},-139 C${n(tx - 0.3 + x0 * 0.2)},-110 ${n(bx - w1 * 0.6 - d * gl * 3)},-80 ${n(bx - w1)},${n(hp.y)} L${n(bx + w1)},${n(hp.y)} C${n(bx + w1 * 0.5 - d * gl * 3)},-80 ${n(tx + 0.3 + x0 * 0.2)},-110 ${n(tx + 0.25)},-139 Z `; });
  s += `<path d="${vd}" fill="${PAL.whiteS}" opacity="0.8"/>`;
  s += xs.filter((_, i) => i % 2).map((x0) => { const hp = hem[Math.round((x0 + 25) / 50 * 10)]; return `<path d="M${n(x0 * 0.32)},-138 C${n(x0 * 0.5)},-110 ${n(hp.x * 0.9)},-80 ${n(hp.x)},${n(hp.y - 1)}" stroke="${PAL.whiteD}" stroke-width="0.35" fill="none" opacity="0.8"/>`; }).join("");
  s += `<path d="M${hem.map((p) => `${n(p.x * 0.97)},${n(p.y - 2.4)}`).join(" L")}" stroke="${PAL.whiteS}" stroke-width="0.35" fill="none" stroke-dasharray="1 0.6"/>`;
  s += `<path d="${[-6, -3, 0, 3, 6].map((x) => `M${x},-141.4 l${n(x * 0.06)},3.2`).join(" ")}" stroke="${PAL.whiteD}" stroke-width="0.3" opacity="0.8"/>`;
  return s;
}
// HER hair: long black strands that taper below the blunt sheet, with a few lighter strands in the mass
function herHairStrands(t) {
  let s = "";
  for (const g of [-1, 1]) s += locks({ x0: g > 0 ? 5 : -12.6, x1: g > 0 ? 12.6 : -5, y0: -206, len: 70, cnt: 6, seed: 90 + g, t, sway: 0.15, w0: 2.4, w1: 0.2, wave: 0.4, col: PAL.hair, colL: PAL.hairL, flat: 1 });
  s += [-1, 1].map((g) => `<path d="M${g * 6.2},-212 C${g * 6.8},-190 ${g * 7.6},-168 ${g * 8.2},-146 M${g * 10.2},-216 C${g * 11},-196 ${g * 11.6},-170 ${g * 12.2},-144" stroke="${PAL.hairL}" stroke-width="0.35" fill="none" opacity="0.6"/>`).join("");
  return s;
}
// her hand: webbing that joins the finger roots, knuckle bumps across the back of the hand, and (close up) a wrist that
// tapers into the forearm
function hachiHandJoin(fingers, fl, skin, skinS, lw, k) {
  let web = "";
  for (let i = 0; i < 3; i++) { const a = fingers[i][0], b = fingers[i + 1][0], m1 = fingers[i][1], m2 = fingers[i + 1][1]; web += `M${n(a.x - 0.6)},${n(a.y + 0.5 * fl)} Q${n((m1.x + m2.x) / 2 - 1.6)},${n((a.y + b.y) / 2)} ${n(b.x - 0.6)},${n(b.y - 0.5 * fl)} L${n(Math.min(a.x, b.x) - 1.4)},${n((a.y + b.y) / 2)} Z `; }
  let s = `<path d="${web}" fill="${skin}"/>`;
  s += fingers.map((f) => { const p = f[0]; return `<ellipse cx="${n(p.x - 0.1)}" cy="${n(p.y)}" rx="0.7" ry="0.62" fill="${PAL.knuckH}" opacity="0.35"/><path d="M${n(p.x - 0.5)},${n(p.y - 0.5)} q0.5,0.5 0,1" stroke="${skinS}" stroke-width="0.14" fill="none" opacity="0.7"/>`; }).join("");
  s += `<path d="M${n(fingers[0][0].x - 1.2)},${n(fingers[0][0].y + 0.4 * fl)} Q${n(fingers[0][0].x - 1.8)},0 ${n(fingers[3][0].x - 1.2)},${n(fingers[3][0].y - 0.4 * fl)}" stroke="${skinS}" stroke-width="0.16" fill="none" opacity="0.6"/>`;
  return s;
}
function hachiWrist(skin, ink, lw) {
  return `<path d="M-4.2,-2.9 L0.8,-2.1 L0.8,2.1 L-4.2,2.9 A2.9,2.9 0 0,1 -4.2,-2.9 Z" fill="${skin}"/><path d="M-4.2,-2.9 L0.8,-2.1 M-4.2,2.9 L0.8,2.1" stroke="${ink}" stroke-width="${lw}" fill="none"/><path d="M-3.2,-0.9 Q-1.4,-0.6 0.2,-0.9 M-3.4,0.9 Q-1.6,0.7 0.2,1" stroke="${PAL.skinHS}" stroke-width="0.2" fill="none" opacity="0.6"/>`;
}
// the van window close: her dress in big folds, the cloth swinging with the stride; long tapered strands past the hair tips
function vanDressDetail(hx, yW, yH, yB, fr, bk, sw) {
  let vd = "";
  [-0.7, -0.35, 0, 0.3, 0.62].forEach((u, i) => { const x0 = hx + u * 120, x1 = hx + u * 150 + (u < 0 ? fr : bk) * 0.32, w1 = 10 + hash(i * 2.2) * 12; vd += `M${n(x0 - 2)},${n(yW + 14)} C${n(x0 - 4 + sw * 6)},${n(yW + 120)} ${n(x1 - w1 * 0.7)},${n(yB - 200)} ${n(x1 - w1)},${yB} L${n(x1 + w1)},${yB} C${n(x1 + w1 * 0.5)},${n(yB - 200)} ${n(x0 + 4 + sw * 6)},${n(yW + 120)} ${n(x0 + 2)},${n(yW + 14)} Z `; });
  return `<path d="${vd}" fill="${PAL.whiteS}" opacity="0.65"/><path d="${[-60, -30, 0, 30, 60].map((x) => `M${n(hx + x)},${n(yW + 4)} l${n(x * 0.05)},26`).join(" ")}" stroke="${PAL.whiteD}" stroke-width="3" opacity="0.7"/><path d="M${n(hx - 96)},${n(yW - 2)} Q${n(hx)},${n(yW + 12)} ${n(hx + 98)},${n(yW - 2)}" stroke="${PAL.whiteD}" stroke-width="3" fill="none" stroke-dasharray="10 7"/>`;
}
function vanHairDetail(hx, hT, y0) {
  const tips = [[58, 0], [84, -34], [104, 18], [126, -28], [150, 6]];
  let s = tips.map(([x, dy], i) => { const L = 60 + hash(i * 3.3) * 70, w = 9 + hash(i) * 5; return `<path d="M${n(hx + x - w)},${n(hT + dy - 30)} Q${n(hx + x - w * 0.3)},${n(hT + dy + L * 0.5)} ${n(hx + x + jit(i * 7, 8))},${n(hT + dy + L)} Q${n(hx + x + w * 0.5)},${n(hT + dy + L * 0.4)} ${n(hx + x + w)},${n(hT + dy - 30)} Z" fill="${PAL.hair}"/>`; }).join("");
  s += `<path d="${Array.from({ length: 9 }, (_, i) => { const x = 22 + i * 16; return `M${n(hx + x)},${y0 - 60} C${n(hx + x + 4)},${n(hT - 160)} ${n(hx + x + 8)},${n(hT - 60)} ${n(hx + x + 12 + jit(i, 6))},${n(hT + 10 + jit(i * 3, 30))}`; }).join(" ")}" stroke="${PAL.hairL}" stroke-width="1.6" fill="none" opacity="0.45"/>`;
  return s;
}

// her head seen over a hedge/rail: a rounded dark crown of hair under the brim down to the cover line (yc), a few long
// strands spilling over the leaves. (x, by) = brim centre, s = px per metre
function herHead(x, by, yc, s, t, seed, leaves = 1) {
  // under the brim: the face lost in its own shade, framed by two straight black curtains of hair that sink into the hedge
  const w = 0.15 * s, h = yc - by, ext = s * 0.08, sw = Math.sin(t * 0.7) * s * 0.004;
  let o = `<path d="M${n(x - w * 1.2)},${n(by + 1)} C${n(x - w * 1.55)},${n(by + h * 0.25)} ${n(x - w * 1.45)},${n(by + h * 0.55)} ${n(x - w * 1.25)},${n(by + h * 0.72)} C${n(x - w * 1.3)},${n(yc - h * 0.05)} ${n(x - w * 1.7 + sw)},${n(yc)} ${n(x - w * 2.1 + sw)},${n(yc + ext)} L${n(x + w * 2.1 + sw)},${n(yc + ext)} C${n(x + w * 1.7 + sw)},${n(yc)} ${n(x + w * 1.3)},${n(yc - h * 0.05)} ${n(x + w * 1.25)},${n(by + h * 0.72)} C${n(x + w * 1.45)},${n(by + h * 0.55)} ${n(x + w * 1.55)},${n(by + h * 0.25)} ${n(x + w * 1.2)},${n(by + 1)} Z" fill="${PAL.hair}"/>`;
  o += [-1, 1].map((g) => `<path d="M${n(x + g * w * 1.15)},${n(by + 4)} C${n(x + g * w * 1.42)},${n(by + h * 0.3)} ${n(x + g * w * 1.3)},${n(by + h * 0.62)} ${n(x + g * w * 1.2)},${n(by + h * 0.74)} C${n(x + g * w * 1.3)},${n(yc)} ${n(x + g * w * 1.6)},${n(yc + ext * 0.5)} ${n(x + g * w * 1.9)},${n(yc + ext)}" stroke="#5a6478" stroke-width="${n(Math.max(1.2, s * 0.008))}" fill="none" opacity="0.55"/>`).join("");
  o += `<path d="M${n(x - w * 0.62)},${n(by + 1)} C${n(x - w * 0.66)},${n(by + h * 0.6)} ${n(x - w * 0.5)},${n(yc + ext * 0.6)} ${n(x)},${n(yc + ext * 0.7)} C${n(x + w * 0.5)},${n(yc + ext * 0.6)} ${n(x + w * 0.66)},${n(by + h * 0.6)} ${n(x + w * 0.62)},${n(by + 1)} Z" fill="#1d2029"/>`;
  o += [-1, 1].map((g) => `<path d="M${n(x + g * w * 0.66)},${n(by + 2)} C${n(x + g * w * 0.7)},${n(by + h * 0.6)} ${n(x + g * w * 0.62)},${n(yc)} ${n(x + g * w * 0.5)},${n(yc + ext)}" stroke="${PAL.hairL}" stroke-width="${n(Math.max(1, s * 0.006))}" fill="none" opacity="0.6"/>`).join("");
  if (leaves) o += [-1.2, -0.6, 0, 0.6, 1.2].map((u, i) => spiky(x + u * w * 1.3, yc + s * 0.03, s * 0.07, seed + i * 7, PAL.cedarM, "", 9, 0.6) + spiky(x + u * w * 1.3 - s * 0.02, yc + s * 0.01, s * 0.035, seed + i * 7 + 3, PAL.cedarL, "", 7, 0.6)).join("");
  return o;
}
// her long hand hooked over a hedge top: the forearm runs back into the hedge, the wrist is hidden in a clump of leaves on
// the top edge, the palm + fingers hang down the face. fing 0..1 = how far the fingers have slid down; push 0..1 = the
// fingers dig in and press the leaves down, a few leaves fall
function overHedge(hx, topY, kh, fing, push, night, t, seed) {
  const C1 = tone(PAL.cedarM, night), C2 = tone(PAL.cedarL, night), cid = uid("oh");
  let s = `<clipPath id="${cid}"><rect x="${n(hx - 40 * kh)}" y="${n(topY - 20 * kh)}" width="${n(80 * kh)}" height="${n(20 * kh + 4 * kh + fing * 30 * kh)}"/></clipPath>`;
  s += `<g clip-path="url(#${cid})">${hachiHand(hx, topY - 2.2 * kh + push * 1.2 * kh, kh, { rot: 86 - push * 4, curl: 0.2 + push * 0.32, spread: 0.26 + push * 0.12, flip: 1 })}</g>`;
  // leaves pushed down under the fingertips; a few fall
  if (push > 0) s += [0, 1, 2, 3, 4].map((i) => { const fy = topY + (14 + i * 4) * kh + push * (10 + hash(seed + i) * 26) * kh, fx = hx + (jit(seed + i * 3, 7) - 1) * kh; return G(tl(fx, fy, jit(seed + i * 5, 60) + push * 90), `<path d="M${n(-1.6 * kh)},0 Q0,${n(-1 * kh)} ${n(1.6 * kh)},0 Q0,${n(1 * kh)} ${n(-1.6 * kh)},0 Z" fill="${i % 2 ? C1 : C2}" opacity="${op(push * (1 - i * 0.12))}"/>`); }).join("");
  // the clump on the top edge that hides the wrist (the arm is in the hedge behind it)
  s += [[-3.4, -0.6, 4.6], [1.6, -1.6, 4.2], [-0.6, 1.2, 3.8], [3.8, 0.8, 3.2]].map(([dx, dy, r], i) => spiky(hx + dx * kh, topY + dy * kh, r * kh, seed + i * 9, i % 2 ? C2 : C1, "", 9, 0.62)).join("");
  return s;
}
// Grandma's hand pressed over Kenta's eyes, drawn in his profile's head space (cm): back of the hand, fingers forward
// across the eye, the tips curling round the bridge of his nose; the thumb along his cheek
function coverHand(B, grip = 1) {
  const sk = B.skin, sS = B.skinS;
  let o = `<path d="M-1.6,3.6 Q-1.2,6.6 1.4,6.4 Q4,6.2 5.6,5.4" stroke="${INK}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M-1.6,3.6 Q-1.2,6.6 1.4,6.4 Q4,6.2 5.6,5.4" stroke="${sk}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const fy = [-2.4, -1.0, 0.4, 1.8], len = [10.6, 11.2, 11, 10.2];
  fy.forEach((y, i) => { const x1 = len[i] - 0.6, y1 = y + 0.5 + i * 0.12; o += `<path d="M4.6,${n(y)} Q${n(x1 - 2)},${n(y - 0.3)} ${n(x1)},${n(y1)} Q${n(x1 + 0.5)},${n(y1 + 0.5)} ${n(x1 + 0.1)},${n(y1 + 1.0)}" stroke="${INK}" stroke-width="1.62" fill="none" stroke-linecap="round"/>`; });
  fy.forEach((y, i) => { const x1 = len[i] - 0.6, y1 = y + 0.5 + i * 0.12; o += `<path d="M4.6,${n(y)} Q${n(x1 - 2)},${n(y - 0.3)} ${n(x1)},${n(y1)} Q${n(x1 + 0.5)},${n(y1 + 0.5)} ${n(x1 + 0.1)},${n(y1 + 1.0)}" stroke="${sk}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M${n(x1 - 3.4)},${n(y - 0.35)} q0.3,0.4 0,0.9 M${n(x1 - 0.9)},${n(y1 - 0.4)} q0.3,0.3 0,0.8" stroke="${sS}" stroke-width="0.16" fill="none"/>`; });
  o += `<path d="M-1.8,-1.2 Q1.6,-3.6 5.2,-3.1 Q6.2,-0.4 5.6,2.6 Q3,4.4 -1.4,4.6 Q-2.6,1.6 -1.8,-1.2 Z" fill="${sk}" ${ik(0.24)}/>`;
  o += `<path d="M0.4,-1.4 Q2.6,-2.4 4.8,-2.2 M0.6,0.4 Q2.8,-0.4 5,-0.6 M0.6,2.2 Q2.6,1.6 4.8,1.4" stroke="${sS}" stroke-width="0.18" fill="none" opacity="0.8"/><circle cx="3.6" cy="-2.6" r="0.22" fill="${sS}" opacity="0.6"/><circle cx="2" cy="2.8" r="0.2" fill="${sS}" opacity="0.6"/>`;
  if (grip > 0.5) o += `<path d="M10.2,-3.2 q0.4,0.5 0.2,1 M10.8,1 q0.3,0.5 0,1" stroke="${KENTA.skinS}" stroke-width="0.2" fill="none" opacity="${op((grip - 0.5) * 2)}"/>`;
  return o;
}

// ---------------------------------------------------------------- FRAME 0: the window
// frame 0: the hedge stands 3 m from the window (she is drawn whole behind it at 6.14 px/cm, so the brim is ~430 px wide);
// dark cedars behind the hat, nothing bright near it; a 180 cm gate in the hedge shows how tall she is
export const WIN = { open: { x0: 250, y0: 150, x1: 1110, y1: 1330 }, hedgeTop: 880, hk: 6.14, feet: 2170, gate: [270, 450], kenta: { x: 560, y: 930, k: 14 }, dy: 180 };
export function window(t = 0, o = {}) {
  const night = clamp(o.night || 0), glide = clamp(o.glide ?? 0.45), fing = clamp(o.fingers ?? 1), grip = clamp(o.grip ?? 1), push = clamp(o.push || 0);
  const O = WIN.open, hatX = lerp(400, 900, glide), K = WIN.kenta, DY = WIN.dy, hk = WIN.hk, ft = WIN.feet, HT = WIN.hedgeTop, brimY = ft - 223 * hk;
  const cam = { x: lerp(540, lerp(hatX, 560, 0.5), push), y: lerp(960, lerp(brimY, K.y + DY, 0.45), push), z: lerp(1, 1.3, push) };
  const clipId = uid("wo");
  let out = `<clipPath id="${clipId}"><rect x="${O.x0}" y="${O.y0}" width="${O.x1 - O.x0}" height="${O.y1 - O.y0}"/></clipPath><g clip-path="url(#${clipId})">`;
  // a strip of hot sky at the top, one small cloud far from the hat
  out += rect(O.x0, O.y0, 900, 900, night > 0.5 ? "url(#hsskyN)" : "url(#hsskyD)") + cloud(330, 250, 130, 9, { c: tone("#e2e7e8", night), sh: tone("#b2c2d0", night), hi: tone("#eaece6", night) });
  // the cedar wood behind the hedge: a dark wall, tips against the sky
  const dk = { d: tone("#0f2119", night), m: tone("#16301f", night), l: tone("#22402a", night) };
  out += rect(O.x0, 430, 900, HT - 410, dk.d) + Array.from({ length: 9 }, (_, i) => spiky(O.x0 + 50 + i * 105, 450 + jit(i * 3, 20), 80, 70 + i, dk.m, "", 11, 0.7)).join("");
  out += [[330, 900, 11], [660, 1060, 23], [990, 960, 29]].map(([cx, h, sd]) => cedarTree(cx, HT + 60, h, sd, dk, night)).join("");
  // beyond the gate: the lane in the sun
  out += rect(O.x0, ft - 170 * hk, 900, 400, tone("#c8b388", night)) + rect(O.x0, ft - 170 * hk - 6, 900, 10, tone("#8e9a5c", night));
  // HER, whole, behind the hedge: the hedge hides her below the shoulders, the gate shows her dress
  const her = hachi(hatX, ft, hk, { t, glide: 0.25, night });
  out += her.svg;
  // the hedge in two runs either side of the gate, then the gate: two posts and a beam at 180 cm
  const [g0, g1] = WIN.gate, beam = ft - 180 * hk;
  out += hedgeFace(O.x0 - 40, g0 + 4, HT, O.y1 + 40, { night, r: 38, seed: 7 }) + hedgeFace(g1 - 4, O.x1 + 40, HT, O.y1 + 40, { night, r: 38, seed: 13 });
  out += [g0, g1 - 26].map((px) => rect(px, beam, 26, O.y1 - beam + 10, tone("#4a3826", night), ik(1.4))).join("") + rect(g0 - 22, beam - 26, g1 - g0 + 44, 28, tone("#5a4430", night), ik(1.4)) + rect(g0 - 30, beam - 36, g1 - g0 + 60, 12, tone("#3a3a3e", night), ik(1.2));
  // her long fingers come over the hedge top under the brim (the arm stays behind the leaves)
  if (fing > 0.02) out += overHedge(hatX + 260, HT, 14, fing, clamp(o.leafPush || 0), night, t, 41);
  const gr = tone("#7ea457", night), grS = tone("#5c8a44", night);
  out += grassTufts(Array.from({ length: 18 }, (_, i) => ({ x: O.x0 + i * 50 + jit(i, 14), y: 1320 + jit(i * 3, 6) })), 40, grS, gr, 3);
  out += `</g>`;
  // the room around the window (in shade): earth plaster, dark posts, the rolled blind; nothing hangs near the hat
  const wall = tone("#6e5639", night), wallS = tone("#5a452c", night), post = tone("#2e2117", night), postL = tone("#4a3626", night);
  out += `<path d="M-200,-200 L1300,-200 L1300,2200 L-200,2200 Z M${O.x0},${O.y0} L${O.x0},${O.y1} L${O.x1},${O.y1} L${O.x1},${O.y0} Z" fill="${wall}" fill-rule="evenodd"/>`;
  out += Array.from({ length: 30 }, (_, i) => `<circle cx="${n(hash(i * 2.1) * 250)}" cy="${n(hash(i * 4.7) * 1920)}" r="${n(1 + hash(i) * 2)}" fill="${wallS}" opacity="0.7"/>`).join("");
  out += rect(O.x0 - 40, -300, 40, 2300, post) + rect(O.x0 - 34, -300, 8, 2300, postL) + rect(0, O.y0 - 46, 1080, 46, post) + rect(0, O.y0 - 40, 1080, 6, postL);
  out += rect(O.x0 - 40, O.y1, 900, 56, tone("#5c4230", night), ik(2)) + rect(O.x0 - 40, O.y1, 900, 10, tone("#7a5a40", night));
  out += rect(O.x0, O.y0, O.x1 - O.x0, 48, tone("#b8945c", night), ik(1.5)) + Array.from({ length: 16 }, (_, i) => `<path d="M${O.x0},${O.y0 + 6 + i * 2.6} L${O.x1},${O.y0 + 6 + i * 2.6}" stroke="${tone("#8a6a3a", night)}" stroke-width="0.8"/>`).join("");
  // the sill: the cicada cage
  const cg = { x: 960, y: O.y1 - 4 };
  out += `<rect x="${cg.x - 52}" y="${cg.y - 110}" width="104" height="110" rx="8" fill="${tone("#5aa846", night)}" ${ik(2)}/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${cg.x - 44 + i * 11},${cg.y - 96} L${cg.x - 44 + i * 11},${cg.y - 8}" stroke="${tone("#3b8030", night)}" stroke-width="3"/>`).join("") + `<rect x="${cg.x - 58}" y="${cg.y - 122}" width="116" height="20" rx="6" fill="${tone("#3b8030", night)}" ${ik(2)}/>`;
  out += G(tl(cg.x - 6, cg.y - 56, -20), `<path d="M-18,0 Q-14,-10 0,-10 Q16,-8 20,0 Q16,8 0,9 Q-14,8 -18,0 Z" fill="${tone("#4a3622", night)}" ${ik(1.4)}/><ellipse cx="-14" cy="0" rx="6" ry="7" fill="${tone("#2e2418", night)}" ${ik(1)}/><path d="M-6,-6 Q18,-22 40,-10 Q22,-2 -4,-2 Z M-6,6 Q18,22 40,10 Q22,2 -4,2 Z" fill="${tone("#dfeef2", night)}" opacity="0.55" ${ik(1)}/>`);
  // the two of them, lower in frame: Grandma (left) with eyes open on the hedge, elbow bent, her hand over Kenta's eyes
  const B = T(BAA, night), C = T(KENTA, night);
  // Grandma's neck: from under her chin (head at 60,790 x14, tilted 10 deg) down into the plum collar, so the head sits ON the body
  let pp = `<path d="M0,880 Q50,905 132,880 L150,990 Q80,1020 -6,998 Z" fill="${B.skin}" ${ik(2.4)}/><path d="M10,905 Q60,930 128,905 L134,950 Q70,975 12,948 Z" fill="${B.skinS}" opacity="0.55"/>`;
  pp += `<path d="M-60,1010 Q50,938 230,962 Q330,1030 360,1300 L360,2000 L-60,2000 Z" fill="${B.top}" ${ik(2.4)}/><path d="M-60,1036 Q40,978 120,970 L190,1240 L120,1260 Q20,1180 -60,1200 Z" fill="${B.topS}" opacity="0.4"/><path d="M-40,996 Q60,936 200,958 L196,982 Q60,962 -36,1020 Z" fill="${B.topL}" ${ik(2)}/><path d="M60,960 Q90,1000 150,1060 M120,1150 Q160,1200 170,1300" stroke="${B.topS}" stroke-width="5" fill="none" opacity="0.7"/>`;
  pp += `<path d="M200,1330 Q290,1310 350,1360 L370,2000 L190,2000 Z" fill="${B.apron}" ${ik(2.4)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${215 + i * 28},1340 L${225 + i * 28},2000" stroke="${B.apronC}" stroke-width="2" opacity="0.6"/>`).join("");
  pp += G(`${tl(60, 790, 10)} scale(14)`, lwk(14, () => grandmaHead({ fx: 0.85, eyes: 0.95, look: 1, lookY: -0.7, worry: 1 }, B), 3.5));
  pp += `<path d="M330,1920 L350,1360 Q370,1190 500,1130 L650,1112 Q780,1140 830,1260 L880,1920 Z" fill="${C.shirt}" ${ik(2.6)}/><path d="M660,1120 Q790,1150 830,1270 L875,1920 L760,1920 Q740,1450 660,1120 Z" fill="${C.shirtS}" opacity="0.55"/><path d="M470,1136 Q560,1170 660,1116" stroke="${C.shirtS}" stroke-width="18" fill="none"/>`;
  pp += G(`${tl(K.x, K.y, -8)} scale(${K.k})`, lwk(K.k, () => kentaProfile({ covered: 1 }, C), 3.5));
  const hp = (p) => ({ x: K.x + p.x * K.k, y: K.y + p.y * K.k }), dropY = (1 - grip) * 5, wrist = hp({ x: -1.2, y: 5 + dropY }), elbow = [300, 1330];
  // her arm from the shoulder in frame: upper arm down, a bent elbow, the plum sleeve to near the wrist
  const sh0 = [175, 1085], el = [318, 1255], cuff = [lerp(el[0], wrist.x, 0.78), lerp(el[1], wrist.y, 0.78)];
  pp += sleeve(sh0, el, 116, 102, B.top, 2.4);
  pp += bones([{ p: [[lerp(el[0], wrist.x, 0.6), lerp(el[1], wrist.y, 0.6)], [wrist.x, wrist.y]], w: 50, c: B.skin, sh: B.skinS, lw: 3.6 }]);
  pp += sleeve(el, cuff, 100, 84, B.top, 2.4, B.topS) + `<path d="M${n(el[0] - 30)},${n(el[1] + 20)} Q${n(el[0] + 10)},${n(el[1] + 50)} ${n(el[0] + 50)},${n(el[1] + 10)}" stroke="${B.topS}" stroke-width="7" fill="none" opacity="0.7"/>`;
  pp += G(`${tl(K.x, K.y, -8)} scale(${K.k}) translate(0,${n(dropY)})`, lwk(K.k, () => coverHand(B, grip), 3.5));
  out += `<g transform="translate(0,${DY})">${pp}</g>`;
  out += glow(760, 1050, 300, 260, "hswarm", 0.25 * (1 - night * 0.6)) + rect(-200, 1640, 1500, 520, "url(#hsdark)");
  return { svg: frame(cam, out), faces: [camPt(cam, { x: K.x + 4 * K.k, y: K.y + DY, r: 11 * K.k }), camPt(cam, { x: 60, y: 790 + DY, r: 9 * 14 })], hat: camPt(cam, { x: hatX, y: brimY, r: 36 * hk }) };
}

// ---------------------------------------------------------------- SET: the lane along the hedge (day)
export const HEDGE = { f: 900, cx: 680, hy: 980, eye: 1.15, X: -1.8, top: 2.0, her: -2.4, cam: { wide: { x: 540, y: 1000, z: 1 }, kenta: { x: 800, y: 1080, z: 1.45 } } };
export function hedge(t = 0, o = {}) {
  const night = clamp(o.night || 0), Hd = HEDGE, P = persp(Hd), glide = clamp(o.glide ?? 0.95);
  let s = rect(-400, -400, 1900, Hd.hy + 450, "url(#hsskyD)");
  s += cloud(820, 420, 620, 5, { tower: 1 }) + cloud(250, 300, 300, 13) + cloud(980, 760, 260, 21);
  s += ridge(-400, 1500, Hd.hy - 40, 150, 3, PAL.mtn[0], Hd.hy + 20) + ridge(-400, 1500, Hd.hy - 10, 90, 9, PAL.mtn[1], Hd.hy + 20) + ridge(-400, 1500, Hd.hy + 4, 40, 15, PAL.mtn[2], Hd.hy + 20) + spires(-400, 1500, Hd.hy + 4, 40, 15, PAL.mtn[3], 16, 9);
  s += glow(200, 220, 700, 460, "hssky", 1);
  // the paddies to the right, a raised path, the poles
  for (let zi = 0; zi < 8; zi++) { const Z0 = 3 + zi * zi * 3, Z1 = 3 + (zi + 1) * (zi + 1) * 3 - 0.6; for (let xi = 0; xi < 4; xi++) s += riceField(P, 2.4 + xi * 9, 2.4 + xi * 9 + 8.4, Z0, Z1, 30 + zi * 7 + xi, 0, { y: -0.3, water: 1, tufts: zi < 2 ? 40 : 0 }); }
  s += haze(-400, 1500, Hd.hy + 6, 34, 5);
  // the lane: dirt, ruts, a grass middle strip, a concrete gutter on the right
  const lane = Pq(P, [[Hd.X, 0, 1], [2.1, 0, 1], [2.1, 0, 90], [Hd.X, 0, 90]]);
  s += poly(lane, "#c8b388") + poly(Pq(P, [[-0.15, 0, 1], [0.15, 0, 1], [0.15, 0, 90], [-0.15, 0, 90]]), "#8ea65a");
  s += [-0.8, 0.8].map((X) => poly(Pq(P, [[X - 0.22, 0, 1], [X + 0.22, 0, 1], [X + 0.22, 0, 90], [X - 0.22, 0, 90]]), "#b39d72")).join("");
  s += poly(Pq(P, [[2.1, 0, 1], [2.4, 0, 1], [2.4, 0, 90], [2.1, 0, 90]]), "#a8a49a") + poly(Pq(P, [[2.15, -0.02, 1], [2.35, -0.02, 1], [2.35, -0.02, 90], [2.15, -0.02, 90]]), "#6a7a70");
  for (let i = 0; i < 70; i++) { const p = P(lerp(-1.6, 2, hash(i * 3.1)), 0, 1.2 + hash(i * 7.7) ** 2 * 30); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.03)}" ry="${n(p.s * 0.014)}" fill="#8f7c5a" opacity="0.7"/>`; }
  s += laneDetail(P, Hd.X, 2.1, night) + ditchDetail(P, 2.1, 2.4, night);
  for (let zi = 0; zi < 7; zi++) { const Z = 4 + zi * 9, b = P(4.2, -0.3, Z); s += pole(b.x, b.y, b.s, 0, zi === 1); }
  const wireY = (Z, i) => { const p = P(4.2, 8.6 - i * 0.18, Z); return p; };
  s += [0, 1, 2].map((i) => sagWire(Array.from({ length: 7 }, (_, zi) => wireY(4 + zi * 9, i)), 0.035 + i * 0.012, "#2a2a30", 1.4)).join("");
  // behind the hedge: tall cedars and the farmhouse roof
  for (const [X, Z, h, sd] of [[-9, 30, 26, 3], [-14, 40, 30, 7], [-7, 22, 22, 11], [-20, 60, 34, 15], [-5, 52, 24, 19]]) { const b = P(X, 0, Z); s += cedarTree(b.x, b.y, h * b.s, sd); }
  { const b = P(-10, 0, 18); s += minka(b.x, b.y, b.s, 0); }
  // HER: placed so the brim rides just above the hedge top (artistic occlusion), the hair under it hides behind the leaves
  const Zh = lerp(11, 4.6, glide), ph = P(Hd.her, 0, Zh), Zf = Zh * Hd.X / Hd.her, topAt = P(Hd.X, Hd.top, Zf).y, brimY = topAt - 0.2 * ph.s;
  // the hedge itself: stone footing, a face of clumps from far to near
  const Zs = [];
  for (let Z = 60; Z >= 1.3; Z *= 0.93) Zs.push(Z);
  const face = Pq(P, [[Hd.X, 0, 1.2], [Hd.X, Hd.top, 1.2], [Hd.X, Hd.top, 60], [Hd.X, 0, 60]]);
  s += poly(face, "#10241a");
  const Cc = hedgeCols(night);
  for (const Z of Zs) { const pz = P(Hd.X, 0, Z), r = 0.24 * pz.s; for (let Y = 0.45, j = 0; Y < Hd.top + 0.05; Y += 0.3, j++) { const p = P(Hd.X + 0.02, Math.min(Hd.top - 0.08, Y + jit(Z * 7 + j, 0.05)), Z); const lit = Y > Hd.top - 0.35 ? 1 : Math.max(0, 0.4 - (Hd.top - Y) * 0.15); s += clump(p.x + jit(Z * 3 + j, r * 0.2), p.y, r * (0.85 + hash(Z + j) * 0.3), Math.round(Z * 37 + j * 5), Cc, lit); } }
  for (let Z = 1.2, i = 0; Z < 40; Z *= 1.12, i++) { const a = P(Hd.X, 0, Z), b = P(Hd.X, 0.42, Z * 1.12); s += `<path d="M${n(a.x)},${n(a.y)} L${n(a.x)},${n(b.y + (a.y - b.y) * 0)} " stroke="none"/>` + cut((a.x + P(Hd.X, 0, Z * 1.12).x) / 2, (a.y + P(Hd.X, 0.2, Z).y) / 2, Math.abs(a.x - P(Hd.X, 0, Z * 1.12).x) * 0.55, 0.13 * a.s, i * 3 + 1, mix("#9a968a", "#7a776e", hash(i)), ik(Math.max(0.5, a.s * 0.006))) + cut(a.x, P(Hd.X, 0.38, Z).y, Math.abs(a.x - P(Hd.X, 0, Z * 1.12).x) * 0.5, 0.1 * a.s, i * 5 + 2, mix("#a4a094", "#86837a", hash(i * 2)), ik(Math.max(0.5, a.s * 0.006))); }
  s += footingDetail(P, Hd.X, night);
  s += herHead(ph.x, brimY, topAt + 3, ph.s, t, 71);
  s += hat(ph.x, brimY, 0.36 * ph.s, { pitch: 0.18, tilt: -4 + Math.sin(t * 1.2) * 1.5, t, shade: 1 });
  s += overHedge(ph.x + 0.42 * ph.s, topAt, ph.s / 100 * 1.05, clamp(o.fingers ?? 1), clamp(o.leafPush || 0), night, t, 53);
  // Grandpa far down the lane (the hedge towers over him), Kenta near with the net, looking up
  const pg = P(-1.15, 0, 13), gp = grandpa(pg.x, pg.y, pg.s / 100, { dir: -1, feet: "geta", ...(o.grandpa || {}) });
  const pk = P(0.25, 0, 1.55), kt = kenta(pk.x, pk.y, pk.s / 100, { net: 1, cage: 1, lookUp: 1, dir: -1, ...(o.kenta || {}) });
  s += gp.svg + grassTufts(Array.from({ length: 30 }, (_, i) => { const p = P(Hd.X + 0.1, 0, 1.4 + i * 0.5); return { x: p.x + 6, y: p.y }; }), 40, "#5c8a44", "#7ea457", 9) + kt.svg;
  const cam = o.cam || (o.camName === "hat" ? { x: ph.x + 30, y: brimY + 30, z: 640 / (0.72 * ph.s) } : Hd.cam.wide);
  return { svg: frame(cam, s), faces: [camPt(cam, kt.face), camPt(cam, gp.face)], hat: camPt(cam, { x: ph.x, y: brimY, r: 0.36 * ph.s }) };
}

// ---------------------------------------------------------------- SET: the paddies (wide day), a tiny white figure far away
export function paddies(t = 0, o = {}) {
  const P = persp({ f: 1100, cx: 540, hy: 760, eye: 6 }), her = o.her ?? 1;
  let s = rect(-500, -500, 2100, 1300, "url(#hsskyD)");
  s += cloud(300, 330, 560, 31, { tower: 1 }) + cloud(880, 420, 380, 37) + cloud(620, 560, 220, 41);
  s += ridge(-500, 1600, 600, 260, 21, PAL.mtn[0], 800, "", 0.004) + ridge(-500, 1600, 690, 170, 25, PAL.mtn[1], 800, "", 0.005) + ridge(-500, 1600, 745, 90, 29, PAL.mtn[2], 800) + spires(-500, 1600, 745, 90, 29, PAL.mtn[3], 18, 8);
  s += rect(-500, 760, 2100, 40, PAL.mtn[3]) + rect(-500, 790, 2100, 1300, "#8e9a5c");
  // fields, levees, a road with poles
  for (let zi = 0; zi < 12; zi++) { const Z0 = 5 + zi * zi * 2.2, Z1 = 5 + (zi + 1) * (zi + 1) * 2.2 - 0.8; for (let xi = -7; xi < 7; xi++) s += riceField(P, xi * 14 + 0.5, xi * 14 + 13.5, Z0, Z1, 300 + zi * 17 + xi, 0, { water: zi < 6, tufts: zi < 2 ? 50 : 0 }); }
  s += poly(Pq(P, [[-200, 0.05, 40], [200, 0.05, 40], [200, 0.05, 43], [-200, 0.05, 43]]), "#cbb990");
  for (let i = -6; i < 8; i++) { const b = P(i * 30 + 5, 0, 44); s += pole(b.x, b.y, b.s, 0, i % 3 === 0); }
  s += [0, 1, 2].map((k) => sagWire(Array.from({ length: 14 }, (_, i) => P((i - 6) * 30 + 5, 8.6 - k * 0.18, 44)), 0.03 + k * 0.01, "#2a2a30", 1)).join("");
  // the farmhouse in its hedge, cedars behind, a little shrine gate by a grove
  { const b = P(-26, 0, 75); for (const [dx, h, sd] of [[-14, 28, 3], [-9, 34, 5], [16, 30, 7], [20, 24, 9], [-2, 26, 11]]) { const c = P(-26 + dx, 0, 85); s += cedarTree(c.x, c.y, h * c.s, sd); } s += minka(b.x, b.y, b.s, 0, { kura: 1 }); const h1 = P(-40, 0, 70), h2 = P(-10, 0, 70); s += hedgeFace(h1.x, h2.x, h1.y - 2 * h1.s, h1.y, { r: 9, seed: 41 }); }
  { const g = P(30, 0, 110), sc = g.s; s += [-1, 1].map((k) => rect(g.x + k * 1.2 * sc - 0.12 * sc, g.y - 3 * sc, 0.24 * sc, 3 * sc, PAL.red)).join("") + rect(g.x - 1.8 * sc, g.y - 3.2 * sc, 3.6 * sc, 0.3 * sc, "#2a2422") + rect(g.x - 1.5 * sc, g.y - 2.6 * sc, 3 * sc, 0.2 * sc, PAL.red); for (const dx of [-6, -3, 3, 7, 10]) { const c = P(30 + dx, 0, 118); s += cedarTree(c.x, c.y, 22 * c.s, dx + 40); } }
  s += haze(-500, 1600, 770, 60, 9);
  // HER, full height, far away in the paddies (only she is white)
  let hf = { svg: "", face: null };
  { const g = P(13.4, 0, 19), sc = g.s; s += [-1, 1].map((k) => rect(g.x + k * 1.1 * sc - 0.11 * sc, g.y - 2.3 * sc, 0.22 * sc, 2.3 * sc, PAL.red, ik(1))).join("") + rect(g.x - 1.6 * sc, g.y - 2.48 * sc, 3.2 * sc, 0.17 * sc, "#2a2422", ik(1)) + rect(g.x - 1.45 * sc, g.y - 2.33 * sc, 2.9 * sc, 0.12 * sc, PAL.red) + rect(g.x - 1.35 * sc, g.y - 1.95 * sc, 2.7 * sc, 0.12 * sc, PAL.red, ik(1)) + riceField(P, 12, 14.8, 18.7, 19.4, 998, 0, { y: 0 }); }
  // she stands on a levee (a raised earth path at the field edge): a soft dark backing lifts her white off the rows,
  // her hem sits on the levee top with a contact shadow
  if (her > 0) {
    const p = P(10, 0.14, 19), k2 = p.s / 100;
    s += poly(Pq(P, [[3, 0.14, 18.55], [18, 0.14, 18.55], [18, 0.14, 19.6], [3, 0.14, 19.6]]), "#b9a978") + poly(Pq(P, [[3, 0.14, 18.55], [18, 0.14, 18.55], [18, 0, 18.55], [3, 0, 18.55]]), "#8e7e52");
    s += `<ellipse cx="${n(p.x)}" cy="${n(p.y - 120 * k2)}" rx="${n(46 * k2)}" ry="${n(140 * k2)}" fill="#24301c" opacity="0.4" filter="url(#hsblur)"/><ellipse cx="${n(p.x)}" cy="${n(p.y - 120 * k2)}" rx="${n(80 * k2)}" ry="${n(150 * k2)}" fill="url(#hshalo)" opacity="0.5"/>`;
    s += `<ellipse cx="${n(p.x + 6 * k2)}" cy="${n(p.y)}" rx="${n(34 * k2)}" ry="${n(6 * k2)}" fill="#3a3220" opacity="0.6" filter="url(#hsblur2)"/>`;
    hf = hachi(p.x, p.y, k2, { t, night: 0 }); s += hf.svg;
  }
  // the near levee with grass
  s += poly(Pq(P, [[-30, 0.1, 5], [30, 0.1, 5], [30, 0.1, 6.2], [-30, 0.1, 6.2]]), "#a8a070") + grassTufts(Array.from({ length: 26 }, (_, i) => ({ x: i * 44 - 20 + jit(i, 10), y: 1920 + jit(i * 3, 20) - 30 })), 80, "#5c8a44", "#8fae5a", 17);
  s += glow(800, 300, 700, 420, "hssky", 1);
  const cam = o.cam || { x: 540, y: 960, z: 1 };
  return { svg: frame(cam, s), faces: [], her: hf.face ? camPt(cam, hf.face) : null };
}

// ---------------------------------------------------------------- SET: the living room open to the veranda; the tea cup falls
export const ENGAWA = { f: 1000, cx: 540, hy: 900, eye: 1.0, gp: [-0.45, 2.6], cam: { wide: { x: 600, y: 1080, z: 1.5 } } };
export function engawa(t = 0, o = {}) {
  const night = clamp(o.night || 0), E = ENGAWA, P = persp(E), fall = clamp(o.fall || 0), C2 = TAT(night);
  const tn = (c) => tone(c, night);
  let s = full(tn("#3a2a1e"));
  // garden beyond: sky, the hedge, sunlit moss, a stone basin
  const op1 = Pq(P, [[-1.8, 1.8, 4.2], [1.8, 1.8, 4.2], [1.8, -0.3, 4.2], [-1.8, -0.3, 4.2]]);
  const gid = uid("eg");
  s += `<clipPath id="${gid}">${poly(op1, "#000")}</clipPath><g clip-path="url(#${gid})">${rect(-200, 0, 1500, 1100, "url(#hsskyD)")}${cloud(700, 380, 360, 51)}`;
  s += cedarTree(P(-3, -0.4, 22).x, P(-3, -0.4, 22).y, 20 * P(0, 0, 22).s, 7) + cedarTree(P(4, -0.4, 26).x, P(4, -0.4, 26).y, 24 * P(0, 0, 26).s, 9);
  { const a = P(-6, 1.6, 14), b = P(6, -0.4, 14); s += hedgeFace(a.x, b.x, a.y, b.y, { r: 18, seed: 23 }); }
  s += poly(Pq(P, [[-6, -0.4, 14], [6, -0.4, 14], [6, -0.4, 4.6], [-6, -0.4, 4.6]]), "#7aa255") + hydrangea(P(-1.2, -0.4, 8).x, P(-1.2, -0.4, 8).y, 40, 5) + toro(P(1.3, -0.4, 9).x, P(1.3, -0.4, 9).y, P(0, 0, 9).s);
  s += glow(540, 700, 500, 300, "hssky", 1) + `</g>`;
  // the veranda boards (sunlit), the shoji slid open to the sides, the lintel + carved transom
  s += poly(Pq(P, [[-1.8, 0, 4.2], [1.8, 0, 4.2], [1.8, 0, 5.0], [-1.8, 0, 5.0]]), tn("#d8b888"));
  for (let i = 0; i < 6; i++) { const a = P(-1.8, 0, 4.2 + i * 0.13), b = P(1.8, 0, 4.2 + i * 0.13); s += `<path d="M${pt(a)} L${pt(b)}" stroke="${tn("#a88654")}" stroke-width="2"/>`; }
  const lin = Pq(P, [[-1.8, 2.35, 4.2], [1.8, 2.35, 4.2], [1.8, 1.8, 4.2], [-1.8, 1.8, 4.2]]);
  s += poly(lin, tn("#8a6a4a"));
  for (let i = 0; i < 7; i++) { const a = P(-1.6 + i * 0.5, 2.25, 4.2), b = P(-1.6 + i * 0.5 + 0.4, 1.9, 4.2); s += `<path d="M${pt(a)} Q${n((a.x + b.x) / 2 + 10)},${n((a.y + b.y) / 2 - 10)} ${pt(b)}" stroke="${tn("#5a3e26")}" stroke-width="5" fill="none"/>`; }
  s += poly(Pq(P, [[-1.8, 1.86, 4.18], [1.8, 1.86, 4.18], [1.8, 1.76, 4.18], [-1.8, 1.76, 4.18]]), tn("#5a3e28"), ik(2));
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? -1.8 : 1.15, q = Pq(P, [[x0, 1.76, 4.15], [x0 + 0.65, 1.76, 4.15], [x0 + 0.65, 0, 4.15], [x0, 0, 4.15]]); s += shoji(q[0].x, q[0].y, q[1].x - q[0].x, q[3].y - q[0].y, { paper: tn("#efe4c8"), bars: tn("#c4a87c"), frame: tn("#a88a60"), cols: 2, rows: 6 }); }
  // ceiling + side walls
  s += poly(Pq(P, [[-1.8, 2.35, 4.2], [1.8, 2.35, 4.2], [1.8, 2.35, 0.8], [-1.8, 2.35, 0.8]]), tn("#7a5a3e"));
  for (let i = 0; i < 9; i++) { const a = P(-1.8 + i * 0.45, 2.35, 4.2), b = P(-1.8 + i * 0.45, 2.35, 0.8); s += `<path d="M${pt(a)} L${pt(b)}" stroke="${tn("#5a402a")}" stroke-width="3"/>`; }
  s += poly(Pq(P, [[-1.8, 2.35, 4.2], [-1.8, 2.35, 0.8], [-1.8, 0, 0.8], [-1.8, 0, 4.2]]), tn("#b8a07a")) + poly(Pq(P, [[1.8, 2.35, 4.2], [1.8, 2.35, 0.8], [1.8, 0, 0.8], [1.8, 0, 4.2]]), tn("#a89070"));
  // the tokonoma (alcove) on the right wall: a hanging scroll with an ink landscape (no writing), a vase with one branch
  { const X = 1.79, A = (y, z) => P(X, y, z), al = Pq(P, [[X, 1.9, 3.7], [X, 1.9, 2.1], [X, 0, 2.1], [X, 0, 3.7]]);
    s += poly(al, tn("#8c7656"), ik(1.4)) + poly(Pq(P, [[X, 1.9, 3.7], [X, 1.9, 2.1], [X, 1.8, 2.1], [X, 1.8, 3.7]]), tn("#5a4028")) + poly(Pq(P, [[X, 2.0, 2.12], [X, 2.0, 2.04], [X, 0, 2.04], [X, 0, 2.12]]), tn("#6a4a2e"), ik(1)) + poly(Pq(P, [[X, 0.16, 3.7], [X, 0.16, 2.1], [X, 0, 2.1], [X, 0, 3.7]]), tn("#4a3020"), ik(1));
    const sc = Pq(P, [[X, 1.72, 3.05], [X, 1.72, 2.75], [X, 0.42, 2.75], [X, 0.42, 3.05]]), m = (u, v) => ({ x: lerp(lerp(sc[0].x, sc[1].x, u), lerp(sc[3].x, sc[2].x, u), v), y: lerp(lerp(sc[0].y, sc[1].y, u), lerp(sc[3].y, sc[2].y, u), v) });
    s += poly(sc, tn("#6a5a46"), ik(1.2)) + poly([m(0.12, 0.08), m(0.88, 0.08), m(0.88, 0.9), m(0.12, 0.9)], tn("#ece2cc"));
    s += `<path d="M${pt(m(0.14, 0.6))} L${pt(m(0.35, 0.38))} L${pt(m(0.5, 0.5))} L${pt(m(0.7, 0.26))} L${pt(m(0.86, 0.55))} L${pt(m(0.86, 0.7))} L${pt(m(0.14, 0.7))} Z" fill="${tn("#8a8a84")}" opacity="0.7"/><path d="M${pt(m(0.14, 0.72))} L${pt(m(0.45, 0.6))} L${pt(m(0.86, 0.74))} L${pt(m(0.86, 0.82))} L${pt(m(0.14, 0.82))} Z" fill="${tn("#5a5a56")}" opacity="0.7"/><circle cx="${n(m(0.7, 0.86).x)}" cy="${n(m(0.7, 0.86).y)}" r="3" fill="${tn("#b8322a")}"/>`;
    s += `<path d="M${pt(m(0.5, 0))} L${pt(m(0.5, -0.06))}" stroke="${tn("#3a2a1e")}" stroke-width="1.4"/>` + poly([m(0.05, 0.96), m(0.95, 0.96), m(0.95, 1.0), m(0.05, 1.0)], tn("#3a2a1e"));
    const v = A(0.16, 3.35), vk = v.s / 100; s += G(`${tl(v.x, v.y)} scale(${vk.toFixed(4)})`, `<path d="M-5,0 Q-7,-10 -3,-16 L3,-16 Q7,-10 5,0 Z" fill="${tn("#3a4a5a")}" ${ik(0.6)}/><path d="M0,-16 Q-4,-34 -12,-44 M-2,-26 Q6,-34 10,-42" stroke="${tn("#4a3020")}" stroke-width="1.2" fill="none"/>` + [[-12, -44], [10, -42], [-7, -36]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="2.6" fill="${tn("#e8e0f0")}" ${ik(0.4)}/>`).join("")); }
  // fusuma on the left wall: a painted pine branch, no writing
  { const q = Pq(P, [[-1.79, 1.76, 3.9], [-1.79, 1.76, 2.2], [-1.79, 0, 2.2], [-1.79, 0, 3.9]]); s += poly(q, tn("#e6d8b4"), ik(2)) + `<path d="M${pt(q[0])} L${pt(q[3])}" stroke="${tn("#3a2a1e")}" stroke-width="6"/>`; const m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) }); s += `<path d="M${pt(m(0.1, 0.35))} Q${pt(m(0.4, 0.25))} ${pt(m(0.8, 0.4))}" stroke="${tn("#4a3a2a")}" stroke-width="7" fill="none"/>` + [0.3, 0.55, 0.78].map((u, i) => cut(m(u, 0.3).x, m(u, 0.3).y - 10, 40 - i * 6, 18, 70 + i, tn("#4f7a4a"), `opacity="0.85"`)).join("") + `<circle cx="${n(m(0.75, 0.15).x)}" cy="${n(m(0.75, 0.15).y)}" r="18" fill="${tn("#d8664a")}" opacity="0.6"/>`; }
  // floor tatami
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += tatami(P, -1.8 + i * 0.9, -0.9 + i * 0.9, 0.8 + j * 1.7, 2.5 + j * 1.7, "z", C2, i * 5 + j);
  // the garden light on the floor (under everything that stands on it): a warm wash + two patches crossed by shoji-grid shadow
  s += `<g ${SCR}><path d="M${pt(P(-1.15, 0, 4.2))} L${pt(P(1.15, 0, 4.2))} L${pt(P(1.6, 0, 1.6))} L${pt(P(-1.4, 0, 1.6))} Z" fill="url(#hssun)" opacity="${op(0.42 * (1 - night))}"/></g>`;
  for (const [x0, x1] of [[-1.8, -1.15], [1.15, 1.8]]) { const q = Pq(P, [[x0 + 0.1, 0, 4.15], [x1 + 0.1, 0, 4.15], [x1 + 0.45, 0, 2.7], [x0 + 0.45, 0, 2.7]]); s += `<g ${SCR}>${poly(q, tn("#a8783a"), `opacity="${op(0.5 * (1 - night))}"`)}</g>`; const m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) }); s += [0.5].map((u) => `<path d="M${pt(m(u, 0))} L${pt(m(u, 1))}" stroke="${tn("#8a7444")}" stroke-width="4" opacity="0.6"/>`).join("") + [1, 2, 3, 4, 5].map((i) => `<path d="M${pt(m(0, i / 6))} L${pt(m(1, i / 6))}" stroke="${tn("#8a7444")}" stroke-width="3" opacity="0.6"/>`).join(""); }
  // zabuton: one under Grandpa, one by the table (Kenta's, empty)
  for (const [X, Z, c, cs] of [[E.gp[0], E.gp[1], "#5a3a5a", "#3e2840"], [0.85, 3.3, "#3a4e7a", "#283a5e"]]) { const w = 0.29; s += poly(Pq(P, [[X - w, 0.07, Z + w], [X + w, 0.07, Z + w], [X + w, 0.07, Z - w], [X - w, 0.07, Z - w]]), tn(c), ik(1.4)) + poly(Pq(P, [[X - w, 0.07, Z - w], [X + w, 0.07, Z - w], [X + w, 0, Z - w], [X - w, 0, Z - w]]), tn(cs), ik(1.4)); const ce = P(X, 0.07, Z); s += `<circle cx="${n(ce.x)}" cy="${n(ce.y)}" r="${n(ce.s * 0.012)}" fill="${tn("#d8c8a0")}"/>`; }
  s += engawaDetail(P, tn, night);
  // the mosquito coil on its little stand by the veranda edge, a thread of smoke
  { const b = P(-0.95, 0, 3.7), k = b.s / 100; s += G(`${tl(b.x, b.y)} scale(${k.toFixed(4)})`, `<ellipse cx="0" cy="-1" rx="9" ry="2.6" fill="${tn("#8a8e86")}" ${ik(0.5)}/><path d="M0,-2 m-6.5,0 a6.5,1.9 0 1,1 13,0 a5.2,1.5 0 1,1 -10.4,0 a3.9,1.1 0 1,1 7.8,0 a2.6,0.8 0 1,1 -5.2,0" stroke="${tn("#4a6a3a")}" stroke-width="0.9" fill="none"/><circle cx="-6.5" cy="-2" r="0.7" fill="#ff8a4a"/><path d="M-6.5,-3 q-2,-8 1,-14 q3,-6 -1,-14 q-3,-6 1,-12" stroke="#e8ecf0" stroke-width="0.5" fill="none" opacity="0.45"/>`); }
  // electric fan (left), the low table with a teapot + watermelon
  { const b = P(-1.35, 0, 3.0), k = b.s / 100; s += G(`${tl(b.x, b.y)} scale(${k.toFixed(4)})`, `<ellipse cx="0" cy="-3" rx="16" ry="5" fill="${tn("#9cc4c8")}" ${ik(0.8)}/><path d="M-2,-4 L-2,-50 L2,-50 L2,-4 Z" fill="${tn("#b8d4d6")}" ${ik(0.6)}/><circle cx="0" cy="-64" r="18" fill="${tn("#a6ccd0")}" opacity="0.6" ${ik(0.9)}/>${[0, 1, 2].map((i) => `<ellipse cx="${n(Math.cos(i * 2.1 + t * 20) * 9)}" cy="${n(-64 + Math.sin(i * 2.1 + t * 20) * 9)}" rx="9" ry="5" transform="rotate(${n(i * 120 + t * 1146)} ${n(Math.cos(i * 2.1 + t * 20) * 9)} ${n(-64 + Math.sin(i * 2.1 + t * 20) * 9)})" fill="${tn("#e8f2f2")}" opacity="0.8"/>`).join("")}${Array.from({ length: 8 }, (_, i) => `<path d="M0,-64 L${n(Math.cos(i * 0.785) * 18)},${n(-64 + Math.sin(i * 0.785) * 18)}" stroke="${tn("#6a9aa0")}" stroke-width="0.6"/>`).join("")}<circle cx="0" cy="-64" r="3" fill="${tn("#6a9aa0")}"/>`); }
  const tb = P(0.42, 0.33, 2.35), tk = tb.s / 100;
  s += `<path d="M${n(tb.x - 30 * tk)},${n(tb.y)} L${n(tb.x - 26 * tk)},${n(P(0.42, 0, 2.35).y)} M${n(tb.x + 30 * tk)},${n(tb.y)} L${n(tb.x + 26 * tk)},${n(P(0.42, 0, 2.35).y)}" stroke="${tn("#3a2418")}" stroke-width="${n(5 * tk)}"/><ellipse cx="${n(tb.x)}" cy="${n(tb.y)}" rx="${n(48 * tk)}" ry="${n(14 * tk)}" fill="${tn("#5a3a22")}" ${ik(2)}/><ellipse cx="${n(tb.x)}" cy="${n(tb.y - 3 * tk)}" rx="${n(46 * tk)}" ry="${n(12 * tk)}" fill="${tn("#6e4a2c")}"/>`;
  s += G(`${tl(tb.x + 20 * tk, tb.y - 3 * tk)} scale(${tk.toFixed(4)})`, `<ellipse cx="0" cy="-1" rx="12" ry="3.4" fill="${tn("#e8e2d4")}" ${ik(0.5)}/>${[-6, 0, 6].map((dx, i) => `<path d="M${dx - 4},-1 L${dx},-9 L${dx + 4},-1 Z" fill="${tn("#e2484a")}" ${ik(0.4)}/><path d="M${dx - 4},-1 L${dx + 4},-1" stroke="${tn("#3f7a3a")}" stroke-width="1.4"/><circle cx="${dx - 1}" cy="-4" r="0.4" fill="#1a1010"/><circle cx="${dx + 1}" cy="-5" r="0.4" fill="#1a1010"/>`).join("")}`);
  s += G(`${tl(tb.x - 16 * tk, tb.y - 3 * tk)} scale(${tk.toFixed(4)})`, `<path d="M-6,0 Q-8,-9 0,-10 Q8,-9 6,0 Z" fill="${tn("#5e6a5c")}" ${ik(0.5)}/><path d="M-3,-10 Q0,-13 3,-10" fill="${tn("#4a5448")}" ${ik(0.4)}/><path d="M6,-6 q5,-1 6,-5" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M6,-6 q5,-1 6,-5" stroke="${tn("#5e6a5c")}" stroke-width="1.1" fill="none"/><path d="M-5,-8 Q0,-16 5,-8" stroke="${tn("#3a2418")}" stroke-width="0.8" fill="none"/>`);
  s += tableDetail(tb, tk, tn);
  // Grandpa (sitting, the cup), Kenta telling
  const gb = P(E.gp[0], 0, E.gp[1]), gk = gb.s / 100, gst = { sit: 1, dir: 1, mood: fall > 0.05 ? "scared" : "calm", ...(o.grandpa || {}) };
  const gpd = grandpa(gb.x, gb.y, gk, { ...gst, cup: 1, noCup: fall > 0, relax: clamp(fall / 0.7) });
  let kt = null;
  if (o.kenta !== null) { const kb = P(...(o.kentaAt || [0.7, 2.5]).slice(0, 1), 0, (o.kentaAt || [0.7, 2.5])[1]); kt = kenta(kb.x, kb.y, kb.s / 100, { dir: -1, net: 0, talk: 0.5, ...(o.kenta || {}) }); s += kt.svg; }
  s += gpd.svg;
  // the cup: drops from his hand with gravity, spins, tea flies; at 0.8 it breaks into shards and the tea spreads
  const c0 = { x: gb.x + 4 * gk, y: gb.y - 33 * gk }, floor = { x: gb.x + 58 * gk, y: gb.y + 26 * gk };   // on bare tatami in front of his cushion (Sol r2 FIX 28)
  if (fall > 0 && fall < 0.8) {
    const u = fall / 0.8, cx2 = lerp(c0.x, floor.x, u), cy2 = c0.y + (floor.y - c0.y) * u * u;
    s += yunomi(cx2, cy2, gk, T(GRAMPS, night), u * 170, 0);
    s += Array.from({ length: 7 }, (_, i) => { const v = Math.max(0, u - 0.08 - i * 0.03); return `<circle cx="${n(lerp(c0.x, floor.x, v) - i * 2 * gk)}" cy="${n(c0.y + (floor.y - c0.y) * v * v - (i % 2) * 3 * gk)}" r="${n((1.2 - i * 0.1) * gk)}" fill="${tn("#b6c05a")}" opacity="0.8"/>`; }).join("");
  }
  if (fall >= 0.8) {
    const v = 1 - (1 - (fall - 0.8) / 0.2) ** 2;
    s += `<ellipse cx="${n(floor.x + 4 * gk)}" cy="${n(floor.y)}" rx="${n((6 + v * 16) * gk)}" ry="${n((2 + v * 4) * gk)}" fill="${tn("#a8a848")}" opacity="0.75"/>`;
    s += Array.from({ length: 7 }, (_, i) => { const a = -Math.PI + i / 6 * Math.PI + jit(i * 3, 0.3), r = (6 + hash(i * 5) * 16) * v, px = floor.x + Math.cos(a) * r * gk, py = floor.y + Math.sin(a) * r * 0.3 * gk, sz = (1.6 + hash(i * 7) * 1.8) * gk; return `<path d="M${n(px - sz)},${n(py)} L${n(px - sz * 0.2)},${n(py - sz * 0.9)} L${n(px + sz)},${n(py - sz * 0.3)} L${n(px + sz * 0.4)},${n(py + sz * 0.4)} Z" fill="${i % 3 ? tn(GRAMPS.cup) : tn(GRAMPS.cupS)}" ${ik(Math.max(0.6, gk * 0.4))} transform="rotate(${n(jit(i * 9, 60))} ${n(px)} ${n(py)})"/>`; }).join("");
    s += Array.from({ length: 6 }, (_, i) => `<circle cx="${n(floor.x + jit(i * 11, 30) * gk)}" cy="${n(floor.y - v * (4 + hash(i) * 6) * gk * (1 - v) * 3)}" r="${n(0.8 * gk)}" fill="${tn("#b6c05a")}" opacity="${op(1 - v * 0.5)}"/>`).join("");
  }
  // the light from the garden: a warm wash on the floor, a dark ceiling corner
  s += furin(P(0.9, 2.35, 4.25).x, P(0.9, 2.35, 4.25).y, P(0, 0, 4.25).s * 2.2, t, night);
  const camN = o.cam === "grandpa" ? { x: gb.x + 10 * gk, y: gb.y - 70 * gk, z: 2.2 } : o.cam === "cup" ? { x: (gpd.face.x + floor.x) / 2, y: (gpd.face.y + floor.y) / 2 + 10, z: Math.min(3, 1920 * 0.62 / (floor.y - gpd.face.y + 30 * gk)) } : o.cam || E.cam.wide;
  return { svg: frame(camN, s), faces: [camPt(camN, gpd.face), ...(kt ? [camPt(camN, kt.face)] : [])] };
}

// ---------------------------------------------------------------- SET: the narrow steep stairs from below, Grandpa coming down
export function stairs(t = 0, o = {}) {
  const night = clamp(o.night ?? 0.8), P = persp({ f: 900, cx: 540, hy: 1100, eye: 1.4 }), tn = (c) => tone(c, night), N = 15, cr = clamp(o.creak || 0);
  let s = full(tn("#2a1e16"));
  const step = (i) => ({ Z: 1.5 + i * 0.23, Y: i * 0.22 });
  // walls (plaster above a wood wainscot), the ceiling slope, the bulb at the top
  const top = step(N);
  s += poly(Pq(P, [[-0.45, 0, 1.4], [-0.45, top.Y + 2.4, top.Z + 0.4], [-0.45, top.Y + 2.4, 0.9], [-0.45, 2.4, 0.9]]), tn("#cbb894"));
  s += poly(Pq(P, [[0.45, 0, 1.4], [0.45, top.Y + 2.4, top.Z + 0.4], [0.45, top.Y + 2.4, 0.9], [0.45, 2.4, 0.9]]), tn("#bba684"));
  for (const sd of [-1, 1]) s += poly(Pq(P, [[sd * 0.45, -0.2, 1.4], [sd * 0.45, top.Y - 0.2, top.Z], [sd * 0.45, top.Y + 0.7, top.Z], [sd * 0.45, 0.7, 1.4]]), tn("#6a4a30"));
  s += poly(Pq(P, [[-0.45, top.Y, top.Z + 0.2], [0.45, top.Y, top.Z + 0.2], [0.45, top.Y + 2.3, top.Z + 0.2], [-0.45, top.Y + 2.3, top.Z + 0.2]]), tn("#a89070"));
  s += poly(Pq(P, [[-0.45, top.Y + 0.1, top.Z + 0.19], [0.1, top.Y + 0.1, top.Z + 0.19], [0.1, top.Y + 1.8, top.Z + 0.19], [-0.45, top.Y + 1.8, top.Z + 0.19]]), "#ffcf86");
  // the handrail on the left
  s += `<path d="M${pt(P(-0.4, 0.9, 1.4))} L${pt(P(-0.4, top.Y + 0.9, top.Z))}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${pt(P(-0.4, 0.9, 1.4))} L${pt(P(-0.4, top.Y + 0.9, top.Z))}" stroke="${tn("#8a5a34")}" stroke-width="10" stroke-linecap="round"/>`;
  // the steps (far to near): riser dark, tread nosing catches the light from above
  for (let i = N - 1; i >= 0; i--) {
    const a = step(i), b = step(i + 1);
    s += poly(Pq(P, [[-0.42, a.Y, a.Z], [0.42, a.Y, a.Z], [0.42, b.Y, a.Z], [-0.42, b.Y, a.Z]]), tn(mix("#6a4628", "#5a3a20", hash(i))), ik(1.2));
    s += poly(Pq(P, [[-0.42, b.Y, a.Z], [0.42, b.Y, a.Z], [0.42, b.Y, a.Z - 0.04], [-0.42, b.Y, a.Z - 0.04]]), tn("#c8945a"));
    const g1 = P(-0.2 + hash(i) * 0.3, lerp(a.Y, b.Y, 0.4), a.Z), g2 = P(0.25 - hash(i * 3) * 0.2, lerp(a.Y, b.Y, 0.6), a.Z); s += `<path d="M${pt(g1)} q${n(g1.s * 0.15)},${n(-g1.s * 0.02)} ${n(g1.s * 0.3)},0 M${pt(g2)} q${n(g2.s * 0.1)},${n(g2.s * 0.02)} ${n(g2.s * 0.2)},0" stroke="${tn("#3e2814")}" stroke-width="1.4" fill="none" opacity="0.6"/>`;
  }
  s += stairsDetail(P, step, N, top, tn);
  // Grandpa on step 7 coming down, his right hand on the bad knee, left hand on the rail
  const gs = step(o.step ?? 7), gb = P(0.02, gs.Y, gs.Z), gk = gb.s / 100;
  const gp = grandpa(gb.x, gb.y, gk, { dir: 1, down: 1, knee: 1, mood: "stern", night: night * 0.6, ...(o.grandpa || {}) });
  s += gp.svg;
  // (Sol r2 FIX 15: no scratches or sparks round his feet; the creak shows in his knee and the planted foot)
  // the bulb's light from the top + a cold sliver from below
  const bl = P(0, top.Y + 2.1, top.Z - 0.2);
  s += `<path d="M${n(bl.x)},${n(bl.y - 60)} L${n(bl.x)},${n(bl.y)}" stroke="#1a1410" stroke-width="2"/><circle cx="${n(bl.x)}" cy="${n(bl.y + 8)}" r="9" fill="#fff4d0"/>` + glow(bl.x, bl.y + 80, 460, 520, "hswarm", 0.42) + glow(bl.x, bl.y + 20, 160, 140, "hswarm", 0.5);
  // cams: wide (Grandpa >= 40 % of the frame), knee (his hand on the bad knee fills half the width)
  const cams = { wide: { x: gb.x, y: gb.y - 78 * gk, z: 1.72 }, knee: { x: gb.x + 8 * gk, y: gb.y - 42 * gk, z: 560 / (24 * gk) } };
  const cam = typeof o.cam === "string" ? cams[o.cam] : o.cam || cams.wide;
  return { svg: frame(cam, s), faces: [camPt(cam, gp.face)] };
}

// a head drawn very large keeps the line weight of the rest of the film
const thinK = (svg, f) => svg.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(+w * f).toFixed(3)}"`);

// ---------------------------------------------------------------- SET: the upstairs 6-tatami room (night)
// back wall: the paper window with the charms (left), a post, the shoji door to the lit hallway (right). Salt in the corners.
export const ROOM = { f: 1400, cx: 800, hy: 900, eye: 1.0, back: 6.0, X: 1.35,
  win: { x0: -1.22, x1: -0.44, y0: 0.75, y1: 1.6 }, door: { x0: -0.22, x1: 1.29, h: 1.8 },
  bowls: [[-1.2, 5.82], [1.2, 5.82], [-1.12, 2.9], [1.12, 2.9]], kenta: [-0.3, 2.65] };
export function room(t = 0, o = {}) {
  if (o.cam === "bowl") return saltBowl(t, { black: Array.isArray(o.black) ? Math.max(...o.black) : o.black || 0 });
  const night = clamp(o.night ?? 1), dawn = clamp(o.dawn || 0), R = ROOM, P = persp(R), tap = clamp(o.tap || 0), open = clamp(o.open || 0), lamp = clamp(o.lamp ?? (dawn > 0.5 ? 0 : 1));
  const tn = (c) => tint(tone(c, night), "#ffcfb0", dawn * 0.35), C2 = { tatami: tn(PAL.tatami), tatamiS: tn(PAL.tatamiS), heri: tn(PAL.heri) };
  const bk = (i) => clamp(Array.isArray(o.black) ? o.black[i] ?? 0 : o.black || 0);
  let s = full(tn("#2a2018"));
  const Z = R.back, X = R.X, plaster = tn("#d8ccb0"), plasterS = tn("#b8aa8a"), post = tn("#6a4a2e"), postS = tn("#4a321e");
  // ceiling boards + a pendant lamp (off)
  s += poly(Pq(P, [[-X, 2.4, Z], [X, 2.4, Z], [X, 2.4, 0.8], [-X, 2.4, 0.8]]), tn("#8a6a48"));
  for (let i = 0; i <= 9; i++) { const xx = -X + i * 2 * X / 9; s += `<path d="M${pt(P(xx, 2.4, Z))} L${pt(P(xx, 2.4, 0.8))}" stroke="${tn("#5e4430")}" stroke-width="3"/>`; }
  { const p = P(0, 2.4, 4.2), q = P(0, 2.05, 4.2), k = q.s / 100; s += `<path d="M${pt(p)} L${pt(q)}" stroke="${tn("#2a2420")}" stroke-width="2"/><path d="M${n(q.x - 20 * k)},${n(q.y + 14 * k)} Q${n(q.x)},${n(q.y - 6 * k)} ${n(q.x + 20 * k)},${n(q.y + 14 * k)} Z" fill="${tn("#e8e2d4")}" ${ik(1.4)}/><path d="M${n(q.x + 8 * k)},${n(q.y + 12 * k)} l0,${n(40 * k)}" stroke="${tn("#c8bca4")}" stroke-width="1.4"/>`; }
  // side walls: plaster, posts, the closet (fusuma, painted waves) on the left
  s += poly(Pq(P, [[-X, 2.4, Z], [-X, 2.4, 0.8], [-X, 0, 0.8], [-X, 0, Z]]), plasterS) + poly(Pq(P, [[X, 2.4, Z], [X, 2.4, 0.8], [X, 0, 0.8], [X, 0, Z]]), plasterS);
  for (const sd of [-1, 1]) { s += poly(Pq(P, [[sd * X, 1.8, Z], [sd * X, 1.8, 0.8], [sd * X, 1.86, 0.8], [sd * X, 1.86, Z]]), post); s += poly(Pq(P, [[sd * X, 0, 3.0], [sd * X, 2.4, 3.0], [sd * X, 2.4, 2.86], [sd * X, 0, 2.86]]), post); }
  { const q = Pq(P, [[-X + 0.01, 1.8, 5.8], [-X + 0.01, 1.8, 3.1], [-X + 0.01, 0, 3.1], [-X + 0.01, 0, 5.8]]); s += poly(q, tn("#d6ccb4"), ik(2)); const m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) }); s += `<path d="M${pt(m(0.5, 0))} L${pt(m(0.5, 1))}" stroke="${post}" stroke-width="4"/>` + [0.25, 0.75].map((u) => `<ellipse cx="${n(m(u, 0.5).x)}" cy="${n(m(u, 0.5).y)}" rx="6" ry="9" fill="${postS}"/>`).join("") + [0.62, 0.7, 0.78].map((v, i) => `<path d="M${pt(m(0.02, v))} Q${pt(m(0.25, v - 0.05))} ${pt(m(0.48, v))} Q${pt(m(0.72, v + 0.05))} ${pt(m(0.98, v))}" stroke="${tn(["#6a88a8", "#7f9cb8", "#5a789a"][i])}" stroke-width="3" fill="none"/>`).join(""); }
  // back wall
  s += poly(Pq(P, [[-X, 2.4, Z], [X, 2.4, Z], [X, 0, Z], [-X, 0, Z]]), plaster);
  for (let i = 0; i < 40; i++) { const p = P(-X + hash(i * 2.3) * 2 * X, hash(i * 5.1) * 2.4, Z); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="1.4" fill="${plasterS}" opacity="0.6"/>`; }
  s += poly(Pq(P, [[-X, 1.8, Z], [X, 1.8, Z], [X, 1.88, Z], [-X, 1.88, Z]]), post, ik(1.2)) + poly(Pq(P, [[-X, 2.12, Z], [X, 2.12, Z], [X, 2.17, Z], [-X, 2.17, Z]]), post);
  for (const px of [-X, -0.3, X - 0.06]) s += poly(Pq(P, [[px, 0, Z], [px + 0.08, 0, Z], [px + 0.08, 2.4, Z], [px, 2.4, Z]]), post, ik(1));
  // the carved transom over the door: a dark board, waves and a cloud cut through, the hallway light behind
  { const D0 = R.door, a = P(D0.x0 + 0.02, 2.11, Z), b = P(D0.x1 - 0.02, 1.89, Z), w = b.x - a.x, h = b.y - a.y, warm = dawn > 0.5 ? "#e8c890" : "#ffcf86";
    s += rect(a.x, a.y, w, h, tn("#2e1e12"), ik(1));
    s += [0.12, 0.3, 0.48, 0.66, 0.84].map((u, i) => { const cx = a.x + u * w, cy = a.y + h * (i % 2 ? 0.62 : 0.5), r = w * 0.07; return `<path d="M${n(cx - r)},${n(cy + r * 0.5)} Q${n(cx - r)},${n(cy - r * 0.6)} ${n(cx)},${n(cy - r * 0.6)} Q${n(cx + r * 0.8)},${n(cy - r * 0.5)} ${n(cx + r * 0.5)},${n(cy + r * 0.1)} Q${n(cx + r * 0.1)},${n(cy + r * 0.3)} ${n(cx + r * 0.1)},${n(cy - r * 0.1)} Q${n(cx + r * 0.3)},${n(cy + r * 0.6)} ${n(cx + r * 1.1)},${n(cy + r * 0.5)} Z" fill="${warm}" opacity="0.9"/>`; }).join("") + `<path d="M${n(a.x + 6)},${n(a.y + h * 0.86)} Q${n(a.x + w * 0.25)},${n(a.y + h * 0.7)} ${n(a.x + w * 0.5)},${n(a.y + h * 0.86)} Q${n(a.x + w * 0.75)},${n(a.y + h)} ${n(b.x - 6)},${n(a.y + h * 0.84)}" stroke="${warm}" stroke-width="${n(h * 0.08)}" fill="none" opacity="0.8"/>`; }
  // the closet doors on the left wall: a seigaiha wave pattern over the paper
  { const q = Pq(P, [[-X + 0.012, 1.8, 5.8], [-X + 0.012, 1.8, 3.1], [-X + 0.012, 0.05, 3.1], [-X + 0.012, 0.05, 5.8]]), m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) });
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) { const u = (c + (r % 2) * 0.5) / 7, v = 0.08 + r * 0.105, a = m(u - 0.07, v), b = m(u + 0.07, v), top = m(u, v - 0.07); if (u > 1.02) continue; s += [1, 0.66, 0.33].map((f) => `<path d="M${n(lerp(top.x, a.x, f))},${n(lerp(a.y, a.y, 1))} Q${n(lerp(top.x, a.x, f))},${n(lerp(a.y, top.y, f))} ${n(top.x)},${n(lerp(a.y, top.y, f))} Q${n(lerp(top.x, b.x, f))},${n(lerp(b.y, top.y, f))} ${n(lerp(top.x, b.x, f))},${n(b.y)}" stroke="${tn(["#5a789a", "#7f9cb8", "#a8bcd0"][Math.round(f * 3) - 1])}" stroke-width="1.6" fill="none" opacity="0.75"/>`).join(""); } }
  // the window: paper lit by the moon (or the dawn), three charms; tap: they tremble and a long hand presses the paper
  const W0 = R.win, wq = Pq(P, [[W0.x0, W0.y1, Z], [W0.x1, W0.y1, Z], [W0.x1, W0.y0, Z], [W0.x0, W0.y0, Z]]);
  let winner = "";
  // Sol r2 FIX 16: each tap = a finger + knuckle shadow slides in from the right and lands on one paper cell (tapAt 0..2 = which), the struck cell flexes (a lit dent with rings), then it lifts away
  if (tap > 0) {
    const ta = clamp((o.tapAt ?? 1) / 2), c = P(lerp(W0.x0 + 0.22, W0.x1 - 0.22, ta), 1.0 + 0.1 * (ta > 0.4 && ta < 0.7 ? 1 : 0), Z), k = c.s / 100, a = Math.min(1, tap * 1.5), dx = (1 - a) * 70 * k;
    winner += `<g filter="url(#hsblur)" opacity="${op(0.9 * a)}">${hachiHand(c.x + dx + 12 * k, c.y + 40 * k, k * 1.25, { rot: -168, curl: 0.55, spread: 0.1, sil: "#0c1226", flip: 0, arm: 40 })}</g><g opacity="${op(0.92 * a)}"><path d="M${n(c.x + dx + 150 * k)},${n(c.y + 18 * k)} L${n(c.x + dx + 8 * k)},${n(c.y + 6 * k)} Q${n(c.x + dx - 14 * k)},${n(c.y)} ${n(c.x + dx - 4 * k)},${n(c.y - 14 * k)} Q${n(c.x + dx + 20 * k)},${n(c.y - 20 * k)} ${n(c.x + dx + 150 * k)},${n(c.y - 24 * k)} Z" fill="#0a0f22"/><ellipse cx="${n(c.x + dx)}" cy="${n(c.y - 4 * k)}" rx="${n(15 * k)}" ry="${n(17 * k)}" fill="#0a0f22"/></g>`
      + `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(34 * k * tap)}" ry="${n(34 * k * tap)}" fill="#fff4dc" opacity="${op(0.35 * tap)}" filter="url(#hsblur2)"/>`
      + [1, 1.7, 2.4].map((m, i) => `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(20 * k * m * (0.6 + tap * 0.5))}" ry="${n(20 * k * m * (0.6 + tap * 0.5))}" fill="none" stroke="#ffffff" stroke-width="${n(2.4 * k)}" opacity="${op((0.5 - i * 0.14) * tap)}"/>`).join("");
  }
  s += shoji(wq[0].x, wq[0].y, wq[1].x - wq[0].x, wq[3].y - wq[0].y, { paper: dawn > 0.5 ? "#ffe6bc" : night > 0.5 ? "url(#hsmoonp)" : PAL.paper, bars: tn("#5a4028"), cols: 3, rows: 4, inner: winner });
  [W0.x0 + 0.12, (W0.x0 + W0.x1) / 2, W0.x1 - 0.12].forEach((cx, i) => { const p = P(cx, 1.3 - (i % 2) * 0.06, Z), k = p.s; s += ofuda(p.x, p.y, 0.075 * k, 0.22 * k, jit(i * 5, 3) + Math.sin(t * 17 + i * 2.3) * (o.swing ?? tap) * 9, 17 + i * 5, night); });
  // the Buddha on a low stand by the post, a cup of water, incense
  { const b = P(-0.25, 0.22, 5.82), k = b.s / 100; s += poly(Pq(P, [[-0.42, 0.22, 5.85], [-0.08, 0.22, 5.85], [-0.08, 0, 5.85], [-0.42, 0, 5.85]]), tn("#5a3a22"), ik(1.2)) + poly(Pq(P, [[-0.44, 0.22, 5.85], [-0.06, 0.22, 5.85], [-0.06, 0.22, 5.65], [-0.44, 0.22, 5.65]]), tn("#7a5232"), ik(1)); s += buddha(b.x, b.y, k, night, lamp * 0.4) + `<path d="M${n(b.x + 16 * k)},${n(b.y)} l0,${n(-14 * k)}" stroke="${tn("#8a3a2a")}" stroke-width="1.4"/><path d="M${n(b.x + 16 * k)},${n(b.y - 14 * k)} q-3,-10 2,-20 q5,-10 -1,-22" stroke="#cfd6e6" stroke-width="1" fill="none" opacity="0.4"/>`; }
  // the hallway behind the door (seen when it slides open), Grandpa in the doorway
  const D0 = R.door, dl = P(D0.x0, D0.h, Z), dr = P(D0.x1, 0, Z), mid = (D0.x0 + D0.x1) / 2;
  let gpd = null, gk0 = 1;
  if (open > 0) {
    s += poly(Pq(P, [[mid, D0.h, Z], [D0.x1, D0.h, Z], [D0.x1, 0, Z], [mid, 0, Z]]), dawn > 0.5 ? "#8a6a4a" : "#c08040");
    s += poly(Pq(P, [[mid, 0, Z], [D0.x1, 0, Z], [D0.x1, 0, Z + 1.6], [mid, 0, Z + 1.6]]), dawn > 0.5 ? "#6a4a30" : "#a06830");
    if (o.grandpa) { const g = P(mid + 0.32, 0, Z + 0.5); gk0 = g.s / 100; gpd = grandpa(g.x, g.y, g.s / 100, { dir: -1, mood: "pale", night: night * 0.5, ...o.grandpa }); s += gpd.svg; }
  }
  // the shoji door: two panels lit warm from the hallway (her bent shadow on the paper)
  const sh = clamp(o.shadow || 0), pw = (D0.x1 - D0.x0) / 2, ppx = P(0, 0, Z).s, shadowSvg = (dx) => {
    if (sh <= 0) return "";
    const hs = hachiShadow({ bend: o.bend ?? 1, lean: o.lean ?? 0.3, t, col: "#2c180c" }), fp = P(D0.x0 + pw / 2 + shadowPlant() / 100, 0, Z), k = (fp.y - dl.y) / 180;
    return castShadow(hs, fp.x - dx, fp.y, k, sh);
  };
  const paperFill = dawn > 0.5 ? tn("#e8dcc0") : "url(#hspaper)";
  for (const [i, x0] of [[0, D0.x0], [1, D0.x0 + pw - open * pw * 0.96]]) { const a = P(x0, D0.h, Z), b = P(x0 + pw, 0, Z); s += shoji(a.x, a.y, b.x - a.x, b.y - a.y, { paper: paperFill, bars: tn("#3e2a1a"), frame: tn("#4a3220"), cols: 3, rows: 7, fw: (b.x - a.x) * 0.06, inner: shadowSvg(0) }); }
  // floor: tatami (3 x 3), the futon, the four salt cones, the lantern
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += tatami(P, -X + i * 0.9, -X + (i + 1) * 0.9, Z - (j + 1) * 1.8, Z - j * 1.8, "z", C2, i * 7 + j);
  s += roomDetail(P, R, tn, night) + uchiwa(P(0.45, 0, 2.7).x, P(0.45, 0, 2.7).y, P(0, 0, 2.7).s / 100, 20, tn);
  if (night > 0.3 && dawn < 0.5) s += `<g ${SCR}><path d="M${pt(P(D0.x0, 0, Z))} L${pt(P(D0.x1, 0, Z))} L${pt(P(D0.x1 + 0.3, 0, Z - 1.6))} L${pt(P(D0.x0 - 0.2, 0, Z - 1.6))} Z" fill="url(#hswarm)" opacity="0.5"/></g>`;
  // the moon through the paper window lies on the tatami with the lattice in it
  if (night > 0.5 && dawn < 0.5) { const q = Pq(P, [[W0.x0 - 0.05, 0, Z - 0.1], [W0.x1 + 0.05, 0, Z - 0.1], [W0.x1 + 0.3, 0, Z - 1.5], [W0.x0 + 0.1, 0, Z - 1.5]]), m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) });
    s += `<g ${SCR} filter="url(#hsblur)">${poly(q, PAL.moon, `opacity="0.32"`)}</g>` + [1, 2].map((c) => `<path d="M${pt(m(c / 3, 0))} L${pt(m(c / 3, 1))}" stroke="${tn("#3a3c50")}" stroke-width="5" opacity="0.55"/>`).join("") + [1, 2, 3].map((r) => `<path d="M${pt(m(0, r / 4))} L${pt(m(1, r / 4))}" stroke="${tn("#3a3c50")}" stroke-width="4" opacity="0.55"/>`).join(""); }
  // his insect net leaning in the corner, the cicada cage at its foot
  { const a = P(-X + 0.08, 0, 5.4), b = P(-X + 0.05, 1.75, 5.75), hb = P(-X + 0.12, 1.95, 5.75), k = a.s / 100, KC = T(KENTA, night * 0.6);
    s += `<path d="M${pt(a)} L${pt(b)}" stroke="${INK}" stroke-width="${n(3.4 * k)}" stroke-linecap="round"/><path d="M${pt(a)} L${pt(b)}" stroke="${KC.pole}" stroke-width="${n(2.2 * k)}" stroke-linecap="round"/><path d="M${n(hb.x - 13 * k)},${n(hb.y)} Q${n(hb.x - 8 * k)},${n(hb.y + 44 * k)} ${n(hb.x + 2 * k)},${n(hb.y + 50 * k)} Q${n(hb.x + 8 * k)},${n(hb.y + 40 * k)} ${n(hb.x + 13 * k)},${n(hb.y)} Z" fill="${tn("#b8c8a8")}" fill-opacity="0.35" stroke="${tn("#8a9a80")}" stroke-width="${n(0.6 * k)}"/>` + [-8, -3, 2, 7].map((dx) => `<path d="M${n(hb.x + dx * k)},${n(hb.y)} Q${n(hb.x + dx * 0.6 * k)},${n(hb.y + 30 * k)} ${n(hb.x + 2 * k)},${n(hb.y + 48 * k)}" stroke="${tn("#8a9a80")}" stroke-width="${n(0.4 * k)}" fill="none" opacity="0.7"/>`).join("") + `<ellipse cx="${n(hb.x)}" cy="${n(hb.y)}" rx="${n(13 * k)}" ry="${n(4.5 * k)}" fill="none" stroke="${tn("#6a6a5a")}" stroke-width="${n(1.4 * k)}"/>`;
    const c = P(-X + 0.3, 0, 5.3), ck = c.s / 100; s += G(`${tl(c.x, c.y)} scale(${ck.toFixed(4)})`, `<rect x="-10" y="-16" width="20" height="16" rx="1.5" fill="${KC.cage}" ${ik(0.6)}/>` + [0, 1, 2, 3, 4].map((i) => `<path d="M${-8 + i * 4},-14 L${-8 + i * 4},-2" stroke="${KC.cageS}" stroke-width="0.8"/>`).join("") + `<rect x="-11" y="-18" width="22" height="3" rx="1" fill="${KC.cageS}" ${ik(0.5)}/>`); }
  // the futon: a thin mattress, the pillow at the far end; the quilt is thrown down in a heap at his feet (drawn after him)
  const fu = { x0: -0.84, x1: 0.24, z0: 2.1, z1: 4.4, h: 0.07 }, mid0 = (fu.x0 + fu.x1) / 2;
  s += poly(Pq(P, [[fu.x0, fu.h, fu.z0], [fu.x1, fu.h, fu.z0], [fu.x1, 0, fu.z0], [fu.x0, 0, fu.z0]]), tn("#c9c2b2"), ik(1.4));
  s += `<path d="M${pt(P(fu.x0, fu.h, fu.z1))} Q${pt(P(mid0, fu.h + 0.02, fu.z1 + 0.02))} ${pt(P(fu.x1, fu.h, fu.z1))} L${pt(P(fu.x1 + 0.01, fu.h, fu.z0))} Q${pt(P(mid0, fu.h + 0.015, fu.z0 - 0.01))} ${pt(P(fu.x0 - 0.01, fu.h, fu.z0))} Z" fill="${tn("#ebe5d6")}" ${ik(1.4)}/>`;
  for (let i = 1; i < 8; i++) { const xx = lerp(fu.x0, fu.x1, i / 8); s += `<path d="M${pt(P(xx, fu.h, fu.z1))} L${pt(P(xx, fu.h, fu.z0))}" stroke="${tn("#b4c0d8")}" stroke-width="1.2" opacity="0.5"/>`; }
  s += [[-0.6, 3.4, -0.2, 3.9], [-0.1, 3.0, 0.15, 3.6]].map(([x0, z0, x1, z1]) => `<path d="M${pt(P(x0, fu.h, z0))} Q${pt(P((x0 + x1) / 2 + 0.06, fu.h, (z0 + z1) / 2))} ${pt(P(x1, fu.h, z1))}" stroke="${tn("#c8c0ae")}" stroke-width="2" fill="none"/>`).join("");
  { const c = P(mid0, fu.h + 0.06, 4.15), w = 0.24 * c.s, h = 0.075 * c.s; s += `<path d="M${n(c.x - w)},${n(c.y + h * 0.4)} Q${n(c.x - w * 1.06)},${n(c.y - h)} ${n(c.x - w * 0.6)},${n(c.y - h * 1.1)} Q${n(c.x)},${n(c.y - h * 1.3)} ${n(c.x + w * 0.6)},${n(c.y - h * 1.1)} Q${n(c.x + w * 1.06)},${n(c.y - h)} ${n(c.x + w)},${n(c.y + h * 0.4)} Q${n(c.x)},${n(c.y + h * 1.1)} ${n(c.x - w)},${n(c.y + h * 0.4)} Z" fill="${tn("#d6dcea")}" ${ik(1.3)}/><path d="M${n(c.x - w * 0.8)},${n(c.y - h * 0.2)} Q${n(c.x)},${n(c.y + h * 0.2)} ${n(c.x + w * 0.8)},${n(c.y - h * 0.2)}" stroke="${tn("#a8b4cc")}" stroke-width="1.4" fill="none"/>`; }
  R.bowls.forEach(([bx, bz], i) => { const dv = Array.isArray(o.dishes) ? clamp(o.dishes[i] ?? 1) : 1; if (dv <= 0) return; const p = P(bx, 0, bz); s += saltCone(p.x, p.y, 0.07 * p.s * (0.7 + 0.3 * dv), bk(i), 50 + i * 13, night * 0.7); });
  // Sol r2 FIX 7: salter { x, z, dir, st } = Grandpa walking the room with a dish (bow 0..1 sets it down)
  if (o.salter) { const g = o.salter, p = P(g.x, 0, g.z); s += grandpa(p.x, p.y, p.s / 100, { dir: g.dir ?? 1, mood: "stern", night: night * 0.5, ...(g.st || {}) }).svg; }
  { const a = P(-0.95, 0, 3.6); s += andon(a.x, a.y, a.s / 100, lamp, night * 0.5); }
  // Kenta on the futon
  let kt = null;
  if (o.kenta !== null) { const kb = P(R.kenta[0], fu.h, R.kenta[1]); kt = kenta(kb.x, kb.y, kb.s / 100, { pj: 1, sit: 1, blanket: true, night: night * 0.55, dir: 1, fx: 0.25, ...(o.kenta || {}) }); s += kt.svg; }
  { const pts = Array.from({ length: 15 }, (_, i) => { const u = i / 14, xx = lerp(fu.x0 - 0.04, fu.x1 + 0.04, u), hh = fu.h + 0.1 + Math.sin(u * 9.4 + 1) * 0.035 + hash(i * 3.7) * 0.03; return P(xx, hh, 2.5 + Math.sin(u * 6) * 0.05); });
    const base = [P(fu.x1 + 0.05, 0.02, 2.05), P(fu.x0 - 0.05, 0.02, 2.05)], qd = `M${pt(base[1])} L${pts.map(pt).join(" L")} L${pt(base[0])} Q${pt(P(mid0, -0.02, 2.0))} ${pt(base[1])} Z`;
    s += `<path d="${qd}" fill="${tn("#34507e")}" ${ik(1.6)} stroke-linejoin="round"/>` + quiltDetail(qd, P, fu, tn) + [0.2, 0.45, 0.7].map((u, i) => { const a = P(lerp(fu.x0, fu.x1, u), fu.h + 0.11, 2.48), b = P(lerp(fu.x0, fu.x1, u + 0.08), 0.03, 2.08); return `<path d="M${pt(a)} Q${n((a.x + b.x) / 2 + 14)},${n((a.y + b.y) / 2)} ${pt(b)}" stroke="${tn("#22385e")}" stroke-width="4" fill="none" opacity="0.8"/>`; }).join("");
    for (let i = 0; i < 22; i++) { const p = P(lerp(fu.x0, fu.x1, hash(i * 3.3)), fu.h + 0.04 + hash(i * 5.7) * 0.05, lerp(2.12, 2.45, hash(i * 7.1))); s += `<path d="M${n(p.x - 5)},${n(p.y)} l5,-3 l5,3 l-5,3 Z" fill="none" stroke="${tn("#d8e0ee")}" stroke-width="1" opacity="0.6"/>`; } }
  // light: lantern pool (warm), the moon through the paper window (cold), dawn wash
  if (lamp > 0) { const a = P(-0.95, 0.35, 3.6); s += glow(a.x, a.y, 520, 380, "hswarm", 0.55 * lamp) + glow(a.x, a.y + 150, 420, 120, "hswarm", 0.35 * lamp); }
  if (night > 0.5 && dawn < 0.5) { const c = P((W0.x0 + W0.x1) / 2, 1.1, Z); s += glow(c.x, c.y, 260, 240, "hscold", 0.55); }
  if (dawn > 0) { const c = P((W0.x0 + W0.x1) / 2, 1.1, Z); s += `<g ${SCR}><path d="M${pt(wq[0])} L${pt(wq[1])} L${pt(P(0.4, 0, 3.0))} L${pt(P(-1.3, 0, 3.0))} Z" fill="url(#hssun)" opacity="${op(dawn * 0.6)}" filter="url(#hsblur)"/></g>` + glow(c.x, c.y, 300, 260, "hssky", dawn); }
  const cams = { grandpa: gpd ? { x: gpd.face.x - 50, y: gpd.face.y + 66 * gk0, z: 2.4 } : { x: 900, y: 900, z: 2 }, wide: { x: 800, y: 1075, z: 1.7 }, futon: { x: kt ? kt.face.x : 800, y: kt ? kt.face.y + 60 : 1000, z: 1.9 }, door: { x: (dl.x + dr.x) / 2, y: (dl.y + dr.y) / 2, z: 2.1 }, window: { x: (wq[0].x + wq[1].x) / 2, y: (wq[0].y + wq[3].y) / 2 + 10, z: 2.8 }, bowl: (() => { const p = P(R.bowls[2][0], 0, R.bowls[2][1]); return { x: p.x + 40, y: p.y - 30, z: 3.2 }; })() };
  const cam = typeof o.cam === "string" ? cams[o.cam] : o.cam || cams.wide;
  return { svg: frame(cam, s), faces: [...(kt ? [camPt(cam, kt.face)] : []), ...(gpd ? [camPt(cam, gpd.face)] : [])] };
}

// ---------------------------------------------------------------- THE MOMENT: the shoji close, her bent shadow
export function shojiShadow(t = 0, o = {}) {
  const bend = clamp(o.bend ?? 1), lean = clamp(o.lean ?? 0.4), push = clamp(o.push || 0), gl = o.glow ?? 1, gap = o.gap ?? 1;
  const top = 262, bot = 1700, k = (bot - top) / 180, PW = 800;
  const hs = hachiShadow({ bend, lean, t, col: "#2c180c" }), fx = 40 + PW / 2 + shadowPlant() * k, hx = fx + hs.head.x * k, hy = bot + hs.head.y * k;
  let s = full("#120d14");
  // the wall above (plaster in the dark), the nageshi beam, the lintel
  s += rect(0, 0, 1080, top, "#2a2028") + rect(0, 110, 1080, 34, "#3a2818", ik(1.5)) + rect(0, top - 62, 1080, 62, "#4a3220", ik(2)) + rect(0, top - 62, 1080, 8, "#5e4430");
  for (let i = 0; i < 30; i++) s += `<circle cx="${n(hash(i * 3.1) * 1080)}" cy="${n(hash(i * 4.3) * 100)}" r="2" fill="#3a2e34" opacity="0.7"/>`;
  // the shadow: a soft penumbra + a sharper core, on both panels
  const shadow = castShadow(hs, fx, bot, k, o.shadow ?? 1);
  // the sliver of hallway in the gap between the panels
  s += rect(40 + PW - 2, top, 6 + gap * 14, bot - top, "#ffe9b8");
  const pfill = gl >= 1 ? "url(#hspaper)" : mix("#7a5030", "#f6c477", gl);
  s += shoji(40, top, PW, bot - top, { paper: pfill, bars: "#2e1e12", frame: "#3a2616", cols: 4, rows: 8, fw: 26, bw: 11, inner: shadow, lw: 2 });
  s += shoji(40 + PW + 4 + gap * 14, top, PW, bot - top, { paper: pfill, bars: "#2e1e12", frame: "#3a2616", cols: 4, rows: 8, fw: 26, bw: 11, inner: shadow, lw: 2 });
  s += rect(0, 0, 40, 1760, "#2a1c12", ik(2));
  // the sill + the tatami in the warm spill; a salt cone in the corner
  s += rect(0, bot, 1080, 60, "#4a3220", ik(2)) + `<path d="M0,${bot + 22} L1080,${bot + 22} M0,${bot + 38} L1080,${bot + 38}" stroke="#2a1a10" stroke-width="3"/>`;
  s += rect(0, bot + 60, 1080, 200, "#6e6038") + Array.from({ length: 30 }, (_, i) => `<path d="M${i * 38},${bot + 60} L${i * 38 - 40},1920" stroke="#5a4e2c" stroke-width="2" opacity="0.6"/>`).join("") + rect(0, bot + 60, 1080, 14, "#1e2a1c");
  s += `<g ${SCR}><rect x="0" y="${bot + 60}" width="1080" height="200" fill="url(#hsunder)" opacity="0.55"/></g>`;
  s += saltCone(950, 1872, 34, clamp(o.black || 0), 77, 0.5);
  // the paper glows into the room: a warm haze over everything near the door
  s += glow(540, 900, 900, 1100, "hswarm", 0.18 * gl);
  // the push keeps the lintel and the threshold in frame: her full height is always measured against the door
  const z = lerp(1, 1.22, push), cam = { x: lerp(540, Math.min(1080 - W / (2 * z), Math.max(W / (2 * z), hx)), push * 0.8), y: lerp(960, 985, push), z };
  return { svg: frame(cam, s), faces: [], head: camPt(cam, { x: hx, y: hy, r: 12 * k }), feet: camPt(cam, { x: fx, y: bot }) };
}

// ---------------------------------------------------------------- Kenta's face at night, lit from the door he faces
// warm paper light (#ffc46a) striped by the lattice bars, a cold moon rim from the window behind him; her bent shadow
// slides in from the right over up to 60 % of his face (o.shadow 0..1)
export function kentaClose(t = 0, o = {}) {
  const br = clamp(o.breath ?? 1), push = clamp(o.push || 0), hnd = clamp(o.hand || 0), sh = clamp(o.shadow ?? 0.35);
  const C = T(KENTA, 0.6), HX = 540, HY = 960, SC = 32;
  let s = full("#0e101c");
  // behind him: the dark room, the moonlit window with a charm (left), the closet doors (right)
  s += rect(-100, 0, 1300, 1920, "#171a2c") + rect(-60, 240, 360, 560, "url(#hsmoonp)") + [80, 200].map((x) => rect(x, 240, 12, 560, "#2a2a3e")).join("") + [380, 520, 660].map((y) => rect(-60, y, 360, 12, "#2a2a3e")).join("") + ofuda(150, 460, 70, 200, 4 + Math.sin(t * 29) * 2, 3, 0.6);
  s += rect(760, 140, 400, 1400, "#202438") + rect(756, 140, 10, 1400, "#2e2a30") + [0, 1, 2].map((i) => `<path d="M780,${300 + i * 120} Q900,${260 + i * 120} 1080,${300 + i * 120}" stroke="#2e3450" stroke-width="5" fill="none"/>`).join("");
  // the door light through the lattice falls on the wall + closet behind him and stays put
  { const lw2 = uid("dw"); s += `<clipPath id="${lw2}"><rect x="-100" y="0" width="1300" height="1500"/></clipPath><g clip-path="url(#${lw2})" ${SCR} filter="url(#hsblur3)" opacity="0.16">` + Array.from({ length: 5 }, (_, c) => Array.from({ length: 6 }, (_, r) => rect(-40 + c * 250 + r * 10, 120 + r * 230, 214, 196, PAL.warm)).join("")).join("") + `</g>`; }
  const _b0 = s.length;
  // shoulders (pyjamas), neck, the head
  s += `<path d="M80,1920 Q110,1520 380,1410 L700,1410 Q970,1520 1000,1920 Z" fill="${C.pj}" ${ik(3)}/><path d="M450,1414 L540,1530 L630,1414" stroke="${C.pjPipe}" stroke-width="10" fill="none"/><path d="M650,1414 Q900,1520 940,1920 L780,1920 Q780,1600 650,1414 Z" fill="${C.pjS}" opacity="0.5"/>`;
  s += `<path d="M468,1200 Q462,1340 436,1470 L644,1470 Q618,1340 612,1200 Z" fill="${C.skinS}" ${ik(3)}/><path d="M380,1410 Q540,1500 700,1410 L700,1480 L380,1480 Z" fill="${C.pj}"/><path d="M392,1414 Q470,1460 540,1540 Q610,1460 688,1414" stroke="${C.pjPipe}" stroke-width="10" fill="none"/>`;
  s += G(`${tl(HX, HY, 2)} scale(${SC})`, lwk(SC, () => kentaHead({ breath: br, tear: o.tear ?? 0.5, eyes: o.eyes ?? 1, look: o.look ?? 0, lookY: -0.1, fx: 0, worry: 1, shock: (o.eyes ?? 1) * 0.5 }, C), 4.2));
  // his own right arm (screen left): shoulder -> elbow below the frame -> forearm up; the hand rests on his chest at
  // hand 0 and its fingertips reach his mouth at hand 1 (the pyjama sleeve runs to the wrist)
  if (o.hand !== undefined) {
    const e = hnd * hnd * (3 - 2 * hnd), Sh = [230, 1500], El = [lerp(300, 250, e), 1990], Wr = [lerp(430, 352, e), lerp(1880, 1330, e)], ang = lerp(-34, -10, e);
    s += sleeve(Sh, El, 190, 170, C.pj, 4) + bones([{ p: [[lerp(El[0], Wr[0], 0.5), lerp(El[1], Wr[1], 0.5)], Wr], w: 100, c: C.skin, sh: C.skinS, lw: 5 }]) + sleeve(El, [lerp(El[0], Wr[0], 0.5), lerp(El[1], Wr[1], 0.5)], 170, 150, C.pj, 4, C.pjPipe);
    s += G(`scale(${SC})`, lwk(SC, () => hand(Wr[0] / SC, Wr[1] / SC, ang, 9.5, C.skin, C.skinS, "flat", { curl: 0.15, spread: 0.05, flip: 1 }), 4.2));
  }
  // Sol r2 FIX 18: lean 0..1 = he braces and pitches forward (head, neck, shoulders and arm rise and grow together)
  { const Ln = clamp(o.lean || 0), body = s.slice(_b0); s = s.slice(0, _b0) + (Ln > 0 ? G(`translate(540,1900) scale(${(1 + 0.12 * Ln).toFixed(4)}) translate(-540,${n(-1900 - 110 * Ln)})`, body) : body); }
  // the hall light on him: warm and even (the lattice stays on the wall behind)
  s += glow(HX + 40, 1040, 520, 640, "hswarm", 0.42);
  // the cold moon rim on the left of his head and shoulder
  s += `<g ${SCR} filter="url(#hsblur)"><path d="M${HX - 250},${HY - 230} Q${HX - 330},${HY} ${HX - 230},${HY + 260}" stroke="${PAL.moon}" stroke-width="16" fill="none" opacity="0.65"/><path d="M380,1416 Q150,1520 110,1900" stroke="${PAL.moon}" stroke-width="14" fill="none" opacity="0.5"/></g>`;
  // her shadow: the bent head + the hat brim slide in from the right (multiply)
  // her silhouette: the ducked head + hat brim slide across the hall light, the brim's edge crossing his brow and eyes
  if (sh > 0) { const hs = hachiShadow({ bend: 1, lean: 0.3, col: "#2a1e34" }), k = 13, ox = lerp(1560, 540, sh) - hs.hat.cx * k, oy = HY - 10 - (hs.hat.y0 + hs.hat.y1) / 2 * k; s += `<g style="mix-blend-mode:multiply">${castShadow(hs, ox, oy, k, 1)}</g>`; }
  const cam = { x: HX, y: lerp(960, 900, push), z: lerp(1, 1.35, push) };
  return { svg: frame(cam, s), faces: [camPt(cam, { x: HX, y: HY, r: 10 * SC })] };
}

// ---------------------------------------------------------------- his hands pour the salt line along the sill; it turns black
export function saltLine(t = 0, o = {}) {
  const pour = clamp(o.pour ?? 1), black = clamp(o.black || 0), feet = clamp(o.feet ?? black), toesA = clamp(o.toes ?? feet), push = clamp(o.push || 0);
  const exit = clamp(o.exit ?? (pour >= 1 ? 1 : 0)), tip = clamp(o.tip ?? (pour < 1 ? 0.75 : 0)), fill = clamp(o.fill ?? 1 - 0.85 * clamp((tip - 0.35) / 0.65) * Math.max(pour, 0.2));
  const gapX = 540, org = o.origin ?? gapX, sillY = 1110, lineY = sillY + 160, x0 = 30, xEnd = lerp(x0, 1050, pour);
  let s = full("#161220");
  // on the paper: only her hem and two thin ankles, fading in (no feet drawn on the paper)
  let paper = "";
  // Sol r2 FIX 4: the SAME bent shadow as shot 15 (bend 1, same rig), registered at the threshold: skirt, ducked hips and two feet on the paper, planted at the sill
  if (feet > 0) { const hs = hachiShadow({ bend: 1, lean: 0.3, t, col: "#2a160a" }); paper = castShadow(hs, org, sillY - 8, 12.5, feet); }
  // the two panels meet closed (a dark stile); the light comes only through the gap beneath the door
  s += shoji(-40, -760, 582, sillY - 8 + 760, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 7, fw: 30, bw: 13, inner: paper });
  s += shoji(538, -760, 582, sillY - 8 + 760, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 7, fw: 30, bw: 13, inner: paper });
  s += rect(530, -760, 20, sillY - 8 + 760, "#2a1a10");
  // the sill (threshold rail): top face with the groove, the room-side edge, the tatami below in the warm spill
  s += `<path d="M-40,${sillY} L1120,${sillY} L1120,${sillY + 92} L-40,${sillY + 92} Z" fill="#6a4a2e" ${ik(2)}/><path d="M-40,${sillY + 22} L1120,${sillY + 22} M-40,${sillY + 34} L1120,${sillY + 34}" stroke="#3a2616" stroke-width="5"/>` + rect(-40, sillY + 92, 1160, 26, "#3e2a1a");
  s += rect(-40, sillY + 118, 1160, 900, "#7a6a3e") + rect(-40, sillY + 118, 1160, 22, "#1e2a1c");
  for (let i = 0; i < 30; i++) { const y = sillY + 150 + i * i * 0.8 + i * 8; s += `<path d="M-40,${n(y)} L1120,${n(y)}" stroke="#5e5230" stroke-width="${n(1 + i * 0.06)}" opacity="0.5"/>`; }
  s += `<g ${SCR}><rect x="-40" y="${sillY + 118}" width="1160" height="500" fill="url(#hsunder)" opacity="0.55"/></g>`;
  // the hall light leaking under the door onto the sill, and her toes' shadow cutting it at the contact point
  s += rect(-40, sillY - 8, 1160, 9, "#ffd98a") + `<g ${SCR}><path d="M-40,${sillY} L1120,${sillY} L1120,${sillY + 60} L-40,${sillY + 60} Z" fill="#ffc46a" opacity="0.32" filter="url(#hsblur)"/></g>`;
  if (toesA > 0) {
    // Sol r2 FIX 4: two plain foot shadows (heel at the threshold, five small toe pads) slide under the door onto the salt; no rake-like fingers
    const reach = lerp(6, lineY - 18 - sillY, toesA);
    s += `<g opacity="${op(0.4 + toesA * 0.55)}" filter="url(#hsblur2)">` + [-1, 1].map((g) => { const fx = org + g * 62, hl = reach * 0.78; return `<path d="M${fx - 40},${sillY - 8} L${fx + 40},${sillY - 8} Q${fx + 54},${n(sillY + hl * 0.5)} ${fx + 36},${n(sillY + hl)} L${fx - 36},${n(sillY + hl)} Q${fx - 54},${n(sillY + hl * 0.5)} ${fx - 40},${sillY - 8} Z" fill="#1a0e06"/>` + [-2, -1, 0, 1, 2].map((i) => `<circle cx="${n(fx + i * 15 + g * 4)}" cy="${n(sillY + hl + 4 + (2 - Math.abs(i)) * 4 + (reach - hl) * 0.6)}" r="${i === -2 * g ? 12 : 9}" fill="#1a0e06"/>`).join(""); }).join("") + `</g>`;
  }
  // the line of salt on the room side of the sill: a granular ridge with a lumpy top; black spreads from the toe contact
  const spread = black * 900, bAt = (x) => clamp((spread - Math.abs(x - org)) / 140);
  if (xEnd > x0 + 4) {
    const N = Math.max(2, Math.round((xEnd - x0) / 22)), top = Array.from({ length: N + 1 }, (_, i) => ({ x: lerp(x0 + 18, xEnd - 14, i / N), y: lineY - 38 + jit(i * 7.7, 12) - 10 * Math.sin(i * 0.9) + (i === 0 || i === N ? 16 : 0) }));
    const ridge = (col, dy) => `<path d="M${x0},${lineY + 26 + dy} ${top.map((p) => `L${n(p.x)},${n(p.y + dy)}`).join(" ")} L${n(xEnd + 4)},${lineY + 26 + dy} Z" fill="${col}"/>`;
    s += ridge(PAL.saltS, 6) + ridge(PAL.salt, 0);
    if (black > 0) { const bx0 = Math.max(x0, org - spread), bx1 = Math.min(xEnd, org + spread); if (bx1 > bx0 + 4) { const cb = uid("slb"), f = Math.min(0.45, 140 / (bx1 - bx0)), e0 = bx0 <= x0 ? 1 : 0, e1 = bx1 >= xEnd ? 1 : 0; s += `<linearGradient id="${cb}g" gradientUnits="userSpaceOnUse" x1="${n(bx0)}" y1="0" x2="${n(bx1)}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="${e0}"/><stop offset="${n(f)}" stop-color="#fff"/><stop offset="${n(1 - f)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${e1}"/></linearGradient><mask id="${cb}"><rect x="${n(bx0)}" y="${lineY - 80}" width="${n(bx1 - bx0)}" height="140" fill="url(#${cb}g)"/></mask><g mask="url(#${cb})">${ridge("#231f1d", 0)}</g>`; } }
    for (let i = 0; i < (xEnd - x0) * 1.8; i++) { const x = x0 + hash(i * 1.37) * (xEnd - x0), dy = jit(i * 2.9, 34), b = bAt(x); s += `<circle cx="${n(x)}" cy="${n(lineY + dy)}" r="${n(1.8 + hash(i) * 2.4)}" fill="${b > 0.5 ? mix("#3a3430", "#0c0a0a", b) : mix("#ffffff", PAL.saltS, hash(i * 5))}" opacity="0.95"/>`; }
  }
  // his hands tip the bowl: the low rim ~200 px above the trail, grains fall from it onto the trail's end;
  // both arms come from his shoulders below the frame (reachable elbows), bowl + hands leave together on exit
  if (pour < 1 || exit < 1) {
    const C = T(KENTA, 0.35), bowlW = 170, rot = lerp(-8, -112, tip), cr = Math.cos(rot * RAD), sr = Math.sin(rot * RAD);
    const BR = (x, y) => ({ x: x * cr - y * sr, y: x * sr + y * cr }), lipL = BR(-bowlW, -40);
    const bx = xEnd - lipL.x + exit * 900, by = lineY - 200 - lipL.y - exit * 120, B2 = (x, y) => { const p = BR(x, y); return { x: bx + p.x, y: by + p.y }; };
    const lip = B2(-bowlW, -40), flow = clamp((tip - 0.3) / 0.3) * (fill > 0.04 ? 1 : 0) * (1 - exit);
    if (flow > 0) s += `<path d="M${n(lip.x + 4)},${n(lip.y)} Q${n(lip.x + 12)},${n((lip.y + lineY) / 2)} ${n(lip.x + 14)},${lineY - 36}" stroke="#f4f2ea" stroke-width="${n(18 * flow)}" fill="none" opacity="0.8" stroke-linecap="round"/>` + Array.from({ length: 90 }, (_, i) => { const p = (t * 1.7 + hash(i * 3.7)) % 1, fy = lineY - 30 - lip.y; return `<circle cx="${n(lip.x + 6 + jit(i * 5.1, 9) * (0.3 + p) + p * 10)}" cy="${n(lip.y + p * p * fy)}" r="${n(2.2 + hash(i) * 2.2)}" fill="#f8f6ee" opacity="${op(flow)}"/>`; }).join("") + `<ellipse cx="${n(lip.x + 12)}" cy="${lineY - 34}" rx="${n(26 * flow)}" ry="9" fill="#fbfaf4" opacity="${op(flow)}"/>`;
    // Sol r2 FIX 22: short reach. Each sleeve comes up from the bottom edge (natural frame-edge entrance), a cuff, a short bare forearm to the wrist;
    // no elbow in frame, no free-standing poles: both sleeves follow the bowl as one body when it leaves
    const arm = (S, Wt, g) => {
      const E = { x: Wt.x + g * 0.2 * (2150 - Wt.y), y: 2150 }, cuff = { x: lerp(Wt.x, E.x, 0.2), y: lerp(Wt.y, E.y, 0.2) };
      return sleeve([E.x, E.y], [cuff.x, cuff.y], 200, 118, C.pj, 5, C.pjPipe) + bones([{ p: [[cuff.x, cuff.y], [Wt.x, Wt.y]], w: 66, c: C.skin, sh: C.skinS, lw: 5 }]);
    };
    const wl = B2(-bowlW + 2, 92), wr = B2(bowlW - 2, 102);
    s += arm({ x: bx - 300, y: 2000 }, wl, -1) + arm({ x: bx + 330, y: 2000 }, wr, 1);
    const salt = fill > 0.02 ? `<path d="M${-bowlW * 0.8},${n(-36 + 60 * (1 - fill))} Q0,${n(-36 - 50 * fill)} ${bowlW * 0.8},${n(-36 + 60 * (1 - fill))} Q0,${n(-10 + 40 * (1 - fill))} ${-bowlW * 0.8},${n(-36 + 60 * (1 - fill))} Z" fill="${PAL.salt}" ${ik(3)}/>` : "";
    s += G(tl(bx, by, rot), `<path d="M${-bowlW},-40 Q${-bowlW + 10},${bowlW * 0.7} 0,${bowlW * 0.78} Q${bowlW - 10},${bowlW * 0.7} ${bowlW},-40 Z" fill="${C.bowl}" ${ik(5)}/><ellipse cx="0" cy="-40" rx="${bowlW}" ry="46" fill="${mix(C.bowl, "#000000", 0.35)}" ${ik(4)}/>${salt}<path d="M${-bowlW + 20},30 Q0,80 ${bowlW - 20},30" stroke="${C.bowlB}" stroke-width="10" fill="none"/>`);
    const grip = (hx, hy, g) => { let h = `<path d="M${hx - g * 6},${hy + 70} Q${hx - g * 64},${hy + 30} ${hx - g * 52},${hy - 40} Q${hx - g * 30},${hy - 74} ${hx + g * 4},${hy - 60} L${hx + g * 10},${hy + 40} Z" fill="${C.skin}" ${ik(5)}/>`;
      h += [0, 1, 2, 3].map((i) => `<path d="M${hx + g * 4},${hy - 40 + i * 26} q${g * 46},${-4 + i * 2} ${g * 58},${18 + i * 2}" stroke="${INK}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${hx + g * 4},${hy - 40 + i * 26} q${g * 46},${-4 + i * 2} ${g * 58},${18 + i * 2}" stroke="${C.skin}" stroke-width="20" fill="none" stroke-linecap="round"/>`).join("");
      h += `<path d="M${hx - g * 30},${hy - 54} Q${hx + g * 10},${hy - 120} ${hx + g * 54},${hy - 112}" stroke="${INK}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M${hx - g * 30},${hy - 54} Q${hx + g * 10},${hy - 120} ${hx + g * 54},${hy - 112}" stroke="${C.skin}" stroke-width="24" fill="none" stroke-linecap="round"/>`;
      return h; };
    s += G(tl(bx, by, rot), grip(-bowlW + 6, 20, 1) + grip(bowlW - 6, 30, -1));
  }
  const cam = { x: lerp(540, org, push), y: lerp(960, 1040, push), z: lerp(1, 1.7, push) };
  return { svg: frame(cam, s), faces: [] };
}

// ---------------------------------------------------------------- one salt cone at the door rail, close: half turned black
export function saltBowl(t = 0, o = {}) {
  const black = clamp(o.black ?? 0.5), cx = 540, cy = 1500, r = 300;
  let s = full("#161220");
  s += rect(538, 0, 16, 900, "#ffe6b0") + shoji(-40, -900, 578, 1800, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 6, fw: 34, bw: 14 }) + shoji(554, -900, 578, 1800, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 6, fw: 34, bw: 14 });
  s += `<path d="M-40,900 L1120,900 L1120,1000 L-40,1000 Z" fill="#6a4a2e" ${ik(2)}/><path d="M-40,934 L1120,934 M-40,950 L1120,950" stroke="#3a2616" stroke-width="6"/>` + rect(-40, 1000, 1160, 30, "#3e2a1a") + rect(-40, 1030, 1160, 900, "#6e5e36") + rect(-40, 1030, 1160, 24, "#1e2a1c");
  for (let i = 0; i < 24; i++) s += `<path d="M-40,${1080 + i * i * 1.6 + i * 10} L1120,${1080 + i * i * 1.6 + i * 10}" stroke="#56492a" stroke-width="${n(1.4 + i * 0.1)}" opacity="0.5"/>`;
  s += `<g ${SCR}><rect x="-40" y="1030" width="1160" height="700" fill="url(#hsunder)" opacity="0.5"/></g>`;
  s += saltCone(cx, cy, r, 0, 61, 0.3);
  // the black comes in from the door side (right, behind): a ragged front across the cone + grains on the dish
  const cid = uid("bc"), cone = `M${cx - r},${cy} Q${cx - r * 0.5},${cy - r * 0.9} ${cx - r * 0.08},${cy - r * 1.55} Q${cx},${cy - r * 1.62} ${cx + r * 0.08},${cy - r * 1.55} Q${cx + r * 0.5},${cy - r * 0.9} ${cx + r},${cy} Q${cx},${cy + r * 0.22} ${cx - r},${cy} Z`;
  const fx = lerp(cx + r * 1.2, cx - r * 0.5, black), front = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return `${n(fx + jit(i * 5.3, r * 0.12) + u * r * 0.3)},${n(cy - r * 1.7 + u * r * 1.95)}`; });
  s += `<clipPath id="${cid}"><path d="${cone}"/></clipPath><g clip-path="url(#${cid})"><path d="M${front.join(" L")} L${cx + r * 1.4},${cy + r * 0.3} L${cx + r * 1.4},${cy - r * 1.8} Z" fill="#231f1d"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${n(fx - hash(i * 3.1) * r * 0.4)}" cy="${n(cy - hash(i * 5.7) * r * 1.6)}" r="${n(2 + hash(i) * 4)}" fill="#231f1d" opacity="0.85"/>`).join("")}</g>`;
  s += Array.from({ length: 30 }, (_, i) => `<circle cx="${n(fx + 40 + jit(i * 7.7, r * 0.5))}" cy="${n(cy + 10 + hash(i * 2.2) * r * 0.25)}" r="${n(2 + hash(i) * 3)}" fill="#231f1d" opacity="${op(black)}"/>`).join("");
  s += glow(540, 820, 700, 400, "hswarm", 0.22);
  return { svg: s, faces: [] };
}

// ---------------------------------------------------------------- dawn: Grandpa at the open door, every bowl black
export function morning(t = 0, o = {}) {
  const r = room(t, { night: 0.15, dawn: 1, open: 1, black: 1, lamp: 0, grandpa: { mood: "pale", ...(o.grandpa || {}) }, kenta: { squeeze: 0, worry: 1, eyes: 0.7, mouth: "worry", ...(o.kenta || {}) }, cam: o.cam || "grandpa" });
  // a black cone close to the lens, bottom left (out of focus)
  return { svg: r.svg + `<g filter="url(#hsblur)">${saltCone(170, 1900, 165, 1, 91, 0.2)}</g>`, faces: r.faces };
}

// ---------------------------------------------------------------- the kei van: five on one bench; her hand on the glass
export const VAN = { cam: { wide: { x: 540, y: 960, z: 1 } } };
function passing(x0, y0, w, h, scroll, seed, sky = "#a8c4d6") {
  const id = uid("vp"), off = (sp, span) => (((-scroll * sp) % span) + span) % span;
  let s = `<clipPath id="${id}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">`;
  s += rect(x0, y0, w, h, sky) + ridge(x0 - 200, x0 + w + 200, y0 + h * 0.5, h * 0.18, seed, "#8aa2b4", y0 + h, "", 0.01) + ridge(x0 - 200, x0 + w + 200, y0 + h * 0.6, h * 0.1, seed + 3, "#5e7a6a", y0 + h, "", 0.02);
  s += rect(x0, y0 + h * 0.62, w, h * 0.4, "#6fa86a");
  for (let i = 0; i < 14; i++) { const xx = x0 - 120 + (off(2400, 1600) + i * 120) % 1600 - 200; s += `<path d="M${n(xx)},${n(y0 + h * 0.64)} L${n(xx - 260)},${n(y0 + h)}" stroke="#4f8a5a" stroke-width="5" opacity="0.6"/>`; }
  for (let i = 0; i < 3; i++) { const xx = x0 + (off(3200, 1300) + i * 433) % 1300 - 300; s += rect(xx, y0 - 20, 16, h * 0.66 + 20, "#8c8a84", ik(1.4)) + rect(xx - 40, y0 + 10, 96, 8, "#5a5a56"); }
  for (let i = 0; i < 2; i++) { const xx = x0 + (off(900, 1500) + i * 750) % 1500 - 300; s += cedarTree(xx, y0 + h * 0.62, h * 0.5, seed + i * 9); }
  return s + `</g>`;
}
// seat fabric: a small woven check over a shape
const fabric = (d, c, id) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="0.22">${Array.from({ length: 60 }, (_, i) => `<path d="M${-100 + i * 24},-100 l0,2200 M-100,${-100 + i * 36} l1400,0" stroke="${c}" stroke-width="3"/>`).join("")}</g>`;
function vanWide(t, o) {
  const scroll = (o.scroll ?? 0.3) + t * 0.02, her = clamp(o.her ?? 0);
  let s = full("#b8b2a4");
  s += rect(-100, -100, 1300, 520, "#cdc8ba") + [120, 260, 400].map((y) => `<path d="M-100,${y} Q540,${y + 30} 1200,${y}" stroke="#a8a294" stroke-width="3" fill="none"/>`).join("");
  s += `<rect x="280" y="370" width="520" height="380" rx="30" fill="#2a2a2c"/>` + passing(296, 386, 488, 348, scroll, 5);
  const lid = uid("lw"), rid = uid("rw");
  s += `<path d="M-20,310 L240,410 L240,900 L-20,990 Z" fill="#2a2a2c"/><clipPath id="${lid}"><path d="M-6,330 L226,420 L226,886 L-6,966 Z"/></clipPath><g clip-path="url(#${lid})">${passing(-200, 300, 500, 700, scroll * 1.3, 11)}</g>`;
  s += `<path d="M836,410 L1100,312 L1100,996 L836,906 Z" fill="#2a2a2c"/><clipPath id="${rid}"><path d="M850,422 L1100,330 L1100,980 L850,894 Z"/></clipPath>`;
  let w = passing(800, 300, 400, 700, scroll * 1.3, 17);
  if (her > 0) { const hx = 1000 + Math.sin(t * 2.1) * 6; w += `<path d="M${hx - 62},300 C${hx - 58},520 ${hx - 70},760 ${hx - 86},990 L${hx + 96},990 C${hx + 82},760 ${hx + 70},520 ${hx + 66},300 Z" fill="${PAL.white}" ${ik(3)}/>` + [-1, 1].map((g) => `<path d="M${hx + g * 20},300 L${hx + g * 22},560 L${hx + g * 60},560 L${hx + g * 58},300 Z" fill="${PAL.hair}"/>`).join(""); }
  s += `<g clip-path="url(#${rid})">${w}</g><path d="M836,410 L1100,312 M836,906 L1100,996 M836,410 L836,906" stroke="#5a5a58" stroke-width="10" fill="none"/>`;
  s += `<path d="M240,380 L300,370 L300,760 L240,900 Z M780,370 L836,400 L836,906 L780,760 Z" fill="#a8a294" ${ik(2)}/>`;
  // the bench back with its fabric
  const bench = "M140,1180 Q130,800 190,760 L890,760 Q950,800 940,1180 Z", fid = uid("fb");
  s += `<path d="${bench}" fill="#56606e" ${ik(3)}/>` + fabric(bench, "#3e4652", fid) + `<rect x="300" y="690" width="140" height="90" rx="20" fill="#5e6876" ${ik(2.4)}/><rect x="640" y="690" width="140" height="90" rx="20" fill="#5e6876" ${ik(2.4)}/>`;
  s += vanCabin(t, 0.15);
  // five on one bench, shoulders touching: uncle (broad), uncle (thin, arm round Kenta), Kenta, Grandpa, uncle (round)
  const seat = 1300, k = 4.2, N = 0.15;
  const u0 = uncle(250, seat, k, { v: 0, seat: 1, dir: 1, eyes: "down", lean: 3, night: N });
  const kt = kenta(540, seat + 68 * k, k, { squeeze: 1, dir: 1, fx: 0.1, night: N });
  const u1 = uncle(408, seat, k, { v: 1, seat: 1, dir: 1, eyes: "shut", lean: 4, night: N });
  const gp = grandpa(668, seat + 80 * k, k, { dir: -1, mood: "stern", eyes: 0.5, lookY: 1, hold: 1, night: N });
  const u2 = uncle(826, seat, k, { v: 2, seat: 1, dir: -1, eyes: "down", lean: -3, night: N });
  // seated on the cushion: everything below the hips is cut at the seat line; the uncle's arm round Kenta (behind his
  // neck, the hand resting on his far shoulder, same reach as the close-ups)
  const cid = uid("bs"), U1 = T(UNC[1], N), sh = { x: 540 + 15 * k, y: seat + 68 * k - 108 * k };
  s += `<path d="M130,1290 Q540,1270 950,1290 L956,1330 Q540,1316 124,1330 Z" fill="#5e6876" ${ik(3)}/>`;
  s += `<clipPath id="${cid}"><rect x="-200" y="-200" width="1500" height="${seat + 200}"/></clipPath><g clip-path="url(#${cid})">${u0.svg}${u1.svg}${bones([{ p: [[408 + 18 * 0.86 * k, seat - 59 * k], [500, sh.y - 30], [sh.x - 6 * k, sh.y + 2 * k]], w: 6.2 * k, c: U1.skin, sh: U1.skinS, lw: 1.1 * k * 0.6 }])}${kt.svg}${gp.svg}${u2.svg}</g>`;
  s += lwk(k, () => hand(sh.x - 6 * k, sh.y + 2 * k, 20, 17 * k, U1.skin, U1.skinS, "open", { curl: 0.55 }));
  // the cushion front edge, the hips on it, bent knees coming forward (seen in the gap between the front seats)
  s += `<path d="M120,1300 Q540,1284 960,1300 L964,1400 Q540,1384 116,1400 Z" fill="#4c5664" ${ik(3)}/><path d="M124,1318 Q540,1302 958,1318" stroke="#5e6876" stroke-width="6" fill="none"/>`;
  s += vanLaps(1312, k, N);
  s += `<path d="M440,1920 L452,1480 Q540,1450 630,1480 L642,1920 Z" fill="#2e3238" ${ik(3)}/><rect x="512" y="1500" width="56" height="110" rx="20" fill="#1e2024" ${ik(2)}/>`;
  // the sun through the windows: slanted stripes that slide across with the road
  const off = ((scroll * 900) % 600 + 600) % 600;
  s += `<g ${SCR} opacity="0.2">${[0, 1, 2].map((i) => { const x = -300 + off + i * 600; return `<path d="M${x},300 L${x + 160},300 L${x + 560},1500 L${x + 400},1500 Z" fill="#fff2c8"/>`; }).join("")}</g>`;
  // the front seats in the foreground (fabric), the rear-view mirror's back with a hanging charm
  const fs = "M-80,1920 L-80,1420 Q-60,1340 60,1330 L380,1330 Q440,1340 450,1420 L460,1920 Z M630,1920 L640,1420 Q650,1340 710,1330 L1060,1330 Q1160,1340 1160,1420 L1160,1920 Z", fid2 = uid("ff");
  s += `<path d="${fs}" fill="#3a3e46" ${ik(3)}/>` + fabric(fs, "#2a2e36", fid2) + `<rect x="90" y="1250" width="220" height="110" rx="30" fill="#454a54" ${ik(2.4)}/><rect x="770" y="1250" width="220" height="110" rx="30" fill="#454a54" ${ik(2.4)}/>` + `<path d="M-80,1520 L460,1520 M640,1520 L1160,1520" stroke="#2a2e34" stroke-width="5"/>`;
  s += `<path d="M-60,1440 Q190,1420 440,1440 M650,1440 Q900,1420 1150,1440" stroke="#2a2e36" stroke-width="2.4" fill="none" stroke-dasharray="7 6"/><path d="M60,1336 L380,1336 M710,1336 L1060,1336" stroke="#565c66" stroke-width="5"/>` + [[90, 1250], [770, 1250]].map(([x, y]) => `<rect x="${x + 50}" y="${y + 108}" width="12" height="24" fill="#8a8c92" ${ik(1.4)}/><rect x="${x + 158}" y="${y + 108}" width="12" height="24" fill="#8a8c92" ${ik(1.4)}/>`).join("") + vanDriver(N);
  const sw = Math.sin(t * 3.1) * 6;
  s += `<rect x="400" y="-40" width="280" height="120" rx="30" fill="#2e3036" ${ik(3)}/><path d="M540,80 L${540 + sw},210" stroke="#c8342c" stroke-width="3"/>` + G(tl(540 + sw, 210, sw * 0.6), `<path d="M-22,0 L22,0 L22,58 Q0,70 -22,58 Z" fill="#c8342c" ${ik(2)}/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${n(Math.sin(a * RAD) * 7)}" cy="${n(26 - Math.cos(a * RAD) * 7)}" r="4.4" fill="#e8c05a"/>`).join("")}<circle cx="0" cy="26" r="3.2" fill="#c8342c"/><path d="M-6,-1 q6,-12 12,0" stroke="#e8c05a" stroke-width="3" fill="none"/>`);
  s += rect(-100, 1700, 1300, 260, "url(#hsdark)");
  const cam = typeof o.cam === "object" ? o.cam : VAN.cam.wide;
  return { svg: frame(cam, s), faces: [kt.face, u0.face, u1.face, gp.face, u2.face].map((f) => camPt(cam, f)) };
}
// the side window close, calibrated to her 2.4 m: the pane shows 112..162 cm (17.6 px/cm), so her waist, hips, the hair
// ends and ONE raised hand; the roofline hides everything above the chest. Kenta's shut eyes in front.
// o { her 0..1, enter 0..1 (she slides in from behind the window pillar), stride 0..1 + phase (her walk: hip travel,
//     sleeve + hem swing), press 0..1 (wrist approaches, palm + fingertips flatten, a pressure mark on the glass), scroll }
function vanWindow(t, o) {
  const scroll = (o.scroll ?? 0.3) + t * 0.02, her = clamp(o.her ?? 1), enter = clamp(o.enter ?? 1), str = clamp(o.stride ?? 1), press = clamp(o.press ?? 1);
  const ph = (o.phase ?? t * 1.15) * TAU, W0 = { x0: 60, y0: 260, x1: 1020, y1: 1140 }, wid = uid("vw"), kv = 17.6, Y = (h) => W0.y1 - (h - 112) * kv;
  let s = full("#c9c2b2") + rect(-100, -100, 1300, 330, "#d6d0c2") + `<path d="M-100,120 Q540,150 1200,120" stroke="#b4ae9e" stroke-width="3" fill="none"/>`;
  s += `<rect x="${W0.x0 - 22}" y="${W0.y0 - 22}" width="${W0.x1 - W0.x0 + 44}" height="${W0.y1 - W0.y0 + 44}" rx="70" fill="#2a2a2c"/><clipPath id="${wid}"><rect x="${W0.x0}" y="${W0.y0}" width="${W0.x1 - W0.x0}" height="${W0.y1 - W0.y0}" rx="56"/></clipPath>`;
  let w = passing(W0.x0 - 100, W0.y0 - 40, 1200, 980, scroll * 1.3, 17);
  if (her > 0 && enter > 0) {
    // side view, walking screen-left with the van: front edge left, hair down the back (right)
    const sw = Math.sin(ph) * str, bob = Math.cos(2 * ph) * 16 * str, hx = 690 + sw * 34 - (1 - enter) * 980, yW = Y(142) + bob, yH = Y(118) + bob, yB = W0.y1 + 80;
    let f = "";
    // the white dress, one continuous piece from above the pane to below it; the skirt swings with the stride
    const fr = -150 - 80 * sw, bk = 196 + 80 * sw;
    f += `<path d="M${hx - 128},${W0.y0 - 80} C${hx - 120},${n(yW - 120)} ${hx - 92},${n(yW - 30)} ${hx - 94},${n(yW)} C${hx - 104},${n(yW + 120)} ${hx - 138},${n(yH - 40)} ${n(hx - 140 + fr * 0.15)},${n(yH)} L${n(hx + fr)},${yB} L${n(hx + bk)},${yB} L${n(hx + 178 + bk * 0.05)},${n(yH)} C${hx + 172},${n(yH - 60)} ${hx + 106},${n(yW + 60)} ${hx + 98},${n(yW)} C${hx + 100},${n(yW - 40)} ${hx + 126},${n(yW - 130)} ${hx + 132},${W0.y0 - 80} Z" fill="${PAL.white}" ${ik(3)}/>`;
    f += `<path d="M${hx - 94},${n(yW)} Q${hx + 2},${n(yW + 16)} ${hx + 98},${n(yW)}" stroke="${PAL.whiteS}" stroke-width="12" fill="none"/>`;
    f += [-0.6, -0.2, 0.25, 0.6].map((u, i) => { const x0 = hx + u * 150, x1 = hx + u * 170 + (u < 0 ? fr * 0.35 : bk * 0.25) * 0.6; return `<path d="M${n(x0)},${n(yW + 30)} Q${n((x0 + x1) / 2 + 10 * sw)},${n((yW + yB) / 2)} ${n(x1)},${yB}" stroke="${i % 2 ? PAL.whiteS : PAL.whiteD}" stroke-width="${i % 2 ? 20 : 4}" fill="none" opacity="0.7"/>`; }).join("");
    f += vanDressDetail(hx, yW, yH, yB, fr, bk, sw);
    // her hair: a sheet down her back that narrows into soft tapered points around the elbows
    const hT = Y(150) + bob;
    f += `<path d="M${hx + 10},${W0.y0 - 80} C${hx + 14},${n(hT - 160)} ${hx + 40},${n(hT - 60)} ${hx + 58},${n(hT)} L${hx + 84},${n(hT - 34)} L${hx + 104},${n(hT + 18)} L${hx + 126},${n(hT - 28)} L${hx + 150},${n(hT + 6)} L${hx + 160},${n(hT - 40)} C${hx + 166},${n(hT - 140)} ${hx + 150},${W0.y0} ${hx + 146},${W0.y0 - 80} Z" fill="${PAL.hair}"/>` + [30, 64, 98, 128].map((x, i) => `<path d="M${hx + x},${W0.y0 - 60} C${hx + x + 4},${n(hT - 150)} ${hx + x + 10},${n(hT - 70)} ${hx + x + 16},${n(hT - 12 - (i % 2) * 18)}" stroke="${PAL.hairL}" stroke-width="2.4" fill="none" opacity="0.5"/>`).join("");
    f += vanHairDetail(hx, hT, W0.y0);
    // the near arm: short white sleeve swinging at the shoulder (above the pane), the upper arm, the bent elbow, the
    // forearm toward the glass, the long hand: one connected limb
    const sl = Math.sin(ph + 0.8) * 10 * str, el = { x: hx - 70 + sw * 10, y: Y(150) + bob }, kh = lerp(12.5, 16.5, press);
    const pe = press * press * (3 - 2 * press), wr = { x: lerp(650, 470, pe) + sw * 22 * (1 - pe) - (1 - enter) * 980, y: lerp(930, 730, pe) + bob * (1 - pe) }, rot = lerp(-28, -96, pe);   // Sol r2: the wrist hangs low by her hip, rises and lands on the pane
    f += bones([{ p: [[hx - 40, W0.y0 - 140], [el.x, el.y]], w: 108, c: PAL.skinH, sh: PAL.skinHS, lw: 3 }]);
    f += `<path d="M${hx - 110 + sl},${W0.y0 - 120} Q${hx - 40},${W0.y0 - 60 + sl} ${hx + 30 + sl},${W0.y0 - 120} L${hx + 20},${W0.y0 - 220} L${hx - 100},${W0.y0 - 220} Z" fill="${PAL.white}" ${ik(3)}/>`;
    f += bones([{ p: [[el.x, el.y], [lerp(el.x, wr.x, 0.55), lerp(el.y, wr.y, 0.55) + 10], [wr.x, wr.y]], w: 96, c: PAL.skinH, sh: PAL.skinHS, lw: 3 }]);
    f += hachiHand(wr.x, wr.y, kh, { rot, curl: lerp(0.5, 0.02, pe), spread: lerp(0.2, 0.72, pe * pe), press: press > 0.85 ? 1 : 0, flip: 1 });
    // the pressure mark: breath-fog round the palm and five pale pads where the fingertips touch
    if (press > 0.85) {
      const a = clamp((press - 0.85) / 0.15), c = Math.cos(rot * RAD), sn = Math.sin(rot * RAD), P2 = (u, v) => ({ x: wr.x + (u * c - v * sn) * kh, y: wr.y + (u * sn + v * c) * kh });
      const pc = P2(6, 0.6);
      f += `<ellipse cx="${n(pc.x)}" cy="${n(pc.y)}" rx="${n(9 * kh)}" ry="${n(7 * kh)}" fill="none" stroke="#ffffff" stroke-width="${n(2 * kh)}" opacity="${op(0.14 * a)}" filter="url(#hsblur)"/>` + [-2.6, -0.85, 0.9, 2.65].map((v) => { const p = P2(24.4, v * 1.2); return `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(1.3 * kh)}" fill="#ffffff" opacity="${op(0.22 * a)}" filter="url(#hsblur2)"/>`; }).join("") + `<path d="M${n(pc.x - 6 * kh)},${n(pc.y - 9 * kh)} l${n(4 * kh)},${n(-3 * kh)}" stroke="#ffffff" stroke-width="${n(0.8 * kh)}" opacity="${op(0.35 * a)}" stroke-linecap="round"/>`;
    }
    w += f;
  }
  s += `<g clip-path="url(#${wid})">${w}<path d="M120,${W0.y1} L420,${W0.y0} M260,${W0.y1} L560,${W0.y0}" stroke="#ffffff" stroke-width="18" opacity="0.06"/></g>`;
  // the pillar she comes from behind (left edge of the pane)
  s += `<path d="M${W0.x0 - 22},${W0.y0 + 40} L${W0.x0 + 8},${W0.y0 + 40} L${W0.x0 + 8},${W0.y1 - 40} L${W0.x0 - 22},${W0.y1 - 40} Z" fill="#2a2a2c"/>`;
  // the door below the window, an armrest
  s += rect(-100, W0.y1 + 22, 1300, 900, "#bdb5a4") + `<path d="M-100,${W0.y1 + 120} L1200,${W0.y1 + 120}" stroke="#a49c8a" stroke-width="4"/><rect x="560" y="${W0.y1 + 170}" width="440" height="70" rx="30" fill="#8e8676" ${ik(2.4)}/>`;
  // in front: Grandpa's indigo shoulder (right), Kenta's face with his eyes shut tight, the white-shirt uncle's arm round
  // him (short sleeve, elbow, hand resting on his shoulder: the same reach as in the wide)
  const C = KENTA, G2 = GRAMPS, U = UNC[1];
  s += `<path d="M700,1920 Q720,1640 900,1560 Q1040,1520 1180,1560 L1180,1920 Z" fill="${G2.jin}" ${ik(3)}/>` + Array.from({ length: 30 }, (_, i) => `<path d="M${n(760 + hash(i * 2.3) * 400)},${n(1600 + hash(i * 4.1) * 300)} l10,0" stroke="${G2.jinDot}" stroke-width="3" opacity="0.6"/>`).join("");
  s += `<path d="M40,1920 Q60,1720 220,1680 L460,1680 Q620,1720 640,1920 Z" fill="${C.shirt}" ${ik(3)}/><path d="M290,1684 Q340,1720 400,1684" stroke="${C.shirtS}" stroke-width="12" fill="none"/>`;
  s += `<path d="M310,1560 L300,1700 L380,1700 L372,1560 Z" fill="${C.skinS}" ${ik(3)}/>`;
  s += G(`${tl(340, 1400, -6)} scale(25)`, lwk(25, () => kentaHead({ squeeze: 1, worry: 1, fx: 0.35, mouth: "grim" }, C), 4));
  s += uncleReach(-60, 1500, 150, 1700, 1, U, 6.5);
  return { svg: s, faces: [{ x: 340, y: 1400, r: 260 }] };
}
// the white-shirt uncle's arm resting on Kenta's shoulder, drawn at any size: short white sleeve at the shoulder S,
// the elbow below, the forearm up, the open hand laid over the shoulder at H (fingers draping toward dir g)
function uncleReach(sx, sy, hx, hy, g, U, k) {
  const L = Math.hypot(hx - sx, hy - sy), ex = (sx + hx) / 2 - g * 0.0, ey = Math.max(sy, hy) + L * 0.35, E = [ex, ey];
  let s = bones([{ p: [[sx, sy], E, [hx, hy]], w: 6.4 * k, c: U.skin, sh: U.skinS, lw: 3 }]);
  s += sleeve([sx - g * 3 * k, sy - 6 * k], [lerp(sx, ex, 0.4), lerp(sy, ey, 0.4)], 9.6 * k, 8.4 * k, U.shirt, 3, U.shirtS);
  s += hand(hx, hy, g > 0 ? 14 : 166, 17 * k, U.skin, U.skinS, "open", { flip: g > 0 ? 0 : 1, curl: 0.55 });
  return s;
}
// a hand seen from above lying on something: wrist at (x, y), fingers along ang (deg), L = wrist-to-fingertip px.
// o { curl 0..1 (fingers close over what is under them), spots 0|1 (age spots + wrinkles), flip }
function handTop(x, y, ang, L, skin, skinS, o = {}) {
  const fl = o.flip ? -1 : 1, cu = clamp(o.curl || 0), lw = Math.max(2.5, L * 0.012);
  const stroke = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fingers = [[-0.16, 0.36], [-0.055, 0.42], [0.055, 0.4], [0.16, 0.33]].map(([v, len], i) => { const x0 = 0.47 * L, y0 = v * L * fl, x1 = x0 + len * L * (1 - cu * 0.28), y1 = y0 + v * 0.25 * L * fl; return { d: `M${n(x0)},${n(y0)} Q${n(x0 + len * L * 0.6)},${n(y0 + v * 0.1 * L * fl + cu * 0.04 * L)} ${n(x1)},${n(y1)}`, w: L * (0.1 - i * 0.004), tip: [x1, y1] }; });
  let s = fingers.map((f) => stroke(f.d, f.w + lw * 2, INK)).join("");
  s += `<path d="M0,${n(-0.2 * L)} Q${n(0.25 * L)},${n(-0.24 * L)} ${n(0.5 * L)},${n(-0.22 * L)} Q${n(0.56 * L)},0 ${n(0.5 * L)},${n(0.22 * L)} Q${n(0.25 * L)},${n(0.25 * L)} 0,${n(0.2 * L)} Z" fill="${skin}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  const th = `M${n(0.12 * L)},${n(0.17 * L * fl)} Q${n(0.3 * L)},${n(0.36 * L * fl)} ${n(0.5 * L)},${n(0.33 * L * fl)}`;
  s += stroke(th, 0.11 * L + lw * 2, INK) + stroke(th, 0.11 * L, skin);
  s += fingers.map((f) => stroke(f.d, f.w, skin)).join("");
  s += fingers.map((f) => `<path d="M${n(0.47 * L + 0.02 * L)},${n(f.tip[1] * 0.9 - 0.03 * L)} q${n(0.02 * L)},${n(0.03 * L)} 0,${n(0.06 * L)}" stroke="${skinS}" stroke-width="${n(lw)}" fill="none" opacity="0.7"/><ellipse cx="${n(f.tip[0] - 0.035 * L)}" cy="${n(f.tip[1])}" rx="${n(0.035 * L)}" ry="${n(0.028 * L)}" fill="${mix(skin, "#ffffff", 0.35)}" stroke="${skinS}" stroke-width="${n(lw * 0.5)}"/>`).join("");
  s += [-0.1, 0.0, 0.1].map((v) => `<path d="M${n(0.08 * L)},${n(v * 0.6 * L)} L${n(0.42 * L)},${n(v * 1.2 * L)}" stroke="${skinS}" stroke-width="${n(lw * 0.8)}" opacity="0.45"/>`).join("");
  if (o.spots) s += [[0.22, -0.08, 0.025], [0.33, 0.06, 0.018], [0.15, 0.1, 0.02], [0.4, -0.14, 0.015]].map(([u, v, r]) => `<circle cx="${n(u * L)}" cy="${n(v * L)}" r="${n(r * L)}" fill="#a8764c" opacity="0.45"/>`).join("") + [0.62, 0.72, 0.82].map((u) => fingers.map((f, i) => `<path d="M${n(u * L)},${n(lerp(fingers[0].tip[1], fingers[3].tip[1], i / 3) * 0.75 - 0.02 * L)} l${n(0.01 * L)},${n(0.04 * L)}" stroke="${skinS}" stroke-width="${n(lw * 0.6)}" opacity="0.5"/>`).join("")).join("");
  return G(tl(x, y, ang), s);
}
// the hands insert: Kenta's small relaxed hand on his lap, Grandpa's bigger, wrinkled hand laid over it, the blue sleeve.
// o { squeeze 0..1 (Grandpa's fingers close round the small hand) }
function vanHands(t, o) {
  const C = KENTA, G2 = GRAMPS, sq = clamp(o.squeeze ?? 0.5);
  let s = full("#4c5664");
  const bg = "M-100,-100 L1200,-100 L1200,2100 L-100,2100 Z"; s += fabric(bg, "#3a424e", uid("fh"));
  // his lap: khaki shorts across the top, the bare thigh + knee below
  s += `<path d="M-100,200 Q540,120 1200,260 L1200,860 Q700,780 -100,900 Z" fill="${C.shorts}" ${ik(3)}/><path d="M-100,880 Q600,770 1200,850" stroke="${C.shortsS}" stroke-width="16" fill="none"/><path d="M200,400 Q520,340 900,420" stroke="${C.shortsS}" stroke-width="6" fill="none" opacity="0.6"/>`;
  s += `<path d="M-100,890 Q600,780 1200,850 L1200,1500 Q600,1640 -100,1460 Z" fill="${C.skin}" ${ik(3)}/><ellipse cx="560" cy="1180" rx="180" ry="120" fill="${C.skinS}" opacity="0.25"/>`;
  // Kenta's forearm from the lower left, his small hand lying open and relaxed on his thigh
  s += `<ellipse cx="560" cy="1270" rx="230" ry="50" fill="${C.skinS}" opacity="0.35" filter="url(#hsblur2)"/>`;
  s += bones([{ p: [[-160, 1560], [330, 1210]], w: 150, c: C.skin, sh: C.skinS, lw: 6 }]) + handTop(330, 1210, -12, 330, C.skin, C.skinS, { curl: 0.15 });
  // Grandpa's forearm in the blue jinbei sleeve from the upper right, his big wrinkled hand laid over Kenta's
  s += `<ellipse cx="520" cy="1180" rx="260" ry="60" fill="#2a2018" opacity="0.25" filter="url(#hsblur)"/>`;
  s += bones([{ p: [[1200, 800], [790, 1040]], w: 200, c: G2.skin, sh: G2.skinS, lw: 7 }]) + sleeve([1400, 600], [930, 900], 340, 300, G2.jin, 6, G2.jinL);
  s += Array.from({ length: 26 }, (_, i) => `<path d="M${n(990 + hash(i * 2.3) * 300)},${n(650 + hash(i * 4.1) * 220)} l14,0" stroke="${G2.jinDot}" stroke-width="4" opacity="0.6"/>`).join("");
  s += handTop(790, 1040, 168, 520, G2.skin, G2.skinS, { curl: 0.2 + sq * 0.5, spots: 1, flip: 1 });
  s += `<path d="M1000,820 Q900,860 800,930 M990,900 Q900,930 820,990" stroke="${G2.skinS}" stroke-width="5" fill="none" opacity="0.5"/>`;
  s += glow(540, 600, 800, 500, "hswarm", 0.12);
  return { svg: s, faces: [] };
}
export function van(t = 0, o = {}) { return o.cam === "window" ? vanWindow(t, o) : o.cam === "hands" ? vanHands(t, o) : vanWide(t, o); }

// ---------------------------------------------------------------- the stone Jizo at the village edge (and broken, in the rain)
function jizoStatue(x, y, k, o = {}) {
  const rn = clamp(o.rain || 0), f = (c) => tint(c, "#7a8a9a", rn * 0.55), st = f("#a29e92"), stS = f("#7a766c"), stL = f("#c4c0b2"), moss = f("#6a8a3a"), lich = f("#d8a040"), red = f(rn ? "#8a1e1a" : "#c8342c"), redS = f(rn ? "#5e1210" : "#962620");
  const broken = !!o.broken;
  let s = `<ellipse cx="0" cy="2" rx="46" ry="6" fill="url(#hssoft)"/>`;
  // the plinth: two cut stones + a lotus
  s += rect(-34, -14, 68, 14, stS, ik(0.8)) + rect(-28, -30, 56, 16, st, ik(0.8)) + `<path d="M-28,-22 L28,-22" stroke="${stS}" stroke-width="0.6"/>`;
  s += [-20, -10, 0, 10, 20].map((px) => `<path d="M${px - 6},-30 Q${px},-42 ${px + 6},-30 Z" fill="${stL}" ${ik(0.6)}/>`).join("");
  s += [[-30, -8, 6], [24, -26, 5], [-18, -28, 4]].map(([mx, my, r], i) => cut(mx, my, r, r * 0.6, i + 3, moss, `opacity="0.85"`)).join("");
  // the body (robe), hands together, the red bib
  const top = broken ? -92 : -96;
  s += `<path d="M-20,-34 C-22,-60 -18,-84 -12,${top} L12,${top} C18,-84 22,-60 20,-34 Z" fill="${st}" ${ik(0.8)}/>`;
  s += `<path d="M-12,-40 Q-8,-64 -10,-88 M12,-40 Q8,-64 10,-88 M-4,-36 Q-2,-50 0,-60" stroke="${stS}" stroke-width="0.7" fill="none"/>`;
  s += `<path d="M-4,-62 L0,-74 L4,-62 Q0,-58 -4,-62 Z" fill="${stL}" ${ik(0.6)}/>`;
  s += `<path d="M-15,-88 Q0,-80 15,-88 L12,-70 Q0,-62 -12,-70 Z" fill="${red}" ${ik(0.6)}/><path d="M-10,-80 Q0,-74 10,-80 M-6,-72 l1,-6 M4,-72 l-1,-6" stroke="${redS}" stroke-width="0.6" fill="none"/>`;
  if (broken) s += `<path d="M-12,${top} L-8,${top - 3} L-4,${top + 1} L0,${top - 4} L4,${top} L8,${top - 2} L12,${top} Z" fill="${stL}" ${ik(0.6)}/>`;
  s += [[8, -50, 2.4], [-12, -66, 1.8], [14, -76, 1.6]].map(([lx, ly, r], i) => cut(lx, ly, r, r * 0.7, i + 21, lich, `opacity="0.75"`)).join("");
  s += jizoWeather(f, broken, top);
  // the head (on the body, or on the ground)
  const head = `<circle cx="0" cy="0" r="11" fill="${st}" ${ik(0.8)}/><path d="M-11,1 q-2.4,3 -1.6,7 q1.4,1 2.2,-1 M11,1 q2.4,3 1.6,7 q-1.4,1 -2.2,-1" fill="${st}" ${ik(0.6)}/><path d="M-6,0 q2,1.6 4,0 M2,0 q2,1.6 4,0" stroke="${stS}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M-0.4,2 q0.8,2 0,3.2" stroke="${stS}" stroke-width="0.6" fill="none"/><path d="M-2.4,6.4 q2.4,1.4 4.8,0" stroke="${stS}" stroke-width="0.7" fill="none"/><path d="M-7,-6 q7,-4 14,0" stroke="${stL}" stroke-width="1.2" fill="none" opacity="0.7"/>` + cut(5, -6, 2, 1.4, 31, lich, `opacity="0.7"`);
  const cap = `<path d="M-10,-4 Q-11,-13 0,-13.6 Q11,-13 10,-4 Q0,-6 -10,-4 Z" fill="${red}" ${ik(0.6)}/><path d="M-10,-4 Q0,-7 10,-4" stroke="${redS}" stroke-width="1.6" fill="none"/>` + jizoCapRibs(f);
  if (!broken) s += G(tl(0, -106), head + cap);
  else s += G(tl(36, -9, 84), head + `<path d="M-9,-6 L-4,-3 L-6,2 L-1,5" stroke="${stS}" stroke-width="0.8" fill="none"/>`) + [[24, -2, 2.4], [52, -1, 1.6], [-30, -1, 2]].map(([cx, cy, r], i) => `<path d="M${cx - r},${cy} L${cx},${cy - r} L${cx + r},${cy + 0.4} Z" fill="${stL}" ${ik(0.5)}/>`).join("") + G(tl(-36, -3, 20), `<path d="M-10,-4 Q-11,-13 0,-13.6 Q11,-13 10,-4 Q0,-6 -10,-4 Z" fill="${redS}" ${ik(0.6)}/>`);
  // offerings: a cup of water, coins, a bamboo vase with chrysanthemums
  s += `<path d="M-26,-30 L-20,-30 L-21,-37 L-25,-37 Z" fill="${f("#d8d2c4")}" ${ik(0.4)}/><circle cx="-12" cy="-31" r="1.6" fill="${f("#b88a3a")}" ${ik(0.3)}/><circle cx="-8" cy="-31" r="1.6" fill="${f("#a8a8a0")}" ${ik(0.3)}/>`;
  s += rect(18, -44, 6, 14, f("#7a9a4a"), ik(0.5)) + [[17, -50, "#f2d24a"], [23, -53, "#f4f0e4"], [26, -48, "#f2d24a"], [20, -55, "#e8a8c0"]].map(([fx, fy, c], i) => `<path d="M21,-44 L${fx},${fy}" stroke="${f("#4a6a2a")}" stroke-width="0.6"/><circle cx="${fx}" cy="${fy}" r="2.2" fill="${f(c)}" ${ik(0.3)}/>`).join("");
  return G(`${tl(x, y)} scale(${k.toFixed(4)})`, s);
}
// the little roof shelter on two weathered posts
function jizoRoof(x, y, k, rain = 0, damaged = 0) {
  const f = (c) => tint(c, "#7a8a9a", rain * 0.55), w = f("#6a5038"), wS = f("#4a3624"), rf = f("#5a5a5e"), rfL = f("#7a7a80");
  let s = rect(-44, -150, 6, 150, w, ik(0.7)) + rect(38, -150, 6, 150, w, ik(0.7)) + `<path d="M-41,-140 L-41,-10 M41,-140 L41,-10" stroke="${wS}" stroke-width="1"/>`;
  s += `<path d="M-62,-146 L0,-174 L62,-146 L58,-140 L0,-166 L-58,-140 Z" fill="${rf}" ${ik(0.8)}/>` + [0.25, 0.5, 0.75].map((u) => `<path d="M${n(lerp(-60, 0, u))},${n(lerp(-144, -172, u))} L${n(lerp(-60, 0, u))},${n(lerp(-138, -166, u))}" stroke="${rfL}" stroke-width="0.8"/><path d="M${n(lerp(60, 0, u))},${n(lerp(-144, -172, u))} L${n(lerp(60, 0, u))},${n(lerp(-138, -166, u))}" stroke="${rfL}" stroke-width="0.8"/>`).join("") + rect(-4, -178, 8, 6, wS);
  if (rain) s += Array.from({ length: 8 }, (_, i) => `<path d="M${-58 + i * 16 + (i > 3 ? 4 : 0)},${-140 + Math.abs(i - 3.5) * 2} l0,${6 + hash(i) * 8}" stroke="#d8e4f0" stroke-width="1" opacity="0.7"/>`).join("");
  return G(`${tl(x, y)} scale(${k.toFixed(4)})`, s);
}
// the kei van from the side: boxy, small wheels, the uncles' heads packed in the windows
function herSliver(o) {
  let s = "";
  // Sol r2 FIX 9: her white dress + one long pale hand pressed on the middle window (her 0..1; below 1 she slides back out of the glass: the pursuit breaks)
  if ((o.her || 0) > 0) { const kid = uid("kw"), sl = -(1 - clamp(o.her)) * 110;
    s += `<clipPath id="${kid}"><path d="M-50,-166 L60,-166 L60,-96 L-50,-96 Z"/></clipPath><g clip-path="url(#${kid})"><g transform="translate(${n(sl)},0)"><path d="M-22,-170 L30,-170 L38,-92 L-34,-92 Z" fill="${PAL.white}" ${ik(1)}/><path d="M24,-170 L40,-170 L44,-92 L34,-92 Z" fill="${PAL.hair}"/><path d="M-30,-128 Q-44,-132 -50,-120 M-28,-122 Q-44,-124 -50,-112 M-26,-116 Q-42,-114 -48,-104" stroke="${PAL.skinH}" stroke-width="4.2" stroke-linecap="round" fill="none"/><ellipse cx="-26" cy="-120" rx="6" ry="9" fill="${PAL.skinH}"/></g></g>`; }
  return s;
}
function keiVan(x, y, k, o = {}) {
  if (o.detail !== 0) return G(`${tl(x, y)} scale(${k.toFixed(4)})`, keiVanBody(o) + herSliver(o));
  const b = o.col || "#a6c4bc", bS = "#7e9e96", gl = "#3a4a54";
  let s = `<ellipse cx="0" cy="2" rx="190" ry="10" fill="url(#hssoft)"/>`;
  s += `<path d="M-170,-24 L-170,-150 Q-168,-176 -140,-178 L120,-178 Q150,-176 158,-150 L176,-90 Q182,-70 180,-24 Z" fill="${b}" ${ik(1.6)}/>`;
  s += `<path d="M-160,-150 L-160,-96 L-60,-96 L-60,-166 L-140,-166 Q-158,-164 -160,-150 Z M-50,-166 L-50,-96 L60,-96 L60,-166 Z M70,-166 L118,-166 Q140,-164 146,-146 L162,-96 L70,-96 Z" fill="${gl}" ${ik(1.2)}/>`;
  s += [-110, -10, 30].map((hx2, i) => `<circle cx="${hx2}" cy="-118" r="14" fill="#1e2228"/>`).join("") + `<circle cx="100" cy="-118" r="13" fill="#1e2228"/>`;
  s += herSliver(o);
  s += `<path d="M-60,-96 L-60,-30 M64,-96 L64,-30" stroke="${bS}" stroke-width="2"/><rect x="-4" y="-70" width="18" height="4" rx="2" fill="#5a5a5a"/><path d="M-170,-60 L180,-60" stroke="${bS}" stroke-width="2"/>`;
  s += rect(-176, -34, 40, 14, "#8a8a88", ik(1)) + rect(150, -34, 34, 14, "#8a8a88", ik(1)) + `<rect x="168" y="-90" width="12" height="16" rx="3" fill="#f4e8b8" ${ik(1)}/>`;
  for (const wx of [-110, 110]) s += `<circle cx="${wx}" cy="-20" r="30" fill="#1e1e22" ${ik(1.4)}/><circle cx="${wx}" cy="-20" r="14" fill="#9a9a98" ${ik(1)}/><g transform="rotate(${n(((o.spin || 0) / (30 * k)) / RAD)} ${wx} -20)" stroke="#4a4a4a" stroke-width="3" stroke-linecap="round"><path d="M${wx},-33 L${wx},-7 M${wx - 11},-26 L${wx + 11},-14 M${wx + 11},-26 L${wx - 11},-14"/></g><circle cx="${wx}" cy="-34" r="3" fill="#fcfcf7" transform="rotate(${n(((o.spin || 0) / (30 * k)) / RAD)} ${wx} -20)"/>`;
  return G(`${tl(x, y)} scale(${k.toFixed(4)})`, s);
}
export function jizo(t = 0, o = {}) {
  const P = persp({ f: 900, cx: 540, hy: 1050, eye: 0.8 }), pass = clamp(o.pass ?? 0.5), rain = clamp(o.rain || 0), broken = !!o.broken;
  const f = (c) => tint(c, "#6a7a8a", rain * 0.6);
  let s = rect(-500, -500, 2100, 1600, rain ? "url(#hsskyR)" : "url(#hsskyD)");
  if (!rain) s += cloud(780, 520, 460, 61, { tower: 1 }) + cloud(260, 380, 260, 67);
  else s += Array.from({ length: 6 }, (_, i) => cut(i * 220 - 60, 200 + jit(i, 60), 260, 90, 80 + i, "#5e6a76", `opacity="0.6"`)).join("");
  s += ridge(-500, 1600, 900, 200, 71, f(PAL.mtn[0]), 1100) + ridge(-500, 1600, 980, 120, 75, f(PAL.mtn[1]), 1100) + ridge(-500, 1600, 1030, 50, 79, f(PAL.mtn[2]), 1100) + spires(-500, 1600, 1030, 50, 79, f(PAL.mtn[3]), 16, 9);
  s += rect(-500, 1040, 2100, 1500, f("#8a9a5a"));
  for (let zi = 0; zi < 6; zi++) for (let xi = -4; xi < 4; xi++) s += riceField(P, xi * 9 + 0.4, xi * 9 + 8.6, 12 + zi * zi * 4, 12 + (zi + 1) * (zi + 1) * 4 - 0.6, 500 + zi * 9 + xi, rain * 0.3, { water: 1 });
  for (const [X, Z, h, sd] of [[-14, 26, 20, 3], [-10, 30, 26, 5], [-18, 34, 24, 7], [-6, 40, 22, 9], [-22, 28, 18, 11]]) { const b = P(X, 0, Z); s += cedarTree(b.x, b.y, h * b.s, sd, { d: f(PAL.cedar), m: f(PAL.cedarM), l: f(PAL.cedarL) }); }
  // the road across, the van passing along it
  s += poly(Pq(P, [[-60, 0, 6.2], [60, 0, 6.2], [60, 0, 9], [-60, 0, 9]]), f("#76767a")) + `<path d="M${pt(P(-60, 0, 6.3))} L${pt(P(60, 0, 6.3))}" stroke="${f("#d8d6cc")}" stroke-width="3"/>`;
  s += roadDetail(P, f);
  if (!broken) { const vb = P(0, 0, 7.6), vx = lerp(-700, 1800, pass); s += keiVan(vx, vb.y, vb.s / 100 * 0.95, { spin: vx, her: o.her, turn: o.wheelTurn ?? vx / (30 * vb.s / 100 * 0.95) / RAD }); }
  if (rain) for (let i = 0; i < 8; i++) { const p = P(-6 + i * 1.8, 0, 6.6 + hash(i) * 2); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.5)}" ry="${n(p.s * 0.05)}" fill="#a8b4c0" opacity="0.5"/>` + [0.5, 1].map((r) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.25 * r)}" ry="${n(p.s * 0.025 * r)}" fill="none" stroke="#dfe8f0" stroke-width="1" opacity="0.6"/>`).join(""); }
  // the verge: grass, a low stone edge, the shelter + the statue
  s += poly(Pq(P, [[-60, 0, 0.35], [60, 0, 0.35], [60, 0, 6.2], [-60, 0, 6.2]]), f("#7a9a4a"));
  s += vergeDetail(P, f);
  const jb = P(-0.25, 0, 2.6), jk = jb.s / 100;
  s += jizoRoof(jb.x, jb.y, jk, rain, broken) + jizoStatue(jb.x, jb.y, jk, { rain, broken });
  s += grassTufts(Array.from({ length: 30 }, (_, i) => ({ x: i * 38 - 20 + jit(i, 10), y: 1850 + jit(i * 3, 40) })), 110, f("#4f7a3a"), f("#8fae5a"), 23) + grassTufts(Array.from({ length: 14 }, (_, i) => ({ x: jb.x - 220 + i * 34, y: jb.y + 8 + jit(i, 4) })), 40, f("#4f7a3a"), f("#8fae5a"), 29);
  if (rain) s += `<g opacity="${op(0.55 * rain)}">${Array.from({ length: 260 }, (_, i) => { const x = hash(i * 1.3) * 1300 - 100, y = (hash(i * 2.7) * 2200 + t * 2400) % 2100 - 100, L = 30 + hash(i * 5) * 40; return `<path d="M${n(x)},${n(y)} l${n(-L * 0.18)},${n(L)}" stroke="#dce6f0" stroke-width="${n(1 + hash(i) * 1.2)}"/>`; }).join("")}</g>` + rect(-100, -100, 1300, 2200, "#2a3644", `opacity="0.18"`);
  const cam = o.cam || { x: jb.x + 10, y: jb.y - 70 * jk, z: 2.1 };
  return { svg: frame(cam, s), faces: [] };
}
export const jizoBroken = (t = 0, o = {}) => jizo(t, { rain: 1, broken: 1, ...o, pass: 0 });

// ---------------------------------------------------------------- ENDING (E4): your own bedroom at night, the shadow on the door
export function homeDoor(t = 0, o = {}) {
  const bend = clamp(o.bend ?? 1), lean = clamp(o.lean ?? 0.3), push = clamp(o.push || 0), gl = clamp(o.glow ?? 1);
  const dx0 = 340, dx1 = 860, dy0 = 300, dy1 = 1500, gx0 = 374, gx1 = 826, gy0 = 326, gy1 = 1494, k = (dy1 - dy0) / 180;
  let s = full("#10131f");
  // walls, skirting, the floor
  s += rect(-100, -100, 1300, 1620, "#232a3e") + rect(-100, 1480, 1300, 30, "#2e3448") + rect(-100, 1510, 1300, 500, "#3a3436");
  for (let i = 0; i < 12; i++) s += `<path d="M${-100 + i * 120},1510 L${-260 + i * 150},2000" stroke="#2a2628" stroke-width="3"/>`;
  // the desk (lamp off), a chair with a hoodie, a shelf of plain books, a plant; a curtained window with faint city glow
  s += rect(-60, 260, 240, 700, "#1a2036", ik(2)) + rect(-60, 260, 240, 700, "#3a4a6e", `opacity="0.35"`) + `<path d="M-60,260 Q0,600 -40,960 L-60,960 Z M180,260 Q120,600 160,960 L180,960 Z" fill="#2c3450" ${ik(1.4)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 6},${280 + i * 110} q30,40 0,80" stroke="#384260" stroke-width="3" fill="none"/>`).join("");
  s += rect(-40, 1060, 340, 24, "#4a4038", ik(2)) + rect(-30, 1084, 20, 420, "#3a3230") + rect(270, 1084, 20, 420, "#3a3230");
  s += `<path d="M200,1060 L200,960 L250,900" stroke="#5a5a62" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M220,880 L290,880 L270,920 L240,920 Z" fill="#5e5e68" ${ik(2)}/><ellipse cx="200" cy="1060" rx="34" ry="8" fill="#4a4a52" ${ik(1.6)}/>`;
  s += `<rect x="20" y="1000" width="120" height="60" rx="6" fill="#2a2e3a" ${ik(1.6)}/>` + rect(240, 560, 120, 20, "#4a4038", ik(1.4)) + [0, 1, 2, 3, 4].map((i) => rect(246 + i * 20, 480 - (i % 2) * 14, 16, 80 + (i % 2) * 14, ["#6a3a3a", "#3a5a6a", "#6a6a3a", "#4a3a6a", "#3a6a4a"][i], ik(1))).join("");
  s += `<path d="M960,1500 L940,1380 L1040,1380 L1020,1500 Z" fill="#5a4038" ${ik(2)}/>` + [-50, -20, 10, 40].map((a, i) => `<path d="M990,1380 q${a},-80 ${a * 1.6},-180" stroke="#2f4a3a" stroke-width="${10 - i}" fill="none" stroke-linecap="round"/>`).join("");
  // the door: painted frame, the panel door, the frosted-glass strip lit from the hallway; light leaking round it
  s += rect(dx0 - 34, dy0 - 34, dx1 - dx0 + 68, dy1 - dy0 + 34, "#3e4458", ik(2.4)) + rect(dx0, dy0, dx1 - dx0, dy1 - dy0, "#4a5068", ik(2));
  const lk = (a) => `#ffd590`;
  s += `<path d="M${dx0},${dy0} L${dx1},${dy0} L${dx1},${dy1} M${dx0},${dy0} L${dx0},${dy1}" stroke="${lk()}" stroke-width="${n(3 * gl)}" fill="none" opacity="${op(gl)}"/>`;
  s += `<g ${SCR}><path d="M${dx0 - 80},${dy1} L${dx1 + 80},${dy1} L${dx1 + 320},1920 L${dx0 - 320},1920 Z" fill="url(#hsunder)" opacity="${op(0.5 * gl)}"/></g>` + rect(dx0, dy1 - 6, dx1 - dx0, 8, "#ffe0a0", `opacity="${op(gl)}"`);
  const gid = uid("fg");
  const rl = 180 - (gy0 - dy0) / k, sh = hachiShadow({ bend, lean, t, col: "#2a1608", rail: rl }), fx = (gx0 + gx1) / 2 + shadowPlant({ rail: rl }) * k;
  s += `<clipPath id="${gid}"><rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gy1 - gy0}"/></clipPath><rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gy1 - gy0}" fill="url(#hsfrost)" opacity="${op(0.25 + gl * 0.75)}"/>`;
  s += `<g clip-path="url(#${gid})">${Array.from({ length: 40 }, (_, i) => `<circle cx="${n(gx0 + hash(i * 3.1) * (gx1 - gx0))}" cy="${n(gy0 + hash(i * 7.3) * 1100)}" r="${n(8 + hash(i) * 14)}" fill="#fff4d8" opacity="0.06"/>`).join("")}${castShadow(sh, fx, dy1 - 6, k, 0.95)}</g>`;
  s += rect(gx0, gy0, gx1 - gx0, gy1 - gy0, "none", `stroke="#2e3448" stroke-width="10"`) ;
  s += `<rect x="${dx1 - 70}" y="880" width="20" height="56" rx="6" fill="#8a8e98" ${ik(1.6)}/><path d="M${dx1 - 60},900 L${dx1 - 130},900" stroke="#9a9ea8" stroke-width="12" stroke-linecap="round"/><path d="M${dx1 - 60},900 L${dx1 - 130},900" stroke="#c8ccd4" stroke-width="4" stroke-linecap="round"/>`;
  s += [420, 1200].map((y) => rect(dx0 - 8, y, 10, 50, "#7a7e88")).join("");
  // the bed: duvet folds in the foreground (we are lying in it), the phone glowing face up
  s += `<path d="M-100,1920 L-100,1640 Q160,1560 400,1620 Q640,1680 880,1600 Q1060,1560 1200,1610 L1200,1920 Z" fill="#5a6684" ${ik(3)}/><path d="M-100,1700 Q200,1640 420,1700 Q700,1760 1200,1680" stroke="#46506c" stroke-width="10" fill="none"/><path d="M300,1920 Q380,1760 560,1720 M760,1920 Q820,1780 1000,1700" stroke="#46506c" stroke-width="8" fill="none"/>`;
  s += [[520, 1640], [640, 1652]].map(([fx, fy]) => `<path d="M${fx - 56},${fy + 30} Q${fx - 50},${fy - 40} ${fx},${fy - 44} Q${fx + 50},${fy - 40} ${fx + 56},${fy + 30} Z" fill="#5a6684"/><path d="M${fx - 56},${fy + 30} Q${fx - 50},${fy - 40} ${fx},${fy - 44} Q${fx + 50},${fy - 40} ${fx + 56},${fy + 30}" stroke="${INK}" stroke-width="3" fill="none"/><path d="M${fx - 30},${fy - 20} Q${fx},${fy - 36} ${fx + 26},${fy - 22}" stroke="#46506c" stroke-width="6" fill="none"/>`).join("");
  // the school bag on the floor by the desk; a plush bear on the duvet
  s += G(tl(150, 1500), `<path d="M-80,0 L-80,-150 Q-80,-190 -40,-190 L40,-190 Q80,-190 80,-150 L80,0 Z" fill="#7a2a28" ${ik(2.4)}/><path d="M-80,-150 Q-80,-190 -40,-190 L40,-190 Q80,-190 80,-150 L80,-60 Q0,-40 -80,-60 Z" fill="#8e3430" ${ik(2.4)}/><rect x="-12" y="-74" width="24" height="16" rx="4" fill="#c8b070" ${ik(1.6)}/><path d="M-60,-190 Q-70,-240 -30,-236 M60,-190 Q70,-240 30,-236" stroke="#3a1a18" stroke-width="8" fill="none"/>`);
  s += G(tl(900, 1630, 8), `<ellipse cx="0" cy="-40" rx="46" ry="52" fill="#8a6a52" ${ik(2.4)}/><circle cx="0" cy="-118" r="38" fill="#8a6a52" ${ik(2.4)}/><circle cx="-30" cy="-148" r="14" fill="#8a6a52" ${ik(2)}/><circle cx="30" cy="-148" r="14" fill="#8a6a52" ${ik(2)}/><ellipse cx="0" cy="-108" rx="16" ry="12" fill="#c8a888"/><circle cx="-14" cy="-126" r="4" fill="#1a1414"/><circle cx="14" cy="-126" r="4" fill="#1a1414"/><path d="M-4,-108 l4,4 l4,-4" stroke="#1a1414" stroke-width="2" fill="none"/><ellipse cx="-34" cy="-10" rx="18" ry="14" fill="#8a6a52" ${ik(2)}/><ellipse cx="34" cy="-10" rx="18" ry="14" fill="#8a6a52" ${ik(2)}/>`);
  // the phone lies face up in a duvet fold: its far edge sunk in the fold, a soft contact shadow, the near lip over it
  s += `<path d="M150,1716 Q330,1668 520,1712 L520,1740 Q330,1700 150,1744 Z" fill="#46506c"/><ellipse cx="336" cy="1778" rx="132" ry="22" fill="#2a3048" opacity="0.7" filter="url(#hsblur2)"/>`;
  s += G(tl(334, 1752, -9), `<path d="M-104,-30 L96,-40 L112,22 L-112,30 Z" fill="#16181e" ${ik(2.4)}/><path d="M-96,-25 L89,-34 L103,16 L-103,24 Z" fill="#cfe2ff"/><path d="M-96,-25 L89,-34 L103,16 L-103,24 Z" fill="url(#hsphone)"/>`);
  s += `<path d="M120,1800 Q240,1770 330,1782 Q430,1790 560,1764 L560,1830 L120,1840 Z" fill="#5a6684"/><path d="M120,1800 Q240,1770 330,1782 Q430,1790 560,1764" stroke="#46506c" stroke-width="6" fill="none"/>`;
  s += glow(334, 1740, 380, 200, "hsphone", 0.9);
  // the hallway light fills the room a little
  s += glow((dx0 + dx1) / 2, dy1, 700, 400, "hswarm", 0.25 * gl);
  const hx = fx + sh.head.x * k, hy = dy1 + sh.head.y * k;
  const z = lerp(1, 1.3, push), cam = { x: lerp(580, hx, push * 0.5), y: lerp(1000, Math.max(dy0 - 40 + H / (2 * z), hy + 60), push), z };
  return { svg: frame(cam, s), faces: [], head: camPt(cam, { x: hx, y: hy, r: 12 * k }) };
}

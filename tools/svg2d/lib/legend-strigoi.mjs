// Legend "Strigoi" (Romania, Transylvania / Maramures): the dead grandmother who comes home and must count every seed
// spilled at the door. Design by Opus 5.5 (29 Nov 2026) from storyboards/series/legend/strigoi/DESIGN-BRIEF.md and
// STORY-v2.md, built on the Drude kit (legend-drude.mjs): hand-made, every wobble seeded with hash(), no Math.random,
// no clock; painted light = flat hand-cut blobs in screen blend. No lettering anywhere (the icon is a painted figure).
//
// SPACE  2D screen space (1080 x 1920). Sets are drawn in set px and framed by cam = { x, y, z } (set point at the frame
//        centre, z = zoom): frame(cam, svg). Characters are in cm, feet at 0, up = -y; ioana/bunicu/bunica/strigoi(x, y, k,
//        st) put the feet at (x, y) with k px per cm and return { svg, face {x,y,r}, hand {x,y} } in the caller's space.
// LIGHT  every set takes night 0..1: colours multiply toward the cold moon tint (tone()); warm(c, u) multiplies toward the
//        candle amber (the L04 memory), dawn(c, u) toward the rooster's gold. The candle is the one warm accent at night.
// PLANTS Grandma alive and Grandma strigoi are ONE head (bunicaHead / bunicaProfile, dead 0..1): same nose with the bump,
//        same mole on her right cheek, same brows and smile lines; dead changes only skin, eyes, scarf colour, cheeks.
//        The frame-0 nail (long, grey, a crack across it, a chipped corner) is the coffin nail of the last shot
//        (nail(): same crack). Her nails alive are short and clean (L04).
// HANDS  every hand is drawn at the end of an arm() tube that starts at a sleeve: no hand is ever drawn without its arm.
//
// API
//   resetIds()  defs()  vignette(a)  grade()  frame(cam, svg)  camPt(cam, p)  S = palette  tone(c,u) warm(c,u) dawn(c,u)
//   PARTS  arm(pts, o)          a jointed limb [shoulder, elbow, wrist] (any space) with a sleeve to o.cuff (0..1 along it).
//                               o { w [w0,w1,w2], skin, skinS, sleeve, sleeveS, cuff, style "ragged"|"stitch"|"shirt"|"knit"|
//                               "plain", lw (ink width), rim -1|0|1 (moon rim side), rimCol }
//          hand(x, y, k, o)     a hand at the wrist (x, y), fingers along rot deg (0 = down). o { rot, pose "point"|"flat"|
//                               "reach"|"claw"|"rest"|"count"|"open"|"pinch"|"fist", who "strigoi"|"bunica"|"ioana"|"bunicu",
//                               mirror, packed 0..1 (wheat under the nails), lw, night, lift (index lift for count) }
//          limbHand(pts, k, o)  arm() + hand() in one call, the hand turned to the forearm. o = arm o + { hand: hand o }
//          grains(list, o)      millet / wheat kernels: [{x,y,r,rot,kind "millet"|"wheat"|"raisin"|"sugar"}]
//   CAST   ioana(x, y, k, st)   st { dir 1|-1, pose "stand"|"sit"|"kneel"|"back", day 0|1 (cardigan), arms "down"|"mouth"|
//                               "pinch"|"throw"|"bowl"|"key"|"lap", expr "calm"|"sleep"|"awake"|"shock"|"relief"|"scared"|
//                               "breath", look, lookY, tilt, night, warm, dawn, t }
//          ioanaHead(st)        head space (cm, centre 0,0); st { fx, expr, look, lookY, lying, t }
//          bunicu(x, y, k, st)  st { dir, pose "stand"|"pour"|"sit" (in his chair), pale 0..1, breath, talk 0..1, stern 0..1, finger 0|1 (raised warning finger),
//                               night, dusk, t }
//          bunicuHead(st)       st { fx, hat 0|1, talk, stern, sleep 0|1, pale 0..1 (grey and cold), breath 0..1 }
//          bunica(x, y, k, st)  Grandma alive. st { dir, pose "sit"|"stand", reach {x,y} (hand target, local cm), count 0..1
//                               (soft counting mouth), smile, look, lookY, tilt, warm }
//          bunicaHead(st)       THE head: st { dead 0..1, fx, look, lookY, blink, talk, smile, count, t }
//          bunicaProfile(st)    the same head facing right: st { dead, lookY, count, t }
//          strigoi(x, y, k, st) st { dir, pose "stand"|"crouch"|"back"|"kneel", reach {x,y} (hand target, local cm),
//                               count 0..1, tilt, night, t }
//   SHOTS  (story v2: everything at night happens in the FRONT ROOM by the front door; each returns { svg, faces, ... })
//          threshold(t, o)      FRAME 0 (L01-L03, L12). o { push 0..1, eyeTurn 0..1 (the pale eye slides to the door),
//                               macro 0..1 (grains roll in, the nail stops each one; passing macro, even 0, takes the
//                               macro camera: her face stays wholly out of frame), lift 0..1 (nail off the last grain),
//                               count 0..1 (lips), night }
//          frontRoom(t, o)      the one room: stove, Ioana's bench-bed under the wall rug, table + Grandma's empty chair + the
//                               coliva bowl, icon corner, window, Grandpa's chair, the front door (keyhole plate, slide
//                               bolt, latch, the gap). o { cam "wide"|"bench"|"table"|"chair"|"door" | {x,y,z}, night,
//                               memory 0|1 (warm L04), dawn 0..1 (rooster window), ioana "bed"|st, ioanaBed st, bunica st,
//                               bunicu st (sits in the chair: pale 0..1, breath), door 0..1 (swings in), bolt 0 shot|1 open,
//                               handle, rattle, floorGrains 0..1, bowl 0 (hide), fg svg }
//          memoryHand(t, o)     L04-05 Grandma's warm hand (clean short nails) on Ioana's blanket. o { push }
//          bowlClose(t, o)      L06 the coliva bowl at the empty chair, one dark split kernel at the rim. o { push }
//          porch(t, o)          L07 dusk: Grandpa pours millet on the OUTSIDE step, the sack leaks; Ioana in the door. o { push }
//          ioanaClose(t, o)     o { mode "wake"|"breath"|"gasp"|"relief", eyes, push }
//          doorClose(t, o)      the inside of the front door close. o { ioana "peek"|"bolt", bolt 0|1, handle, rattle,
//                               open 0..1, scratches 0|1, push }
//          keyholePOV(t, o)     L10 Grandma's back, counting the last grains. o { push }
//          underDoor(t, o)      floor level at the gap: Grandpa's bare ankle, the grey hand from the gap. o { slide, brush 0|1,
//                               grey 0..1 (his skin), pinch 0|1, freeze 0|1, dawn 0..1 (scrape marks), retreat 0..1, push }
//          eyeKeyhole(t, o)     L16 THE send moment. o { push, look, lookY, blink, wet, breath }
//          sackClose(t, o)      L18 the empty sack squeezed flat, Grandpa grey, the latch rattling. o { grey, rattle, push }
//          doorway(t, o)        L20 the door open: her hand closes on Ioana's wrist. o { throw 0..1, push }; returns grip
//          grainsAir(t, o)      L21 the bowl flung: grains in the air. o { u 0..1, push }
//          clawing(t, o)        L22 on her knees at the sill clawing at the grains. o { push }
//          graveyard(t, o)      L25 dawn: carved crosses with roofs, the wooden church, mist, villagers with spades, the
//                               open grave. o { view "wide"|"lid" (a spade lifts the coffin lid; lift 0..1), push }
//          coffinTurn(t, o)     L26 from above: villagers' hands turn her face down. o { turn 0 face up|1 face down, push }
//          coffinHand(t, o)     L26 last shot: wheat under every nail, the split kernel at the frame-0 nail. o { push }
//   PROPS  colivaBowl(x,y,k,f,o) sack(o) graveCross(x,y,k,f,seed) spade(a,b,w,f,o)
import { W, H, INK, n, lerp, clamp, hash, mix, headPath, ease } from "./legend.mjs";

const TAU = Math.PI * 2;
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const ik = (w = 1) => `stroke="${INK}" stroke-width="${n(w * 100) / 100}" stroke-linejoin="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-3000" y="-3000" width="8000" height="8000" fill="${fill}" ${extra}/>`;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
const P = (a) => "M" + a.map((p) => `${n(p[0])},${n(p[1])}`).join(" L");
// LIFE (Jonny 30 Nov: "the movement shouldn't be just camera based but the character should move as well"): small motions
// keyed on t only (deterministic, any frame in any order). blinkAt = 0 open .. 1 shut, one blink per seeded interval;
// breathAt = -1..1 slow sine; drift = a smooth seeded wander (sum of two sines) for heads, eyes, strands.
export function blinkAt(t, seed = 0, per = 3.4) {
  const c = Math.floor((t + hash(seed) * per) / per), ph = t + hash(seed) * per - c * per, at = 0.35 + hash(seed * 7.3 + c * 1.91) * (per - 0.8);
  return clamp(1 - Math.abs(ph - at) / 0.09);
}
export const breathAt = (t, rate = 0.25, seed = 0) => Math.sin((t * rate + hash(seed)) * TAU);
export const drift = (t, seed = 0, rate = 0.3) => 0.6 * Math.sin((t * rate + hash(seed)) * TAU) + 0.4 * Math.sin((t * rate * 1.73 + hash(seed + 3.1)) * TAU);
// dust motes in a beam: each drifts slowly and fades in/out at the edges of its box (never pops in or out)
export function motes(x0, y0, w, h, cnt, t, seed = 1, col = "#eef3ff", r = 2.2, a = 0.7) {
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const vx = (hash(seed + i * 1.3) - 0.5) * 0.05, vy = -0.012 - hash(seed + i * 2.1) * 0.03;
    const u = ((hash(seed + i * 3.7) + t * vx) % 1 + 1) % 1, v = ((hash(seed + i * 5.9) + t * vy) % 1 + 1) % 1;
    const fade = Math.sin(u * Math.PI) * Math.sin(v * Math.PI), tw = 0.55 + 0.45 * Math.sin(t * (1.3 + hash(seed + i) * 2) + i);
    s += `<circle cx="${n(x0 + u * w + Math.sin(t * 0.7 + i) * 6)}" cy="${n(y0 + v * h)}" r="${n(r * (0.5 + hash(seed + i * 7.7)))}" fill="${col}" opacity="${op(a * fade * tw)}"/>`;
  }
  return s;
}
// a neck that always reaches its head: from the collar point (bx, by) to the jaw of a head drawn with
// translate(hx, hy) rotate(rot) scale(sc) (jaw = (0, jy) in head space); its top ends inside the head, which is drawn over it
function neckTo(bx, by, hx, hy, rot, sc, jy, wTop, wBot, C, lw) {
  const a = rot * Math.PI / 180, jx = hx - Math.sin(a) * jy * sc, jyy = hy + Math.cos(a) * jy * sc;
  const tx = lerp(jx, hx, 0.35), ty = lerp(jyy, hy, 0.35), L = Math.hypot(tx - bx, ty - by) || 1, nx = -(ty - by) / L, ny = (tx - bx) / L;
  const P0 = [bx + nx * wBot, by + ny * wBot], P1 = [tx + nx * wTop, ty + ny * wTop], P2 = [tx - nx * wTop, ty - ny * wTop], P3 = [bx - nx * wBot, by - ny * wBot];
  const mL = [lerp(P0[0], P1[0], 0.5) - nx * wBot * 0.12, lerp(P0[1], P1[1], 0.5) - ny * wBot * 0.12], mR = [lerp(P3[0], P2[0], 0.5) + nx * wBot * 0.12, lerp(P3[1], P2[1], 0.5) + ny * wBot * 0.12];
  const d = `M${n(P0[0])},${n(P0[1])} Q${n(mL[0])},${n(mL[1])} ${n(P1[0])},${n(P1[1])} L${n(P2[0])},${n(P2[1])} Q${n(mR[0])},${n(mR[1])} ${n(P3[0])},${n(P3[1])} Z`;
  return `<path d="${d}" fill="${C.skin}"/><path d="M${n(P0[0])},${n(P0[1])} Q${n(mL[0])},${n(mL[1])} ${n(P1[0])},${n(P1[1])} M${n(P2[0])},${n(P2[1])} Q${n(mR[0])},${n(mR[1])} ${n(P3[0])},${n(P3[1])}" stroke="${INK}" stroke-width="${n(lw * 100) / 100}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${n(lerp(P1[0], P2[0], 0.1))},${n(lerp(P1[1], P2[1], 0.1))} L${n(lerp(P1[0], P2[0], 0.9))},${n(lerp(P1[1], P2[1], 0.9))} L${n(lerp(lerp(P0[0], P1[0], 0.6), lerp(P3[0], P2[0], 0.6), 0.85))},${n(lerp(lerp(P0[1], P1[1], 0.6), lerp(P3[1], P2[1], 0.6), 0.85))} L${n(lerp(lerp(P0[0], P1[0], 0.6), lerp(P3[0], P2[0], 0.6), 0.15))},${n(lerp(lerp(P0[1], P1[1], 0.6), lerp(P3[1], P2[1], 0.6), 0.15))} Z" fill="${C.skinS}" opacity="0.55"/>`;
}
let UID = 0;
const uid = (p) => `${p}${UID++}`;
export function resetIds() { UID = 0; }

// ---------------------------------------------------------------- palette + light
export const S = {
  moon: "#b4c8f0", moonHi: "#eef3ff", tint: "#34467f", deep: "#070912",
  candle: "#ffc46a", candleHi: "#fff0b8", amber: "#ffb45a",
  wall: "#efe8da", wallS: "#d4c9b2", wallD: "#b8ab92", blue: "#3d70b0", blueS: "#2a5288", blueL: "#6a9ad0",
  wood: "#8a5a34", woodS: "#5e3a20", woodL: "#b37c4a", woodG: "#4a2c16", pine: "#b98552", pineS: "#8d5f36",
  millet: "#efc443", milletS: "#b88a1e", milletL: "#fff3a6", wheat: "#c98f3e", wheatS: "#8a5620", wheatL: "#f2cc7c", sugar: "#f8f4ec", raisin: "#3a1c24",
  red: "#b5212b", redS: "#7f1820", redL: "#e0505a", black: "#1b1a21", ochre: "#d39a2e", green: "#3e6b3e", greenL: "#6a9a5a",
  stone: "#a3a39a", stoneS: "#6c6c68", stoneL: "#d2d2c8", iron: "#2c2b30", ironS: "#141318", ironL: "#5c5a62", rust: "#7a4a2e",
  garlic: "#f1eadb", garlicS: "#c9bba0", earth: "#5a4030", earthL: "#8a6a4a",
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
// night: colours multiply toward the cold moon tint; warm: toward candle amber; dawn: toward low gold
export const tone = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, S.tint), clamp(u) * 0.86));
export const warm = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, "#ffb86a"), clamp(u) * 0.55));
export const dawn = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, "#ffc890"), clamp(u) * 0.45));
// one light function for a whole set: L(c) = the colour under this set's light
const lightOf = (o) => (c) => { let v = c; if (o.warm) v = warm(v, o.warm); if (o.dawn) v = dawn(v, o.dawn); if (o.night) v = tone(v, o.night); return v; };
const Tc = (obj, f) => { const o = {}; for (const k in obj) o[k] = f(obj[k]); return o; };

export function defs() {
  return `<defs>
  <radialGradient id="svig" cx="0.5" cy="0.47" r="0.75"><stop offset="0.55" stop-color="#04050b" stop-opacity="0"/><stop offset="1" stop-color="#04050b" stop-opacity="0.72"/></radialGradient>
  <radialGradient id="ssoft"><stop offset="0" stop-color="#0a0812" stop-opacity="0.5"/><stop offset="1" stop-color="#0a0812" stop-opacity="0"/></radialGradient>
  <radialGradient id="swarm"><stop offset="0" stop-color="#ffd890" stop-opacity="0.85"/><stop offset="0.35" stop-color="#ffb860" stop-opacity="0.32"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
  <radialGradient id="scold"><stop offset="0" stop-color="#d4e2ff" stop-opacity="0.6"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
  <radialGradient id="sgold"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.8"/><stop offset="0.4" stop-color="#ffc870" stop-opacity="0.3"/><stop offset="1" stop-color="#ff9a50" stop-opacity="0"/></radialGradient>
  <linearGradient id="sbeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d8ff" stop-opacity="0.45"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="ssun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient>
  <linearGradient id="stop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c" stop-opacity="0.9"/><stop offset="1" stop-color="#04050c" stop-opacity="0"/></linearGradient>
  <linearGradient id="sbot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c" stop-opacity="0"/><stop offset="1" stop-color="#04050c" stop-opacity="0.85"/></linearGradient>
  <linearGradient id="smist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4ea" stop-opacity="0"/><stop offset="0.5" stop-color="#fff4ea" stop-opacity="0.55"/><stop offset="1" stop-color="#fff4ea" stop-opacity="0"/></linearGradient>
  <filter id="sblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="sblur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="sblur12" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="sbh" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="0.7"/></filter>
  <filter id="sbh2" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <filter id="sgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;
}
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#svig)" opacity="${op(a)}"/>`;
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#sgrain)" opacity="0.6"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), r: (p.r || 0) * (cam.z ?? 1) });

// ---------------------------------------------------------------- face parts (head space: cm)
function bigEye(x, y, r, o = {}) {
  const open = clamp(o.open ?? 1), side = o.side ?? 1, shock = clamp(o.shock || 0), h = r * (0.78 + shock * 0.28) * Math.max(0.06, open);
  const lid = o.lid ?? INK, lw = r * (o.lidW ?? 0.2);
  if (open < 0.14) {
    return `<path d="M${n(x - r)},${n(y)} Q${n(x)},${n(y + r * 0.42)} ${n(x + r)},${n(y - r * 0.05)}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
      (o.lash === 0 ? "" : [0.35, 0.65, 0.9].map((u) => { const lx = x - r + u * 2 * r, ly = y + Math.sin(u * Math.PI) * r * 0.3; return `<path d="M${n(lx)},${n(ly)} l${n(side * r * 0.06)},${n(r * 0.26)}" stroke="${lid}" stroke-width="${n(lw * 0.45)}" stroke-linecap="round"/>`; }).join(""));
  }
  const id = uid("se"), top = `M${n(x - r)},${n(y + h * 0.12)} C${n(x - r * 0.6)},${n(y - h * 1.1)} ${n(x + r * 0.55)},${n(y - h * 1.15)} ${n(x + r)},${n(y - h * 0.1)}`;
  const shape = `${top} C${n(x + r * 0.6)},${n(y + h * 0.85)} ${n(x - r * 0.55)},${n(y + h * 0.9)} ${n(x - r)},${n(y + h * 0.12)} Z`;
  const ir = r * lerp(0.56, 0.43, shock) * (o.irisK ?? 1), ix = x + (o.look ?? 0) * r * 0.36, iy = y - h * 0.08 + (o.lookY ?? 0) * h * 0.3;
  const pu = ir * (o.pupil ?? 0.48), white = o.white ?? "#f6f1ea", irisD = o.irisD || "#2f1f12";
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${white}"/>` +
    `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#4a2e1a"}"/>` +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="none" stroke="${irisD}" stroke-width="${n(ir * (o.ring ?? 0.2))}" opacity="${op(o.ringOp ?? 1)}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU + 0.2; return `<path d="M${n(ix + Math.cos(a) * pu * 1.1)},${n(iy + Math.sin(a) * pu * 1.1)} L${n(ix + Math.cos(a) * ir * 0.82)},${n(iy + Math.sin(a) * ir * 0.82)}" stroke="${irisD}" stroke-width="${n(ir * 0.07)}" opacity="0.45"/>`; }).join("") +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(pu)}" fill="${o.pupilCol || "#0b0810"}"/>` +
    `<circle cx="${n(ix + ir * 0.36)}" cy="${n(iy - ir * 0.36)}" r="${n(ir * 0.27 * (o.glintK ?? 1))}" fill="#fff" opacity="${op(o.glint ?? 1)}"/><circle cx="${n(ix - ir * 0.3)}" cy="${n(iy + ir * 0.34)}" r="${n(ir * 0.12)}" fill="#fff" opacity="${op((o.glint ?? 1) * 0.8)}"/>` +
    `<path d="${top}" stroke="#000" stroke-opacity="0.2" stroke-width="${n(h * 0.5)}" fill="none"/></g>` +
    `<path d="${top}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    (o.lash === 0 ? "" : [0.72, 0.86, 1].map((u, i) => { const ly = y - h * (1 - Math.abs(u - 0.5) * 1.6) * 0.85; return `<path d="M${n(x + (u - 0.5) * 2 * r * side)},${n(ly)} q${n(side * r * 0.22)},${n(-r * 0.12)} ${n(side * r * (0.3 + i * 0.06))},${n(-r * (0.32 - i * 0.08))}" stroke="${lid}" stroke-width="${n(lw * 0.5)}" fill="none" stroke-linecap="round"/>`; }).join("")) +
    `<path d="M${n(x - r * 0.7)},${n(y + h * 0.72)} Q${n(x)},${n(y + h * 0.98)} ${n(x + r * 0.75)},${n(y + h * 0.55)}" stroke="${o.under || "#b07a64"}" stroke-width="${n(lw * 0.35)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
}
const brow = (x, y, w, lift, worry, side, col, sw) => `<path d="M${n(x - w * side)},${n(y - worry * 1.3 - lift)} Q${n(x)},${n(y - 1.4 - lift - worry * 0.5)} ${n(x + w * side)},${n(y + 0.3 - lift + worry * 0.5)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
function mouth(x, y, w, kind, o = {}) {
  const lip = o.lip || "#8a3a3e", t = o.t || 0;
  if (kind === "smile") return `<path d="M${n(x - w)},${n(y - 0.5)} Q${n(x)},${n(y + w * 0.75)} ${n(x + w)},${n(y - 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/><path d="M${n(x - w - 0.5)},${n(y - 0.9)} q0.4,0.6 0.9,0.4 M${n(x + w + 0.5)},${n(y - 0.9)} q-0.4,0.6 -0.9,0.4" stroke="${lip}" stroke-width="0.5" fill="none"/>`;
  if (kind === "thin") {   // the dead smile: closed, a little too wide, corners lifted, lips gone grey
    return `<path d="M${n(x - w)},${n(y - 0.6)} Q${n(x - w * 0.5)},${n(y + 0.35)} ${n(x)},${n(y + 0.3)} Q${n(x + w * 0.5)},${n(y + 0.3)} ${n(x + w * 1.08)},${n(y - 1.4)}" stroke="${lip}" stroke-width="0.75" fill="none" stroke-linecap="round"/>` +
      `<path d="M${n(x - w * 0.55)},${n(y + 0.9)} Q${n(x)},${n(y + 1.5)} ${n(x + w * 0.55)},${n(y + 0.9)}" stroke="${lip}" stroke-width="0.45" fill="none" opacity="0.6" stroke-linecap="round"/>` +
      `<path d="M${n(x - w - 0.2)},${n(y - 1.3)} q-0.3,0.6 0.1,1 M${n(x + w + 0.2)},${n(y - 1.3)} q0.3,0.6 -0.1,1" stroke="${lip}" stroke-width="0.4" fill="none" opacity="0.7"/>`;
  }
  if (kind === "worry") return `<path d="M${n(x - w * 0.8)},${n(y + 0.4)} Q${n(x)},${n(y - 0.7)} ${n(x + w * 0.8)},${n(y + 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
  if (kind === "tight") return `<path d="M${n(x - w * 0.6)},${n(y)} L${n(x + w * 0.6)},${n(y)}" stroke="${lip}" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M${n(x - w * 0.5)},${n(y + 0.9)} Q${n(x)},${n(y + 1.3)} ${n(x + w * 0.5)},${n(y + 0.9)}" stroke="${lip}" stroke-width="0.4" fill="none" opacity="0.6"/>`;
  if (kind === "o" || kind === "talk") {
    const a = kind === "o" ? (o.open ?? 1) : (o.open ?? 0.5);
    if (a < 0.1) return `<path d="M${n(x - w * 0.7)},${n(y)} Q${n(x)},${n(y + 0.5)} ${n(x + w * 0.7)},${n(y)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
    const ww = kind === "o" ? w * 0.55 : w * 0.8, hh = kind === "o" ? 1.2 + a * 2.4 : 0.6 + a * 2.2;
    return `<path d="M${n(x - ww)},${n(y)} Q${n(x)},${n(y - hh * 0.45)} ${n(x + ww)},${n(y)} Q${n(x)},${n(y + hh)} ${n(x - ww)},${n(y)} Z" fill="${o.inner || "#5a1a22"}" stroke="${o.lip || INK}" stroke-width="0.6"/>` +
      (kind === "talk" && a > 0.4 ? `<path d="M${n(x - ww * 0.6)},${n(y + 0.05)} Q${n(x)},${n(y - hh * 0.3)} ${n(x + ww * 0.6)},${n(y + 0.05)}" stroke="#f4efe6" stroke-width="0.6" fill="none"/>` : "");
  }
  return `<path d="M${n(x - w * 0.75)},${n(y)} Q${n(x)},${n(y + 0.45)} ${n(x + w * 0.75)},${n(y - 0.1)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
}
// a braid: overlapping lobes along a path, a wool tie at the end
function braid(pts, w, col, colS, colL, tie, lw = 0.5) {
  let s = "", L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const cnt = Math.max(3, Math.round(L / (w * 0.95)));
  const at = (u) => { let d = u * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const v = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= seg[i]; } };
  for (let i = 0; i < cnt; i++) {
    const [x, y, a] = at((i + 0.5) / cnt), ww = w * lerp(1, 0.72, i / cnt), side = i % 2 ? 1 : -1, deg = a * 180 / Math.PI;
    s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(deg + side * 24)})"><ellipse cx="0" cy="0" rx="${n(ww * 0.7)}" ry="${n(ww * 0.42)}" fill="${col}" ${ik(lw)}/><path d="M${n(-ww * 0.4)},${n(-ww * 0.08)} Q0,${n(-ww * 0.3)} ${n(ww * 0.42)},${n(-ww * 0.04)}" stroke="${colL}" stroke-width="${n(ww * 0.12)}" fill="none" stroke-linecap="round"/><path d="M${n(-ww * 0.3)},${n(ww * 0.22)} Q0,${n(ww * 0.34)} ${n(ww * 0.36)},${n(ww * 0.18)}" stroke="${colS}" stroke-width="${n(ww * 0.1)}" fill="none"/></g>`;
  }
  const [ex, ey, ea] = at(1), r = ea * 180 / Math.PI - 90;
  if (tie) {   // red wool tie: a wound band, two short yarn ends with little pompoms, then the loose tuft
    s += `<g transform="translate(${n(ex)},${n(ey)}) rotate(${n(r)})">` +
      [-1, 0, 1].map((k) => `<path d="M${n(k * w * 0.16)},${n(w * 0.25)} l${n(k * w * 0.14)},${n(w * 0.75)}" stroke="${colS}" stroke-width="${n(w * 0.13)}" stroke-linecap="round"/>`).join("") +
      `<rect x="${n(-w * 0.36)}" y="${n(-w * 0.22)}" width="${n(w * 0.72)}" height="${n(w * 0.44)}" rx="${n(w * 0.12)}" fill="${tie}" ${ik(lw * 0.8)}/>` +
      [-0.18, 0, 0.18].map((v) => `<path d="M${n(-w * 0.34)},${n(v * w)} L${n(w * 0.34)},${n(v * w + w * 0.04)}" stroke="#6a0e14" stroke-width="${n(w * 0.04)}"/>`).join("") +
      `<path d="M${n(w * 0.2)},${n(w * 0.1)} q${n(w * 0.3)},${n(w * 0.5)} ${n(w * 0.5)},${n(w * 1.1)} M${n(w * 0.1)},${n(w * 0.15)} q${n(w * 0.05)},${n(w * 0.6)} ${n(-w * 0.1)},${n(w * 1.2)}" stroke="${tie}" stroke-width="${n(w * 0.1)}" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${n(w * 0.7)}" cy="${n(w * 1.25)}" r="${n(w * 0.2)}" fill="${tie}" ${ik(lw * 0.6)}/><circle cx="${n(-w * 0.1)}" cy="${n(w * 1.35)}" r="${n(w * 0.2)}" fill="${tie}" ${ik(lw * 0.6)}/></g>`;
  }
  return s;
}
// hanging hair / strands (her grey hair escaping the scarf)
export function strands(o) {
  const { x0, x1, y0, len, cnt = 10, seed = 1, t = 0, sway = 1, col = "#8a9098", w = 0.4, op: alpha = 1 } = o;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = cnt > 1 ? i / (cnt - 1) : 0.5, x = lerp(x0, x1, u) + jit(seed + i * 7.1, (x1 - x0) / cnt * 0.6), L = len * (0.7 + hash(seed + i * 3.7) * 0.5);
    const dx = Math.sin(t * 0.9 + i * 0.7 + seed) * 0.6 * sway + jit(seed + i * 1.3, len * 0.15), ex = x + dx * 1.6 + (o.lean || 0) * L, ey = y0 + L;
    s += `<path d="M${n(x)},${n(y0)} C${n(x + dx * 0.4)},${n(y0 + L * 0.35)} ${n(ex - dx * 0.5)},${n(ey - L * 0.3)} ${n(ex)},${n(ey)}" stroke="${col}" stroke-width="${n(w * (0.6 + hash(seed + i * 2.9) * 0.8))}" fill="none" stroke-linecap="round" opacity="${op(alpha * (0.6 + hash(seed + i) * 0.4))}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- limbs: a smoothed, tapered tube along joints
function chaikin(a, it = 2) {
  let p = a;
  for (let k = 0; k < it; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const A = p[i], B = p[i + 1]; q.push([lerp(A[0], B[0], 0.25), lerp(A[1], B[1], 0.25)], [lerp(A[0], B[0], 0.75), lerp(A[1], B[1], 0.75)]); }
    q.push(p[p.length - 1]); p = q;
  }
  return p;
}
// samples along a polyline: [{x,y,u (0..1 by length), nx, ny}]
function along(pts, w) {
  const sm = chaikin(pts, 3), L = [0];
  for (let i = 1; i < sm.length; i++) L.push(L[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
  const tot = L[L.length - 1] || 1, oL = [0];
  for (let i = 1; i < pts.length; i++) oL.push(oL[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const oT = oL[oL.length - 1] || 1;
  const wAt = (u) => { const d = u * oT; for (let i = 1; i < oL.length; i++) if (d <= oL[i] || i === oL.length - 1) return lerp(w[i - 1], w[i], clamp((d - oL[i - 1]) / Math.max(1e-6, oL[i] - oL[i - 1]))); return w[w.length - 1]; };
  return sm.map((p, i) => { const a = sm[Math.max(0, i - 1)], b = sm[Math.min(sm.length - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = L[i] / tot; return { x: p[0], y: p[1], u, nx: -(b[1] - a[1]) / tl, ny: (b[0] - a[0]) / tl, w: wAt(u) }; });
}
function tubeSides(sm, u0, u1, k = 1, flare = 0, flat = 0) {
  const seg = sm.filter((p) => p.u >= u0 - 1e-6 && p.u <= u1 + 1e-6);
  if (seg.length < 2) return { d: "", L: [], R: [] };
  const f = (i) => k * (1 + flare * (i / (seg.length - 1)));
  const Lp = seg.map((p, i) => ({ x: p.x + p.nx * p.w * f(i), y: p.y + p.ny * p.w * f(i) })), Rp = seg.map((p, i) => ({ x: p.x - p.nx * p.w * f(i), y: p.y - p.ny * p.w * f(i) }));
  const e = seg[seg.length - 1], r = e.w * f(seg.length - 1);
  const cap = flat ? "L" : `Q${n(e.x + e.ny * r * 2)},${n(e.y - e.nx * r * 2)} `;
  return { d: `M${Lp.map(pt).join(" L")} ${cap}${pt(Rp[Rp.length - 1])} L${Rp.slice().reverse().map(pt).join(" L")} Z`, L: Lp, R: Rp, seg };
}
const tubePath = (sm, u0, u1, k = 1, flare = 0) => tubeSides(sm, u0, u1, k, flare).d;
const inkLine = (a, lw, col = INK) => a.length > 1 ? `<path d="M${a.map(pt).join(" L")}" stroke="${col}" stroke-width="${n(lw * 100) / 100}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : "";
// arm(pts, o): skin tube (ink on the sides only, so the hand joins without a seam), the sleeve over it to o.cuff
export function arm(pts, o = {}) {
  const w = o.w || [3.4, 2.8, 2.2], lw = o.lw ?? 0.6, sm = along(pts, w), cuff = clamp(o.cuff ?? 0.8), skin = o.skin || "#e8c0a0", skinS = o.skinS || "#c99a7c";
  const tb = tubeSides(sm, 0, 1);
  let s = `<path d="${tb.d}" fill="${skin}"/>` + inkLine(tb.L, lw) + inkLine(tb.R, lw);
  const rimSide = o.rim ?? 0, fore = sm.filter((p) => p.u > cuff);
  s += `<path d="M${fore.map((p) => pt({ x: p.x - p.nx * p.w * 0.55 * (rimSide || 1), y: p.y - p.ny * p.w * 0.55 * (rimSide || 1) })).join(" L")}" stroke="${skinS}" stroke-width="${n(w[2] * 0.55)}" fill="none" opacity="0.4" stroke-linecap="round"/>`;
  if (rimSide) s += `<path d="M${fore.map((p) => pt({ x: p.x + p.nx * p.w * 0.7 * rimSide, y: p.y + p.ny * p.w * 0.7 * rimSide })).join(" L")}" stroke="${o.rimCol || S.moonHi}" stroke-width="${n(lw * 1.4)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
  if (o.bones) {   // a bony wrist: the ulna bump and two tendons
    const e = sm[sm.length - 1], q = sm[Math.floor(sm.length * 0.88)];
    s += `<path d="M${pt({ x: q.x + q.nx * q.w * 0.3, y: q.y + q.ny * q.w * 0.3 })} L${pt({ x: e.x + e.nx * e.w * 0.25, y: e.y + e.ny * e.w * 0.25 })} M${pt({ x: q.x - q.nx * q.w * 0.2, y: q.y - q.ny * q.w * 0.2 })} L${pt({ x: e.x - e.nx * e.w * 0.15, y: e.y - e.ny * e.w * 0.15 })}" stroke="${skinS}" stroke-width="${n(lw * 0.9)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
  }
  if (cuff > 0.01) {
    const sl = o.sleeve || S.black, slS = o.sleeveS || "#0c0b10", style = o.style || "plain";
    const st = tubeSides(sm, 0, cuff, style === "shirt" || style === "stitch" ? 1.45 : 1.32, style === "ragged" ? 0.16 : 0.08, 1), ws = st.seg;
    s += `<path d="${st.d}" fill="${sl}" ${ik(lw)}/>`;
    for (let i = 1; i < 6; i++) { const p = ws[Math.floor(ws.length * i / 6)]; if (!p) continue; const j = jit(i * 3.3 + (o.seed || 0), 0.3); s += `<path d="M${pt({ x: p.x + p.nx * p.w * 1.15, y: p.y + p.ny * p.w * 1.15 })} q${n(-p.ny * p.w * (0.5 + j))},${n(p.nx * p.w * (0.5 + j))} ${n(-p.nx * p.w * (1.3 + j))},${n(-p.ny * p.w * (1.3 + j))}" stroke="${slS}" stroke-width="${n(lw * 1.1)}" fill="none" opacity="0.75" stroke-linecap="round"/>`; }
    if (o.rim) s += inkLine(rimSide > 0 ? st.L.slice(0, -1) : st.R.slice(0, -1), lw * 1.6, o.rimCol || S.moon).replace("<path", `<path opacity="0.45"`);
    const c = ws[ws.length - 1], cw = c.w * (style === "shirt" || style === "stitch" ? 1.45 : 1.32) * (1 + (style === "ragged" ? 0.16 : 0.08)), fx = c.ny, fy = -c.nx;   // (fx, fy) = toward the hand
    const Pc = (v, f) => ({ x: c.x + c.nx * cw * v + fx * f, y: c.y + c.ny * cw * v + fy * f });
    if (style === "ragged") {   // a torn hem: a few uneven points toward the hand
      const pts2 = []; for (let i = 0; i <= 8; i++) { const v = 1 - i / 4; pts2.push(Pc(v, i % 2 ? c.w * (0.35 + hash(i * 7.7 + (o.seed || 0)) * 0.55) : -c.w * 0.05)); }
      s += `<path d="M${pts2.map(pt).join(" L")} L${pt(Pc(-1, -c.w * 0.6))} L${pt(Pc(1, -c.w * 0.6))} Z" fill="${sl}" ${ik(lw)}/>`;
    }
    if (style === "stitch") {   // the ie sleeve's embroidered stripe (rauri) down its length: red stitches with a black dotted edge
      const mid = ws.filter((p) => p.u > 0.06 && p.u < cuff - 0.06), ln = (off) => mid.length > 1 ? "M" + mid.map((p) => pt({ x: p.x + p.nx * p.w * off, y: p.y + p.ny * p.w * off })).join(" L") : "";
      if (mid.length > 1) s += `<path d="${ln(0.35)}" stroke="${o.stitch || S.red}" stroke-width="${n(lw * 2.4)}" fill="none" stroke-dasharray="${n(lw * 2)} ${n(lw * 1.4)}"/><path d="${ln(0.12)}" stroke="#1a0c10" stroke-width="${n(lw * 0.8)}" fill="none" stroke-dasharray="${n(lw * 0.8)} ${n(lw * 1.6)}" opacity="0.8"/><path d="${ln(0.58)}" stroke="#1a0c10" stroke-width="${n(lw * 0.8)}" fill="none" stroke-dasharray="${n(lw * 0.8)} ${n(lw * 1.6)}" opacity="0.8"/>`;
    }
    if (style === "stitch") {   // the ie cuff: a red band with black cross-stitch
      s += `<path d="M${pt(Pc(1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.15))} L${pt(Pc(1, -c.w * 0.15))} Z" fill="${o.stitch || S.red}" ${ik(lw * 0.7)}/>`;
      s += Array.from({ length: 5 }, (_, i) => { const v = -0.8 + i * 0.4, q = Pc(v, -c.w * 0.45), d = c.w * 0.16; return `<path d="M${n(q.x - d)},${n(q.y - d)} L${n(q.x + d)},${n(q.y + d)} M${n(q.x + d)},${n(q.y - d)} L${n(q.x - d)},${n(q.y + d)}" stroke="#1a0c10" stroke-width="${n(lw * 0.7)}"/>`; }).join("");
    }
    if (style === "shirt") s += `<path d="M${pt(Pc(1, -c.w * 0.4))} L${pt(Pc(-1, -c.w * 0.4))}" stroke="${slS}" stroke-width="${n(lw * 1.1)}"/>`;
    if (style === "knit") s += Array.from({ length: 6 }, (_, i) => `<path d="M${pt(Pc(1 - i * 0.4, 0))} L${pt(Pc(1 - i * 0.4, -c.w * 0.7))}" stroke="${slS}" stroke-width="${n(lw * 0.9)}"/>`).join("") + `<path d="M${pt(Pc(1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.75))}" stroke="${slS}" stroke-width="${n(lw)}"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- hands (local: wrist at 0,0, fingers along +y)
const HANDC = {
  strigoi: { skin: "#a9b5b9", skinS: "#6c7c86", skinL: "#d6e0e2", nail: "#c9cfd2", nailS: "#2e2c2a", nailL: "#f2f4f2", vein: "#7a8aa0" },
  bunica: { skin: "#eec3a2", skinS: "#cf9a7a", skinL: "#fbe0c8", nail: "#f4d6c6", nailS: "#d8a898", nailL: "#ffffff", vein: "#b89aa8" },
  ioana: { skin: "#f6d3b8", skinS: "#e0aa8a", skinL: "#fff0e0", nail: "#f8dcd0", nailS: "#e0b0a0", nailL: "#ffffff", vein: "#e0b0a0" },
  bunicu: { skin: "#e2b08e", skinS: "#b98060", skinL: "#f6d0b0", nail: "#ecc8b0", nailS: "#c09080", nailL: "#ffffff", vein: "#b08878" },
};
export const handColors = (who, f = (c) => c) => Tc(HANDC[who] || HANDC.ioana, f);
// the strigoi nail: long, tapering, grey, ridged, one crack across it and a chipped corner (same nail in frame 0 + the coffin)
function nail(len, w, C, o = {}) {
  const hw = w * 0.42, L = len, curve = o.curve ?? 0.12;
  let s = `<path d="M${n(-hw)},0 L${n(-hw * 0.95)},${n(L * 0.45)} Q${n(-hw * 0.5 + curve * L)},${n(L * 0.98)} ${n(curve * L * 1.4)},${n(L)} L${n(hw * 0.25 + curve * L)},${n(L * 0.9)} L${n(hw * 0.55 + curve * L * 0.6)},${n(L * 0.82)} Q${n(hw * 0.9)},${n(L * 0.5)} ${n(hw)},0 Q0,${n(-w * 0.18)} ${n(-hw)},0 Z" fill="${C.nail}" stroke="${INK}" stroke-width="${n(o.lw ?? w * 0.08)}" stroke-linejoin="round"/>`;
  s += [-0.4, 0, 0.4].map((v) => `<path d="M${n(v * hw)},${n(L * 0.05)} Q${n(v * hw * 0.8 + curve * L * 0.4)},${n(L * 0.5)} ${n(v * hw * 0.4 + curve * L)},${n(L * 0.85)}" stroke="${C.nailS}" stroke-width="${n(w * 0.05)}" fill="none" opacity="0.55"/>`).join("");
  s += `<path d="M${n(-hw * 0.9)},${n(L * 0.36)} L${n(-hw * 0.2)},${n(L * 0.42)} L${n(hw * 0.1)},${n(L * 0.38)} L${n(hw * 0.75)},${n(L * 0.46)}" stroke="${C.nailS}" stroke-width="${n(w * 0.07)}" fill="none" stroke-linejoin="bevel"/>`;
  s += `<path d="M${n(-hw * 0.55)},${n(L * 0.08)} Q${n(-hw * 0.45)},${n(L * 0.3)} ${n(-hw * 0.3 + curve * L * 0.2)},${n(L * 0.32)}" stroke="${C.nailL}" stroke-width="${n(w * 0.1)}" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `<path d="M${n(-hw * 0.8)},${n(L * 0.62)} Q${n(curve * L * 0.6)},${n(L * 0.7)} ${n(hw * 0.7)},${n(L * 0.62)}" stroke="#3a3a30" stroke-width="${n(w * 0.12)}" fill="none" opacity="0.35"/>`;
  // two more cracks (three in all) and the dirt at the tip
  s += `<path d="M${n(hw * 0.7)},${n(L * 0.14)} L${n(hw * 0.1)},${n(L * 0.2)} L${n(-hw * 0.2)},${n(L * 0.17)} M${n(-hw * 0.6 + curve * L * 0.5)},${n(L * 0.66)} L${n(curve * L * 0.6)},${n(L * 0.7)} L${n(hw * 0.4 + curve * L * 0.7)},${n(L * 0.64)}" stroke="${C.nailS}" stroke-width="${n(w * 0.06)}" fill="none" stroke-linejoin="bevel"/>`;
  s += `<path d="M${n(-hw * 0.45 + curve * L * 0.9)},${n(L * 0.86)} Q${n(curve * L * 1.1)},${n(L * 0.92)} ${n(hw * 0.25 + curve * L)},${n(L * 0.88)} L${n(curve * L * 1.4)},${n(L)} Q${n(-hw * 0.3 + curve * L)},${n(L * 0.96)} ${n(-hw * 0.45 + curve * L * 0.9)},${n(L * 0.86)} Z" fill="#4a3a2a" opacity="0.75"/>`;
  if ((o.packed || 0) > 0) {   // wheat kernels packed under the free edge
    const pk = clamp(o.packed);
    s += Array.from({ length: 3 }, (_, i) => { const x = lerp(-hw * 0.7, hw * 0.6, i / 2), y = L * (0.62 + jit(i * 5.3 + (o.seed || 0), 0.05)); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.17 * pk)}" ry="${n(w * 0.26 * pk)}" transform="rotate(${n(jit(i * 3.1 + (o.seed || 0), 40))} ${n(x)} ${n(y)})" fill="${S.wheat}" stroke="${S.wheatS}" stroke-width="${n(w * 0.04)}"/><path d="M${n(x)},${n(y - w * 0.18 * pk)} l0,${n(w * 0.3 * pk)}" stroke="${S.wheatS}" stroke-width="${n(w * 0.03)}"/>`; }).join("");
    s += `<path d="M${n(-hw * 0.9)},${n(L * 0.56)} Q${n(0)},${n(L * 0.74)} ${n(hw * 0.8)},${n(L * 0.56)}" stroke="${S.earth}" stroke-width="${n(w * 0.12)}" fill="none" opacity="${op(0.7 * pk)}"/>`;
  if (o.split) s += `<g transform="translate(${n(hw * 0.05)},${n(L * 0.66)}) rotate(64)"><ellipse rx="${n(w * 0.5)}" ry="${n(w * 0.85)}" fill="#3a1e0e" stroke="${INK}" stroke-width="${n(w * 0.05)}"/><path d="M0,${n(-w * 0.5)} L${n(w * 0.06)},${n(-w * 0.08)} L${n(-w * 0.04)},${n(w * 0.12)} L0,${n(w * 0.5)}" stroke="#f0d8a8" stroke-width="${n(w * 0.06)}" fill="none"/></g>`;
  }
  return s;
}
function shortNail(w, C) {
  return `<path d="M${n(-w * 0.3)},${n(-w * 0.15)} L${n(-w * 0.32)},${n(w * 0.3)} Q0,${n(w * 0.52)} ${n(w * 0.32)},${n(w * 0.3)} L${n(w * 0.3)},${n(-w * 0.15)} Q0,${n(-w * 0.28)} ${n(-w * 0.3)},${n(-w * 0.15)} Z" fill="${C.nail}" stroke="${C.nailS}" stroke-width="${n(w * 0.06)}"/><path d="M${n(-w * 0.26)},${n(w * 0.28)} Q0,${n(w * 0.46)} ${n(w * 0.26)},${n(w * 0.28)}" stroke="${C.nailL}" stroke-width="${n(w * 0.1)}" fill="none"/>`;
}
// HANDS v2 (Jonny 30 Nov: "the hands started to look weird... they were better before"): back-of-hand drawings in the
// legend-drude standard. Each finger is ONE closed, tapering outline (knuckle bulges, a rounded tip) with its own ink, so
// the fingers read as separate; the back of the hand is filled over their roots (its silhouette inked from below), so
// everything joins into one hand at the wrist. Creases are short seeded arcs at the joints, nails are small shapes; no
// long tendon stripes (the "striped glove" look). Old hands: bony knuckles, a few short tendons, age spots / mottling.
// finger(x, y, a, len, w, bend, C, o): 3 bones from the knuckle (x, y), angle a (0 = +y), bend per joint, fore =
// foreshortening of the outer two bones (< 0.45: curled under, only the first bone and its knuckle show).
function finger(x, y, a, len, w, bend, C, o = {}) {
  const segs = [0.45, 0.31, 0.24], fore = o.fore ?? 1, lw = o.lw ?? w * 0.12, kn = o.knob ?? 1, sd = o.seed || 0;
  const tucked = fore < 0.45, pts = [[x, y]], dirs = [];
  let ang = a, px = x, py = y;
  const nb = tucked ? 1 : 3;
  for (let i = 0; i < nb; i++) { ang += bend * (0.3 + i * 0.35); const L = tucked ? len * (o.tuckL || 0.36) : len * segs[i] * (i ? fore : 1); px += Math.sin(ang) * L; py += Math.cos(ang) * L; pts.push([px, py]); dirs.push(ang); }
  // half widths along the bones: knuckle bulges at the joints, slimmer between, a narrowing tip
  const hw = tucked ? [w * 0.56, w * 0.6 * kn] : [w * 0.5, w * 0.47 * kn, w * 0.43 * kn, w * 0.36];
  const mid = tucked ? [w * 0.55] : [w * 0.45, w * 0.4, w * 0.36];
  const S = [];   // samples: [x, y, ang, half width]
  for (let i = 0; i < pts.length - 1; i++) {
    const A = pts[i], B = pts[i + 1], an = dirs[i];
    S.push([A[0], A[1], i ? (dirs[i - 1] + an) / 2 : an, hw[i]]);
    S.push([lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5), an, mid[i]]);
  }
  const lastA = dirs[dirs.length - 1], E = pts[pts.length - 1]; S.push([E[0], E[1], lastA, hw[hw.length - 1]]);
  const side = (g) => S.map(([sx, sy, an, h], i) => { const wb = 1 + jit(sd + i * 3.7 + g, 0.04); return [sx + Math.cos(an) * h * g * wb, sy - Math.sin(an) * h * g * wb]; });
  const Lp = side(1), Rp = side(-1), r = hw[hw.length - 1];
  const cap = [-0.75, -0.35, 0, 0.35, 0.75].map((v) => { const q = Math.sqrt(1 - v * v); return [E[0] + Math.sin(lastA) * r * q * 0.95 + Math.cos(lastA) * r * v, E[1] + Math.cos(lastA) * r * q * 0.95 - Math.sin(lastA) * r * v]; });
  const a0 = dirs[0], r0 = hw[0], bcap = o.baseCap ? [0.75, 0.35, 0, -0.35, -0.75].map((v) => { const q = Math.sqrt(1 - v * v); return [x - Math.sin(a0) * r0 * q * 0.9 - Math.cos(a0) * r0 * v, y - Math.cos(a0) * r0 * q * 0.9 + Math.sin(a0) * r0 * v]; }) : [];
  const ring = chaikin([...Lp, ...cap.slice().reverse(), ...Rp.slice().reverse(), ...bcap.slice().reverse()], 2);
  const d = "M" + ring.map((p) => `${n(p[0])},${n(p[1])}`).join(" L") + " Z";
  let body = `<path d="${d}" fill="${C.skin}" stroke="${INK}" stroke-width="${n(lw * 100) / 100}" stroke-linejoin="round"/>`;
  // flat shade on the pinky side of the finger (cel, no gradient) + a short lit edge on the first bone
  const shade = chaikin([...S.map(([sx, sy]) => [sx, sy]), ...Rp.slice().reverse()], 1);
  body += `<path d="M${shade.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${C.skinS}" opacity="0.32"/>`;
  if (!tucked) body += `<path d="M${n(Lp[1][0] - Math.cos(dirs[0]) * w * 0.12)},${n(Lp[1][1] + Math.sin(dirs[0]) * w * 0.12)} L${n(lerp(Lp[1][0], Lp[2][0], 0.7) - Math.cos(dirs[0]) * w * 0.12)},${n(lerp(Lp[1][1], Lp[2][1], 0.7) + Math.sin(dirs[0]) * w * 0.12)}" stroke="${C.skinL}" stroke-width="${n(w * 0.12)}" stroke-linecap="round" opacity="0.55"/>`;
  // joint creases: little arcs across the back of the finger, bowed toward the tip
  const crease = (j, cnt, len0, op0) => { if (!pts[j]) return ""; const an = (dirs[j - 1] + (dirs[j] ?? dirs[j - 1])) / 2, [cx, cy] = pts[j]; let c = "";
    for (let q = 0; q < cnt; q++) { const off = (q - (cnt - 1) / 2) * w * 0.17, hl = w * len0 * (1 - Math.abs(q - (cnt - 1) / 2) * 0.18) + jit(sd + j * 5 + q, w * 0.04), ox = cx + Math.sin(an) * off, oy = cy + Math.cos(an) * off;
      c += `<path d="M${n(ox - Math.cos(an) * hl)},${n(oy + Math.sin(an) * hl)} Q${n(ox + Math.sin(an) * w * 0.12)},${n(oy + Math.cos(an) * w * 0.12)} ${n(ox + Math.cos(an) * hl)},${n(oy - Math.sin(an) * hl)}" stroke="${C.skinS}" stroke-width="${n(w * 0.075)}" fill="none" stroke-linecap="round" opacity="${op0}"/>`; }
    return c; };
  if (tucked) body += `<ellipse cx="${n(pts[1][0] + Math.sin(dirs[0]) * w * 0.18)}" cy="${n(pts[1][1] + Math.cos(dirs[0]) * w * 0.18)}" rx="${n(w * 0.46)}" ry="${n(w * 0.3)}" transform="rotate(${n(-dirs[0] * 180 / Math.PI)} ${n(pts[1][0] + Math.sin(dirs[0]) * w * 0.18)} ${n(pts[1][1] + Math.cos(dirs[0]) * w * 0.18)})" fill="${C.skinS}" opacity="0.55"/>` + crease(1, o.old ? 3 : 2, 0.26, 0.85) + `<ellipse cx="${n(pts[1][0] - Math.sin(dirs[0]) * w * 0.1)}" cy="${n(pts[1][1] - Math.cos(dirs[0]) * w * 0.1)}" rx="${n(w * 0.2)}" ry="${n(w * 0.13)}" fill="${C.skinL}" opacity="0.6"/>`;
  else body += crease(1, o.old ? 3 : 2, 0.24, 0.8) + crease(2, o.old ? 2 : 1, 0.18, 0.7);
  // the nail
  let nailSvg = "";
  const [tx, ty] = E, deg = -lastA * 180 / Math.PI;
  if (!tucked && o.long) nailSvg = `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(deg)}) translate(0,${n(-w * 0.55)})">${nail(w * o.long, w * 0.98, C, { packed: o.packed, seed: o.seed, lw, curve: o.curve, split: o.split })}</g>`;
  else if (!tucked && fore >= 0.6) {
    const nl = len * segs[2] * fore * 0.58, nw = r * 1.18, cx = lerp(pts[2][0], tx, 0.6), cy = lerp(pts[2][1], ty, 0.6);
    nailSvg = `<g transform="translate(${n(cx)},${n(cy)}) rotate(${n(deg)})"><path d="M${n(-nw * 0.5)},${n(-nl * 0.45)} L${n(-nw * 0.52)},${n(nl * 0.25)} Q${n(-nw * 0.48)},${n(nl * 0.62)} 0,${n(nl * 0.64)} Q${n(nw * 0.48)},${n(nl * 0.62)} ${n(nw * 0.52)},${n(nl * 0.25)} L${n(nw * 0.5)},${n(-nl * 0.45)} Q0,${n(-nl * 0.58)} ${n(-nw * 0.5)},${n(-nl * 0.45)} Z" fill="${C.nail}" stroke="${C.nailS}" stroke-width="${n(lw * 0.7)}"/><path d="M${n(-nw * 0.28)},${n(-nl * 0.25)} Q${n(-nw * 0.32)},${n(nl * 0.15)} ${n(-nw * 0.18)},${n(nl * 0.35)}" stroke="${C.nailL}" stroke-width="${n(nw * 0.16)}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${n(-nw * 0.4)},${n(-nl * 0.36)} Q0,${n(-nl * 0.18)} ${n(nw * 0.4)},${n(-nl * 0.36)}" stroke="${C.nailS}" stroke-width="${n(nw * 0.06)}" fill="none" opacity="0.6"/></g>`;
  }
  const reach = !tucked && o.long ? w * o.long - w * 0.55 : r;
  return { s: body + nailSvg, ink: "", top: body + nailSvg, tip: { x: tx + Math.sin(lastA) * reach, y: ty + Math.cos(lastA) * reach } };
}
// hand(x, y, k, o) at the wrist; returns { svg, tip, tips } (tip = the index nail's point, in the caller's space)
export function hand(x, y, k, o = {}) {
  const who = o.who || "strigoi", C = o.C || handColors(who, o.light), dead = who === "strigoi", kid = who === "ioana", old = dead || who === "bunica" || who === "bunicu";
  const rot = o.rot || 0, mir = o.mirror ? -1 : 1, sd = (o.seed ?? 0) + (dead ? 40 : kid ? 20 : 0);
  const sc = kid ? 0.78 : who === "bunicu" ? 1.08 : 1, fl = dead ? 1.04 : kid ? 0.9 : 1, lw = (o.lw ?? 1.6) / (k * sc), nl = dead ? (o.nail ?? 2.6) : 0, pose = o.pose || "rest";
  const base = [[-2.75, 8.4], [-0.92, 9.1], [0.92, 9.0], [2.65, 8.3]], len = [7.5, 8.5, 7.9, 6.2].map((v) => v * fl), wd = [1.75, 1.8, 1.72, 1.52].map((v) => v * (dead ? 0.8 : kid ? 1.1 : who === "bunica" ? 0.92 : 1));
  const knob = dead ? 1.16 : who === "bunica" ? 1.08 : who === "bunicu" ? 1.06 : 1;
  // per finger [splay angle, -, side bend, fore]. Round 2 (coordinator 30 Nov: "long, stiff, parallel tubes"): the fingers FAN
  // (index toward the thumb side = negative, pinky positive), each bends a little at all three joints toward the middle
  // finger (index +, pinky -), and curl shows as foreshortening (fore < 1), not as a sideways hook
  const POSE = {
    point: [[-0.1, 1, 0.3, 0.9], [-0.02, 1, 0.06, 0.4], [0.02, 1, 0.04, 0.38], [0.06, 1, 0.02, 0.36]],
    flat: [[-0.2, 1, 0.06, 1], [-0.06, 1, 0.03, 1], [0.07, 1, -0.02, 1], [0.21, 1, -0.06, 1]],
    count: [[-0.18, 1, 0.1, 1], [-0.04, 1, 0.04, 0.72], [0.07, 1, -0.02, 0.95], [0.2, 1, -0.06, 0.92]],
    reach: [[-0.28, 1, 0.14, 0.9], [-0.09, 1, 0.06, 0.88], [0.1, 1, -0.04, 0.86], [0.28, 1, -0.1, 0.84]],
    open: [[-0.34, 1, 0.1, 1], [-0.11, 1, 0.04, 1], [0.12, 1, -0.03, 1], [0.34, 1, -0.08, 1]],
    claw: [[-0.2, 1, 0.42, 0.6], [-0.06, 1, 0.34, 0.58], [0.07, 1, 0.28, 0.58], [0.2, 1, 0.22, 0.58]],
    pinch: [[-0.42, 1, 0.55, 0.62], [-0.1, 1, 0.95, 0.4], [-0.05, 1, 1, 0.36], [-0.1, 1, 1.05, 0.34]],
    fist: [[0.0, 1, 1.25, 0.28], [0.0, 1, 1.3, 0.26], [0.0, 1, 1.3, 0.26], [0.0, 1, 1.35, 0.26]],
    rest: [[-0.14, 1, 0.14, 0.86], [-0.03, 1, 0.06, 0.83], [0.08, 1, -0.02, 0.8], [0.19, 1, -0.08, 0.78]],
    grip: [[0.12, 1, 0.5, 0.42], [0.04, 1, 0.5, 0.42], [-0.04, 1, 0.5, 0.42], [-0.12, 1, 0.55, 0.42]],
    wrap: [[0.06, 1, 0.22, 0.9], [0.02, 1, 0.24, 0.92], [-0.02, 1, 0.26, 0.9], [-0.06, 1, 0.3, 0.84]],
    palm: [[-0.42, 1, 0.08, 1], [-0.15, 1, 0.04, 1], [0.12, 1, -0.02, 1], [0.4, 1, -0.06, 1]],
    rake: [[-0.46, 1, 0.3, 0.92], [-0.16, 1, 0.2, 0.92], [0.14, 1, 0.1, 0.92], [0.42, 1, 0.02, 0.92]],
  };
  const F = POSE[pose] || POSE.rest;
  // o.flex 0..1 (living hands): every joint curls a little more, a slow breath of the fingers
  const flex = o.flex || 0;
  const pw = 3.95;
  // the thumb leaves the side of the hand outward and down (negative = away from the fingers); over the fingers for a fist/grip/pinch
  const TH = { pinch: [0.18, -0.3], fist: [0.18, 0.45], point: [0.08, 0.3], flat: [-0.78, 0.05], grip: [0.02, 0.5], palm: [-1.0, 0.04], rake: [-0.95, 0.2], wrap: [0.25, 0.7], open: [-0.9, 0.08], reach: [-0.62, 0.22], claw: [-0.45, 0.6], count: [-0.7, 0.1], rest: [-0.42, 0.28] };
  const [thumbA, thumbB] = TH[pose] || TH.rest;
  const thumbOver = pose === "pinch";
  const th = finger(-pw + 0.55, 2.4, thumbA, 5.6 * fl, 2.05 * (dead ? 0.84 : kid ? 1.08 : 1), thumbB, C, { lw, long: dead ? nl * 0.45 : 0, packed: o.packed, seed: sd + 91, fore: pose === "fist" ? 0.62 : 0.95, knob, old, baseCap: 1 });
  const tw = o.twitch || [0, 0, 0, 0], NK = 0.48;   // tw: per-finger extra curl (fore drop) for living hands; NK: the strigoi nail sits ON the finger (round 2: no blade)
  const fingers = F.map(([a, , b, fo0], i) => { const fo = fo0 < 0.45 ? fo0 : Math.max(0.46, fo0 - (fo0 < 0.99 ? flex * 0.12 : 0) - (tw[i] || 0)); return finger(base[i][0], base[i][1], a + jit(sd + i + 3, 0.03) + (tw[i] || 0) * 0.15, len[i], wd[i], b + (fo < 0.99 ? flex * 0.08 : 0), C, { lw, long: dead ? nl * NK * (i === 0 ? 1.05 : 0.8) * Math.pow(Math.min(1, fo), 1.5) : 0, packed: o.packed, seed: sd + i * 13, fore: fo, tuckL: (pose === "grip" ? 0.5 : pose === "point" ? 0.33 : 0.36) - (fo < 0.45 ? (tw[i] || 0) * 0.14 : 0), curve: 0.06 + i * 0.03, split: i === 0 && o.split, knob, old }); });
  const ww = o.wrist ?? 2.5;   // half width of the wrist where the arm joins (cm)
  // the back of the hand: wrist, the thumb-side swell, a gently bumped knuckle line, the pinky edge
  const kb = base.map(([bx, by], i) => [bx, by + (dead ? 0.75 : 0.55) - (F[i][3] < 0.45 ? 0.15 : 0)]);
  const ring = chaikin([[-ww, -2.6], [-ww - 0.15, 0.4], [-pw - 0.05, 4.4], [-pw + 0.35, 7.4], [kb[0][0] - 0.85, kb[0][1] - 0.35], kb[0], [(kb[0][0] + kb[1][0]) / 2, (kb[0][1] + kb[1][1]) / 2 - 0.25], kb[1], [(kb[1][0] + kb[2][0]) / 2, (kb[1][1] + kb[2][1]) / 2 - 0.25], kb[2], [(kb[2][0] + kb[3][0]) / 2, (kb[2][1] + kb[3][1]) / 2 - 0.25], kb[3], [kb[3][0] + 0.8, kb[3][1] - 0.5], [pw - 0.3, 5.2], [ww + 0.35, 1.2], [ww, -2.6]].map(([px, py], i) => [px + jit(sd + i * 2.3, 0.06), py + jit(sd + i * 4.1, 0.06)]), 2);
  const palm = "M" + ring.map((p) => `${n(p[0])},${n(p[1])}`).join(" L");
  let h = `<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="${n(lw * 200) / 100}" stroke-linejoin="round"/>`;   // the silhouette ink, under everything
  if (!thumbOver && !o.thumbBehind) h += th.s;
  // fingers back to front: from the pinky (far) to the index (near the thumb)
  h += fingers.slice().reverse().map((f) => f.s).join("");
  h += `<path d="${palm} Z" fill="${C.skin}"/>`;
  // planes: the pinky-side shadow, a lit swell over the index knuckle, the knuckle bumps
  h += `<path d="M1.4,-1.2 C2.8,2.4 ${pw - 0.5},5.2 ${pw - 0.7},8.2 Q2.7,9.2 1.6,9.1 C2.4,5.8 2.2,2.6 1.4,-1.2 Z" fill="${C.skinS}" opacity="0.38"/>`;
  h += `<path d="M-2.4,0.6 Q-3.2,4 -2.6,7.2" stroke="${C.skinL}" stroke-width="0.5" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  h += kb.map(([bx, by], i) => {
    const bump = old ? 0.62 : kid ? 0.42 : 0.52;
    let q = `<ellipse cx="${n(bx - 0.1)}" cy="${n(by - 0.45)}" rx="${n(bump)}" ry="${n(bump * 0.7)}" fill="${C.skinL}" opacity="${dead ? 0.75 : 0.55}"/>`;
    if (kid) q += `<circle cx="${n(bx + 0.55)}" cy="${n(by - 0.1)}" r="0.16" fill="${C.skinS}" opacity="0.7"/>`;   // a child's knuckle dimples
    else q += `<path d="M${n(bx - bump)},${n(by - 0.1)} Q${n(bx)},${n(by + 0.35)} ${n(bx + bump)},${n(by - 0.1)}" stroke="${C.skinS}" stroke-width="0.2" fill="none" opacity="0.75" stroke-linecap="round"/>`;
    if (old) q += `<path d="M${n(bx - 0.05 + jit(sd + i, 0.1))},${n(by - 1.1)} Q${n(bx - 0.25)},${n(by - 2.4)} ${n(bx * 0.55 + jit(sd + i * 3, 0.2))},${n(by - 3.6)}" stroke="${C.skinS}" stroke-width="0.26" fill="none" opacity="${dead ? 0.5 : 0.35}" stroke-linecap="round"/>`;   // a short tendon from each knuckle, fading
    return q;
  }).join("");
  if (who === "bunica" || who === "bunicu") {   // a vein, a few age spots, the soft wrinkles at the wrist
    h += `<path d="M-0.6,-1.6 Q0.4,1.2 -0.4,3.2 T0.6,6.4" stroke="${C.vein}" stroke-width="0.24" fill="none" opacity="0.45" stroke-linecap="round"/>`;
    h += [0, 1, 2, 3].map((i) => cut(-1.8 + hash(sd + i * 3.3) * 3.6, 1.6 + hash(sd + i * 5.1) * 4.4, 0.32 + hash(sd + i) * 0.25, 0.22 + hash(sd + i * 2) * 0.15, sd + 300 + i, C.skinS, `opacity="0.45"`, 7, 0.2)).join("");
  }
  if (dead) {   // grey mottling, the dark hollows between the bones, a split at one knuckle
    h += [0, 1, 2].map((i) => cut(-2 + hash(sd + i * 3.3) * 4, 1 + hash(sd + i * 5.1) * 5, 0.7 + hash(sd + i) * 0.5, 0.45 + hash(sd + i * 2) * 0.3, sd + 310 + i, C.skinS, `opacity="0.18"`, 9, 0.2)).join("");
    h += `<path d="M${n(kb[1][0] - 0.3)},${n(kb[1][1] - 0.7)} l0.25,0.35 l-0.15,0.3" stroke="${C.nailS}" stroke-width="0.14" fill="none" opacity="0.8"/>`;
  }
  if (old) h += [0, 1, 2].map((i) => `<path d="M${n(-ww * 0.8 + i * ww * 0.5)},${n(-1.4 + i * 0.2)} q${n(ww * 0.25)},0.3 ${n(ww * 0.5)},0" stroke="${C.skinS}" stroke-width="0.18" fill="none" opacity="0.5"/>`).join("");
  if (thumbOver) h += th.s;
  if (o.hold) h += o.hold;
  const kk = k * sc, tr = `translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${n(mir * kk * 1000) / 1000},${n(kk * 1000) / 1000})`;
  const a = rot * Math.PI / 180, toW = (q) => ({ x: x + (mir * q.x * Math.cos(a) - q.y * Math.sin(a)) * kk, y: y + (mir * q.x * Math.sin(a) + q.y * Math.cos(a)) * kk });
  return { svg: `<g transform="${tr}">${h}</g>`, tip: toW(fingers[0].tip), tips: fingers.map((f) => toW(f.tip)), thumb: toW(th.tip), thumbSvg: o.thumbBehind ? `<g transform="${tr}">${th.s}</g>` : "" };
}
// an arm ending in a hand, turned to the forearm (pts in the caller's space; k = px per cm of the hand)
export function limbHand(pts, k, o = {}) {
  const e = pts[pts.length - 1], b = pts[pts.length - 2], rot = Math.atan2(e[1] - b[1], e[0] - b[0]) * 180 / Math.PI - 90 + (o.hand?.twist || 0);
  const a = arm(pts, o), hd = hand(e[0], e[1], k, { wrist: (o.w ? o.w[o.w.length - 1] : 2.2) / k * 1.05, ...o.hand, rot });
  return { svg: a + hd.svg, tip: hd.tip, tips: hd.tips };
}
// millet / wheat kernels
export function grains(list, o = {}) {
  const f = o.light || ((c) => c), lw = o.lw ?? 0.8;
  return list.map((g, i) => {
    const r = g.r, kind = g.kind || "millet";
    if (kind === "millet") return `<circle cx="${n(g.x)}" cy="${n(g.y)}" r="${n(r)}" fill="${f(S.millet)}" stroke="${f(S.milletS)}" stroke-width="${n(lw)}"/><circle cx="${n(g.x - r * 0.3)}" cy="${n(g.y - r * 0.32)}" r="${n(r * 0.36)}" fill="${f(S.milletL)}" opacity="0.9"/>` + (r > 5 ? `<path d="M${n(g.x + r * 0.1)},${n(g.y + r * 0.2)} q${n(r * 0.3)},${n(r * 0.2)} ${n(r * 0.5)},${n(-r * 0.2)}" stroke="${f(S.milletS)}" stroke-width="${n(r * 0.12)}" fill="none" opacity="0.7"/>` : "");
    if (kind === "raisin") return `<ellipse cx="${n(g.x)}" cy="${n(g.y)}" rx="${n(r * 1.1)}" ry="${n(r * 0.8)}" transform="rotate(${n(g.rot || 0)} ${n(g.x)} ${n(g.y)})" fill="${f(S.raisin)}" stroke="#12080a" stroke-width="${n(lw)}"/><path d="M${n(g.x - r * 0.5)},${n(g.y - r * 0.1)} q${n(r * 0.5)},${n(-r * 0.4)} ${n(r * 0.9)},${n(r * 0.1)}" stroke="#7a4050" stroke-width="${n(r * 0.18)}" fill="none"/>`;
    if (kind === "sugar") return `<circle cx="${n(g.x)}" cy="${n(g.y)}" r="${n(r)}" fill="${f(S.sugar)}" opacity="${op(g.a ?? 0.8)}"/>`;
    // wheat: an oval kernel with the crease
    return `<g transform="translate(${n(g.x)},${n(g.y)}) rotate(${n(g.rot || 0)})"><ellipse rx="${n(r * 0.62)}" ry="${n(r)}" fill="${f(S.wheat)}" stroke="${f(S.wheatS)}" stroke-width="${n(lw)}"/><path d="M0,${n(-r * 0.8)} Q${n(r * 0.18)},0 0,${n(r * 0.8)}" stroke="${f(S.wheatS)}" stroke-width="${n(Math.max(0.4, r * 0.12))}" fill="none"/><ellipse cx="${n(-r * 0.22)}" cy="${n(-r * 0.3)}" rx="${n(r * 0.16)}" ry="${n(r * 0.36)}" fill="${f(S.wheatL)}" opacity="0.85"/></g>`;
  }).join("");
}
// a seeded scatter of kernels in a box (x0..x1, y0..y1), density cnt
function scatter(x0, x1, y0, y1, cnt, seed, r, kinds = ["millet"], o = {}) {
  return Array.from({ length: cnt }, (_, i) => ({ x: lerp(x0, x1, hash(seed + i * 1.37)), y: lerp(y0, y1, hash(seed + i * 2.71)), r: r * (0.75 + hash(seed + i * 3.3) * 0.5), rot: hash(seed + i * 4.4) * 360, kind: kinds[Math.floor(hash(seed + i * 5.9) * kinds.length)] }));
}

// ================================================================ GRANDMA: one head, alive (dead 0) and strigoi (dead 1)
// Alive: warm skin, rosy cheeks, warm brown eyes, red flowered headscarf (batic) tied under the chin, grey hair at the
// parting. Dead: the SAME lines (nose with the bump, mole on her right cheek, brows, smile lines, scarf shape and knot),
// grey-blue skin, hollow cheeks, sunken sockets, milky pale eyes with pinprick pupils, black burial scarf, the thin smile.
const BUNICA = { skin: "#efc6a6", skinS: "#d39f80", skinL: "#fbe2cc", blush: "#e8867a", lip: "#a8534e", iris: "#6a4428", irisD: "#3a2414",
  hair: "#e9e4dc", hairS: "#b8b0a4", scarf: "#a8232c", scarfS: "#76141c", scarfL: "#d84850", rose: "#f4d6c0", roseS: "#e89a8a", leaf: "#4d7a3e", mole: "#6a3e2e",
  blouse: "#f4efe4", blouseS: "#d8cfbe", vest: "#2a2630", vestS: "#16141a", skirt: "#262230", apron: "#1d1b22", apronS: "#9a2028", stitch: "#a8232c" };
const DEADC = { skin: "#a8b5ba", skinS: "#6e7f8a", skinL: "#d2dde0", blush: "#7a8a9a", lip: "#5d6878", iris: "#cdd6d4", irisD: "#8a9a9e",
  hair: "#9aa0a6", hairS: "#6a7078", scarf: "#1a1920", scarfS: "#060609", scarfL: "#4a4858", rose: "#22212a", roseS: "#1a1920", leaf: "#1a1a20", mole: "#3e4650",
  blouse: "#3a3846", blouseS: "#1e1d26", vest: "#26242e", vestS: "#121118", skirt: "#2c2a36", apron: "#1e1c26", apronS: "#3a3846", stitch: "#4a4656" };
export const bunicaColors = (dead = 0, f = (c) => c) => { const o = {}; for (const k in BUNICA) o[k] = f(mix(BUNICA[k], DEADC[k], clamp(dead))); return o; };
// a little flowered pattern for the alive scarf (roses + leaves), clipped to a region path
function rosePattern(id, C, sc = 1) {
  const r = 2.2 * sc;
  return `<pattern id="${id}" width="${n(9 * sc)}" height="${n(9 * sc)}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="${n(9 * sc)}" height="${n(9 * sc)}" fill="${C.scarf}"/>` +
    [[2.2, 2.4], [6.8, 6.8]].map(([x, y], j) => `<path d="M${n(x * sc - r * 1.6)},${n(y * sc + r * 0.6)} q${n(r)},${n(-r * 1.2)} ${n(r * 1.4)},${n(-r * 0.3)} M${n(x * sc + r * 1.6)},${n(y * sc + r * 0.5)} q${n(-r)},${n(-r * 1.1)} ${n(-r * 1.4)},${n(-r * 0.2)}" stroke="${C.leaf}" stroke-width="${n(r * 0.42)}" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${n(x * sc)}" cy="${n(y * sc)}" r="${n(r)}" fill="${C.rose}"/><path d="M${n(x * sc - r * 0.55)},${n(y * sc)} a${n(r * 0.55)},${n(r * 0.55)} 0 1 1 ${n(r * 0.55)},${n(r * 0.5)}" stroke="${C.roseS}" stroke-width="${n(r * 0.25)}" fill="none"/><circle cx="${n(x * sc + (j ? -2.6 : 2.6) * sc)}" cy="${n(y * sc + 2.8 * sc)}" r="${n(r * 0.3)}" fill="#f2c84a"/>`).join("") + `</pattern>`;
}
function clothPattern(id, C, sc = 1) {
  const w = 4 * sc;
  return `<pattern id="${id}" width="${n(w)}" height="${n(w)}" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="${n(w)}" height="${n(w)}" fill="${C.scarf}"/><path d="M${n(w / 2)},${n(w * 0.15)} L${n(w * 0.85)},${n(w / 2)} L${n(w / 2)},${n(w * 0.85)} L${n(w * 0.15)},${n(w / 2)} Z" fill="none" stroke="${C.scarfL}" stroke-width="${n(0.18 * sc)}" opacity="0.55"/><circle cx="0" cy="0" r="${n(0.3 * sc)}" fill="${C.scarfL}" opacity="0.5"/></pattern>`;
}
// her small silver cross on a black cord (alive and dead: a same-face anchor)
function silverCross(x, y, k = 1, lw = 0.5, kx = 0) {
  return `<path d="M${n(kx - 8.4)},${n(12.8)} Q${n(x - 2)},${n(y - 3)} ${n(x)},${n(y - 1.6)} Q${n(x + 2)},${n(y - 3)} ${n(kx - 1.6)},${n(16.6)}" stroke="#141216" stroke-width="${n(0.3 * k)}" fill="none"/>` +
    `<path d="M${n(x - 0.4 * k)},${n(y - 1.7 * k)} h${n(0.8 * k)} v${n(1.1 * k)} h${n(1.0 * k)} v${n(0.8 * k)} h${n(-1.0 * k)} v${n(2.2 * k)} h${n(-0.8 * k)} v${n(-2.2 * k)} h${n(-1.0 * k)} v${n(-0.8 * k)} h${n(1.0 * k)} Z" fill="#d6dae2" stroke="${INK}" stroke-width="${n(lw * 0.5)}"/><circle cx="${n(x - 0.1 * k)}" cy="${n(y - 1.2 * k)}" r="${n(0.18 * k)}" fill="#fff"/>`;
}
export function bunicaHead(st = {}, Cin) {
  const dead = clamp(st.dead || 0), C = Cin || bunicaColors(dead), fx = st.fx ?? 0, ex = fx * 2, t = st.t || 0;
  const pid = uid("bp"), lw = st.lw ?? 0.6;
  let s = "";
  s += `<defs>${dead < 0.5 ? rosePattern(pid, C, 0.62) : clothPattern(pid, C, 1)}</defs>`;
  const sf = `url(#${pid})`;
  // scarf back: the whole head shape + the hang below the knot
  s += `<path d="M${n(-14.6 + ex * 0.2)},7 C${n(-16.4 + ex * 0.2)},-9 -10,-20 ${n(ex * 0.3)},-20.4 C10,-20 ${n(16.4 + ex * 0.2)},-9 ${n(14.6 + ex * 0.2)},7 Q12,14 6,15.6 L-6,15.6 Q-12,14 ${n(-14.6 + ex * 0.2)},7 Z" fill="${sf}" ${ik(lw)}/>`;
  // face
  const face = headPath(ex * 0.2, 0.8, 9.5, 12.2, fx * 0.35, 1.0);
  s += `<path d="${face}" fill="${C.skin}" ${ik(lw)}/>`;
  const fid = uid("bf");
  s += `<clipPath id="${fid}"><path d="${face}"/></clipPath><g clip-path="url(#${fid})">`;
  s += `<path d="M${n(-10 + ex)},${n(9)} Q${n(ex)},${n(15)} ${n(10 + ex)},${n(9)} L${n(10 + ex)},16 L${n(-10 + ex)},16 Z" fill="${C.skinS}" opacity="0.35"/>`;
  if (dead > 0) {   // hollow cheeks, sunken sockets, a cold shadow down one side
    s += [-1, 1].map((g) => `<path d="M${n(ex + g * 8.6)},${n(3.2)} Q${n(ex + g * 7.4)},${n(9)} ${n(ex + g * 4.4)},${n(10.6)} Q${n(ex + g * 7.8)},${n(6.4)} ${n(ex + g * 8.6)},${n(3.2)} Z" fill="${C.skinS}" opacity="${op(0.75 * dead)}"/>`).join("");
    s += [-1, 1].map((g) => `<ellipse cx="${n(ex + g * 4.2)}" cy="1.0" rx="3.7" ry="3.1" fill="#2e3a4a" opacity="${op(0.5 * dead)}" filter="url(#sbh)"/><ellipse cx="${n(ex + g * 4.2)}" cy="0.6" rx="3.3" ry="2.7" fill="#3d4753" opacity="${op(0.35 * dead)}"/>`).join("");
    const ul = uid("bul");   // underlit from the doorway / the candle below: a darker brow, a lighter chin
    s += `<defs><linearGradient id="${ul}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stop-color="#141a26" stop-opacity="${op(0.42 * dead)}"/><stop offset="0.5" stop-color="#141a26" stop-opacity="0"/><stop offset="0.85" stop-color="#e4eef2" stop-opacity="${op(0.22 * dead)}"/></linearGradient></defs><rect x="-12" y="-12" width="24" height="28" fill="url(#${ul})"/>`;
    s += `<ellipse cx="${n(-9 + ex * 0.2)}" cy="3" rx="4" ry="14" fill="#34467f" opacity="${op(0.35 * dead)}" filter="url(#sbh2)"/>`;
  }
  s += `</g>`;
  // the hair at the parting, under the scarf edge
  s += `<path d="M${n(-8.6 + ex * 0.3)},-4.4 Q${n(-6 + ex * 0.3)},-8.2 ${n(ex * 0.3)},-8.2 Q${n(6 + ex * 0.3)},-8.2 ${n(8.6 + ex * 0.3)},-4.4 Q${n(5 + ex * 0.3)},-6.2 ${n(ex * 0.3)},-6 Q${n(-5 + ex * 0.3)},-6.2 ${n(-8.6 + ex * 0.3)},-4.4 Z" fill="${C.hair}" ${ik(lw * 0.8)}/>`;
  s += `<path d="M${n(ex * 0.3)},-8.1 L${n(ex * 0.3)},-6.2 M${n(-3 + ex * 0.3)},-7.6 Q${n(-5.4 + ex * 0.3)},-6.6 ${n(-7 + ex * 0.3)},-5 M${n(3 + ex * 0.3)},-7.6 Q${n(5.4 + ex * 0.3)},-6.6 ${n(7 + ex * 0.3)},-5" stroke="${C.hairS}" stroke-width="0.4" fill="none"/>`;
  // the scarf brim over the forehead + temples (drawn over the face edge)
  s += `<path d="M${n(-10.2 + ex * 0.2)},4 C${n(-11.2 + ex * 0.2)},-5 ${n(-7.4 + ex * 0.3)},-9.4 ${n(ex * 0.3)},-9.6 C${n(7.4 + ex * 0.3)},-9.4 ${n(11.2 + ex * 0.2)},-5 ${n(10.2 + ex * 0.2)},4 L${n(13.8 + ex * 0.2)},6 C${n(15.6 + ex * 0.2)},-9 9,-19.2 ${n(ex * 0.3)},-19.4 C-9,-19.2 ${n(-15.6 + ex * 0.2)},-9 ${n(-13.8 + ex * 0.2)},6 Z" fill="${sf}" ${ik(lw)}/>`;
  s += `<path d="M${n(-9.6 + ex * 0.2)},2 C${n(-10.4 + ex * 0.2)},-5 ${n(-7 + ex * 0.3)},-8.6 ${n(ex * 0.3)},-8.8 C${n(7 + ex * 0.3)},-8.6 ${n(10.4 + ex * 0.2)},-5 ${n(9.6 + ex * 0.2)},2" stroke="${C.scarfS}" stroke-width="0.9" fill="none" opacity="0.7"/>`;
  s += `<path d="M-6,-16.6 Q${n(ex * 0.3)},-18.6 6,-16.6 M-9.6,-13 Q-6,-15 -3,-15.4" stroke="${C.scarfL}" stroke-width="0.7" fill="none" opacity="${dead > 0.5 ? 0.4 : 0.3}" stroke-linecap="round"/>`;
  s += `<path d="M${n(-12.6 + ex * 0.2)},-2 Q${n(-11.8 + ex * 0.2)},3 ${n(-12.8 + ex * 0.2)},6.6 M${n(12.6 + ex * 0.2)},-2 Q${n(11.8 + ex * 0.2)},3 ${n(12.8 + ex * 0.2)},6.6" stroke="${C.scarfS}" stroke-width="0.6" fill="none" opacity="0.8"/>`;
  if (dead > 0.5) s += strands({ x0: -9 + ex * 0.3, x1: -6.4 + ex * 0.3, y0: -5, len: 7, cnt: 3, seed: 31, t, sway: 0.4, col: C.hair, w: 0.32 }) + strands({ x0: 7 + ex * 0.3, x1: 8.4 + ex * 0.3, y0: -4.6, len: 5, cnt: 2, seed: 37, t, sway: 0.4, col: C.hair, w: 0.3 });
  // the knot under the chin + the two ends
  s += `<path d="M${n(-10.4 + ex * 0.2)},6 Q${n(-8 + ex * 0.6)},14.6 ${n(-1.6 + ex * 0.8)},14.8 L${n(1.6 + ex * 0.8)},14.8 Q${n(8 + ex * 0.6)},14.6 ${n(10.4 + ex * 0.2)},6 L${n(12.8 + ex * 0.2)},7.4 Q${n(10 + ex * 0.6)},17.4 ${n(1.6 + ex * 0.8)},17.8 L${n(-1.6 + ex * 0.8)},17.8 Q${n(-10 + ex * 0.6)},17.4 ${n(-12.8 + ex * 0.2)},7.4 Z" fill="${sf}" ${ik(lw)}/>`;
  const kx = ex * 0.8;
  s += `<path d="M${n(kx - 0.8)},17.6 L${n(kx - 5.4)},25.6 L${n(kx - 1.6)},24.6 L${n(kx + 0.6)},18 Z M${n(kx + 0.6)},17.6 L${n(kx + 3.6)},26.4 L${n(kx + 6)},23.8 L${n(kx + 1.8)},17.4 Z" fill="${sf}" ${ik(lw)}/>`;
  s += `<ellipse cx="${n(kx)}" cy="16.6" rx="2.4" ry="2" fill="${sf}" ${ik(lw)}/><path d="M${n(kx - 1.4)},16 q1.4,-1 2.8,0" stroke="${C.scarfS}" stroke-width="0.5" fill="none"/>`;
  s += silverCross(kx - 4.6, 20.4, 1, lw, kx);
  if (dead > 0.5) s += [[-4.4, 24], [-2.6, 24.6], [4, 25.4]].map(([dx, dy]) => `<path d="M${n(kx + dx)},${n(dy)} l${n(jit(dx, 0.4))},1.4" stroke="${C.scarfL}" stroke-width="0.25"/>`).join("") + cut(kx - 3, 22.4, 1.4, 0.8, 7, S.earth, `opacity="0.7"`);
  // eyes
  const lk = (st.look ?? 0) + (st.still ? 0 : 0.1 * drift(t, 17, 0.17)), lky = st.lookY ?? 0, blink = clamp(Math.max(st.blink || 0, st.still ? 0 : dead < 0.5 ? blinkAt(t, 13, 3.9) : 0.85 * blinkAt(t * 0.5, 29, 4.5)));
  const smileEyes = dead < 0.5 && (st.smile ?? 0) > 0.6;
  if (smileEyes) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.3)},${n(1.6)} Q${n(ex + g * 4.2)},${n(-1.2)} ${n(ex + g * 4.2 + 2.3)},${n(1.6)}" stroke="${INK}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`).join("");
  else {
    const open = (1 - blink) * lerp(st.soft ? 0.62 : 0.9, 0.6, dead);
    const eo = (g) => ({ open, look: lk, lookY: lky - 0.35 * dead, side: g, lash: 0, iris: C.iris, irisD: C.irisD, pupil: lerp(0.5, 0.1, dead), irisK: lerp(1, 1.12, dead), white: mix("#f6f0e6", "#dfe4e0", dead), lid: mix(INK, "#0c0d12", dead), under: mix("#c08a70", "#4a5462", dead), ring: lerp(0.2, 0.12, dead), ringOp: lerp(1, 0.6, dead), glint: lerp(1, 0, dead), glintK: lerp(1, 0.6, dead), pupilCol: mix("#0b0810", "#1a1e24", dead) });
    s += bigEye(ex - 4.2, 1.2, 2.25, eo(-1)) + bigEye(ex + 4.2, 1.2, 2.25, eo(1));
    if (dead > 0.5 && open > 0.2) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.4)},${n(1.6)} Q${n(ex + g * 4.2)},${n(-1.1)} ${n(ex + g * 4.2 + 2.4)},${n(1.4)}" stroke="#0c0d12" stroke-width="0.55" fill="none" stroke-linecap="round"/>` +
      `<path d="M${n(ex + g * 4.2 - 2.1)},${n(2.5)} Q${n(ex + g * 4.2)},${n(1.6)} ${n(ex + g * 4.2 + 2.1)},${n(2.5)}" stroke="${C.skinS}" stroke-width="0.5" fill="none" stroke-linecap="round"/>` +
      [0, 1, 2].map((i) => `<path d="M${n(ex + g * 6.9)},${n(1.4 + i * 0.9)} q${n(g * 0.9)},${n(-0.2 - i * 0.15)} ${n(g * 1.6)},${n(-0.8 - i * 0.2)}" stroke="${C.skinS}" stroke-width="0.32" fill="none" stroke-linecap="round"/>`).join("")).join("");
    // the lids sit heavy, a crease above each eye (her eyes, both lives)
    s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.4)},${n(-1.4)} Q${n(ex + g * 4.2)},${n(-2.9)} ${n(ex + g * 4.2 + 2.4)},${n(-1.2)}" stroke="${C.skinS}" stroke-width="0.5" fill="none" opacity="0.9"/>`).join("");
    if (dead > 0.5) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 1.8)},${n(3.6)} Q${n(ex + g * 4.2)},${n(4.5)} ${n(ex + g * 4.2 + 1.9)},${n(3.4)}" stroke="#d0dce0" stroke-width="0.3" fill="none" opacity="0.7"/>`).join("");
  }
  // brows (thin, grey, the left one a little higher: hers)
  s += brow(ex - 4.3, -3.2, 2.5, 0.3, dead * 0.2, -1, C.hairS, 0.75) + brow(ex + 4.3, -3.0, 2.5, 0, dead * 0.2, 1, C.hairS, 0.75);
  // crow's feet, nose with the bump, nostril, smile lines
  s += `<path d="M${n(ex - 7)},${n(1.6)} l-1.4,0.5 M${n(ex - 7)},${n(2.6)} l-1.2,1.1 M${n(ex + 7)},${n(1.6)} l1.4,0.5 M${n(ex + 7)},${n(2.6)} l1.2,1.1" stroke="${C.skinS}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex - 0.2)},${n(1.6)} Q${n(ex + 0.9 + fx * 0.6)},${n(3)} ${n(ex + 0.6 + fx * 0.8)},${n(4.2)} Q${n(ex + 1.6 + fx)},${n(5.6)} ${n(ex + 0.6)},${n(6.4)} Q${n(ex - 0.6)},${n(6.8)} ${n(ex - 1.6)},${n(6.2)}" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex - 5.2)},${n(5.4)} Q${n(ex - 4.8)},${n(8.2)} ${n(ex - 3.8)},${n(9.6)} M${n(ex + 5.2)},${n(5.4)} Q${n(ex + 4.8)},${n(8.2)} ${n(ex + 3.8)},${n(9.6)}" stroke="${C.skinS}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(ex - 6.4)}" cy="5.4" rx="2.4" ry="1.5" fill="${C.blush}" opacity="${op(0.45 * (1 - dead))}"/><ellipse cx="${n(ex + 6.4)}" cy="5.4" rx="2.4" ry="1.5" fill="${C.blush}" opacity="${op(0.45 * (1 - dead))}"/>`;
  s += `<circle cx="${n(ex - 5.8)}" cy="${n(6.9)}" r="0.72" fill="${C.mole}" opacity="0.92"/>`;
  s += `<path d="M${n(ex - 2.4)},${n(12.2)} Q${n(ex)},${n(13.1)} ${n(ex + 2.4)},${n(12.2)}" stroke="${C.skinS}" stroke-width="0.4" fill="none" opacity="0.7"/>`;
  // mouth
  const talk = clamp(st.talk || 0) || ((st.count || 0) > 0 ? (0.2 + 0.25 * Math.abs(Math.sin(t * 7))) * st.count : 0);
  const mk = talk > 0.12 ? "talk" : dead > 0.5 ? "thin" : (st.smile ?? 0.6) > 0.3 ? "smile" : "flat";
  s += mouth(ex, 9, dead > 0.5 ? 2.9 : 2.4, mk, { open: talk, lip: C.lip, inner: dead > 0.5 ? "#1c1c26" : "#6a2a30", t });
  return s;
}
// the same head in profile, facing right (+x). Head centre 0,0; the nose tip at about x 12.
export function bunicaProfile(st = {}, Cin) {
  const dead = clamp(st.dead ?? 1), C = Cin || bunicaColors(dead), t = st.t || 0, lw = st.lw ?? 0.6, lky = st.lookY ?? 0.6;
  const pid = uid("bpp");
  let s = `<defs>${dead < 0.5 ? rosePattern(pid, C, 0.62) : clothPattern(pid, C, 1)}</defs>`;
  const sf = `url(#${pid})`;
  // scarf: crown, back of the head, the cloth falling down the nape and back
  s += `<path d="M6.6,-9.4 C5.6,-16 0,-20.6 -6,-20 C-13.6,-19.2 -16.6,-11 -15.4,-3 C-14.6,4 -15.8,12 -18.4,22 L-10,24 C-8,18 -4,16 1.6,15.4 L3.4,13.6 C1.6,9 0.6,4 1.2,-1.4 C1.8,-5 3.8,-8.4 6.6,-9.4 Z" fill="${sf}" ${ik(lw)}/>`;
  s += Array.from({ length: 9 }, (_, i) => `<path d="M${n(-18.2 + i * 0.95)},${n(22.2 + i * 0.2)} l${n(-0.3 + jit(i, 0.3))},${n(2 + hash(i) * 1.2)}" stroke="${sf === C.scarf ? C.scarfS : C.scarfS}" stroke-width="0.3"/>`).join("");
  s += `<path d="M-6,-18.6 C-12,-17.6 -14.4,-10 -13.6,-3 M-12.6,4 C-13,10 -14.6,15 -16.4,21" stroke="${C.scarfL}" stroke-width="0.9" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M-3,-14 C-7,-12 -9,-6 -9.6,0 M-8,8 Q-10,14 -12.4,20" stroke="${C.scarfS}" stroke-width="0.7" fill="none" opacity="0.8"/>`;
  // face in profile: forehead, brow ridge, socket, the nose with its bump, lips, chin, jaw
  const prof = `M6.4,-9.2 C8,-7.6 8.8,-5 9.0,-2.4 Q9.3,-1.2 8.7,-0.2 Q8.5,0.6 9.0,1.2 Q10.4,2.6 10.9,3.6 Q11.6,5.0 12.2,6.2 Q12.4,7.0 11.4,7.2 Q10.4,7.3 9.8,7.4 Q9.9,8.2 10.0,8.8 Q9.6,9.4 9.2,9.5 Q9.7,10.0 9.6,10.6 Q9.2,11.2 8.6,11.4 Q9.3,12.6 9.0,13.6 Q8.2,15.0 6.4,15.0 Q4.4,14.8 3.0,13.4 C1.4,9 0.6,4 1.2,-1.4 C1.8,-5 3.8,-8.2 6.4,-9.2 Z`;
  s += `<path d="${prof}" fill="${C.skin}" ${ik(lw)}/>`;
  const cid = uid("bpc");
  s += `<clipPath id="${cid}"><path d="${prof}"/></clipPath><g clip-path="url(#${cid})">`;
  s += `<path d="M1,-2 C3,3 3.6,9 3,15 L-2,15 L-2,-2 Z" fill="${C.skinS}" opacity="0.5"/>`;   // the side of the face away from the light
  if (dead > 0) s += `<path d="M3.4,4.6 Q6.6,6.8 8.4,11.6 Q5.2,10.6 3.6,9.4 Z" fill="${C.skinS}" opacity="${op(0.8 * dead)}"/><ellipse cx="6.8" cy="0.2" rx="2.8" ry="2.4" fill="#2e3a4a" opacity="${op(0.6 * dead)}" filter="url(#sbh)"/>`;
  s += `<path d="M9.2,-6 Q9.6,-2 9.3,-1" stroke="${C.skinL}" stroke-width="0.8" fill="none" opacity="0.8" stroke-linecap="round"/><path d="M10.6,3 Q11.6,4.8 12.0,6" stroke="${C.skinL}" stroke-width="0.6" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `</g>`;
  // hair at the brim, the scarf brim over the forehead
  s += `<path d="M6.4,-9.2 Q4.4,-8.8 3.4,-7.4 Q5,-7.4 6.9,-8.4 Z" fill="${C.hair}" ${ik(lw * 0.7)}/>`;
  s += `<path d="M7.2,-9.6 C5.6,-11.2 3.2,-8.6 1.8,-4.6 C0.6,-1 0.8,4 1.8,9 C2.4,11.4 3.2,13 3.6,13.8 L1.2,15.4 C-0.4,10 -1.2,3 -0.4,-2.6 C0.4,-7.6 3,-11 6,-11.6 Z" fill="${sf}" ${ik(lw)}/>`;
  if (dead > 0.5) s += strands({ x0: 2.6, x1: 3.6, y0: -6, len: 6, cnt: 2, seed: 41, t, sway: 0.4, col: C.hair, w: 0.3, lean: 0.25 });
  s += `<path d="M6.2,-10.8 C3.4,-9.4 1.6,-5 0.6,-1 C-0.2,4 0.4,9 1.6,13.4" stroke="${dead > 0.5 ? C.scarfL : "#f2c84a"}" stroke-width="0.35" fill="none" stroke-dasharray="0.7 0.5" opacity="0.8"/>`;
  s += `<path d="M2.4,13.2 Q4.6,15.6 7.4,15.4 L7.6,17.6 Q4,18.4 1.6,16.4 Z" fill="${sf}" ${ik(lw)}/><ellipse cx="6.4" cy="16.8" rx="2" ry="1.6" fill="${sf}" ${ik(lw)}/><path d="M6.2,18 L4.4,25 L6.8,24.4 L7.4,18.2 Z M7.2,17.8 L10,24.6 L11.6,22.6 L8.2,17.4 Z" fill="${sf}" ${ik(lw)}/>`;
  // eye (side view): heavy lid, the iris shows as a pale crescent looking down at the grain
  const ex = 7.0, ey = 0.6, open = (1 - clamp(st.blink || 0)) * lerp(1, 1.25, dead);
  if (open > 0.15) {
    // the dead eye: wider, a pale milky iris, a pinpoint pupil, no glint; irisX < 0 slides it back toward the door
    const eid = uid("bpe"), sh = `M${n(ex - 1.4)},${n(ey + 0.1)} Q${n(ex)},${n(ey - 1.3 * open)} ${n(ex + 1.5)},${n(ey + 0.3)} Q${n(ex + 0.1)},${n(ey + 1.0 * open)} ${n(ex - 1.4)},${n(ey + 0.1)} Z`;
    const icx = ex + (st.irisX ?? 0.7), icy = ey + lky * (dead > 0.5 ? 0.22 : 0.4), icol = dead > 0.5 ? "#c9d3d6" : C.iris;
    s += `<clipPath id="${eid}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${mix("#f6f0e6", "#e8ecea", dead)}"/><g clip-path="url(#${eid})"><circle cx="${n(icx)}" cy="${n(icy)}" r="${n(lerp(1.0, 0.95, dead))}" fill="${icol}"/><circle cx="${n(icx)}" cy="${n(icy)}" r="${n(lerp(1.0, 0.95, dead))}" fill="none" stroke="${dead > 0.5 ? "#5d6b73" : C.irisD}" stroke-width="0.22"/><circle cx="${n(icx + 0.15)}" cy="${n(icy)}" r="${n(lerp(0.45, 0.12, dead))}" fill="${mix("#0b0810", "#1a1e24", dead)}"/>${dead > 0.5 ? "" : `<circle cx="${n(icx + 0.4)}" cy="${n(icy - 0.3)}" r="0.18" fill="#fff" opacity="0.9"/>`}</g>`;
    s += `<path d="M${n(ex - 1.6)},${n(ey)} Q${n(ex)},${n(ey - 1.5 * open)} ${n(ex + 1.6)},${n(ey + 0.3)}" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/><path d="M${n(ex - 1.2)},${n(ey - 1.6)} Q${n(ex + 0.2)},${n(ey - 2.4)} ${n(ex + 1.4)},${n(ey - 1)}" stroke="${C.skinS}" stroke-width="0.4" fill="none"/>`;
  } else s += `<path d="M${n(ex - 1.5)},${n(ey)} Q${n(ex)},${n(ey + 0.6)} ${n(ex + 1.5)},${n(ey + 0.2)}" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
  s += `<path d="M${n(ex - 1.4)},${n(ey - 2.8)} Q${n(ex + 0.6)},${n(ey - 3.6)} ${n(ex + 2.2)},${n(ey - 2.6)}" stroke="${C.hairS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  // crow's feet, nostril, smile line, mole (her right cheek: the side we see), mouth
  s += `<path d="M${n(ex - 2)},${n(ey + 0.2)} l-1.2,-0.3 M${n(ex - 2)},${n(ey + 0.9)} l-1.1,0.6" stroke="${C.skinS}" stroke-width="0.35" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M10.2,6.4 q0.6,0.4 1.2,0.2" stroke="${C.skinS}" stroke-width="0.5" fill="none"/><path d="M9.4,6.6 Q7.8,8.4 8.0,10.4" stroke="${C.skinS}" stroke-width="0.45" fill="none"/>`;
  s += `<circle cx="5.6" cy="6.4" r="0.66" fill="${C.mole}"/>`;
  s += `<path d="M1.6,15.4 Q2.4,18.6 3.6,19.2 Q4.6,18.6 5.6,17.2" stroke="#141216" stroke-width="0.28" fill="none"/><path transform="translate(3.6,19.6) scale(0.45) translate(-3.6,-19.6)" d="M3.25,18.8 h0.7 v1 h0.9 v0.7 h-0.9 v2 h-0.7 v-2 h-0.9 v-0.7 h0.9 Z" fill="#d6dae2" stroke="${INK}" stroke-width="${n(lw * 0.5)}"/>`;
  const talk = st.talk != null ? st.talk : (st.count || 0) > 0 ? (0.15 + 0.25 * Math.abs(Math.sin(t * 7))) * st.count : 0;
  if (talk > 0.12) s += `<path d="M9.9,8.7 Q8.8,${n(9 + talk * 1.4)} 8.0,${n(8.6 + talk * 0.4)} Q8.6,8.5 9.9,8.7 Z" fill="#1c1c26" stroke="${C.lip}" stroke-width="0.3"/>`;
  s += `<path d="M9.9,8.8 Q9.0,9.0 8.2,8.7 Q7.6,8.3 7.4,7.8" stroke="${C.lip}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  return s;
}

// two-bone IK: shoulder S, hand target T, upper a, fore b, bend +1/-1 (which side the elbow goes)
function ik2(S, T, a, b, bend = 1) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.max(0.01, Math.min(Math.hypot(dx, dy), a + b - 0.01));
  const base = Math.atan2(dy, dx), ang = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d)));
  const E = [S[0] + Math.cos(base + bend * ang) * a, S[1] + Math.sin(base + bend * ang) * a];
  const hT = [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d];
  return [S, E, hT];
}
// ie cross-stitch band (Romanian blouse embroidery): red diamonds + black crosses along a line from a to b, width w
function stitchBand(a, b, w, col = S.red, col2 = "#1a1016", lw = 0.3, bg) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, cnt = Math.max(2, Math.floor(L / (w * 1.1)));
  let s = `<g transform="translate(${n(a[0])},${n(a[1])}) rotate(${n(ang)})">`;
  if (bg) s += rect(0, -w / 2, L, w, bg);
  for (let i = 0; i < cnt; i++) {
    const x = (i + 0.5) * L / cnt, r = w * 0.36;
    s += i % 2 ? `<path d="M${n(x - r * 0.6)},${n(-r * 0.6)} L${n(x + r * 0.6)},${n(r * 0.6)} M${n(x + r * 0.6)},${n(-r * 0.6)} L${n(x - r * 0.6)},${n(r * 0.6)}" stroke="${col2}" stroke-width="${n(lw)}"/>`
      : `<path d="M${n(x)},${n(-r)} L${n(x + r)},0 L${n(x)},${n(r)} L${n(x - r)},0 Z" fill="${col}"/><circle cx="${n(x)}" cy="0" r="${n(r * 0.25)}" fill="${col2}"/>`;
  }
  s += `<path d="M0,${n(-w / 2)} L${n(L)},${n(-w / 2)} M0,${n(w / 2)} L${n(L)},${n(w / 2)}" stroke="${col}" stroke-width="${n(lw * 0.9)}"/>`;
  return s + `</g>`;
}

// ================================================================ IOANA (10): dark braid with a red wool tie, round face
const IOANA = { skin: "#f6d3b8", skinS: "#e0aa8a", skinL: "#fff0e0", blush: "#f08f84", lip: "#c0706e", hair: "#2a1d1a", hairS: "#140d0c", hairL: "#5a423a",
  iris: "#3e2618", irisD: "#1a0e08", gown: "#f3ecdc", gownS: "#d6ccb8", stitch: "#b5212b", tie: "#c8242e", cardi: "#8a8a90", cardiS: "#66666e", dress: "#5a3a5a" };
export const ioanaColors = (f = (c) => c) => Tc(IOANA, f);
export function ioanaHead(st = {}, C = IOANA) {
  const fx = st.fx ?? 0, ex = fx * 2.2, t = st.t || 0, expr = st.expr || "calm", lw = st.lw ?? 0.6;
  const shut = expr === "sleep" || expr === "relief", shock = expr === "shock" ? 1 : expr === "breath" ? 0.8 : expr === "awake" || expr === "scared" ? 0.45 : 0;
  let s = "";
  // hair behind (the braid hangs over her right shoulder in front, drawn by the body)
  s += `<path d="M-11.8,3 C-13.6,-12 -6,-15.6 ${n(ex * 0.2)},-15.4 C6,-15.6 13.6,-12 11.8,3 Q11,8 8,9 L-8,9 Q-11,8 -11.8,3 Z" fill="${C.hair}" ${ik(lw)}/>`;
  const face = headPath(ex * 0.2, 0.4, 10.3, 10.8, fx * 0.35, 1);
  s += `<path d="M${n(-10.2 + ex * 0.2)},1 q-2.3,-0.4 -2.1,2.5 q0.4,2.5 2.7,1.6 Z M${n(10.2 + ex * 0.2)},1 q2.3,-0.4 2.1,2.5 q-0.4,2.5 -2.7,1.6 Z" fill="${C.skin}" ${ik(lw * 0.8)}/>`;
  s += `<path d="${face}" fill="${C.skin}" ${ik(lw)}/>`;
  s += `<path d="M${n(-8 + ex)},${n(7.5)} Q${n(ex)},${n(12.4)} ${n(8 + ex)},${n(7.5)} Q${n(ex)},${n(10.6)} ${n(-8 + ex)},${n(7.5)} Z" fill="${C.skinS}" opacity="0.3"/>`;
  // smooth hair, centre parting, pulled back behind the ears
  s += `<path d="M${n(-10.9 + ex * 0.2)},2.6 C${n(-11.8 + ex * 0.2)},-9 -6,-15.2 ${n(ex * 0.35)},-15.2 C6,-15.2 ${n(11.8 + ex * 0.2)},-9 ${n(10.9 + ex * 0.2)},2.6 C${n(10.2 + ex * 0.2)},-2 ${n(8.6 + ex * 0.3)},-5.6 ${n(5 + ex * 0.35)},-7.4 Q${n(2.2 + ex * 0.35)},-8.6 ${n(ex * 0.35)},-9.2 Q${n(-2.2 + ex * 0.35)},-8.6 ${n(-5 + ex * 0.35)},-7.4 C${n(-8.6 + ex * 0.3)},-5.6 ${n(-10.2 + ex * 0.2)},-2 ${n(-10.9 + ex * 0.2)},2.6 Z" fill="${C.hair}" ${ik(lw)}/>`;
  s += `<path d="M${n(ex * 0.35)},-15 L${n(ex * 0.35)},-9.4" stroke="${C.hairS}" stroke-width="0.6"/><path d="M${n(-1.4 + ex * 0.35)},-14.6 Q${n(-7 + ex * 0.3)},-13 ${n(-9.6 + ex * 0.2)},-4 M${n(1.4 + ex * 0.35)},-14.6 Q${n(7 + ex * 0.3)},-13 ${n(9.6 + ex * 0.2)},-4" stroke="${C.hairL}" stroke-width="0.9" fill="none" opacity="0.7" stroke-linecap="round"/><path d="M${n(-3.4 + ex * 0.35)},-12.6 Q${n(-7.4 + ex * 0.3)},-10 ${n(-8.4 + ex * 0.2)},-4.4 M${n(3.4 + ex * 0.35)},-12.6 Q${n(7.4 + ex * 0.3)},-10 ${n(8.4 + ex * 0.2)},-4.4" stroke="${C.hairS}" stroke-width="0.45" fill="none" opacity="0.8"/>`;
  s += strands({ x0: -6 + ex * 0.3, x1: -5 + ex * 0.3, y0: -7.6, len: 4.6, cnt: 2, seed: 17, t, sway: 0.5, col: C.hair, w: 0.35, lean: -0.3 });
  // eyes, brows
  const open = (st.eyes ?? 1) * (st.still ? 1 : 1 - blinkAt(t, 5, 3.2)), lk = (st.look ?? 0) + (st.still ? 0 : 0.12 * drift(t, 9, 0.2)), lky = (st.lookY ?? 0) + (st.still ? 0 : 0.06 * drift(t, 4, 0.23));
  if (shut) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.4 - 2.6)},${n(1)} Q${n(ex + g * 4.4)},${n(expr === "relief" ? -0.6 : 2.6)} ${n(ex + g * 4.4 + 2.6)},${n(1)}" stroke="${INK}" stroke-width="0.8" fill="none" stroke-linecap="round"/>` + [0.25, 0.6].map((u) => `<path d="M${n(ex + g * 4.4 + (u - 0.5) * 5)},${n(expr === "relief" ? 0.2 : 1.9)} l${n(g * 0.3)},0.9" stroke="${INK}" stroke-width="0.4"/>`).join("")).join("");
  else s += bigEye(ex - 4.4, 0.8, 3.0, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: -1 }) + bigEye(ex + 4.4, 0.8, 3.0, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: 1 });
  const worry = expr === "scared" || expr === "breath" || expr === "awake" ? 1 : expr === "shock" ? 0.6 : 0;
  s += brow(ex - 4.5, -3.6, 2.4, shock * 1.4, worry, -1, C.hairS, 0.9) + brow(ex + 4.5, -3.6, 2.4, shock * 1.4, worry, 1, C.hairS, 0.9);
  s += `<path d="M${n(ex + 0.1)},${n(2.8)} q${n(0.9 + fx * 0.6)},1.3 ${n(-0.2)},2.1" stroke="${C.skinS}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(ex - 6.2)}" cy="5" rx="2.3" ry="1.5" fill="${C.blush}" opacity="${op(0.42 + (st.flush || 0) * 0.3)}"/><ellipse cx="${n(ex + 6.2)}" cy="5" rx="2.3" ry="1.5" fill="${C.blush}" opacity="${op(0.42 + (st.flush || 0) * 0.3)}"/>`;
  const mk = st.mouth || (expr === "shock" ? "o" : expr === "scared" ? "worry" : expr === "breath" ? "tight" : expr === "awake" ? "flat" : expr === "sleep" ? "flat" : "smile");
  s += mouth(ex, 7.6, 2.3, (st.talk || 0) > 0.1 ? "talk" : mk, { open: (st.talk || 0) > 0.1 ? st.talk : st.mouthOpen ?? 0.6, t, lip: C.lip, inner: "#7a3a42" });
  if (st.tear) s += `<circle cx="${n(ex - 6.6)}" cy="${n(4.6 + st.tear * 3)}" r="0.7" fill="#eaf4ff" opacity="0.9"/><path d="M${n(ex - 6.4)},${n(2.6)} q-0.2,1.2 -0.2,${n(2 + st.tear * 3)}" stroke="#d8ecff" stroke-width="0.4" fill="none" opacity="0.5"/>`;
  return s;
}
// Ioana's body. cm: feet 0, hips -56, shoulders -90, head centre -110 (head x1.22). Arms come from presets or st.hands.
export function ioana(x, y, k, st = {}) {
  const f = lightOf(st), C = Tc(IOANA, f), d = (st.dir ?? 1) < 0 ? -1 : 1, pose = st.pose || "stand", t = st.t || 0, back = pose === "back", kneel = pose === "kneel";
  const HC = handColors("ioana", f), lw = 0.6, br = breathAt(t, 0.33, 2) * 0.6, day = !!st.day, tiltL = (st.tilt || 0) + (st.still ? 0 : 1.6 * drift(t, 3, 0.14));
  const dy = kneel ? 30 : 0, lean = st.lean ?? (back ? 6 : 0);   // kneeling drops the torso; lean = head/torso forward (cm, toward dir)
  const top = (yy) => yy + dy;
  const sh = [[-12.5 + lean * 0.6 * d, top(-89) + br * 0.5], [12.5 + lean * 0.6 * d, top(-89) + br * 0.5]];
  const hd = [lean * d, top(-111) + br];
  let s = `<ellipse cx="0" cy="0" rx="${kneel ? 22 : 16}" ry="3.2" fill="url(#ssoft)"/>`;
  // ---- arms: targets in local cm (relative to the feet)
  const A = st.arms || "down", mouthPt = [hd[0] + d * 1.6, hd[1] + 9.5];
  let tg = { L: [-15, top(-52)], R: [15, top(-52)] }, hp = { L: "rest", R: "rest" }, bend = { L: 1, R: -1 }, front = { L: 0, R: 0 }, hold = {};
  if (A === "mouth") { tg = { L: [mouthPt[0] - 2.2, mouthPt[1] + 2.6], R: [mouthPt[0] + 2.2, mouthPt[1] + 4.2] }; hp = { L: "open", R: "open" }; front = { L: 1, R: 1 }; bend = { L: 1, R: -1 }; }
  if (A === "pinch") { tg.R = [d * 34, top(-104)]; hp.R = "pinch"; front.R = 1; bend.R = d > 0 ? 1 : -1; }
  if (A === "throw") { tg.R = [d * 44, top(-92)]; hp.R = "open"; front.R = 1; bend.R = d > 0 ? 1 : -1; }
  if (A === "bowl") { tg = { L: [-9, top(-66)], R: [9, top(-66)] }; hp = { L: "rest", R: "rest" }; front = { L: 1, R: 1 }; bend = { L: 1, R: -1 }; }
  if (A === "bolt" || A === "key") { tg.R = st.reachTo || [d * 26, top(-98)]; hp.R = A === "bolt" ? "fist" : "reach"; front.R = back ? 0 : 1; bend.R = d > 0 ? 1 : -1; }
  if (A === "lap") { tg = { L: [-4, top(-50)], R: [4, top(-48)] }; hp = { L: "rest", R: "rest" }; front = { L: 1, R: 1 }; bend = { L: 1, R: -1 }; }
  if (A === "grip") { tg.R = st.wristAt || [d * 40, top(-86)]; hp.R = "open"; front.R = 1; bend.R = d > 0 ? 1 : -1; }
  if (st.hands) Object.assign(tg, st.hands);
  if (st.hp) Object.assign(hp, st.hp); if (st.bend) Object.assign(bend, st.bend); if (st.front) Object.assign(front, st.front);
  const sleeve = day ? C.cardi : C.gown, sleeveS = day ? C.cardiS : C.gownS;
  const armOf = (side) => {
    const S0 = side === "L" ? sh[0] : sh[1], ch = ik2(S0, tg[side], 22, 21, bend[side]);
    return limbHand(ch, 1, { w: [3.0, 2.5, 1.9], lw, cuff: 0.82, style: day ? "knit" : "stitch", sleeve, sleeveS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: hp[side], C: HC, lw: lw, mirror: side === "L", twist: 0 } });
  };
  // ---- body
  let body = "";
  if (back) {   // seen from behind: nightgown back, bare heels, the braid down her back
    body += [-1, 1].map((g) => `<path d="M${g * 4},-9 L${g * 4.4},-1.4 Q${g * 6},0.6 ${g * 8},-1 L${g * 8},-9 Z" fill="${C.skinS}" ${ik(lw)}/>`).join("");
    body += `<path d="M${-13 + lean * 0.6 * d},-91 Q-18,-50 -17,-8 Q0,-4 17,-8 Q18,-50 ${13 + lean * 0.6 * d},-91 Q${lean * 0.6 * d},-95 ${-13 + lean * 0.6 * d},-91 Z" fill="${C.gown}" ${ik(lw * 1.3)}/>`;
    body += [-8, -2, 5, 11].map((px) => `<path d="M${px + lean * 0.3},-80 Q${px * 1.1},-44 ${px * 1.2},-10" stroke="${C.gownS}" stroke-width="0.7" fill="none" opacity="0.8"/>`).join("");
    body += `<path d="M-16.6,-14 Q0,-10 16.6,-14" stroke="${C.gownS}" stroke-width="1" fill="none"/>` + stitchBand([-16, -12.2], [16, -12.2], 2, C.stitch, "#1a1016", 0.3);
  } else if (kneel) {
    body += `<path d="M-12.5,-61 Q-16,-36 -19,-14 Q-24,-6 -20,-1 Q0,3 20,-1 Q24,-6 19,-14 Q16,-36 12.5,-61 Q0,-65 -12.5,-61 Z" fill="${C.gown}" ${ik(lw * 1.3)}/>` + [-8, 0, 8].map((px) => `<path d="M${px * 0.6},-50 Q${px},-26 ${px * 1.6},-4" stroke="${C.gownS}" stroke-width="0.6" fill="none" opacity="0.8"/>`).join("") + stitchBand([-19, -3], [19, -3], 1.8, C.stitch, "#1a1016", 0.3) + `<path d="M-6.4,-62 Q0,-55.6 6.4,-62" stroke="${C.stitch}" stroke-width="2.2" fill="none"/>`;
  } else {
    body += [-1, 1].map((g) => `<path d="M${g * 4},-9 L${g * 4.4},-1.4 Q${g * 6 + d * 3},0.8 ${g * 7.6 + d * 4},-0.6 L${g * 7.6},-9 Z" fill="${C.skin}" ${ik(lw)}/>`).join("");
    if (day) body += `<path d="M-12,-90 Q-16,-50 -15.5,-9 Q0,-6 15.5,-9 Q16,-50 12,-90 Z" fill="${C.dress}" ${ik(lw * 1.3)}/>`;
    else body += `<path d="M-12.5,-91 Q-17.6,-50 -16.6,-8 Q0,-4.6 16.6,-8 Q17.6,-50 12.5,-91 Q0,-95 -12.5,-91 Z" fill="${C.gown}" ${ik(lw * 1.3)}/>` +
      `<path d="M${d * 4},-89 Q${d * 14},-50 ${d * 13.4},-9 Q${d * 15.4},-9 ${d * 16},-9.6 Q${d * 17},-50 ${d * 11.8},-90 Z" fill="${C.gownS}" opacity="0.6"/>` +
      [-7, 0, 7].map((px) => `<path d="M${px},-74 Q${px * 1.15},-40 ${px * 1.25},-10" stroke="${C.gownS}" stroke-width="0.6" fill="none" opacity="0.8"/>`).join("") +
      stitchBand([-16, -12.4], [16, -12.4], 2, C.stitch, "#1a1016", 0.3);
  }
  if (!back && !kneel) {
    if (day) body += [-1, 1].map((g) => `<path d="M${g * 3},-90 Q${g * 12},-92 ${g * 14},-86 Q${g * 16.4},-64 ${g * 15.6},-44 L${g * 4.6},-44 Q${g * 4},-70 ${g * 3},-90 Z" fill="${C.cardi}" ${ik(lw)}/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${g * (5.6 + i * 1.4)},-86 L${g * (5 + i * 1.5)},-45" stroke="${C.cardiS}" stroke-width="0.5" opacity="0.7"/>`).join("") + `<path d="M${g * 4.6},-45 L${g * 15.6},-45" stroke="${C.cardiS}" stroke-width="2.2"/>`).join("") + [-80, -70, -60].map((py) => `<circle cx="-5.4" cy="${py}" r="1" fill="#d8d0c0" ${ik(0.3)}/>`).join("");
    // the ie collar: a round neck with the cross-stitch band + a short band down the chest (altita echo)
    body += `<path d="M-6.4,-92 Q0,-85.6 6.4,-92" stroke="${C.stitch}" stroke-width="2.2" fill="none"/><path d="M-6.4,-92 Q0,-85.6 6.4,-92" stroke="#1a1016" stroke-width="0.4" fill="none" stroke-dasharray="0.6 0.9"/>`;
    if (!day) body += stitchBand([0, -87], [0, -70], 2.2, C.stitch, "#1a1016", 0.3) + `<path d="M-1.2,-71 L1.2,-71" stroke="${C.gownS}" stroke-width="0.6"/>`;
  }
  // arms behind the body first (the far one), then body, then the near arm
  const far = d > 0 ? "L" : "R", near = d > 0 ? "R" : "L";
  const AF = armOf(far), AN = armOf(near);
  s += (back ? "" : front[far] ? "" : AF.svg) + body + (back ? AF.svg + AN.svg : "");
  // neck + head
  const headG = (inner) => `<g transform="translate(${n(hd[0])},${n(hd[1])}) rotate(${n(tiltL)}) scale(1.22)">${inner}</g>`;
  if (back) {
    s += neckTo(lean * 0.6 * d, top(-89), hd[0], hd[1], tiltL, 1.22, 7, 3.3, 3.9, { skin: C.skinS, skinS: C.skinS }, lw);
    s += headG(`<path d="M-12.2,-1 C-13.4,-13 -6,-15.8 0,-15.6 C6,-15.8 13.4,-13 12.2,-1 Q11.6,7 7,10 Q0,12 -7,10 Q-11.6,7 -12.2,-1 Z" fill="${C.hair}" ${ik(lw)}/>` +
      `<path d="M-10.2,1 q-2.3,-0.4 -2.1,2.5 q0.4,2.5 2.7,1.6 M10.2,1 q2.3,-0.4 2.1,2.5 q-0.4,2.5 -2.7,1.6" fill="${C.skin}" ${ik(lw * 0.8)}/>` +
      Array.from({ length: 9 }, (_, i) => { const xx = -9 + i * 2.25; return `<path d="M${n(xx * 0.5)},-15 Q${n(xx * 1.05)},-4 ${n(xx * 0.28)},8.6" stroke="${i % 2 ? C.hairL : C.hairS}" stroke-width="${i % 2 ? 0.7 : 0.45}" fill="none" opacity="0.75"/>`; }).join("") +
      braid([[0, 8.4], [0.4, 16], [-0.6, 26], [0.4, 36]], 4.4, C.hair, C.hairS, C.hairL, C.tie));
  } else {
    s += neckTo(lean * 0.6 * d, top(-89.5), hd[0], hd[1], tiltL, 1.22, 8.5, 3.6, 4.4, { skin: C.skinS, skinS: C.skinS }, lw);
    s += headG(ioanaHead({ ...st, fx: st.fx ?? d * 0.3 }, C));
    // the braid over her right shoulder, in front, the red wool tie at the end
    const bx = -d * 0.2;
    s += `<g transform="translate(${n(hd[0])},${n(hd[1])}) rotate(${n(tiltL * 0.5)}) scale(1.22)">` + braid([[-9.2, 5], [-11.4, 12], [-11, 20], [-9.6, 28]], 4.2, C.hair, C.hairS, C.hairL, C.tie) + `</g>`;
  }
  s += (back ? "" : (front[far] ? AF.svg : "") + AN.svg);
  if (st.prop) s += st.prop;
  const out = `<g transform="translate(${n(x)},${n(y)}) scale(${(k).toFixed(4)})">${s}</g>`;
  const P2 = (p) => ({ x: x + p.x * k, y: y + p.y * k });
  return { svg: out, face: { x: x + hd[0] * k, y: y + hd[1] * k, r: 15 * k }, hand: P2(AN.tip), hands: { [far]: P2(AF.tip), [near]: P2(AN.tip) }, mouth: { x: x + mouthPt[0] * k, y: y + mouthPt[1] * k } };
}

// ================================================================ GRANDPA (Bunicu, ~75): white bushy moustache, black lambswool
// caciula, sheepskin cojoc over a white shirt, a wide leather belt. pale 0..1: his colour drains (the strigoi feeds).
const BUNICU = { skin: "#e2b08e", skinS: "#b98060", skinL: "#f4cfae", blush: "#d88070", lip: "#a05a50", iris: "#5a6e80", irisD: "#2c3a48",
  white: "#f2efe8", whiteS: "#c9c3b8", hat: "#1d1b20", hatL: "#3c3a44", shirt: "#f3efe4", shirtS: "#d4ccbc", cojoc: "#e6cf9e", cojocS: "#c2a66e", fur: "#3a2e26", furL: "#5e4a3a",
  emb1: "#b5212b", emb2: "#2a2a30", emb3: "#3e6b3e", belt: "#5a3420", beltS: "#3a2010", brass: "#d8b050", trou: "#e8e2d4", trouS: "#c4bba8", boot: "#1e1a1a", bootL: "#4a4048" };
const GREY = { skin: "#8e9aa6", skinS: "#6a7682", skinL: "#b4c0c8", blush: "#7e8a96", lip: "#6f7d8c" };
export function bunicuColors(pale = 0, f = (c) => c) { const o = {}; for (const k in BUNICU) o[k] = f(GREY[k] ? mix(BUNICU[k], GREY[k], clamp(pale)) : BUNICU[k]); return o; }
const curls = (x0, x1, y0, y1, cnt, seed, col, w) => Array.from({ length: cnt }, (_, i) => { const x = lerp(x0, x1, hash(seed + i * 1.7)), y = lerp(y0, y1, hash(seed + i * 2.9)); return `<path d="M${n(x - 0.9)},${n(y)} q0.9,-1.3 1.8,0" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; }).join("");
export function bunicuHead(st = {}, Cin) {
  const pale = clamp(st.pale || 0), C = Cin || bunicuColors(pale), fx = st.fx ?? 0, ex = fx * 2, t = st.t || 0, lw = st.lw ?? 0.6, sleep = !!st.sleep;
  let s = "";
  s += `<path d="M${n(-10 + ex * 0.2)},1 q-2.6,-0.6 -2.5,2.8 q0.4,2.9 3,1.8 Z M${n(10 + ex * 0.2)},1 q2.6,-0.6 2.5,2.8 q-0.4,2.9 -3,1.8 Z" fill="${C.skin}" ${ik(lw * 0.8)}/>`;
  const face = headPath(ex * 0.2, 0.6, 10.2, 12.4, fx * 0.35, 1.02);
  s += `<path d="${face}" fill="${C.skin}" ${ik(lw)}/>`;
  s += `<path d="M${n(-9 + ex)},${n(8)} Q${n(ex)},${n(15)} ${n(9 + ex)},${n(8)} L${n(9 + ex)},14 L${n(-9 + ex)},14 Z" fill="${C.skinS}" opacity="0.3"/>`;
  // white stubble on the chin, white hair at the temples
  s += Array.from({ length: 26 }, (_, i) => { const a = hash(i * 3.1) * Math.PI, r = 6 + hash(i * 5.7) * 4; return `<circle cx="${n(ex + Math.cos(a) * r * 0.9)}" cy="${n(6 + Math.sin(a) * r * 0.6)}" r="0.2" fill="${C.white}" opacity="0.7"/>`; }).join("");
  s += `<path d="M${n(-10 + ex * 0.2)},-6 Q${n(-11.6 + ex * 0.2)},-1 ${n(-10.2 + ex * 0.2)},2 L${n(-8.8 + ex * 0.2)},1 Q${n(-9.4 + ex * 0.2)},-3 ${n(-8.4 + ex * 0.2)},-6 Z M${n(10 + ex * 0.2)},-6 Q${n(11.6 + ex * 0.2)},-1 ${n(10.2 + ex * 0.2)},2 L${n(8.8 + ex * 0.2)},1 Q${n(9.4 + ex * 0.2)},-3 ${n(8.4 + ex * 0.2)},-6 Z" fill="${C.white}" ${ik(lw * 0.7)}/>`;
  // eyes: kind and tired, heavy lids, bags
  const lk = st.look ?? 0, lky = st.lookY ?? 0;
  if (sleep) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.2)},${n(1.6)} Q${n(ex + g * 4.2)},${n(2.8)} ${n(ex + g * 4.2 + 2.2)},${n(1.6)}" stroke="${INK}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`).join("");
  else s += bigEye(ex - 4.2, 1.4, 2.0, { open: 0.72, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: -1, lash: 0 }) + bigEye(ex + 4.2, 1.4, 2.0, { open: 0.72, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: 1, lash: 0 });
  s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2)},${n(3.6)} Q${n(ex + g * 4.2)},${n(4.8)} ${n(ex + g * 4.2 + 2.1)},${n(3.4)}" stroke="${C.skinS}" stroke-width="0.5" fill="none"/><path d="M${n(ex + g * 4.2 - 2.4)},${n(-0.4)} Q${n(ex + g * 4.2)},${n(-1.6)} ${n(ex + g * 4.2 + 2.4)},${n(-0.2)}" stroke="${C.skinS}" stroke-width="0.5" fill="none"/>`).join("");
  s += `<path d="M${n(ex - 7)},${n(1.4)} l-1.5,0.4 M${n(ex - 7)},${n(2.6)} l-1.3,1.2 M${n(ex + 7)},${n(1.4)} l1.5,0.4 M${n(ex + 7)},${n(2.6)} l1.3,1.2 M${n(ex - 4)},-6.4 q4,-1 8,0 M${n(ex - 3)},-7.8 q3,-0.7 6,0" stroke="${C.skinS}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  // bushy white brows
  const stern = clamp(st.stern || 0);
  s += [-1, 1].map((g) => `<path d="M${n(ex + g * 1.6)},${n(-2.2 + stern * 0.8)} Q${n(ex + g * 4.2)},${n(-4.4 + stern * 0.4)} ${n(ex + g * 7)},${n(-2.6)} Q${n(ex + g * 4.6)},${n(-2.8)} ${n(ex + g * 1.6)},${n(-1.2 + stern * 0.8)} Z" fill="${C.white}" ${ik(lw * 0.6)}/>` + [0.3, 0.55, 0.8].map((u) => `<path d="M${n(ex + g * (1.6 + u * 5.4))},${n(-3.4)} l${n(g * 0.8)},-0.8" stroke="${C.whiteS}" stroke-width="0.3"/>`).join("")).join("");
  // big nose, red-ish tip
  s += `<path d="M${n(ex - 1.2)},${n(1.6)} Q${n(ex + 0.2)},${n(1.2)} ${n(ex + 1.4 + fx)},${n(5.4)} Q${n(ex + 2.6 + fx)},${n(7.4)} ${n(ex + 0.4)},${n(7.6)} Q${n(ex - 2.4)},${n(7.8)} ${n(ex - 2.2)},${n(6.4)}" fill="${C.skin}" ${ik(lw * 0.8)}/><ellipse cx="${n(ex + 0.6 + fx * 0.6)}" cy="6.2" rx="1.4" ry="1" fill="${C.blush}" opacity="${op(0.5 * (1 - pale))}"/>`;
  s += `<ellipse cx="${n(ex - 6.4)}" cy="5.6" rx="2.3" ry="1.4" fill="${C.blush}" opacity="${op(0.4 * (1 - pale))}"/><ellipse cx="${n(ex + 6.4)}" cy="5.6" rx="2.3" ry="1.4" fill="${C.blush}" opacity="${op(0.4 * (1 - pale))}"/>`;
  // mouth under the moustache
  const talk = clamp(st.talk || 0), mo = sleep ? 0.35 : talk;
  if (mo > 0.1) s += `<path d="M${n(ex - 2.4)},10.2 Q${n(ex)},${n(9.6)} ${n(ex + 2.4)},10.2 Q${n(ex)},${n(10.6 + mo * 2.4)} ${n(ex - 2.4)},10.2 Z" fill="#4a1a20" stroke="${C.lip}" stroke-width="0.4"/>`;
  else s += `<path d="M${n(ex - 2.4)},10.4 Q${n(ex)},${n(stern > 0.4 ? 10.2 : 11)} ${n(ex + 2.4)},10.4" stroke="${C.lip}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  // the moustache: two heavy drooping wings, combed lines
  const wing = (g) => `<path d="M${n(ex)},${n(7.8)} Q${n(ex + g * 3)},${n(7)} ${n(ex + g * 6.2)},${n(8.6)} Q${n(ex + g * 8.4)},${n(10.4)} ${n(ex + g * 8)},${n(13.4)} Q${n(ex + g * 6.6)},${n(11.4)} ${n(ex + g * 4.6)},${n(11)} Q${n(ex + g * 2)},${n(10.6)} ${n(ex)},${n(9.8)} Z" fill="${C.white}" ${ik(lw * 0.8)}/>` + [0.3, 0.55, 0.8].map((u) => `<path d="M${n(ex + g * u * 2)},${n(8.4)} Q${n(ex + g * (u * 5 + 1.5))},${n(8.8 + u)} ${n(ex + g * (u * 6 + 1.8))},${n(10.4 + u * 1.6)}" stroke="${C.whiteS}" stroke-width="0.35" fill="none"/>`).join("");
  s += wing(-1) + wing(1);
  if (st.breath) s += `<g opacity="${op(st.breath * 0.6)}">${cut(ex + 3, 15, 3.4, 1.8, 61, "#ffffff", `filter="url(#sbh)"`)}${cut(ex + 6.6, 13.6, 2.4, 1.4, 67, "#ffffff", `filter="url(#sbh)"`)}</g>`;
  // the caciula (black lambswool), or white hair when it is off
  if (st.hat ?? 1) {
    const hx = ex * 0.2;
    s += `<path d="M${n(-11.2 + hx)},-5 C${n(-12.4 + hx)},-12 ${n(-12.2 + hx)},-19 ${n(-10.6 + hx)},-24.4 Q${n(-6 + hx)},-27.4 ${n(1 + hx)},-26.4 Q${n(8 + hx)},-27.6 ${n(11 + hx)},-24 C${n(12.6 + hx)},-19 ${n(12.6 + hx)},-12 ${n(11.2 + hx)},-5 Q${n(hx)},-7.6 ${n(-11.2 + hx)},-5 Z" fill="${C.hat}" ${ik(lw)}/>`;
    s += curls(-10 + hx, 10 + hx, -24, -7, 64, 5, C.hatL, 0.45);
    s += `<path d="M${n(-10 + hx)},-23.4 Q${n(-4 + hx)},-22 ${n(1 + hx)},-24.6 Q${n(6 + hx)},-22.4 ${n(10.4 + hx)},-23.4" stroke="${C.hatL}" stroke-width="0.6" fill="none"/><path d="M${n(-10.4 + hx)},-8 Q${n(hx)},-10.4 ${n(10.4 + hx)},-8" stroke="#000" stroke-width="1" fill="none" opacity="0.5"/><path d="M${n(-9 + hx)},-20 Q${n(-10 + hx)},-14 ${n(-9.4 + hx)},-9" stroke="${C.hatL}" stroke-width="1.2" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  } else {
    s += `<path d="M${n(-10.4 + ex * 0.2)},-1 C${n(-11.4 + ex * 0.2)},-12 -5,-14.6 ${n(ex * 0.3)},-14 C5,-14.6 ${n(11.4 + ex * 0.2)},-12 ${n(10.4 + ex * 0.2)},-1 Q${n(8 + ex * 0.2)},-9 ${n(ex * 0.3)},-9.6 Q${n(-8 + ex * 0.2)},-9 ${n(-10.4 + ex * 0.2)},-1 Z" fill="${C.white}" ${ik(lw)}/>` + strands({ x0: -6, x1: 6, y0: -13, len: 4, cnt: 6, seed: 9, t: 0, sway: 0, col: C.whiteS, w: 0.3 });
  }
  return s;
}
// the hemp millet sack (centre 0,0, mouth toward -y), empty 0..1 (flat), hole at the bottom right corner
export function sack(o = {}) {
  const e = clamp(o.empty || 0), lw = o.lw ?? 0.6, f = o.light || ((c) => c), col = f("#c9b38a"), colS = f("#9c8458"), colL = f("#e6d6b0"), w = lerp(13, 15, e), h = lerp(17, 9, e);
  let s = `<path d="M${-w * 0.55},${-h} Q${-w * 0.2},${-h - 3} 0,${-h - 4.6} Q${w * 0.2},${-h - 3} ${w * 0.55},${-h} Q${w * 1.05},${-h * 0.2} ${w},${h * 0.8} Q${w * 0.6},${h + 1} 0,${h + 0.6} Q${-w * 0.6},${h + 1} ${-w},${h * 0.8} Q${-w * 1.05},${-h * 0.2} ${-w * 0.55},${-h} Z" fill="${col}" ${ik(lw)}/>`;
  s += Array.from({ length: 9 }, (_, i) => `<path d="M${n(-w * 0.9 + i * w * 0.22)},${n(-h * 0.9)} Q${n(-w * 0.95 + i * w * 0.22 + jit(i, 0.6))},0 ${n(-w * 0.9 + i * w * 0.22)},${n(h * 0.9)}" stroke="${colS}" stroke-width="0.25" opacity="0.6" fill="none"/>`).join("");
  s += Array.from({ length: 7 }, (_, i) => `<path d="M${n(-w * 0.9)},${n(-h * 0.8 + i * h * 0.28)} Q0,${n(-h * 0.8 + i * h * 0.28 + jit(i * 3, 0.5))} ${n(w * 0.9)},${n(-h * 0.8 + i * h * 0.28)}" stroke="${colL}" stroke-width="0.25" opacity="0.6" fill="none"/>`).join("");
  s += `<path d="M${n(-w * 0.5)},${n(-h + 1.4)} Q0,${n(-h + 3)} ${n(w * 0.5)},${n(-h + 1.4)}" stroke="#6a5432" stroke-width="0.9" fill="none"/><path d="M${n(w * 0.2)},${n(-h + 2)} q1.2,2.6 0.4,5 M${n(w * 0.26)},${n(-h + 2)} q2.6,1.8 3,4.4" stroke="#6a5432" stroke-width="0.6" fill="none"/>`;
  s += `<path d="M${n(-w * 0.85)},${n(h * 0.1)} Q${n(-w * 0.2)},${n(h * 0.5)} ${n(w * 0.6)},${n(h * 0.3)}" stroke="${colS}" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  if (e < 0.9) s += `<path d="M${n(-w * 0.7)},${n(-h * 0.5)} Q0,${n(-h * 0.8)} ${n(w * 0.7)},${n(-h * 0.5)}" stroke="${colL}" stroke-width="1.2" fill="none" opacity="${op(0.6 * (1 - e))}"/>`;
  // the hole: a torn little mouth at the bottom corner, a few fibres
  s += `<path d="M${n(w * 0.55)},${n(h * 0.66)} q2,-1.8 3.8,-0.4 q-0.4,2.6 -2.2,3 q-1.9,-0.4 -1.6,-2.6 Z" fill="#1a140c" stroke="#6a5432" stroke-width="0.4"/><path d="M${n(w * 0.6)},${n(h * 0.72)} l-0.9,0.4 M${n(w * 0.78)},${n(h * 0.62)} l0.2,-0.9 M${n(w * 0.84)},${n(h * 0.86)} l0.9,0.3" stroke="${colS}" stroke-width="0.25"/>`;
  return s;
}
// Bunicu's body. cm: feet 0, hips -92, shoulders -140, head centre -163 (head x1.15)
export function bunicu(x, y, k, st = {}) {
  const f = lightOf(st), pale = clamp(st.pale || 0), C = bunicuColors(pale, f), d = (st.dir ?? 1) < 0 ? -1 : 1, pose = st.pose || "stand", t = st.t || 0, lw = 0.65;
  const HC = Tc({ ...HANDC.bunicu, skin: C.skin, skinS: C.skinS, skinL: C.skinL }, (c) => c);
  let s = "", face, handOut, holeOut;
  const vest = (sx, sy, ang = 0, skirtOn = 1) => {   // the cojoc on a torso whose shoulders centre is (sx, sy), angle deg
    let v = `<g transform="translate(${n(sx)},${n(sy)}) rotate(${n(ang)})">`;
    if (skirtOn) v += `<path d="M-18,46 Q-22,60 -23,72 Q0,76 23,72 Q22,60 18,46 Z" fill="${C.shirt}" ${ik(lw)}/>` + [-12, -4, 4, 12].map((px) => `<path d="M${px},50 Q${px * 1.2},62 ${px * 1.3},72" stroke="${C.shirtS}" stroke-width="0.6" fill="none"/>`).join("") + `<path d="M-22.6,70 Q0,74 22.6,70" stroke="${C.emb1}" stroke-width="0.9" fill="none" stroke-dasharray="1.2 0.8"/>`;
    v += `<path d="M-15,0 Q-19,22 -18,50 L18,50 Q19,22 15,0 Q0,-3 -15,0 Z" fill="${C.shirt}" ${ik(lw)}/>`;
    v += `<path d="M-15.6,1 Q-19.6,24 -18.6,50 L-4,50 L-3,10 L-6,-1 Z M15.6,1 Q19.6,24 18.6,50 L4,50 L3,10 L6,-1 Z" fill="${C.cojoc}" ${ik(lw)}/>`;
    v += `<path d="M-6,-1 L-3,10 L-4,50 M6,-1 L3,10 L4,50" stroke="${C.fur}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` + curls(-6, -3, 0, 49, 14, 3, C.furL, 0.3) + curls(3, 6, 0, 49, 14, 7, C.furL, 0.3);
    v += [-1, 1].map((g) => [12, 22, 32].map((yy, i) => `<g transform="translate(${g * 11},${yy})">${Array.from({ length: 5 }, (_, j) => { const a = j / 5 * TAU; return `<ellipse cx="${n(Math.cos(a) * 1.6)}" cy="${n(Math.sin(a) * 1.6)}" rx="1.3" ry="0.7" transform="rotate(${n(a * 57.3)} ${n(Math.cos(a) * 1.6)} ${n(Math.sin(a) * 1.6)})" fill="${i % 2 ? C.emb3 : C.emb1}"/>`; }).join("")}<circle r="0.8" fill="${C.emb2}"/></g>`).join("") + `<path d="M${g * 8},42 Q${g * 12},38 ${g * 16},42" stroke="${C.emb1}" stroke-width="1" fill="none"/><path d="M${g * 8},45 L${g * 17},45" stroke="${C.emb2}" stroke-width="0.6" stroke-dasharray="1 0.8"/>`).join("");
    v += `<path d="M-16,1 Q-11,-1 -6,-1 M16,1 Q11,-1 6,-1" stroke="${C.fur}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    // the wide leather belt (chimir) with brass studs
    v += rect(-19, 40, 38, 8, C.belt, ik(lw)) + Array.from({ length: 9 }, (_, i) => `<circle cx="${-16 + i * 4}" cy="44" r="0.8" fill="${C.brass}"/>`).join("") + `<path d="M-19,41.4 L19,41.4 M-19,46.6 L19,46.6" stroke="${C.beltS}" stroke-width="0.5"/>`;
    return v + `</g>`;
  };
  const shirtArm = (pts, hpose, mir, extra = {}) => limbHand(pts, 1, { w: [3.8, 3.2, 2.4], lw, cuff: 0.86, style: "shirt", sleeve: C.shirt, sleeveS: C.shirtS, skin: C.skin, skinS: C.skinS, hand: { who: "bunicu", pose: hpose, C: HC, lw, mirror: mir, ...extra } });
  const head = (hx, hy, tilt, extra) => `<g transform="translate(${n(hx)},${n(hy)}) rotate(${n(tilt)}) scale(1.15)">${bunicuHead({ pale, fx: d * 0.3, ...st, ...extra }, C)}</g>`;
  // the neck: tapered from under the jaw into the collar, in the face's own colour (it greys with him), a shadow under the jaw
  const neck = (hx, hy) => `<path d="M${n(hx - 4.4)},${n(hy + 5)} Q${n(hx - 3.6)},${n(hy + 12)} ${n(hx - 6)},${n(hy + 19)} L${n(hx + 6)},${n(hy + 19)} Q${n(hx + 3.6)},${n(hy + 12)} ${n(hx + 4.4)},${n(hy + 5)} Z" fill="${C.skin}" ${ik(lw)}/><path d="M${n(hx - 3.8)},${n(hy + 8)} Q${n(hx)},${n(hy + 11)} ${n(hx + 3.8)},${n(hy + 8)} L${n(hx + 3.6)},${n(hy + 6)} L${n(hx - 3.6)},${n(hy + 6)} Z" fill="${C.skinS}" opacity="0.7"/><path d="M${n(hx + 1)},${n(hy + 11)} q0.4,3 -0.4,6" stroke="${C.skinS}" stroke-width="0.5" fill="none"/>`;
  if (pose === "sit") {
    // the chair (carved back, rush seat) is part of him in this pose: origin = the floor under the seat
    const W0 = f("#7a4a28"), W1 = f("#4e2e18"), WL = f("#a06a3a");
    s += `<ellipse cx="10" cy="0" rx="40" ry="5" fill="url(#ssoft)"/>`;
    s += [[-22, -46, -24, 0], [18, -46, 20, 0], [-14, -44, -15, -2], [10, -44, 11, -2]].map(([a, b, c, e2]) => `<path d="M${a},${b} L${c},${e2}" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${a},${b} L${c},${e2}" stroke="${W0}" stroke-width="3.2" stroke-linecap="round"/>`).join("");
    s += `<path d="M-26,-108 L-20,-108 L-18,-46 L-24,-46 Z M-6,-108 L0,-108 L-1,-46 L-7,-46 Z" fill="${W0}" ${ik(lw)}/><path d="M-27,-112 Q-14,-118 2,-112 L1,-104 Q-14,-108 -26,-104 Z" fill="${WL}" ${ik(lw)}/>`;
    s += `<path d="M-21,-96 Q-13,-100 -4,-96 L-4,-90 Q-13,-94 -21,-90 Z" fill="${W1}" ${ik(lw * 0.7)}/><path d="M-13,-100 C-17,-96 -9,-92 -13,-88 C-17,-84 -9,-80 -13,-76" stroke="${WL}" stroke-width="1.4" fill="none"/>`;
    s += `<path d="M-26,-50 L22,-50 L20,-43 L-25,-43 Z" fill="${f("#b89860")}" ${ik(lw)}/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${-24 + i * 4.6},-49.4 l2,5.8" stroke="${f("#8a6a3a")}" stroke-width="0.6"/>`).join("");
    // legs: thighs forward, shins stretched to the door; the near foot bare (sock + boot off on the floor)
    const hip = [-8, -54], kneeN = [24, -56], footN = [46, -8], kneeF = [20, -60], footF = [40, -10];
    s += arm([hip, kneeF, footF], { w: [7, 5.4, 4.2], lw, cuff: 0, skin: C.trouS, skinS: f("#a89e8a") });
    s += `<path d="M${footF[0] - 4},${footF[1] - 4} L${footF[0] + 4},${footF[1] - 4} Q${footF[0] + 12},${footF[1] + 2} ${footF[0] + 12},${footF[1] + 8} L${footF[0] - 4},${footF[1] + 8} Z" fill="${C.boot}" ${ik(lw)}/>`;
    const rise = Math.max(clamp(st.rise || 0), st.still ? 0 : clamp(1 - pale * 1.2) * 0.2 * (0.5 + 0.5 * breathAt(t, 0.22, 5))), RZ = (g) => rise > 0 ? `<g transform="translate(-8,-54) scale(${n(1 + rise * 0.05)},${n(1 + rise * 0.08)}) translate(8,54) translate(0,${n(-rise * 9)})">${g}</g>` : g;   // F41: one shoulder / chest rise
    s += RZ(vest(-11, -112, 6, 0));
    s += arm([hip, kneeN, [footN[0], footN[1] - 10]], { w: [7.4, 5.6, 4.4], lw, cuff: 0, skin: C.trou, skinS: C.trouS });
    // the bare ankle + foot (side view), the trouser rolled once
    const ax = footN[0], ay = footN[1];
    s += `<path d="M${ax - 4},${ay - 14} L${ax + 4},${ay - 14} L${ax + 3.4},${ay - 4} Q${ax + 6},${ay} ${ax + 13},${ay + 1.4} Q${ax + 15.4},${ay + 3.4} ${ax + 13},${ay + 5.4} L${ax - 3.4},${ay + 5.4} Q${ax - 5.6},${ay + 2} ${ax - 4},${ay - 4} Z" fill="${C.skin}" ${ik(lw)}/>`;
    s += `<path d="M${ax + 2.6},${ay - 3} q1.2,1 0.4,2.4 M${ax - 2},${ay - 8} q1,2 0,4" stroke="${C.skinS}" stroke-width="0.5" fill="none"/>` + [0, 1, 2, 3].map((i) => `<path d="M${ax + 13 - i * 1.6},${ay + 5.4} l0.4,-1.6" stroke="${C.skinS}" stroke-width="0.35"/>`).join("") + `<ellipse cx="${ax - 1.2}" cy="${ay - 5}" rx="1.4" ry="1.1" fill="${C.skinL}" opacity="0.6"/>`;
    s += `<path d="M${ax - 5.4},${ay - 15} L${ax + 5.4},${ay - 15} L${ax + 5},${ay - 10.6} L${ax - 5},${ay - 10.6} Z" fill="${C.trouS}" ${ik(lw)}/>`;
    if (st.boot ?? 1) s += `<g transform="translate(${ax + 26},-2) rotate(-80)"><path d="M-4,-14 L4,-14 L4,-2 Q12,-1 13,4 L-4,4 Z" fill="${C.boot}" ${ik(lw)}/><path d="M-3,-12 L3,-12" stroke="${C.bootL}" stroke-width="0.8"/></g><path d="M${ax + 18},-1 q6,-3 12,-1 q-2,2 -12,1 Z" fill="${f("#8a8a90")}" ${ik(lw * 0.7)}/>`;
    // hands folded in the lap
    const hx = -6 + (st.nod ?? 1) * 2.4, hy = -131;   // asleep: the head tipped onto the chest
    const tiltP = (st.tilt ?? 22) - rise * 14;
    s += RZ(shirtArm([[-22, -110], [-26, -80], [6, -62]], "rest", true, { twist: 0 }).svg + neckTo(-11, -111, hx, hy, tiltP, 1.15, 10, 3.6, 4.8, C, lw) + head(hx, hy, tiltP, { sleep: st.sleep ?? 1 }) + shirtArm([[0, -110], [8, -82], [12, -64]], "rest", false, { twist: 0 }).svg);
    face = { x: x + hx * k, y: y + hy * k, r: 16 * k };
    handOut = { x: x + (ax) * k, y: y + (ay - 6) * k };   // the bare ankle
  } else if (pose === "pour") {
    // bent at the hips toward d, pouring the sack onto the step; the hole leaks behind him
    s += `<ellipse cx="0" cy="0" rx="30" ry="4.4" fill="url(#ssoft)"/>`;
    s += [-1, 1].map((g) => arm([[g * 6, -92], [g * 7 + d * 3, -48], [g * 8, -10]], { w: [6.4, 5, 4], lw, cuff: 0, skin: g === d ? C.trou : C.trouS, skinS: C.trouS })).join("");
    s += [-1, 1].map((g) => `<path d="M${g * 8 - 4},-10 L${g * 8 + 4},-10 Q${g * 8 + d * 12},-4 ${g * 8 + d * 12},2 L${g * 8 - 4},2 Z" fill="${C.boot}" ${ik(lw)}/>`).join("");
    const ang = d * 34, hip = [-d * 2, -92], ra = ang * Math.PI / 180;
    const R = (px, py) => [hip[0] + px * Math.cos(ra) - py * Math.sin(ra), hip[1] + px * Math.sin(ra) + py * Math.cos(ra)];   // torso space: hips 0,0, shoulders 0,-48
    const shoulder = R(0, -48), shN = R(d * 15, -44), shF = R(-d * 13, -44), hd = R(d * 4, -67);
    s += `<g transform="translate(${n(hip[0])},${n(hip[1])}) rotate(${n(ang)}) translate(0,-48)">${vest(0, 0, 0)}</g>`;
    const SX = shoulder[0] + d * 16, SY = -84, sr = d * 122;
    const sackSvg = `<g transform="translate(${n(SX)},${n(SY)}) rotate(${sr})">${sack({ empty: st.empty || 0, lw, light: f })}</g>`;
    const rotP = (px, py) => { const a = sr * Math.PI / 180; return [SX + px * Math.cos(a) - py * Math.sin(a), SY + px * Math.sin(a) + py * Math.cos(a)]; };
    const mouthPt = rotP(-1, -17), bottomPt = rotP(-4, 13);
    s += shirtArm(ik2(shF, bottomPt, 26, 24, d > 0 ? 1 : -1), "claw", d < 0).svg;
    s += sackSvg;
    const st0 = rotP(0, -22);
    s += Array.from({ length: 40 }, (_, i) => { const u = i / 40, yy = lerp(st0[1], -1, u); return `<circle cx="${n(st0[0] + jit(i * 2.3, 0.6 + u * 1.6) + d * u * 4)}" cy="${n(yy)}" r="${n(0.9 - u * 0.2)}" fill="${f(S.millet)}" opacity="0.95"/>`; }).join("");
    const hole = rotP(9.3, 12.4);
    holeOut = { x: x + hole[0] * k, y: y + hole[1] * k, rot: sr };
    if ((st.leak ?? 1) > 0) s += Array.from({ length: 16 }, (_, i) => `<circle cx="${n(hole[0] + jit(i * 4.1, 0.5))}" cy="${n(lerp(hole[1], -1, i / 16))}" r="0.95" fill="${f(S.millet)}" stroke="${f(S.milletS)}" stroke-width="0.2"/>`).join("");
    const tiltQ = ang * 0.7 + (st.still ? 0 : 2 * drift(t, 21, 0.2));
    s += neckTo(shoulder[0], shoulder[1] + 1, hd[0], hd[1], tiltQ, 1.15, 10, 3.8, 5, C, lw);
    s += head(hd[0], hd[1], tiltQ, { lookY: 0.9, look: d * 0.3 });
    s += shirtArm(ik2(shN, mouthPt, 26, 24, d > 0 ? 1 : -1), "fist", d < 0).svg;
    face = { x: x + hd[0] * k, y: y + hd[1] * k, r: 16 * k };
    handOut = { x: x + st0[0] * k, y: y + st0[1] * k };
  } else {
    // standing: talk, stern, a raised warning finger
    s += `<ellipse cx="0" cy="0" rx="26" ry="4.4" fill="url(#ssoft)"/>`;
    s += [-1, 1].map((g) => arm([[g * 7, -92], [g * 7.6, -50], [g * 8, -10]], { w: [6.6, 5.2, 4.2], lw, cuff: 0, skin: C.trou, skinS: C.trouS })).join("");
    s += [-1, 1].map((g) => `<path d="M${g * 8 - 4},-10 L${g * 8 + 4},-10 Q${g * 8 + d * 12},-4 ${g * 8 + d * 12},2 L${g * 8 - 4},2 Z" fill="${C.boot}" ${ik(lw)}/>`).join("");
    s += shirtArm([[-d * 15, -136], [-d * 19, -110], [-d * 17, -88]], "rest", d > 0).svg;
    s += vest(0, -140, 0);
    const tiltS = d * 2 + (st.still ? 0 : 1.8 * drift(t, 23, 0.18));
    s += neckTo(0, -139, 0, -165, tiltS, 1.15, 10, 3.8, 5, C, lw);
    s += head(0, -165, tiltS, {});
    if (st.finger) s += shirtArm([[d * 15, -136], [d * 26, -118], [d * 24, -150]], "point", d < 0, { twist: 0 }).svg;
    else s += shirtArm([[d * 15, -136], [d * 19, -110], [d * 17, -88]], "rest", d < 0).svg;
    face = { x, y: y - 165 * k, r: 16 * k };
  }
  return { svg: `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(4)})">${s}</g>`, face, hand: handOut, hole: holeOut };
}

// ================================================================ GRANDMA bodies (alive: bunica, dead: strigoi). cm: feet 0,
// hips -84, shoulders -128, head centre -149 (head x1.15). Alive: ie blouse with red embroidery, black pieptar vest, dark
// skirt, a striped catrinta apron. Dead: the same cut in a black burial dress, earth on the hem.
function gmBody(st, dead) {
  const f = lightOf(st), C = bunicaColors(dead, f), d = (st.dir ?? 1) < 0 ? -1 : 1, pose = st.pose || "stand", t = st.t || 0, lw = 0.6;
  const who = dead > 0.5 ? "strigoi" : "bunica", HC = handColors(who, f);
  const HCd = dead > 0.5 ? Tc(HANDC.strigoi, f) : HC;
  const armO = (hpose, mir, extra = {}) => ({ w: dead > 0.5 ? [3.4, 2.6, 1.9] : [3.8, 3.1, 2.3], lw, cuff: dead > 0.5 ? 0.84 : 0.8, style: dead > 0.5 ? "ragged" : "stitch", sleeve: C.blouse, sleeveS: C.blouseS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, bones: dead > 0.5, seed: mir ? 3 : 7, rim: st.rim || 0, hand: { who, pose: hpose, C: HCd, lw, mirror: mir, nail: st.nail, packed: st.packed, ...extra } });
  const head = (hx, hy, tilt, extra = {}) => `<g transform="translate(${n(hx)},${n(hy)}) rotate(${n(tilt)}) scale(1.15)">${bunicaHead({ dead, fx: d * 0.3, ...st, ...extra }, C)}</g>`;
  const earth = (x0, x1, y0) => dead > 0.5 ? Array.from({ length: 9 }, (_, i) => cut(lerp(x0, x1, hash(i * 3.3 + 1)), y0 + jit(i * 5.1, 3), 2.4 + hash(i) * 3, 1.2 + hash(i * 2) * 1.6, 200 + i, f(i % 3 ? S.earth : S.earthL), `opacity="0.85"`)).join("") : "";
  let s = "", face, hand = null, hands = [];
  const torso = (ox, oy, ang) => {   // shoulders centre at (ox, oy), torso hangs 44 cm to the hips, rotated ang deg
    let v = `<g transform="translate(${n(ox)},${n(oy)}) rotate(${n(ang)})">`;
    const sd = dead > 0.5 ? 6 : 0;   // the dead slope: shoulders dropped, the neck long
    v += `<path d="M-14,${sd} Q-18,20 -17,44 L17,44 Q18,20 14,${sd} Q${dead > 0.5 ? "8,-1 0,-2 Q-8,-1" : "0,-3"} -14,${sd} Z" fill="${C.blouse}" ${ik(lw)}/>`;
    v += `<path d="M-15,${sd + 2} Q-17.6,22 -16.6,44 L-4.4,44 L-3.4,6 L-6.6,${sd * 0.3} Z M15,${sd + 2} Q17.6,22 16.6,44 L4.4,44 L3.4,6 L6.6,${sd * 0.3} Z" fill="${C.vest}" ${ik(lw)}/>`;
    if (dead < 0.5) v += [-1, 1].map((g) => `<path d="M${g * 8},12 Q${g * 12},10 ${g * 15},14 M${g * 7},22 Q${g * 11},20 ${g * 15.6},24" stroke="${C.stitch}" stroke-width="1" fill="none"/>` + [16, 26, 34].map((yy) => `<circle cx="${g * 10}" cy="${yy}" r="1" fill="${C.stitch}"/>`).join("")).join("") + stitchBand([-3, 2], [-3, 30], 2, C.stitch, "#1a1016", 0.3) + stitchBand([3, 2], [3, 30], 2, C.stitch, "#1a1016", 0.3);
    else v += `<path d="M-3.2,4 L-3.2,44 M3.2,4 L3.2,44" stroke="${C.blouseS}" stroke-width="0.6"/>` + [10, 18, 26, 34].map((yy) => `<circle cx="0" cy="${yy}" r="0.7" fill="${C.scarfL}"/>`).join("");
    v += `<path d="M-6.6,0 Q0,5 6.6,0" stroke="${C.blouseS}" stroke-width="1.6" fill="none"/>`;
    return v + `</g>`;
  };
  const skirt = (path, hemY, x0, x1) => {
    let v = `<path d="${path}" fill="${C.skirt}" ${ik(lw)}/>`;
    if (dead < 0.5) v += Array.from({ length: 6 }, (_, i) => `<path d="M${n(lerp(x0 * 0.6, x1 * 0.6, (i + 0.5) / 6))},${n(hemY - 40)} L${n(lerp(x0 * 0.92, x1 * 0.92, (i + 0.5) / 6))},${n(hemY - 2)}" stroke="${i % 2 ? C.apronS : "#e0b040"}" stroke-width="${i % 2 ? 1.6 : 0.6}" opacity="0.85"/>`).join("");
    else v += Array.from({ length: 5 }, (_, i) => `<path d="M${n(lerp(x0 * 0.6, x1 * 0.6, (i + 0.5) / 5))},${n(hemY - 40)} Q${n(lerp(x0 * 0.8, x1 * 0.8, (i + 0.5) / 5) + jit(i, 2))},${n(hemY - 20)} ${n(lerp(x0 * 0.92, x1 * 0.92, (i + 0.5) / 5))},${n(hemY - 2)}" stroke="${C.blouseS}" stroke-width="0.8" fill="none" opacity="0.9"/>`).join("") + earth(x0 + 2, x1 - 2, hemY - 3);
    return v;
  };
  if (pose === "stand") {
    s += `<ellipse cx="0" cy="0" rx="22" ry="3.6" fill="url(#ssoft)"/>`;
    s += [-1, 1].map((g) => `<path d="M${g * 4},-6 L${g * 4},-1 Q${g * 6 + d * 4},1 ${g * 9 + d * 4},-1 L${g * 9},-6 Z" fill="${dead > 0.5 ? C.skin : "#2a201c"}" ${ik(lw)}/>`).join("");
    if (dead > 0.5) s += [-1, 1].map((g) => `<path d="M${g * 9 + d * 3},-1 l${d * 1.6},1.2 M${g * 8 + d * 3.6},-2 l${d * 1.4},1.4" stroke="${HCd.nail}" stroke-width="0.6"/>`).join("");
    s += skirt(`M-16,-84 Q-22,-40 -21,-5 Q0,-1 21,-5 Q22,-40 16,-84 Z`, -5, -21, 21);
    const dd = dead > 0.5, sy = dd ? -121 : -125, aL = st.armLen || (dd ? [31, 31] : [26, 24]);   // dead: sloped shoulders, arms too long (hands at the knee)
    const SL = [-d * 13, sy], SR = [d * 13, sy];
    const tgF = st.reachF || (dd ? [-d * 16, -60] : [-d * 15, -76]), tgN = st.reach || (dd ? [d * 16, -60] : [d * 15, -76]);
    const AF = limbHand(ik2(SL, tgF, aL[0], aL[1], d > 0 ? 1 : -1), 1, armO("rest", d > 0, dd ? { twist: d * 4 } : {}));
    s += AF.svg + torso(0, -128, 0);
    const tiltG = (st.tilt ?? (dd ? 8 * d : 0)) + d * 2 + (st.still ? 0 : (dd ? 3 : 2) * drift(t, 11, 0.12));
    s += neckTo(0, -126, 0, -149, tiltG, 1.15, 9, dd ? 3.2 : 3.6, dd ? 4.8 : 4.4, { skin: C.skinS, skinS: C.skinS }, lw);
    s += head(0, -149, tiltG);
    const AN = limbHand(ik2(SR, tgN, aL[0], aL[1], d > 0 ? 1 : -1), 1, armO(st.reach ? (st.handPose || "reach") : "rest", d < 0));
    if (st.handPose !== "none") s += AN.svg;   // "none": the caller draws this arm + hand itself (the doorway grab)
    face = { x: 0, y: -149, r: 17 }; hand = AN.tip; hands = [AF.tip, AN.tip];
  } else if (pose === "sit") {
    // on a low three-legged stool, leaning toward d, the near hand on the blanket
    const W0 = f("#7a4a28");
    s += `<ellipse cx="0" cy="0" rx="30" ry="4" fill="url(#ssoft)"/>`;
    s += [[-10, -36, -14, 0], [10, -36, 14, 0], [0, -36, 0, -2]].map(([a, b, c, e2]) => `<path d="M${a},${b} L${c},${e2}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${a},${b} L${c},${e2}" stroke="${W0}" stroke-width="2.8" stroke-linecap="round"/>`).join("");
    s += `<path d="M-15,-40 L15,-40 L14,-34 L-14,-34 Z" fill="${f("#a06a3a")}" ${ik(lw)}/>`;
    s += [-1, 1].map((g) => `<path d="M${d * 22 + g * 4},-6 L${d * 22 + g * 4},-1 Q${d * 25 + g * 4},1 ${d * 29 + g * 4},-1 L${d * 28 + g * 4},-6 Z" fill="#2a201c" ${ik(lw)}/>`).join("");
    const X = (v) => n(v * d);
    s += skirt(`M${X(-15)},-44 Q${X(-4)},-50 ${X(8)},-48 Q${X(30)},-50 ${X(33)},-40 Q${X(34)},-22 ${X(33)},-5 Q${X(22)},-2 ${X(14)},-5 Q${X(14)},-24 ${X(10)},-32 Q${X(0)},-33 ${X(-15)},-34 Z`, -5, d > 0 ? 12 : -33, d > 0 ? 33 : -12);
    const lean = (st.lean ?? 14) * d, hip = [-d * 4, -42], ra = lean * Math.PI / 180;
    const R = (px, py) => [hip[0] + px * Math.cos(ra) - py * Math.sin(ra), hip[1] + px * Math.sin(ra) + py * Math.cos(ra)];
    const SF = R(-d * 12, -42), SN = R(d * 12, -42), HD = R(d * 2, -63);
    const tgN = st.reach || [d * 44, -62], tgF = st.reachF || [d * 22, -46];
    const AF = limbHand(ik2(SF, tgF, 25, 23, d > 0 ? 1 : -1), 1, armO("rest", d < 0));
    s += AF.svg + `<g transform="translate(${n(hip[0])},${n(hip[1])}) rotate(${n(lean)}) translate(0,-44)">${torso(0, 0, 0)}</g>`;
    const hx = HD[0], hy = HD[1], tiltB = (st.tilt ?? d * 10) + (st.still ? 0 : 2.2 * drift(t, 19, 0.16)), NB = R(0, -43);
    s += neckTo(NB[0], NB[1], hx, hy, tiltB, 1.15, 9, 3.6, 4.4, { skin: C.skinS, skinS: C.skinS }, lw);
    s += head(hx, hy, tiltB);
    const AN = limbHand(ik2(SN, tgN, 25, 23, d > 0 ? 1 : -1), 1, armO(st.handPose || "flat", d < 0));
    s += AN.svg;
    face = { x: hx, y: hy, r: 17 }; hand = AN.tip; hands = [AF.tip, AN.tip];
  } else if (pose === "crouch") {
    // side view facing d: knees up, back rounded, head low and forward, the near arm down to the floor
    s += `<ellipse cx="${d * 6}" cy="0" rx="34" ry="4" fill="url(#ssoft)"/>`;
    s += `<path d="M${-d * 22},-2 Q${-d * 26},-30 ${-d * 16},-52 Q${-d * 4},-74 ${d * 12},-76 Q${d * 26},-74 ${d * 30},-60 Q${d * 32},-40 ${d * 28},-20 Q${d * 26},-4 ${d * 20},-2 Z" fill="${C.skirt}" ${ik(lw)}/>`;
    s += `<path d="M${d * 6},-70 Q${d * 20},-60 ${d * 22},-24 M${-d * 12},-50 Q${-d * 2},-34 ${d * 4},-6" stroke="${C.blouseS}" stroke-width="0.8" fill="none" opacity="0.9"/>` + earth(d > 0 ? -18 : -24, d > 0 ? 24 : 18, -3);
    s += `<path d="M${d * 20},-4 Q${d * 26},-6 ${d * 32},-2 Q${d * 30},1 ${d * 20},0 Z" fill="${C.skin}" ${ik(lw)}/>`;
    const SF = [d * 4, -86], SN = [d * 14, -84];
    const AF = limbHand(ik2(SF, st.reachF || [d * 22, -30], 24, 22, d > 0 ? -1 : 1), 1, armO("rest", d < 0));
    s += AF.svg;
    s += `<path d="M${-d * 16},-56 Q${-d * 20},-84 ${-d * 4},-98 Q${d * 12},-104 ${d * 22},-92 Q${d * 26},-80 ${d * 20},-68 Q${d * 6},-60 ${-d * 16},-56 Z" fill="${C.skirt}" ${ik(lw)}/>`;
    s += `<path d="M${-d * 12},-62 Q${-d * 10},-86 ${d * 4},-96" stroke="${C.scarfL}" stroke-width="1" fill="none" opacity="0.6"/>`;
    const hx = d * 32, hy = -92;
    s += `<g transform="translate(${n(hx)},${n(hy)}) scale(${d * 1.15},1.15) rotate(${n(st.tilt ?? 24)})">${bunicaProfile({ dead, ...st }, C)}</g>`;
    const AN = limbHand(ik2(SN, st.reach || [d * 44, -2], 24, 22, d > 0 ? -1 : 1), 1, armO(st.handPose || "point", d < 0));
    s += AN.svg;
    face = { x: hx, y: hy, r: 15 }; hand = AN.tip; hands = [AF.tip, AN.tip];
  } else if (pose === "back") {
    // crouched, seen from behind: a dark mound, the scarf's point down her back, the elbows working as she counts
    const cnt = st.count ?? 1, el = Math.sin(t * 5.2) * 3 * cnt;
    s += `<ellipse cx="0" cy="0" rx="40" ry="5" fill="url(#ssoft)"/>`;
    // the hands on the step at both sides, attached to the arms that come out from under the shoulders
    const SL = [-15, -60], SR = [15, -60];
    const AL = limbHand([SL, [-28 - el * 0.4, -34], [-30, -6]], 1, armO("claw", false, { twist: 0 }));
    const AR = limbHand([SR, [30 + el, -36 + el], [34 + el * 0.6, -4]], 1, armO("point", true, { twist: 0 }));
    s += AL.svg + AR.svg;
    s += `<path d="M-30,-2 Q-36,-30 -24,-56 Q-12,-74 0,-74 Q12,-74 24,-56 Q36,-30 30,-2 Q0,4 -30,-2 Z" fill="${C.skirt}" ${ik(lw)}/>` + earth(-28, 28, -2);
    s += `<path d="M-18,-50 Q-22,-26 -24,-4 M18,-50 Q22,-26 24,-4 M0,-60 Q-2,-30 0,-2" stroke="${C.blouseS}" stroke-width="0.8" fill="none"/>`;
    s += `<path d="M-18,-64 Q-20,-80 -10,-86 Q0,-90 10,-86 Q20,-80 18,-64 Q0,-56 -18,-64 Z" fill="${C.blouse}" ${ik(lw)}/>`;
    // the head from behind: the scarf, its knot hidden, the point down the back
    s += `<g transform="translate(0,-92) scale(1.15)"><path d="M-12.6,4 C-14.6,-10 -8,-19 0,-19.4 C8,-19 14.6,-10 12.6,4 Q12,10 9,13 L0,30 L-9,13 Q-12,10 -12.6,4 Z" fill="${C.scarf}" ${ik(lw)}/><path d="M-6,-16 Q0,-18 6,-16 M-10,-6 Q-11,4 -7,12 M10,-6 Q11,4 7,12" stroke="${C.scarfL}" stroke-width="0.8" fill="none" opacity="0.55"/><path d="M0,-6 L0,28" stroke="${C.scarfS}" stroke-width="0.6" opacity="0.8"/></g>`;
    s += strands({ x0: -9, x1: -6, y0: -84, len: 9, cnt: 3, seed: 51, t, sway: 0.6, col: C.hair, w: 0.4 });
    face = { x: 0, y: -92, r: 15 }; hand = AR.tip; hands = [AL.tip, AR.tip];
  } else if (pose === "kneel") {
    // on her knees, bowed right over the floor toward us: the hunched back rises behind the bowed head, we see the top
    // of the scarf and the brow, eyes locked on the grains; both arms reach down, fingers splayed like rakes in the grain
    // F34: crouch 0..1 = upright with the grip just released (fingers uncurling, shoulders high) -> down on her knees; span = how far the raking hands spread (cm)
    const cr = clamp(st.crouch ?? 1), c2 = ease(clamp((cr - 0.2) / 0.8)), rk = 0, ph = t * 6.5, tapL = Math.max(0, Math.sin(ph)) * cr, tapR = Math.max(0, -Math.sin(ph)) * cr, stp = Math.floor(ph / 6.2832) % 3, sp = st.span ?? 40, rise = (1 - ease(cr)) * 20;
    s += `<ellipse cx="0" cy="0" rx="46" ry="5" fill="url(#ssoft)"/>`;
    s += `<path d="M-30,-2 Q-36,-22 -24,-40 L24,-40 Q36,-22 30,-2 Q0,3 -30,-2 Z" fill="${C.skirt}" ${ik(lw)}/>` + earth(-28, 28, -2);
    s += `<g transform="translate(0,${n(-rise)}) scale(1,${n(1 + (1 - ease(cr)) * 0.12)})">`;
    // R2 FIX6: one continuous dress: a skirt-coloured panel from the torso hem down over the skirt top, so no blue shows at her waist while the torso is lifted/stretched
    { const yb = (-40 + rise + 6) / (1 + (1 - ease(cr)) * 0.12); s += `<path d="M-25,-44 L25,-44 Q31,${n((-44 + yb) / 2)} 29,${n(yb)} L-29,${n(yb)} Q-31,${n((-44 + yb) / 2)} -25,-44 Z" fill="${C.skirt}"/>`; }
    // the hunched back (seen over the head), then the shoulders rolled forward
    s += `<path d="M-24,-40 Q-30,-66 -16,-80 Q0,-90 16,-80 Q30,-66 24,-40 Z" fill="${C.blouse}" ${ik(lw)}/><path d="M-10,-82 Q0,-88 10,-82" stroke="${C.blouseS}" stroke-width="1.2" fill="none"/><path d="M0,-86 L0,-46" stroke="${C.blouseS}" stroke-width="0.7" opacity="0.8"/>`;
    s += `<path d="M-14,-82 Q-34,-84 -38,-60 L-26,-52 Q-20,-66 -10,-70 Z M14,-82 Q34,-84 38,-60 L26,-52 Q20,-66 10,-70 Z" fill="${C.vest}" ${ik(lw)}/>`;
    const SL = [-30, -64], SR = [30, -64], hpz = cr < 0.12 ? "grip" : cr < 0.5 ? "claw" : "rake";
    // R2 R1-35: the hands take turns: one lifts clear and plants its fingertips on the NEXT kernel (a 3 cm step per cycle) while the other is down
    const AL = limbHand(ik2(SL, [-sp + 3 * stp, lerp(-40, 2, c2) + rise - 5 * tapL * c2], 32, 32, -1), 1, armO(hpz, false, { twist: 8 }));
    const AR = limbHand(ik2(SR, [sp + 2 - 3 * stp, lerp(-40, 3, c2) + rise - 5 * tapR * c2], 32, 32, 1), 1, armO(hpz, true, { twist: -8 }));
    s += AL.svg + AR.svg;
    // the bowed head, low in front of the chest: crown first (tilted forward = squashed, scarf top big), eyes down
    s += `<g transform="translate(0,-56) rotate(${n(4 * drift(t, 47, 0.2))}) scale(1.15,0.86)">${bunicaHead({ dead, fx: 0, ...st, lookY: 1, look: st.look ?? 0, count: st.count ?? 1, blink: 0.25 }, C)}</g>`;
    s += `<path d="M-16,-62 C-17,-84 -9,-94 0,-94 C9,-94 17,-84 16,-62 C10,-70 -10,-70 -16,-62 Z" fill="${C.scarf}" ${ik(lw)}/><path d="M-10,-86 Q0,-92 10,-86 M-13,-76 Q0,-82 13,-76" stroke="${C.scarfL}" stroke-width="0.8" fill="none" opacity="0.6"/>`;
    s += `</g>`;
    face = { x: 0, y: -56 - rise, r: 17 }; hand = AR.tip; hands = [AL.tip, AR.tip];
  }
  return { s, face, hand, hands };
}
const placeOut = (x, y, k, r) => {
  const P2 = (p) => p && ({ x: x + (p.x ?? p[0]) * k, y: y + (p.y ?? p[1]) * k });
  return { svg: `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(4)})">${r.s}</g>`, face: { x: x + r.face.x * k, y: y + r.face.y * k, r: r.face.r * k }, hand: P2(r.hand), hands: r.hands.map(P2) };
};
export function bunica(x, y, k, st = {}) { return placeOut(x, y, k, gmBody({ pose: "sit", ...st }, 0)); }
export function strigoi(x, y, k, st = {}) { return placeOut(x, y, k, gmBody({ night: 0.5, ...st }, 1)); }

// ================================================================ SET PARTS
function boards(x0, x1, y0, y1, bw, col, colS, grain, seed, lw = 3) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, col);
  for (let x = x0, i = 0; x < x1; x += bw, i++) {
    s += rect(x, y0, bw, y1 - y0, mix(col, colS, hash(seed + i) * 0.35));
    s += `<path d="M${n(x)},${n(y0)} L${n(x)},${n(y1)}" stroke="${colS}" stroke-width="${lw}"/>`;
    for (let g = 0; g < 3; g++) { const gx = x + bw * (0.25 + g * 0.25) + jit(seed + i * 5 + g, 6); s += `<path d="M${n(gx)},${n(y0)} C${n(gx + jit(seed + i + g * 7, 8))},${n(lerp(y0, y1, 0.3))} ${n(gx + jit(seed + i * 3 + g, 10))},${n(lerp(y0, y1, 0.7))} ${n(gx)},${n(y1)}" stroke="${grain}" stroke-width="1.6" fill="none" opacity="0.4"/>`; }
    if (hash(seed + i * 9) > 0.55) { const ky = lerp(y0, y1, hash(seed + i * 13)); s += `<ellipse cx="${n(x + bw * 0.5)}" cy="${n(ky)}" rx="${n(bw * 0.12)}" ry="${n(bw * 0.2)}" fill="none" stroke="${grain}" stroke-width="2" opacity="0.5"/><ellipse cx="${n(x + bw * 0.5)}" cy="${n(ky)}" rx="${n(bw * 0.05)}" ry="${n(bw * 0.09)}" fill="${grain}" opacity="0.5"/>`; }
  }
  return s;
}
function plank(x0, x1, y0, y1, bh, col, colS, seed, lw = 3) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, col);
  for (let y = y0, i = 0; y < y1; y += bh, i++) { s += rect(x0, y, x1 - x0, bh, mix(col, colS, hash(seed + i) * 0.4)) + `<path d="M${n(x0)},${n(y)} L${n(x1)},${n(y)}" stroke="${colS}" stroke-width="${lw}"/>`; for (let j = 0; j < 3; j++) { const jx = x0 + hash(seed + i * 7 + j) * (x1 - x0); s += `<path d="M${n(jx)},${n(y)} l0,${n(bh)}" stroke="${colS}" stroke-width="${lw * 0.7}"/>`; } }
  return s;
}
// floorboards in a gentle perspective: rows toward a horizon line (y0 far, y1 near)
function floor(x0, x1, y0, y1, col, colS, grain, seed, rows = 9) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, col);
  for (let i = 0; i < rows; i++) {
    const a = y0 + (y1 - y0) * Math.pow(i / rows, 1.6), b = y0 + (y1 - y0) * Math.pow((i + 1) / rows, 1.6);
    s += rect(x0, a, x1 - x0, b - a, mix(col, colS, hash(seed + i) * 0.35)) + `<path d="M${n(x0)},${n(a)} L${n(x1)},${n(a)}" stroke="${colS}" stroke-width="${n(1 + i * 0.5)}"/>`;
    for (let j = 0; j < 3; j++) { const jx = x0 + hash(seed + i * 7 + j) * (x1 - x0); s += `<path d="M${n(jx)},${n(a)} l0,${n(b - a)}" stroke="${colS}" stroke-width="${n(1 + i * 0.4)}"/>`; }
    s += `<path d="M${n(x0)},${n(lerp(a, b, 0.5))} Q${n((x0 + x1) / 2)},${n(lerp(a, b, 0.5) + jit(seed + i, 3))} ${n(x1)},${n(lerp(a, b, 0.5))}" stroke="${grain}" stroke-width="${n(0.6 + i * 0.25)}" fill="none" opacity="0.35"/>`;
  }
  return s;
}
// a carved sun rosette (Maramures gate / door motif): six petals in a circle, chip-carved
function rosette(x, y, r, col, colS, colL) {
  let s = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${colS}" stroke-width="${n(r * 0.08)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 1.12)}" fill="none" stroke="${colL}" stroke-width="${n(r * 0.03)}" opacity="0.6"/>`;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s += `<path d="M${n(x)},${n(y)} Q${n(x + Math.cos(a - 0.5) * r * 0.75)},${n(y + Math.sin(a - 0.5) * r * 0.75)} ${n(x + Math.cos(a) * r)},${n(y + Math.sin(a) * r)} Q${n(x + Math.cos(a + 0.5) * r * 0.75)},${n(y + Math.sin(a + 0.5) * r * 0.75)} ${n(x)},${n(y)} Z" fill="${colS}" opacity="0.75"/><path d="M${n(x)},${n(y)} Q${n(x + Math.cos(a - 0.45) * r * 0.7)},${n(y + Math.sin(a - 0.45) * r * 0.7)} ${n(x + Math.cos(a) * r * 0.97)},${n(y + Math.sin(a) * r * 0.97)}" stroke="${colL}" stroke-width="${n(r * 0.035)}" fill="none" opacity="0.7"/>`; }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; s += `<path d="M${n(x + Math.cos(a) * r * 1.02)},${n(y + Math.sin(a) * r * 1.02)} L${n(x + Math.cos(a + 0.13) * r * 1.1)},${n(y + Math.sin(a + 0.13) * r * 1.1)} L${n(x + Math.cos(a + 0.26) * r * 1.02)},${n(y + Math.sin(a + 0.26) * r * 1.02)} Z" fill="${colS}" opacity="0.6"/>`; }
  return s + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.1)}" fill="${colS}"/>`;
}
// a rope-twist carving along a vertical post (x centre, y0..y1, width w)
function ropeCarve(x, y0, y1, w, col, colS, colL) {
  let s = rect(x - w / 2, y0, w, y1 - y0, col);
  for (let y = y0, i = 0; y < y1; y += w * 0.7, i++) s += `<path d="M${n(x - w / 2)},${n(y)} Q${n(x)},${n(y + w * 0.1)} ${n(x + w / 2)},${n(y + w * 0.6)}" stroke="${colS}" stroke-width="${n(w * 0.12)}" fill="none"/><path d="M${n(x - w / 2)},${n(y + w * 0.12)} Q${n(x)},${n(y + w * 0.22)} ${n(x + w / 2)},${n(y + w * 0.72)}" stroke="${colL}" stroke-width="${n(w * 0.05)}" fill="none" opacity="0.6"/>`;
  return s + `<path d="M${n(x - w / 2)},${n(y0)} L${n(x - w / 2)},${n(y1)} M${n(x + w / 2)},${n(y0)} L${n(x + w / 2)},${n(y1)}" ${ik(2)}/>`;
}
// a braid of garlic heads on a straw plait, hanging from (x, y), n heads, scale k (px per cm)
function garlicBraid(x, y, cnt, k, f = (c) => c, seed = 1) {
  const g = f(S.garlic), gS = f(S.garlicS), straw = f("#c8a860"), strawS = f("#8a6a30");
  let s = `<path d="M${n(x)},${n(y)} Q${n(x + jit(seed, 2) * k)},${n(y + cnt * 4 * k)} ${n(x + jit(seed + 1, 3) * k)},${n(y + cnt * 7 * k)}" stroke="${strawS}" stroke-width="${n(2.4 * k)}" fill="none"/><path d="M${n(x)},${n(y)} Q${n(x + jit(seed, 2) * k)},${n(y + cnt * 4 * k)} ${n(x + jit(seed + 1, 3) * k)},${n(y + cnt * 7 * k)}" stroke="${straw}" stroke-width="${n(1.6 * k)}" fill="none" stroke-dasharray="${n(2 * k)} ${n(1 * k)}"/>`;
  s += `<path d="M${n(x - 3 * k)},${n(y - 2 * k)} L${n(x + 3 * k)},${n(y - 2 * k)}" stroke="${strawS}" stroke-width="${n(1.2 * k)}"/>`;
  for (let i = 0; i < cnt; i++) {
    const side = i % 2 ? 1 : -1, cx = x + side * 3.4 * k + jit(seed + i * 3, 0.8) * k, cy = y + (4 + i * 6.4) * k, r = (3.2 + hash(seed + i) * 0.8) * k;
    s += `<g transform="rotate(${n(side * 18)} ${n(cx)} ${n(cy)})"><path d="M${n(cx - r)},${n(cy)} Q${n(cx - r)},${n(cy + r * 1.1)} ${n(cx)},${n(cy + r * 1.05)} Q${n(cx + r)},${n(cy + r * 1.1)} ${n(cx + r)},${n(cy)} Q${n(cx + r * 0.7)},${n(cy - r * 0.8)} ${n(cx)},${n(cy - r * 1.3)} Q${n(cx - r * 0.7)},${n(cy - r * 0.8)} ${n(cx - r)},${n(cy)} Z" fill="${g}" ${ik(Math.max(0.8, k * 0.35))}/>` +
      [-0.5, 0, 0.5].map((u) => `<path d="M${n(cx + u * r * 0.4)},${n(cy - r * 1.1)} Q${n(cx + u * r * 1.3)},${n(cy)} ${n(cx + u * r * 0.5)},${n(cy + r)}" stroke="${gS}" stroke-width="${n(k * 0.3)}" fill="none"/>`).join("") +
      `<path d="M${n(cx - r * 0.5)},${n(cy + r)} l${n(-r * 0.1)},${n(r * 0.3)} M${n(cx)},${n(cy + r * 1.05)} l0,${n(r * 0.3)} M${n(cx + r * 0.5)},${n(cy + r)} l${n(r * 0.1)},${n(r * 0.3)}" stroke="${gS}" stroke-width="${n(k * 0.25)}"/>` +
      `<path d="M${n(cx - r * 0.55)},${n(cy - r * 0.3)} Q${n(cx - r * 0.5)},${n(cy + r * 0.4)} ${n(cx - r * 0.2)},${n(cy + r * 0.7)}" stroke="#fff" stroke-width="${n(k * 0.45)}" fill="none" opacity="0.5" stroke-linecap="round"/></g>`;
  }
  return s;
}
// an iron lock plate with the big old keyhole, centre (x, y), scale k (px per cm); returns { svg, hole {x,y} }
function lockPlate(x, y, k, f = (c) => c, o = {}) {
  const ir = f(S.iron), irS = f(S.ironS), irL = f(S.ironL), ru = f(S.rust);
  let s = `<path d="M${n(x - 7 * k)},${n(y - 13 * k)} Q${n(x)},${n(y - 15 * k)} ${n(x + 7 * k)},${n(y - 13 * k)} L${n(x + 7.4 * k)},${n(y + 13 * k)} Q${n(x)},${n(y + 15 * k)} ${n(x - 7.4 * k)},${n(y + 13 * k)} Z" fill="${ir}" ${ik(Math.max(1.4, k * 0.35))}/>`;
  s += `<path d="M${n(x - 6 * k)},${n(y - 12 * k)} Q${n(x)},${n(y - 13.6 * k)} ${n(x + 6 * k)},${n(y - 12 * k)}" stroke="${irL}" stroke-width="${n(k * 0.35)}" fill="none" opacity="0.8"/>`;
  s += Array.from({ length: 9 }, (_, i) => cut(x + jit(i * 3.3 + 7, 5.6) * k, y + jit(i * 4.7 + 3, 11) * k, (0.6 + hash(i) * 1.2) * k, (0.4 + hash(i * 2) * 0.8) * k, 300 + i, ru, `opacity="0.55"`)).join("");
  s += [[-4.6, -10], [4.6, -10], [-4.6, 10.4], [4.6, 10.4]].map(([dx, dy]) => `<circle cx="${n(x + dx * k)}" cy="${n(y + dy * k)}" r="${n(1.1 * k)}" fill="${irL}" ${ik(Math.max(0.8, k * 0.2))}/><circle cx="${n(x + dx * k - 0.3 * k)}" cy="${n(y + dy * k - 0.3 * k)}" r="${n(0.35 * k)}" fill="#fff" opacity="0.35"/>`).join("");
  const hy = y + 1 * k;
  const hole = `M${n(x - 1.9 * k)},${n(hy)} A${n(2.6 * k)},${n(2.6 * k)} 0 1 1 ${n(x + 1.9 * k)},${n(hy)} L${n(x + 1.6 * k)},${n(hy + 5.6 * k)} L${n(x - 1.6 * k)},${n(hy + 5.6 * k)} Z`;
  s += `<path d="${hole}" fill="${o.holeFill || "#030305"}" ${ik(Math.max(0.8, k * 0.25))}/><path d="M${n(x - 2.4 * k)},${n(hy - 1.6 * k)} A${n(2.9 * k)},${n(2.9 * k)} 0 0 1 ${n(x + 1.6 * k)},${n(hy - 2.8 * k)}" stroke="${irL}" stroke-width="${n(k * 0.3)}" fill="none" opacity="0.7"/>`;
  return { svg: s, hole: { x, y: hy + 1.4 * k }, holePath: hole };
}
// the moon light: soft cut blobs in screen blend
const moonPool = (x, y, r, a = 1, squash = 0.5, seed = 5) => `<g ${SCR}>${lightBlobs(x, y, [r, r * 0.62, r * 0.32], S.moon, [0.1 * a, 0.12 * a, 0.14 * a], seed, squash)}</g>`;
const candleGlow = (x, y, r, a = 1, seed = 9) => `<g ${SCR}>${lightBlobs(x, y, [r, r * 0.6, r * 0.3, r * 0.12], S.amber, [0.08 * a, 0.12 * a, 0.16 * a, 0.3 * a], seed, 1)}</g>`;
function candle(x, y, k, t, f = (c) => c) {   // a beeswax candle in a little clay holder; flame flickers with t
  const fl = 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 7.3) * 0.05;
  return `<path d="M${n(x - 5 * k)},${n(y)} Q${n(x)},${n(y + 2.4 * k)} ${n(x + 5 * k)},${n(y)} L${n(x + 3.6 * k)},${n(y - 2 * k)} L${n(x - 3.6 * k)},${n(y - 2 * k)} Z" fill="${f("#9a5a30")}" ${ik(Math.max(0.8, k * 0.3))}/>` +
    rect(x - 1.3 * k, y - 11 * k, 2.6 * k, 9 * k, f("#e8c878"), ik(Math.max(0.8, k * 0.3))) + `<path d="M${n(x + 0.4 * k)},${n(y - 11 * k)} q0.2,${n(2 * k)} 0,${n(4 * k)}" stroke="${f("#f6e0a0")}" stroke-width="${n(k * 0.6)}" fill="none"/>` +
    [[-1.3, 3.2, 0.5], [0.9, 5.4, 0.45], [-0.2, 1.8, 0.4]].map(([dx, L, w]) => `<path d="M${n(x + dx * k)},${n(y - 11 * k)} q${n(-0.15 * k)},${n(L * 0.5 * k)} 0,${n(L * k)}" stroke="${f("#f4dc9a")}" stroke-width="${n(w * k)}" stroke-linecap="round" fill="none"/><circle cx="${n(x + dx * k)}" cy="${n(y - 11 * k + L * k)}" r="${n(w * 0.62 * k)}" fill="${f("#f4dc9a")}"/>`).join("") +
    `<path d="M${n(x - 2.4 * k)},${n(y - 2 * k)} q${n(1.2 * k)},${n(-1 * k)} ${n(2.4 * k)},${n(-0.4 * k)} q${n(1.4 * k)},${n(0.3 * k)} ${n(2.2 * k)},${n(0.4 * k)}" stroke="${f("#f4dc9a")}" stroke-width="${n(0.7 * k)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${n(x)},${n(y - 11 * k)} l0,${n(-1.2 * k)}" stroke="#2a1a10" stroke-width="${n(k * 0.3)}"/>` +
    `<path d="M${n(x)},${n(y - 11.6 * k - 5 * k * fl)} Q${n(x + 1.6 * k)},${n(y - 13 * k)} ${n(x)},${n(y - 11.4 * k)} Q${n(x - 1.6 * k)},${n(y - 13 * k)} ${n(x)},${n(y - 11.6 * k - 5 * k * fl)} Z" fill="#ffd36a"/><path d="M${n(x)},${n(y - 12 * k - 3 * k * fl)} Q${n(x + 0.7 * k)},${n(y - 12.6 * k)} ${n(x)},${n(y - 11.8 * k)} Q${n(x - 0.7 * k)},${n(y - 12.6 * k)} ${n(x)},${n(y - 12 * k - 3 * k * fl)} Z" fill="#fff6d8"/>` +
    candleGlow(x, y - 13 * k, 60 * k, 1, 9);
}
// the millet line along a wobbly path; returns kernels list (so a shot can pick a hero grain)
function milletLine(x0, x1, y, seed, r, cnt, o = {}) {
  const list = [];
  for (let i = 0; i < cnt; i++) {
    const u = i / (cnt - 1), x = lerp(x0, x1, u) + jit(seed + i * 1.1, r * 0.6), yy = y + Math.sin(u * 7 + seed) * r * 1.4 + jit(seed + i * 2.3, r * 0.9);
    if (o.gap && x > o.gap[0] && x < o.gap[1]) continue;
    list.push({ x, y: yy, r: r * (0.8 + hash(seed + i * 3.7) * 0.4), kind: "millet" });
    if (hash(seed + i * 5.1) > 0.5) list.push({ x: x + jit(seed + i * 6.1, r * 1.2), y: yy + jit(seed + i * 7.3, r * 1.6), r: r * 0.85, kind: "millet" });
  }
  return list;
}

// ================================================================ FRAME 0: the threshold at night
// She crouches on the outer edge of the step, side-on, counting along the millet line by the door sill; one long grey
// nail pressed on one grain. The door (faded blue, a carved sun rosette) and the garlic braid behind. Moon from the right.
export function threshold(t = 0, o = {}) {
  const night = o.night ?? 0.5, f = (c) => tone(c, night), push = clamp(o.push || 0), macro = clamp(o.macro || 0), lift = clamp(o.lift || 0), turn = clamp(o.eyeTurn || 0);
  const C = bunicaColors(1, (c) => tone(c, night * 0.7)), HC = Tc(HANDC.strigoi, (c) => tone(c, night * 0.35));
  let s = full(f("#2a3352"));
  // the wall + door + frame (behind everything)
  s += rect(-300, -300, 470, 1700, f("#e9e2d2")) + Array.from({ length: 14 }, (_, i) => cut(-200 + hash(i * 3.1) * 360, hash(i * 5.3) * 1300, 30 + hash(i) * 60, 10 + hash(i * 2) * 20, 400 + i, f("#cfc6b2"), `opacity="0.5"`)).join("");
  const door = f("#4f74a8"), doorS = f("#34507e"), doorL = f("#7a9ccc");
  s += boards(200, 1400, -300, 1360, 150, door, doorS, f("#22385c"), 21, 4);
  s += Array.from({ length: 26 }, (_, i) => cut(220 + hash(i * 7.1) * 860, hash(i * 3.9) * 1300, 4 + hash(i) * 14, 2 + hash(i * 2) * 4, 500 + i, f("#8a6a4a"), `opacity="0.6"`, 7, 0.35)).join("");   // flaked paint, wood underneath
  s += rect(300, 180, 700, 760, "none", `stroke="${doorS}" stroke-width="16" fill="none"`) + rect(292, 172, 716, 776, "none", `stroke="${doorL}" stroke-width="3" fill="none" opacity="0.6"`);
  s += rosette(650, 560, 190, door, f("#1c2e4e"), doorL) + rosette(650, 560, 70, door, f("#1c2e4e"), doorL);
  s += [[380, 260], [920, 260], [380, 860], [920, 860]].map(([x, y]) => rosette(x, y, 34, door, f("#1c2e4e"), doorL)).join("");
  s += ropeCarve(185, -300, 1360, 54, f("#7a5230"), f("#3e2414"), f("#a87a4a"));
  s += garlicBraid(128, 360, 9, 7.2, (c) => tone(c, night * 0.8), 3);
  // the sill beam, the stone step, the yard
  s += rect(-300, 1330, 1700, 62, f("#6a4428"), ik(3)) + `<path d="M-300,1340 L1400,1340" stroke="${f("#a07040")}" stroke-width="4" opacity="0.7"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${n(-200 + i * 180 + jit(i, 30))},1352 q40,8 90,2" stroke="${f("#3e2414")}" stroke-width="2.4" fill="none"/>`).join("");
  const st0 = f("#a8a99f"), stS = f("#6c6c68"), stL = f("#d8d8cc");
  s += `<path d="M-300,1392 L1400,1392 L1400,1700 L-300,1700 Z" fill="${st0}" ${ik(3)}/>`;
  s += Array.from({ length: 22 }, (_, i) => cut(-200 + hash(i * 2.3) * 1400, 1420 + hash(i * 4.1) * 260, 30 + hash(i) * 90, 8 + hash(i * 3) * 18, 600 + i, i % 3 ? stS : stL, `opacity="${n(0.18 + hash(i * 9) * 0.2)}"`)).join("");
  s += [[80, 1430, 260, 1520, 300, 1600], [700, 1640, 820, 1580, 980, 1620], [1000, 1420, 960, 1480, 1060, 1540]].map(([a, b, c2, d2, e2, g2]) => `<path d="M${a},${b} L${c2},${d2} L${e2},${g2}" stroke="${f("#4a4a48")}" stroke-width="3" fill="none" opacity="0.8"/>`).join("");
  s += `<path d="M-300,1700 L1400,1700 L1400,1880 L-300,1880 Z" fill="${stS}" ${ik(3)}/><path d="M-300,1704 L1400,1704" stroke="${stL}" stroke-width="5" opacity="0.6"/>`;
  s += rect(-300, 1880, 1700, 200, f("#2c2a24")) + Array.from({ length: 40 }, (_, i) => `<path d="M${n(-60 + i * 30)},1890 q${n(jit(i, 8))},-${n(30 + hash(i) * 40)} ${n(jit(i + 9, 14))},-${n(50 + hash(i * 2) * 50)}" stroke="${f("#3e4a30")}" stroke-width="4" fill="none"/>`).join("");
  // frost on the stone: tiny sparkles
  s += Array.from({ length: 70 }, (_, i) => `<circle cx="${n(-50 + hash(i * 1.9) * 1200)}" cy="${n(1400 + hash(i * 2.7) * 290)}" r="${n(1 + hash(i) * 1.6)}" fill="#eef4ff" opacity="${n(0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i)))}"/>`).join("");
  // the moon on the door + step
  s += `<g ${SCR} filter="url(#sblur)"><path d="M1300,-300 L1300,1700 L700,1700 L160,-300 Z" fill="url(#sbeam)" opacity="0.55"/></g>`;
  s += moonPool(760, 1500, 520, 1.1, 0.35, 7) + moonPool(820, 600, 520, 0.8, 1.1, 13);
  // the arm + the hand first (so we know where the nail lands), the millet line under it
  // F1/F5: the hero grain is placed from the PRESSED hand; the drawn hand hangs `air` px above it (clear of the grain at frame 0,
  // lifted between the rolling grains of the macro)
  // R2 R1-5: macro (o.roll = seconds into shot 3): the pressed hero grain is nudged aside as the nail lifts, then THREE tracked grains roll in
  // from the packed row, each stops under a distinct tap point (the hand steps left by 26 px per tap), the nail plants on it and lifts again
  const TAPS = [0.75, 1.35, 1.95], rl = o.roll, EE = (v) => ease(clamp(v));
  const airR = rl == null ? 0 : 16 * EE((rl - 0.05) / 0.2) * (1 - Math.max(...TAPS.map((L) => tri(rl, L, 0.16))));
  const shx = rl == null ? 0 : -26 * (EE((rl - (TAPS[1] - 0.3)) / 0.3) + EE((rl - (TAPS[2] - 0.3)) / 0.3));
  const TIPd = (() => { const q = hand(580, 1245, 20, { who: "strigoi", pose: "point", rot: -38, lw: 3.2, wrist: 2.0, nail: 4.4 }).tip; return [867.7 - q.x, 1585.5 - q.y]; })();   // round 2: the shorter hand keeps the frame-0 nail point
  const wrP = [lerp(580, 620, lift) + TIPd[0], lerp(1245, 1205, lift) + TIPd[1]], hk = 20, air = rl == null ? (o.air || 0) : airR;
  const hand1 = hand(wrP[0], wrP[1], hk, { who: "strigoi", pose: "point", rot: -38, C: HC, lw: 3.2, wrist: 2.0, nail: 4.4 });
  const hero = { x: hand1.tip.x + 2, y: hand1.tip.y + lerp(14, 90, lift) };
  // 30 Nov round 2 (coordinator: "frame 0 barely moves"): o.walk = she COUNTS, one grain every 0.45 s. The nail presses the lit
  // grain at 0.40 s and flicks it left (it rolls into the counted ones), lifts, pecks the next grain at the front of the
  // packed row, flicks it, and so on (cnt, cnt). The hand returns to the same spot each count, so the framing holds.
  // Keys: [t, dx, dy, lift] relative to the pressed pose; the tap points sit at the row's front.
  const PER = 0.45, T0 = 0.95, NW = o.walk && rl == null && !o.last ? 18 : 0;
  const TAPT = Array.from({ length: NW }, (_, i) => T0 + i * PER), tapP = TAPT.map((_, i) => [16 + jit(i * 2.7 + 1, 5), jit(i * 1.9 + 4, 6)]);
  const KEYS = [[0, 0, 0, 0], [0.4, 0, 0, 0], [0.52, 0, 0, 0], [0.64, -20, 0, 9]];
  TAPT.forEach((T, i) => { const [tx, ty] = tapP[i], pv = i ? tapP[i - 1] : [0, 0]; KEYS.push([T - 0.12, lerp(pv[0] - 20, tx, 0.6), lerp(pv[1], ty, 0.6), 30], [T, tx, ty, 0], [T + 0.1, tx, ty, 0], [T + 0.22, tx - 20, ty, 9]); });
  const keyAt = (tt) => { if (!NW) return [0, 0, 0]; let j = 0; while (j < KEYS.length - 1 && KEYS[j + 1][0] <= tt) j++; const A = KEYS[j], B = KEYS[Math.min(j + 1, KEYS.length - 1)]; const u = B[0] > A[0] ? EE((tt - A[0]) / (B[0] - A[0])) : 1; return [lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)]; };
  const [wx, wy, wAir] = keyAt(t);
  const press = NW ? Math.max(tri(t, 0.46, 0.12), ...TAPT.map((T) => tri(t, T + 0.05, 0.12))) : 0;   // 1 while the nail presses a grain
  const flick = NW ? EE((t - 0.54) / 0.5) : 0;
  const onIdx = TAPT.findIndex((T) => t >= T - 0.05 && t < T + 0.18), onG = onIdx >= 0 ? { x: hero.x + tapP[onIdx][0], y: hero.y + tapP[onIdx][1] } : null;
  const wr = [wrP[0] + shx + wx, wrP[1] - air - wAir + wy], arm0 = [[20, 1270], [150, 1420], [330, 1440], [470 + shx * 0.5 + wx * 0.6, 1330 + wy * 0.5 - wAir * 0.4], wr];   // F2: the sleeve starts low at the shoulder, well clear of the jaw
  // the curled fingers clench on each press and twitch between counts; the index bends a little as it presses
  const twitch = NW ? [0.12 * press, ...[1, 2, 3].map((j) => 0.33 * Math.sin(t * (2.3 + j * 0.37) + j * 1.9) + 0.7 * press - 0.2)] : [0, 0, 0, 0];
  const hand0 = hand(wr[0], wr[1], hk, { who: "strigoi", pose: "point", rot: -38 + 4 * wAir / 30, C: HC, lw: 3.2, wrist: 2.0, nail: 4.4, twitch });
  s += `<ellipse cx="${n(hero.x + 10)}" cy="${n(hero.y + 8)}" rx="150" ry="46" fill="#4a5360" opacity="0.85" filter="url(#sblur)"/>`;
  // the line: counted grains (left of the nail) spread out a little, uncounted (right) packed tight
  let line = milletLine(-60, hero.x - 30, hero.y + 4, 3, 11, 16).map((g, i) => ({ ...g, x: g.x - 12 + jit(i * 7, 6), y: g.y + jit(i * 3.3, 4) }));
  if (lift <= 0.001) line = line.concat(milletLine(hero.x + (o.roll != null ? 150 : 30), 1180, hero.y + 2, 11, 11, 40));
  else line = line.concat(milletLine(hero.x + 30, 1180, hero.y + 2, 11, 11, 40).filter((g, i) => i % 3 === 0 && g.x > hero.x + 520));   // F16: the last grain isolated; the rest far off
  if (o.last) line = Array.from({ length: 18 }, (_, i) => ({ x: hero.x - 150 - (i % 6) * 21 + (Math.floor(i / 6) % 2) * 10 + jit(i * 4.1, 3), y: hero.y + 8 - Math.floor(i / 6) * 17 + jit(i * 2.3, 2), r: 10 + hash(i * 3.7) * 2, kind: "millet" }));   // F16: the counted grains in their own pile, the last grain alone at the nail tip
  s += `<g>${line.map((g) => `<ellipse cx="${n(g.x + 3)}" cy="${n(g.y + g.r * 0.7)}" rx="${n(g.r * 1.1)}" ry="${n(g.r * 0.45)}" fill="#0a0c18" opacity="0.4"/>`).join("")}</g>`;
  s += grains(line, { light: (c) => tone(c, 0.2), lw: 1.6 });
  // the hero grain: a little bigger, a shadow, a moon glint
  const hs0 = rl == null ? flick : EE((rl - 0.1) / 0.35), hg = { x: hero.x - 100 * hs0 - Math.sin(hs0 * Math.PI) * 6, y: hero.y + 8 * hs0 - Math.sin(hs0 * Math.PI) * 10, r: lerp(22, 11, hs0) };
  s += `<ellipse cx="${n(hg.x + 4)}" cy="${n(hg.y + 14)}" rx="${n(lerp(34, 16, hs0))}" ry="${n(lerp(10, 5, hs0))}" fill="#0a0c18" opacity="0.55"/>` + grains([{ x: hg.x, y: hg.y, r: hg.r, kind: "millet" }], { lw: 2.6, light: () => "#f2c230" }).replace(/fill="#f2c230" stroke="#f2c230"/, `fill="#f2c230" stroke="#9a6a10"`) + `<circle cx="${n(hg.x - 7 * hg.r / 22)}" cy="${n(hg.y - 7 * hg.r / 22)}" r="${n(7 * hg.r / 22)}" fill="#fff6c8"/>`;
  s += `<g ${SCR} filter="url(#sblur)">${lightBlobs(hg.x, hg.y, [46 * (1 - 0.6 * hs0), 28 * (1 - 0.6 * hs0)], "#ffcf50", [0.22 * (1 - hs0), 0.3 * (1 - hs0)], 17)}</g>`;
  if (onG && flick > 0) s += `<g ${SCR} filter="url(#sblur)">${lightBlobs(onG.x, onG.y, [34, 18], "#ffcf50", [0.16 * flick, 0.24 * flick], 19)}</g>`;   // the grain under the walking nail warms
  if (NW) {   // the counted grains: each waits at the row's front, is pecked, then rolls left a few grain-widths into the counted ones
    const done = TAPT.filter((T) => t >= T + 0.14).length, gl = [];
    TAPT.forEach((T, i) => {
      const u = clamp((t - T - 0.14) / 0.5), e = 1 - Math.pow(1 - u, 2.4), sx = hero.x + tapP[i][0], sy = hero.y + tapP[i][1];
      const rx = hero.x - 55 - hash(i * 3.1 + 2) * 95, ry = hero.y + 6 + jit(i * 4.4, 7);
      if (u <= 0 && i > done + 1) return;
      const a0 = u > 0 ? 1 : clamp((t - (i >= 2 ? TAPT[i - 2] + 0.14 : -1)) / 0.3);
      gl.push({ i, a: a0, x: lerp(sx, rx, e), y: lerp(sy, ry, e) - Math.sin(Math.PI * u) * 7, r: 10.5 + hash(i * 5.7) * 1.5 });
    });
    gl.sort((A, B) => B.i - A.i);
    s += gl.map((g) => `<g opacity="${op(g.a)}"><ellipse cx="${n(g.x + 3)}" cy="${n(g.y + g.r * 0.7)}" rx="${n(g.r * 1.1)}" ry="${n(g.r * 0.45)}" fill="#0a0c18" opacity="0.4"/>${grains([{ x: g.x, y: g.y, r: g.r, kind: "millet" }], { light: (c) => tone(c, 0.2), lw: 1.6 })}</g>`).join("");
  }
  // her body: crouched on the step's outer edge, the dark dress pooled, earth on the hem
  const B = (c) => tone(c, night * 0.75);
  s += `<path d="M-60,1180 C-40,1260 -60,1520 -40,1730 L520,1735 C560,1640 590,1500 560,1400 C540,1330 500,1260 450,1190 C330,1130 100,1120 -60,1180 Z" fill="${C.skirt}" ${ik(3.4)}/>`;
  s += `<path d="M120,1250 C150,1400 140,1560 160,1720 M300,1260 C350,1420 360,1560 380,1720 M470,1330 C520,1450 530,1600 500,1720" stroke="${C.blouseS}" stroke-width="5" fill="none" opacity="0.8"/>`;
  s += `<path d="M450,1190 C500,1260 540,1330 560,1400 C585,1500 560,1640 520,1735" stroke="${S.moon}" stroke-width="5" fill="none" opacity="0.4"/>`;
  s += Array.from({ length: 12 }, (_, i) => cut(-20 + hash(i * 3.3) * 520, 1712 + jit(i * 5.1, 16), 14 + hash(i) * 26, 7 + hash(i * 2) * 10, 700 + i, i % 3 ? B(S.earth) : B(S.earthL), `opacity="0.9"`)).join("");
  s += Array.from({ length: 10 }, (_, i) => `<circle cx="${n(530 + hash(i * 4.4) * 160)}" cy="${n(1712 + hash(i * 6.6) * 40)}" r="${n(3 + hash(i) * 4)}" fill="${B(S.earth)}" opacity="0.8"/>`).join("");
  // the head in profile, bowed to the grain
  const hs = 19, hd0 = Math.max(0, o.head || 0), hrot = 14 - 10 * hd0 + (o.macro == null ? 1.2 * drift(t, 31, 0.21) : 0) + 1.6 * press, pv = { x: 400 - 4 * hs, y: 900 + 12 * hs }, ra = (hrot - 14) * Math.PI / 180;
  const hd = { x: pv.x + (400 - pv.x) * Math.cos(ra) - (900 - pv.y) * Math.sin(ra), y: pv.y + (400 - pv.x) * Math.sin(ra) + (900 - pv.y) * Math.cos(ra) };   // rotate about the nape: the head never leaves the neck
  const HT = `translate(${n(hd.x)},${n(hd.y)}) rotate(${n(hrot)}) scale(${hs})`;
  s += `<g transform="${HT}">${bunicaProfile({ dead: 1, lookY: lerp(0.5, -0.9, turn) - 0.5 * hd0, irisX: lerp(0.1, -0.5, turn) - 0.3 * hd0, count: o.count ?? 0.6, talk: NW ? 0.18 + 0.55 * Math.max(...TAPT.map((T) => tri(t, T + 0.06, 0.16)), tri(t, 0.48, 0.16)) : undefined, t, lw: 3.2 / hs }, C)}` +
    strands({ x0: 5.5, x1: 8, y0: -7.5, len: 6.5, cnt: 4, seed: 71, t, sway: 1.4, col: tone("#aab0b8", 0.3), w: 0.2, lean: 0.12, op: 0.8 }) +
    strands({ x0: -11, x1: -6, y0: 12.5, len: 3.4, cnt: 9, seed: 73, t: t * 1.3, sway: 1, col: C.scarfL, w: 0.18 }) + `</g>`;
  // the moon rim on the profile: brow, nose, lips; on the scarf's crown
  s += `<g transform="${HT}"><path d="M7.6,-8 C8.6,-6 9.2,-3.6 9.1,-1.6 M9.2,1.4 Q10.6,2.8 12.1,5.8" stroke="${S.moonHi}" stroke-width="0.32" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M6.2,-11.6 C5.4,-16 0,-20.2 -6,-19.6" stroke="${S.moon}" stroke-width="0.5" fill="none" opacity="0.55" stroke-linecap="round"/></g>`;
  // R2 R1-2: the bent sleeve is drawn over the dress and the head (shoulder low, elbow, forearm up to the wrist below the chin)
  s += arm(arm0, { w: [60, 62, 58, 48, 36], lw: 3.4, cuff: 0.97, style: "ragged", sleeve: tone("#7a7e9c", night * 0.5), sleeveS: C.blouseS, skin: HC.skin, skinS: HC.skinS, bones: 1, rim: -1, rimCol: S.moonHi, seed: 5 });
  s += hand0.svg;
  if (o.macro == null) {   // cold breath from her whispering lips (three puffs in a loop), dust turning in the moon
    const ha = hrot * Math.PI / 180, mxy = { x: hd.x + (12 * Math.cos(ha) - 6.5 * Math.sin(ha)) * hs, y: hd.y + (12 * Math.sin(ha) + 6.5 * Math.cos(ha)) * hs };
    const PUFF = NW ? [0.5, ...TAPT] : [0, 1, 2].map((j) => (Math.floor(t / 0.8) - j) * 0.8);
    s += PUFF.map((T, i) => { const u = (t - T - 0.05) / 1.3; if (u <= 0 || u >= 1) return ""; return cut(mxy.x + 18 + u * 130, mxy.y + 8 - u * 46 + Math.sin(u * 5 + i) * 8, 14 + u * 52, 8 + u * 24, 90 + (i % 5), "#eef3ff", `opacity="${op(0.42 * Math.pow(Math.sin(u * Math.PI), 0.6) * (1 - u * 0.5))}" filter="url(#sblur)"`) + cut(mxy.x + 10 + u * 70, mxy.y + 6 - u * 24, 6 + u * 22, 4 + u * 10, 95 + (i % 5), "#ffffff", `opacity="${op(0.3 * Math.sin(Math.min(1, u * 1.6) * Math.PI))}" filter="url(#sblur)"`); }).join("");
    s += `<g ${SCR}>${motes(380, 420, 760, 1100, 46, t, 7, S.moonHi, 3.2, 0.75)}</g>`;
  }
  // the nail's moon glint + the grain dent shadow
  s += `<g ${SCR}>${lightBlobs(hand0.tip.x - 20, hand0.tip.y - 50, [60, 30], S.moonHi, [0.12, 0.14], 23)}</g>`;
  if (rl != null) {
    s += Array.from({ length: 3 }, (_, i) => {
      const t0 = TAPS[i] - 0.45, u = clamp((rl - t0) / 0.45), e = 1 - Math.pow(1 - u, 2.2), gy = hero.y + 3 + jit(i * 2.2, 2);
      if (u <= 0) return "";
      const tx = hero.x + 10 - 26 * i, gx = lerp(hero.x + 520 + i * 30, tx, e), k0 = clamp((rl - TAPS[i] - 0.05) / 0.3);
      const px = lerp(gx, hero.x - 130 - 24 * i, EE(k0)), py = lerp(gy, gy + 6, k0);
      const streak = u < 1 ? `<path d="M${n(gx + 10)},${n(gy)} l${n(46 * (1 - e) + 10)},0" stroke="${S.milletL}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>` : "";
      return `<ellipse cx="${n(px + 3)}" cy="${n(py + 8)}" rx="12" ry="4.5" fill="#0a0c18" opacity="0.45"/>` + streak + grains([{ x: px, y: py, r: 10, kind: "millet" }], { lw: 1.4 });
    }).join("");
  }
  const c0 = { x: 630, y: 1160, z: 1.55 }, c1 = { x: 560, y: 1070, z: 1.85 };   // F4: pushes toward the profile + nail midpoint, capped at 1.85
  // macro: its own path (o.macro given, even 0) from a framing where her face is already wholly out of the top-left
  // corner (FACE_EDGE) to the tight macro of still 03, so no frame of the shot half-cuts her face
  const m0 = { x: hero.x + 21, y: hero.y - 71, z: 2.3 }, m1 = { x: hero.x - 30, y: hero.y - 120, z: 2.8 };
  const cam0 = { x: lerp(c0.x, c1.x, push) + (o.last ? 150 : 0), y: lerp(c0.y, c1.y, push) + (o.last ? 20 : 0), z: o.last ? 1.5 : lerp(c0.z, c1.z, push) };   // R2 R1-16: the last grain + the lifting nail stay in frame (shifted right, scale capped)
  const cam = o.last ? cam0 : o.macro != null ? { x: lerp(m0.x, m1.x, macro), y: lerp(m0.y, m1.y, macro), z: lerp(m0.z, m1.z, macro) } : { x: lerp(c0.x, c1.x, push), y: lerp(c0.y, c1.y, push), z: lerp(c0.z, c1.z, push) };
  return { svg: frame(cam, s), faces: [camPt(cam, { x: hd.x + 6 * hs, y: hd.y + 2 * hs, r: 9 * hs })], nail: camPt(cam, hero) };
}

// ================================================================ THE FRONT ROOM (story v2: everything happens here)
// Set px, about 5 px per cm. The back wall's foot is y 1500. Left to right: the tiled stove's corner, Ioana's bench-bed
// (lavita) under a woven wall rug (scoarta) and painted plates, the table with Grandma's empty chair and the coliva bowl,
// the icon corner (icon, embroidered towel, hanging oil lamp), the small window (moon, garlic), Grandpa's chair, the front
// door (iron keyhole plate, slide bolt, thumb latch, the gap under it).
export const ROOM = { floor: 1500, door: { x: 1760, y: 525, w: 450, h: 975 }, keyhole: { x: 2128, y: 1040 }, bolt: { x: 2010, y: 905 }, bench: { x: 100, y: 1275 }, pillow: { x: 230, y: 1205 },
  table: { x: 900, y: 1125 }, bowl: { x: 1090, y: 1112 }, chair: { x: 1500, y: 1610 }, window: { x: 1400, y: 640, w: 220, h: 270 },
  cam: { wide: { x: 1380, y: 1180, z: 0.74 }, bench: { x: 470, y: 1180, z: 1.0 }, door: { x: 1890, y: 1190, z: 1.0 }, table: { x: 1100, y: 1060, z: 1.25 }, chair: { x: 1720, y: 1330, z: 1.35 } } };
// a woven rug (scoarta): bands of colour with rows of stepped diamonds
function scoarta(x, y, w, h, f, seed = 1, vertical = 0) {
  const cols = [f("#9e1f26"), f("#1c1a22"), f("#d39a2e"), f("#2f5a3a"), f("#efe6d2"), f("#6a2a5a")];
  let s = rect(x, y, w, h, cols[0], ik(3));
  const bands = 9;
  for (let i = 0; i < bands; i++) {
    const by = y + h * i / bands, bh = h / bands, c = cols[(i * 2 + seed) % cols.length], c2 = cols[(i * 3 + 1 + seed) % cols.length];
    s += rect(x, by, w, bh, i % 2 ? c : cols[0]);
    if (i % 2 === 0) { const cnt = Math.max(3, Math.floor(w / (bh * 1.2))); for (let j = 0; j < cnt; j++) { const cx = x + (j + 0.5) * w / cnt, cy = by + bh / 2, r = bh * 0.38; s += `<path d="M${n(cx)},${n(cy - r)} L${n(cx + r)},${n(cy)} L${n(cx)},${n(cy + r)} L${n(cx - r)},${n(cy)} Z" fill="${c2}"/><path d="M${n(cx)},${n(cy - r * 0.45)} L${n(cx + r * 0.45)},${n(cy)} L${n(cx)},${n(cy + r * 0.45)} L${n(cx - r * 0.45)},${n(cy)} Z" fill="${cols[4]}"/><path d="M${n(cx - r * 1.4)},${n(cy)} l${n(r * 0.3)},${n(-r * 0.3)} l${n(r * 0.3)},${n(r * 0.3)} l${n(-r * 0.3)},${n(r * 0.3)} Z" fill="${c}"/>`; } }
    else s += `<path d="M${n(x)},${n(by + bh * 0.2)} L${n(x + w)},${n(by + bh * 0.2)} M${n(x)},${n(by + bh * 0.8)} L${n(x + w)},${n(by + bh * 0.8)}" stroke="${cols[4]}" stroke-width="${n(bh * 0.08)}" stroke-dasharray="${n(bh * 0.2)} ${n(bh * 0.14)}"/>`;
  }
  s += Array.from({ length: Math.floor(w / 14) }, (_, i) => `<path d="M${n(x + 7 + i * 14)},${n(y + h)} l${n(jit(i, 2))},${n(18)}" stroke="${cols[i % 2 ? 4 : 2]}" stroke-width="4" stroke-linecap="round"/>`).join("");
  return s + rect(x, y, w, h, "none", `fill="none" ${ik(3)}`);
}
// a painted plate (Horezu style: cream ground, brown rings, a flower / spiral / bird-free star)
function plate(x, y, r, f, kind = 0) {
  const cr = f("#efe2c4"), br = f("#7a3e1a"), gr = f("#3e6b3e"), bl = f("#3d70b0"), rd = f("#b5212b");
  let s = `<ellipse cx="${n(x)}" cy="${n(y + r * 0.08)}" rx="${n(r * 1.04)}" ry="${n(r * 1.04)}" fill="#000" opacity="0.25"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${br}" ${ik(2)}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.84)}" fill="${cr}"/>`;
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.74)}" fill="none" stroke="${br}" stroke-width="${n(r * 0.04)}"/>`;
  s += Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return `<circle cx="${n(x + Math.cos(a) * r * 0.79)}" cy="${n(y + Math.sin(a) * r * 0.79)}" r="${n(r * 0.035)}" fill="${i % 2 ? gr : bl}"/>`; }).join("");
  if (kind % 3 === 0) s += Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return `<path d="M${n(x)},${n(y)} Q${n(x + Math.cos(a - 0.3) * r * 0.4)},${n(y + Math.sin(a - 0.3) * r * 0.4)} ${n(x + Math.cos(a) * r * 0.6)},${n(y + Math.sin(a) * r * 0.6)} Q${n(x + Math.cos(a + 0.3) * r * 0.4)},${n(y + Math.sin(a + 0.3) * r * 0.4)} ${n(x)},${n(y)}" fill="${i % 2 ? br : gr}"/>`; }).join("") + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.12)}" fill="${rd}"/>`;
  else if (kind % 3 === 1) s += `<path d="M${n(x)},${n(y)} ${Array.from({ length: 16 }, (_, i) => { const a = i * 0.7, rr = r * 0.04 * i; return `L${n(x + Math.cos(a) * rr)},${n(y + Math.sin(a) * rr)}`; }).join(" ")}" stroke="${br}" stroke-width="${n(r * 0.06)}" fill="none"/>` + [0, 1, 2, 3].map((i) => { const a = i / 4 * TAU + 0.4; return `<ellipse cx="${n(x + Math.cos(a) * r * 0.55)}" cy="${n(y + Math.sin(a) * r * 0.55)}" rx="${n(r * 0.1)}" ry="${n(r * 0.05)}" fill="${gr}" transform="rotate(${n(a * 57.3)} ${n(x + Math.cos(a) * r * 0.55)} ${n(y + Math.sin(a) * r * 0.55)})"/>`; }).join("");
  else s += `<path d="M${n(x - r * 0.5)},${n(y + r * 0.2)} Q${n(x)},${n(y - r * 0.7)} ${n(x + r * 0.5)},${n(y + r * 0.2)}" stroke="${gr}" stroke-width="${n(r * 0.08)}" fill="none"/>` + [-0.3, 0, 0.3].map((u) => `<circle cx="${n(x + u * r)}" cy="${n(y - r * 0.15 - (u === 0 ? r * 0.2 : 0))}" r="${n(r * 0.12)}" fill="${rd}"/>`).join("");
  return s;
}
// the coliva bowl (glazed Horezu pottery, brown + cream): boiled wheat, a sugar-dusted dome, a cross of raisins and
// sugared almonds, and the one dark split kernel near the rim (the plant for the coffin close-up). x,y = rim centre.
export function colivaBowl(x, y, k, f = (c) => c, o = {}) {
  const br = f("#7a3e1a"), brS = f("#4e2410"), cr = f("#f0e2c0"), gr = f("#3e6b3e"), bl = f("#3d70b0"), fill = clamp(o.fill ?? 1), lw = o.lw ?? Math.max(1, k * 0.35);
  let s = `<ellipse cx="${n(x)}" cy="${n(y + 9 * k)}" rx="${n(13 * k)}" ry="${n(2.4 * k)}" fill="#000" opacity="0.3"/>`;
  s += `<path d="M${n(x - 12 * k)},${n(y)} Q${n(x - 11 * k)},${n(y + 8 * k)} ${n(x - 5 * k)},${n(y + 9 * k)} L${n(x + 5 * k)},${n(y + 9 * k)} Q${n(x + 11 * k)},${n(y + 8 * k)} ${n(x + 12 * k)},${n(y)} Z" fill="${br}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  s += `<path d="M${n(x - 11.4 * k)},${n(y + 2 * k)} Q${n(x)},${n(y + 5 * k)} ${n(x + 11.4 * k)},${n(y + 2 * k)} L${n(x + 10 * k)},${n(y + 5.6 * k)} Q${n(x)},${n(y + 8.6 * k)} ${n(x - 10 * k)},${n(y + 5.6 * k)} Z" fill="${cr}"/>`;
  s += Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9, xx = lerp(x - 10 * k, x + 10 * k, u), yy = y + (3.8 + Math.sin(u * Math.PI) * 1.6) * k; return i % 2 ? `<circle cx="${n(xx)}" cy="${n(yy)}" r="${n(0.8 * k)}" fill="${gr}"/>` : `<path d="M${n(xx - 0.9 * k)},${n(yy - 0.9 * k)} q${n(0.9 * k)},${n(1.8 * k)} ${n(1.8 * k)},0" stroke="${br}" stroke-width="${n(0.35 * k)}" fill="none"/><circle cx="${n(xx)}" cy="${n(yy + 0.2 * k)}" r="${n(0.3 * k)}" fill="${bl}"/>`; }).join("");
  s += `<path d="M${n(x - 11 * k)},${n(y + 0.6 * k)} Q${n(x - 10 * k)},${n(y + 6 * k)} ${n(x - 6 * k)},${n(y + 8 * k)}" stroke="#fff" stroke-width="${n(0.6 * k)}" fill="none" opacity="0.35" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(12 * k)}" ry="${n(2.6 * k)}" fill="${brS}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  if (fill > 0) {
    const dome = 5 * k * fill;
    s += `<path d="M${n(x - 11.2 * k)},${n(y)} Q${n(x - 8 * k)},${n(y - dome)} ${n(x)},${n(y - dome * 1.08)} Q${n(x + 8 * k)},${n(y - dome)} ${n(x + 11.2 * k)},${n(y)} Q${n(x)},${n(y + 2.4 * k)} ${n(x - 11.2 * k)},${n(y)} Z" fill="${f(S.wheat)}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/>`;
    s += grains(scatter(x - 10 * k, x + 10 * k, y - dome * 0.2, y + 1.6 * k, 34, 7, 0.55 * k, ["wheat"]), { light: f, lw: Math.max(0.4, k * 0.08) });
    // sugar on top, then the cross of raisins + candied almonds (white/pink)
    s += `<path d="M${n(x - 8.6 * k)},${n(y - dome * 0.55)} Q${n(x)},${n(y - dome * 1.2)} ${n(x + 8.6 * k)},${n(y - dome * 0.55)} Q${n(x)},${n(y - dome * 0.1)} ${n(x - 8.6 * k)},${n(y - dome * 0.55)} Z" fill="${f(S.sugar)}" opacity="0.95"/>`;
    s += grains(Array.from({ length: 30 }, (_, i) => ({ x: x + jit(i * 2.1, 8.6) * k, y: y - dome * (0.6 + hash(i * 3.7) * 0.4), r: 0.3 * k, kind: "sugar", a: 0.9 })), { light: f });
    const cx = x, cy = y - dome * 0.82;
    s += [-4, -2, 2, 4].map((dx, i) => grains([{ x: cx + dx * k, y: cy + dx * 0.05 * k, r: 0.75 * k, rot: 20 * i, kind: "raisin" }], { light: f, lw: Math.max(0.4, k * 0.06) })).join("");
    s += [-1.2, 1.2].map((dy, i) => grains([{ x: cx, y: cy + dy * k, r: 0.75 * k, rot: 80, kind: "raisin" }], { light: f, lw: Math.max(0.4, k * 0.06) })).join("");
    s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(0.9 * k)}" ry="${n(0.6 * k)}" fill="${f("#f6e8ec")}" stroke="${f("#c8a0b0")}" stroke-width="${n(k * 0.08)}"/>`;
    // the dark split kernel near the rim (front left)
    if (o.split !== 0) { const sx = x - 7.6 * k, sy = y + 0.2 * k; s += cut(sx + 0.3 * k, sy + 0.1 * k, 2.2 * k, 1.5 * k, 71, f("#f6f0e2"), "", 9, 0.28) + `<g transform="translate(${n(sx)},${n(sy)}) rotate(-62) scale(0.82)"><ellipse rx="${n(0.62 * k)}" ry="${n(1.05 * k)}" fill="${f("#3a1e0e")}" stroke="${INK}" stroke-width="${n(Math.max(0.5, k * 0.08))}"/><path d="M0,${n(-0.9 * k)} L${n(0.15 * k)},${n(-0.2 * k)} L${n(-0.1 * k)},${n(0.3 * k)} L0,${n(0.9 * k)}" stroke="#f0d8a8" stroke-width="${n(k * 0.12)}" fill="none"/></g>`; }
  }
  return s;
}
// the front door, closed or swung in (open 0..1), in room px (x, y top-left, w, h). Outside is drawn by the caller in the opening.
function doorLeaf(D, f, t, o = {}) {
  const { x, y, w, h } = D, k = w / 450, wd = f("#8a5a34"), wdS = f("#5a361c"), wdL = f("#b07a48"), gr = f(S.woodG), lw = 3 * k;
  const op_ = clamp(o.open || 0), bolt = clamp(o.bolt ?? 0), shake = (o.rattle || 0) * Math.sin(t * 70) * 4 * k;
  let s = "";
  // the frame + the opening
  s += rect(x - 40 * k, y - 46 * k, w + 80 * k, h + 46 * k, f("#6a4226"), ik(lw)) + rect(x - 40 * k, y - 46 * k, w + 80 * k, 18 * k, f("#8a5a34"));
  s += rect(x, y, w, h, o.outside ? "none" : "#05070d");
  if (o.outside) s += `<g>${o.outside}</g>`;
  // gap under the door: cold moonlight
  // the leaf: hinged on the left (x), swings in toward the camera: draws as a narrowing panel to the left
  // F27: the leaf is projected around its left hinge (the free edge swings toward the camera: it narrows and grows taller), hardware rides on it
  const ang = op_ * 66 * Math.PI / 180, lw2 = w * Math.max(0.06, Math.cos(ang)), pf = 1 / (1 - 0.42 * Math.sin(ang)), skew = h * (pf - 1) / 2;
  const leaf = `M${n(x)},${n(y)} L${n(x + lw2)},${n(y - skew)} L${n(x + lw2)},${n(y + h + skew)} L${n(x)},${n(y + h)} Z`;
  const cid = uid("dl");
  s += `<g transform="translate(${n(shake)},0)"><clipPath id="${cid}"><path d="${leaf}"/></clipPath><path d="${leaf}" fill="${wd}" ${ik(lw)}/><g clip-path="url(#${cid})"><g transform="translate(${n(x)},${n(y)}) scale(${n(lw2 / w * 1000) / 1000},1) translate(${n(-x)},${n(-y)})">`;
  s += boards(x, x + w, y - skew, y + h + skew, 112 * k, wd, wdS, gr, 31, lw);
  // Z brace (inside face of a village door), hand-forged nails
  s += `<path d="M${n(x + 20 * k)},${n(y + 120 * k)} L${n(x + w - 20 * k)},${n(y + 120 * k)} L${n(x + w - 20 * k)},${n(y + 180 * k)} L${n(x + 20 * k)},${n(y + 180 * k)} Z M${n(x + 20 * k)},${n(y + h - 190 * k)} L${n(x + w - 20 * k)},${n(y + h - 190 * k)} L${n(x + w - 20 * k)},${n(y + h - 130 * k)} L${n(x + 20 * k)},${n(y + h - 130 * k)} Z" fill="${wdL}" ${ik(lw)}/>`;
  s += `<path d="M${n(x + 40 * k)},${n(y + h - 190 * k)} L${n(x + w - 50 * k)},${n(y + 180 * k)} L${n(x + w - 20 * k)},${n(y + 200 * k)} L${n(x + 70 * k)},${n(y + h - 190 * k)} Z" fill="${wdL}" ${ik(lw)}/>`;
  s += [[60, 150], [w / 2, 150], [w - 60, 150], [60, h - 160], [w / 2, h - 160], [w - 60, h - 160]].map(([dx, dy]) => `<circle cx="${n(x + dx * k)}" cy="${n(y + dy * k)}" r="${n(6 * k)}" fill="${f(S.iron)}"/>`).join("");
  s += `</g></g></g>`;
  {
    const K = 2.6 * k, sx = lw2 / w, sy = 1 + (pf - 1) * 0.85, ym = y + h / 2, mp = (q) => ({ x: x + (q.x - x) * sx, y: ym + (q.y - ym) * sy });
    // the iron keyhole plate
    const lp = lockPlate(x + w - 82 * k, y + h * 0.53, K * 2, f);
    s += `<g transform="translate(${n(shake)},0)"><g clip-path="url(#${cid})"><g transform="translate(${n(x)},${n(ym)}) scale(${n(sx * 1000) / 1000},${n(sy * 1000) / 1000}) translate(${n(-x)},${n(-ym)})">` + lp.svg;
    // the thumb latch handle above the plate
    const hx = x + w - 82 * k, hy = y + h * 0.53 - 50 * k;
    s += `<g transform="rotate(${n((o.rattle ? 17 * Math.sin(t * 38) : 0) - (o.handle || 0) * 26)} ${n(hx)} ${n(hy)})"><path d="M${n(hx - 70 * k)},${n(hy)} Q${n(hx - 40 * k)},${n(hy + (o.handle || 0) * 14 * k - 18 * k)} ${n(hx)},${n(hy)}" stroke="${INK}" stroke-width="${n(16 * k)}" fill="none" stroke-linecap="round"/><path d="M${n(hx - 70 * k)},${n(hy)} Q${n(hx - 40 * k)},${n(hy + (o.handle || 0) * 14 * k - 18 * k)} ${n(hx)},${n(hy)}" stroke="${f(S.ironL)}" stroke-width="${n(10 * k)}" fill="none" stroke-linecap="round"/></g><circle cx="${n(hx)}" cy="${n(hy)}" r="${n(12 * k)}" fill="${f(S.iron)}" ${ik(lw * 0.7)}/>`;
    // the slide bolt: a staple on the leaf, the rod; keeper on the frame at the right
    const bx = x + w - 170 * k, by = y + h * 0.4, rodL = 170 * k, rodX = bx + lerp(36 * k, -60 * k, bolt);
    s += rect(bx - 10 * k, by - 22 * k, 120 * k, 44 * k, f(S.iron), ik(lw * 0.8)) + [[0, -12], [0, 12], [100, -12], [100, 12]].map(([dx, dy]) => `<circle cx="${n(bx + dx * k)}" cy="${n(by + dy * k)}" r="${n(4 * k)}" fill="${f(S.ironL)}"/>`).join("");
    s += rect(rodX, by - 9 * k, rodL, 18 * k, f("#4a4850"), ik(lw * 0.8)) + `<path d="M${n(rodX)},${n(by - 4 * k)} L${n(rodX + rodL)},${n(by - 4 * k)}" stroke="${f("#8a8890")}" stroke-width="${n(3 * k)}"/>`;
    s += `<path d="M${n(rodX + 30 * k)},${n(by)} L${n(rodX + 30 * k)},${n(by - 46 * k)}" stroke="${INK}" stroke-width="${n(14 * k)}" stroke-linecap="round"/><path d="M${n(rodX + 30 * k)},${n(by)} L${n(rodX + 30 * k)},${n(by - 46 * k)}" stroke="${f("#4a4850")}" stroke-width="${n(8 * k)}" stroke-linecap="round"/>`;
    s += `</g></g></g>` + rect(x + w + 4 * k, by - 26 * k, 34 * k, 52 * k, f(S.iron), ik(lw * 0.8)) + `<rect x="${n(x + w + 8 * k)}" y="${n(by - 12 * k)}" width="${n(18 * k)}" height="${n(24 * k)}" fill="${bolt > 0.6 ? "#05060a" : f("#4a4850")}"/>`;
    D.hole = mp(lp.hole); D.boltPt = mp({ x: rodX + 30 * k, y: by - 46 * k }); D.handle = mp({ x: hx - 40 * k, y: hy }); { const an = ((o.rattle ? 17 * Math.sin(t * 38) : 0) - (o.handle || 0) * 26) * Math.PI / 180; D.tip = mp({ x: hx - 70 * k * Math.cos(an), y: hy - 70 * k * Math.sin(an) }); D.spin = { x: mp({ x: hx, y: hy }).x, y: mp({ x: hx, y: hy }).y }; } D.cid = cid; D.edge = { x: x + lw2, y: ym };
  }
  // the gap under the door: a line of cold light and its spill on the floor
  const gap = o.gap ?? 1;
  if (op_ < 0.1 && gap > 0) s += `<path d="M${n(x + 4 * k)},${n(y + h - 6 * k)} L${n(x + w - 4 * k)},${n(y + h - 6 * k)} L${n(x + w + 30 * k)},${n(y + h + 6 * k)} L${n(x - 30 * k)},${n(y + h + 6 * k)} Z" fill="${S.moon}" opacity="${op(0.85 * gap)}"/>` + `<g ${SCR}>${lightBlobs(x + w / 2, y + h + 50 * k, [300 * k, 180 * k, 90 * k], S.moon, [0.08 * gap, 0.1 * gap, 0.16 * gap], 71, 0.28)}</g>`;
  return s;
}
// the outside seen through the open door: the porch at night, the moon, the step with grains
function outsideNight(x, y, w, h, f, t, o = {}) {
  let s = rect(x, y, w, h, f("#1e2c50"));
  s += `<path d="M${n(x)},${n(y + h * 0.62)} Q${n(x + w * 0.3)},${n(y + h * 0.55)} ${n(x + w * 0.6)},${n(y + h * 0.6)} T${n(x + w)},${n(y + h * 0.58)} L${n(x + w)},${n(y + h)} L${n(x)},${n(y + h)} Z" fill="${f("#2a3a5a")}"/>`;
  s += `<circle cx="${n(x + w * 0.72)}" cy="${n(y + h * 0.2)}" r="${n(w * 0.09)}" fill="${S.moonHi}"/><circle cx="${n(x + w * 0.72)}" cy="${n(y + h * 0.2)}" r="${n(w * 0.22)}" fill="${S.moon}" opacity="0.2"/>`;
  s += Array.from({ length: 12 }, (_, i) => `<circle cx="${n(x + hash(i * 3) * w)}" cy="${n(y + hash(i * 7) * h * 0.45)}" r="2" fill="#fff" opacity="0.7"/>`).join("");
  s += `<path d="M${n(x)},${n(y + h * 0.62)} L${n(x + w)},${n(y + h * 0.62)}" stroke="${f("#4a3a30")}" stroke-width="6"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${n(x + i * w / 5)},${n(y + h * 0.5)} L${n(x + i * w / 5)},${n(y + h * 0.66)}" stroke="${f("#3a2a20")}" stroke-width="10"/>`).join("");
  s += rect(x, y + h * 0.86, w, h * 0.14, f("#9a9a92")) + `<path d="M${n(x)},${n(y + h * 0.86)} L${n(x + w)},${n(y + h * 0.86)}" ${ik(3)}/>`;
  if (o.grains !== 0) s += grains(milletLine(x + 10, x + w - 10, y + h * 0.93, 5, 5, 26), { light: (c) => tone(c, 0.2), lw: 1 });
  return s;
}
// Ioana asleep on the bench: head on the pillows, the striped blanket (her shape under it); eyes 0..1, smile
function ioanaInBed(f, t, o = {}) {
  const B = ROOM.bench, C = Tc(IOANA, f), br = Math.sin(t * 1.6) * 3;
  let s = "";
  // the pillows stacked at the head end (embroidered ends)
  s += [[150, 1190, 120, 44, 0], [170, 1150, 110, 40, 1], [190, 1112, 96, 36, 2]].map(([px, py, rx, ry, i]) => `<path d="${blob(ringPts(px, py, rx, ry, 40 + i, 12, 0.06))}" fill="${f("#f4eee2")}" ${ik(3)}/>` + stitchBand([px - rx * 0.9, py + ry * 0.4], [px - rx * 0.9, py - ry * 0.4], 12, f(S.red), f("#1a1016"), 1.4) + `<path d="M${px - rx * 0.6},${py - ry * 0.3} Q${px},${py - ry * 0.6} ${px + rx * 0.6},${py - ry * 0.3}" stroke="${f("#d6ccb8")}" stroke-width="3" fill="none"/>`).join("");
  const hx = ROOM.pillow.x + 40, hy = ROOM.pillow.y - 70;
  s += `<g transform="translate(${hx},${n(hy + br * 0.2)}) rotate(-78) scale(6.2)">${ioanaHead({ expr: o.expr || "sleep", eyes: o.eyes ?? 1, look: o.look ?? 0.6, lookY: o.lookY ?? 0, t, lying: 1 }, C)}</g>`;
  s += `<g transform="translate(${hx},${n(hy + br * 0.2)}) rotate(-78) scale(6.2)">${braid([[-9, 6], [-10, 14], [-8, 24], [-4, 32]], 4.2, C.hair, C.hairS, C.hairL, C.tie)}</g>`;
  // the blanket: a woven wool blanket with red/black stripes over her, the edge folded back at her shoulder
  const top = `M300,${n(1196 + br)} Q420,${n(1150 + br)} 560,${n(1178 + br)} Q700,${n(1200)} 820,${n(1210)}`;
  const gid = uid("bl");
  s += `<defs><pattern id="${gid}" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(90)"><rect width="60" height="60" fill="${f("#b2242c")}"/><rect width="10" height="60" fill="${f("#1c1a22")}"/><rect x="18" width="4" height="60" fill="${f("#efe6d2")}"/><rect x="30" width="8" height="60" fill="${f("#d39a2e")}"/><rect x="44" width="4" height="60" fill="${f("#efe6d2")}"/></pattern></defs>`;
  s += `<path d="${top} L830,1320 L290,1320 Z" fill="url(#${gid})" ${ik(3)}/>`;
  s += `<path d="M300,${n(1196 + br)} Q330,${n(1180 + br)} 370,${n(1186 + br)} L380,1240 L300,1250 Z" fill="${f("#f4eee2")}" ${ik(2)}/>`;
  s += `<path d="M330,1300 Q520,1280 820,1300" stroke="#000" stroke-width="5" fill="none" opacity="0.2"/>` + Array.from({ length: 20 }, (_, i) => `<path d="M${296 + i * 27},1320 l${n(jit(i, 2))},22" stroke="${f(i % 2 ? "#1c1a22" : "#b2242c")}" stroke-width="5" stroke-linecap="round"/>`).join("");
  return { svg: s, face: { x: hx, y: hy, r: 70 } };
}
// F26: the pinch of millet Ioana threw, lying on the floor beyond Grandpa's toes (same spot relative to his foot in every cut); hand = his bare ankle point, k = px per cm of the chair scale
function pinchOnFloor(hand, k, f = (c) => c) {   // R2 R1-26 / FIX4: the same THREE grains as under the door (their spacing and height relative to his foot), drawn big enough to read in the wide views
  const u = k / 4.6;
  return [0, 1, 2].map((q) => `<ellipse cx="${n(hand.x + (62 + q * 26) * u + 2)}" cy="${n(hand.y + ([22, 30, 25][q]) * u + 4)}" rx="${n(7 * u)}" ry="${n(2.4 * u)}" fill="#000" opacity="0.35"/>`).join("") + grains([0, 1, 2].map((q) => ({ x: hand.x + (62 + q * 26) * u, y: hand.y + [22, 30, 25][q] * u, r: 5.2 * u, kind: "millet" })), { light: f, lw: 0.8 });
}
// R2 FIX5: the window group (deep niche, moon or dawn sky + fence + rooster, garlic braid) is ONE function used by the room and by the sack close-up
function windowGroup(f, dw) {
  const Wn = ROOM.window;
  let s = "";
  s += rect(Wn.x - 30, Wn.y - 30, Wn.w + 60, Wn.h + 60, f(S.wallS), ik(3));
  const wid = uid("wn");
  s += `<clipPath id="${wid}"><rect x="${Wn.x}" y="${Wn.y}" width="${Wn.w}" height="${Wn.h}"/></clipPath><g clip-path="url(#${wid})">`;
  if (dw > 0.5) {
    s += rect(Wn.x, Wn.y, Wn.w, Wn.h, "#f4c890") + rect(Wn.x, Wn.y, Wn.w, Wn.h * 0.45, "#c8a0c0") + `<circle cx="${Wn.x + Wn.w * 0.3}" cy="${Wn.y + Wn.h * 0.66}" r="40" fill="#fff0c0"/>` + `<path d="M${Wn.x},${Wn.y + Wn.h * 0.7} Q${Wn.x + Wn.w / 2},${Wn.y + Wn.h * 0.6} ${Wn.x + Wn.w},${Wn.y + Wn.h * 0.72} L${Wn.x + Wn.w},${Wn.y + Wn.h} L${Wn.x},${Wn.y + Wn.h} Z" fill="#7a6a5a"/>`;
    // the fence + the rooster in silhouette, crowing
    s += Array.from({ length: 6 }, (_, i) => rect(Wn.x + 10 + i * 40, Wn.y + Wn.h * 0.62, 14, Wn.h * 0.4, "#3a2a24")).join("") + rect(Wn.x, Wn.y + Wn.h * 0.68, Wn.w, 10, "#3a2a24");
    const rx = Wn.x + Wn.w * 0.62, ry = Wn.y + Wn.h * 0.62;
    s += `<path d="M${rx - 30},${ry} Q${rx - 46},${ry - 30} ${rx - 40},${ry - 52} Q${rx - 30},${ry - 30} ${rx - 20},${ry - 34} Q${rx - 10},${ry - 50} ${rx + 4},${ry - 50} L${rx + 10},${ry - 60} L${rx + 14},${ry - 52} L${rx + 22},${ry - 48} L${rx + 16},${ry - 42} Q${rx + 22},${ry - 20} ${rx + 10},${ry - 6} L${rx + 6},${ry} L${rx + 10},${ry + 14} M${rx - 6},${ry} L${rx - 8},${ry + 14}" fill="#2a1e1a" stroke="#2a1e1a" stroke-width="4"/>`;
  } else {
    s += rect(Wn.x, Wn.y, Wn.w, Wn.h, f("#16244a")) + `<circle cx="${Wn.x + Wn.w * 0.66}" cy="${Wn.y + Wn.h * 0.3}" r="34" fill="${S.moonHi}"/><circle cx="${Wn.x + Wn.w * 0.66}" cy="${Wn.y + Wn.h * 0.3}" r="70" fill="${S.moon}" opacity="0.2"/>` + `<path d="M${Wn.x},${Wn.y + Wn.h * 0.76} Q${Wn.x + Wn.w / 2},${Wn.y + Wn.h * 0.66} ${Wn.x + Wn.w},${Wn.y + Wn.h * 0.78} L${Wn.x + Wn.w},${Wn.y + Wn.h} L${Wn.x},${Wn.y + Wn.h} Z" fill="${f("#2a3a5a")}"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${Wn.x + hash(i * 3) * Wn.w}" cy="${Wn.y + hash(i * 7) * Wn.h * 0.5}" r="2" fill="#fff" opacity="0.8"/>`).join("");
  }
  s += `</g><rect x="${Wn.x}" y="${Wn.y}" width="${Wn.w}" height="${Wn.h}" fill="none" stroke="${f("#efe6d2")}" stroke-width="14"/><path d="M${Wn.x + Wn.w / 2},${Wn.y} L${Wn.x + Wn.w / 2},${Wn.y + Wn.h} M${Wn.x},${Wn.y + Wn.h * 0.45} L${Wn.x + Wn.w},${Wn.y + Wn.h * 0.45}" stroke="${f("#efe6d2")}" stroke-width="10"/><rect x="${Wn.x - 8}" y="${Wn.y - 8}" width="${Wn.w + 16}" height="${Wn.h + 16}" fill="none" ${ik(2.4)}/>`;
  s += rect(Wn.x - 50, Wn.y + Wn.h + 20, Wn.w + 100, 22, f("#efe6d2"), ik(2));
  s += garlicBraid(Wn.x + Wn.w + 62, Wn.y - 40, 9, 4.6, f, 7);
  return s;
}
export function frontRoom(t = 0, o = {}) {
  const night = clamp(o.night ?? (o.memory ? 0 : 0.8)), wm = o.memory ? 1 : 0, dw = clamp(o.dawn || 0);
  const f = lightOf({ night: night * (1 - dw), warm: wm * 0.9, dawn: dw });
  const cam = typeof o.cam === "object" ? o.cam : ROOM.cam[o.cam || "door"], FL = ROOM.floor, Dd = { ...ROOM.door };
  let s = full(f("#3a2a20"));
  // ceiling planks + the blue-painted beam
  s += boards(-600, 2800, -600, 230, 120, f("#8a5a34"), f("#5a361c"), f(S.woodG), 7);
  s += rect(-600, 230, 3400, 80, f(S.blue), ik(3)) + `<path d="M-600,250 L2800,250" stroke="${f(S.blueL)}" stroke-width="6" opacity="0.7"/><path d="M-600,300 L2800,300" stroke="${f(S.blueS)}" stroke-width="8"/>` + Array.from({ length: 34 }, (_, i) => `<path d="M${-580 + i * 100},262 l20,20 l20,-20" stroke="${f("#efe6d2")}" stroke-width="4" fill="none" opacity="0.7"/>`).join("");
  // the whitewashed wall: lime texture, a blue painted band at the foot (bracul)
  s += rect(-600, 310, 3400, FL - 310, f(S.wall)) + Array.from({ length: 50 }, (_, i) => cut(-500 + hash(i * 1.7) * 3200, 330 + hash(i * 2.9) * 1100, 40 + hash(i) * 120, 14 + hash(i * 3) * 40, 800 + i, f(i % 2 ? S.wallS : "#f8f4ea"), `opacity="${n(0.2 + hash(i * 5) * 0.25)}"`)).join("");
  s += [[1320, 980, 7], [60, 380, 11], [1700, 420, 13], [930, 1290, 17]].map(([cx0, cy0, sd]) => { let px = cx0, py = cy0, d = `M${px},${py}`; for (let i = 0; i < 7; i++) { px += 14 + jit(sd + i, 12); py += jit(sd * 2 + i, 26); d += ` L${n(px)},${n(py)}`; } return `<path d="${d}" stroke="${f(S.wallD)}" stroke-width="2.4" fill="none" opacity="0.75" stroke-linejoin="bevel"/><path d="M${n(cx0 + 40)},${n(cy0 + jit(sd, 10))} l${n(18 + jit(sd + 9, 6))},${n(22 + jit(sd + 5, 8))}" stroke="${f(S.wallD)}" stroke-width="1.6" opacity="0.6"/>`; }).join("");
  s += rect(-600, FL - 90, 3400, 90, f(S.blue)) + `<path d="M-600,${FL - 90} L2800,${FL - 90}" stroke="${f(S.blueS)}" stroke-width="5"/>` + Array.from({ length: 70 }, (_, i) => `<circle cx="${-580 + i * 50}" cy="${FL - 45}" r="7" fill="${f("#efe6d2")}" opacity="0.6"/>`).join("");
  // the floor (boards toward us)
  s += floor(-600, 2800, FL, 2900, f("#7a4e2c"), f("#4e2e18"), f(S.woodG), 9, 11);
  s += `<g transform="translate(0,${FL + 150}) scale(1,0.32)">${scoarta(200, 0, 1900, 520, f, 4)}</g>`;
  // the tiled stove's corner (green glazed tiles, a bench at its foot)
  s += rect(-400, 560, 440, FL - 560, f("#2f5a3a"), ik(3)) + Array.from({ length: 4 }, (_, c) => Array.from({ length: 8 }, (_, r) => rect(-390 + c * 108, 572 + r * 115, 100, 106, f(r % 2 === c % 2 ? "#3e7a4a" : "#356a40"), `rx="8" ${ik(2)}`) + `<circle cx="${-340 + c * 108}" cy="${625 + r * 115}" r="22" fill="none" stroke="${f("#8ac09a")}" stroke-width="4" opacity="0.6"/>`).join("")).join("") + rect(-420, 520, 480, 50, f("#2a4a30"), ik(3));
  // the painted plates on a shelf, the wall rug, the bench
  s += rect(80, 520, 760, 18, f("#6a4226"), ik(2)) + [170, 330, 490, 650, 790].map((px, i) => plate(px, 452, 62, f, i)).join("");
  s += scoarta(130, 640, 660, 460, f, 2);
  s += rect(80, 1250, 780, 36, f("#8a5a34"), ik(3)) + rect(80, 1286, 780, 30, f("#5a361c"), ik(2)) + [110, 470, 820].map((lx) => rect(lx, 1316, 34, FL + 40 - 1316, f("#6a4226"), ik(2))).join("") + rect(80, 1250, 780, 8, f("#b07a48"));
  // the icon corner: icon (a painted saint, gold ground, no lettering), the embroidered towel, the hanging oil lamp
  const ix = 1110, iy = 560;
  s += rect(ix - 80, iy - 100, 160, 200, f("#5a361c"), ik(3)) + rect(ix - 66, iy - 86, 132, 172, f("#d8a840")) + `<path d="M${ix - 66},${iy - 86} L${ix + 66},${iy - 86} L${ix + 66},${iy - 30} Q${ix},${iy - 60} ${ix - 66},${iy - 30} Z" fill="${f("#e8c060")}" opacity="0.6"/>`;
  s += `<circle cx="${ix}" cy="${iy - 30}" r="34" fill="${f("#f0d070")}" ${ik(2)}/><ellipse cx="${ix}" cy="${iy - 30}" rx="18" ry="22" fill="${f("#c89a78")}" ${ik(1.6)}/><path d="M${ix - 50},${iy + 86} Q${ix - 44},${iy} ${ix},${iy - 8} Q${ix + 44},${iy} ${ix + 50},${iy + 86} Z" fill="${f("#8a2030")}" ${ik(2)}/><path d="M${ix - 22},${iy - 50} Q${ix},${iy - 70} ${ix + 22},${iy - 50} L${ix + 24},${iy - 20} Q${ix},${iy - 2} ${ix - 24},${iy - 20} Z" fill="${f("#2a3a6a")}" opacity="0.9"/><path d="M${ix - 8},${iy + 20} L${ix + 8},${iy + 20} M${ix},${iy + 10} L${ix},${iy + 40}" stroke="${f("#e8c060")}" stroke-width="4"/>`;
  s += `<path d="M${ix - 120},${iy - 112} Q${ix},${iy - 80} ${ix + 120},${iy - 112} L${ix + 132},${iy + 180} L${ix + 96},${iy + 180} L${ix + 88},${iy - 70} Q${ix},${iy - 50} ${ix - 88},${iy - 70} L${ix - 96},${iy + 180} L${ix - 132},${iy + 180} Z" fill="${f("#f4eee2")}" ${ik(2.4)}/>` + [-1, 1].map((g) => stitchBand([ix + g * 114, iy + 110], [ix + g * 114, iy + 170], 30, f(S.red), f("#1a1016"), 2) + Array.from({ length: 6 }, (_, i) => `<path d="M${ix + g * 114 - 15 + i * 6},${iy + 180} l0,24" stroke="${f(S.red)}" stroke-width="3"/>`).join("")).join("");
  s += `<path d="M${ix},${iy + 100} L${ix},${iy + 170}" stroke="${f("#4a4a50")}" stroke-width="3"/><path d="M${ix - 26},${iy + 170} L${ix + 26},${iy + 170} Q${ix + 22},${iy + 214} ${ix},${iy + 218} Q${ix - 22},${iy + 214} ${ix - 26},${iy + 170} Z" fill="#b8202c" opacity="0.9" ${ik(2)}/>` + candle(ix, iy + 182, 1.6, t, (c) => c).replace(/<path d="M[^"]*" fill="#[0-9a-f]{6}" stroke[^>]*\/>/, "");
  s += candleGlow(ix, iy + 170, 260 + wm * 260, 0.7 + wm * 0.6, 9);
  s += windowGroup(f, dw); const Wn = ROOM.window;
  // the table, Grandma's empty chair, the bowl
  const Tb = ROOM.table;
  s += rect(Tb.x - 20, Tb.y, 460, 26, f("#8a5a34"), ik(3)) + rect(Tb.x - 20, Tb.y + 26, 460, 70, f("#f4eee2"), ik(2)) + stitchBand([Tb.x - 16, Tb.y + 70], [Tb.x + 436, Tb.y + 70], 22, f(S.red), f("#1a1016"), 2) + [Tb.x, Tb.x + 400].map((lx) => rect(lx, Tb.y + 96, 26, FL + 30 - Tb.y - 96, f("#6a4226"), ik(2))).join("");
  s += `<path d="M1330,820 L1360,820 L1366,1250 L1336,1250 Z M1440,820 L1470,820 L1470,1250 L1440,1250 Z" fill="${f("#7a4a28")}" ${ik(2.4)}/><path d="M1324,800 Q1400,780 1476,800 L1476,840 Q1400,820 1324,840 Z" fill="${f("#a06a3a")}" ${ik(2.4)}/><path d="M1340,900 Q1400,890 1460,900 L1460,950 Q1400,940 1340,950 Z" fill="${f("#5a361c")}" ${ik(2)}/>` + rect(1310, 1240, 190, 30, f("#b89860"), ik(2.4)) + [1316, 1470].map((lx) => rect(lx, 1270, 22, FL + 60 - 1270, f("#6a4226"), ik(2))).join("");
  if (o.bowl !== 0) s += colivaBowl(ROOM.bowl.x, ROOM.bowl.y - 14, 5.2, f, { lw: 2.4 }) + (o.memory ? "" : candle(ROOM.bowl.x + 120, ROOM.bowl.y - 2, 3.4, t, f));
  // the moon through the window onto the floor (or the dawn's gold)
  if (night > 0.3 && dw < 0.5) s += `<g ${SCR} filter="url(#sblur)"><path d="M${Wn.x},${Wn.y} L${Wn.x + Wn.w},${Wn.y} L${Wn.x - 200},${FL + 600} L${Wn.x - 800},${FL + 500} Z" fill="url(#sbeam)" opacity="0.6"/></g>`;
  s += `<g ${SCR}>${motes(Wn.x - 600, Wn.y + 200, 800, 900, 44, t, 63, dw > 0.5 ? "#fff0c8" : wm ? "#ffe6b0" : S.moonHi, 3.4, 0.6)}</g>`;
  if (dw > 0) s += `<g ${SCR} filter="url(#sblur)"><path d="M${Wn.x},${Wn.y} L${Wn.x + Wn.w},${Wn.y} L${Wn.x - 200},${FL + 600} L${Wn.x - 900},${FL + 500} Z" fill="url(#ssun)" opacity="${op(0.9 * dw)}"/></g>` + `<g ${SCR}>${lightBlobs(Wn.x - 300, FL + 300, [700, 400, 200], "#ffd890", [0.08 * dw, 0.1 * dw, 0.12 * dw], 51, 0.4)}</g>`;
  // the door
  const outside = (o.door || 0) > 0 ? (o.outsideSvg || outsideNight(Dd.x, Dd.y, Dd.w, Dd.h, (c) => tone(c, 0.55), t)) : null;
  s += doorLeaf(Dd, f, t, { open: o.door || 0, bolt: o.bolt ?? 0, handle: o.handle || 0, rattle: o.rattle || 0, outside, gap: dw > 0.5 ? 0.4 : 1 });
  // grains all over the sill and the floor at dawn
  if ((o.floorGrains || 0) > 0) s += grains(scatter(Dd.x - 300, Dd.x + Dd.w + 100, FL + 10, FL + 260, Math.round(260 * o.floorGrains), 33, 7, ["wheat", "wheat", "millet"]), { light: f, lw: 1.2 });
  // people
  const faces = [];
  if (o.ioana === "bed" || o.ioanaBed) { const r = ioanaInBed(f, t, o.ioanaBed || {}); s += r.svg; faces.push(r.face); }
  if (o.bunica) { const r = bunica(o.bunica.x ?? 860, o.bunica.y ?? 1660, 5, { warm: wm * 0.9, t, ...o.bunica }); s += r.svg; faces.push(r.face); }
  if (o.bunicu) {
    const r = bunicu(ROOM.chair.x, ROOM.chair.y, 4.6, { pose: "sit", dir: 1, night: night * (1 - dw), dawn: dw, t, ...o.bunicu });
    // his bare ankle lies in the pool of light from the gap under the door (it pays off under the door); F11: a soft pool BEHIND the figure, no bright flare over the ankle and shoe
    if (r.hand && dw < 0.5 && !o.memory) { const fx = r.hand.x, fy = r.hand.y; s += `<path d="M${Dd.x + 10},${FL - 2} L${fx + 60},${fy + 40} L${fx - 70},${fy + 50} Z" fill="${S.moon}" opacity="0.06" ${SCR}/><g ${SCR}>${lightBlobs(fx + 10, fy + 20, [170, 95, 50], S.moon, [0.04, 0.05, 0.06], 3, 0.45)}${lightBlobs(fx + 30, fy + 30, [90, 50], "#ffb070", [0.05, 0.07], 5, 0.5)}</g>`; }
    if (o.pinch && r.hand) s += pinchOnFloor(r.hand, 4.6, f);
    s += r.svg; faces.push(r.face);
  }
  if (o.ioana && o.ioana !== "bed") { const r = ioana(o.ioana.x ?? 1990, o.ioana.y ?? 1640, 5, { night: night * (1 - dw), dawn: dw, warm: wm, t, ...o.ioana }); s += r.svg; faces.push(r.face); }
  if (o.memory) s += `<g ${SCR}>${lightBlobs(560, 1200, [900, 600, 340], S.amber, [0.06, 0.08, 0.1], 61, 0.8)}</g>`;
  if (o.fg) s += o.fg;
  return { svg: frame(cam, s), faces: faces.map((p) => camPt(cam, p)), keyhole: Dd.hole && camPt(cam, Dd.hole), bolt: Dd.boltPt && camPt(cam, Dd.boltPt) };
}

// F28: Ioana seen from behind at the door (shot 19): the flattened sack hangs from her right hand, drops to the floor (drop 0..1), and at the end
// of the shot her free left hand lifts the bowl (lift 0..1) so shot 20 opens with it in her hand. x,y = her feet, k px per cm.
export function ioanaBack(x, y, k, o = {}) {
  // R2 R1-28: she drops the SAME flattened sack (flat from the first frame, never puffed), then her free (left) hand reaches to the bowl on the table's near edge and lifts it
  const drop = clamp(o.drop || 0), lift = clamp(o.lift || 0), f = lightOf({ night: o.night ?? 0.8 }), P = (cx, cy) => ({ x: x + cx * k, y: y + cy * k });
  const reachL = ease(clamp(lift * 2)), carry = ease(clamp(lift * 2 - 1));
  const lc = [lerp(lerp(-17, -24, reachL), -9, carry), lerp(lerp(-46, -50, reachL), -67, carry)];
  const rh = P(15, -46 + ease(clamp(drop * 2)) * 4), lh = P(lc[0], lc[1]);
  const bw = { x: lerp(P(-24, -50).x, lh.x, carry), y: lerp(P(-24, -43).y, lh.y + 40, carry) };
  let s0 = "";
  // the table's near corner, left foreground: the cloth top with the bowl standing on it
  s0 += `<path d="M${n(P(-80, -40).x)},${n(P(0, -40).y)} L${n(P(-5, -40).x)},${n(P(0, -40).y)} L${n(P(-5, -37).x)},${n(P(0, -37).y + 230)} L${n(P(-80, -37).x)},${n(P(0, -37).y + 230)} Z" fill="${f("#f4eee2")}" stroke="${INK}" stroke-width="3"/><path d="M${n(P(-80, -40).x)},${n(P(0, -40).y)} L${n(P(-5, -40).x)},${n(P(0, -40).y)}" stroke="${f("#8a5a34")}" stroke-width="16"/><path d="M${n(P(-80, -37).x)},${n(P(0, -37).y + 150)} L${n(P(-5, -37).x)},${n(P(0, -37).y + 150)}" stroke="${f(S.red)}" stroke-width="14"/>`;
  const I = ioana(x, y, k, { pose: "back", dir: 1, night: o.night ?? 0.8, t: o.t, hands: { L: lc, R: [15, -46 + ease(clamp(drop * 2)) * 4] }, hp: { L: "rest", R: drop > 0.05 ? "open" : "fist" }, bend: { L: 1, R: -1 }, front: { L: 0, R: 0 } });
  let s = "", sk = k * 0.9;
  const fall = ease(clamp((drop - 0.1) / 0.6)), sy = lerp(rh.y + 20, y - 4 * k, fall * fall), sx = lerp(rh.x + 10, x + 26 * k, fall), rot = lerp(88, 8, fall);
  if (drop < 1.01) s += `<g transform="translate(${n(sx)},${n(sy)}) rotate(${n(rot)}) scale(${n(sk * 0.7)},${n(sk * 0.34)})">${sack({ empty: 1, lw: 0.9 / (sk * 0.5), light: (c) => tone(c, 0.5) })}</g>`;
  s += colivaBowl(bw.x, bw.y, 5.2, (c) => tone(c, 0.6), { lw: 2.2 });
  return { svg: s0 + I.svg + s };
}

// ================================================================ CLOSE: the inside of the front door (keyhole, bolt, latch)
// o { ioana "peek"|"bolt"|null, bolt 0..1 (0 shot home, 1 slid open), handle 0..1 (latch lifted), rattle 0..1, open 0..1,
//     scratches 0|1, push }
export function doorClose(t = 0, o = {}) {
  const f = (c) => tone(c, o.night ?? 0.78), push = clamp(o.push || 0), Dd = { x: -260, y: -760, w: 1360, h: 2860 };
  let s = full(f(S.wall));
  s += Array.from({ length: 20 }, (_, i) => cut(1150 + hash(i) * 300, hash(i * 3) * 1900, 40 + hash(i * 2) * 80, 20 + hash(i * 5) * 30, 900 + i, f(S.wallS), `opacity="0.4"`)).join("");
  let outside = (o.open || 0) > 0 ? outsideNight(Dd.x, Dd.y, Dd.w, Dd.h, (c) => tone(c, 0.55), t) : null;
  if (outside && o.grandma) {   // R2 FIX7: Grandma stays in the opening, bowed over the sill (hood low, shoulders hunched, grey hands in the wheat); the closing leaf covers her
    const gx0 = Dd.x + Dd.w * 0.68, gy0 = Dd.y + Dd.h * 0.72, hc = "#15131c", hcL = "#2a2838";
    outside += `<path d="M${n(gx0 - 190)},${n(Dd.y + Dd.h)} Q${n(gx0 - 170)},${n(gy0 - 10)} ${n(gx0)},${n(gy0 - 26)} Q${n(gx0 + 170)},${n(gy0 - 10)} ${n(gx0 + 190)},${n(Dd.y + Dd.h)} Z" fill="${hc}" ${ik(3)}/><path d="M${n(gx0 - 90)},${n(gy0 + 20)} q-10,90 -20,170 M${n(gx0 + 70)},${n(gy0 + 10)} q12,90 24,180" stroke="${hcL}" stroke-width="5" fill="none"/><ellipse cx="${n(gx0)}" cy="${n(gy0 - 62)}" rx="82" ry="88" fill="${hc}" ${ik(3)}/><path d="M${n(gx0 - 50)},${n(gy0 - 120)} Q${n(gx0)},${n(gy0 - 150)} ${n(gx0 + 50)},${n(gy0 - 120)}" stroke="${hcL}" stroke-width="4" fill="none"/>` + [[-150, 160], [140, 170]].map(([dx, dy]) => `<path d="M${n(gx0 + dx)},${n(gy0 + 40)} l${n(dx * 0.1)},${n(dy)}" stroke="#8a98a2" stroke-width="16" stroke-linecap="round"/>`).join("");
  }
  s += doorLeaf(Dd, f, t, { open: o.open || 0, bolt: o.bolt ?? 0, handle: o.handle || 0, rattle: o.rattle || 0, outside, gap: 1 });
  const kh = Dd.hole || { x: 820, y: 800 }, bp = Dd.boltPt || { x: 600, y: 300 };
  const clipLeaf = (g) => `<g clip-path="url(#${Dd.cid})">${g}</g>`;   // F36: the scratches and the keyhole glint belong to the leaf and are masked to it
  if (o.scratches) s += clipLeaf(Array.from({ length: 7 }, (_, i) => `<path d="M${n(kh.x - 140 + i * 40)},${n(kh.y - 200 + jit(i, 30))} q${n(jit(i * 3, 10))},90 ${n(jit(i * 5, 16))},${n(160 + hash(i) * 80)}" stroke="${f("#d8b88a")}" stroke-width="3" fill="none" opacity="0.6"/>`).join(""));
  // the room's candle from behind the camera: a warm touch on the iron; the moon through the keyhole: a cold pin
  s += `<g ${SCR} filter="url(#sblur12)">${lightBlobs(kh.x - 500, kh.y + 500, [800, 500], S.amber, [0.05, 0.06], 41)}</g>`;
  s += clipLeaf(`<g ${SCR}>${lightBlobs(kh.x, kh.y - 8, [40, 18], S.moonHi, [0.25, 0.45], 43)}</g>`);
  const faces = [];
  if (o.ioana === "peek") {
    // over her shoulder: the back of her head, ear and cheek at the keyhole, a hand flat on the door beside it
    const C = Tc(IOANA, (c) => tone(c, 0.55)), hx = kh.x - 222 + 4 * drift(t, 67, 0.2), hy = kh.y - 24 + 5 * breathAt(t, 0.35, 3), hs = 15;   // R2 R1-13: head a little back so the aperture is free beside her eye
    s += `<path d="M-200,2000 Q-160,1500 ${hx - 140},1380 Q${hx + 40},1300 ${hx + 280},1380 Q${hx + 520},1500 ${hx + 600},2000 Z" fill="${C.gown}" ${ik(3)}/><path d="M${hx - 40},1340 Q${hx + 60},1400 ${hx + 160},1340" stroke="${C.stitch}" stroke-width="14" fill="none"/>`;
    // her near hand already on the bolt knob, fingers closed round it (the mistake is coming)
    s += limbHand([[hx + 300, 1420], [hx + 400, 1640], [hx + 360, 1860]], 15, { w: [44, 36, 26], lw: 3, cuff: 0.8, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: "grip", C: Tc(HANDC.ioana, (c) => tone(c, 0.5)), lw: 3, mirror: true, twist: -20 } }).svg;
    s += `<g transform="translate(${hx},${hy}) rotate(-8) scale(${hs})"><path d="M-12.2,-1 C-13.4,-13 -6,-15.8 0,-15.6 C6,-15.8 13.4,-13 12.2,-1 Q11.6,7 7,10 Q0,12 -7,10 Q-11.6,7 -12.2,-1 Z" fill="${C.hair}" ${ik(3 / hs)}/>` +
      `<path d="M10.4,-2 Q14.6,4 11,11 Q8,12 6,10 Z" fill="${C.skin}" ${ik(3 / hs)}/><path d="M11.6,1 q2.4,-0.4 2.2,2.6 q-0.4,2.6 -2.8,1.6 Z" fill="${C.skin}" ${ik(3 / hs)}/>` +
      Array.from({ length: 11 }, (_, i) => { const xx = -10 + i * 2; return `<path d="M${n(xx * 0.5)},-15 Q${n(xx * 1.05)},-4 ${n(xx * 0.3)},9" stroke="${i % 2 ? C.hairL : C.hairS}" stroke-width="${i % 2 ? 0.5 : 0.35}" fill="none" opacity="0.8"/>`; }).join("") +
      braid([[0, 8.4], [1, 18], [-1, 30], [1, 44]], 4.4, C.hair, C.hairS, C.hairL, C.tie, 3 / hs) + `</g>`;
    // her eye on the cheek edge, looking into the aperture; the moon pin is clipped to the aperture so it never lands on her ear
    const ex = kh.x - 30, ey = kh.y - 36, cid2 = uid("ap");
    s += `<path d="M${n(ex - 25)},${n(ey + 2)} Q${n(ex)},${n(ey - 17)} ${n(ex + 25)},${n(ey + 2)} Q${n(ex)},${n(ey + 14)} ${n(ex - 25)},${n(ey + 2)} Z" fill="#f4f0ea" ${ik(2.6)}/><circle cx="${n(ex + 9)}" cy="${n(ey + 1)}" r="9.5" fill="#2a1a14"/><circle cx="${n(ex + 12)}" cy="${n(ey - 2)}" r="3" fill="#fff"/><path d="M${n(ex - 26)},${n(ey + 1)} Q${n(ex)},${n(ey - 21)} ${n(ex + 27)},${n(ey + 1)}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<defs><clipPath id="${cid2}"><ellipse cx="${n(kh.x + 6)}" cy="${n(kh.y - 48)}" rx="32" ry="34"/></clipPath></defs><g clip-path="url(#${cid2})"><g ${SCR}>${lightBlobs(kh.x + 8, kh.y - 48, [24, 11], S.moonHi, [0.2, 0.4], 47)}</g></g>`;
    faces.push({ x: hx + 120, y: hy, r: 200 });
  }
  if (o.ioana === "bolt") {
    // her hand on the bolt knob, the arm in the stitched sleeve coming up from the lower left
    const C = Tc(IOANA, (c) => tone(c, 0.5)), b = bp;
    // F37: while the door swings her palm rides the free edge of the leaf until it hits the jamb; then it slides to the bolt
    const pm = clamp(o.palm ?? 1), eW = Dd.edge ? [Dd.edge.x - 50, 980] : [b.x - 80, b.y + 100], tw = [lerp(eW[0], b.x - 80, ease(pm)), lerp(eW[1], b.y + 100, ease(pm))];
    // R2 FIX3: a jointed arm of FIXED length: the upper arm and the forearm are two separate sleeve shapes meeting in an elbow with an overlapping cap (no stretching strip)
    const SB = [-160, 2200], bT = [b.x - 80, b.y + 100], LA = 0.57 * Math.max(Math.hypot(eW[0] - SB[0], eW[1] - SB[1]), Math.hypot(bT[0] - SB[0], bT[1] - SB[1]));
    const ch = ik2(SB, tw, LA, LA, 1), ao = { lw: 3, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS };
    // 30 Nov: one continuous nightgown sleeve bent at the elbow (no ball joint), folds gathered in the crook, a bigger child's hand
    s += limbHand(ch, 20, { ...ao, w: [66, 56, 40], cuff: 0.88, seed: 6, hand: { who: "ioana", pose: "grip", C: Tc(HANDC.ioana, (c) => tone(c, 0.45)), lw: 3, twist: 28 } }).svg;
    s += [0, 1, 2].map((i) => { const e = ch[1], q = [lerp(e[0], ch[0][0], 0.12 + i * 0.07), lerp(e[1], ch[0][1], 0.12 + i * 0.07)]; return `<path d="M${n(q[0] - 30)},${n(q[1] - 6 + i * 4)} q${n(26 + jit(i, 6))},${n(-14 + jit(i * 3, 4))} ${n(58 + jit(i * 2, 6))},${n(4 + jit(i * 5, 4))}" stroke="${C.gownS}" stroke-width="${4 - i}" fill="none" opacity="0.75" stroke-linecap="round"/>`; }).join("");
    s += `<path d="M${n(b.x + 60)},${n(b.y + 40)} l${n((o.bolt ?? 0) > 0.5 ? -80 : 80)},0" stroke="${S.moonHi}" stroke-width="5" stroke-linecap="round" opacity="0.5" stroke-dasharray="14 12"/>`;
  }
  const cam = { x: lerp(o.cx ?? 700, kh.x - 60, push), y: lerp(760, kh.y, push), z: 1 + push * 0.9 };
  return { svg: frame(cam, s), faces: faces.map((p) => camPt(cam, p)), keyhole: camPt(cam, kh), bolt: camPt(cam, bp) };
}

// ================================================================ KEYHOLE POV: outside, Grandma's back on the step, counting the last grains
export function keyholePOV(t = 0, o = {}) {
  const push = clamp(o.push || 0), f = (c) => tone(c, 0.38), cx = 540, R = lerp(472, 490, push), cy = 192 + R;
  const C = bunicaColors(1, (c) => tone(c, 0.3)), HC = Tc(HANDC.strigoi, (c) => tone(c, 0.2)), RIM = "#8fa3c8";
  let w = rect(-200, -200, 1500, 2400, f("#1c2a4c"));
  w += `<circle cx="820" cy="330" r="64" fill="${S.moonHi}"/><circle cx="820" cy="330" r="150" fill="${S.moon}" opacity="0.2"/>` + Array.from({ length: 24 }, (_, i) => `<circle cx="${n(hash(i * 3) * 1080)}" cy="${n(180 + hash(i * 7) * 420)}" r="2" fill="#fff" opacity="0.7"/>`).join("");
  w += `<path d="M-200,820 Q200,740 500,790 T1300,770 L1300,1100 L-200,1100 Z" fill="${f("#2a3a58")}"/>`;
  w += Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 160},760 L${-100 + i * 160},990" stroke="${f("#3a2a22")}" stroke-width="16"/>`).join("") + `<path d="M-200,810 L1300,790 M-200,910 L1300,890" stroke="${f("#4a3a30")}" stroke-width="10"/>`;
  // the stone step in the moon, the bright millet line across it (a short counted stretch pushed into rows on the left)
  w += rect(-200, 1000, 1500, 600, f("#9a9a92")) + `<path d="M-200,1000 L1300,1000" ${ik(3)}/>` + Array.from({ length: 12 }, (_, i) => cut(hash(i * 2) * 1080, 1040 + hash(i * 5) * 520, 60 + hash(i) * 90, 14 + hash(i * 3) * 20, 1000 + i, f(S.stoneS), `opacity="0.3"`)).join("");
  w += rect(-200, 1600, 1500, 800, f("#4a4a46")) + `<path d="M-200,1600 L1300,1600" ${ik(3)}/>`;
  w += moonPool(560, 1470, 640, 1.5, 0.3, 3) + `<g ${SCR}>${motes(100, 300, 900, 1100, 40, t, 53, S.moonHi, 3, 0.6)}</g>`;
  const LY = 1478;
  // the line: the uncounted grains run across the step in front of her; the counted ones are pushed into rows on the left
  w += grains(milletLine(800, 1200, LY, 13, 9, 14), { light: (c) => tone(c, 0.02), lw: 1.2 });
  w += grains(Array.from({ length: 40 }, (_, i) => ({ x: 30 + (i % 10) * 22, y: LY - 10 - Math.floor(i / 10) * 22, r: 8 })), { light: (c) => tone(c, 0.08), lw: 1 });
  // HER BACK, crouched on the step facing the yard: the skirt pooled, the back hunched, the shoulders up
  w += `<ellipse cx="540" cy="1420" rx="300" ry="26" fill="#05060c" opacity="0.5"/>`;
  w += `<path d="M260,1420 Q240,1240 330,1120 Q430,1040 540,1040 Q650,1040 750,1120 Q840,1240 820,1420 Q540,1440 260,1420 Z" fill="${C.skirt}" ${ik(3)}/>` + [330, 430, 540, 650, 750].map((x, i) => `<path d="M${x},${1130 + Math.abs(x - 540) * 0.2} Q${x + jit(i, 20)},1280 ${x + (x - 540) * 0.12},1416" stroke="${C.blouseS}" stroke-width="4" fill="none"/>`).join("");
  w += Array.from({ length: 10 }, (_, i) => cut(280 + i * 56, 1414 + jit(i, 6), 18 + hash(i) * 16, 8 + hash(i * 2) * 6, 1300 + i, i % 3 ? f(S.earth) : f(S.earthL), `opacity="0.9"`)).join("");
  // the right arm (our right): elbow sticking out, the forearm down to the step, one long nail on a gold grain
  // F14: the nail taps the remaining grains ONE BY ONE (right to left): the hand steps along, dips on each tap, the tapped grain is nudged left and dims
  const u = o.u ?? 0, TAPS = 6, tapAt = (i) => 0.3 + i * 0.5, gx = (i) => 740 - i * 50;
  const hd0 = hand(735, 1290, 8.6, { who: "strigoi", pose: "point", rot: 8, C: HC, lw: 2.4, wrist: 32 / 8.6, nail: 3.6 }), dxTip = hd0.tip.x - 735, dyTip = hd0.tip.y - 1290;
  let wx = gx(0), pulse = 0, lastDone = -1;
  for (let i = 0; i < TAPS; i++) {
    if (u >= tapAt(i)) { wx = gx(i); lastDone = i; }
    if (i + 1 < TAPS && u > tapAt(i) + 0.14 && u < tapAt(i + 1) - 0.12) wx = lerp(gx(i), gx(i + 1), ease(clamp((u - tapAt(i) - 0.14) / (tapAt(i + 1) - tapAt(i) - 0.26))));
    pulse = Math.max(pulse, tri(u, tapAt(i) - 0.02, 0.12));
  }
  const wrx = wx - dxTip, up = 1 - pulse, wry = LY - 11 - dyTip - 18 * up + 4 * pulse;
  const sh = [690 + (wrx - 735) * 0.2, 900], el = [790 + (wrx - 735) * 0.6, 1110], wr = [wrx, wry];
  w += `<g ${SCR} filter="url(#sblur)">${lightBlobs(lerp(el[0], wr[0], 0.5), lerp(el[1], wr[1], 0.5), [150, 80], RIM, [0.1, 0.14], 21, 1.6)}</g>`;
  w += arm([sh, el, wr], { w: [52, 44, 32], lw: 3, cuff: 0.82, style: "ragged", sleeve: C.blouse, sleeveS: C.blouseS, skin: HC.skin, skinS: HC.skinS, bones: 1, rim: 1, rimCol: RIM, seed: 4 });
  const HD = hand(wr[0], wr[1], 8.6, { who: "strigoi", pose: "point", rot: 8, C: HC, lw: 2.4, wrist: 32 / 8.6, nail: 3.6 });
  w += `<ellipse cx="${n(HD.tip.x + 4)}" cy="${n(LY + 8)}" rx="20" ry="7" fill="#05060c" opacity="0.5"/>` + HD.svg + `<g ${SCR} filter="url(#sblur)">${lightBlobs(HD.tip.x, HD.tip.y + 8, [44, 24], "#ffcf50", [0.22, 0.32], 9)}</g>`;
  w += grains(Array.from({ length: TAPS }, (_, i) => { const d = i <= lastDone ? clamp((u - tapAt(i)) / 0.2) : 0; return { x: gx(i) - 18 * ease(d), y: LY - 6 + 3 * Math.sin(d * Math.PI), r: 11 }; }), { light: (c) => tone(c, 0.04), lw: 1.6 });
  w += `<g ${SCR} filter="url(#sblur)">${lightBlobs(gx(Math.max(0, lastDone)), LY - 6, [40, 20], "#ffcf50", [0.18, 0.26], 29)}</g>`;
  // the hunched back + shoulders
  w += `<path d="M330,1130 Q300,980 380,890 Q450,840 540,836 Q630,840 700,890 Q780,980 750,1130 Q540,1170 330,1130 Z" fill="${C.blouse}" ${ik(3)}/><path d="M540,850 L540,1150" stroke="${C.blouseS}" stroke-width="4"/>`;
  w += `<path d="M380,890 Q450,846 540,842 Q630,846 700,890" stroke="${RIM}" stroke-width="4" fill="none" opacity="0.9"/>`;
  // the scarf from behind: a triangle of the woven black cloth from the crown to a point down her back, knot ends, fringe
  const pid = uid("kps");
  w += `<defs>${clothPattern(pid, C, 9)}</defs>`;
  w += `<path d="M540,640 C620,640 660,700 660,760 C660,800 700,850 720,880 L548,1080 L532,1080 L360,880 C380,850 420,800 420,760 C420,700 460,640 540,640 Z" fill="url(#${pid})" ${ik(3)}/>`;
  w += Array.from({ length: 22 }, (_, i) => { const u = i / 21, x = lerp(370, 535, u), y = lerp(888, 1078, u); return `<path d="M${n(x)},${n(y)} l${n(-4 + jit(i, 3))},${n(16 + hash(i) * 8)}" stroke="${C.scarfL}" stroke-width="2.4"/>`; }).join("") + Array.from({ length: 22 }, (_, i) => { const u = i / 21, x = lerp(545, 710, u), y = lerp(1078, 888, u); return `<path d="M${n(x)},${n(y)} l${n(4 + jit(i, 3))},${n(16 + hash(i * 2) * 8)}" stroke="${C.scarfL}" stroke-width="2.4"/>`; }).join("");
  w += `<path d="M450,670 C480,646 600,646 630,670 C650,700 660,740 660,760" stroke="${RIM}" stroke-width="4" fill="none" opacity="0.9"/><path d="M660,768 C664,806 700,850 720,880" stroke="${RIM}" stroke-width="4" fill="none" opacity="0.7"/>`;
  w += strands({ x0: 640, x1: 660, y0: 760, len: 40, cnt: 3, seed: 5, t, sway: 2, col: "#9aa0a6", w: 2 });
  // her elbow moves as she counts
  // the keyhole mask (about 80% of the frame height): everything outside is the iron + the dark of the door
  const hole = `M${n(cx - R * 0.74)},${n(cy + R * 0.66)} A${n(R)},${n(R)} 0 1 1 ${n(cx + R * 0.74)},${n(cy + R * 0.66)} L${n(cx + R * 0.5)},${n(cy + R * 2.25)} L${n(cx - R * 0.5)},${n(cy + R * 2.25)} Z`, mid = uid("kh");
  let s = `<defs><mask id="${mid}"><rect width="${W}" height="${H}" fill="#000"/><path d="${hole}" fill="#fff"/></mask></defs>`;
  s += rect(0, 0, W, H, "#020203") + `<g mask="url(#${mid})">${w}<path d="${hole}" fill="none" stroke="#000" stroke-width="70" opacity="0.6" filter="url(#sblur)"/></g>`;
  s += `<path d="${hole}" fill="none" stroke="#3a3a44" stroke-width="10"/><path d="${hole}" fill="none" stroke="#7a7a88" stroke-width="2" opacity="0.6" transform="translate(-3,-3)"/>`;
  return { svg: s, faces: [{ x: 540, y: 720, r: 120 }] };
}

// ================================================================ CLOSE: under the door, at floor level (Grandpa's bare ankle on the left)
// o { slide 0..1 (fingertips -> the forearm out of the gap), brush 0..1 (touch on the ankle: his skin greys from there),
//     grey 0..1, pinch 0..1 (three grains land in front of the hand), freeze 0|1, count 0..3 (fingers tapping grains),
//     dawn 0..1 (gold light, the hand gone: retreat 0..1 the nail scraping backward out), push }
export function underDoor(t = 0, o = {}) {
  const dw = clamp(o.dawn || 0), f = lightOf({ night: 0.72 * (1 - dw), dawn: dw }), push = clamp(o.push || 0);
  const GY = 760;   // the bottom edge of the door; the gap is GY..GY+34
  let s = full(f("#3a2618"));
  s += boards(-200, 1300, -400, GY, 150, f("#8a5a34"), f("#5a361c"), f(S.woodG), 61, 4);
  s += rect(-200, GY - 140, 1500, 80, f("#b07a48"), ik(3)) + [100, 540, 980].map((x) => `<circle cx="${x}" cy="${GY - 100}" r="12" fill="${f(S.iron)}"/>`).join("");
  // the gap: cold moonlight (or the warm morning) and, through it, the outside sill with its grains
  const gc = dw > 0.5 ? "#ffe2a8" : S.moon;
  s += rect(-200, GY, 1500, 36, gc) + grains(scatter(-100, 1200, GY + 18, GY + 32, 50, 3, 4, ["millet"]), { light: (c) => tone(c, 0.3), lw: 0.6 });
  s += `<g ${SCR}>${lightBlobs(540, GY + 60, [700, 420, 200], gc, [0.1, 0.14, 0.2], 31, 0.25)}</g>`;
  // the floorboards in perspective, running toward the camera
  s += `<path d="M-200,${GY + 36} L1300,${GY + 36} L1300,2100 L-200,2100 Z" fill="${f("#7a4e2c")}"/>`;
  s += Array.from({ length: 14 }, (_, i) => { const x0 = -400 + i * 140, x1 = 540 + (x0 - 540) * 3.2; return `<path d="M${n(x0)},${GY + 36} L${n(x1)},2100" stroke="${f("#4e2e18")}" stroke-width="${n(3 + i % 3)}"/>`; }).join("");
  s += Array.from({ length: 16 }, (_, i) => { const x0 = -330 + i * 140, x1 = 540 + (x0 - 540) * 3.2; return `<path d="M${n(x0)},${GY + 40} Q${n((x0 + x1) / 2 + jit(i, 30))},1400 ${n(x1)},2100" stroke="${f(S.woodG)}" stroke-width="2" fill="none" opacity="0.35"/>`; }).join("");
  s += `<g ${SCR}>${lightBlobs(560, GY + 220, [600, 340], gc, [0.06, 0.08], 33, 0.45)}</g>`;
  // R2 FIX8: the dawn's floor scatter lies on the boards BENEATH Grandpa's foot, ankle and the loose shoe (the foot and shoe are drawn after it); a few kernels stay anchored on the foot's top
  if (dw > 0) s += grains(scatter(-100, 1200, GY + 40, GY + 700, 220, 5, 9, ["wheat", "wheat", "millet"]), { light: f, lw: 1.4 });
  // the inside millet line + its gap (where the sack leaked)
  const lineY = GY + 200;
  // (no millet line inside the room: the line is on the outside step, seen through the gap)
  // Grandpa's bare ankle and foot on the left (from his chair; the trouser leg comes in from the frame edge)
  // his skin stays warm (#d9a98a) against the cold boards; the grey spreads as a stain from where her fingertips touch
  const grey = clamp(o.grey ?? (o.brush || 0) * 0.6), wl = (c) => dw > 0 ? dawn(c, dw * 0.6) : tone(c, 0.22);
  const BC = { ...bunicuColors(0, wl), skin: wl("#d9a98a"), skinS: wl("#b07e62"), skinL: wl("#f2c8aa"), trou: wl("#efe8d8"), trouS: wl("#c8bea8") };
  const ax = 250, ay = 1130, fid = uid("ft");
  // side view: heel on the left, the sole on the boards, five toes toward the door, the ankle bone
  const foot = `M${ax - 40},${ay - 150} L${ax + 70},${ay - 160} Q${ax + 90},${ay - 80} ${ax + 140},${ay - 50} Q${ax + 260},${ay - 20} ${ax + 330},${ay + 10} Q${ax + 370},${ay + 26} ${ax + 372},${ay + 50} Q${ax + 368},${ay + 74} ${ax + 330},${ay + 76} L${ax + 40},${ay + 84} Q${ax - 50},${ay + 84} ${ax - 64},${ay + 20} Q${ax - 70},${ay - 60} ${ax - 40},${ay - 150} Z`;
  s += `<ellipse cx="${ax + 150}" cy="${ay + 86}" rx="260" ry="22" fill="#000" opacity="0.35"/><path d="${foot}" fill="${BC.skin}" ${ik(3)}/>`;
  s += `<defs><radialGradient id="${fid}" gradientUnits="userSpaceOnUse" cx="${o.brush ? ax + 190 : ax + 340}" cy="${o.brush ? ay - 50 : ay + 40}" r="${n(80 + grey * 460)}"><stop offset="0" stop-color="#7f8e9c" stop-opacity="${op(grey * 2.2)}"/><stop offset="0.6" stop-color="#7f8e9c" stop-opacity="${op(grey * 1.9)}"/><stop offset="0.85" stop-color="#7f8e9c" stop-opacity="${op(grey * 0.9)}"/><stop offset="1" stop-color="#7f8e9c" stop-opacity="0"/></radialGradient></defs><path d="${foot}" fill="url(#${fid})"/>`;
  s += [0, 1, 2, 3, 4].map((i) => { const tx = ax + 366 - i * 34, ty = ay + 50 - i * 2, r = 20 - i * 2.4; const td = `M${tx - r * 1.4},${ty + 26} Q${tx - r * 1.6},${ty - r} ${tx - r * 0.3},${ty - r * 1.1} Q${tx + r * 0.6},${ty - r} ${tx},${ty + 26}`; return `<path d="${td}" fill="${BC.skin}" ${ik(2.4)}/><path d="${td}" fill="url(#${fid})"/><path d="M${tx - r * 0.9},${ty - r * 0.6} q${n(r * 0.5)},${n(-r * 0.3)} ${n(r * 0.8)},${n(r * 0.1)}" stroke="${BC.skinL}" stroke-width="4" fill="none" opacity="0.7"/><path d="M${tx - r * 0.5},${ty - r * 0.85} l${n(r * 0.6)},${n(r * 0.1)}" stroke="${f("#e8d8c8")}" stroke-width="5" stroke-linecap="round"/>`; }).join("");
  s += `<ellipse cx="${ax + 40}" cy="${ay - 70}" rx="30" ry="24" fill="${BC.skinS}" opacity="0.6"/><ellipse cx="${ax + 34}" cy="${ay - 78}" rx="16" ry="12" fill="${BC.skinL}" opacity="0.7"/><ellipse cx="${ax + 40}" cy="${ay - 70}" rx="31" ry="25" fill="url(#${fid})"/><path d="M${ax + 130},${ay - 46} Q${ax + 200},${ay - 10} ${ax + 240},${ay - 4}" stroke="${BC.skinS}" stroke-width="4" fill="none"/><path d="M${ax + 60},${ay + 60} Q${ax + 180},${ay + 40} ${ax + 300},${ay + 64}" stroke="${BC.skinS}" stroke-width="5" fill="none" opacity="0.6"/>`;
  // the shin comes down from his chair (top left, in front of the door): trouser rolled up, the bare shin, the ankle
  s += `<path d="M${ax - 300},-400 L${ax - 60},-400 L${ax + 116},${ay - 360} L${ax - 34},${ay - 352} Z" fill="${BC.trou}" ${ik(3)}/><path d="M${ax - 200},-400 L${ax + 30},${ay - 356}" stroke="${BC.trouS}" stroke-width="6" opacity="0.7"/>`;
  s += `<path d="M${ax - 30},${ay - 340} L${ax + 108},${ay - 344} Q${ax + 96},${ay - 250} ${ax + 72},${ay - 158} L${ax - 40},${ay - 150} Q${ax - 44},${ay - 250} ${ax - 30},${ay - 340} Z" fill="${BC.skin}" ${ik(3)}/><path d="M${ax - 30},${ay - 340} L${ax + 108},${ay - 344} Q${ax + 96},${ay - 250} ${ax + 72},${ay - 158} L${ax - 40},${ay - 150} Q${ax - 44},${ay - 250} ${ax - 30},${ay - 340} Z" fill="url(#${fid})"/><path d="M${ax + 82},${ay - 330} Q${ax + 70},${ay - 250} ${ax + 60},${ay - 170}" stroke="${BC.skinS}" stroke-width="5" fill="none" opacity="0.6"/>`;
  s += `<path d="M${ax - 46},${ay - 388} L${ax + 124},${ay - 394} L${ax + 118},${ay - 336} L${ax - 38},${ay - 330} Z" fill="${BC.trouS}" ${ik(3)}/><path d="M${ax - 40},${ay - 360} L${ax + 120},${ay - 366}" stroke="${BC.trou}" stroke-width="4"/>`;
  s += `<path d="M${ax - 30},${ay - 300} l-8,4 M${ax - 32},${ay - 260} l-8,3" stroke="${BC.skinS}" stroke-width="2.4"/>`;
  if (dw > 0) s += grains([[160, -62], [212, -42], [262, -28], [318, -8]].map(([dx, dy], i) => ({ x: ax + dx, y: ay + dy, r: 8, kind: i % 2 ? "millet" : "wheat", rot: i * 50 })), { light: f, lw: 1.2 });   // R2 FIX8: the few kernels on his foot are part of the foot layer
  // F26: Grandpa's loose shoe lies on the same floor spot in every under-door cut (beyond his toes, toe up, toward the door)
  s += `<g transform="translate(${ax + 790},${ay + 40}) rotate(-80) scale(14)"><ellipse cx="3" cy="3.6" rx="14" ry="1.6" fill="#000" opacity="0.4"/><path d="M-4,-14 L4,-14 L4,-2 Q12,-1 13,4 L-4,4 Z" fill="${BC.boot}" ${ik(0.2)}/><path d="M-3.2,-12.6 L3.2,-12.6 M-3.6,3 L12.4,3" stroke="${BC.bootL}" stroke-width="0.4" fill="none"/><path d="M4,-2 Q12,-1 13,4" stroke="${BC.bootL}" stroke-width="0.35" fill="none"/></g>`;
  // the grey hand: the forearm comes out of the gap (its sleeve still under the door), fingers flat on the boards
  const sl = clamp(o.slide ?? 1), retreat = clamp(o.retreat || 0), HC = Tc(HANDC.strigoi, (c) => tone(c, 0.3 * (1 - dw)));
  const vis = dw > 0.5 ? 0 : sl;
  const rv = o.reveal ?? 1, cmask = uid("udm"), reach = clamp(o.reach || 0), cnt = o.count || 0, pulse = clamp(o.pulse || 0);
  if (vis > 0.02) {
    const base = { x: 730, y: GY + 18 };   // R2 R1-18: one path for 14 and 15 (no jump at the brush flag)
    // F21: the nail steps along three separate grains, one per number, dipping on each tap
    const tapP = clamp(cnt - 1, 0, 2), tapX = tapP * 70, tapY = pulse * 16 - 58 * (1 - pulse) * clamp(cnt);   // R2 R1-21: lift clear between the numbers, plant the nail on the grain on each
    const wrist = { x: lerp(base.x, 720, vis) - reach * 20 + tapX, y: lerp(GY + 24, GY + 120, vis) + reach * 10 + tapY };   // F18: reach arcs the fingertips onto the ankle surface
    const tp = o.pu != null ? clamp((o.pu - 0.8) / 0.2) * (1 - reach) : 0, hk = 18, rot = lerp(lerp(56, 22, tp), 66, reach);   // the fingertips glide in above the toes, then arc down onto the ankle
    const still = o.freeze || o.count || o.pinch;
    if (still) {   // the pinch: 13 grains in a 250 px patch (fixed floor coordinates), a warm glow; the three counted grains are in a row beneath the stepping nail
      // R2 FIX4 / R1-20: EXACTLY three millet grains (the three counted ones) arc in from the right and land on their tap points; the warm glow starts at the first impact
      const pu = clamp(o.pu ?? 1), W0 = { x: 720, y: GY + 120 }, ga = clamp((pu - 0.74) / 0.2);
      const pts = [0, 1, 2].map((k) => { const fx = 642 + k * 70, fy = 1221 + (k === 1 ? 18 : k === 2 ? 3 : 0), uu = clamp(pu * 1.25 - k * 0.12), bounce = uu >= 1 ? 0 : Math.abs(Math.sin(uu * Math.PI * 1.5)) * 70 * (1 - uu); return { x: lerp(1250, fx, uu), y: lerp(-100, fy, uu * uu) - Math.sin(uu * Math.PI) * 120 - bounce * (uu > 0.66 ? 1 : 0), r: 11, kind: "millet" }; });
      s += `<g ${SCR} filter="url(#sblur)">${lightBlobs(W0.x, W0.y + 220, [170, 90], "#ffcf50", [0.12 * ga, 0.18 * ga], 37, 0.6)}</g>` + grains(pts, { lw: 1.6, light: (c) => tone(c, 0.05) });
    }
    if (rv < 1) s += `<clipPath id="${cmask}"><rect x="-200" y="${GY + 34}" width="1500" height="1400"/></clipPath><g clip-path="url(#${cmask})"><g transform="translate(0,${n(-(1 - rv) * 480)})">`;
    // the forearm lies FLAT on the boards, out of the dark gap (foreshortened: wider toward us), the cuff half under the door
    s += `<ellipse cx="${n(wrist.x)}" cy="${n(wrist.y + 30)}" rx="90" ry="22" fill="#000" opacity="0.35"/>`;
    s += `<path d="M${n(base.x - 48)},${n(base.y)} L${n(base.x + 48)},${n(base.y)} L${n(wrist.x + 54)},${n(wrist.y)} L${n(wrist.x - 54)},${n(wrist.y)} Z" fill="${HC.skin}" ${ik(3)}/><path d="M${n(base.x - 10)},${n(base.y + 6)} L${n(wrist.x - 8)},${n(wrist.y - 4)}" stroke="${HC.skinS}" stroke-width="5" opacity="0.5"/><path d="M${n(base.x - 40)},${n(base.y + 4)} L${n(wrist.x - 46)},${n(wrist.y)}" stroke="${S.moonHi}" stroke-width="3" opacity="0.5"/>`;
    s += rect(base.x - 80, GY - 4, 160, 26, f(S.black), ik(2)) + Array.from({ length: 5 }, (_, i) => `<path d="M${base.x - 64 + i * 32},${GY + 20} l${n(jit(i, 6))},${n(8 + hash(i) * 12)}" stroke="${f(S.black)}" stroke-width="9" stroke-linecap="round"/>`).join("");
    const hd = hand(wrist.x, wrist.y, hk, { who: "strigoi", pose: "palm", rot, C: HC, lw: 3, wrist: 54 / hk, nail: 2.8 });
    s += hd.svg;
    if (reach > 0.5) s += `<ellipse cx="${n(hd.tip.x + 6)}" cy="${n(hd.tip.y + 10)}" rx="34" ry="9" fill="#000" opacity="${op(0.3 * reach)}" filter="url(#sblur)"/>`;
    if (rv < 1) s += `</g></g>`;
  }
  if (dw > 0) {   // F38/F39: a connected nail tip under the gap from the slam; on "stopped" it drags back under the door leaving short marks behind it, all masked to the floor
    const nx = 560, tipY = lerp(GY + 130, GY + 6, retreat), cl = uid("udr");
    s += `<clipPath id="${cl}"><rect x="-200" y="${GY + 34}" width="1500" height="1400"/></clipPath><g clip-path="url(#${cl})">`;
    if (retreat > 0) s += [[-26, 0], [0, 6], [26, 2], [50, 10]].map(([dx, dy], i) => `<path d="M${nx + dx},${GY + 130 + dy} L${nx + dx * 1.1},${n(tipY + 30)}" stroke="#e8c890" stroke-width="5" fill="none" opacity="0.85" stroke-linecap="round"/><path d="M${nx + dx},${GY + 130 + dy} L${nx + dx * 1.1},${n(tipY + 30)}" stroke="#3a2010" stroke-width="2" fill="none" opacity="0.7" transform="translate(3,2)"/>`).join("");
    const wy = tipY - 170;
    s += `<path d="M${n(nx - 46)},${GY + 18} L${n(nx + 46)},${GY + 18} L${n(nx + 30)},${n(wy)} L${n(nx - 30)},${n(wy)} Z" fill="${HC.skin}" ${ik(3)}/>`;
    s += hand(nx, wy, 12, { who: "strigoi", pose: "point", rot: 0, C: HC, lw: 3, nail: 3, wrist: 30 / 12 }).svg + `</g>`;
    { const cc = uid("udc"); s += `<clipPath id="${cc}"><rect x="-200" y="${GY}" width="1500" height="60"/></clipPath><g clip-path="url(#${cc})"><g transform="translate(0,${n(-30 * retreat)})">${rect(nx - 70, GY - 4, 140, 22, f(S.black), ik(2))}</g></g>`; }   // R2 R1-38: the cuff withdraws with the hand and vanishes behind the door's lower edge
  }
  const cam = { x: lerp(540, 520, push), y: lerp(960, 1000, push), z: 1 + push * 0.5 };
  return { svg: frame(cam, s), faces: [] };
}

// ================================================================ THE SEND MOMENT: her eye fills the keyhole
// The iron plate fills the frame; the round of the keyhole is all eye: wet, pale milky iris, a pinprick pupil, faint grey
// lashes; the scarf's edge at the top of the hole, her mole on the cheek in the slot below (Grandma's mole: it is her).
// Ioana's side is lit by the candle (warm on the iron); the eye is lit only by the light that goes through the hole.
// o { push 0..1, look -1..1, lookY, blink 0..1, wet 0..1, breath 0..1 (her breath fogs the iron) }
export function eyeKeyhole(t = 0, o = {}) {
  const push = clamp(o.push || 0), blink = clamp(o.blink || 0), wet = clamp(o.wet ?? 1), f = (c) => tone(c, 0.6);
  const cx = 540, cy = 800, R = 300, slotB = 1400;
  const hole = `M${n(cx - R * 0.66)},${n(cy + R * 0.75)} A${R},${R} 0 1 1 ${n(cx + R * 0.66)},${n(cy + R * 0.75)} L${n(cx + 180)},${slotB} L${n(cx - 180)},${slotB} Z`;
  // the door (the same boards as the door close) and its iron lock plate: rust, pitting, hammer marks, four rivets
  let s = full(f("#5a361c")) + boards(-200, 1300, -200, 2200, 190, f("#8a5a34"), f("#5a361c"), f(S.woodG), 31, 4);
  const px0 = 120, px1 = 960, py0 = 40, py1 = 1880, ir = f(S.iron), irL = f(S.ironL), ru = f(S.rust);
  const plate = `M${px0},${py0 + 40} Q${(px0 + px1) / 2},${py0 - 10} ${px1},${py0 + 40} L${px1 + 8},${py1 - 40} Q${(px0 + px1) / 2},${py1 + 10} ${px0 - 8},${py1 - 40} Z`;
  s += `<path d="${plate}" fill="#000" opacity="0.4" transform="translate(14,18)" filter="url(#sblur)"/><path d="${plate}" fill="${ir}" ${ik(5)}/>`;
  s += `<path d="M${px0 + 20},${py0 + 48} Q${(px0 + px1) / 2},${py0 + 4} ${px1 - 20},${py0 + 48}" stroke="${irL}" stroke-width="6" fill="none" opacity="0.8"/><path d="M${px0 + 10},${py0 + 80} L${px0},${py1 - 80}" stroke="${irL}" stroke-width="5" opacity="0.5"/>`;
  s += Array.from({ length: 34 }, (_, i) => cut(px0 + 30 + hash(i * 1.3) * (px1 - px0 - 60), py0 + 40 + hash(i * 2.7) * (py1 - py0 - 80), 10 + hash(i) * 46, 6 + hash(i * 3) * 24, 1200 + i, i % 3 ? ru : f("#3a3436"), `opacity="${n(0.25 + hash(i * 7) * 0.3)}"`, 9, 0.35)).join("");
  s += Array.from({ length: 80 }, (_, i) => `<circle cx="${n(px0 + 20 + hash(i * 4.1) * (px1 - px0 - 40))}" cy="${n(py0 + 30 + hash(i * 5.3) * (py1 - py0 - 60))}" r="${n(2 + hash(i) * 5)}" fill="#0e0c0e" opacity="0.55"/>`).join("");
  s += Array.from({ length: 24 }, (_, i) => { const x = px0 + 30 + hash(i * 6.1) * (px1 - px0 - 160), y = py0 + 60 + hash(i * 7.7) * (py1 - py0 - 120); return `<path d="M${n(x)},${n(y)} q${n(30 + hash(i) * 30)},-10 ${n(60 + hash(i * 2) * 40)},4" stroke="${irL}" stroke-width="3" fill="none" opacity="0.35"/>`; }).join("");
  s += [[px0 + 70, py0 + 110], [px1 - 70, py0 + 110], [px0 + 70, py1 - 110], [px1 - 70, py1 - 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="40" fill="${irL}" ${ik(4)}/><circle cx="${x - 10}" cy="${y - 10}" r="13" fill="#fff" opacity="0.3"/>`).join("");
  // three dark gouges under the hole (something tried the lock)
  s += [-70, 0, 64].map((dx, i) => `<path d="M${cx + dx},${slotB + 40} q${n(jit(i, 10))},90 ${n(jit(i + 4, 18))},${n(170 + hash(i) * 60)}" stroke="#1a1512" stroke-width="${7 - i}" fill="none" stroke-linecap="round"/><path d="M${cx + dx + 4},${slotB + 44} q${n(jit(i, 10))},90 ${n(jit(i + 4, 18))},${n(160 + hash(i) * 60)}" stroke="${irL}" stroke-width="1.6" fill="none" opacity="0.5"/>`).join("");
  // warm candle light from Ioana's side on the iron, lower left
  s += `<g ${SCR} filter="url(#sblur12)">${lightBlobs(200, 1500, [900, 520, 260], S.amber, [0.08, 0.1, 0.1], 61)}</g>`;
  // ---- inside the hole: her face pressed to it. The eye is big enough that the iron CROPS it (both corners, most of the
  // upper lid); the stem shows her cheek, the mole and the corner of the smiling mouth
  const hid = uid("eh"), gid = uid("eg"), mk = uid("em"), scl = uid("es"), irg = uid("ei"), K = 1.6;
  // dead skin: grey-blue, mottled, pored; no clean gradient (it read as a lens)
  let e = `<defs><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${cx - 40}" cy="${cy + 160}" r="${R * 2.1}"><stop offset="0" stop-color="#a3afb3"/><stop offset="0.5" stop-color="#7f8d95"/><stop offset="1" stop-color="#3c4650"/></radialGradient></defs>`;
  e += rect(cx - 500, cy - 500, 1000, 1600, `url(#${gid})`);
  e += `<g filter="url(#sblur)">${Array.from({ length: 46 }, (_, i) => cut(cx - 360 + hash(i * 1.7) * 720, cy - 320 + hash(i * 2.9) * 940, 30 + hash(i) * 80, 20 + hash(i * 3) * 50, 1500 + i, ["#6f7c86", "#9aa7ab", "#8a8a96", "#77868c"][i % 4], `opacity="${n(0.25 + hash(i * 5) * 0.3)}"`)).join("")}</g>`;
  e += Array.from({ length: 150 }, (_, i) => `<circle cx="${n(cx - 330 + hash(i * 3.3) * 660)}" cy="${n(cy - 300 + hash(i * 4.7) * 920)}" r="${n(1.2 + hash(i) * 2.2)}" fill="#4a5660" opacity="${n(0.25 + hash(i * 9) * 0.3)}"/>`).join("");
  let g = "";
  const ew = 290, eh = 118 * Math.max(0.04, 1 - blink), lift = (o.lookY || 0) * 30;
  const wr = (i, x0, y0, len, ang, bow, w, col, a) => `<path d="M${n(x0)},${n(y0)} q${n(len * 0.5 * Math.cos(ang) - bow * Math.sin(ang))},${n(len * 0.5 * Math.sin(ang) + bow * Math.cos(ang))} ${n(len * Math.cos(ang))},${n(len * Math.sin(ang))}" stroke="${col}" stroke-width="${n(w)}" fill="none" opacity="${op(a)}" stroke-linecap="round"/>`;
  // brow hairs, sparse and uneven + the folds of the heavy old lid above the eye
  g += Array.from({ length: 34 }, (_, i) => { const u = i / 33, x = cx - 300 + u * 560 + jit(i * 7, 10), y = cy - 240 - Math.sin(u * Math.PI) * 40 + jit(i, 10); return `<path d="M${n(x)},${n(y)} q${n(8 + jit(i * 2, 4))},${n(-6 + jit(i * 4, 4))} ${n(14 + hash(i) * 16)},${n(-8 + jit(i * 3, 7))}" stroke="${i % 3 ? "#6a727a" : "#a4acb0"}" stroke-width="${n(2 + hash(i * 5) * 2)}" fill="none" stroke-linecap="round" opacity="0.8"/>`; }).join("");
  g += [0, 1, 2].map((i) => `<path d="M${cx - ew + 40 + i * 20},${n(cy - eh - 40 - i * 30)} Q${cx + jit(i, 30)},${n(cy - eh - 100 - i * 30)} ${cx + ew - 30 - i * 30},${n(cy - eh - 30 - i * 26)}" stroke="#55616b" stroke-width="${6 - i * 1.5}" fill="none" opacity="${0.7 - i * 0.15}" stroke-linecap="round"/>`).join("");
  // the hooded lid fold hanging over the eye, lit along its edge
  g += `<path d="M${cx - ew - 20},${n(cy - 20)} C${cx - ew * 0.5},${n(cy - eh * 1.75 - lift)} ${cx + ew * 0.45},${n(cy - eh * 1.8 - lift)} ${cx + ew + 20},${n(cy - 30)} C${cx + ew * 0.5},${n(cy - eh * 1.32 - lift)} ${cx - ew * 0.5},${n(cy - eh * 1.3 - lift)} ${cx - ew - 20},${n(cy - 20)} Z" fill="#6d7a83" opacity="0.75"/>`;
  g += `<path d="M${cx - ew * 0.8},${n(cy - eh * 1.05 - lift)} C${cx - ew * 0.4},${n(cy - eh * 1.55 - lift)} ${cx + ew * 0.4},${n(cy - eh * 1.58 - lift)} ${cx + ew * 0.85},${n(cy - eh * 1.0 - lift)}" stroke="#b9c3c6" stroke-width="3" fill="none" opacity="0.45"/>`;
  // fine lid wrinkles: many short crossing creases on the lid skin, and crepey bags under the eye
  g += Array.from({ length: 46 }, (_, i) => { const u = hash(i * 2.3), x = cx - ew * 0.95 + u * ew * 1.9, y = cy - eh * (1.2 + hash(i * 3.1) * 0.9) - Math.sin(u * Math.PI) * 30; return wr(i, x, y, 26 + hash(i * 5) * 40, -0.15 + jit(i * 7, 0.35), jit(i * 9, 6), 1 + hash(i * 11), "#4e5a64", 0.35 + hash(i * 13) * 0.3); }).join("");
  g += Array.from({ length: 48 }, (_, i) => { const u = hash(i * 4.1), x = cx - ew * 0.85 + u * ew * 1.7, y = cy + eh * (0.74 + hash(i * 1.9) * 1.2) + Math.sin(u * Math.PI) * 18; return wr(i + 70, x, y, 18 + hash(i * 6) * 34, 0.1 + jit(i * 8, 0.35), 4 + jit(i * 9, 3), 1 + hash(i * 12) * 1.1, "#46525c", 0.45 + hash(i * 14) * 0.35); }).join("");
  // the smile in the eye: the lower lid pushed UP by the cheek, crow's feet curving UP from the outer corner (left)
  g += `<path d="M${cx - ew + 30},${n(cy + eh * 0.95)} Q${cx + jit(3, 20)},${n(cy + eh * 1.5)} ${cx + ew - 30},${n(cy + eh * 0.9)}" stroke="#55616b" stroke-width="6" fill="none" opacity="0.65" stroke-linecap="round"/><path d="M${cx - ew + 70},${n(cy + eh * 1.35)} Q${cx},${n(cy + eh * 1.85)} ${cx + ew - 80},${n(cy + eh * 1.3)}" stroke="#55616b" stroke-width="4" fill="none" opacity="0.45"/>`;
  g += [0, 1, 2, 3].map((i) => `<path d="M${cx - ew - 10},${n(cy + 20 + i * 26)} q${n(-50 - i * 6)},${n(-6 - i * 6 + jit(i, 6))} ${n(-100 - i * 14)},${n(-40 - i * 20)}" stroke="#4e5a64" stroke-width="${5 - i * 0.6}" fill="none" opacity="0.7" stroke-linecap="round"/>`).join("");
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${ew + 50}" ry="${n(eh + 60)}" fill="#2c3640" opacity="0.45" filter="url(#sblur12)"/>`;
  // the eye: upper lid low and heavy, lower lid raised (a smiling eye), the caruncle at the inner corner (right)
  const top = `M${cx - ew},${n(cy + 14)} C${cx - ew * 0.55},${n(cy - eh * 1.2 - lift)} ${cx + ew * 0.5},${n(cy - eh * 1.25 - lift)} ${cx + ew},${n(cy + 6)}`;
  const shape = `${top} C${cx + ew * 0.55},${n(cy + eh * 0.62)} ${cx - ew * 0.5},${n(cy + eh * 0.7)} ${cx - ew},${n(cy + 14)} Z`;
  if (blink < 0.92) {
    const ix = cx + ((o.look || 0) + 0.22 * drift(t, 61, 0.22)) * 60, iy = cy + lift * 0.3 + 8 * drift(t, 63, 0.17), ri = 131;
    // the white: yellowed, shaded to the corners, the moist bulge of the ball
    g += `<defs><radialGradient id="${scl}" gradientUnits="userSpaceOnUse" cx="${ix}" cy="${iy - 10}" r="${ew}"><stop offset="0" stop-color="#e2dcc8"/><stop offset="0.45" stop-color="#cfc8ae"/><stop offset="0.8" stop-color="#a99f8a"/><stop offset="1" stop-color="#7a6e66"/></radialGradient>`;
    g += `<radialGradient id="${irg}" gradientUnits="userSpaceOnUse" cx="${ix}" cy="${iy}" r="${ri}"><stop offset="0" stop-color="#cdd5d0"/><stop offset="0.45" stop-color="#b3bfbb"/><stop offset="0.85" stop-color="#98a7a6"/><stop offset="1" stop-color="#7d8c8e"/></radialGradient></defs>`;
    g += `<clipPath id="${mk}"><path d="${shape}"/></clipPath><path d="${shape}" fill="url(#${scl})"/><g clip-path="url(#${mk})">`;
    // red veins: branching from both corners toward the iris, thinning as they go
    const vein = (sd, side) => { const a = jit(sd, 0.75), x0 = ix + side * Math.cos(a) * (ri + 120), y0 = iy + Math.sin(a) * (ri + 60), b = a + jit(sd * 2, 0.25), x1 = ix + side * Math.cos(b) * (ri + 2), y1 = iy + Math.sin(b) * (ri + 2); const m1 = { x: lerp(x0, x1, 0.35) + jit(sd * 5, 14), y: lerp(y0, y1, 0.35) + jit(sd * 7, 18) }, m2 = { x: lerp(x0, x1, 0.7) + jit(sd * 11, 14), y: lerp(y0, y1, 0.7) + jit(sd * 13, 18) }; const w0 = 2.6 + hash(sd * 17) * 2;
      let v = `<path d="M${n(x0)},${n(y0)} Q${n(m1.x)},${n(m1.y)} ${n(lerp(m1.x, m2.x, 0.5))},${n(lerp(m1.y, m2.y, 0.5))}" stroke="#a63e46" stroke-width="${n(w0)}" fill="none" opacity="0.7" stroke-linecap="round"/><path d="M${n(lerp(m1.x, m2.x, 0.5))},${n(lerp(m1.y, m2.y, 0.5))} Q${n(m2.x)},${n(m2.y)} ${n(x1)},${n(y1)}" stroke="#b25058" stroke-width="${n(w0 * 0.5)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
      v += `<path d="M${n(m1.x)},${n(m1.y)} q${n(-side * 20)},${n(jit(sd * 19, 30))} ${n(-side * (30 + hash(sd * 23) * 30))},${n(jit(sd * 29, 44))}" stroke="#b25058" stroke-width="${n(w0 * 0.45)}" fill="none" opacity="0.55" stroke-linecap="round"/>`;
      return v; };
    g += Array.from({ length: 18 }, (_, i) => vein(40 + i * 3.7, i % 2 ? 1 : -1)).join("");
    g += `<ellipse cx="${cx + ew - 40}" cy="${cy + 6}" rx="46" ry="34" fill="#b0707a" opacity="0.65"/><ellipse cx="${cx - ew + 30}" cy="${cy + 10}" rx="40" ry="30" fill="#9a6a70" opacity="0.35"/>`;
    // the iris: a slightly uneven disc, mottled, flecked, an old-age grey ring inside the dark limbus, a wavy collarette
    const irisPts = Array.from({ length: 73 }, (_, i) => { const a = i / 72 * TAU, r = ri * (1 + 0.018 * Math.sin(a * 3 + 0.7) + 0.012 * Math.sin(a * 5 + 2.1) + 0.006 * Math.sin(a * 9)); return [ix + Math.cos(a) * r, iy + Math.sin(a) * r]; });
    const irisD = P(irisPts) + " Z";
    g += `<path d="${irisD}" fill="url(#${irg})"/>`;
    g += Array.from({ length: 60 }, (_, i) => { const a = hash(i * 3.9) * TAU, r = ri * (0.3 + hash(i * 5.7) * 0.62); return cut(ix + Math.cos(a) * r, iy + Math.sin(a) * r, 3 + hash(i) * 9, 2 + hash(i * 2) * 4, 900 + i, ["#768687", "#e8eee9", "#8f8a6e"][i % 3], `opacity="${n(0.3 + hash(i * 7) * 0.35)}" transform="rotate(${n(a * 57.3)} ${n(ix + Math.cos(a) * r)} ${n(iy + Math.sin(a) * r)})"`, 9, 0.3); }).join("");
    g += cut(ix, iy, 50, 48, 811, "#a6a080", `opacity="0.4" filter="url(#sblur)"`, 10, 0.12);
    g += Array.from({ length: 76 }, (_, i) => { const a = i / 76 * TAU + jit(i, 0.04), inner = i % 3 === 0, r0 = inner ? 14 + hash(i) * 8 : 44 + hash(i) * 14, r1 = inner ? 40 + hash(i * 3) * 10 : ri * (0.62 + hash(i * 3) * 0.32), wv = jit(i * 7, 11), mx = ix + Math.cos(a) * (r0 + r1) / 2 - Math.sin(a) * wv, my = iy + Math.sin(a) * (r0 + r1) / 2 + Math.cos(a) * wv; return `<path d="M${n(ix + Math.cos(a) * r0)},${n(iy + Math.sin(a) * r0)} Q${n(mx)},${n(my)} ${n(ix + Math.cos(a) * r1)},${n(iy + Math.sin(a) * r1)}" stroke="${inner ? "#5e6656" : i % 4 ? "#dfe6e2" : "#6c7c7e"}" stroke-width="${n(0.7 + hash(i * 5) * 1.2)}" fill="none" opacity="${n(0.22 + hash(i * 9) * 0.3)}" stroke-linecap="round"/>`; }).join("");
    g += Array.from({ length: 9 }, (_, i) => { const a = hash(i * 8.3) * TAU, r = ri * (0.55 + hash(i * 2.1) * 0.25); return `<ellipse cx="${n(ix + Math.cos(a) * r)}" cy="${n(iy + Math.sin(a) * r)}" rx="${n(10 + hash(i) * 8)}" ry="${n(3 + hash(i * 4) * 3)}" fill="#55666a" opacity="0.5" transform="rotate(${n(a * 57.3)} ${n(ix + Math.cos(a) * r)} ${n(iy + Math.sin(a) * r)})"/>`; }).join("");
    g += `<path d="${P(chaikin(Array.from({ length: 23 }, (_, i) => { const a = i / 22 * TAU, r = 46 + jit(820 + (i % 22) * 2.7, 3.5); return [ix + Math.cos(a) * r, iy + Math.sin(a) * r]; }), 2))} Z" fill="none" stroke="#7a8a8a" stroke-width="2.4" opacity="0.4"/>`;
    g += `<path d="${irisD}" fill="none" stroke="#e8ece6" stroke-width="9" opacity="0.22" transform="translate(${ix} ${iy}) scale(0.93) translate(${-ix} ${-iy})" filter="url(#sblur)"/><path d="${irisD}" fill="none" stroke="#4f5d65" stroke-width="12" opacity="0.85" filter="url(#sblur)"/><path d="${irisD}" fill="none" stroke="#4f5d65" stroke-width="3" opacity="0.6"/>`;
    g += `<path d="${P(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * TAU, r = 15 + jit(840 + (i % 18) * 1.9, 4); return [ix + Math.cos(a) * r, iy + Math.sin(a) * r]; }))} Z" fill="#4a4838" opacity="0.55"/>`;
    g += `<ellipse cx="${n(ix + 1)}" cy="${n(iy)}" rx="8.6" ry="7.6" fill="#14181c" transform="rotate(14 ${ix} ${iy})"/>`;
    g += cut(ix + 20, iy + 18, ri * 0.75, ri * 0.55, 83, "#eef2ee", `opacity="0.16" filter="url(#sblur12)"`, 10, 0.2);   // the milky film of the dead eye
    // the shadow of the heavy lid across the top of the ball
    g += `<path d="${top}" stroke="#000" stroke-width="${n(eh * 0.7)}" fill="none" opacity="0.32" filter="url(#sblur)"/>`;
    // moisture: an off-centre window-shaped highlight that spills over the limbus, a second small one, the wet lower rim
    g += `<path d="M${ix - 96},${iy - 50} Q${ix - 88},${iy - 80} ${ix - 58},${iy - 84} L${ix - 40},${iy - 72} Q${ix - 44},${iy - 44} ${ix - 70},${iy - 32} Q${ix - 92},${iy - 30} ${ix - 96},${iy - 50} Z" fill="#fff" opacity="${op(0.5 * wet)}" filter="url(#sblur)"/>`;
    g += `<path d="M${ix - 88},${iy - 52} Q${ix - 82},${iy - 74} ${ix - 60},${iy - 76} L${ix - 48},${iy - 68} Q${ix - 52},${iy - 48} ${ix - 70},${iy - 40} Q${ix - 86},${iy - 38} ${ix - 88},${iy - 52} Z" fill="#fff" opacity="${op(0.8 * wet)}"/>` + cut(ix - 30, iy - 84, 6, 4, 79, "#ffffff", `opacity="${op(0.55 * wet)}"`, 7, 0.25);
    g += `<path d="M${ix + 90},${iy - 70} q40,10 70,50" stroke="#fff" stroke-width="5" fill="none" opacity="${op(0.3 * wet)}" stroke-linecap="round"/>`;
    g += `</g>`;
    // the lid margin: a fleshy rim (not a drawn bar), sparse uneven lashes, a few grey ones clumped
    g += `<path d="${top}" stroke="#3e4850" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${top}" stroke="#8a7480" stroke-width="4" fill="none" opacity="0.7" transform="translate(0,6)"/>`;
    g += `<path d="M${cx - ew + 10},${n(cy + 30)} C${cx - ew * 0.5},${n(cy + eh * 0.95)} ${cx + ew * 0.55},${n(cy + eh * 0.85)} ${cx + ew - 10},${n(cy + 20)} C${cx + ew * 0.5},${n(cy + eh * 1.25)} ${cx - ew * 0.5},${n(cy + eh * 1.35)} ${cx - ew + 10},${n(cy + 30)} Z" fill="#9aa6ab" opacity="0.35" filter="url(#sblur)"/>`;
    g += `<path d="M${cx - ew + 30},${n(cy + eh * 1.05)} C${cx - ew * 0.45},${n(cy + eh * 1.38)} ${cx + ew * 0.45},${n(cy + eh * 1.3)} ${cx + ew - 40},${n(cy + eh * 0.95)}" stroke="#3e4a54" stroke-width="5" fill="none" opacity="0.55" stroke-linecap="round"/>`;
    g += `<path d="M${cx - ew + 10},${n(cy + 22)} C${cx - ew * 0.5},${n(cy + eh * 0.78)} ${cx + ew * 0.55},${n(cy + eh * 0.7)} ${cx + ew - 10},${n(cy + 12)}" stroke="#8a6e78" stroke-width="7" fill="none" opacity="0.85"/>`;
    g += `<path d="M${cx - ew + 40},${n(cy + 26)} C${cx - ew * 0.5},${n(cy + eh * 0.72)} ${cx + ew * 0.55},${n(cy + eh * 0.64)} ${cx + ew - 40},${n(cy + 16)}" stroke="#fff" stroke-width="2.4" fill="none" opacity="${op(0.5 * wet)}"/>`;
    g += Array.from({ length: 14 }, (_, i) => { const u = 0.1 + hash(i * 3.7) * 0.8, x = cx - ew + u * 2 * ew, y = cy - Math.sin(u * Math.PI) * (eh * 0.95 + lift) + 4; return `<path d="M${n(x)},${n(y)} q${n((u - 0.5) * 24 + jit(i, 6))},-${n(14 + hash(i * 2) * 12)} ${n((u - 0.5) * 40 + jit(i * 5, 10))},${n(-24 - hash(i) * 26)}" stroke="${i % 4 ? "#4a4e56" : "#a8aeb2"}" stroke-width="${n(1.4 + hash(i * 6) * 1.6)}" fill="none" opacity="0.75" stroke-linecap="round"/>`; }).join("");
    g += Array.from({ length: 6 }, (_, i) => { const u = 0.2 + hash(i * 5.3) * 0.6, x = cx - ew + u * 2 * ew, y = cy + Math.sin(u * Math.PI) * eh * 0.68 + 20; return `<path d="M${n(x)},${n(y)} q${n(jit(i, 6))},10 ${n(jit(i * 3, 8))},${n(16 + hash(i) * 8)}" stroke="#5a6068" stroke-width="1.4" fill="none" opacity="0.6" stroke-linecap="round"/>`; }).join("");
  } else g += `<path d="M${cx - ew},${cy + 10} Q${cx},${cy + 50} ${cx + ew},${cy + 4}" stroke="#2a2e36" stroke-width="14" fill="none"/>` + Array.from({ length: 20 }, (_, i) => wr(i + 200, cx - ew * 0.8 + hash(i * 2.2) * ew * 1.6, cy - 10 - hash(i * 3.3) * 60, 30 + hash(i) * 30, jit(i * 4, 0.3), 6, 1.4, "#4e5a64", 0.5)).join("");
  e += `<g transform="translate(${cx},${cy}) scale(${K}) translate(${-cx},${-cy})">${g}</g>`;
  // the stem: her cheek pushed up, the mole, the corner of the smiling mouth at the bottom
  e += `<path d="M${cx - 220},${cy + 330} Q${cx - 60},${cy + 420} ${cx + 160},${cy + 360}" stroke="#5a6670" stroke-width="6" fill="none" opacity="0.6"/>`;
  e += `<circle cx="${cx - 60}" cy="${cy + 440}" r="13" fill="#3e4650"/><circle cx="${cx - 64}" cy="${cy + 436}" r="4" fill="#6a727a" opacity="0.6"/>`;
  e += `<path d="M${cx - 260},${slotB - 70} Q${cx - 60},${slotB - 36} ${cx + 60},${slotB - 74} Q${cx + 96},${slotB - 90} ${cx + 110},${slotB - 126}" stroke="#2e3640" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${cx + 104},${slotB - 96} q30,6 40,40" stroke="#4a5660" stroke-width="5" fill="none" opacity="0.8" stroke-linecap="round"/><path d="M${cx - 260},${slotB - 58} Q${cx - 60},${slotB - 16} ${cx + 70},${slotB - 58} L${cx + 70},${slotB + 40} L${cx - 260},${slotB + 40} Z" fill="#6a7682" opacity="0.8"/>`;
  e += `<path d="M${cx - 300},${cy + 300} L${cx + 300},${cy + 300} L${cx + 300},${slotB} L${cx - 300},${slotB} Z" fill="url(#sbot)" opacity="0.45"/>`;
  e += `<path d="${hole}" fill="none" stroke="#06070a" stroke-width="130" opacity="0.6" filter="url(#sblur12)"/>`;
  s += `<clipPath id="${hid}"><path d="${hole}"/></clipPath><g clip-path="url(#${hid})">${e}</g>`;
  s += `<path d="${hole}" fill="none" stroke="#0e0c10" stroke-width="40"/><path d="${hole}" fill="none" stroke="#6e6870" stroke-width="6" transform="translate(-9,-11)" opacity="0.8"/><path d="${hole}" fill="none" stroke="#c8d8ff" stroke-width="3" opacity="0.45" transform="translate(-13,-15)"/>`;
  // her skin pressed INTO the hole: the lid and cheek bulge over the iron's inner edge, creased where they press
  const bulge = (a0, a1, sd, col) => { const N = 18, outer = [], inner = []; for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), sw = Math.sin(i / N * Math.PI); outer.push([cx + Math.cos(a) * (R + 2 + sw * 8 + jit(sd + i, 3)), cy + Math.sin(a) * (R + 2 + sw * 8 + jit(sd + i, 3))]); inner.push([cx + Math.cos(a) * (R - 6 - sw * 16), cy + Math.sin(a) * (R - 6 - sw * 16)]); }
    const d = P(chaikin(outer, 2).concat(chaikin(inner.reverse(), 2))) + " Z", ou = P(chaikin(outer, 2));
    let b = `<path d="${ou}" stroke="#050608" stroke-width="12" fill="none" opacity="0.6" filter="url(#sblur)"/><path d="${d}" fill="${col}"/><path d="${ou}" stroke="#2e363e" stroke-width="3" fill="none"/>`;
    b += Array.from({ length: 9 }, (_, i) => { const a = lerp(a0, a1, hash(sd * 3 + i * 1.7) * 0.9), r = R - 2 - hash(sd + i * 7) * 10, l = 0.08 + hash(sd + i * 5) * 0.12; return `<path d="M${n(cx + Math.cos(a) * r)},${n(cy + Math.sin(a) * r)} A${n(r)},${n(r)} 0 0 1 ${n(cx + Math.cos(a + l) * (r + jit(i, 3)))},${n(cy + Math.sin(a + l) * (r + jit(i, 3)))}" stroke="#3c4650" stroke-width="${n(1 + hash(i * 3) * 1.4)}" fill="none" opacity="0.6" stroke-linecap="round"/>`; }).join("");
    b += Array.from({ length: 8 }, (_, i) => { const a = lerp(a0, a1, 0.06 + hash(sd + i * 4.3) * 0.88), l = 10 + hash(sd + i * 2.9) * 14, r = R + 4; return `<path d="M${n(cx + Math.cos(a) * r)},${n(cy + Math.sin(a) * r)} q${n(-Math.cos(a) * l * 0.5 + jit(i, 3))},${n(-Math.sin(a) * l * 0.5 + jit(i * 2, 3))} ${n(-Math.cos(a) * l)},${n(-Math.sin(a) * l)}" stroke="#2e3840" stroke-width="${n(1.6 + hash(i * 7) * 1.4)}" fill="none" opacity="0.7" stroke-linecap="round"/>`; }).join("");
    return b + `<path d="${P(chaikin(inner.map(([x, y]) => [lerp(x, cx + (x - cx) * (R + 4) / Math.hypot(x - cx, y - cy), 0.5), lerp(y, cy + (y - cy) * (R + 4) / Math.hypot(x - cx, y - cy), 0.5)]), 2))}" stroke="#a6b2b6" stroke-width="5" fill="none" opacity="0.4" stroke-linecap="round" filter="url(#sblur)"/>`; };
  s += bulge(TAU * 0.6, TAU * 0.9, 1610, "#5f6c75");
  if ((o.breath ?? 1) > 0) s += `<g opacity="${op(0.22 * (o.breath ?? 1) * (0.55 + 0.45 * breathAt(t, 0.45, 9)))}">${cut(cx + 10, slotB + 60, 220, 60, 71, "#dfe8f0", `filter="url(#sblur12)"`)}</g>`;
  const cam = { x: cx, y: lerp(960, cy + 40, push), z: 1 + push * 0.55 };
  return { svg: frame(cam, s), faces: [camPt(cam, { x: cx, y: cy, r: R })] };
}

// ================================================================ CLOSE: Ioana's face. mode "wake" (on the pillow, eyes opening),
// "breath" (hands over her mouth, eyes wide, at the door), "gasp" (the inhale cut off), "relief" (dawn, eyes shut, a tear)
export function ioanaClose(t = 0, o = {}) {
  const mode = o.mode || "breath", dw = mode === "relief" ? 1 : 0, f = lightOf({ night: dw ? 0 : mode === "wake" ? 0.85 : 0.6, dawn: dw }), C = Tc(IOANA, (c) => (dw ? dawn(c, 0.6) : tone(c, mode === "wake" ? 0.6 : 0.32))), push = clamp(o.push || 0);
  let s = "";
  const hs = 30, hx = 540, hy = 860;
  if (mode === "wake") {
    s += full(f("#d8cfbe")) + `<g transform="translate(0,0)">${Array.from({ length: 9 }, (_, i) => `<path d="M-100,${200 + i * 200} Q540,${170 + i * 200 + jit(i, 20)} 1180,${200 + i * 200}" stroke="${f("#bcb2a0")}" stroke-width="5" fill="none"/>`).join("")}</g>`;
    s += stitchBand([60, 1500], [1020, 1500], 60, f(S.red), f("#1a1016"), 4);
    s += `<g transform="translate(${hx},${hy}) rotate(-12) scale(${hs})">${ioanaHead({ expr: "scared", eyes: clamp(o.eyes ?? 1), look: 0.85, lookY: -0.1, mouth: "tight", t }, C)}</g>`;
    s += `<g transform="translate(${hx},${hy}) rotate(-12) scale(${hs})">${braid([[-9, 6], [-12, 14], [-14, 24], [-12, 34]], 4.2, C.hair, C.hairS, C.hairL, C.tie, 0.12)}</g>`;
    const gid = uid("bl");
    s += `<defs><pattern id="${gid}" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" fill="${f("#b2242c")}"/><rect width="140" height="24" fill="${f("#1c1a22")}"/><rect y="40" width="140" height="10" fill="${f("#efe6d2")}"/><rect y="70" width="140" height="20" fill="${f("#d39a2e")}"/><rect y="104" width="140" height="10" fill="${f("#efe6d2")}"/></pattern></defs><path d="M-100,1250 Q200,1170 420,1200 Q560,1240 700,1180 Q900,1130 1180,1220 L1180,2100 L-100,2100 Z" fill="url(#${gid})" ${ik(4)}/><path d="M-100,1250 Q200,1170 420,1200 Q560,1240 700,1180 Q900,1130 1180,1220" stroke="${f("#efe6d2")}" stroke-width="26" fill="none"/>` + [[300, 1320], [760, 1300]].map(([x, y]) => `<path d="M${x - 120},${y} q120,-40 240,10" stroke="#000" stroke-width="10" fill="none" opacity="0.2"/>`).join("") + `<g ${SCR}>${lightBlobs(800, 500, [420, 220], S.moon, [0.08, 0.1], 5)}</g>`;
    s += `<g ${SCR}><path d="M1200,-100 L1200,2100 L500,2100 L-100,600 L200,-100 Z" fill="url(#sbeam)" opacity="0.4"/>${motes(200, 0, 900, 1600, 50, t, 57, S.moonHi, 3.4, 0.55)}</g>`;
  } else {
    // at the door: dark planks behind, the cold pin of keyhole light on her cheek
    s += full(f("#4a3020")) + boards(-200, 1300, -200, 2200, 200, f("#7a4e2c"), f("#4e2e18"), f(S.woodG), 71, 4);
    if (dw) s += `<g ${SCR}>${lightBlobs(700, 600, [900, 500], "#ffd890", [0.14, 0.16], 3)}</g>`;
    // R2 R1-22: the inhale: chest and shoulders lift (o.inh 0..1) and the head follows a little; they stop dead as the palms close on her mouth
    const rise = clamp(o.inh || 0), ry = -rise * 46;
    s += `<g transform="translate(0,${n(ry)})"><path d="M-100,2000 Q-60,1500 260,1420 Q540,1360 820,1420 Q1140,1500 1180,2000 Z" fill="${C.gown}" ${ik(4)}/><path d="M380,1400 Q540,1500 700,1400" stroke="${C.stitch}" stroke-width="22" fill="none"/>` + stitchBand([540, 1460], [540, 1900], 46, C.stitch, "#1a1016", 3) + `</g>`;
    s += `<path d="M450,${n(1180 + ry * 0.5)} L450,${n(1420 + ry)} Q540,${n(1450 + ry)} 630,${n(1420 + ry)} L630,${n(1180 + ry * 0.5)} Z" fill="${C.skinS}" ${ik(4)}/>`;
    const expr = mode === "relief" ? "relief" : mode === "gasp" ? "shock" : "breath";
    s += `<g transform="translate(${hx},${n(hy + ry * 0.5)}) rotate(${mode === "relief" ? -6 : 0}) scale(${n(hs * (1 + 0.02 * rise) * 1000) / 1000})">${ioanaHead({ expr, look: o.look ?? -0.5, lookY: 0, t, tear: mode === "relief" ? 0.6 : o.tear || 0, mouth: mode === "gasp" ? "o" : undefined, mouthOpen: 0.5 }, C)}</g>`;
    s += `<g transform="translate(${hx},${n(hy + ry * 0.5)}) scale(${n(hs * (1 + 0.02 * rise) * 1000) / 1000})">${braid([[-9.2, 5], [-11.6, 12], [-11.4, 22], [-10, 32]], 4.2, C.hair, C.hairS, C.hairL, C.tie, 0.12)}</g>`;
    if (mode === "breath") {   // both hands pressed over her mouth, the arms coming up from her shoulders
      const HC = Tc(HANDC.ioana, (c) => tone(c, 0.28));
      const mY = hy + ry * 0.5 + 7.6 * hs;
      s += limbHand([[200, 1500 + ry], [290, 1700], [440, lerp(mY + 560, mY + 150, o.up ?? 1)]], 26, { w: [90, 72, 52], lw: 4, cuff: 0.72, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: "palm", C: HC, lw: 4, twist: 8 } }).svg;
      s += limbHand([[880, 1500 + ry], [800, 1720], [650, lerp(mY + 600, mY + 190, o.up ?? 1)]], 26, { w: [90, 72, 52], lw: 4, cuff: 0.72, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: "palm", C: HC, lw: 4, mirror: true, twist: -10 } }).svg;
      s += `<g opacity="0.32">${cut(hx + 30, mY + 30, 70, 26, 77, "#e8f0ff", `filter="url(#sblur)"`)}${cut(hx + 90, mY + 10, 40, 16, 79, "#e8f0ff", `filter="url(#sblur)"`)}</g>`;
    }
    if (!dw) s += `<g ${SCR}>${lightBlobs(hx + 260, hy - 40, [120, 60], S.moonHi, [0.12, 0.18], 13)}</g><g ${SCR}><path d="M1200,-100 L1200,500 L700,700 L900,-100 Z" fill="url(#sbeam)" opacity="0.4"/></g>`;
  }
  const cam = { x: 540, y: lerp(960, hy + 40, push), z: 1 + push * 0.3 };
  return { svg: frame(cam, s), faces: [camPt(cam, { x: hx, y: hy, r: 14 * hs })] };
}

// ================================================================ CLOSE: the coliva bowl set at Grandma's empty chair (the plant)
export function bowlClose(t = 0, o = {}) {
  const f = (c) => tone(c, o.night ?? 0.45), push = clamp(o.push || 0), k = 24;
  let s = full(f(S.wall)) + Array.from({ length: 12 }, (_, i) => cut(hash(i) * 1080, hash(i * 3) * 900, 60 + hash(i * 2) * 120, 20 + hash(i * 5) * 40, 1300 + i, f(S.wallS), `opacity="0.35"`)).join("");
  // the empty chair's carved back behind the table
  s += `<path d="M600,420 L660,420 L672,980 L612,980 Z M940,420 L1000,420 L1000,980 L940,980 Z" fill="${f("#7a4a28")}" ${ik(4)}/><path d="M580,390 Q800,340 1020,390 L1020,470 Q800,420 580,470 Z" fill="${f("#a06a3a")}" ${ik(4)}/><path d="M660,560 Q800,540 940,560 L940,640 Q800,620 660,640 Z" fill="${f("#5a361c")}" ${ik(3)}/>` + rosette(800, 800, 80, f("#7a4a28"), f("#3e2414"), f("#a06a3a"));
  // the tablecloth (ie-stitched band), the wood under the bowl
  s += rect(-100, 980, 1300, 1000, f("#8a5a34"), ik(4)) + boards(-100, 1300, 980, 2000, 260, f("#8a5a34"), f("#5a361c"), f(S.woodG), 81, 3);
  s += `<path d="M-100,980 L1200,980" stroke="${f("#b07a48")}" stroke-width="10"/>`;
  s += rect(-100, 1500, 1300, 500, f("#f4eee2"), ik(4)) + stitchBand([-100, 1580], [1200, 1580], 80, f(S.red), f("#1a1016"), 4) + Array.from({ length: 26 }, (_, i) => `<path d="M${-80 + i * 50},2000 l0,-40" stroke="${f(S.red)}" stroke-width="5"/>`).join("");
  const st_ = o.set ?? 1, lowerY = (1 - ease(clamp(st_))) * 240, ret = clamp((st_ - 1) / 0.4);
  s += `<ellipse cx="540" cy="1262" rx="${n(250 + (1 - st_) * 30)}" ry="34" fill="#05060c" opacity="${op(0.1 + 0.45 * ease(clamp(st_)))}" filter="url(#sblur)"/>`;
  s += colivaBowl(540, 1200 - lowerY, k, f, { lw: 4 });
  if (o.set != null && ret < 1) {   // her two hands carry it down, sleeves in frame, then slide away from the rim
    const CI = Tc(IOANA, f), HI = Tc(HANDC.ioana, f), off = ret * 260;
    const arm_ = (sx, ex, mir) => limbHand([[sx, 1900], [lerp(sx, ex, 0.4), 1650], [ex, 1270 - lowerY + 40]], 14, { w: [76, 62, 46], lw: 4, cuff: 0.75, style: "stitch", sleeve: CI.gown, sleeveS: CI.gownS, stitch: CI.stitch, skin: CI.skin, skinS: CI.skinS, hand: { who: "ioana", pose: "open", C: HI, lw: 3.6, mirror: mir, twist: mir ? 20 : -20 } }).svg;
    s += arm_(-80 - off, 250 - off, false) + arm_(1160 + off, 830 + off, true);
  }
  s += candle(945, 1270, 9, t, f);   // R2 FIX1: right of her hand
  s += candleGlow(925, 1150, 700, 0.9, 19);
  const cam = { x: 540, y: lerp(1100, 1160, push), z: 1 + push * 0.5 };
  return { svg: frame(cam, s), faces: [], kernel: camPt(cam, { x: 540 - 7.6 * k, y: 1200 }) };
}

// ================================================================ CLOSE (L04 memory): Grandma's warm hand on the blanket, short clean nails
export function memoryHand(t = 0, o = {}) {
  // L04-05: the warm memory up close. Grandma's face (three-quarter, flowered scarf, the mole, the cross, her smile) fills the
  // right third; her hand rests palm-down on Ioana's blanket, short clean nails toward us; Ioana asleep top left
  const f = (c) => warm(c, 0.9), push = clamp(o.push || 0);
  let s = full(f("#8a3a2a"));
  s += `<g ${SCR}>${lightBlobs(780, 300, [700, 420, 200], "#ffd890", [0.1, 0.12, 0.14], 77)}</g>`;
  // the pillow + Ioana asleep: her face, a neck, the shoulder bump under the blanket
  const C = Tc(IOANA, (c) => warm(c, 0.6));
  s += `<path d="M-200,180 Q200,120 620,200 Q700,420 560,640 Q200,700 -200,660 Z" fill="${f("#f4eee2")}" ${ik(4)}/>` + stitchBand([-100, 600], [560, 620], 40, f(S.red), f("#1a1016"), 3);
  s += `<path d="M150,620 Q170,700 210,740 L330,740 Q330,690 320,640 Z" fill="${C.skinS}" ${ik(4)}/>`;
  const ib = breathAt(t, 0.3, 8) * 5;
  s += `<g transform="translate(260,${n(430 + ib)}) rotate(${n(-10 + ib * 0.2)}) scale(17)">${ioanaHead({ expr: "sleep", t }, C)}</g>`;
  s += `<g transform="translate(260,${n(430 + ib)}) rotate(${n(-10 + ib * 0.2)}) scale(17)">${braid([[-9, 6], [-12, 13], [-13, 20]], 4, C.hair, C.hairS, C.hairL, C.tie, 0.2)}</g>`;
  const gid = uid("bl");
  s += `<defs><pattern id="${gid}" width="300" height="300" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="300" height="300" fill="${f("#b2242c")}"/><rect width="300" height="50" fill="${f("#1c1a22")}"/><rect y="84" width="300" height="20" fill="${f("#efe6d2")}"/><rect y="150" width="300" height="40" fill="${f("#d39a2e")}"/><rect y="226" width="300" height="20" fill="${f("#efe6d2")}"/></pattern></defs>`;
  s += `<path d="M-200,780 Q20,700 140,730 Q260,640 420,720 Q560,760 760,820 L760,2200 L-200,2200 Z" fill="url(#${gid})" ${ik(4)}/><path d="M-200,780 Q20,700 140,730 Q260,640 420,720 Q560,760 760,820" stroke="${f("#efe6d2")}" stroke-width="24" fill="none"/>`;
  s += Array.from({ length: 5 }, (_, i) => `<path d="M${-100 + i * 180},${1100 + jit(i, 80)} q100,${n(60 + jit(i * 2, 30))} 220,20" stroke="#000" stroke-width="10" fill="none" opacity="0.15"/>`).join("");
  // GRANDMA on the right: shoulders, the ie blouse + the black vest, her head three-quarter toward Ioana
  const BC = bunicaColors(0, (c) => warm(c, 0.5)), HC = Tc(HANDC.bunica, (c) => warm(c, 0.45));
  s += `<path d="M640,2200 Q600,1300 760,1080 Q880,960 1300,960 L1300,2200 Z" fill="${BC.blouse}" ${ik(4)}/><path d="M820,1060 Q760,1400 780,2200 L1300,2200 L1300,1100 Q1000,1000 820,1060 Z" fill="${BC.vest}" ${ik(4)}/>`;
  s += stitchBand([900, 1010], [1300, 1000], 30, BC.stitch, "#1a1016", 3) + [0, 1, 2].map((i) => `<circle cx="${880 + i * 14}" cy="${1200 + i * 120}" r="8" fill="${BC.stitch}"/>`).join("");
  // her arm: from the shoulder (right edge) down to the blanket, embroidered cuff; the hand at 60% size, palm down
  const pat = o.pat || 0;   // F7: the wrist hovers above the blanket and the fingertips ease down on each number
  // R2 R1-7: the arm holds still; the wrist bends (the hand twists toward the blanket, the wrist sinks 20 px) and the fingertips come down
  // into a small contact shadow on each number
  const lh = limbHand([[900, 1150], [760, 1370], [560, 1254 + pat * 56]], 20, { w: [86, 72, 52], lw: 4, cuff: 0.8, style: "stitch", sleeve: BC.blouse, sleeveS: BC.blouseS, stitch: BC.stitch, skin: BC.skin, skinS: BC.skinS, hand: { who: "bunica", pose: "palm", C: HC, lw: 3.4, mirror: true, twist: 14 + pat * 26 } });
  s += lh.tips.map((q, i) => `<ellipse cx="${n(q.x + 6)}" cy="${n(q.y + 6)}" rx="${n(18 + 16 * pat)}" ry="${n(7 + 6 * pat)}" fill="#3a0c08" opacity="${n(0.08 + 0.5 * pat)}"/>`).join("") + lh.svg;
  s += `<g transform="translate(850,${n(700 + pat * 10)}) rotate(${n(-6 + pat * 5 + 2.2 * drift(t, 37, 0.15))}) scale(19)">${bunicaHead({ dead: 0, fx: -0.55, smile: 0.9, look: -0.6, lookY: 0.5, soft: 1, count: o.count ?? 0, t }, BC)}</g>`;
  s += candleGlow(1000, 200, 700, 0.8, 7) + `<g ${SCR}>${motes(100, 100, 1000, 900, 36, t, 51, "#ffe6b0", 3, 0.55)}</g>`;
  const cam = { x: 560, y: lerp(1040, 1060, push), z: 0.88 + push * 0.1 };   // F6: wide enough that neither head touches the frame edge, headroom for the count
  return { svg: frame(cam, s), faces: [camPt(cam, { x: 260, y: 430, r: 165 }), camPt(cam, { x: 850, y: 700, r: 225 })] };
}

// ================================================================ THE OPEN DOOR: her hand closes on Ioana's wrist (throw 0..1: the
// free hand flings the bowl of funeral wheat into her face; thousands of grains in the air, slow)
const rel2pre = (thr) => clamp((thr - 0.58) / 0.3);   // R2 R1-34: from the wheat's impact Grandma's grip uncurls and the hand lifts off Ioana's wrist
export function doorway(t = 0, o = {}) {
  const f = (c) => tone(c, 0.62), thr = clamp(o.throw || 0), push = clamp(o.push || 0);
  let s = full(f("#3a2618"));
  // the room side: wall, the open door frame; the night outside in the opening
  s += rect(-200, -200, 1500, 2400, f(S.wall)) + rect(-200, 1780, 1500, 400, f("#7a4e2c"));
  s += outsideNight(70, 90, 700, 1690, (c) => tone(c, 0.5), t, { grains: 0 });
  s += rect(40, 60, 760, 50, f("#6a4226"), ik(3)) + rect(20, 60, 60, 1730, f("#6a4226"), ik(3)) + rect(760, 60, 60, 1730, f("#6a4226"), ik(3)) + ropeCarve(50, 110, 1780, 40, f("#7a5230"), f("#3e2414"), f("#a87a4a")) + ropeCarve(790, 110, 1780, 40, f("#7a5230"), f("#3e2414"), f("#a87a4a"));
  s += garlicBraid(870, 120, 8, 4.4, f, 9);
  s += rect(60, 1740, 720, 50, f("#9a9a92"), ik(3)) + grains(scatter(80, 760, 1748, 1782, 70, 4, 6, ["millet"]), { light: (c) => tone(c, 0.3), lw: 1 });
  // the door leaf swung wide against the inside wall (right), its bolt open
  s += `<path d="M820,60 L1000,-20 L1000,1900 L820,1790 Z" fill="${f("#8a5a34")}" ${ik(3)}/>` + Array.from({ length: 3 }, (_, i) => `<path d="M${880 + i * 50},${30 - i * 20} L${880 + i * 50},${1830 + i * 20}" stroke="${f("#5a361c")}" stroke-width="4"/>`).join("") + rect(900, 820, 70, 40, f(S.iron), ik(2));
  // HER, on the threshold, the moon behind her
  // round 2 (coordinator: "never reads as a grab, Ioana stands still"): o.pull 0..1 = Ioana flinches back and pulls; her wrist
  // (grip) is dragged right a little, Grandma's big grey fingers wrap round the FRONT of it (thumb behind) and tighten
  const pull = clamp(o.pull || 0), tight = clamp(pull * 1.2);
  const gk = 7.6, gx = 380, gy = 1770, grip = { x: 548 + 30 * pull, y: 1186 + 6 * pull };
  const GK = 9.6, GW = { x: grip.x - 28 - 9.4 * GK, y: grip.y + 22 };   // Grandma's grabbing hand: px/cm, its wrist (left of Ioana's wrist)
  const toL = (p) => [(p.x - gx) / gk, (p.y - gy) / gk];
  const reachL = toL(GW);
  // F29: Grandma steps out of the dark beside the open leaf, her sleeved forearm reaches in and the fingers curl round Ioana's wrist on the line
  const en = clamp(o.enter ?? 1), reachE = [lerp(reachL[0] - 22, reachL[0], ease(en)) - 4 * ease(rel2pre(thr)), lerp(reachL[1] - 18, reachL[1], ease(en)) - 7 * ease(rel2pre(thr))], rel2 = clamp((thr - 0.58) / 0.3), gpose = rel2 > 0.6 ? "open" : rel2 > 0.05 ? "claw" : en < 0.5 ? "open" : en < 0.78 ? "claw" : "wrap", slideX = (1 - ease(en)) * -340;   // R2 R1-29: she walks in solid from the dark left edge of the frame (no fade); the hand comes down onto the cuff and the fingers curl round it
  const G = strigoi(gx, gy, gk, { pose: "stand", dir: 1, reach: reachE, armLen: [30, 29], handPose: "none", night: 0.35, t, tilt: 9, look: 0.7, lookY: 0.3 });
  s += `<g ${SCR}>${lightBlobs(gx - 40, gy - 1000, [300, 170], S.moon, [0.06, 0.08], 11)}</g>` + (en < 1 ? `<g transform="translate(${n(slideX)},0)">${G.svg}</g>` : G.svg);
  // IOANA in the foreground right, wrist caught, the bowl in her free hand (or flung)
  const ik_ = 9.6, ix = 780, iy = 2060, toI = (p) => [(p.x - ix) / ik_, (p.y - iy) / ik_];
  const rel = clamp((thr - 0.55) / 0.45), bowlAt = thr > 0 ? { x: lerp(lerp(780, 740, clamp(thr / 0.55)), 520, rel), y: lerp(lerp(1440, 1250, clamp(thr / 0.55)), 1745, rel * rel) } : { x: 800 + 22 * pull, y: 1440 - 14 * pull };
  // F31/F32: the hand is NOT dragged along with the bowl: it throws to the release point, opens, and follows through; the bowl turns out of it and lands on the sill
  const fol = ease(clamp((thr - 0.55) / 0.3)), handAt = thr < 0.55 ? bowlAt : { x: lerp(740, 790, fol), y: lerp(1250, 1360, fol) };
  const I = ioana(ix, iy, ik_, { dir: -1, expr: "shock", mouth: "o", night: 0.3, t, look: -0.8, lookY: -0.3 - 0.3 * pull, tilt: -10 - 7 * pull, lean: -7 - 5 * pull, hands: { L: toI(grip), R: toI({ x: handAt.x + 60, y: handAt.y + 40 }) }, hp: { L: "claw", R: thr > 0.52 ? "open" : thr > 0 ? "rest" : "rest" }, bend: { L: -1, R: -1 }, front: { L: 1, R: 1 } });
  const ch = ik2([13, -121], reachE, 30, 29, 1).map(([a, b]) => [gx + a * gk, gy + b * gk]);
  const HCd = Tc(HANDC.strigoi, (c) => tone(c, 0.3)), BCd = bunicaColors(1, (c) => tone(c, 0.35));
  const gpose2 = gpose === "wrap" ? "wrap" : gpose, GH = hand(ch[2][0], ch[2][1], GK, { who: "strigoi", pose: gpose2, C: HCd, lw: 0.6 * gk, mirror: true, nail: 2.2, rot: -90 + 14 * (1 - ease(en)) - 30 * ease(rel2), thumbBehind: gpose2 === "wrap", twitch: [0, 1, 2, 3].map((j) => 0.1 * tight + 0.02 * j * tight), wrist: 2.3 });
  if (en < 1) s += `<g transform="translate(${n(slideX)},0)">${GH.thumbSvg}</g>`; else s += GH.thumbSvg;   // the thumb goes round BEHIND her wrist
  s += I.svg;
  // her near forearm again ON TOP of Ioana's wrist: the grey fingers wrap it, nails dark against the sleeve
  // the grip: four grey fingers wrapped round the white cuff, the long nails crossing it; the thumb under, on the far side
  { const fa = arm(ch, { w: [3.4 * gk, 2.6 * gk, 2.2 * GK], lw: 0.6 * gk, cuff: 0.84, style: "ragged", sleeve: BCd.blouse, sleeveS: BCd.blouseS, skin: BCd.skin, skinS: BCd.skinS, bones: 1, seed: 7 }) + GH.svg
      + (tight > 0.05 && rel2 < 0.05 ? [0, 1, 2].map((q) => `<path d="M${n(grip.x + 8 + q * 3)},${n(GW.y - 30 + q * 26)} q6,4 3,10" stroke="${INK}" stroke-width="2" fill="none" opacity="${op(0.6 * tight)}" stroke-linecap="round"/>`).join("") : "");   // the cuff bunches where the fingers dig in
    s += en < 1 ? `<g transform="translate(${n(slideX * Math.max(0, 1 - ease(en) * 0))},0)">${fa}</g>` : fa; }
  s += `<path d="M${grip.x - 40},${grip.y + 46} q30,16 64,4" stroke="#0a0c14" stroke-width="10" fill="none" opacity="0.35" stroke-linecap="round"/>`;
  // the bowl, and the grains
  if (thr > 0) {
    const face = G.face, B = bowlAt;
    s += `<g transform="translate(${n(B.x)},${n(B.y)}) rotate(${n(lerp(-20, -130, clamp(thr / 0.5)) + rel * 190)})">${colivaBowl(0, 0, 9, (c) => tone(c, 0.35), { fill: 0.15, lw: 2.4 })}</g>`;
    // R2 R1-30: ONE finite burst of oval kernels leaves the tilting rim (launch times spread over thr 0.30-0.46), flies to her face with an arc and falls on; nothing follows the bowl and there is no pre-flash
    const bowlPos = (th) => { const rl = clamp((th - 0.55) / 0.45); return { x: lerp(lerp(780, 740, clamp(th / 0.55)), 520, rl), y: lerp(lerp(1440, 1250, clamp(th / 0.55)), 1745, rl * rl) }; };
    let gr = "";
    for (let i = 0; i < 640; i++) {
      const tl = 0.3 + 0.16 * hash(i * 1.37), tt = thr - tl; if (tt <= 0) continue;
      const o0 = bowlPos(tl), r0 = { x: o0.x + jit(i * 2.1, 34) - 20, y: o0.y + jit(i * 3.7, 16) - 40 };
      const dest = { x: face.x + 20 + jit(i * 4.1, 190), y: face.y + 20 + jit(i * 4.9, 150) }, dur = 0.26 + 0.2 * hash(i * 5.5), p = tt / dur;
      let x, y;
      if (p < 1) { const e = Math.pow(p, 0.85); x = lerp(r0.x, dest.x, e); y = lerp(r0.y, dest.y, e) - Math.sin(p * Math.PI) * (40 + 80 * hash(i * 6.1)); }
      else { const q = tt - dur; x = dest.x + jit(i * 7.3, 60) * q; y = dest.y + 2600 * q * q; }
      const r = 7.5 * (0.75 + hash(i * 5.7) * 0.6), kind = hash(i * 6.6) > 0.985 ? "raisin" : "wheat";
      gr += grains([{ x, y, r, rot: hash(i * 7.7) * 360 + tt * 300, kind }], { light: (c) => tone(c, 0.25), lw: 1 });
    }
    s += gr;
  } else s += `<g transform="translate(${n(bowlAt.x)},${n(bowlAt.y)}) rotate(-8)">${colivaBowl(0, 0, 8.4, (c) => tone(c, 0.35), { lw: 2.4 })}</g>`;

  const cam = { x: 640, y: lerp(1000, 1060, push), z: 1.28 + push * 0.3 };
  return { svg: frame(cam, s), faces: [camPt(cam, G.face), camPt(cam, I.face)], grip: camPt(cam, grip) };
}
export const grainsAir = (t = 0, o = {}) => doorway(t, { throw: o.u ?? 1, ...o });

// ================================================================ ON HER KNEES at the sill, clawing at the grains (seen from inside)
export function clawing(t = 0, o = {}) {
  const f = (c) => tone(c, 0.62), push = clamp(o.push || 0);
  let s = full(f(S.wall)) + rect(-200, 1600, 1500, 600, f("#7a4e2c"));
  s += outsideNight(90, 140, 900, 1480, (c) => tone(c, 0.5), t, { grains: 0 });
  s += rect(60, 100, 960, 50, f("#6a4226"), ik(3)) + ropeCarve(70, 150, 1620, 44, f("#7a5230"), f("#3e2414"), f("#a87a4a")) + ropeCarve(1010, 150, 1620, 44, f("#7a5230"), f("#3e2414"), f("#a87a4a"));
  s += rect(90, 1560, 900, 70, f("#9a9a92"), ik(3));
  s += `<g ${SCR}>${lightBlobs(540, 900, [600, 340], S.moon, [0.1, 0.14], 5)}</g>`;
  const G = strigoi(540, 1600, 9.6, { pose: "kneel", t, count: 1, night: 0.3, crouch: o.crouch ?? 1, span: 30 });
  s += G.svg;
  // wheat everywhere: on the sill, the step, the floor in front of us. F33: the kernels of shot 21 are still falling as the shot starts and settle on both sides of the sill
  const settle = o.settle ?? 1, fallK = (L) => L.map((g, i) => { const p = clamp((settle * 1.6 - hash(i * 1.9) * 0.6) / 1.0), e = p * p; return { ...g, x: g.x + (1 - e) * jit(i * 3.1, 160), y: g.y - (1 - e) * (900 + hash(i * 2.3) * 700) }; });
  // R2 R1-33: the dense plume of shot 21 is still in the air as 22 begins (same kernel count and density, around her head), then falls through the frame onto the sill
  if (settle < 1) s += grains(Array.from({ length: 420 }, (_, i) => { const p = clamp((settle * 1.5 - 0.1 - hash(i * 1.9) * 0.45) / 0.9); return { x: G.face.x + jit(i * 3.1, 430), y: G.face.y - 260 + jit(i * 2.3, 560) + p * p * 1800, r: 7.5 * (0.75 + hash(i * 5.7) * 0.6), rot: hash(i * 7.7) * 360 + p * 400, kind: "wheat" }; }).filter((g) => g.y < 1960), { light: (c) => tone(c, 0.3), lw: 1 });
  s += grains(fallK(scatter(100, 980, 1540, 1620, 260, 7, 7, ["wheat", "wheat", "millet"])), { light: (c) => tone(c, 0.3), lw: 1 });
  s += grains(fallK(scatter(-100, 1180, 1640, 2000, 160, 9, 10, ["wheat", "wheat", "raisin"])), { light: f, lw: 1.2 });
  // R2 R1-32: Ioana's bowl lies where it fell in 21 (same turn, 60 deg), on the floor beside the sill, clear of the door leaf
  s += `<g transform="translate(170,1890) rotate(60)">${colivaBowl(0, 0, 9, f, { fill: 0.1, lw: 2.4 })}</g>`;
  // the overlapping whispers have no picture; her lips move (count), her nails rake lines in the grain
  s += [-1, 1].map((g) => Array.from({ length: 4 }, (_, i) => `<path d="M${540 + g * (160 + i * 18)},1560 q${g * 10},30 ${g * 6},60" stroke="${f("#5a4030")}" stroke-width="4" fill="none" opacity="0.7"/>`).join("")).join("");
  const cam = { x: 540, y: lerp(1180, 1260, push), z: 1.18 + push * 0.35 };
  return { svg: frame(cam, s), faces: [camPt(cam, G.face)] };
}

// ================================================================ THE PORCH at dusk: Grandpa pours millet on the outside step; the sack leaks a trail
export function porch(t = 0, o = {}) {
  const f = (c) => tone(c, o.night ?? 0.42), push = clamp(o.push || 0), FL = 1530;
  let s = `<linearGradient id="${"skyd"}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2050"/><stop offset="0.6" stop-color="#4a3a78"/><stop offset="1" stop-color="#c8708a"/></linearGradient>`;
  s += rect(-200, -200, 1500, 700, "url(#skyd)") + `<circle cx="860" cy="120" r="40" fill="${S.moonHi}"/><circle cx="860" cy="120" r="100" fill="${S.moon}" opacity="0.2"/>` + Array.from({ length: 10 }, (_, i) => `<circle cx="${n(hash(i * 3) * 1080)}" cy="${n(hash(i * 5) * 200)}" r="2" fill="#fff" opacity="0.7"/>`).join("");
  // the roof eave (wooden shingles), the whitewashed facade, the porch posts with carved brackets
  s += `<path d="M-200,420 L1300,420 L1300,240 L-200,300 Z" fill="${f("#3a2a20")}" ${ik(3)}/>` + Array.from({ length: 4 }, (_, r) => Array.from({ length: 22 }, (_, i) => `<path d="M${-200 + i * 70 + (r % 2) * 35},${300 + r * 30 - i * 2.6} l30,0 l0,34 q-15,8 -30,0 Z" fill="${f(r % 2 ? "#5a3e2a" : "#4e3424")}" stroke="${f("#2a1a10")}" stroke-width="2"/>`).join("")).join("");
  s += rect(-200, 420, 1500, FL - 420, f(S.wall)) + Array.from({ length: 30 }, (_, i) => cut(hash(i * 1.7) * 1100, 440 + hash(i * 2.9) * 1000, 40 + hash(i) * 100, 14 + hash(i * 3) * 30, 1500 + i, f(S.wallS), `opacity="0.3"`)).join("");
  s += rect(-200, FL - 110, 1500, 110, f(S.blue));
  // the door, open: warm lamplight inside, Ioana in the doorway in her cardigan, a hand on the frame
  const dx = 340, dw = 330, dt = 640;
  s += rect(dx - 26, dt - 30, dw + 52, FL - dt + 30, f("#6a4226"), ik(3)) + rect(dx, dt, dw, FL - dt, tone("#ffcf86", 0.7 * clamp(o.spill || 0))) + candleGlow(dx + dw / 2, dt + 300, 360, 1 - 0.8 * clamp(o.spill || 0), 3);   // R2 FIX2: the doorway spill dims as the count starts
  s += `<path d="M${dx},${dt} L${dx - 120},${dt - 40} L${dx - 120},${FL + 30} L${dx},${FL} Z" fill="${f("#4f74a8")}" ${ik(3)}/>` + rosette(dx - 60, dt + 300, 40, f("#4f74a8"), f("#1c2e4e"), f("#7a9ccc"));
  s += ropeCarve(dx - 20, dt - 30, FL, 26, f("#7a5230"), f("#3e2414"), f("#a87a4a")) + ropeCarve(dx + dw + 20, dt - 30, FL, 26, f("#7a5230"), f("#3e2414"), f("#a87a4a"));
  s += garlicBraid(dx + dw + 60, dt + 20, 8, 3.2, f, 5);
  const I = ioana(dx + dw / 2 - 10, FL - 4, 3.4, { day: 1, dir: 1, expr: "scared", look: 0.7, warm: 0.5, night: 0.2, hands: { R: [3, -96] }, hp: { R: "fist" }, bend: { R: -1 }, front: { R: 1 }, t });
  s += I.svg;
  // the porch: carved posts (prispa), the boards, the stone step in front of the door
  s += [60, 900].map((px) => ropeCarve(px, 420, FL, 40, f("#7a5230"), f("#3e2414"), f("#a87a4a")) + `<path d="M${px - 20},460 Q${px - 80},470 ${px - 100},430 M${px + 20},460 Q${px + 80},470 ${px + 100},430" stroke="${f("#7a5230")}" stroke-width="18" fill="none"/>`).join("");
  s += rect(-200, FL, 1500, 60, f("#8a5a34"), ik(3)) + Array.from({ length: 16 }, (_, i) => `<path d="M${-200 + i * 100},${FL} l0,60" stroke="${f("#5a361c")}" stroke-width="3"/>`).join("") + rect(-200, FL + 60, 1500, 600, f("#4a3a2c"));
  s += rect(dx - 50, FL - 6, dw + 100, 30, f("#a8a99f"), ik(3));
  s += Array.from({ length: 30 }, (_, i) => `<path d="M${n(-200 + i * 50)},${FL + 640} q${n(jit(i, 6))},-${n(40 + hash(i) * 40)} ${n(jit(i + 3, 10))},-${n(60 + hash(i * 2) * 40)}" stroke="${f("#3e4a30")}" stroke-width="4" fill="none"/>`).join("");
  // the line he has poured across the step
  s += grains(milletLine(dx - 40, dx + dw + 40, FL + 4, 3, 4.4, 40), { light: (c) => tone(c, 0.2), lw: 0.8 });
  // GRANDPA bending to the step, the sack's hole leaking a thin trail behind him across the boards
  const B = bunicu(860, FL + 40, 3.6, { pose: "pour", dir: -1, talk: o.talk ?? 0.4, night: 0.25, t });
  s += B.svg;
  // the leak: a dotted gold trail (10 px grains) behind him, along the boards to the frame edge
  s += grains(Array.from({ length: 44 }, (_, i) => ({ x: 880 + i * 11 + jit(i, 3), y: FL + 36 + jit(i * 3, 3), r: 5, kind: "millet" })), { light: (c) => tone(c, 0.12), lw: 0.8 });
  // F9: a dark torn seam at the sack's corner (readable at the push's end) and a separate stream that falls from it into the trail behind him
  const H = B.hole, ph = (t * 0.9) % 1;
  s += `<g transform="translate(${n(H.x)},${n(H.y)}) rotate(${n(H.rot)}) scale(2.3)"><path d="M-9,-3 L-4,-7 L1,-4 L5,-8 L9,-2 L4,1 L7,6 L0,3 L-5,7 L-4,1 Z" fill="#120c06" stroke="#6a5432" stroke-width="1.2" stroke-linejoin="round"/><path d="M-9,-3 l-5,-2 M9,-2 l5,-3 M7,6 l4,4 M-5,7 l-3,5" stroke="#9c8458" stroke-width="1.4" stroke-linecap="round"/></g>`;
  const fy = FL + 38;
  s += grains(Array.from({ length: 26 }, (_, i) => { const u = ((i / 26) + ph) % 1, fall = u * u * (fy - H.y), x = H.x + 3 + u * 58 + jit(i * 2.7, 1.2); return { x, y: H.y + fall, r: 5, kind: "millet" }; }), { light: (c) => tone(c, 0.12), lw: 0.8 });
  s += grains(Array.from({ length: 14 }, (_, i) => ({ x: H.x + 58 + 8 * i + jit(i * 5.1, 4), y: fy + jit(i * 3.3, 3), r: 5, kind: "millet" })), { light: (c) => tone(c, 0.12), lw: 0.8 });
  const aim = { x: H.x, y: H.y };
  const dn = ease(clamp(o.down || 0));   // R2 FIX2: the push carries on down onto the seam and the trail, the pour and the doorway leave the frame
  const cam = { x: lerp(lerp(560, aim.x - 30, push), aim.x + 100, dn), y: lerp(lerp(1000, aim.y - 20, push), aim.y + 250, dn), z: lerp(1 + push * 0.62, 2.5, dn) };
  // the tilt down leaves both heads behind on purpose (R2 FIX2): once it is under way they are no longer the subject, so no face is reported
  return { svg: frame(cam, s), faces: dn > 0.15 ? [] : [camPt(cam, B.face), camPt(cam, I.face)] };
}

// ================================================================ CLOSE: Ioana squeezes the empty sack flat; Grandpa grey in the chair; the latch rattles
export function sackClose(t = 0, o = {}) {
  const f = (c) => tone(c, 0.72), push = clamp(o.push || 0);
  let s = full(f(S.wall)) + rect(-700, 1100, 2800, 1700, f("#7a4e2c")) + Array.from({ length: 12 }, (_, i) => `<path d="M-700,${1100 + i * i * 9 + i * 20} L2100,${1100 + i * i * 9 + i * 20}" stroke="${f("#4e2e18")}" stroke-width="${2 + i * 0.5}"/>`).join("");
  s += rect(-700, 1010, 2800, 90, f(S.blue));
  // the door on the right, its latch jumping
  const Dd = { x: 620, y: -520, w: 700, h: 1620 };
  s += doorLeaf(Dd, f, t, { handle: 0.8, rattle: o.rattle ?? 1, bolt: 1 });
  // R2 R1-25: the shake marks sit on the lever's TIP (arcs left of it, flipping side with the swing), the pivot is a visible spindle cap
  if (Dd.tip) { const sg = Math.cos(t * 38) >= 0 ? 1 : -1; s += [0, 1, 2].map((i) => `<path d="M${n(Dd.tip.x - 26 - i * 20)},${n(Dd.tip.y - 22 * sg + i * 2)} q-12,${n(22 * sg)} 0,${n(44 * sg)}" stroke="${S.moonHi}" stroke-width="${n(6 - i)}" fill="none" opacity="${n(0.8 - i * 0.2)}" stroke-linecap="round"/>`).join("") + `<circle cx="${n(Dd.spin.x)}" cy="${n(Dd.spin.y)}" r="13" fill="#6a6a72" stroke="${INK}" stroke-width="3"/>`; }
  { const sc = 4.4 / 4.6; s += `<g transform="translate(${n(54 - 1400 * sc)},${n(252 - 640 * sc)}) scale(${n(sc * 1000) / 1000})">${windowGroup(f, 0)}</g>`; }   // R2 FIX5: the same window group as the room, behind his chair
  // Grandpa in the chair, grey, one hand hanging
  const B = bunicu(150, 1180, 4.4, { pose: "sit", dir: 1, pale: o.grey ?? 1, night: 0.45, t });
  s += pinchOnFloor(B.hand, 4.4, (c) => tone(c, 0.3)) + B.svg;   // F26: the loose shoe and the pinch are on the floor beyond his toes
  // R2 R1-24: the empty sack on the boards; Ioana's hands GRIP its two sides and draw them together, so the sack's width and height collapse WITH the hands and the folds buckle between them
  const sk = 24, sx = 540, sy = 1560, sq = o.squash || 0, sxs = 1 - 0.3 * sq, halfW = 360 * sxs, hy2 = sy + 20 + sq * 60;
  s += `<ellipse cx="${sx}" cy="${n(sy + 250 - 110 * sq)}" rx="${n(380 * sxs)}" ry="40" fill="#0a0c18" opacity="0.35"/><g transform="translate(${sx},${sy + sq * 70}) rotate(-6) scale(${n(sk * sxs * 1000) / 1000},${n(sk * (1 - 0.68 * sq) * 1000) / 1000})">${sack({ empty: 1, lw: 3 / sk, light: (c) => tone(c, 0.4) })}</g>`;
  if (sq > 0.15) s += `<g opacity="${op(sq)}" stroke="#2a1c10" stroke-width="4" fill="none" stroke-linecap="round">` + [[-1, 0], [-1, 1], [1, 0], [1, 1]].map(([sd, r]) => `<path d="M${n(sx + sd * (halfW - 30))},${n(hy2 + 10 + r * 34)} q${n(-sd * 70)},${n(-24 - r * 10)} ${n(-sd * 140)},${n(8 + r * 4)} q${n(-sd * 50)},${n(14)} ${n(-sd * 100)},${n(-6)}"/>`).join("") + `<path d="M${n(sx - 40)},${n(hy2 - 20)} q30,26 10,56 M${n(sx + 60)},${n(hy2 - 10)} q24,18 6,46"/></g>`;
  s += grains([{ x: sx + 250, y: sy + 190, r: 7 }, { x: sx + 290, y: sy + 230, r: 6 }, { x: sx + 330, y: sy + 260, r: 6 }], { light: (c) => tone(c, 0.3), lw: 1.2 });
  const C = Tc(IOANA, (c) => tone(c, 0.4)), HC = Tc(HANDC.ioana, (c) => tone(c, 0.38));
  const wl = [sx - halfW - 30, hy2 + 60], wr2 = [sx + halfW + 30, hy2 + 70];
  s += limbHand([[-120, 2160], [20, 1900], wl], 22, { w: [70, 56, 42], lw: 3, cuff: 0.74, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: "grip", C: HC, lw: 3, twist: -6 } }).svg;
  s += limbHand([[1200, 2160], [1060, 1900], wr2], 22, { w: [70, 56, 42], lw: 3, cuff: 0.74, style: "stitch", sleeve: C.gown, sleeveS: C.gownS, stitch: C.stitch, skin: C.skin, skinS: C.skinS, hand: { who: "ioana", pose: "grip", C: HC, lw: 3, mirror: true, twist: 6 } }).svg;
  s += `<g ${SCR}><path d="M-200,-100 L500,-100 L1000,2100 L-200,2100 Z" fill="url(#sbeam)" opacity="0.3"/></g>`;
  const cam = { x: lerp(650, 640, push), y: lerp(1000, 1060, push), z: lerp(0.78, 0.92, push) };   // F25: a wider start centred between the chair and the latch, the handle inside the frame
  return { svg: frame(cam, s), faces: [camPt(cam, B.face)] };
}

// ================================================================ THE GRAVEYARD at dawn (Maramures: carved crosses with little roofs, the wooden church)
const DAWNSKY = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6a9a"/><stop offset="0.45" stop-color="#c8a0b0"/><stop offset="0.75" stop-color="#f4c890"/><stop offset="1" stop-color="#ffe2b0"/></linearGradient>`;
// a carved wooden grave cross with a small shingled gable roof and a chip-carved sun in the crossing
export function graveCross(x, y, k, f = (c) => c, seed = 1) {
  const wd = f("#6a4a32"), wdS = f("#3e2a1a"), wdL = f("#a07a52"), lean = jit(seed, 3);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(lean)}) scale(${n(k)})">`;
  s += `<path d="M-3,0 L-3,-62 L3,-62 L3,0 Z" fill="${wd}" ${ik(0.8)}/><path d="M-20,-44 L20,-44 L20,-37 L-20,-37 Z" fill="${wd}" ${ik(0.8)}/>`;
  s += [-20, 20].map((g) => `<path d="M${g},-44 q${g > 0 ? 4 : -4},3.5 0,7" fill="${wd}" ${ik(0.6)}/>`).join("");
  s += Array.from({ length: 6 }, (_, i) => `<path d="M-3,${-6 - i * 6} l6,-3" stroke="${wdS}" stroke-width="0.6"/>`).join("");
  s += `<circle cx="0" cy="-40.5" r="5" fill="${wdS}"/>` + Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return `<path d="M0,-40.5 L${n(Math.cos(a) * 4.4)},${n(-40.5 + Math.sin(a) * 4.4)}" stroke="${wdL}" stroke-width="1"/>`; }).join("");
  s += `<path d="M-14,-62 L0,-76 L14,-62 L11,-60 L0,-71 L-11,-60 Z" fill="${f("#4a3424")}" ${ik(0.8)}/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${-12 + i * 2.6},${-61 - i * 2.6} l2.6,2.4 M${12 - i * 2.6},${-61 - i * 2.6} l-2.6,2.4" stroke="${wdS}" stroke-width="0.5"/>`).join("");
  s += `<path d="M3,-60 L3,-2" stroke="${wdL}" stroke-width="0.8" opacity="0.6"/>`;
  return s + `</g>`;
}
// a spade: wooden haft (T grip) from a to b, iron blade at b pointing along a->b
export function spade(a, b, w = 14, f = (c) => c, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), deg = Math.atan2(dy, dx) * 180 / Math.PI - 90;
  let s = `<g transform="translate(${n(a[0])},${n(a[1])}) rotate(${n(deg)})">`;
  s += `<path d="M${n(-w * 1.6)},${n(-w * 0.4)} L${n(w * 1.6)},${n(-w * 0.4)} L${n(w * 1.6)},${n(w * 0.4)} L${n(-w * 1.6)},${n(w * 0.4)} Z" fill="${f("#8a6038")}" ${ik(w * 0.18)}/>`;
  s += `<path d="M${n(-w * 0.42)},0 L${n(w * 0.42)},0 L${n(w * 0.42)},${n(L)} L${n(-w * 0.42)},${n(L)} Z" fill="${f("#a07040")}" ${ik(w * 0.18)}/><path d="M${n(-w * 0.12)},${n(w)} L${n(-w * 0.12)},${n(L - w)}" stroke="${f("#d0a070")}" stroke-width="${n(w * 0.14)}" opacity="0.6"/>`;
  s += `<path d="M${n(-w * 1.5)},${n(L)} L${n(w * 1.5)},${n(L)} L${n(w * 1.4)},${n(L + w * 4)} Q0,${n(L + w * 5)} ${n(-w * 1.4)},${n(L + w * 4)} Z" fill="${f(S.ironL)}" ${ik(w * 0.18)}/>`;
  s += `<path d="M${n(-w * 0.9)},${n(L + w * 0.8)} L${n(-w * 0.8)},${n(L + w * 3.6)}" stroke="${f("#9a9aa2")}" stroke-width="${n(w * 0.2)}" opacity="0.7"/>` + (o.earth ? cut(w * 0.4, L + w * 3.6, w * 0.9, w * 0.5, 5, f(S.earth)) : "");
  return s + `</g>`;
}
// a villager in the mist, seen as a soft dark shape (cap or scarf), a spade on the shoulder
function villager(x, y, k, f, seed, o = {}) {
  const c = f(o.col || "#3a3040"), sc = o.scarf;
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(1.6 * drift(o.t || 0, seed * 3.7 + 1, 0.16))}) scale(${n(k)})">`;
  s += `<path d="M-9,0 L-10,-46 Q-11,-62 -6,-66 L6,-66 Q11,-62 10,-46 L9,0 Z" fill="${c}" ${ik(0.7)}/>`;
  s += sc ? `<path d="M-6.6,-66 Q-8,-80 0,-81 Q8,-80 6.6,-66 Q8,-60 4,-58 L-4,-58 Q-8,-60 -6.6,-66 Z" fill="${f("#2a2430")}" ${ik(0.7)}/><ellipse cx="0" cy="-70" rx="3.6" ry="4.4" fill="${f("#c8a088")}"/>`
    : `<ellipse cx="0" cy="-72" rx="4.4" ry="5.4" fill="${f("#c8a088")}" ${ik(0.6)}/><path d="M-5,-74 L-5,-83 Q0,-86 5,-83 L5,-74 Z" fill="${f("#1e1a22")}" ${ik(0.6)}/>`;
  s += `<path d="M-1,-64 L${o.side ? 26 : -26},-90" stroke="${f("#7a5a3a")}" stroke-width="2"/>` + `<path d="M${o.side ? 23 : -29},-94 l6,0 l0,-7 q-3,-2 -6,0 Z" fill="${f(S.ironL)}" ${ik(0.4)}/>`;
  if (!sc) s += `<path d="M-9,-30 L9,-30" stroke="${f("#7a2420")}" stroke-width="3"/>`;
  return s + `</g>`;
}
export function graveyard(t = 0, o = {}) {
  const view = o.view || "wide", push = clamp(o.push || 0);
  const f = (c) => dawn(tone(c, 0.18), 0.7), fm = (u) => (c) => mix(f(c), "#f0dccc", u);   // farther = more mist
  const sid = uid("dsk");
  if (view === "lid") return graveLid(t, o);
  let s = `<defs>${DAWNSKY(sid)}</defs>` + rect(-300, -300, 1700, 1400, `url(#${sid})`);
  s += `<circle cx="760" cy="980" r="110" fill="#fff0c8" opacity="0.9"/><circle cx="760" cy="980" r="300" fill="#ffd890" opacity="0.25" filter="url(#sblur12)"/>`;
  // hills, the wooden church with its tall needle spire, far crosses
  s += `<path d="M-300,980 Q100,860 500,940 Q800,1000 1400,880 L1400,1300 L-300,1300 Z" fill="${fm(0.6)("#4a5a4a")}"/>`;
  const ch = fm(0.45);
  s += `<g><path d="M120,1000 L120,800 L420,800 L420,1000 Z" fill="${ch("#3a2a22")}"/><path d="M90,810 L270,690 L450,810 Z" fill="${ch("#2a1e18")}"/><path d="M240,700 L240,520 L300,520 L300,700 Z" fill="${ch("#3a2a22")}"/><path d="M230,530 L270,250 L310,530 Z" fill="${ch("#2a1e18")}"/><path d="M270,250 L270,210" stroke="${ch("#2a1e18")}" stroke-width="4"/><path d="M262,222 L278,222" stroke="${ch("#2a1e18")}" stroke-width="4"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${150 + i * 70}" y="870" width="18" height="40" fill="${ch("#f4d090")}" opacity="0.5"/>`).join("")}</g>`;
  s += Array.from({ length: 9 }, (_, i) => graveCross(480 + i * 100 + jit(i, 20), 1060 + jit(i * 3, 20), 1.4, fm(0.5), i + 3)).join("");
  s += `<g opacity="0.7">${cut(540 + 40 * Math.sin(t * 0.25), 1080, 900, 70, 11, "#f6e6d6", `filter="url(#sblur12)"`)}</g>`;
  // the near ground: grass, mounds, crosses at different heights, the open grave + the mound of fresh earth
  s += `<path d="M-300,1100 Q300,1060 1400,1120 L1400,2200 L-300,2200 Z" fill="${f("#4e5a3a")}"/>` + Array.from({ length: 70 }, (_, i) => `<path d="M${n(-200 + hash(i * 1.3) * 1500)},${n(1140 + hash(i * 2.1) * 900)} q${n(jit(i, 5))},-14 ${n(jit(i + 1, 8))},-24" stroke="${f("#6a7a4a")}" stroke-width="3" fill="none"/>`).join("");
  s += [[80, 1300, 3.4], [980, 1260, 3], [-40, 1560, 5], [1060, 1600, 5.4], [620, 1240, 2.6]].map(([x, y, k], i) => graveCross(x, y, k, i < 2 || i === 4 ? fm(0.2) : f, i + 20)).join("");
  // the open grave (dark rectangle in perspective), the earth heaped beside it
  s += `<path d="M250,1500 L840,1500 L900,1760 L190,1760 Z" fill="${f("#2a1a12")}" ${ik(3)}/><path d="M250,1500 L840,1500 L830,1560 L262,1560 Z" fill="${f("#5a3a26")}"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${280 + i * 70},1506 q${n(jit(i, 10))},26 ${n(jit(i + 2, 12))},50" stroke="${f("#3a2416")}" stroke-width="3" fill="none"/>`).join("");
  s += `<path d="M120,1760 Q160,1640 300,1660 Q500,1600 640,1700 Q760,1650 960,1760 Q980,1820 900,1840 L140,1840 Q100,1820 120,1760 Z" fill="${f(S.earth)}" ${ik(3)}/>` + Array.from({ length: 30 }, (_, i) => cut(160 + hash(i * 2.7) * 760, 1690 + hash(i * 3.1) * 130, 10 + hash(i) * 22, 6 + hash(i * 4) * 10, 900 + i, i % 2 ? f(S.earthL) : f("#3a2618"))).join("");
  // villagers at the graveside in the mist, spades
  s += [[220, 1500, 4.2, 0, 0], [380, 1470, 3.8, 1, 1], [720, 1480, 4, 0, 1], [880, 1500, 4.3, 1, 0]].map(([x, y, k, sc, sd], i) => villager(x, y, k, fm(0.25), i, { scarf: sc, side: sd, t })).join("");
  s += `<g opacity="0.5">${cut(540 - 50 * Math.sin(t * 0.21 + 1), 1540, 800, 60, 31, "#f6e6d6", `filter="url(#sblur12)"`)}</g>` + `<g ${SCR}>${motes(300, 700, 900, 900, 40, t, 41, "#fff0c8", 2.6, 0.6)}</g>`;
  s += `<g ${SCR}>${lightBlobs(760, 980, [700, 400], "#ffd890", [0.08, 0.1], 41)}</g>`;
  const cam = { x: 540, y: lerp(1100, 1500, push), z: 1 + push * 0.6 };
  return { svg: frame(cam, s), faces: [] };
}
// looking down into the grave: the spade's blade under the coffin lid, prying it up; two villagers' arms on the haft
function graveLid(t, o) {
  const f = (c) => dawn(tone(c, 0.2), 0.6), lift = Math.max(0, Math.min(2, o.lift ?? 0.6)), push = clamp(o.push || 0);
  let s = full(f("#3e2a1a"));
  // the grave's earth walls: clods, stones, roots hanging
  s += Array.from({ length: 60 }, (_, i) => cut(hash(i * 1.7) * 1180 - 50, hash(i * 2.3) * 2000 - 40, 16 + hash(i) * 60, 8 + hash(i * 3) * 26, 50 + i, i % 3 ? f("#55382a") : f("#2a1a10"), `opacity="0.8"`)).join("");
  s += Array.from({ length: 8 }, (_, i) => cut(hash(i * 9.1) * 1080, hash(i * 4.4) * 1900, 14 + hash(i) * 20, 10 + hash(i * 2) * 12, 90 + i, f("#8a8478"), ik(2))).join("");
  s += Array.from({ length: 12 }, (_, i) => { const x = i < 6 ? 30 + hash(i * 5) * 90 : 960 + hash(i * 5) * 90, y = hash(i * 7) * 1500; return `<path d="M${n(x)},${n(y)} q${n(jit(i, 30))},60 ${n(jit(i + 3, 40))},140 q10,40 -6,90" stroke="${f("#8a6a46")}" stroke-width="${n(3 + hash(i) * 4)}" fill="none" opacity="0.8"/>`; }).join("");
  // the coffin from above in perspective (far end up): box walls, then the lid hinged at the far end, lifted at the near end
  const T = { y: 420, x0: 300, x1: 780 }, B = { y: 1600, x0: 150, x1: 930 }, wall = 110;
  s += `<path d="M${B.x0},${B.y} L${B.x1},${B.y} L${B.x1 + 10},${B.y + wall} L${B.x0 - 10},${B.y + wall} Z" fill="${f("#7a5230")}" ${ik(4)}/>` + Array.from({ length: 3 }, (_, i) => `<path d="M${B.x0 - 4},${B.y + 30 + i * 28} L${B.x1 + 4},${B.y + 30 + i * 28}" stroke="${f("#5a3a20")}" stroke-width="3"/>`).join("");
  s += `<path d="M${T.x0},${T.y} L${B.x0},${B.y} L${B.x0 - 30},${B.y + 40} L${T.x0 - 20},${T.y + 10} Z M${T.x1},${T.y} L${B.x1},${B.y} L${B.x1 + 30},${B.y + 40} L${T.x1 + 20},${T.y + 10} Z" fill="${f("#5a3a20")}" ${ik(3)}/>`;
  // inside, through the gap: dark, the white lining's edge, a glimpse of the black scarf and spilled wheat
  const gy = B.y - lift * 430;   // R2 R1-43: the near edge swings far up (the lid foreshortens toward its far hinge) so the opening and her face are exposed
  s += `<path d="M${B.x0},${gy - 20} L${B.x1},${gy - 20} L${B.x1},${B.y} L${B.x0},${B.y} Z" fill="#07060a"/>`;
  // F43: as the lid pivots clear the opening shows the lining, her black scarf and shoulders, rim-lit by the dawn along the lid's edge and the coffin's rim
  const open_ = clamp((lift - 0.35) / 0.9), oh = B.y - gy;
  if (open_ > 0) {
    s += `<g opacity="${op(open_)}"><path d="M${B.x0 + 40},${B.y - 16} L${B.x1 - 40},${B.y - 16} L${B.x1 - 90},${n(gy + 10)} L${B.x0 + 90},${n(gy + 10)} Z" fill="${f("#9a8e78")}"/><path d="M${B.x0 + 40},${B.y - 16} L${B.x1 - 40},${B.y - 16} L${B.x1 - 90},${n(gy + 10)} L${B.x0 + 90},${n(gy + 10)} Z" fill="#07060a" opacity="0.45"/>`
      + `<path d="M330,${B.y - 20} Q330,${n(gy + oh * 0.42)} 540,${n(gy + oh * 0.3)} Q750,${n(gy + oh * 0.42)} 750,${B.y - 20} Z" fill="${f("#1c1a22")}"/><ellipse cx="540" cy="${n(gy + oh * 0.5)}" rx="120" ry="${n(Math.max(20, oh * 0.2))}" fill="${f("#2a2832")}"/></g><g opacity="${op(open_)}"><g transform="translate(540,${n(gy + oh * 0.42)}) scale(11)">${bunicaHead({ dead: 1, blink: 0.55, t, lw: 3.6 / 11 }, bunicaColors(1, f))}</g><path d="M420,${n(gy + oh * 0.4)} Q540,${n(gy + oh * 0.28)} 660,${n(gy + oh * 0.4)}" stroke="${f("#4a4858")}" stroke-width="5" fill="none" opacity="0.7"/></g>`
      + `<g ${SCR} opacity="${op(open_)}" filter="url(#sblur)"><path d="M${B.x0 + 20},${n(gy - 16)} L${B.x1 - 20},${n(gy - 16)}" stroke="#ffd890" stroke-width="22" opacity="0.55"/><path d="M${B.x0 + 30},${B.y - 12} L${B.x1 - 30},${B.y - 12}" stroke="#ffd890" stroke-width="16" opacity="0.4"/></g>`;
  }
  s += `<path d="M${B.x0 + 20},${B.y - 10} Q540,${B.y - 60} ${B.x1 - 20},${B.y - 10}" stroke="${f("#e8e0ce")}" stroke-width="14" fill="none" opacity="${op(lift)}"/><path d="M${B.x0 + 20},${B.y - 4} L${B.x1 - 20},${B.y - 4}" stroke="${f(S.red)}" stroke-width="6" stroke-dasharray="10 8" opacity="${op(lift)}"/>`;
  s += grains(Array.from({ length: 16 }, (_, i) => ({ x: 230 + i * 40 + jit(i, 10), y: B.y - 16 - hash(i) * 20, r: 6, kind: "wheat", rot: hash(i * 3) * 180 })), { light: f, lw: 1 });
  // F43: the spade is levered: its blade wedged UNDER the lid's lip (drawn before the lid so the lip covers the tip), the haft out toward us, the lid pivoting up on its far hinge
  const tip = [600, n(gy + 6)], top = [1290, n(gy + 560)], dx = top[0] - tip[0], dy = top[1] - tip[1], dl = Math.hypot(dx, dy), w = 34;
  const b0 = [tip[0] + dx / dl * w * 4.4, tip[1] + dy / dl * w * 4.4];
  s += spade(top, b0, w, f, { earth: 1 });
  // the lid (pine boards, a carved cross, earth on it), its near edge raised
  const L0 = { x0: B.x0 - 20, x1: B.x1 + 20 };
  s += `<path d="M${T.x0 - 6},${T.y - 6} L${T.x1 + 6},${T.y - 6} L${L0.x1},${n(gy)} L${L0.x0},${n(gy)} Z" fill="${f("#a8743e")}" ${ik(4)}/>`;
  s += Array.from({ length: 5 }, (_, i) => { const u = (i + 1) / 6; return `<path d="M${n(lerp(T.x0, T.x1, u))},${T.y} L${n(lerp(L0.x0, L0.x1, u))},${n(gy)}" stroke="${f("#7a5230")}" stroke-width="4"/>`; }).join("");
  s += `<path d="M${L0.x0},${n(gy)} L${L0.x1},${n(gy)} L${L0.x1},${n(gy + 26)} L${L0.x0},${n(gy + 26)} Z" fill="${f("#7a5230")}" ${ik(3)}/>`;
  s += `<g transform="translate(0,${T.y}) scale(1,${n((gy - T.y) / (B.y - T.y) * 1000) / 1000}) translate(0,${-T.y})"><path d="M520,640 L560,640 L566,780 L660,780 L664,830 L568,830 L580,1180 L520,1180 L526,830 L420,830 L424,780 L522,780 Z" fill="${f("#8a5a30")}" ${ik(2.6)}/></g>`;   // the carved cross foreshortens with the lid
  s += Array.from({ length: 26 }, (_, i) => cut(lerp(T.x0, B.x1, hash(i * 3.1)), lerp(T.y + 40, gy - 40, hash(i * 1.9)), 12 + hash(i) * 36, 7 + hash(i * 2) * 16, 70 + i, i % 3 ? f(S.earth) : f(S.earthL), `opacity="0.9"`)).join("");
  const C = Tc(BUNICU, f), HC = Tc(HANDC.bunicu, f);
  const along = (u) => [lerp(top[0], b0[0], u), lerp(top[1], b0[1], u)];
  const h1 = along(0.3), h2 = along(0.62);
  s += limbHand([[1350, top[1] - 560], [1200, top[1] - 300], h1], 20, { w: [96, 80, 60], lw: 3.4, cuff: 0.72, style: "shirt", sleeve: C.shirt, sleeveS: C.shirtS, skin: C.skin, skinS: C.skinS, hand: { who: "bunicu", pose: "fist", C: HC, lw: 3.4, twist: 10 } }).svg;
  s += limbHand([[1360, top[1] + 380], [1180, top[1] + 240], h2], 20, { w: [100, 84, 62], lw: 3.4, cuff: 0.72, style: "knit", sleeve: f("#5a4a3a"), sleeveS: f("#3a2e24"), skin: C.skin, skinS: C.skinS, hand: { who: "bunicu", pose: "fist", C: HC, lw: 3.4, mirror: true, twist: -10 } }).svg;
  s += `<g ${SCR}>${lightBlobs(420, 200, [480, 260], "#ffd890", [0.06, 0.08], 61, 0.6)}</g>`;
  const cam = { x: 540, y: lerp(960, 1300, push), z: 1 + push * 0.4 };
  return { svg: frame(cam, s), faces: [] };
}

// ================================================================ IN THE COFFIN, from above: villagers' hands turn her face down (turn 0 face up, 1 face down)
export function coffinTurn(t = 0, o = {}) {
  const f = (c) => dawn(tone(c, 0.2), 0.55), turn = clamp(o.turn ?? 1), push = clamp(o.push || 0), down = turn > 0.5;   // F45: turn = one continuous roll: shoulders first, hips a beat later, the swap hidden when she is edge-on
  const C = { ...bunicaColors(1, f), lip: "#3a3440" }, HCs = Tc(HANDC.strigoi, f);
  let s = full(f("#3a2618"));
  s += `<path d="M110,-500 L970,-500 L1000,2100 L80,2100 Z" fill="${f("#9a6a3c")}" ${ik(4)}/><path d="M170,-500 L910,-500 L940,2100 L140,2100 Z" fill="${f("#e8e0ce")}" ${ik(3)}/>`;
  s += Array.from({ length: 14 }, (_, i) => `<path d="M${n(180 + i * 54)},-500 q${n(jit(i, 20))},700 ${n(jit(i + 4, 30))},2600" stroke="${f("#c8bea8")}" stroke-width="3" fill="none" opacity="0.6"/>`).join("") + stitchBand([150, -500], [130, 2100], 40, f(S.red), f("#1a1016"), 3) + stitchBand([930, -500], [950, 2100], 40, f(S.red), f("#1a1016"), 3);
  s += grains(scatter(180, 900, 100, 1900, 60, 7, 13, ["wheat"]), { light: f, lw: 1.2 });
  // the body: one shape for shoulders + sleeves + dress (the sleeves grow out of the shoulders); rotated as she is turned
  const hx = 540, hy = 420, hk = 13, rot = Math.sin(turn * Math.PI) * 6 + turn * 6, V = Tc(BUNICU, f), HV = Tc(HANDC.bunicu, f);
  const bodySvg = (down) => {
  let b = "";
  const armL = (w, pose, tw, mir) => limbHand([[330, 760], [205, 1180], w], 14, { w: [96, 76, 44], lw: 3, cuff: 0.88, style: "ragged", sleeve: C.blouse, sleeveS: C.blouseS, skin: HCs.skin, skinS: HCs.skinS, seed: 3, hand: { who: "strigoi", pose, C: HCs, lw: 3, nail: 3, mirror: mir, twist: tw } }).svg;
  const armR = (w) => limbHand([[750, 760], [875, 1180], w], 13, { w: [96, 76, 44], lw: 3, cuff: 0.88, style: "ragged", sleeve: C.blouse, sleeveS: C.blouseS, skin: HCs.skin, skinS: HCs.skinS, seed: 5, hand: { who: "strigoi", pose: "rest", C: HCs, lw: 3, nail: 2.6, mirror: true } }).svg;
  b += down ? armL([200, 1700], "claw", 180, true) + armR([870, 1600]) : armL([210, 1600], "rest", 0, false) + armR([870, 1600]);
  b += `<path d="M300,2100 L280,1200 Q262,900 300,760 Q360,650 540,640 Q720,650 780,760 Q818,900 800,1200 L780,2100 Z" fill="${C.blouse}" ${ik(4)}/>`;
  b += `<path d="M280,1300 Q540,1360 800,1300 L790,2100 L290,2100 Z" fill="${C.skirt}" ${ik(3)}/>`;
  if (down) {   // face down: the back seam, the scarf from behind with its knot ends on the nape and the fringe
    b += `<path d="M540,700 L540,1300" stroke="${C.blouseS}" stroke-width="5"/>`;
    const pid = uid("bpc");
    b += `<defs>${clothPattern(pid, C, hk)}</defs><path d="M${hx - 190},${hy + 210} C${hx - 220},${hy - 40} ${hx - 140},${hy - 250} ${hx},${hy - 260} C${hx + 140},${hy - 250} ${hx + 220},${hy - 40} ${hx + 190},${hy + 210} L${hx + 40},${hy + 420} L${hx - 40},${hy + 420} Z" fill="url(#${pid})" ${ik(4)}/>`;
    b += Array.from({ length: 16 }, (_, i) => { const u = i / 15; return `<path d="M${n(lerp(hx - 180, hx - 42, u))},${n(lerp(hy + 220, hy + 414, u))} l${n(-4 + jit(i, 3))},30" stroke="#8a8898" stroke-width="3.4"/><path d="M${n(lerp(hx + 180, hx + 42, u))},${n(lerp(hy + 220, hy + 414, u))} l${n(4 + jit(i, 3))},30" stroke="#8a8898" stroke-width="3.4"/>`; }).join("");
    b += `<path d="M${hx - 190},${hy + 210} L${hx - 40},${hy + 420} L${hx + 40},${hy + 420} L${hx + 190},${hy + 210}" stroke="#8a8898" stroke-width="4" fill="none" opacity="0.8"/><path d="M${hx - 10},${hy + 250} L${hx - 70},${hy + 380} L${hx - 34},${hy + 370} L${hx + 2},${hy + 258} Z M${hx + 10},${hy + 250} L${hx + 50},${hy + 390} L${hx + 84},${hy + 360} L${hx + 22},${hy + 248} Z" fill="url(#${pid})" ${ik(3)}/>`;
    b += `<path d="M${hx - 120},${hy - 170} Q${hx},${hy - 230} ${hx + 120},${hy - 170}" stroke="${C.scarfL}" stroke-width="6" fill="none" opacity="0.5"/>` + strands({ x0: hx + 150, x1: hx + 180, y0: hy + 150, len: 60, cnt: 3, seed: 7, t, sway: 4, col: C.hair, w: 3 });
    // her left arm along the side, the hand turned PALM UP beside the hip, the curled nails toward us (the cut to the last shot)
  } else {      // face up: eyes a slit open (pale iris), dark lips, a blotchy dull flush (the village's sign)
    b += `<path d="M390,660 Q540,770 690,660" stroke="${C.blouseS}" stroke-width="6" fill="none"/>`;
    b += `<g transform="translate(${hx},${hy}) scale(${hk})">${bunicaHead({ dead: 1, blink: 0.55, t, lw: 3.6 / hk }, C)}` + [[-6.6, 5.2, 2.2, 1.3], [-5, 6.6, 1.2, 0.8], [6.8, 5, 2, 1.2], [5.4, 6.8, 1.3, 0.9], [-1.4, 11, 1.6, 0.7]].map(([x, y, rx, ry], i) => cut(x, y, rx, ry, 600 + i, "#8a5560", `opacity="0.3"`)).join("") + `</g>`;
  }
    return b;
  };
  const rU = turn, rL = clamp((turn - 0.1) / 0.9), sxOf = (r) => Math.max(0.55, Math.abs(Math.cos(r * Math.PI))), cU = uid("ctu"), cL = uid("ctl");
  s += `<defs><clipPath id="${cU}"><rect x="-300" y="-700" width="1800" height="1850"/></clipPath><clipPath id="${cL}"><rect x="-300" y="1150" width="1800" height="1300"/></clipPath></defs>`;
  s += `<g clip-path="url(#${cU})"><g transform="rotate(${n(rot)} 540 1000) translate(540,0) skewY(${n(-5 * Math.sin(rU * Math.PI))}) scale(${n(sxOf(rU))},1) translate(-540,0)">${bodySvg(rU > 0.5)}</g></g>`;
  s += `<g clip-path="url(#${cL})"><g transform="rotate(${n(rot)} 540 1000) translate(540,0) skewY(${n(-5 * Math.sin(rL * Math.PI))}) scale(${n(sxOf(rL))},1) translate(-540,0)">${bodySvg(rL > 0.5)}</g></g>`;
  // the villagers' hands GRIP: one on the shoulder, one on the hip, fingers curled into the cloth, creases under them
  const crease = (x, y, a) => [0, 1, 2, 3].map((i) => `<path d="M${n(x + Math.cos(a) * (i - 1.5) * 26)},${n(y + Math.sin(a) * (i - 1.5) * 26)} q${n(-Math.sin(a) * 40)},${n(Math.cos(a) * 40)} ${n(-Math.sin(a) * 90)},${n(Math.cos(a) * 70)}" stroke="#05060a" stroke-width="5" fill="none" opacity="0.45"/>`).join("");
  const shP = [lerp(700, 730, ease(turn)), lerp(720, 760, ease(turn))], hipP = [lerp(310, 320, ease(turn)), lerp(1300, 1320, ease(turn))];
  s += crease(shP[0] - 30, shP[1] + 60, 0.4) + crease(hipP[0] + 50, hipP[1] + 70, -0.3);
  s += limbHand([[1240, 380], [1060, 520], [shP[0] + 70, shP[1] - 40]], 14, { w: [84, 70, 50], lw: 3, cuff: 0.9, style: "shirt", sleeve: V.shirt, sleeveS: V.shirtS, skin: V.skin, skinS: V.skinS, hand: { who: "bunicu", pose: "grip", C: HV, lw: 3, mirror: true, twist: -10 } }).svg;
  s += limbHand([[-200, 1480], [20, 1400], [hipP[0] - 60, hipP[1] - 20]], 14, { w: [84, 70, 50], lw: 3, cuff: 0.9, style: "knit", sleeve: f("#5a4a3a"), sleeveS: f("#3a2e24"), skin: V.skin, skinS: V.skinS, hand: { who: "bunicu", pose: "grip", C: HV, lw: 3, twist: 10 } }).svg;
  s += `<g ${SCR}>${lightBlobs(540, 200, [520, 300], "#ffd890", [0.06, 0.08], 81, 0.6)}</g>`;
  const cam = { x: 540, y: lerp(960, 900, push) - 170, z: 1 + push * 0.3 };   // F44: room above the hood for a clear caption strip
  return { svg: frame(cam, s), faces: turn > 0.15 ? [] : [camPt(cam, { x: hx, y: hy, r: 15 * hk })] };
}

// ================================================================ THE LAST SHOT: her hand in the coffin, wheat packed under every nail, the split
// coliva kernel wedged under the index nail (the same nail, the same angle as frame 0)
export function coffinHand(t = 0, o = {}) {
  const f = (c) => dawn(tone(c, 0.25), 0.5), push = clamp(o.push || 0);
  const C = bunicaColors(1, f), HC = Tc(HANDC.strigoi, (c) => dawn(tone(c, 0.2), 0.4));
  let s = full(f("#e8e0ce"));
  // the white lining, crumpled, with the red stitched hem; earth; wheat spilled
  s += Array.from({ length: 18 }, (_, i) => `<path d="M${n(-100 + i * 76)},-100 q${n(jit(i, 60))},${n(900)} ${n(jit(i + 4, 90))},2200" stroke="${f("#c8bea8")}" stroke-width="${n(4 + hash(i) * 6)}" fill="none" opacity="0.5"/>`).join("");
  s += stitchBand([-100, 1620], [1200, 1560], 70, f(S.red), f("#1a1016"), 4);
  s += `<path d="M-100,1660 L1200,1600 L1200,2100 L-100,2100 Z" fill="${f("#9a6a3c")}" ${ik(4)}/>` + Array.from({ length: 5 }, (_, i) => `<path d="M-100,${1720 + i * 70} L1200,${1660 + i * 70}" stroke="${f("#6a4626")}" stroke-width="4"/>`).join("");
  s += Array.from({ length: 30 }, (_, i) => cut(hash(i * 3.3) * 1080, 200 + hash(i * 5.1) * 1300, 10 + hash(i) * 30, 6 + hash(i * 2) * 14, 300 + i, f(S.earth), `opacity="0.6"`)).join("");
  // the hand at frame 0's screen position, scale and angle (wrist 524,1053; 31 px/cm; rot -38): the nail matched
  const hk = 31, wr = [524, 1053];
  s += grains(scatter(-40, 1120, 120, 1560, 60, 9, 21, ["wheat", "wheat", "millet"]).filter((g) => Math.hypot(g.x - 760, g.y - 1260) > 260), { light: f, lw: 1.4 });
  // F46: a short nail twitch on the click (the whole hand turns a few degrees about the wrist)
  const tw = clamp(o.twitch || 0);
  s += `<g transform="rotate(${n(tw * 4.5)} ${wr[0]} ${wr[1]})">`;
  s += arm([[-240, 380], [150, 760], wr], { w: [200, 160, 110], lw: 4, cuff: 0.7, style: "ragged", sleeve: C.blouse, sleeveS: C.blouseS, skin: HC.skin, skinS: HC.skinS, bones: 1, seed: 9 });
  // R2 R1-46: the SAME pose as frame 0 (index pointing, rot -38, nail down-right): the split kernel is tucked UNDER the index nail's tip (drawn before the hand so the nail lies over it), its pale notch showing below the nail
  const H = hand(wr[0], wr[1], hk, { who: "strigoi", pose: "point", rot: -38, C: HC, lw: 5, wrist: 2.0, nail: 4.4, packed: 1 });
  const kx = H.tip.x + 16, ky = H.tip.y + 26;
  s += `<ellipse cx="${n(kx + 12)}" cy="${n(ky + 26)}" rx="52" ry="14" fill="#2a1a10" opacity="0.35"/>`;
  s += `<g transform="translate(${n(kx)},${n(ky)}) rotate(-40) scale(1.4)"><ellipse rx="19" ry="30" fill="#3a1e0e" stroke="${INK}" stroke-width="3"/><path d="M-7,-29 L0,-11 L8,-29 Z" fill="#f0d8a8" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0,-11 L3,6 L-3,18 L0,29" stroke="#f0d8a8" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="-9" cy="-8" rx="3.4" ry="9" fill="#7a4a24" opacity="0.8"/></g>`;
  s += H.svg;
  s += `</g>`;
  s += `<g ${SCR}>${lightBlobs(H.tip.x, H.tip.y, [160, 90], "#ffe0a0", [0.1, 0.14], 91)}</g>`;
  const zE = 2.3, tx = H.tip.x - (680 - 540) / zE, ty = H.tip.y - (1180 - 960) / zE, pe = ease(push);
  const cam = { x: lerp(540, tx, pe), y: lerp(960, ty, pe), z: lerp(1.05, zE, pe) };   // F46: ends in the same macro the film opened on (nail low right of centre, pressing its grain)
  return { svg: frame(cam, s), tip: camPt(cam, H.tip) };
}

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
//                                lookUp 0..1, shock 0..1, sit 0|1 (on the futon, knees up), pour 0..1 (two hands tilt a bowl),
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
//                                drawn back from the wrist), flip 0|1, sil colour (draw as a flat shadow) }
//          hachiShadow(o)        her frontal shadow in cm (feet 0) as one flat shape. o { bend 0..1 (the neck kinks sideways so
//                                the head and the hat brim fit under the top), lean 0..1 (toward the gap), side 1|-1, col, t }
//          heads at any size: kentaHead(st) kentaProfile(st) grandpaHead(st) grandmaHead(st) uncleHead(st) (head space cm)
//   FRAME0 window(t, o)          inside the farmhouse: Kenta (side/back) with Grandma's hand over his eyes, the hat gliding
//                                along the hedge outside. o { push 0..1, glide 0..1, fingers 0..1, grip 0..1, night 0..1 }
//   SETS   hedge(t, o)           day lane: Kenta with net looks up, the hat on the hedge, Grandpa small at the far end.
//                                o { cam (HEDGE.cam.wide|hat|kenta), glide 0..1, kenta st, grandpa st }
//          paddies(t, o)         wide day: rice fields, the farmhouse in its hedge, mountains, a tiny white figure. o { cam, her 0..1 }
//          engawa(t, o)          the living room open to the veranda; Grandpa with tea. o { cam (ENGAWA.cam.wide|grandpa|cup),
//                                fall 0..1 (the cup drops 0..0.8, breaks 0.8..1), grandpa st, kenta st | null }
//          stairs(t, o)          narrow steep stairs from below, Grandpa coming down, hand on the knee. o { cam, creak 0..1, grandpa st }
//          room(t, o)            upstairs 6-tatami room at night. o { cam "wide"|"futon"|"door"|"window"|"bowl"|{x,y,z}, night, black
//                                0..1 or [4] (salt cones blacken), tap 0..1 (charms tremble, a hand presses the window paper),
//                                shadow 0..1 (the bent shadow on the door), kenta st | null, lamp 0..1, dawn 0..1,
//                                open 0..1 (door slides open), grandpa st | null (in the doorway) }
//          shojiShadow(t, o)     THE MOMENT: the shoji close, lit from the hallway; her bent shadow. o { bend, lean, push, glow }
//          kentaClose(t, o)      Kenta's face at night, moon + lantern. o { breath 0..1, tear 0..1, eyes 0..1, look, hand 0..1 (his
//                                hand over his mouth), push }
//          saltLine(t, o)        his hands pour salt along the shoji. o { pour 0..1 (line length), black 0..1 (from the gap
//                                outward), feet 0..1 (her toes' shadow in the paper), push }
//          morning(t, o)         dawn, Grandpa at the open door, every bowl black. o { cam, grandpa st, kenta st }
//          van(t, o)             inside the kei van: uncles packed around Kenta (eyes shut), Grandpa holds his hand; her dress
//                                and long hand on the side window. o { cam (VAN.cam.wide|window|hands), scroll 0..1, her 0..1, chin 0..1 }
//          jizo(t, o)            the stone Jizo at the village edge, red bib, little roof. o { cam, pass 0..1 (the van drives by) }
//          jizoBroken(t, o)      the same statue broken in the rain, the head on the ground. o { cam, rain 0..1 }
//          homeDoor(t, o)        ending (E4): a modern kid's bedroom at night seen from the bed, phone glow on the duvet; the
//                                frosted-glass door, hallway light around it, her bent shadow with the hat brim. o { bend, lean, push, glow }
//   (every set returns { svg, faces }; faces are screen circles for probe())
import { W, H, INK, n, lerp, clamp, hash, mix, headPath } from "./legend.mjs";

// ---------------------------------------------------------------- helpers
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const ik = (w = 1, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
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
  white: "#fcfcf7", whiteS: "#dde1e8", whiteD: "#b4bac6", hair: "#0c0a10", hairL: "#3c3b4c", skinH: "#eceee9", skinHS: "#c3c8cf", nailH: "#9aa3b2",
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
  if (kind === "pressed") return `<path d="M${n(x - w * 0.62)},${n(y)} Q${n(x)},${n(y + 0.25)} ${n(x + w * 0.62)},${n(y)}" stroke="${lip}" stroke-width="${n(sw * 1.3)}" fill="none" stroke-linecap="round"/><path d="M${n(x - w * 0.72)},${n(y - 0.4)} q-0.3,0.4 0,0.8 M${n(x + w * 0.72)},${n(y - 0.4)} q0.3,0.4 0,0.8" stroke="${o.crease || lip}" stroke-width="${n(sw * 0.6)}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M${n(x - w * 0.4)},${n(y + 0.9)} Q${n(x)},${n(y + 1.25)} ${n(x + w * 0.4)},${n(y + 0.9)}" stroke="${o.crease || lip}" stroke-width="${n(sw * 0.5)}" fill="none" opacity="0.6"/>`;
  if (kind === "tremble") { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return `${n(x - w * 0.8 + u * w * 1.6)},${n(y + Math.sin(u * 9 + t * 40) * 0.3)}`; }); return `<path d="M${p.join(" L")}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (kind === "o" || kind === "talk") {
    const a = kind === "o" ? (o.open ?? 1) : (o.open ?? 0.5);
    if (a < 0.1) return `<path d="M${n(x - w * 0.7)},${n(y)} Q${n(x)},${n(y + 0.4)} ${n(x + w * 0.7)},${n(y)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
    const ww = kind === "o" ? w * 0.5 : w * 0.75, hh = kind === "o" ? 1 + a * 2 : 0.5 + a * 1.9;
    return `<path d="M${n(x - ww)},${n(y)} Q${n(x)},${n(y - hh * 0.45)} ${n(x + ww)},${n(y)} Q${n(x)},${n(y + hh)} ${n(x - ww)},${n(y)} Z" fill="${o.inner || "#4a1820"}" stroke="${INK}" stroke-width="0.5"/>` +
      (kind === "talk" && a > 0.4 ? `<path d="M${n(x - ww * 0.6)},${n(y + 0.05)} Q${n(x)},${n(y - hh * 0.28)} ${n(x + ww * 0.6)},${n(y + 0.05)}" stroke="#f1ece2" stroke-width="0.5" fill="none"/>` : "");
  }
  return `<path d="M${n(x - w * 0.75)},${n(y)} Q${n(x)},${n(y + 0.35)} ${n(x + w * 0.75)},${n(y - 0.1)}" stroke="${lip}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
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
  return list.map((b) => `<path d="${d(b)}" stroke="${b.ink || INK}" stroke-width="${n(b.w + (b.lw ?? 1.2))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
    list.map((b) => `<path d="${d(b)}" stroke="${b.c}" stroke-width="${n(b.w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + (b.sh ? `<path d="${d(b)}" stroke="${b.sh}" stroke-width="${n(b.w * 0.32)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(b.w * 0.3 * (b.shs ?? 1))},0)" opacity="0.55"/>` : "")).join("");
}
// a sleeve: round at the shoulder (a), cut straight at the hem (b)
function sleeve(a, b, w0, w1, fill, lw = 1.1, hemCol) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), r0 = w0 / 2, r1 = w1 / 2;
  return `<path d="M${n(a[0] + nx * r0)},${n(a[1] + ny * r0)} L${n(b[0] + nx * r1)},${n(b[1] + ny * r1)} L${n(b[0] - nx * r1)},${n(b[1] - ny * r1)} L${n(a[0] - nx * r0)},${n(a[1] - ny * r0)} A${n(r0)},${n(r0)} 0 0 0 ${n(a[0] + nx * r0)},${n(a[1] + ny * r0)} Z" fill="${fill}" ${ik(lw)}/>` + (hemCol ? `<path d="M${n(b[0] + nx * r1 * 0.9 - Math.cos(ang) * 1)},${n(b[1] + ny * r1 * 0.9 - Math.sin(ang) * 1)} L${n(b[0] - nx * r1 * 0.9 - Math.cos(ang) * 1)},${n(b[1] - ny * r1 * 0.9 - Math.sin(ang) * 1)}" stroke="${hemCol}" stroke-width="${n(lw * 0.8)}"/>` : "");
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
  s += `<path d="M${n(-6 + ex)},${n(ry - 2.2)} Q${n(ex)},${n(ry + 0.6)} ${n(6 + ex)},${n(ry - 2.2)} Q${n(ex)},${n(ry - 0.6)} ${n(-6 + ex)},${n(ry - 2.2)} Z" fill="${C.skinS}" opacity="0.4"/>`;
  s += `<path d="M${n(-fx * rx * 0.9)},${n(-6)} Q${n(-fx * rx * 1.02)},${n(2)} ${n(-fx * rx * 0.7 + ex * 0.2)},${n(ry - 1.5)}" stroke="${C.skinS}" stroke-width="${n(Math.abs(fx) * 1.6)}" fill="none" opacity="0.35"/>`;
  if (br > 0) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 6.2)},${n(3.4)} q${n(g * -0.8)},${n(2.2)} ${n(g * 0.2)},${n(3.6)}" stroke="${C.skinS}" stroke-width="${n(0.4 + br * 0.5)}" fill="none" stroke-linecap="round" opacity="${op(br * 0.8)}"/>`).join("");
  if (!ad) s += `<ellipse cx="${n(ex * 1.08)}" cy="3.3" rx="2.4" ry="1.2" fill="${C.burn}" opacity="0.5"/><ellipse cx="${n(ex - 5.4)}" cy="4" rx="1.9" ry="1" fill="${C.burn}" opacity="0.28"/><ellipse cx="${n(ex + 5.4)}" cy="4" rx="1.9" ry="1" fill="${C.burn}" opacity="0.28"/>` + [0, 1, 2, 3].map((i) => `<circle cx="${n(ex * 1.08 + jit(i * 3.1, 1.6))}" cy="${n(3 + jit(i * 5.1, 0.5))}" r="0.16" fill="#f6d2b8" opacity="0.9"/>`).join("");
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
  const cx0 = 1.6 + ex * 0.3;
  s += `<path d="M${n(cx0 - 1)},-12.8 Q${n(cx0 - 2.2)},-16.6 ${n(cx0 + 1.2)},-18 Q${n(cx0 + 0.2)},-15.6 ${n(cx0 + 1.4)},-13.2 Q${n(cx0 + 2.6)},-16.2 ${n(cx0 + 5.4)},-16.4 Q${n(cx0 + 3.4)},-14.8 ${n(cx0 + 3.4)},-12.6 Z" fill="${C.hair}" ${ik(0.5)}/>`;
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
  s += `<path d="M-4.6,-12.8 Q-6.6,-16.4 -3.6,-18 Q-4,-15.8 -2.6,-13.8 Q-2,-16.6 1,-17.2 Q-0.6,-15.4 -0.6,-13.4 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  return s;
}
// standing / walking / sitting Kenta. kid body in cm: feet 0, knees -37, hips -68, shoulders -101, head centre -122
export function kenta(x, y, k, st = {}) {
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
  s += `<path d="M${n(headX - 2.7)},${n(headY + 8)} L-2.9,${n(headY + 17 * Y)} L2.9,${n(headY + 17 * Y)} L${n(headX + 2.7)},${n(headY + 8)} Z" fill="${C.skin}" ${ik(0.5)}/><path d="M${n(headX - 2.6)},${n(headY + 10.5)} Q${n(headX)},${n(headY + 13)} ${n(headX + 2.6)},${n(headY + 10.5)} L${n(headX + 2.7)},${n(headY + 12.5)} Q${n(headX)},${n(headY + 14.5)} ${n(headX - 2.7)},${n(headY + 12.5)} Z" fill="${C.skinS}" opacity="0.7"/>`;
  s += G(tl(headX, headY, tilt), kentaHead({ ...st, fx: st.fx ?? d * 0.35, lookY: st.lookY ?? (lu ? -1 : 0) }, C));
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
  const skin = mix(C.skin, "#c8c4bc", pale * 0.45), skinS = mix(C.skinS, "#a09a92", pale * 0.4);
  let s = "";
  s += [-1, 1].map((g) => { const ox = g * 8.5 + ex * 0.25; return `<path d="M${n(ox)},-2 q${g * 3.2},-1.4 ${g * 3},2.6 q${-g * 0.2},4 ${-g * 3.2},3.6 Z" fill="${skin}" ${ik(0.45)}/><path d="M${n(ox + g * 0.6)},-0.4 q${g * 1.4},0.2 ${g * 1.2},2.4 q-0.2,1 ${-g * 0.6},1.2" stroke="${skinS}" stroke-width="0.45" fill="none"/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0, 8.6, 11.4, fx * 0.4, 1.02)}" fill="${skin}" ${ik(0.55)}/>`;
  s += `<ellipse cx="${n(-1.6 + ex * 0.3)}" cy="-9.2" rx="3.8" ry="1.6" fill="${C.skinL}" opacity="0.75"/><path d="M${n(-fx * 7.6)},-6 Q${n(-fx * 8.8)},2 ${n(-fx * 6)},10" stroke="${skinS}" stroke-width="${n(Math.abs(fx) * 1.6)}" fill="none" opacity="0.4"/>`;
  // white side hair, close cropped
  s += [-1, 1].map((g) => { const ox = g * 8.7 + ex * 0.2; return `<path d="M${n(ox - g * 0.6)},-6.6 Q${n(ox + g * 1.8)},-5.4 ${n(ox + g * 1.4)},-1.6 Q${n(ox + g * 2)},1.4 ${n(ox + g * 0.4)},3.2 Q${n(ox - g * 0.4)},-1 ${n(ox - g * 0.6)},-6.6 Z" fill="${C.hair}" ${ik(0.4)}/>` + [0, 1, 2].map((i) => `<path d="M${n(ox + g * 0.3)},${-5 + i * 2.6} l${g * 1.2},0.5" stroke="${C.hairS}" stroke-width="0.35"/>`).join(""); }).join("");
  // wrinkles: forehead, crow's feet, folds
  s += [-6.4, -5, -3.7].map((y, i) => `<path d="M${n(ex - 4 + i * 0.6)},${y} Q${n(ex)},${n(y - 0.7 - stern * 0.3)} ${n(ex + 4 - i * 0.6)},${y}" stroke="${skinS}" stroke-width="0.4" fill="none" opacity="0.8"/>`).join("");
  s += `<path d="M${n(ex - 7)},1.4 l-1.2,0.4 M${n(ex - 7)},2.4 l-1.1,1 M${n(ex + 7)},1.4 l1.2,0.4 M${n(ex + 7)},2.4 l1.1,1 M${n(ex - 2.6)},4.6 Q${n(ex - 4)},7 ${n(ex - 3)},9.2 M${n(ex + 2.6)},4.6 Q${n(ex + 4)},7 ${n(ex + 3)},9.2 M${n(ex - 5.6)},4 q0.6,1.8 0.2,3.6 M${n(ex + 5.6)},4 q-0.6,1.8 -0.2,3.6" stroke="${skinS}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  // white stubble
  for (let i = 0; i < 70; i++) { const a = hash(i * 1.7) * Math.PI, rr = 0.55 + hash(i * 3.9) * 0.45, px = ex * 1.05 + Math.cos(a) * 7.2 * rr, py = 6.4 + Math.sin(a) * 4.6 * rr; if (Math.abs(px - ex) < 2.2 && Math.abs(py - 8.6) < 0.8) continue; s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(0.09 + hash(i) * 0.06)}" fill="#f4f2ec" opacity="0.6"/>`; }
  for (let i = 0; i < 14; i++) s += `<circle cx="${n(ex + jit(i * 2.3, 2.4))}" cy="${n(7.1 + jit(i * 4.1, 0.35))}" r="0.12" fill="#f4f2ec" opacity="0.8"/>`;
  // eyes (hooded) + glasses
  const open = (1 - (st.blink || 0)) * (st.eyes ?? 1) * (stern ? 0.75 : 1), sh = scared ? 1 : pale * 0.6, lk = st.look ?? 0, lky = st.lookY ?? 0;
  s += eye(ex - 3.6, 0.6, 1.95, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock: sh, side: -1, fold: skinS, under: skinS, white: "#ece6dc" });
  s += eye(ex + 3.6, 0.6, 1.95, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock: sh, side: 1, fold: skinS, under: skinS, white: "#ece6dc" });
  const lift = sh * 1.2, wor = scared ? 1 : pale * 0.7;
  s += brow(ex - 3.7, -2.4, 2.3, lift, wor, -1, C.hair, 1.15, stern) + brow(ex + 3.7, -2.4, 2.3, lift, wor, 1, C.hair, 1.15, stern);
  s += brow(ex - 3.7, -2.4, 2.3, lift, wor, -1, C.hairS, 0.4, stern) + brow(ex + 3.7, -2.4, 2.3, lift, wor, 1, C.hairS, 0.4, stern);
  s += [-1, 1].map((g) => `<circle cx="${n(ex + g * 3.7)}" cy="0.7" r="3.1" fill="#ffffff" fill-opacity="0.08" stroke="${C.glass}" stroke-width="0.38"/><path d="M${n(ex + g * 3.7 - 1.6)},-1.2 q1,-0.9 2.2,-0.6" stroke="#fff" stroke-width="0.4" fill="none" opacity="0.7"/>`).join("") + `<path d="M${n(ex - 0.7)},0.1 q0.7,-0.7 1.4,0 M${n(ex - 6.8)},0.3 L${n(-8.6 + ex * 0.2)},-0.6 M${n(ex + 6.8)},0.3 L${n(8.6 + ex * 0.2)},-0.6" stroke="${C.glass}" stroke-width="0.38" fill="none"/>`;
  // nose, mouth
  s += `<path d="M${n(ex * 1.1 + 0.2)},${n(1.2)} q${n(0.4 + fx * 0.7)},2 ${n(0.9 + fx * 0.4)},3.6 q-0.4,0.9 -1.5,0.6 q-0.7,0.4 -1.3,-0.1" stroke="${skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  const mk = (st.talk || 0) > 0.1 ? "talk" : scared ? "o" : pale ? "tremble" : stern ? "grim" : "flat";
  s += mouth(ex * 1.05, 8.4, 2.4, mk, { open: (st.talk || 0) > 0.1 ? st.talk : 0.55, t, lip: C.lip, inner: "#3a1418" });
  if (pale > 0.3) s += `<path d="M${n(ex + 7.4)},-4 q0.8,1.4 0,2.2 q-0.8,-0.8 0,-2.2 Z" fill="#e6f2fa" opacity="0.85" ${ik(0.2)}/>`;
  return s;
}
// grandpa: thin, stooped. feet 0, knees -44, hips -80, shoulders -126, head centre -146
export function grandpa(x, y, k, st = {}) {
  const C = T(GRAMPS, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, kn = clamp(st.knee || 0), sit = !!st.sit, dn = clamp(st.down || 0), hold = clamp(st.hold || 0);
  let s = `<ellipse cx="0" cy="0" rx="${sit ? 30 : 18}" ry="3" fill="url(#hssoft)"/>`;
  const dip = kn * 4 + dn * 3, sy = sit ? 72 : 0;
  let headX = d * 2.4, headY = -143 + dip + sy, arms = [];
  // legs
  if (sit) {
    s += `<path d="M-30,-4 Q-24,-14 -8,-12 L8,-12 Q24,-14 30,-4 Q20,2 6,-1 L-6,-1 Q-20,2 -30,-4 Z" fill="${C.jin}" ${ik(0.7)}/>`;
    s += `<path d="M-26,-4 Q-14,-6 -2,-2 M26,-4 Q14,-6 2,-2" stroke="${C.jinS}" stroke-width="0.8" fill="none"/>`;
    s += [-1, 1].map((g) => `<path d="M${g * 4},-1 Q${g * 6},3 ${g * 12},2 Q${g * 14},-1 ${g * 10},-3 Z" fill="${C.skin}" ${ik(0.5)}/>`).join("");
  } else {
    const L = (g) => { const hip = [g * 6.5, -80 + dip], down = g === -1 ? dn : 0, an = [g * 5.6 + d * down * 2, -6 + down * 22], knee = g === 1 && kn ? [g * 6 + d * 3, -42 + kn * 4] : [g * 5.8 + d * (down * 3), -44 + down * 14 + dip * 0.4]; return { hip, knee, an, g }; };
    for (const l of [L(-1), L(1)]) {
      s += bones([{ p: [l.knee, l.an], w: 4.6, c: C.skin, sh: C.skinS }]);
      s += `<circle cx="${n(l.knee[0])}" cy="${n(l.knee[1] + 2)}" r="2.8" fill="${C.skin}" ${ik(0.45)}/>`;
      const fx0 = l.an[0], fy0 = l.an[1] + 6;
      if (st.feet === "geta") s += `<path d="M${n(fx0 - 5)},${n(fy0 - 3)} L${n(fx0 + 6)},${n(fy0 - 3)} L${n(fx0 + 6)},${n(fy0 - 1.6)} L${n(fx0 - 5)},${n(fy0 - 1.6)} Z" fill="${C.geta}" ${ik(0.5)}/><path d="M${n(fx0 - 3.6)},${n(fy0 - 1.6)} l0,1.6 M${n(fx0 + 3.8)},${n(fy0 - 1.6)} l0,1.6" stroke="${C.getaS}" stroke-width="1.6"/>`;
      s += `<path d="M${n(fx0 - 3)},${n(fy0 - 3.4)} Q${n(fx0 - 3.6)},${n(fy0 - 7.6)} ${n(fx0)},${n(fy0 - 7.4)} L${n(fx0 + d * 6.8)},${n(fy0 - 4.6)} Q${n(fx0 + d * 7.8)},${n(fy0 - 3.2)} ${n(fx0 + d * 6)},${n(fy0 - 3)} Z" fill="${C.skin}" ${ik(0.5)}/>` + (st.feet === "geta" ? `<path d="M${n(fx0 + d * 2.6)},${n(fy0 - 3.4)} L${n(fx0 + d * 1)},${n(fy0 - 6.6)} L${n(fx0 - d * 2.4)},${n(fy0 - 3.4)}" stroke="${C.strap}" stroke-width="0.9" fill="none"/>` : "");
      // shorts leg
      s += `<path d="M${n(l.hip[0] - 7)},${n(l.hip[1] - 4)} L${n(l.hip[0] + 7)},${n(l.hip[1] - 4)} L${n(l.knee[0] + 6.6)},${n(l.knee[1] - 1)} L${n(l.knee[0] - 6.6)},${n(l.knee[1] - 1)} Z" fill="${C.jin}" ${ik(0.6)}/><path d="M${n(l.knee[0] - 6.4)},${n(l.knee[1] - 2.2)} L${n(l.knee[0] + 6.4)},${n(l.knee[1] - 2.2)}" stroke="${C.jinL}" stroke-width="0.7"/>`;
    }
  }
  // the jinbei top (wrap collar, side ties, kasuri dashes)
  const ty0 = -126 + dip + sy, ty1 = -76 + dip + sy + (sit ? 4 : 0), lean = (kn * 3 + dn * 2) * d, id = uid("jb");
  const body = `M${n(-16 + lean)},${ty0} Q${n(lean)},${ty0 - 3} ${n(16 + lean)},${ty0} L18,${n(ty1 - 10)} L17,${ty1} Q0,${ty1 + 3} -17,${ty1} L-18,${n(ty1 - 10)} Z`;
  s += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${C.jin}" ${ik(0.75)}/>`;
  s += `<g clip-path="url(#${id})">${Array.from({ length: 46 }, (_, i) => { const px = -16 + hash(i * 2.7) * 32, py = ty0 + 2 + hash(i * 5.3) * (ty1 - ty0); return `<path d="M${n(px)},${n(py)} l1.2,0 M${n(px + 0.6)},${n(py - 0.6)} l0,1.2" stroke="${C.jinDot}" stroke-width="0.35" opacity="0.7"/>`; }).join("")}<path d="M${d * 6},${ty0} L${d * 18},${ty0 + 4} L${d * 18},${ty1} L${d * 9},${ty1} Z" fill="${C.jinS}" opacity="0.45"/></g>`;
  s += `<path d="M${n(-6 + lean)},${ty0 - 1} L${n(5 + lean * 0.5)},${ty0 + 22} L${n(5)},${ty1 + 1}" stroke="${C.jinL}" stroke-width="2.4" fill="none"/><path d="M${n(-6 + lean)},${ty0 - 1} L${n(5 + lean * 0.5)},${ty0 + 22} L${n(5)},${ty1 + 1}" stroke="${INK}" stroke-width="0.5" fill="none"/><path d="M${n(6 + lean)},${ty0 - 1} L${n(-1 + lean * 0.5)},${ty0 + 12}" stroke="${C.jinL}" stroke-width="2" fill="none"/>`;
  s += `<path d="M${n(-3 + lean)},${ty0 - 1} L${n(0 + lean)},${ty0 + 6} L${n(3 + lean)},${ty0 - 1}" fill="${C.skinS}"/>`;
  s += `<path d="M${n(5.4 + lean * 0.4)},${ty0 + 24} l3,1 l-0.6,3 M${n(5.4 + lean * 0.4)},${ty0 + 24} l3,-1.6" stroke="${C.tie}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  // arms by pose
  const SH = ty0 + 3;
  for (const g of [-1, 1]) {
    let A2 = [[g * 15 + lean, SH], [g * 18, SH + 24], [g * 16, SH + 44]], kind = "open", rot = 0;
    if (st.cup && g === d) { A2 = [[g * 15 + lean, SH], [g * 17, SH + 24], [g * 6, SH + 22]]; kind = "grip"; }
    if (st.cup && g === -d) { A2 = [[g * 15 + lean, SH], [g * 15, SH + 26], [d * 1, SH + 28]]; }
    if (kn > 0 && g === 1) { A2 = [[g * 15 + lean, SH], [g * 17 + d * 2, SH + 22], [g * 7 + d * 4, -46 + dip * 0.5 + 2]]; rot = 0; }
    if (dn > 0 && g === -1) { A2 = [[g * 15 + lean, SH], [g * 24, SH + 10], [g * 30, SH - 4]]; }
    if (sit && !st.cup) A2 = [[g * 15 + lean, SH], [g * 20, SH + 22], [g * 14, SH + 36]];
    if (hold > 0 && g === -d) A2 = [[g * 15 + lean, SH], [g * 17, SH + 22], [lerp(g * 14, g * -6, hold), SH + 34]];
    arms.push({ J: A2, g, kind });
  }
  const drawArm = (a) => bones([{ p: a.J, w: 4.6, c: C.skin, sh: C.skinS }]) + sleeve(a.J[0], [lerp(a.J[0][0], a.J[1][0], 0.85), lerp(a.J[0][1], a.J[1][1], 0.85)], 9.6, 10.6, C.jin, 1.1, C.jinL) + handAt(a.J, 15, C, a.kind, { flip: a.g * d < 0 ? 1 : 0, curl: 0.6 });
  s = arms.filter((a) => a.g !== d).map(drawArm).join("") + s;
  s += `<path d="M${n(headX - 3)},${n(headY + 8)} L${n(lean * 0.5 - 3.2)},${n(ty0 + 2)} L${n(lean * 0.5 + 3.2)},${n(ty0 + 2)} L${n(headX + 3)},${n(headY + 8)} Z" fill="${C.skin}" ${ik(0.5)}/><path d="M${n(headX - 1.2)},${n(headY + 12)} L${n(lean * 0.5 - 1)},${n(ty0)} M${n(headX + 1.4)},${n(headY + 12)} L${n(lean * 0.5 + 1.2)},${n(ty0)}" stroke="${C.skinS}" stroke-width="0.5"/>`;
  s += G(tl(headX, headY, (st.tilt || 0) + d * 3), grandpaHead({ ...st, fx: st.fx ?? d * 0.3 }, C));
  s += arms.filter((a) => a.g === d).map(drawArm).join("");
  if (st.cup) { const h = arms.find((a) => a.g === d).J[2]; s += yunomi(h[0] - d * 2, h[1] - 4, 1, C, 0); }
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
  s += `<path d="M-9.2,1.2 C-10.4,-9 -5,-12.4 0,-12.2 C5,-12.4 10.4,-9 9.2,1.2 Q8.4,-3.6 6.4,-6 Q2.4,-8.4 ${n(ex * 0.3)},-8.6 Q-3,-8.4 -6.4,-6 Q-8.4,-3.6 -9.2,1.2 Z" fill="${C.hair}" ${ik(0.5)}/>`;
  s += [-6.4, -3.6, -1, 1.6, 4.2, 6.6].map((px) => `<path d="M${n(px * 0.4 + ex * 0.3)},-8.6 Q${n(px * 0.7)},-10.2 ${n(px * 0.8)},${n(-11.6 + (px / 8) ** 2 * 3.2)}" stroke="${C.hairS}" stroke-width="0.4" fill="none"/>`).join("") + `<path d="M-5,-10.6 Q0,-12.2 4,-11" stroke="${C.hairL}" stroke-width="0.9" fill="none" opacity="0.8"/>`;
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
export function grandma(x, y, k, st = {}) {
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
const UNC = [
  { skin: "#c88d60", skinS: "#a56c44", hair: "#2a2a2e", hairS: "#111114", shirt: "#5b7da4", shirtS: "#435f86", shirtL: "#7d9cc0", towel: "#efece2", towelS: "#c9c4b4", stripe: "#3f6aa0", pants: "#4b4f45", lip: "#8a4a40", iris: "#2a1a10" },
  { skin: "#d8a178", skinS: "#b47e56", hair: "#3a3634", hairS: "#1a1816", shirt: "#a6976a", shirtS: "#827450", shirtL: "#c2b488", towel: "#e8e1cf", towelS: "#c4bca6", stripe: "#b04a3a", pants: "#3f4a5a", lip: "#94504a", iris: "#2a1a10" },
  { skin: "#cd976e", skinS: "#aa744e", hair: "#1c1b20", hairS: "#08080c", shirt: "#8a9294", shirtS: "#697274", shirtL: "#a8b0b2", towel: "#dde8da", towelS: "#b7c6b4", stripe: "#3f7a4a", pants: "#4a4038", lip: "#8e4c44", iris: "#2a1a10" }];
export function uncleHead(st = {}, C = UNC[0]) {
  const v = st.v || 0, fx = st.fx ?? 0, ex = fx * 2.3, ey = st.eyes || "down";
  let s = "";
  s += [-1, 1].map((g) => { const ox = g * 9.3 + ex * 0.25; return `<path d="M${n(ox)},-0.8 q${g * 2.6},-0.8 ${g * 2.5},2.4 q${-g * 0.2},3 ${-g * 2.8},2.2 Z" fill="${C.skin}" ${ik(0.45)}/>`; }).join("");
  s += `<path d="${headPath(ex * 0.2, 0, 9.4, 11.6, fx * 0.38, 1.04)}" fill="${C.skin}" ${ik(0.55)}/>`;
  if (v === 0) { s += `<path d="M-9.6,-1 C-10.6,-11 -5,-13.8 0,-13.6 C5,-13.8 10.6,-11 9.6,-1 Q8.6,-5.6 7,-7.4 Q0,-8.6 -7,-7.4 Q-8.6,-5.6 -9.6,-1 Z" fill="${C.hair}" opacity="0.85" ${ik(0.5)}/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${n(jit(i * 3.1, 8))}" cy="${n(-8 - hash(i * 1.7) * 5)}" r="0.22" fill="#5a5a60" opacity="0.7"/>`).join(""); }
  else if (v === 1) { s += `<path d="M-9.6,0 C-10.8,-8 -8,-12.6 -4,-13.4 Q0,-11.6 4,-13.4 C8,-12.6 10.8,-8 9.6,0 Q9,-6 7.4,-8.6 Q4,-10 3,-9.4 Q0,-10.6 -3,-9.4 Q-4,-10 -7.4,-8.6 Q-9,-6 -9.6,0 Z" fill="${C.hair}" ${ik(0.5)}/><path d="M-7,-10 Q-3,-12.4 0,-11 M3,-11.6 Q6,-11.6 8,-9.4" stroke="#8a8682" stroke-width="0.7" fill="none"/>`; }
  else { s += `<path d="M-9.8,1 C-11,-10 -5,-14.4 1,-14 C7,-14.2 11,-10 9.8,1 L9,-3 Q8,-5 6,-5.6 Q2,-6 -3,-6.6 Q-6,-8.6 ${n(-8 + ex * 0.3)},-4.4 Q-9,-2 -9.8,1 Z" fill="${C.hair}" ${ik(0.5)}/><path d="M-3,-6.6 Q2,-10.6 8,-7 M-5,-12 Q1,-14 6,-11.6" stroke="${C.hairS}" stroke-width="0.5" fill="none"/>`; }
  const open = ey === "shut" ? 0 : ey === "down" ? 0.38 : 1, lky = ey === "down" ? 1 : 0;
  s += eye(ex - 3.9, 1, 2.05, { open, side: -1, lookY: lky, iris: C.iris, fold: C.skinS, under: C.skinS, white: "#ebe4d8" }) + eye(ex + 3.9, 1, 2.05, { open, side: 1, lookY: lky, iris: C.iris, fold: C.skinS, under: C.skinS, white: "#ebe4d8" });
  s += brow(ex - 3.9, -2.2, 2.4, 0, 0.6, -1, C.hairS, v === 0 ? 1.3 : 0.95, 0.4) + brow(ex + 3.9, -2.2, 2.4, 0, 0.6, 1, C.hairS, v === 0 ? 1.3 : 0.95, 0.4);
  s += `<path d="M${n(ex * 1.08 + 0.2)},${n(1.6)} q${n(0.9 + fx * 0.6)},2.2 ${n(-0.1)},3 q-0.8,0.3 -1.4,-0.1" stroke="${C.skinS}" stroke-width="0.65" fill="none" stroke-linecap="round"/>`;
  if (v === 0) for (let i = 0; i < 50; i++) { const a = hash(i * 1.9) * Math.PI, rr = 0.6 + hash(i * 3.3) * 0.4; s += `<circle cx="${n(ex + Math.cos(a) * 7.8 * rr)}" cy="${n(6.6 + Math.sin(a) * 4.8 * rr)}" r="0.16" fill="#3a2a22" opacity="0.6"/>`; }
  if (v === 1) s += `<path d="M${n(ex - 2.6)},6.4 Q${n(ex)},5.4 ${n(ex + 2.6)},6.4 Q${n(ex)},7.2 ${n(ex - 2.6)},6.4 Z" fill="${C.hair}"/>`;
  s += mouth(ex * 1.04, 8.2, 2.4, "grim", { lip: C.lip });
  return s;
}
// uncle: feet 0, hips -90, shoulders -142, head centre -160. seat: the same body cut at the lap (y 0 = the seat)
export function uncle(x, y, k, st = {}) {
  const v = st.v || 0, C = T(UNC[v], st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, seat = !!st.seat, oy = seat ? 82 : 0, am = clamp(st.arm || 0);
  let s = "";
  if (!seat) {
    s += `<ellipse cx="0" cy="0" rx="20" ry="3.4" fill="url(#hssoft)"/>`;
    s += bones([{ p: [[-6, -88], [-6.4, -46], [-6.6, -7]], w: 9.4, c: C.pants }, { p: [[6, -88], [6.4, -46], [6.6, -7]], w: 9.4, c: C.pants }]);
    s += [-1, 1].map((g) => `<path d="M${g * 3},-1 Q${g * 2.6},-8 ${g * 7},-8 Q${g * 11 + d * 4},-7 ${g * 11 + d * 5},-1 Z" fill="#3a3430" ${ik(0.55)}/>`).join("");
  } else s += `<path d="M-22,-2 Q-20,-12 -12,-14 L12,-14 Q20,-12 22,-2 Z" fill="${C.pants}" ${ik(0.6)}/>`;
  const ty0 = -144 + oy, ty1 = -86 + oy, lean = st.lean || 0;
  const body = `M-18.5,${ty0} Q0,${ty0 - 3} 18.5,${ty0} L20,${ty1 - 20} L19,${ty1} Q0,${ty1 + 3} -19,${ty1} L-20,${ty1 - 20} Z`;
  s += `<path d="${body}" fill="${C.shirt}" ${ik(0.8)}/><path d="M${d * 7},${ty0} L${d * 19.6},${ty0 + 6} L${d * 19},${ty1} L${d * 10},${ty1} Z" fill="${C.shirtS}" opacity="0.5"/>`;
  s += `<path d="M0,${ty0 + 4} L0,${ty1}" stroke="${C.shirtS}" stroke-width="0.7"/>` + [14, 24, 34, 44].map((dy) => `<circle cx="1.4" cy="${ty0 + dy}" r="0.8" fill="${C.shirtL}" ${ik(0.3)}/>`).join("") + `<path d="M${-d * 12},${ty0 + 12} l8,0 l0,8 l-8,0 Z" fill="none" stroke="${C.shirtS}" stroke-width="0.7"/>`;
  s += `<path d="M-8,${ty0 - 1} L-4,${ty0 + 5} L0,${ty0 + 2} L4,${ty0 + 5} L8,${ty0 - 1}" fill="${C.shirtL}" ${ik(0.5)}/>`;
  // towel round the neck: a soft band, two ends down the chest, a woven stripe
  s += `<path d="M-11,${ty0 - 1} Q0,${ty0 - 6} 11,${ty0 - 1} L11,${ty0 + 3} Q0,${ty0 - 2} -11,${ty0 + 3} Z" fill="${C.towel}" ${ik(0.6)}/>`;
  s += [-1, 1].map((g) => `<path d="M${g * 5},${ty0 + 1} Q${g * 8},${ty0 + 12} ${g * 6.6},${ty0 + 26} L${g * 11.6},${ty0 + 26} Q${g * 12.4},${ty0 + 12} ${g * 11},${ty0 + 1} Z" fill="${C.towel}" ${ik(0.6)}/><path d="M${g * 6.8},${ty0 + 21} L${g * 11.8},${ty0 + 21}" stroke="${C.stripe}" stroke-width="1.2"/><path d="M${g * 7},${ty0 + 26} l0,1.4 M${g * 9},${ty0 + 26} l0,1.4 M${g * 11},${ty0 + 26} l0,1.4" stroke="${C.towelS}" stroke-width="0.5"/>`).join("");
  const arms = [];
  for (const g of [-1, 1]) {
    let A2 = [[g * 18, ty0 + 3], [g * 21, ty0 + 27], [g * 17, ty0 + 48]];
    if (seat) A2 = [[g * 18, ty0 + 3], [g * 22, ty0 + 28], [g * 10, ty0 + 52]];
    if (am > 0 && g === d) A2 = [[g * 18, ty0 + 3], [lerp(g * 22, g * 30, am), lerp(ty0 + 28, ty0 + 12, am)], [lerp(g * 10, g * 44, am), lerp(ty0 + 52, ty0 + 14, am)]];
    arms.push({ J: A2, g });
  }
  const drawArm = (a) => bones([{ p: a.J, w: 6, c: C.skin, sh: C.skinS }]) + bones([{ p: [a.J[0], a.J[1], [lerp(a.J[1][0], a.J[2][0], 0.3), lerp(a.J[1][1], a.J[2][1], 0.3)]], w: 9.4, c: C.shirt, lw: 1.1 }]) + `<path d="M${n(lerp(a.J[1][0], a.J[2][0], 0.3) - 4.6)},${n(lerp(a.J[1][1], a.J[2][1], 0.3))} l9.2,0" stroke="${C.shirtS}" stroke-width="1.6"/>` + handAt(a.J, 18, C, "open", { flip: a.g * d < 0 ? 1 : 0, curl: 0.6 });
  s = arms.filter((a) => a.g !== d).map(drawArm).join("") + s;
  const hy = -160 + oy;
  s += `<path d="M-3.8,${hy + 10} L-4,${ty0 - 2} L4,${ty0 - 2} L3.8,${hy + 10} Z" fill="${C.skinS}" ${ik(0.5)}/>`;
  s += G(tl(d * 0.6, hy, lean + d * 2), uncleHead({ ...st, v, fx: st.fx ?? d * 0.25 }, C));
  s += arms.filter((a) => a.g === d).map(drawArm).join("");
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)})`, s), face: { x: x + d * 0.6 * k, y: y + hy * k, r: 14 * k } };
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
  const skin = sil || PAL.skinH, skinS = sil || PAL.skinHS, lw = sil ? 0 : 0.28, ink = sil ? "none" : INK;
  let s = "";
  if (o.arm) s += `<path d="M0,-1.7 L${n(-o.arm)},-2.1 L${n(-o.arm)},2.1 L0,1.6 Z" fill="${skin}" stroke="${ink}" stroke-width="${lw}"/>` + (sil ? "" : `<path d="M${n(-o.arm * 0.9)},0.9 L-1,0.7" stroke="${skinS}" stroke-width="0.6" opacity="0.6"/>`);
  const fingers = [0, 1, 2, 3].map((i) => {
    const y0 = (-2.6 + i * 1.75) * fl, segs = [4.6, 4.1, 3.7, 3.1].map((l) => l * [0.94, 1.05, 1.0, 0.82][i]), out = [{ x: 9.4 + (i === 1 || i === 2 ? 0.4 : 0), y: y0 }];
    let a = (i - 1.5) * spread * 0.16 * fl;
    segs.forEach((L, j) => { a += curl * (j === 0 ? 0.15 : 0.42) * fl; const p = out[out.length - 1]; out.push({ x: p.x + Math.cos(a) * L, y: p.y + Math.sin(a) * L }); });
    return out;
  });
  const fw = (j) => 1.6 - j * 0.14;
  // fingers: tapered segments, knuckle swellings at every joint
  for (const f of fingers) {
    for (let j = 0; j < f.length - 1; j++) s += `<path d="M${pt(f[j])} L${pt(f[j + 1])}" stroke="${ink}" stroke-width="${n(fw(j) + lw * 2)}" stroke-linecap="round"/>`;
    if (!sil) for (let j = 1; j < f.length - 1; j++) s += `<circle cx="${n(f[j].x)}" cy="${n(f[j].y)}" r="${n(fw(j) * 0.6 + lw)}" fill="${ink}"/>`;
  }
  for (const f of fingers) {
    for (let j = 0; j < f.length - 1; j++) s += `<path d="M${pt(f[j])} L${pt(f[j + 1])}" stroke="${skin}" stroke-width="${n(fw(j))}" stroke-linecap="round"/>`;
    if (!sil) {
      for (let j = 1; j < f.length - 1; j++) { const p = f[j], q = f[j + 1], a = Math.atan2(q.y - p.y, q.x - p.x), nx = -Math.sin(a), ny = Math.cos(a), w2 = fw(j) * 0.4; s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(fw(j) * 0.6)}" fill="${skin}"/><path d="M${n(p.x + nx * w2 - Math.cos(a) * 0.2)},${n(p.y + ny * w2 - Math.sin(a) * 0.2)} q${n(Math.cos(a) * 0.4)},${n(Math.sin(a) * 0.4)} ${n(-nx * w2 * 2)},${n(-ny * w2 * 2)}" stroke="${skinS}" stroke-width="0.18" fill="none" opacity="0.6"/>`; }
      const e = f[f.length - 1], p = f[f.length - 2], a = Math.atan2(e.y - p.y, e.x - p.x);
      s += `<ellipse cx="${n(e.x - Math.cos(a) * 0.55)}" cy="${n(e.y - Math.sin(a) * 0.55)}" rx="0.75" ry="0.48" transform="rotate(${n(a / RAD)} ${n(e.x - Math.cos(a) * 0.55)} ${n(e.y - Math.sin(a) * 0.55)})" fill="${press ? "#f4f4f0" : PAL.nailH}" stroke="${INK}" stroke-width="0.15"/>`;
      if (press) s += `<circle cx="${n(e.x - Math.cos(a) * 1.3)}" cy="${n(e.y - Math.sin(a) * 1.3)}" r="0.7" fill="#ffffff" opacity="0.75"/>`;
    }
  }
  // the palm: narrow, long; tendons
  s += `<path d="M0,-2.2 C3,-3.2 7,-3.6 9.8,-3.2 C10.6,-1 10.6,2 9.8,${n(3.6 * fl)} C7,${n(4 * fl)} 3,${n(3 * fl)} 0,${n(2 * fl)} Z" fill="${skin}" stroke="${ink}" stroke-width="${lw}"/>`;
  if (!sil) s += [-1.8, 0, 1.8].map((v) => `<path d="M1.4,${n(v * 0.6 * fl)} L8.6,${n(v * 1.2 * fl)}" stroke="${skinS}" stroke-width="0.25" opacity="0.7"/>`).join("") + (press ? `<path d="M2,-1.4 Q6,-2.6 9,-1.6 Q9.6,1.4 8.4,2.6 Q5,3 2,1.6 Z" fill="#ffffff" opacity="0.45"/>` : "");
  // the thumb: also too long, three segments
  const th = [{ x: 2, y: 2.4 * fl }]; let ta = (55 - curl * 25) * RAD * fl;
  [3.6, 3.2, 2.6].forEach((L) => { const p = th[th.length - 1]; th.push({ x: p.x + Math.cos(ta) * L, y: p.y + Math.sin(ta) * L }); ta -= 0.35 * fl; });
  s += `<path d="M${th.map(pt).join(" L")}" stroke="${ink}" stroke-width="${n(1.7 + lw * 2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${th.map(pt).join(" L")}" stroke="${skin}" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return G(`${tl(x, y, o.rot ?? 90)} scale(${k.toFixed(4)})`, s);
}
// the full figure (far away, the board, the scale sheet). feet 0, hem -44, hips -122, shoulders -190, head centre -217, hat -228
export function hachi(x, y, k, st = {}) {
  const d = (st.dir ?? 1) < 0 ? -1 : 1, gl = clamp(st.glide || 0), t = st.t || 0, sw = Math.sin((st.sway ?? 0) * TAU) * 1.5, arm = clamp(st.arm || 0), nt = clamp(st.night || 0);
  const Wt = PAL.white, Ws = PAL.whiteS, Wd = PAL.whiteD, skin = PAL.skinH, skinS = PAL.skinHS, hair = PAL.hair, hairL = PAL.hairL;
  let s = "";
  if (nt > 0) s += `<ellipse cx="0" cy="-130" rx="70" ry="150" fill="url(#hshalo)" opacity="${op(nt * 0.7)}"/>`;
  s += `<ellipse cx="0" cy="0" rx="22" ry="3.4" fill="url(#hssoft)"/>`;
  // back hair: a long straight curtain to the waist
  s += `<path d="M-10,-224 C-14,-200 -15,-170 -13,-132 Q0,-126 13,-132 C15,-170 14,-200 10,-224 Z" fill="${hair}"/>`;
  s += locks({ x0: -12, x1: 12, y0: -222, len: 92, cnt: 24, seed: 31, t, sway: 0.4, col: hair, colL: hairL, w0: 5.4, w1: 1.4, spread: 0.18, wave: 0.35 });
  // legs + bare feet (pale, very thin)
  for (const g of [-1, 1]) {
    s += bones([{ p: [[g * 4.4, -50], [g * 4, -7]], w: 3.2, c: skin, sh: skinS, lw: 0.9 }]);
    s += `<path d="M${g * 4 - 1.8},-6 Q${g * 4 - 2},-1 ${g * 4 + d * 1},0 L${g * 4 + d * 8.6},-0.2 Q${g * 4 + d * 9.4},-1.6 ${g * 4 + d * 5},-3.4 Q${g * 4 + d * 2},-6.6 ${g * 4 + 1.6},-7 Z" fill="${skin}" ${ik(0.45)}/>`;
  }
  // the dress: bodice + a long A-line skirt to the shins, soft folds, the hem trails when she glides
  const hem = Array.from({ length: 11 }, (_, i) => { const u = i / 10, xx = lerp(-25, 25, u) - d * gl * 7 * (0.5 + u * 0.5) + sw * u, yy = -44 + Math.sin(u * 9 + t * 2) * 1.2 + jit(i * 3.7, 0.6) - gl * (u * d > 0 ? 3 : 0); return { x: xx, y: yy }; });
  const skirt = `M-8,-142 C-12,-110 -20,-80 ${pt(hem[0])} ${hem.slice(1).map((p, i) => `Q${n((hem[i].x + p.x) / 2)},${n(Math.max(hem[i].y, p.y) + 2)} ${pt(p)}`).join(" ")} C20,-80 12,-110 8,-142 Z`;
  s += `<path d="${skirt}" fill="${Wt}" ${ik(0.7)}/>`;
  s += [-16, -9, -3, 4, 10, 17].map((hx2, i) => `<path d="M${n(hx2 * 0.3)},-138 C${n(hx2 * 0.6)},-110 ${n(hx2 * 0.9 - d * gl * 3)},-80 ${n(hx2 * 1.1 - d * gl * 5)},-48" stroke="${i % 2 ? Ws : Wd}" stroke-width="${i % 2 ? 1.6 : 0.6}" fill="none" opacity="0.7"/>`).join("");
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
  const fid = uid("hf"), face = headPath(0, -217, 7.8, 10.6, 0, 1);
  s += `<path d="${face}" fill="${skin}" ${ik(0.5)}/><clipPath id="${fid}"><path d="${face}"/></clipPath>`;
  const chin = clamp(st.chin || 0);
  s += `<g clip-path="url(#${fid})"><rect x="-10" y="-232" width="20" height="30" fill="#14161e" opacity="${op(0.88 - chin * 0.3)}"/><rect x="-10" y="-232" width="20" height="${n(24 - chin * 8)}" fill="url(#hsbrim)"/>${chin > 0 ? `<path d="M-2,-210.2 Q0,-209.2 2,-210.2 Q0,-208.4 -2,-210.2 Z" fill="#6e5058" opacity="${op(chin)}"/>` : ""}</g>`;
  s += locks({ x0: -9.2, x1: -4.2, y0: -224, len: 54, cnt: 7, seed: 41, t, sway: 0.3, col: hair, colL: hairL, w0: 3.4, w1: 1.2, lean: -0.04, wave: 0.2 });
  s += locks({ x0: 4.2, x1: 9.2, y0: -224, len: 54, cnt: 7, seed: 47, t, sway: 0.3, col: hair, colL: hairL, w0: 3.4, w1: 1.2, lean: 0.04, wave: 0.2 });
  s += hat(0, -223, 36, { pitch: st.pitch ?? 0.05, tilt: d * 3, t, shade: 1 });
  const body = gl ? `rotate(${n(d * gl * 3)})` : "";
  return { svg: G(`${tl(x, y)} scale(${k.toFixed(4)}) ${body}`, s), face: { x, y: y - 217 * k, r: 12 * k }, hat: { x, y: y - 223 * k, w: 36 * k } };
}
// her shadow, frontal, one flat colour, in cm (feet 0). The neck kinks sideways (bend) so the head and the hat fit under
// the top of the frame; the hair hangs straight down from the tilted head.
export function hachiShadow(o = {}) {
  const b = clamp(o.bend ?? 1), le = clamp(o.lean || 0), sd = o.side ?? 1, col = o.col || "#2a1a10", t = o.t || 0;
  let s = "";
  // legs, skirt, bodice
  s += `<path d="M-5.6,-46 L-5,0 L-2.6,0 L-3,-46 Z M3,-46 L2.6,0 L5,0 L5.6,-46 Z" fill="${col}"/>`;
  s += `<path d="M-5.6,1 Q-7,-2 -2,-2 L-2,1 Z M5.6,1 Q7,-2 2,-2 L2,1 Z" fill="${col}"/>`;
  s += `<path d="M-8.6,-142 C-13,-110 -21,-80 -26,-44 Q-12,-40 0,-43 Q12,-40 26,-44 C21,-80 13,-110 8.6,-142 Z" fill="${col}"/>`;
  const sh = b * 6 * sd; // the shoulder on the bend side lifts
  s += `<path d="M-15,${n(-188 - (sd < 0 ? sh * -1 : 0) * 0)} L${-15},${n(-188 + sh * 0.6)} Q0,-192 15,${n(-188 - sh * 0.6)} L11,-160 L8.6,-142 L-8.6,-142 L-11,-160 Z" fill="${col}"/>`;
  // arms hanging, too long, fingers to the knees; the arm on the lean side reaches a little toward the gap
  for (const g of [-1, 1]) {
    const reach = g === sd ? le : 0, A2 = [[g * 14, -186 + (g === sd ? -sh * 0.6 : sh * 0.6)], [g * (19 + reach * 6), -142], [g * (18 + reach * 14), -98 + reach * 6]];
    s += `<path d="M${J(A2)}" stroke="${col}" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const a = Math.atan2(A2[2][1] - A2[1][1], A2[2][0] - A2[1][0]) / RAD;
    s += hachiHand(A2[2][0], A2[2][1], 1, { rot: a, curl: 0.3 + reach * 0.2, spread: 0.25, sil: col, flip: g < 0 ? 1 : 0 });
  }
  // neck + head + hat, kinked sideways around the neck base
  const ang = sd * b * 96, nk = { x: 0, y: -190 };
  const R = (p) => { const c = Math.cos(ang * RAD), si = Math.sin(ang * RAD); return { x: nk.x + p.x * c - p.y * si, y: nk.y + p.x * si + p.y * c }; };
  const hc = R({ x: 0, y: -24 });
  s += G(`translate(0,-190) rotate(${n(ang)})`, `<path d="M-3,2 L-3,-15 L3,-15 L3,2 Z" fill="${col}"/><ellipse cx="0" cy="-26" rx="7.8" ry="10.6" fill="${col}"/>` +
    `<ellipse cx="0" cy="-35" rx="36" ry="3.4" fill="${col}"/><path d="M-15,-36 C-15.6,-44 -11,-50 0,-50 C11,-50 15.6,-44 15,-36 Z" fill="${col}"/>`);
  // the hair hangs straight down from the tilted head (gravity), a long black curtain
  for (let i = 0; i < 14; i++) {
    const u = i / 13, base = R({ x: lerp(-8, 8, u), y: -30 + Math.abs(u - 0.5) * 6 }), L = 62 + hash(i * 3.3) * 22, swy = Math.sin(t * 0.8 + i) * 1.5;
    s += `<path d="M${n(base.x - 1.4)},${n(base.y)} Q${n(base.x - 0.6 + swy)},${n(base.y + L * 0.5)} ${n(base.x + swy * 1.4)},${n(base.y + L)} Q${n(base.x + 0.9 + swy)},${n(base.y + L * 0.5)} ${n(base.x + 1.4)},${n(base.y)} Z" fill="${col}"/>`;
  }
  return { svg: G(`rotate(${n(sd * le * 5)})`, s), head: hc };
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
  const p = tone("#efe5c8", night * 0.8), ink2 = tone("#1c1614", night * 0.3), red = tone("#c23a2e", night * 0.7);
  let s = rect(-w / 2, -h / 2, w, h, p, ik(Math.max(0.5, w * 0.02))) + rect(-w / 2 + w * 0.08, -h / 2 + w * 0.08, w * 0.84, h - w * 0.16, "none", `stroke="${red}" stroke-width="${n(w * 0.025)}"`);
  s += `<path d="M${n(-w * 0.12)},${n(-h * 0.38)} C${n(w * 0.18)},${n(-h * 0.3)} ${n(-w * 0.2)},${n(-h * 0.16)} ${n(w * 0.1)},${n(-h * 0.04)} C${n(w * 0.3)},${n(h * 0.06)} ${n(-w * 0.26)},${n(h * 0.14)} ${n(w * 0.02)},${n(h * 0.3)}" stroke="${ink2}" stroke-width="${n(w * 0.12)}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(-w * 0.28)},${n(-h * 0.2)} q${n(w * 0.12)},${n(h * 0.03)} ${n(w * 0.16)},${n(h * 0.1)} M${n(w * 0.18)},${n(-h * 0.26)} l${n(w * 0.06)},${n(h * 0.06)} M${n(w * 0.2)},${n(h * 0.1)} q${n(-w * 0.04)},${n(h * 0.06)} ${n(-w * 0.14)},${n(h * 0.08)}" stroke="${ink2}" stroke-width="${n(w * 0.06)}" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="${n(jit(seed, w * 0.05))}" cy="${n(h * 0.38)}" r="${n(w * 0.16)}" fill="${red}" opacity="0.85"/><path d="M${n(-w * 0.07)},${n(h * 0.36)} q${n(w * 0.07)},${n(-w * 0.08)} ${n(w * 0.12)},${n(w * 0.02)}" stroke="${p}" stroke-width="${n(w * 0.025)}" fill="none"/>`;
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
  s += `<g clip-path="url(#${id})">${o.inner || ""}${Array.from({ length: rows }, (_, i) => `<path d="M${n(px)},${n(py + (i + 1) * ph / (rows + 1) + 1.5)} L${n(px + pw)},${n(py + (i + 1) * ph / (rows + 1) + 1.5)}" stroke="${o.seam || "#000"}" stroke-width="${n(bw * 0.25)}" opacity="0.12"/>`).join("")}</g>`;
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
  return s;
}
const TAT = (night, dawn = 0) => { const f = (c) => tint(tone(c, night), "#ffd8b8", dawn * 0.3); return { tatami: f(PAL.tatami), tatamiS: f(PAL.tatamiS), heri: f(PAL.heri) }; };

// her head seen over a hedge/rail: a rounded dark crown of hair under the brim down to the cover line (yc), a few long
// strands spilling over the leaves. (x, by) = brim centre, s = px per metre
function herHead(x, by, yc, s, t, seed, leaves = 1) {
  // under the brim: the face lost in its own shade, framed by two straight black curtains of hair that sink into the hedge
  const w = 0.15 * s, h = yc - by, ext = s * 0.08, sw = Math.sin(t * 0.7) * s * 0.004;
  let o = `<path d="M${n(x - w * 1.25)},${n(by + 1)} C${n(x - w * 1.3)},${n(by + h * 0.5)} ${n(x - w * 1.4 + sw)},${n(yc)} ${n(x - w * 1.5 + sw)},${n(yc + ext)} L${n(x + w * 1.5 + sw)},${n(yc + ext)} C${n(x + w * 1.4 + sw)},${n(yc)} ${n(x + w * 1.3)},${n(by + h * 0.5)} ${n(x + w * 1.25)},${n(by + 1)} Z" fill="${PAL.hair}"/>`;
  o += `<path d="M${n(x - w * 0.62)},${n(by + 1)} C${n(x - w * 0.66)},${n(by + h * 0.6)} ${n(x - w * 0.5)},${n(yc + ext * 0.6)} ${n(x)},${n(yc + ext * 0.7)} C${n(x + w * 0.5)},${n(yc + ext * 0.6)} ${n(x + w * 0.66)},${n(by + h * 0.6)} ${n(x + w * 0.62)},${n(by + 1)} Z" fill="#1d2029"/>`;
  o += [-1, 1].map((g) => `<path d="M${n(x + g * w * 0.66)},${n(by + 2)} C${n(x + g * w * 0.7)},${n(by + h * 0.6)} ${n(x + g * w * 0.62)},${n(yc)} ${n(x + g * w * 0.5)},${n(yc + ext)}" stroke="${PAL.hairL}" stroke-width="${n(Math.max(1, s * 0.006))}" fill="none" opacity="0.6"/>`).join("");
  if (leaves) o += [-1.2, -0.6, 0, 0.6, 1.2].map((u, i) => spiky(x + u * w * 1.3, yc + s * 0.03, s * 0.07, seed + i * 7, PAL.cedarM, "", 9, 0.6) + spiky(x + u * w * 1.3 - s * 0.02, yc + s * 0.01, s * 0.035, seed + i * 7 + 3, PAL.cedarL, "", 7, 0.6)).join("");
  return o;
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
export const WIN = { open: { x0: 250, y0: 150, x1: 1110, y1: 1330 }, hedgeTop: 560, hedgeBot: 1000, hatY: 506, kenta: { x: 560, y: 930, k: 14 } };
export function window(t = 0, o = {}) {
  const night = clamp(o.night || 0), glide = clamp(o.glide ?? 0.45), fing = clamp(o.fingers ?? 1), grip = clamp(o.grip ?? 1), push = clamp(o.push || 0);
  const O = WIN.open, hatX = lerp(340, 990, glide), K = WIN.kenta;
  const cam = { x: lerp(540, lerp(hatX, 620, 0.35), push), y: lerp(830, 640, push), z: lerp(1, 1.9, push) };
  const clipId = uid("wo");
  let out = `<clipPath id="${clipId}"><rect x="${O.x0}" y="${O.y0}" width="${O.x1 - O.x0}" height="${O.y1 - O.y0}"/></clipPath><g clip-path="url(#${clipId})">`;
  // sky, clouds, mountains
  out += night > 0.5 ? rect(O.x0, O.y0, 900, 900, "url(#hsskyN)") : rect(O.x0, O.y0, 900, 900, "url(#hsskyD)");
  out += cloud(900, 300, 420, 3, { tower: 1, c: tone("#e4e9ea", night), sh: tone("#b2c2d0", night), hi: tone("#eef0ea", night) }) + cloud(470, 250, 220, 9, { c: tone("#e4e9ea", night), sh: tone("#b2c2d0", night), hi: tone("#eef0ea", night) });
  out += ridge(O.x0, O.x1, 520, 140, 4, tone(PAL.mtn[0], night), 700) + ridge(O.x0, O.x1, 575, 90, 8, tone(PAL.mtn[1], night), 700) + ridge(O.x0, O.x1, 610, 60, 12, tone(PAL.mtn[2], night), 700) + spires(O.x0, O.x1, 610, 60, 12, tone(PAL.mtn[3], night), 26, 12);
  out += glow(330, 260, 520, 360, "hssky", 1 - night);
  // tall cedars + a pole and wires behind the hedge
  out += cedarTree(330, 640, 560, 11, {}, night) + cedarTree(1060, 640, 470, 17, {}, night) + cedarTree(1150, 640, 520, 23, {}, night);
  out += pole(720, 640, 46, night, 1);
  out += [0, 1, 2].map((i) => `<path d="M${O.x0},${330 + i * 18} Q480,${372 + i * 16} 720,${n(640 - 9 * 46 + 18 + i * 4)} Q900,${380 + i * 18} ${O.x1},${352 + i * 20}" stroke="${tone("#2a2a30", night)}" stroke-width="1.6" fill="none"/>`).join("");
  // HER: the hat glides along the top of the hedge; a dark sliver of hair under the brim (the face stays in shadow)
  const s7 = 210, hy = WIN.hatY;
  // the hedge, then her head above it: a rounded dark crown of hair under the brim, strands falling over the leaves
  out += hedgeFace(O.x0 - 40, O.x1 + 40, WIN.hedgeTop, WIN.hedgeBot, { night, r: 36, seed: 7 });
  out += herHead(hatX, hy, WIN.hedgeTop + 4, s7, t, 61);
  out += hat(hatX, hy, 0.36 * s7, { pitch: 0.14, tilt: -3 + Math.sin(t * 1.3) * 1.5, t, shade: 1, glow: night * 0.8 });
  if (fing > 0.02) out += hachiHand(hatX + 0.52 * s7, WIN.hedgeTop - 8 + (1 - fing) * 36, 3.0, { rot: 62 + fing * 18, curl: 0.35 + fing * 0.6, spread: 0.25, arm: 14 });
  const gr = tone("#7ea457", night), grS = tone("#5c8a44", night);
  out += rect(O.x0, WIN.hedgeBot, 900, O.y1 - WIN.hedgeBot, gr) + `<path d="M${O.x0},${WIN.hedgeBot} L${O.x1},${WIN.hedgeBot} L${O.x1},${WIN.hedgeBot + 40} L${O.x0},${WIN.hedgeBot + 30} Z" fill="${tone("#3d5e32", night)}" opacity="0.8"/>`;
  out += `<path d="M${O.x0},1150 Q600,1090 ${O.x1},1130 L${O.x1},1230 Q620,1200 ${O.x0},1260 Z" fill="${tone("#c9bfa6", night)}"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${n(O.x0 + hash(i * 3.3) * 860)}" cy="${n(1120 + hash(i * 5.1) * 110)}" r="${n(1.5 + hash(i) * 2)}" fill="${tone("#a69c86", night)}" opacity="0.7"/>`).join("");
  out += [[430, 1110, 46], [610, 1160, 52], [800, 1120, 44]].map(([sx, sy, r], i) => `<ellipse cx="${sx}" cy="${sy}" rx="${r}" ry="${n(r * 0.36)}" fill="${tone("#8f8c84", night)}" ${ik(1.2)}/><ellipse cx="${sx - 6}" cy="${sy - 4}" rx="${n(r * 0.7)}" ry="${n(r * 0.2)}" fill="${tone("#aaa79e", night)}"/>`).join("");
  out += hydrangea(420, 990, 60, 3, night) + hydrangea(840, 995, 54, 7, night) + toro(1030, 1060, 300, night);
  out += grassTufts(Array.from({ length: 18 }, (_, i) => ({ x: O.x0 + i * 50 + jit(i, 14), y: 1310 + jit(i * 3, 8) })), 40, grS, gr, 3);
  out += `</g>`;
  // the room around the window (in shade): earth plaster, dark posts, the slid-open glass panel, a rolled blind, the chime
  const wall = tone("#6e5639", night), wallS = tone("#5a452c", night), post = tone("#2e2117", night), postL = tone("#4a3626", night);
  out += `<path d="M-200,-200 L1300,-200 L1300,2200 L-200,2200 Z M${O.x0},${O.y0} L${O.x0},${O.y1} L${O.x1},${O.y1} L${O.x1},${O.y0} Z" fill="${wall}" fill-rule="evenodd"/>`;
  out += Array.from({ length: 30 }, (_, i) => `<circle cx="${n(hash(i * 2.1) * 250)}" cy="${n(hash(i * 4.7) * 1920)}" r="${n(1 + hash(i) * 2)}" fill="${wallS}" opacity="0.7"/>`).join("");
  out += rect(O.x0 - 40, -300, 40, 2300, post) + rect(O.x0 - 34, -300, 8, 2300, postL) + rect(0, O.y0 - 46, 1080, 46, post) + rect(0, O.y0 - 40, 1080, 6, postL);
  out += rect(O.x0 - 40, O.y1, 900, 56, tone("#5c4230", night), ik(2)) + rect(O.x0 - 40, O.y1, 900, 10, tone("#7a5a40", night));
  // the glass panel slid to the left: wood frame, four panes, sky reflections
  const gx = O.x0, gw = 300;
  out += `<g opacity="0.95">${rect(gx, O.y0, gw, O.y1 - O.y0, tone("#9fc0d0", night), `opacity="0.25"`)}${rect(gx, O.y0, gw, O.y1 - O.y0, "none", `stroke="${tone("#6a4c34", night)}" stroke-width="18"`)}<path d="M${gx},${(O.y0 + O.y1) / 2} L${gx + gw},${(O.y0 + O.y1) / 2}" stroke="${tone("#6a4c34", night)}" stroke-width="12"/>${[0, 1, 2].map((i) => `<path d="M${gx + 30 + i * 70},${O.y0 + 40} l120,260" stroke="#ffffff" stroke-width="${10 - i * 3}" opacity="0.18"/>`).join("")}</g>`;
  out += rect(O.x0, O.y0, O.x1 - O.x0, 48, tone("#b8945c", night), ik(1.5)) + Array.from({ length: 16 }, (_, i) => `<path d="M${O.x0},${O.y0 + 6 + i * 2.6} L${O.x1},${O.y0 + 6 + i * 2.6}" stroke="${tone("#8a6a3a", night)}" stroke-width="0.8"/>`).join("") + [420, 900].map((cx2) => `<path d="M${cx2},${O.y0 - 4} L${cx2},${O.y0 + 64}" stroke="${tone("#8a3a2a", night)}" stroke-width="3"/>`).join("");
  out += furin(930, O.y0 + 48, 900, t, night);
  // the sill: the cicada cage (green slats, a real brown cicada with clear veined wings), a fan
  const cg = { x: 920, y: O.y1 - 4 };
  out += `<rect x="${cg.x - 52}" y="${cg.y - 110}" width="104" height="110" rx="8" fill="${tone("#5aa846", night)}" ${ik(2)}/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${cg.x - 44 + i * 11},${cg.y - 96} L${cg.x - 44 + i * 11},${cg.y - 8}" stroke="${tone("#3b8030", night)}" stroke-width="3"/>`).join("") + `<rect x="${cg.x - 58}" y="${cg.y - 122}" width="116" height="20" rx="6" fill="${tone("#3b8030", night)}" ${ik(2)}/>`;
  out += G(tl(cg.x - 6, cg.y - 56, -20), `<path d="M-18,0 Q-14,-10 0,-10 Q16,-8 20,0 Q16,8 0,9 Q-14,8 -18,0 Z" fill="${tone("#4a3622", night)}" ${ik(1.4)}/><ellipse cx="-14" cy="0" rx="6" ry="7" fill="${tone("#2e2418", night)}" ${ik(1)}/><circle cx="-17" cy="-5" r="2" fill="${tone("#8a6a4a", night)}"/><circle cx="-17" cy="5" r="2" fill="${tone("#8a6a4a", night)}"/><path d="M-6,-6 Q18,-22 40,-10 Q22,-2 -4,-2 Z M-6,6 Q18,22 40,10 Q22,2 -4,2 Z" fill="${tone("#dfeef2", night)}" opacity="0.55" ${ik(1)}/><path d="M0,-5 L36,-11 M8,-6 L30,-16 M0,5 L36,11 M8,6 L30,16" stroke="${tone("#5a4a3a", night)}" stroke-width="0.9" opacity="0.7"/>`);
  // GRANDMA (left, half in frame): her head bowed, eyes squeezed shut; her arm reaches to Kenta's eyes
  const B = T(BAA, night);
  out += `<path d="M-60,1060 Q60,980 230,1010 Q330,1060 360,1300 L360,2000 L-60,2000 Z" fill="${B.top}" ${ik(2.4)}/><path d="M-60,1080 Q40,1020 120,1012 L190,1240 L120,1260 Q20,1180 -60,1200 Z" fill="${B.topS}" opacity="0.4"/><path d="M110,1012 L230,1380" stroke="${B.topL}" stroke-width="16" fill="none"/><path d="M110,1012 L230,1380" stroke="${INK}" stroke-width="2" fill="none"/>`;
  out += `<path d="M200,1330 Q290,1310 350,1360 L370,2000 L190,2000 Z" fill="${B.apron}" ${ik(2.4)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${215 + i * 28},1340 L${225 + i * 28},2000" stroke="${B.apronC}" stroke-width="2" opacity="0.6"/>`).join("") + `<path d="M200,1335 Q270,1318 345,1356" stroke="${B.apronS}" stroke-width="10" fill="none"/>`;
  out += G(`${tl(60, 790, 16)} scale(14)`, grandmaHead({ fx: 0.85, squeeze: 1, worry: 1 }, B));
  // KENTA: shoulders + profile head facing the window, chin up a little
  const C = T(KENTA, night);
  out += `<path d="M330,1920 L350,1360 Q370,1190 500,1130 L650,1112 Q780,1140 830,1260 L880,1920 Z" fill="${C.shirt}" ${ik(2.6)}/><path d="M660,1120 Q790,1150 830,1270 L875,1920 L760,1920 Q740,1450 660,1120 Z" fill="${C.shirtS}" opacity="0.55"/><path d="M470,1136 Q560,1170 660,1116" stroke="${C.shirtS}" stroke-width="18" fill="none"/><path d="M380,1300 Q420,1500 400,1700" stroke="${C.shirtS}" stroke-width="5" fill="none" opacity="0.6"/>`;
  out += G(`${tl(K.x, K.y, -8)} scale(${K.k})`, kentaProfile({ covered: 1 }, C));
  // Grandma's forearm + hand pressed over his eyes (sleeve ends mid-forearm). grip: the hand comes up and presses
  const hp = (p) => ({ x: K.x + p.x * K.k, y: K.y + p.y * K.k });
  const dropY = (1 - grip) * 5, wrist = hp({ x: -1.2, y: 5 + dropY });
  out += bones([{ p: [[230, 1290], [wrist.x, wrist.y]], w: 52, c: B.skin, sh: B.skinS, lw: 5 }]);
  out += sleeve([150, 1330], [lerp(230, wrist.x, 0.4), lerp(1290, wrist.y, 0.4)], 110, 88, B.top, 5, B.topS);
  out += G(`${tl(K.x, K.y, -8)} scale(${K.k}) translate(0,${n(dropY)})`, coverHand(B, grip));
  // window light on the faces (soft), a dark floor edge
  out += glow(760, 880, 300, 260, "hswarm", 0.25 * (1 - night * 0.6)) + rect(-200, 1500, 1500, 520, "url(#hsdark)");
  return { svg: frame(cam, out), faces: [camPt(cam, { x: K.x + 4 * K.k, y: K.y, r: 11 * K.k }), camPt(cam, { x: 60, y: 790, r: 9 * 14 })], hat: camPt(cam, { x: hatX, y: hy, r: 0.36 * s7 }) };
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
  // the lane: dirt, ruts, a grass middle strip, a concrete gutter on the right
  const lane = Pq(P, [[Hd.X, 0, 1], [2.1, 0, 1], [2.1, 0, 90], [Hd.X, 0, 90]]);
  s += poly(lane, "#c8b388") + poly(Pq(P, [[-0.15, 0, 1], [0.15, 0, 1], [0.15, 0, 90], [-0.15, 0, 90]]), "#8ea65a");
  s += [-0.8, 0.8].map((X) => poly(Pq(P, [[X - 0.22, 0, 1], [X + 0.22, 0, 1], [X + 0.22, 0, 90], [X - 0.22, 0, 90]]), "#b39d72")).join("");
  s += poly(Pq(P, [[2.1, 0, 1], [2.4, 0, 1], [2.4, 0, 90], [2.1, 0, 90]]), "#a8a49a") + poly(Pq(P, [[2.15, -0.02, 1], [2.35, -0.02, 1], [2.35, -0.02, 90], [2.15, -0.02, 90]]), "#6a7a70");
  for (let i = 0; i < 70; i++) { const p = P(lerp(-1.6, 2, hash(i * 3.1)), 0, 1.2 + hash(i * 7.7) ** 2 * 30); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.03)}" ry="${n(p.s * 0.014)}" fill="#8f7c5a" opacity="0.7"/>`; }
  for (let zi = 0; zi < 7; zi++) { const Z = 4 + zi * 9, b = P(4.2, -0.3, Z); s += pole(b.x, b.y, b.s, 0, zi === 1); }
  const wireY = (Z, i) => { const p = P(4.2, 8.6 - i * 0.18, Z); return p; };
  s += [0, 1, 2].map((i) => `<path d="M${Array.from({ length: 7 }, (_, zi) => pt(wireY(4 + zi * 9, i))).join(" L")}" stroke="#2a2a30" stroke-width="1.4" fill="none"/>`).join("");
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
  s += herHead(ph.x, brimY, topAt + 3, ph.s, t, 71);
  s += hat(ph.x, brimY, 0.36 * ph.s, { pitch: 0.18, tilt: -4 + Math.sin(t * 1.2) * 1.5, t, shade: 1 });
  s += hachiHand(ph.x + 0.45 * ph.s, topAt + 0.04 * ph.s, ph.s / 100 * 1.05, { rot: 70, curl: 0.95, spread: 0.2, arm: 12 });
  // Grandpa far down the lane (the hedge towers over him), Kenta near with the net, looking up
  const pg = P(-1.15, 0, 13), gp = grandpa(pg.x, pg.y, pg.s / 100, { dir: -1, feet: "geta", ...(o.grandpa || {}) });
  const pk = P(0.45, 0, 2.4), kt = kenta(pk.x, pk.y, pk.s / 100, { net: 1, cage: 1, lookUp: 1, dir: -1, ...(o.kenta || {}) });
  s += gp.svg + grassTufts(Array.from({ length: 30 }, (_, i) => { const p = P(Hd.X + 0.1, 0, 1.4 + i * 0.5); return { x: p.x + 6, y: p.y }; }), 40, "#5c8a44", "#7ea457", 9) + kt.svg;
  const cam = o.cam || (o.camName === "hat" ? { x: ph.x + 40, y: brimY + 40, z: 2.4 } : Hd.cam.wide);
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
  s += [0, 1, 2].map((k) => `<path d="M${Array.from({ length: 14 }, (_, i) => pt(P((i - 6) * 30 + 5, 8.6 - k * 0.18, 44))).join(" L")}" stroke="#2a2a30" stroke-width="1" fill="none"/>`).join("");
  // the farmhouse in its hedge, cedars behind, a little shrine gate by a grove
  { const b = P(-26, 0, 75); for (const [dx, h, sd] of [[-14, 28, 3], [-9, 34, 5], [16, 30, 7], [20, 24, 9], [-2, 26, 11]]) { const c = P(-26 + dx, 0, 85); s += cedarTree(c.x, c.y, h * c.s, sd); } s += minka(b.x, b.y, b.s, 0, { kura: 1 }); const h1 = P(-40, 0, 70), h2 = P(-10, 0, 70); s += hedgeFace(h1.x, h2.x, h1.y - 2 * h1.s, h1.y, { r: 9, seed: 41 }); }
  { const g = P(30, 0, 110), sc = g.s; s += [-1, 1].map((k) => rect(g.x + k * 1.2 * sc - 0.12 * sc, g.y - 3 * sc, 0.24 * sc, 3 * sc, PAL.red)).join("") + rect(g.x - 1.8 * sc, g.y - 3.2 * sc, 3.6 * sc, 0.3 * sc, "#2a2422") + rect(g.x - 1.5 * sc, g.y - 2.6 * sc, 3 * sc, 0.2 * sc, PAL.red); for (const dx of [-6, -3, 3, 7, 10]) { const c = P(30 + dx, 0, 118); s += cedarTree(c.x, c.y, 22 * c.s, dx + 40); } }
  // HER, full height, far away in the paddies (only she is white)
  let hf = { svg: "", face: null };
  if (her > 0) { const p = P(10, 0, 46); hf = hachi(p.x, p.y, p.s / 100, { t, night: 0 }); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y - 120 * p.s / 100)}" rx="${n(80 * p.s / 100)}" ry="${n(150 * p.s / 100)}" fill="url(#hshalo)" opacity="0.6"/>` + hf.svg + riceField(P, 9.2, 10.8, 45.7, 46.3, 999, 0, { y: 0 }); }
  // the near levee with grass
  s += poly(Pq(P, [[-30, 0.1, 5], [30, 0.1, 5], [30, 0.1, 6.2], [-30, 0.1, 6.2]]), "#a8a070") + grassTufts(Array.from({ length: 26 }, (_, i) => ({ x: i * 44 - 20 + jit(i, 10), y: 1920 + jit(i * 3, 20) - 30 })), 80, "#5c8a44", "#8fae5a", 17);
  s += glow(800, 300, 700, 420, "hssky", 1);
  const cam = o.cam || { x: 540, y: 960, z: 1 };
  return { svg: frame(cam, s), faces: [], her: hf.face ? camPt(cam, hf.face) : null };
}

// ---------------------------------------------------------------- SET: the living room open to the veranda; the tea cup falls
export const ENGAWA = { f: 1000, cx: 540, hy: 900, eye: 1.0, gp: [-0.45, 2.6], cam: { wide: { x: 540, y: 1000, z: 1 } } };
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
  // fusuma on the left wall: a painted pine branch, no writing
  { const q = Pq(P, [[-1.79, 1.76, 3.9], [-1.79, 1.76, 2.2], [-1.79, 0, 2.2], [-1.79, 0, 3.9]]); s += poly(q, tn("#e6d8b4"), ik(2)) + `<path d="M${pt(q[0])} L${pt(q[3])}" stroke="${tn("#3a2a1e")}" stroke-width="6"/>`; const m = (u, v) => ({ x: lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), y: lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v) }); s += `<path d="M${pt(m(0.1, 0.35))} Q${pt(m(0.4, 0.25))} ${pt(m(0.8, 0.4))}" stroke="${tn("#4a3a2a")}" stroke-width="7" fill="none"/>` + [0.3, 0.55, 0.78].map((u, i) => cut(m(u, 0.3).x, m(u, 0.3).y - 10, 40 - i * 6, 18, 70 + i, tn("#4f7a4a"), `opacity="0.85"`)).join("") + `<circle cx="${n(m(0.75, 0.15).x)}" cy="${n(m(0.75, 0.15).y)}" r="18" fill="${tn("#d8664a")}" opacity="0.6"/>`; }
  // floor tatami
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += tatami(P, -1.8 + i * 0.9, -0.9 + i * 0.9, 0.8 + j * 1.7, 2.5 + j * 1.7, "z", C2, i * 5 + j);
  // electric fan (left), the low table with a teapot + watermelon
  { const b = P(-1.35, 0, 3.0), k = b.s / 100; s += G(`${tl(b.x, b.y)} scale(${k.toFixed(4)})`, `<ellipse cx="0" cy="-3" rx="16" ry="5" fill="${tn("#9cc4c8")}" ${ik(0.8)}/><path d="M-2,-4 L-2,-50 L2,-50 L2,-4 Z" fill="${tn("#b8d4d6")}" ${ik(0.6)}/><circle cx="0" cy="-64" r="18" fill="${tn("#a6ccd0")}" opacity="0.6" ${ik(0.9)}/>${[0, 1, 2].map((i) => `<ellipse cx="${n(Math.cos(i * 2.1 + t * 20) * 9)}" cy="${n(-64 + Math.sin(i * 2.1 + t * 20) * 9)}" rx="9" ry="5" transform="rotate(${n(i * 120 + t * 1146)} ${n(Math.cos(i * 2.1 + t * 20) * 9)} ${n(-64 + Math.sin(i * 2.1 + t * 20) * 9)})" fill="${tn("#e8f2f2")}" opacity="0.8"/>`).join("")}${Array.from({ length: 8 }, (_, i) => `<path d="M0,-64 L${n(Math.cos(i * 0.785) * 18)},${n(-64 + Math.sin(i * 0.785) * 18)}" stroke="${tn("#6a9aa0")}" stroke-width="0.6"/>`).join("")}<circle cx="0" cy="-64" r="3" fill="${tn("#6a9aa0")}"/>`); }
  const tb = P(0.42, 0.33, 2.35), tk = tb.s / 100;
  s += `<path d="M${n(tb.x - 30 * tk)},${n(tb.y)} L${n(tb.x - 26 * tk)},${n(P(0.42, 0, 2.35).y)} M${n(tb.x + 30 * tk)},${n(tb.y)} L${n(tb.x + 26 * tk)},${n(P(0.42, 0, 2.35).y)}" stroke="${tn("#3a2418")}" stroke-width="${n(5 * tk)}"/><ellipse cx="${n(tb.x)}" cy="${n(tb.y)}" rx="${n(48 * tk)}" ry="${n(14 * tk)}" fill="${tn("#5a3a22")}" ${ik(2)}/><ellipse cx="${n(tb.x)}" cy="${n(tb.y - 3 * tk)}" rx="${n(46 * tk)}" ry="${n(12 * tk)}" fill="${tn("#6e4a2c")}"/>`;
  s += G(`${tl(tb.x + 20 * tk, tb.y - 3 * tk)} scale(${tk.toFixed(4)})`, `<ellipse cx="0" cy="-1" rx="12" ry="3.4" fill="${tn("#e8e2d4")}" ${ik(0.5)}/>${[-6, 0, 6].map((dx, i) => `<path d="M${dx - 4},-1 L${dx},-9 L${dx + 4},-1 Z" fill="${tn("#e2484a")}" ${ik(0.4)}/><path d="M${dx - 4},-1 L${dx + 4},-1" stroke="${tn("#3f7a3a")}" stroke-width="1.4"/><circle cx="${dx - 1}" cy="-4" r="0.4" fill="#1a1010"/><circle cx="${dx + 1}" cy="-5" r="0.4" fill="#1a1010"/>`).join("")}`);
  s += G(`${tl(tb.x - 16 * tk, tb.y - 3 * tk)} scale(${tk.toFixed(4)})`, `<path d="M-6,0 Q-8,-9 0,-10 Q8,-9 6,0 Z" fill="${tn("#5e6a5c")}" ${ik(0.5)}/><path d="M-3,-10 Q0,-13 3,-10" fill="${tn("#4a5448")}" ${ik(0.4)}/><path d="M6,-6 q5,-1 6,-5" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M6,-6 q5,-1 6,-5" stroke="${tn("#5e6a5c")}" stroke-width="1.1" fill="none"/><path d="M-5,-8 Q0,-16 5,-8" stroke="${tn("#3a2418")}" stroke-width="0.8" fill="none"/>`);
  // Grandpa (sitting, the cup), Kenta telling
  const gb = P(E.gp[0], 0, E.gp[1]), gk = gb.s / 100, gst = { sit: 1, dir: 1, mood: fall > 0.05 ? "scared" : "calm", ...(o.grandpa || {}) };
  const gpd = grandpa(gb.x, gb.y, gk, { ...gst, cup: fall > 0 ? 0 : 1 });
  let kt = null;
  if (o.kenta !== null) { const kb = P(1.15, 0, 2.95); kt = kenta(kb.x, kb.y, kb.s / 100, { dir: -1, net: 0, talk: 0.5, ...(o.kenta || {}) }); s += kt.svg; }
  s += gpd.svg;
  // the cup: drops from his hand with gravity, spins, tea flies; at 0.8 it breaks into shards and the tea spreads
  const c0 = { x: gb.x + 4 * gk, y: gb.y - 33 * gk }, floor = { x: gb.x + 26 * gk, y: gb.y + 8 * gk };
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
  s += `<g ${SCR}><path d="M${pt(P(-1.8, 0, 4.2))} L${pt(P(1.8, 0, 4.2))} L${pt(P(2.6, 0, 1.4))} L${pt(P(-1.0, 0, 1.4))} Z" fill="url(#hssun)" opacity="0.5"/></g>`;
  s += furin(P(0.9, 2.35, 4.25).x, P(0.9, 2.35, 4.25).y, P(0, 0, 4.25).s * 2.2, t, night);
  const camN = o.cam === "grandpa" ? { x: gb.x + 10 * gk, y: gb.y - 70 * gk, z: 2.2 } : o.cam === "cup" ? { x: floor.x, y: floor.y - 10 * gk, z: 2.6 } : o.cam || E.cam.wide;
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
  // Grandpa on step 7 coming down, his right hand on the bad knee, left hand on the rail
  const gs = step(7), gb = P(0.02, gs.Y, gs.Z), gk = gb.s / 100;
  const gp = grandpa(gb.x, gb.y, gk, { dir: 1, down: 1, knee: 1, mood: "stern", night: night * 0.6, ...(o.grandpa || {}) });
  s += gp.svg;
  if (cr > 0) { const p = P(0.06, gs.Y, gs.Z - 0.02); s += [0, 1, 2].map((i) => `<path d="M${n(p.x - 40 - i * 14)},${n(p.y + 4 + i * 6)} q-12,${-6 - i * 2} -26,0" stroke="#ffe0a0" stroke-width="2.2" fill="none" opacity="${op(cr * (0.7 - i * 0.18))}"/><path d="M${n(p.x + 40 + i * 14)},${n(p.y + 4 + i * 6)} q12,${-6 - i * 2} 26,0" stroke="#ffe0a0" stroke-width="2.2" fill="none" opacity="${op(cr * (0.7 - i * 0.18))}"/>`).join("") + Array.from({ length: 10 }, (_, i) => `<circle cx="${n(p.x + jit(i * 3, 60))}" cy="${n(p.y - hash(i * 5) * 30 * cr)}" r="1.6" fill="#ffe8b8" opacity="${op(cr * 0.6)}"/>`).join(""); }
  // the bulb's light from the top + a cold sliver from below
  const bl = P(0, top.Y + 2.1, top.Z - 0.2);
  s += `<path d="M${n(bl.x)},${n(bl.y - 60)} L${n(bl.x)},${n(bl.y)}" stroke="#1a1410" stroke-width="2"/><circle cx="${n(bl.x)}" cy="${n(bl.y + 8)}" r="9" fill="#fff4d0"/>` + `<g ${SCR}>${lightBlobs(bl.x, bl.y + 60, [520, 330, 180], "#ffc068", [0.1, 0.12, 0.16], 13, 1.2)}</g>`;
  const cam = o.cam || { x: 540, y: 900, z: 1.25 };
  return { svg: frame(cam, s), faces: [camPt(cam, gp.face)] };
}

// a head drawn very large keeps the line weight of the rest of the film
const thinK = (svg, f) => svg.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(+w * f).toFixed(3)}"`);

// ---------------------------------------------------------------- SET: the upstairs 6-tatami room (night)
// back wall: the paper window with the charms (left), a post, the shoji door to the lit hallway (right). Salt in the corners.
export const ROOM = { f: 1400, cx: 800, hy: 900, eye: 1.0, back: 6.0, X: 1.35,
  win: { x0: -1.22, x1: -0.44, y0: 0.75, y1: 1.6 }, door: { x0: 0.0, x1: 1.25, h: 1.8 },
  bowls: [[-1.2, 5.82], [1.2, 5.82], [-1.12, 2.9], [1.12, 2.9]], kenta: [0, 4.1] };
export function room(t = 0, o = {}) {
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
  // the window: paper lit by the moon (or the dawn), three charms; tap: they tremble and a long hand presses the paper
  const W0 = R.win, wq = Pq(P, [[W0.x0, W0.y1, Z], [W0.x1, W0.y1, Z], [W0.x1, W0.y0, Z], [W0.x0, W0.y0, Z]]);
  let winner = "";
  if (tap > 0) { const c = P((W0.x0 + W0.x1) / 2 + 0.04, 1.08, Z); winner += `<g filter="url(#hsblur2)" opacity="${op(0.65 * tap)}">${hachiHand(c.x, c.y, c.s / 100 * 1.1, { rot: -96, curl: 0.15, spread: 0.55, sil: "#121a34", flip: 1, arm: 20 })}</g>` + `<ellipse cx="${n(c.x + 6)}" cy="${n(c.y - 24)}" rx="40" ry="62" fill="#ffffff" opacity="${op(0.12 * tap)}"/>`; }
  s += shoji(wq[0].x, wq[0].y, wq[1].x - wq[0].x, wq[3].y - wq[0].y, { paper: dawn > 0.5 ? "#ffe6bc" : night > 0.5 ? "url(#hsmoonp)" : PAL.paper, bars: tn("#5a4028"), cols: 3, rows: 4, inner: winner });
  [W0.x0 + 0.12, (W0.x0 + W0.x1) / 2, W0.x1 - 0.12].forEach((cx, i) => { const p = P(cx, 1.3 - (i % 2) * 0.06, Z), k = p.s; s += ofuda(p.x, p.y, 0.075 * k, 0.22 * k, jit(i * 5, 3) + Math.sin(t * 31 + i * 2) * tap * 7, 17 + i * 5, night); });
  // the Buddha on a low stand by the post, a cup of water, incense
  { const b = P(-0.25, 0.22, 5.82), k = b.s / 100; s += poly(Pq(P, [[-0.42, 0.22, 5.85], [-0.08, 0.22, 5.85], [-0.08, 0, 5.85], [-0.42, 0, 5.85]]), tn("#5a3a22"), ik(1.2)) + poly(Pq(P, [[-0.44, 0.22, 5.85], [-0.06, 0.22, 5.85], [-0.06, 0.22, 5.65], [-0.44, 0.22, 5.65]]), tn("#7a5232"), ik(1)); s += buddha(b.x, b.y, k, night, lamp * 0.4) + `<path d="M${n(b.x + 16 * k)},${n(b.y)} l0,${n(-14 * k)}" stroke="${tn("#8a3a2a")}" stroke-width="1.4"/><path d="M${n(b.x + 16 * k)},${n(b.y - 14 * k)} q-3,-10 2,-20 q5,-10 -1,-22" stroke="#cfd6e6" stroke-width="1" fill="none" opacity="0.4"/>`; }
  // the hallway behind the door (seen when it slides open), Grandpa in the doorway
  const D0 = R.door, dl = P(D0.x0, D0.h, Z), dr = P(D0.x1, 0, Z), mid = (D0.x0 + D0.x1) / 2;
  let gpd = null;
  if (open > 0) {
    s += poly(Pq(P, [[mid, D0.h, Z], [D0.x1, D0.h, Z], [D0.x1, 0, Z], [mid, 0, Z]]), dawn > 0.5 ? "#8a6a4a" : "#c08040");
    s += poly(Pq(P, [[mid, 0, Z], [D0.x1, 0, Z], [D0.x1, 0, Z + 1.6], [mid, 0, Z + 1.6]]), dawn > 0.5 ? "#6a4a30" : "#a06830");
    if (o.grandpa) { const g = P(mid + 0.32, 0, Z + 0.5); gpd = grandpa(g.x, g.y, g.s / 100, { dir: -1, mood: "pale", night: night * 0.5, ...o.grandpa }); s += gpd.svg; }
  }
  // the shoji door: two panels lit warm from the hallway (her bent shadow on the paper)
  const sh = clamp(o.shadow || 0), pw = (D0.x1 - D0.x0) / 2, ppx = P(0, 0, Z).s, shadowSvg = (dx) => {
    if (sh <= 0) return "";
    const fp = P(D0.x0 + 0.38, 0, Z), k = (fp.y - dl.y) / 225, hs = hachiShadow({ bend: o.bend ?? 1, lean: o.lean ?? 0.3, t, col: "#3a2414" });
    return `<g opacity="${op(sh * 0.88)}" filter="url(#hsblur2)">${G(`${tl(fp.x - dx, fp.y)} scale(${k.toFixed(4)})`, hs.svg)}</g>`;
  };
  const paperFill = dawn > 0.5 ? tn("#e8dcc0") : "url(#hspaper)";
  for (const [i, x0] of [[0, D0.x0], [1, D0.x0 + pw - open * pw * 0.96]]) { const a = P(x0, D0.h, Z), b = P(x0 + pw, 0, Z); s += shoji(a.x, a.y, b.x - a.x, b.y - a.y, { paper: paperFill, bars: tn("#3e2a1a"), frame: tn("#4a3220"), cols: 3, rows: 7, fw: (b.x - a.x) * 0.06, inner: shadowSvg(0) }); }
  // floor: tatami (3 x 3), the futon, the four salt cones, the lantern
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += tatami(P, -X + i * 0.9, -X + (i + 1) * 0.9, Z - (j + 1) * 1.8, Z - j * 1.8, "z", C2, i * 7 + j);
  if (night > 0.3 && dawn < 0.5) s += `<g ${SCR}><path d="M${pt(P(D0.x0, 0, Z))} L${pt(P(D0.x1, 0, Z))} L${pt(P(D0.x1 + 0.3, 0, Z - 1.6))} L${pt(P(D0.x0 - 0.2, 0, Z - 1.6))} Z" fill="url(#hswarm)" opacity="0.5"/></g>`;
  const fu = { x0: -0.5, x1: 0.5, z0: 2.9, z1: 5.0, h: 0.09 };
  s += poly(Pq(P, [[fu.x0, fu.h, fu.z0], [fu.x1, fu.h, fu.z0], [fu.x1, 0, fu.z0], [fu.x0, 0, fu.z0]]), tn("#c9c2b2"), ik(1.4));
  s += poly(Pq(P, [[fu.x0, fu.h, fu.z1], [fu.x1, fu.h, fu.z1], [fu.x1, fu.h, fu.z0], [fu.x0, fu.h, fu.z0]]), tn("#e6e0d2"), ik(1.4));
  for (let i = 1; i < 10; i++) { const xx = lerp(fu.x0, fu.x1, i / 10); s += `<path d="M${pt(P(xx, fu.h, fu.z1))} L${pt(P(xx, fu.h, fu.z0))}" stroke="${tn("#8aa0c8")}" stroke-width="1.2" opacity="0.6"/>`; }
  s += poly(Pq(P, [[fu.x0 + 0.2, fu.h + 0.1, 4.95], [fu.x1 - 0.2, fu.h + 0.1, 4.95], [fu.x1 - 0.2, fu.h, 4.7], [fu.x0 + 0.2, fu.h, 4.7]]), tn("#3c5684"), ik(1.4));
  s += poly(Pq(P, [[fu.x0 - 0.02, fu.h + 0.12, 3.35], [fu.x1 + 0.02, fu.h + 0.12, 3.35], [fu.x1 + 0.02, fu.h + 0.12, 2.92], [fu.x0 - 0.02, fu.h + 0.12, 2.92]]), tn("#2f4a7a"), ik(1.4)) + poly(Pq(P, [[fu.x0 - 0.02, fu.h + 0.12, 2.92], [fu.x1 + 0.02, fu.h + 0.12, 2.92], [fu.x1 + 0.02, 0, 2.92], [fu.x0 - 0.02, 0, 2.92]]), tn("#243c66"), ik(1.4));
  for (let i = 0; i < 16; i++) { const p = P(lerp(fu.x0, fu.x1, hash(i * 3.3)), fu.h + 0.12, lerp(2.95, 3.3, hash(i * 7.1))); s += `<path d="M${n(p.x - 5)},${n(p.y)} l5,-3 l5,3 l-5,3 Z" fill="none" stroke="${tn("#d8e0ee")}" stroke-width="1" opacity="0.7"/>`; }
  R.bowls.forEach(([bx, bz], i) => { const p = P(bx, 0, bz); s += saltCone(p.x, p.y, 0.07 * p.s, bk(i), 50 + i * 13, night * 0.7); });
  { const a = P(-0.95, 0, 3.6); s += andon(a.x, a.y, a.s / 100, lamp, night * 0.5); }
  // Kenta on the futon
  let kt = null;
  if (o.kenta !== null) { const kb = P(R.kenta[0], fu.h, R.kenta[1]); kt = kenta(kb.x, kb.y, kb.s / 100, { pj: 1, sit: 1, night: night * 0.55, dir: 1, fx: 0.25, ...(o.kenta || {}) }); s += kt.svg; }
  // light: lantern pool (warm), the moon through the paper window (cold), dawn wash
  if (lamp > 0) { const a = P(-0.95, 0.35, 3.6); s += glow(a.x, a.y, 520, 380, "hswarm", 0.55 * lamp) + glow(a.x, a.y + 150, 420, 120, "hswarm", 0.35 * lamp); }
  if (night > 0.5 && dawn < 0.5) { const c = P((W0.x0 + W0.x1) / 2, 1.1, Z); s += glow(c.x, c.y, 260, 240, "hscold", 0.55); }
  if (dawn > 0) { const c = P((W0.x0 + W0.x1) / 2, 1.1, Z); s += `<g ${SCR}><path d="M${pt(wq[0])} L${pt(wq[1])} L${pt(P(0.4, 0, 3.0))} L${pt(P(-1.3, 0, 3.0))} Z" fill="url(#hssun)" opacity="${op(dawn * 0.6)}" filter="url(#hsblur)"/></g>` + glow(c.x, c.y, 300, 260, "hssky", dawn); }
  const cams = { wide: { x: 800, y: 960, z: 1.06 }, futon: { x: kt ? kt.face.x : 800, y: kt ? kt.face.y + 60 : 1000, z: 1.9 }, door: { x: (dl.x + dr.x) / 2, y: (dl.y + dr.y) / 2, z: 2.1 }, window: { x: (wq[0].x + wq[1].x) / 2, y: (wq[0].y + wq[3].y) / 2 + 10, z: 2.8 }, bowl: (() => { const p = P(R.bowls[2][0], 0, R.bowls[2][1]); return { x: p.x + 40, y: p.y - 30, z: 3.2 }; })() };
  const cam = typeof o.cam === "string" ? cams[o.cam] : o.cam || cams.wide;
  return { svg: frame(cam, s), faces: [...(kt ? [camPt(cam, kt.face)] : []), ...(gpd ? [camPt(cam, gpd.face)] : [])] };
}

// ---------------------------------------------------------------- THE MOMENT: the shoji close, her bent shadow
export function shojiShadow(t = 0, o = {}) {
  const bend = clamp(o.bend ?? 1), lean = clamp(o.lean ?? 0.4), push = clamp(o.push || 0), gl = o.glow ?? 1, gap = o.gap ?? 1;
  const top = 262, bot = 1700, k = (bot - top) / 225, fx = 360 + lean * 40;
  const hs = hachiShadow({ bend, lean, t, col: "#2c180c" }), hx = fx + hs.head.x * k, hy = bot + hs.head.y * k;
  let s = full("#120d14");
  // the wall above (plaster in the dark), the nageshi beam, the lintel
  s += rect(0, 0, 1080, top, "#2a2028") + rect(0, 110, 1080, 34, "#3a2818", ik(1.5)) + rect(0, top - 62, 1080, 62, "#4a3220", ik(2)) + rect(0, top - 62, 1080, 8, "#5e4430");
  for (let i = 0; i < 30; i++) s += `<circle cx="${n(hash(i * 3.1) * 1080)}" cy="${n(hash(i * 4.3) * 100)}" r="2" fill="#3a2e34" opacity="0.7"/>`;
  // the shadow: a soft penumbra + a sharper core, on both panels
  const shadow = `<g opacity="0.45" filter="url(#hsblur3)">${G(`${tl(fx, bot)} scale(${k.toFixed(4)})`, hs.svg)}</g><g opacity="0.9" filter="url(#hsblur2)">${G(`${tl(fx, bot)} scale(${k.toFixed(4)})`, hs.svg)}</g>`;
  // the sliver of hallway in the gap between the panels
  s += rect(538, top, 6 + gap * 14, bot - top, "#ffe9b8");
  const pfill = gl >= 1 ? "url(#hspaper)" : mix("#7a5030", "#f6c477", gl);
  s += shoji(40, top, 505, bot - top, { paper: pfill, bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 8, fw: 26, bw: 11, inner: shadow, lw: 2 });
  s += shoji(545 + gap * 14, top, 505, bot - top, { paper: pfill, bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 8, fw: 26, bw: 11, inner: shadow, lw: 2 });
  s += rect(0, 0, 40, 1760, "#2a1c12", ik(2)) + rect(1050, 0, 40, 1760, "#2a1c12", ik(2));
  // the sill + the tatami in the warm spill; a salt cone in the corner
  s += rect(0, bot, 1080, 60, "#4a3220", ik(2)) + `<path d="M0,${bot + 22} L1080,${bot + 22} M0,${bot + 38} L1080,${bot + 38}" stroke="#2a1a10" stroke-width="3"/>`;
  s += rect(0, bot + 60, 1080, 200, "#6e6038") + Array.from({ length: 30 }, (_, i) => `<path d="M${i * 38},${bot + 60} L${i * 38 - 40},1920" stroke="#5a4e2c" stroke-width="2" opacity="0.6"/>`).join("") + rect(0, bot + 60, 1080, 14, "#1e2a1c");
  s += `<g ${SCR}><rect x="0" y="${bot + 60}" width="1080" height="200" fill="url(#hsunder)" opacity="0.55"/></g>`;
  s += saltCone(950, 1872, 34, clamp(o.black || 0), 77, 0.5);
  // the paper glows into the room: a warm haze over everything near the door
  s += glow(540, 900, 900, 1100, "hswarm", 0.18 * gl);
  const cam = { x: lerp(540, hx, push * 0.7), y: lerp(960, hy + 120, push * 0.85), z: lerp(1, 2.0, push) };
  return { svg: frame(cam, s), faces: [], head: camPt(cam, { x: hx, y: hy, r: 12 * k }) };
}

// ---------------------------------------------------------------- Kenta's face at night: moon + lantern, held breath
export function kentaClose(t = 0, o = {}) {
  const br = clamp(o.breath ?? 1), push = clamp(o.push || 0), hnd = clamp(o.hand || 0);
  const C = T(KENTA, 0.45);
  let s = full("#141626");
  // behind him: the lit shoji (right), the moonlit window paper with a charm (left), the dark wall
  s += rect(-100, 0, 1300, 1920, "#1e2034") + rect(740, 120, 420, 1500, "url(#hspaper)");
  for (let i = 1; i < 3; i++) s += rect(740 + i * 140 - 7, 120, 14, 1500, "#2a1a10");
  for (let i = 1; i < 8; i++) s += rect(740, 120 + i * 187, 420, 14, "#2a1a10");
  s += rect(726, 100, 28, 1540, "#3a2616");
  s += rect(-60, 240, 360, 560, "url(#hsmoonp)") + [80, 200].map((x) => rect(x, 240, 12, 560, "#2a2a3e")).join("") + [380, 520, 660].map((y) => rect(-60, y, 360, 12, "#2a2a3e")).join("") + ofuda(150, 460, 70, 200, 4 + Math.sin(t * 29) * 2, 3, 0.6);
  // shoulders (pyjamas), neck, the head
  s += `<path d="M80,1920 Q110,1520 380,1410 L700,1410 Q970,1520 1000,1920 Z" fill="${C.pj}" ${ik(3)}/><path d="M450,1414 L540,1530 L630,1414" stroke="${C.pjPipe}" stroke-width="10" fill="none"/><path d="M650,1414 Q900,1520 940,1920 L780,1920 Q780,1600 650,1414 Z" fill="${C.pjS}" opacity="0.5"/>`;
  s += `<path d="M468,1200 Q462,1340 430,1430 L650,1430 Q618,1340 612,1200 Z" fill="${C.skinS}" ${ik(3)}/><path d="M470,1290 Q540,1330 610,1290" stroke="${C.skin}" stroke-width="18" fill="none" opacity="0.5"/>`;
  const head = kentaHead({ breath: br, tear: o.tear ?? 0.5, eyes: o.eyes ?? 1, look: o.look ?? 0.5, lookY: 0.1, fx: 0, shock: (o.eyes ?? 1) * 0.6 }, C);
  let hs = head;
  if (hnd > 0) hs += hand(7.5 + (1 - hnd) * 6, 9.2 + (1 - hnd) * 8, 196, 12.5, C.skin, C.skinS, "flat", { curl: 0.15, spread: 0.05 });
  s += G(`${tl(540, 960, 2)} scale(32)`, thinK(hs, 0.42));
  // light: cold moon from the left, warm lantern from below right, the paper glow rim on the right cheek
  s += glow(300, 900, 420, 560, "hscold", 0.55) + glow(860, 1300, 520, 420, "hswarm", 0.45) + glow(1000, 700, 260, 700, "hswarm", 0.35);
  const cam = { x: 540, y: lerp(960, 900, push), z: lerp(1, 1.35, push) };
  return { svg: frame(cam, s), faces: [camPt(cam, { x: 540, y: 960, r: 10 * 32 })] };
}

// ---------------------------------------------------------------- his hands pour the salt line along the shoji; it turns black
export function saltLine(t = 0, o = {}) {
  const pour = clamp(o.pour ?? 1), black = clamp(o.black || 0), feet = clamp(o.feet ?? black), push = clamp(o.push || 0);
  const gapX = 540, lineY = 905, x0 = 40, xEnd = lerp(x0, 1040, pour);
  let s = full("#161220");
  // the lower part of the shoji, lit from the hallway; her toes' shadow in the paper near the gap
  const toes = feet > 0 ? `<g opacity="${op(feet * 0.75)}" filter="url(#hsblur2)">${[-1, 1].map((g) => `<path d="M${gapX + g * 70 - 34},800 Q${gapX + g * 70 - 40},640 ${gapX + g * 70 - 10},560 L${gapX + g * 70 + 12},560 Q${gapX + g * 70 + 40},640 ${gapX + g * 70 + 30},800 Z" fill="#2a160a"/>` + [0, 1, 2, 3].map((i) => `<path d="M${gapX + g * 70 - 28 + i * 18},800 l${-2 + i},${-36 - (i % 2) * 8}" stroke="#2a160a" stroke-width="14" stroke-linecap="round"/>`).join("")).join("")}</g>` : "";
  s += rect(538, 0, 16, 760, "#ffe6b0");
  s += shoji(-40, -500, 585, 1260, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 6, fw: 28, bw: 12, inner: toes });
  s += shoji(552, -500, 585, 1260, { paper: "url(#hspaper)", bars: "#2e1e12", frame: "#3a2616", cols: 3, rows: 6, fw: 28, bw: 12, inner: toes });
  // the sill with its groove, the tatami (warm spill), the cloth border
  s += rect(-20, 760, 1120, 50, "#5a3e26", ik(2)) + `<path d="M-20,778 L1100,778 M-20,792 L1100,792" stroke="#2a1a10" stroke-width="4"/>`;
  s += rect(-20, 810, 1120, 1120, "#7a6a3e") + rect(-20, 810, 1120, 22, "#1e2a1c");
  for (let i = 0; i < 46; i++) { const y = 840 + i * i * 0.55 + i * 6; s += `<path d="M-20,${n(y)} L1100,${n(y)}" stroke="#5e5230" stroke-width="${n(1 + i * 0.05)}" opacity="0.5"/>`; }
  s += `<g ${SCR}><rect x="-20" y="810" width="1120" height="500" fill="url(#hsunder)" opacity="0.6"/></g>`;
  // the line of salt: grains along a soft ridge; black creeps out from the gap (and from the door side of the line)
  const bAt = (x, dy) => clamp((black * 760 - Math.abs(x - gapX)) / 140 + (dy < 0 ? -dy / 14 * black : 0));
  for (let x = x0; x < xEnd; x += 7) { const b = bAt(x, 0); s += `<ellipse cx="${n(x)}" cy="${lineY}" rx="6" ry="${n(9 + noise1(x * 0.05, 3) * 2)}" fill="${mix(PAL.salt, PAL.saltB, b)}"/>`; }
  for (let i = 0; i < (xEnd - x0) * 0.9; i++) { const x = x0 + hash(i * 1.37) * (xEnd - x0), dy = jit(i * 2.9, 13), b = bAt(x, dy); s += `<circle cx="${n(x)}" cy="${n(lineY + dy)}" r="${n(1.4 + hash(i) * 1.8)}" fill="${b > 0.5 ? mix("#3a3430", "#0c0a0a", b) : mix("#ffffff", PAL.saltS, hash(i * 5))}" opacity="0.95"/>`; }
  if (black > 0) s += `<path d="M${n(gapX - black * 700)},${lineY - 14} Q${gapX},${lineY - 30} ${n(gapX + black * 700)},${lineY - 14}" stroke="#000" stroke-width="10" fill="none" opacity="${op(black * 0.25)}" filter="url(#hsblur2)"/>`;
  // his hands + the bowl at the end of the line, pouring (pyjama arms from the bottom)
  if (pour < 1) {
    const C = T(KENTA, 0.35), bx = xEnd + 150, by = 1110, rot = -26, bowlW = 190;
    // the stream: grains falling from the tipped lip to the line
    s += Array.from({ length: 26 }, (_, i) => { const u = i / 25; return `<circle cx="${n(lerp(bx - bowlW * 0.9, xEnd, u) + jit(i * 3, 4 * u))}" cy="${n(lerp(by - 70, lineY - 6, u * u))}" r="${n(1.8 + hash(i) * 1.4)}" fill="#f4f2ea"/>`; }).join("");
    // forearms in pyjama sleeves from the bottom corners (we are behind his shoulders)
    const arm = (x0, x1, y1, g) => `<path d="M${x0 - 120},1960 Q${n((x0 + x1) / 2 - g * 30)},${n((1960 + y1) / 2)} ${x1 - 52},${y1 + 40} L${x1 + 52},${y1 + 60} Q${n((x0 + x1) / 2 + 90 + g * 30)},${n((1960 + y1) / 2 + 40)} ${x0 + 140},1960 Z" fill="${C.pj}" ${ik(5)}/><path d="M${x1 - 56},${y1 + 34} L${x1 + 56},${y1 + 56}" stroke="${C.pjPipe}" stroke-width="12"/><path d="M${x0 + 60},1960 Q${n((x0 + x1) / 2 + 60)},${n((1960 + y1) / 2 + 30)} ${x1 + 40},${y1 + 70}" stroke="${C.pjS}" stroke-width="26" fill="none" opacity="0.55"/>`;
    const lx = bx - bowlW + 20, rx = bx + bowlW - 30;
    s += arm(bx - 380, lx - 30, by + 120, -1) + arm(bx + 330, rx + 40, by + 140, 1);
    // wrists
    s += bones([{ p: [[lx - 40, by + 150], [lx - 10, by + 40]], w: 62, c: C.skin, sh: C.skinS, lw: 5 }, { p: [[rx + 50, by + 170], [rx + 20, by + 50]], w: 62, c: C.skin, sh: C.skinS, lw: 5, shs: -1 }]);
    // the bowl, tipped toward the line
    s += G(tl(bx, by, rot), `<path d="M${-bowlW},-40 Q${-bowlW + 10},${bowlW * 0.7} 0,${bowlW * 0.78} Q${bowlW - 10},${bowlW * 0.7} ${bowlW},-40 Z" fill="${C.bowl}" ${ik(5)}/><ellipse cx="0" cy="-40" rx="${bowlW}" ry="48" fill="${PAL.salt}" ${ik(4)}/><path d="M${-bowlW + 20},30 Q0,80 ${bowlW - 20},30" stroke="${C.bowlB}" stroke-width="10" fill="none"/><path d="M${-bowlW + 40},60 Q0,100 ${bowlW - 40},60" stroke="${C.bowlB}" stroke-width="4" fill="none"/><path d="M-40,${bowlW * 0.74} L-36,${bowlW * 0.86} L36,${bowlW * 0.86} L40,${bowlW * 0.74}" fill="${C.bowl}" ${ik(4)}/>` + Array.from({ length: 16 }, (_, i) => `<circle cx="${n(jit(i * 3.3, bowlW * 0.7))}" cy="${n(-40 + jit(i * 5.1, 24))}" r="4" fill="#d9d6cc"/>`).join(""));
    // hands round the bowl: palms on the sides, fingers curled under, thumbs over the rim
    const grip = (hx, hy, g) => { let h = `<path d="M${hx - g * 6},${hy + 70} Q${hx - g * 64},${hy + 30} ${hx - g * 52},${hy - 40} Q${hx - g * 30},${hy - 74} ${hx + g * 4},${hy - 60} L${hx + g * 10},${hy + 40} Z" fill="${C.skin}" ${ik(5)}/>`;
      h += [0, 1, 2, 3].map((i) => `<path d="M${hx + g * 4},${hy - 40 + i * 26} q${g * 46},${-4 + i * 2} ${g * 58},${18 + i * 2}" stroke="${INK}" stroke-width="${30}" fill="none" stroke-linecap="round"/><path d="M${hx + g * 4},${hy - 40 + i * 26} q${g * 46},${-4 + i * 2} ${g * 58},${18 + i * 2}" stroke="${C.skin}" stroke-width="20" fill="none" stroke-linecap="round"/>`).join("");
      h += `<path d="M${hx - g * 30},${hy - 54} Q${hx + g * 10},${hy - 120} ${hx + g * 54},${hy - 112}" stroke="${INK}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M${hx - g * 30},${hy - 54} Q${hx + g * 10},${hy - 120} ${hx + g * 54},${hy - 112}" stroke="${C.skin}" stroke-width="24" fill="none" stroke-linecap="round"/><ellipse cx="${hx + g * 56}" cy="${hy - 114}" rx="9" ry="6" fill="${C.nail || "#f0d8c8"}"/>`;
      return h; };
    s += G(tl(bx, by, rot), grip(-bowlW + 6, 20, 1) + grip(bowlW - 6, 30, -1));
  }
  const cam = { x: lerp(540, gapX, push), y: lerp(960, 820, push), z: lerp(1, 1.8, push) };
  return { svg: frame(cam, s), faces: [] };
}

// ---------------------------------------------------------------- dawn: Grandpa at the open door, every bowl black
export function morning(t = 0, o = {}) {
  return room(t, { night: 0.15, dawn: 1, open: 1, black: 1, lamp: 0, grandpa: { mood: "pale", ...(o.grandpa || {}) }, kenta: { squeeze: 0, worry: 1, eyes: 0.7, mouth: "worry", ...(o.kenta || {}) }, cam: o.cam || { x: 880, y: 1000, z: 1.3 } });
}

// ---------------------------------------------------------------- the kei van: uncles packed around Kenta; her hand on the glass
export const VAN = { cam: { wide: { x: 540, y: 960, z: 1 }, window: { x: 960, y: 640, z: 1.9 }, hands: { x: 640, y: 1220, z: 2.1 } } };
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
export function van(t = 0, o = {}) {
  const scroll = (o.scroll ?? 0.3) + t * 0.02, her = clamp(o.her ?? 1);
  let s = full("#b8b2a4");
  // the roof lining, seams, the grab handle
  s += rect(-100, -100, 1300, 520, "#cdc8ba") + [120, 260, 400].map((y) => `<path d="M-100,${y} Q540,${y + 30} 1200,${y}" stroke="#a8a294" stroke-width="3" fill="none"/>`).join("") + `<path d="M600,90 q60,-30 120,0" stroke="#5a5a58" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  // rear window + side windows with the passing paddies
  s += `<rect x="280" y="370" width="520" height="380" rx="30" fill="#2a2a2c"/>` + passing(296, 386, 488, 348, scroll, 5);
  s += `<path d="M-20,310 L240,410 L240,900 L-20,990 Z" fill="#2a2a2c"/>` + `<g clip-path="url(#${uid("x")})"></g>`;
  const lid = uid("lw"), rid = uid("rw");
  s += `<clipPath id="${lid}"><path d="M-6,330 L226,420 L226,886 L-6,966 Z"/></clipPath><g clip-path="url(#${lid})">${passing(-200, 300, 500, 700, scroll * 1.3, 11)}</g>`;
  s += `<path d="M836,410 L1100,312 L1100,996 L836,906 Z" fill="#2a2a2c"/><clipPath id="${rid}"><path d="M850,422 L1100,330 L1100,980 L850,894 Z"/></clipPath>`;
  let w = passing(800, 300, 400, 700, scroll * 1.3, 17);
  // HER beside the van, walking with it: too tall for the window, so we get her waist and dress, the hair hanging past
  // the glass, one long arm down from above the roof and the palm flat on the glass; o.chin: she stoops, a pale chin + lips
  if (her > 0) {
    const sw = Math.sin(t * 2.1) * 6, hx = 1000 + sw;
    w += `<g opacity="${op(her)}">`;
    // a soft shadow she casts on the paddies beside the road
    w += `<ellipse cx="${hx + 20}" cy="990" rx="120" ry="16" fill="#3a5a3a" opacity="0.35"/>`;
    // the dress: a narrow column a metre from the glass, the fields on both sides of it
    w += `<path d="M${hx - 62},300 C${hx - 58},520 ${hx - 70},760 ${hx - 86},990 L${hx + 96},990 C${hx + 82},760 ${hx + 70},520 ${hx + 66},300 Z" fill="${PAL.white}" ${ik(3)}/>`;
    w += [-40, -12, 18, 46].map((x, i) => `<path d="M${hx + x * 0.7},560 C${hx + x * 0.85},700 ${hx + x},840 ${hx + x * 1.2},990" stroke="${i % 2 ? PAL.whiteS : PAL.whiteD}" stroke-width="${i % 2 ? 10 : 3}" fill="none" opacity="0.7"/>`).join("");
    w += `<path d="M${hx - 60},520 Q${hx},536 ${hx + 66},520 L${hx + 66},540 Q${hx},556 ${hx - 60},540 Z" fill="${PAL.whiteS}"/>`;
    w += G(`${tl(hx + 4, 300)} scale(2.6)`, locks({ x0: -20, x1: 22, y0: -20, len: 100, cnt: 13, seed: 91, t, sway: 0.4, col: PAL.hair, colL: PAL.hairL, w0: 4.4, w1: 1, spread: 0.1, wave: 0.25 }));
    // the near arm reaches across from her, down to the glass; the hand flat on the glass, big, fingers down, pads whitened
    w += `<path d="M${hx - 40},300 C${hx - 70},400 ${hx - 100},460 ${hx - 120},540 L${hx - 82},552 C${hx - 66},470 ${hx - 34},400 ${hx - 6},300 Z" fill="${PAL.skinH}" ${ik(3)}/>`;
    w += hachiHand(hx - 102, 540, 11, { rot: 100, curl: 0.03, spread: 0.75, press: 1, flip: 1 });
    if (o.chin) { const cy = 470 - (1 - clamp(o.chin)) * 120; w += rect(hx - 120, cy - 170, 260, 130, "#14161e") + `<path d="M${hx - 56},${cy - 44} Q${hx - 50},${cy + 26} ${hx + 6},${cy + 36} Q${hx + 60},${cy + 26} ${hx + 66},${cy - 44} Z" fill="${PAL.skinH}" ${ik(3)}/><path d="M${hx - 20},${cy + 2} Q${hx + 6},${cy - 4} ${hx + 32},${cy + 2} Q${hx + 6},${cy + 14} ${hx - 20},${cy + 2} Z" fill="#b8a8ac" ${ik(1.6)}/>` + G(`${tl(hx + 6, cy - 44)}`, `<path d="M-300,0 Q0,-26 300,0 L300,16 Q0,-10 -300,16 Z" fill="${PAL.white}" ${ik(3)}/>`) + G(`${tl(hx + 4, cy - 40)} scale(2.6)`, locks({ x0: -30, x1: -18, y0: 0, len: 60, cnt: 5, seed: 93, t, col: PAL.hair, colL: PAL.hairL, w0: 4, w1: 1, spread: 0.1 }) + locks({ x0: 18, x1: 30, y0: 0, len: 60, cnt: 5, seed: 97, t, col: PAL.hair, colL: PAL.hairL, w0: 4, w1: 1, spread: 0.1 })); }
    w += `</g>`;
  }
  s += `<g clip-path="url(#${rid})">${w}${[0, 1].map((i) => `<path d="M${880 + i * 90},400 l120,420" stroke="#ffffff" stroke-width="${16 - i * 8}" opacity="0.1"/>`).join("")}</g>`;
  s += `<path d="M836,410 L1100,312 M836,906 L1100,996 M836,410 L836,906" stroke="#5a5a58" stroke-width="10" fill="none"/>`;
  // the pillars between the windows
  s += `<path d="M240,380 L300,370 L300,760 L240,900 Z M780,370 L836,400 L836,906 L780,760 Z" fill="#a8a294" ${ik(2)}/>`;
  // packed: two uncles lean in from the cargo space behind, then the bench back
  const N = 0.22;
  const u1 = uncle(400, 905, 3.5, { v: 1, seat: 1, dir: 1, eyes: "down", lean: 8, night: N }), u2 = uncle(690, 895, 3.5, { v: 2, seat: 1, dir: -1, eyes: "shut", lean: -8, night: N });
  s += u1.svg + u2.svg;
  s += `<path d="M150,1180 Q140,800 200,770 L880,770 Q940,800 930,1180 Z" fill="#56606e" ${ik(3)}/>` + [300, 540, 780].map((x) => `<path d="M${x},790 L${x},1170" stroke="#444c58" stroke-width="5"/>`).join("") + `<rect x="300" y="700" width="140" height="90" rx="20" fill="#5e6876" ${ik(2.4)}/><rect x="640" y="700" width="140" height="90" rx="20" fill="#5e6876" ${ik(2.4)}/>`;
  // the bench: uncle (left, his arm round Kenta), Kenta (eyes shut), Grandpa (right, by the window) holding his hand
  const seat = 1300, k = 4.0;
  const u0 = uncle(320, seat, k, { v: 0, seat: 1, dir: 1, eyes: "down", arm: 0.8, lean: 4, night: N });
  const gp = grandpa(712, seat + 80 * k, k, { dir: -1, mood: "stern", eyes: 0.5, lookY: 1, hold: 1, night: N });
  const kt = kenta(520, seat + 68 * k, k, { squeeze: 1, dir: 1, fx: 0.1, night: N, armTo: [39, -77] });
  s += kt.svg + u0.svg + gp.svg;
  // the seat cushion edge hides their legs; the console between the front seats
  s += `<path d="M140,1300 Q540,1284 940,1300 L950,1420 Q540,1404 130,1420 Z" fill="#4c5664" ${ik(3)}/><path d="M140,1318 Q540,1302 940,1318" stroke="#5e6876" stroke-width="6" fill="none"/>`;
  s += `<path d="M440,1920 L452,1480 Q540,1450 630,1480 L642,1920 Z" fill="#2e3238" ${ik(3)}/><rect x="512" y="1500" width="56" height="110" rx="20" fill="#1e2024" ${ik(2)}/>`;
  // the front seats in the foreground
  s += `<path d="M-80,1920 L-80,1420 Q-60,1340 60,1330 L380,1330 Q440,1340 450,1420 L460,1920 Z" fill="#3a3e46" ${ik(3)}/><path d="M630,1920 L640,1420 Q650,1340 710,1330 L1060,1330 Q1160,1340 1160,1420 L1160,1920 Z" fill="#3a3e46" ${ik(3)}/>`;
  s += `<rect x="90" y="1250" width="220" height="110" rx="30" fill="#454a54" ${ik(2.4)}/><rect x="770" y="1250" width="220" height="110" rx="30" fill="#454a54" ${ik(2.4)}/>` + [[200, 1360], [880, 1360]].map(([x, y]) => `<path d="M${x - 40},${y} l0,-14 M${x + 40},${y} l0,-14" stroke="#8a8e96" stroke-width="8"/>`).join("");
  s += `<path d="M-80,1520 L460,1520 M640,1520 L1160,1520" stroke="#2a2e34" stroke-width="5"/>`;
  s += rect(-100, 1700, 1300, 260, "url(#hsdark)");
  const cam = typeof o.cam === "string" ? VAN.cam[o.cam] : o.cam || VAN.cam.wide;
  return { svg: frame(cam, s), faces: [kt.face, u0.face, gp.face, u1.face, u2.face].map((f) => camPt(cam, f)) };
}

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
  // the head (on the body, or on the ground)
  const head = `<circle cx="0" cy="0" r="11" fill="${st}" ${ik(0.8)}/><path d="M-11,1 q-2.4,3 -1.6,7 q1.4,1 2.2,-1 M11,1 q2.4,3 1.6,7 q-1.4,1 -2.2,-1" fill="${st}" ${ik(0.6)}/><path d="M-6,0 q2,1.6 4,0 M2,0 q2,1.6 4,0" stroke="${stS}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M-0.4,2 q0.8,2 0,3.2" stroke="${stS}" stroke-width="0.6" fill="none"/><path d="M-2.4,6.4 q2.4,1.4 4.8,0" stroke="${stS}" stroke-width="0.7" fill="none"/><path d="M-7,-6 q7,-4 14,0" stroke="${stL}" stroke-width="1.2" fill="none" opacity="0.7"/>` + cut(5, -6, 2, 1.4, 31, lich, `opacity="0.7"`);
  const cap = `<path d="M-10,-4 Q-11,-13 0,-13.6 Q11,-13 10,-4 Q0,-6 -10,-4 Z" fill="${red}" ${ik(0.6)}/><path d="M-10,-4 Q0,-7 10,-4" stroke="${redS}" stroke-width="1.6" fill="none"/>`;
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
function keiVan(x, y, k, o = {}) {
  const b = o.col || "#a6c4bc", bS = "#7e9e96", gl = "#3a4a54";
  let s = `<ellipse cx="0" cy="2" rx="190" ry="10" fill="url(#hssoft)"/>`;
  s += `<path d="M-170,-24 L-170,-150 Q-168,-176 -140,-178 L120,-178 Q150,-176 158,-150 L176,-90 Q182,-70 180,-24 Z" fill="${b}" ${ik(1.6)}/>`;
  s += `<path d="M-160,-150 L-160,-96 L-60,-96 L-60,-166 L-140,-166 Q-158,-164 -160,-150 Z M-50,-166 L-50,-96 L60,-96 L60,-166 Z M70,-166 L118,-166 Q140,-164 146,-146 L162,-96 L70,-96 Z" fill="${gl}" ${ik(1.2)}/>`;
  s += [-110, -10, 30].map((hx2, i) => `<circle cx="${hx2}" cy="-118" r="14" fill="#1e2228"/>`).join("") + `<circle cx="100" cy="-118" r="13" fill="#1e2228"/>`;
  s += `<path d="M-60,-96 L-60,-30 M64,-96 L64,-30" stroke="${bS}" stroke-width="2"/><rect x="-4" y="-70" width="18" height="4" rx="2" fill="#5a5a5a"/><path d="M-170,-60 L180,-60" stroke="${bS}" stroke-width="2"/>`;
  s += rect(-176, -34, 40, 14, "#8a8a88", ik(1)) + rect(150, -34, 34, 14, "#8a8a88", ik(1)) + `<rect x="168" y="-90" width="12" height="16" rx="3" fill="#f4e8b8" ${ik(1)}/>`;
  for (const wx of [-110, 110]) s += `<circle cx="${wx}" cy="-20" r="30" fill="#1e1e22" ${ik(1.4)}/><circle cx="${wx}" cy="-20" r="14" fill="#9a9a98" ${ik(1)}/><path d="M${wx - 6},-26 L${wx + 6},-14 M${wx + 6},-26 L${wx - 6},-14" stroke="#5a5a5a" stroke-width="2"/>`;
  return G(`${tl(x, y)} scale(${k.toFixed(4)})`, s);
}
export function jizo(t = 0, o = {}) {
  const P = persp({ f: 900, cx: 540, hy: 1050, eye: 0.8 }), pass = clamp(o.pass ?? 0.5), rain = clamp(o.rain || 0), broken = !!o.broken;
  const f = (c) => tint(c, "#6a7a8a", rain * 0.6);
  let s = rect(-500, -500, 2100, 1600, rain ? "url(#hsskyR)" : "url(#hsskyD)");
  if (!rain) s += cloud(780, 520, 460, 61, { tower: 1 }) + cloud(260, 380, 260, 67);
  else s += Array.from({ length: 6 }, (_, i) => cut(i * 220 - 60, 200 + jit(i, 60), 260, 90, 80 + i, "#5e6a76", `opacity="0.6"`)).join("");
  s += ridge(-500, 1600, 900, 200, 71, f(PAL.mtn[0]), 1100) + ridge(-500, 1600, 980, 120, 75, f(PAL.mtn[1]), 1100) + ridge(-500, 1600, 1030, 50, 79, f(PAL.mtn[2]), 1100) + spires(-500, 1600, 1030, 50, 79, f(PAL.mtn[3]), 16, 9);
  s += rect(-500, 1040, 2100, 900, f("#8a9a5a"));
  for (let zi = 0; zi < 6; zi++) for (let xi = -4; xi < 4; xi++) s += riceField(P, xi * 9 + 0.4, xi * 9 + 8.6, 12 + zi * zi * 4, 12 + (zi + 1) * (zi + 1) * 4 - 0.6, 500 + zi * 9 + xi, rain * 0.3, { water: 1 });
  for (const [X, Z, h, sd] of [[-14, 26, 20, 3], [-10, 30, 26, 5], [-18, 34, 24, 7], [-6, 40, 22, 9], [-22, 28, 18, 11]]) { const b = P(X, 0, Z); s += cedarTree(b.x, b.y, h * b.s, sd, { d: f(PAL.cedar), m: f(PAL.cedarM), l: f(PAL.cedarL) }); }
  // the road across, the van passing along it
  s += poly(Pq(P, [[-60, 0, 6.2], [60, 0, 6.2], [60, 0, 9], [-60, 0, 9]]), f("#76767a")) + `<path d="M${pt(P(-60, 0, 6.3))} L${pt(P(60, 0, 6.3))}" stroke="${f("#d8d6cc")}" stroke-width="3"/>`;
  if (!broken) { const vb = P(0, 0, 7.6), vx = lerp(-700, 1800, pass); s += keiVan(vx, vb.y, vb.s / 100 * 0.95); }
  if (rain) for (let i = 0; i < 8; i++) { const p = P(-6 + i * 1.8, 0, 6.6 + hash(i) * 2); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.5)}" ry="${n(p.s * 0.05)}" fill="#a8b4c0" opacity="0.5"/>` + [0.5, 1].map((r) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * 0.25 * r)}" ry="${n(p.s * 0.025 * r)}" fill="none" stroke="#dfe8f0" stroke-width="1" opacity="0.6"/>`).join(""); }
  // the verge: grass, a low stone edge, the shelter + the statue
  s += poly(Pq(P, [[-60, 0, 1.0], [60, 0, 1.0], [60, 0, 6.2], [-60, 0, 6.2]]), f("#7a9a4a"));
  const jb = P(-0.25, 0, 2.6), jk = jb.s / 100;
  s += jizoRoof(jb.x, jb.y, jk, rain, broken) + jizoStatue(jb.x, jb.y, jk, { rain, broken });
  s += grassTufts(Array.from({ length: 30 }, (_, i) => ({ x: i * 38 - 20 + jit(i, 10), y: 1850 + jit(i * 3, 40) })), 110, f("#4f7a3a"), f("#8fae5a"), 23) + grassTufts(Array.from({ length: 14 }, (_, i) => ({ x: jb.x - 220 + i * 34, y: jb.y + 8 + jit(i, 4) })), 40, f("#4f7a3a"), f("#8fae5a"), 29);
  if (rain) s += `<g opacity="${op(0.55 * rain)}">${Array.from({ length: 260 }, (_, i) => { const x = hash(i * 1.3) * 1300 - 100, y = (hash(i * 2.7) * 2200 + t * 2400) % 2100 - 100, L = 30 + hash(i * 5) * 40; return `<path d="M${n(x)},${n(y)} l${n(-L * 0.18)},${n(L)}" stroke="#dce6f0" stroke-width="${n(1 + hash(i) * 1.2)}"/>`; }).join("")}</g>` + rect(-100, -100, 1300, 2200, "#2a3644", `opacity="0.18"`);
  const cam = o.cam || { x: 540, y: 1100, z: 1 };
  return { svg: frame(cam, s), faces: [] };
}
export const jizoBroken = (t = 0, o = {}) => jizo(t, { rain: 1, broken: 1, ...o, pass: 0 });

// ---------------------------------------------------------------- ENDING (E4): your own bedroom at night, the shadow on the door
export function homeDoor(t = 0, o = {}) {
  const bend = clamp(o.bend ?? 1), lean = clamp(o.lean ?? 0.3), push = clamp(o.push || 0), gl = clamp(o.glow ?? 1);
  const dx0 = 380, dx1 = 820, dy0 = 300, dy1 = 1500, k = (dy1 - dy0) / 225, fx = 530 + lean * 30;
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
  const gx0 = 470, gx1 = 730, gy0 = 380, gy1 = 1300, gid = uid("fg");
  const sh = hachiShadow({ bend, lean, t, col: "#2a1608" });
  s += `<clipPath id="${gid}"><rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gy1 - gy0}"/></clipPath><rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gy1 - gy0}" fill="url(#hsfrost)" opacity="${op(0.25 + gl * 0.75)}"/>`;
  s += `<g clip-path="url(#${gid})"><g opacity="0.85" filter="url(#hsblur)">${G(`${tl(fx, dy1)} scale(${k.toFixed(4)})`, sh.svg)}</g>${Array.from({ length: 40 }, (_, i) => `<circle cx="${n(gx0 + hash(i * 3.1) * 260)}" cy="${n(gy0 + hash(i * 7.3) * 920)}" r="${n(8 + hash(i) * 14)}" fill="#fff4d8" opacity="0.06"/>`).join("")}</g>`;
  s += rect(gx0, gy0, gx1 - gx0, gy1 - gy0, "none", `stroke="#2e3448" stroke-width="10"`) + rect(dx0 + 20, gy1 + 40, dx1 - dx0 - 40, 140, "none", `stroke="#3e445a" stroke-width="4"`);
  s += `<rect x="${dx1 - 70}" y="880" width="20" height="56" rx="6" fill="#8a8e98" ${ik(1.6)}/><path d="M${dx1 - 60},900 L${dx1 - 130},900" stroke="#9a9ea8" stroke-width="12" stroke-linecap="round"/><path d="M${dx1 - 60},900 L${dx1 - 130},900" stroke="#c8ccd4" stroke-width="4" stroke-linecap="round"/>`;
  s += [420, 1200].map((y) => rect(dx0 - 8, y, 10, 50, "#7a7e88")).join("");
  // the bed: duvet folds in the foreground (we are lying in it), the phone glowing face up
  s += `<path d="M-100,1920 L-100,1640 Q160,1560 400,1620 Q640,1680 880,1600 Q1060,1560 1200,1610 L1200,1920 Z" fill="#5a6684" ${ik(3)}/><path d="M-100,1700 Q200,1640 420,1700 Q700,1760 1200,1680" stroke="#46506c" stroke-width="10" fill="none"/><path d="M300,1920 Q380,1760 560,1720 M760,1920 Q820,1780 1000,1700" stroke="#46506c" stroke-width="8" fill="none"/>`;
  s += G(tl(330, 1700, -18), `<rect x="-60" y="-110" width="120" height="220" rx="16" fill="#16181e" ${ik(2.4)}/><rect x="-52" y="-100" width="104" height="200" rx="10" fill="#cfe2ff"/><rect x="-52" y="-100" width="104" height="200" rx="10" fill="url(#hsphone)"/>`);
  s += glow(330, 1700, 380, 220, "hsphone", 0.9);
  // the hallway light fills the room a little
  s += glow((dx0 + dx1) / 2, dy1, 700, 400, "hswarm", 0.25 * gl);
  const hx = fx + sh.head.x * k, hy = dy1 + sh.head.y * k;
  const cam = { x: lerp(560, hx, push * 0.6), y: lerp(1000, hy + 160, push * 0.8), z: lerp(1, 1.8, push) };
  return { svg: frame(cam, s), faces: [], head: camPt(cam, { x: hx, y: hy, r: 12 * k }) };
}

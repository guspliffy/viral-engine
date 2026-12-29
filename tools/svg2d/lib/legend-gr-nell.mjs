// The Green Ribbon: NELL, the one entry for every shot. Her drawing (head, hair, ribbon, body) is Astra's code in ./legend-gr-nell/ and is
// never edited here: a new state of hers is copied over those files (from branch trial/astra-nell). This file only translates the film's call.
// ============================== USAGE ==============================
//   per frame: GR.resetIds(); GR.mood("tv") FIRST; const n = nell({ ... });
//   nell({ x, y,            the ground point under her: feet, or knees when she kneels
//          k,               crown to chin in px; she stands about 6.3 k tall with her head on
//          yaw,             0 faces us, + turns to screen right, 180 from behind
//          pose,            see POSES (what is drawn so far; any other name throws)
//                           "walk" + step: 1 = one full stride, any number (front leg changes at .5) · "bend" + bend 0..1: from upright behind his chair to arched
//                           over him (go through .3 to .6 quickly, never hold it there: the collar stands out in two points) · "hug": bent over him from behind, arms round him (shots 21, 22, 33, 34)
//                           "stand" + sink 0..1 (seen from the front, handL and handR null): she sinks onto her knees, the skirt settles, the hands fold in her lap (shot 23 B);
//                           give sink from the first picture of the shot on, also while it is 0
//                           "lunge" + jump 0..1 (shot 8): she springs from her chair over the table; the head flies up behind her and whips down between her arms at .7 to 1.
//                           x, y = her belt, k about 230, handL and handR = the two ends of the ribbon she pulls (they count from jump .35 on), lean 0 to 9 = she pulls harder,
//                           head { mode: "side" } falls into place by itself. She is drawn already tipped, as painted: no roomTip
//                           "slump" (shot 28): sitting without her head, x, y = floor under her, k about 255; handL: [px, py] walks on its fingers: crawl = steps taken, any number,
//                           crawlBy: [dx, dy] = way of the hand per step in px (default 15, 60 at k 255; move handL by the same); miss 0..1 = reaches out (.35), closes on nothing (.7), drops (1)
//                           "road" (shots 25, 26 A): the wedding night, sitting on the wet road and bent over him, in soaked satin; x, y = road under her hip, painted 760, 1660 at k 240.
//                           Her head lies on her shoulder beside the open neck by itself (tilt -48); with one hand { pose: "cheek" } she holds it upright on the neck.
//                           Hands free, "pull" or "open" (painted: handL 467,1115, handR 450,1040; torn apart up to 330 px)
//                           "portrait" (shot 10, the photo): alive, x, y = MIDDLE OF HER NECK, drawn down to 4 k below the chin; face "alive", tilt -6, yaw -10 by themselves; only head { yaw, tilt, talk } counts.
//                           Its colours are fixed and ignore the mood of the room: toning the photo is up to the photo
//          wear: "bride"    the soaked satin dress also for pose "stand", from the front and from the waist up (26 B: k 560, x 540, y 3670). wet 1..0 = soaked to dry, veil: false = without it.
//                           Usual for 26 B: handR { pose: "cheek" }, handL { at, pose: "pull" }, ribbon: { scrap: 0..1 } = the short piece round her own neck, loose to pulled tight in handL (also on the road)
//          handL, handR,    HER left (ring) and right hand: [px, py] or { at, pose: "open" | "pull" | "cup" | "limp", dir }, null = hangs by itself.
//                           hands: [L, R] or { L, R } works too. "grip" = closed round his wrist, dir = direction of his forearm, only in pose "hug";
//                           elsewhere it is drawn as "pull". Only in pose "stand" with the head on: "clasp" = both hands at the bow,
//                           "cheek" = her head rests in this hand (tilt the head to the same side); both find their place without at
//          lean,            degrees she leans further towards her hands
//          head: { mode,    "on" | "side" | "held" (off the neck between her hands at x, y; shot 12) | "off" (see HEAD_MODES), or the bare string
//                  x, y,    centre of the head in px, placed exactly; else it hangs or sits by itself
//                  yaw, pitch, tilt (= roll, + clockwise), look: [px, py] on the screen, talk 0..1, swing: { x, y, roll } },
//                  face,    see FACES, or on the way between two: { from: "tender", to: "plead", mouth: 0..1, eyes: 0..1 } (let the mouth go first)
//                  lids: 0..1 closed,   tear: { eye: "L" | "R", run: 0..1 } falls straight down on the screen, her own left or right eye
//                  yaw of the head: 0 to 50 or 82 to 90; between them the side hair fades over and must not be held on screen
//                  behind: true  the hanging head lies in the layer back, behind skirt and arm (shot 15 A); leave it out when it swings out beside her hip (15 B)
//          ribbon: { slack, drop },   drop = free ribbon from collar to bow in k: 2.1 behind her hip (walk), .5 beside his ear (bend)
//          light: { from: [px, py], a },
//          t, past,         past(s) = the same options s seconds ago: head, hair and skirt follow late. Give it in every moving shot
//          flat: "#hex",    the same figure as one flat colour (wall shadow, outline)
//          roomTip,         degrees the room is tipped: turns the whole figure round x, y. Hands and head points are given in the untipped room
//          owner })         name in the limb checks
//   -> { back, front, hands, head, svg, miss, handL, handR, collar, chin, eyes, at }     back = behind him, hands = over his tie, head = head, hair, ribbon
//   nellHead({ x, y, k, yaw, pitch, tilt, look: [px, py], talk, face, lids, tear, hair: "hang" | "floor", hairOver: 0..1 (floor hair over her face, 1 = hidden),
//              ribbon: "bow" | "hang" | "floor" | "none", ground: y of the floor (about y + .6 k at tilt -48, y + .32 k at tilt -67), light, past, flat })
//   -> { back, front, svg, at }     swing(track, t) -> { x, y, roll }     nellRibbon({ from, to, k, slack }) -> svg
//   The kiss on the knot (6 B) needs no body: nellHead({ x, y, k, pitch: 30, tilt: -10, look: [x above him], ribbon: "none" }), chin and mouth behind the knot.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import { logArm, logHand, logHead, logLeg } from "./limbs.mjs";
import * as body from "./legend-gr-nell/nell.mjs";
import * as skull from "./legend-gr-nell/nell-head.mjs";
import { nib } from "./legend-gr-nell/ink.mjs";

export const POSES = ["stand", "kneelPull", "walk", "bend", "hug", "lunge", "slump", "road", "portrait"];
export const HEAD_MODES = ["on", "side", "held", "off"];
export const FACES = ["tender", "plead", "fear", "cry", "tired", "dead", "alive"];
export const swing = body.swing;

// ---- light of the room: her colours are the paintings' under "tv"; in another mood each is multiplied by what that mood does to its material
const KEYS = { hair: "cop", dress: "pink", skin: "nellSkin", ribbon: "green" };
GR.mood("tv");
const now = () => ({ ...Object.fromEntries(Object.entries(KEYS).map(([m, key]) => [m, GR.M[key]])), rim: GR.moodRim() });
const TV = now();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const material = ([r, g, b]) => {
  const hi = Math.max(r, g, b), sat = hi ? (hi - Math.min(r, g, b)) / hi : 0;
  if (g > r * 1.15 && g >= b) return "ribbon";
  if (b > r) return hi > 200 && sat > .2 ? "rim" : null;   // cold light on an edge; violet shadow and ink stay
  return sat > .6 ? "hair" : hi < 185 && sat > .3 ? "dress" : "skin";
};
function relight(svg) {
  const gain = {};
  for (const [m, h] of Object.entries(now())) { const a = rgb(TV[m]), b = rgb(h); gain[m] = b.map((v, i) => v / Math.max(1, a[i])); }
  if (Object.values(gain).flat().every((v) => Math.abs(v - 1) < .004)) return svg;
  const seen = new Map();
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (h) => {
    if (!seen.has(h)) { const c = rgb(h), m = material(c); seen.set(h, m ? "#" + c.map((v, i) => Math.round(Math.min(255, v * gain[m][i])).toString(16).padStart(2, "0")).join("") : h); }
    return seen.get(h);
  });
}
const flatten = (svg, hex) => svg.replace(/(fill|stroke|stop-color)="(?!none)[^"]*"/g, `$1="${hex}"`).replace(/ (stop-|fill-|stroke-)?opacity="[^"]*"/g, "");
// Every drawing gets its own ids, so that she can stand in a picture twice (mirror, wall shadow).
function finish(layers, flat, tip, fixed) {
  const u = GR.uid("n");
  return layers.map((s) => {
    if (!s) return "";
    s = s.replace(/\bid="([^"]+)"/g, `id="$1${u}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${u})`);
    s = flat ? flatten(s, flat) : fixed ? s : relight(s);
    return tip ? `<g transform="rotate(${tip.join(" ")})">${s}</g>` : s;
  });
}

// ---- the film's words -> hers
const checkFace = (face) => { for (const f of typeof face === "object" ? [face.from, face.to] : [face]) if (!FACES.includes(f)) throw new Error(`nell: face "${f}" is not drawn yet (${FACES.join(", ")})`); };
const hand = (h, hug) => { if (!h) return null; if (Array.isArray(h)) return { at: h, pose: "open" }; const pose = h.pose ?? "open"; return { ...h, pose: pose === "grip" && !hug ? "pull" : pose }; };
function translate(o) {
  const [L, R] = Array.isArray(o.hands) ? o.hands : [o.hands?.L, o.hands?.R];
  const h = typeof o.head === "string" ? { mode: o.head } : { mode: "on", ...o.head }, face = h.face ?? "tender";
  if (!POSES.includes(o.pose)) throw new Error(`nell: pose "${o.pose}" is not drawn yet (${POSES.join(", ")})`);
  if (!HEAD_MODES.includes(h.mode)) throw new Error(`nell: head mode "${h.mode}" is not drawn yet (${HEAD_MODES.join(", ")})`);
  checkFace(face);
  const head = { ...h, ...(h.swing ?? {}) }; delete head.swing;
  const roll = h.tilt ?? h.roll; if (roll != null) head.roll = roll;
  const light = { ...o.light, from: [o.light.from[0] - o.x, o.light.from[1] - o.y + 3 * o.k] };   // hers is a direction
  const bride = o.wear === "bride" || o.pose === "road" ? { dress: "satin", wet: o.wet ?? 1 } : o.pose === "portrait" ? { head: { ...head, face: "alive" } } : {};
  if (bride.dress && !["stand", "road"].includes(o.pose)) throw new Error(`nell: the wedding dress is drawn for "stand" and "road", not for "${o.pose}"`);
  return { ...o, light, handL: hand(o.handL ?? L, o.pose === "hug"), handR: hand(o.handR ?? R, o.pose === "hug"), head, ...bride };
}
const DEF = { x: 540, y: 1680, k: 220, yaw: 0, pose: "stand", light: { from: [120, 1520], a: .9 }, ribbon: {}, t: 0, owner: "nell" };
const full = (o) => ({ ...DEF, ...o, light: { ...DEF.light, ...o.light } });

export function nell(o0 = {}) {
  const f = full(o0), o = translate(f);
  if (f.past) o.past = (s) => translate(full(f.past(s)));
  const n = body.nell(o), tip = f.roomTip ? [f.roomTip, f.x, f.y] : null, at = tip ? turned(n.at, tip) : n.at;
  const [back, front, hands, head] = finish([n.back, n.front, n.hands, n.head], f.flat, tip, f.pose === "portrait");
  if (!f.flat && f.pose !== "portrait") log(o, at, f.owner);
  return { back, front, hands, head, svg: back + front + hands + head, miss: n.miss, handL: at.gripL, handR: at.gripR, collar: at.collar, chin: at.chin, eyes: [at.eyeL, at.eyeR], at };
}
function turned(at, [deg, x, y]) {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  return Object.fromEntries(Object.entries(at).map(([k, [a, b]]) => [k, [x + (a - x) * c - (b - y) * s, y + (a - x) * s + (b - y) * c]]));
}
function log(o, at, owner) {
  const k = o.k, sn = Math.sin(o.yaw * Math.PI / 180), side = Math.abs(sn) > .7;
  for (const s of ["L", "R"]) {
    const h = o["hand" + s], W = at["wrist" + s], G = at["grip" + s], d = s === "L" ? 1 : -1, len = Math.hypot(G[0] - W[0], G[1] - W[1]) || 1, fist = h?.pose === "pull" || h?.pose === "grip";
    // drawn length from wrist to fingertip, in head heights: her far fist in the pull is the big one, all others are small on purpose, as painted
    const size = o.pose === "kneelPull" && fist && s === "R" ? .58 : fist ? .45 : { cup: .46, open: .41, cheek: .46, clasp: .35 }[h?.pose] ?? .37;
    const tip = [0, 1].map((i) => W[i] + (G[i] - W[i]) / len * size * k);
    // no cuff and no glove: the sleeve is rolled at the elbow, forearm and hand are one bare shape
    logArm({ owner: `${owner}.${s}`, shoulder: at["shoulder" + s], elbow: at["elbow" + s], wrist: W, headH: k, headW: .8 * k, handLen: size * k, sleeveW: .27 * k, midX: at.waist[0], side, under: d * sn > .02 || !!h?.behind, holding: fist, real: [1.3, 1.21] });
    logHand({ owner: `${owner}.${s}`, wrist: W, tip, grip: G, pose: fist ? "grip" : "open", headH: k, ...(h?.touch ? { touch: h.touch } : {}) });
    if (["bend", "hug", "kneelPull", "lunge", "slump", "road"].includes(o.pose) || o.dress) continue;   // no leg to measure: skirt, chair and husband cover them, or they lie under the skirt
    // the skirt hides hip and knee, so only the ankle is a drawn point; the knee is logged halfway, where it bends under the cloth
    const hip = at["hip" + s], ankle = at["ankle" + s], knee = o.pose === "walk" ? at["knee" + s] : [0, 1].map((i) => (hip[i] + ankle[i]) / 2);
    logLeg({ owner: `${owner}.${s}`, fig: owner, hip: o.pose === "walk" ? [0, 1].map((i) => 2 * knee[i] - ankle[i]) : hip, knee, ankle, heel: ankle, toe: [ankle[0] + sn * .25 * k, ankle[1] + .24 * k], pelvis: at.waist, headH: k, fwd: [sn, 0], planted: o.pose !== "walk" });
  }
  const loose = o.pose === "road" && ![o.handL, o.handR].some((h) => h?.pose === "cheek");   // on the road her head lies beside the neck on purpose
  if (o.head.mode === "on" && !loose) {
    const c = [0, 1].map((i) => (at.eyeL[i] + at.eyeR[i]) / 2), roll = o.head.roll ?? 0, yaw = Math.abs(((o.head.yaw ?? o.yaw) + 540) % 360 - 180);
    logHead({ owner, head: c, rot: roll, headH: k, headW: .8 * k, jaw: at.chin, neckTop: at.neck, neckBase: at.collar, view: yaw > 115 ? "back" : yaw > 55 ? "side" : "front" });
  }
}

export function nellHead(o0 = {}) {
  const conv = (q) => {
    const o = { x: 540, y: 900, k: 500, ribbon: "bow", hair: "hang", light: DEF.light, ...q }; o.roll = o.tilt ?? o.roll ?? 0;
    const from = o.light.from ?? DEF.light.from; o.light = { a: .9, ...o.light, from: [from[0] - o.x, from[1] - o.y] };   // hers is a direction
    if (o.look) { const a = -o.roll * Math.PI / 180, dx = o.look[0] - o.x, dy = o.look[1] - o.y, v = [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)], l = Math.max(Math.hypot(...v), o.k * 1.65); o.look = v.map((q) => q / l); }
    return o;
  };
  const o = conv(o0); if (o0.past) o.past = (s) => conv(o0.past(s));
  checkFace(o.face ?? "tender");
  const h = skull.nellHead(o), [back, front] = finish([h.back, h.front], o0.flat);
  return { back, front, svg: back + front, at: h.at };
}

// A loose piece of her ribbon between two points: straight when taut, sagging in the room when slack.
export function nellRibbon({ from, to, k = 220, slack = 0, flat } = {}) {
  const D = [to[0] - from[0], to[1] - from[1]], l = Math.hypot(...D) || 1, u = [-D[1] / l, D[0] / l], w = .06 * k;
  const pts = (off, wide) => [0, .2, .4, .6, .8, 1].map((q) => { const s = Math.sin(q * Math.PI) * slack * l; return [from[0] + D[0] * q + u[0] * (off + s * .3), from[1] + D[1] * q + u[1] * (off + s * .3) + s * .2, wide]; });
  return finish([nib(pts(0, w * 1.28), GR.E.ink) + nib(pts(0, w), "#133034") + nib(pts(w * .15, w * .62), "#265449") + nib(pts(w * .32, w * .1), "#568462")], flat)[0];
}

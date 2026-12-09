// Boy K (head K of the big kids), traced from sheet B3 (/mnt/project-files/base-folklore/sheets/kelpie/B3.png, x4 + paper recoloured by
// trace/boyk/prep.py; seeds trace/boyk-seeds.json -> trace/boyk/<view>.json.gz). Six heads with the navy cable jumper's rib collar:
// front (smile) | tq (laugh, 3/4 to screen-right, head tipped back) | profile (laugh) | back | shock (small "oh") | scream.
// He has no body of his own: he is a HEAD-SWAP actor on Isla's body (the "big kid" build, cast/isla.mjs):
//   drawIsla({ view, ..., look: { head: BOYK_HEAD, colors: {...} } })      // Isla's front/tq/profile/back take his front/tq/profile/back head;
//                                                                         // her close-ups p1..p4 (smile, laugh, shock, scream) take his front, tq, shock, scream
//   BOYK_HEAD = { actor: rawBoyK, views: { p1: "front", p2: "tq", p3: "shock", p4: "scream" } }   (no change needed in isla.mjs: actor.mjs donorHead does it)
//   boykOn(opts) = drawIsla with the swap already set; opts as drawIsla (view, x, y, H, pose, flip, id, expr, look). look.colors recolours his parts by part name
//   (cap, hair, jumper, collar ...) for the seats: cap #c9922e (seat 3), #6b4429 (4), #6a7f96 + hair #2b2024 (5, the sheet's own), #9b5a2c (7), #5f6b3a (8).
//   Head parts that move onto the body: cap, hair, ear/earN/earF, face (cap, hair, ears, face + freckles, blink, talk, blush); Isla's neck, collar and jumper stay.
// Standalone: drawBoyK({ view, x, y, H, pose, flip, id, expr, look }) -> SVG group string
//   view  "front" | "tq" (default) | "profile" | "back" | "shock" | "scream" | "close" (expr smile = front | laugh = tq | shock | scream)
//   x, y  the chin's centre in the drawing (y UP in head units is the sheet's; on screen y = the chin); H = head height px (crown to chin = 1, as every actor)
//   pose  { neck, head } deg (+ = counter-clockwise), blink 0..1 (front, shock, scream), mouth 0..1 (front, shock); at: [dx, dy] H
// Parts: cap (ribbed bonnet, grey-blue), hair (tuft + nape), face (skin + freckles), ear/earN/earF, neck, collar (rib), jumper (shoulders).
// Size: head 1 H crown to chin (cap top = Isla's bonnet top); on Isla's body he stands 4.28 H crown to sole (look.body { w, h } scales the seat: 5 = 1.15 / 1.10 -> 4.7 H).
// Neck fit: the head bone's pivot is the neck's centre at the jaw (x per view below), 0.1 H above the chin, the same height as Isla's head joint
//   (3.4 = chin 3.28 + 0.12), so his chin lands where Isla's chin was and his neck centre on hers; the rib collar of the body covers the join.
import { makeActor } from "./actor.mjs";
import { BONES, HEAD } from "./rig.mjs";
import { drawIsla } from "./isla.mjs";

const NECK_X = { front: 0, tq: 0.13, profile: -0.11, back: 0, shock: -0.18, scream: -0.21 };   // neck centre at the jaw, head units from the chin's centre
const PIV_Y = 0.1;
const B = { pelvis: BONES.pelvis, torso: BONES.torso, neck: BONES.neck, head: BONES.head };
const rig = (v, order, headParts) => ({
  joints: { root: [0, -0.8], chest: [NECK_X[v], -0.45], neck: [NECK_X[v], -0.12], head: [NECK_X[v], PIV_Y] }, bones: B,
  bind: { ...HEAD(headParts), neck: "neck", backing: "torso", collar: "torso", jumper: "torso" }, hidden: [], order: ["backing", ...order],
});
const FACE = ["jumper", "neck", "collar", "cap", "hair", "ear", "face"];
export const RIG = {
  front: rig("front", ["jumper", "neck", "collar", "cap", "hair", "earN", "earF", "face"], ["cap", "hair", "earN", "earF", "face"]),
  tq: rig("tq", FACE, ["cap", "hair", "ear", "face"]),
  profile: rig("profile", FACE, ["cap", "hair", "ear", "face"]),
  shock: rig("shock", FACE, ["cap", "hair", "ear", "face"]),
  scream: rig("scream", FACE, ["cap", "hair", "ear", "face"]),
  back: rig("back", ["jumper", "neck", "collar", "earN", "earF", "cap", "hair"], ["cap", "hair", "earN", "earF"]),
};
export const EXPR = { smile: "front", laugh: "tq", shock: "shock", scream: "scream" };
const rawBoyK = makeActor({ dir: new URL("./trace/boyk/", import.meta.url), RIG, EXPR, name: "boyk" });   // the donor actor: its tq face part still holds the neck filler's placeholder colour
export const drawBoyK = Object.assign((o = {}) => neckFiller(rawBoyK(o)), rawBoyK);   // standalone: the filler takes the traced collar's colour (no khaki bar on his navy collar, Fable 9 Dec batch 3 fix 1)
// his heads on Isla's body (her close-up views are named p1..p4)
export const BOYK_HEAD = { actor: rawBoyK, views: { p1: "front", p2: "tq", p3: "shock", p4: "scream" } };
// the same with his own neck as a head part (bound to the head bone): boykOn draws it under Isla's collar in place of her neck, so the
// jaw / neck join is his drawing (her neck was cut for a different head and left a paper gap under his tilted jaw)
const RIGN = Object.fromEntries(Object.entries(RIG).map(([v, r]) => [v, { ...r, bind: { ...r.bind, neck: "head" } }]));
const BOYK_HEAD_N = { actor: makeActor({ dir: new URL("./trace/boyk/", import.meta.url), RIG: RIGN, EXPR, name: "boykn" }), views: BOYK_HEAD.views };
// Isla's drawings carry a "backing" (one under-silhouette of the body that fills the seams and gives the outline); in her close-ups
// (p1..p4) it has a neck stub and a hair-tuft spike above the collar, which peek out beside his jaw as a reddish scrap.
// boykOn drops peach flecks from the collar and clips the backing to the collar's top edge (+0.07 H): the body outline stays, the neck stub goes (his neck part has its own
// outline). Her braids (braidN / braidF, close-ups) are hers too and dropped. Groups hold paths only, so the regexes are safe.
let nClip = 0;
function tidy(svg, H) {
  svg = svg.replace(/<g data-part="braid[NF]?">.*?<\/g>/gs, "");
  // her collar part also holds a few skin-coloured flecks (the same paper-edge scraps as in her neck gap): peach paths in a collar are dropped
  svg = svg.replace(/(<g data-part="collar">)(.*?)(<\/g>)/s, (_, a, b, c) => a + b.replace(/<path d="[^"]*" fill="#(?:e|f)[0-9a-f](?:a|b|c|d|e|f)[0-9a-f][0-9a-f]{2}"\/>/g, "") + c);
  const col = svg.match(/<g data-part="collar">(.*?)<\/g>/s); if (!col) return svg;
  const ys = [...col[1].matchAll(/ d="([^"]*)"/g)].flatMap((m) => (m[1].match(/-?\d+\.?\d*/g) ?? []).map(Number).filter((_, k) => k % 2 === 1));
  if (!ys.length) return svg;
  const id = "bkclip" + nClip++, y = Math.min(...ys) + 0.07 * H;
  return svg.replace('<g data-part="backing">', `<clipPath id="${id}"><rect x="-99999" y="${y.toFixed(1)}" width="199999" height="199999"/></clipPath><g data-part="backing" clip-path="url(#${id})">`);
}
function hisNeck(svg) {   // his neck (the donor's group, the last neck group) moves to just before her collar: it covers her neck's gaps and is over it
  const re = /<g data-part="neck">.*?<\/g>/gs, all = [...svg.matchAll(re)];
  if (all.length < 2 || !svg.includes('<g data-part="collar">')) return svg;
  const mine = all[all.length - 1][0];
  let out = svg.replace(mine, "");
  return out.replace('<g data-part="collar">', mine + '<g data-part="collar">');
}
// The seat's cap and hair colours (look.colors.cap, .hair; seat 5 hair #2b2024): the generic recolour turns the cap's grey rib shades into green and loses the brim and rib lines on a warm
// cap (seat 7 read as a bowl haircut). The cap is recoloured here instead: the main fill -> the seat colour, the rib shades -> 0.58 x it (seat 7: #5a341a),
// the brim shade -> 0.72 x it; near-black ink untouched. The grey cap-coloured flecks inside the hair part follow (tq / profile / shock / scream).
const hex2 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), toHex = (a) => "#" + a.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
const lumH = (c) => { const [r, g, b] = hex2(c); return 0.299 * r + 0.587 * g + 0.114 * b; };
const isGrey = (c) => { const q = hex2(c); return Math.max(...q) - Math.min(...q) < 24; };
function capColor(svg, target, hair, sw = 0) {   // target: the cap colour (or null), hair: the hair colour (or null)
  const t = target && hex2(target), f = (k) => toHex(t.map((v) => v * k)), dark = t && lumH(target) < 110, to = (c) => lumH(c) >= 95 ? target : lumH(c) >= 75 && !dark ? f(0.72) : f(0.58);   // dark caps (seat 4, 7): the brim shade takes the rib colour too, or the brim line vanishes in the cap colour
  return svg.replace(/<g data-part="(cap|hair|ear|face|earN|earF)">(.*?)<\/g>/gs, (m, part, body) => `<g data-part="${part}">` + body.replace(/fill="(#[0-9a-f]{6})"/g, (mm, c) => {
    if (lumH(c) < 45) return mm;                                           // ink
    if (part === "hair" && hair && !isGrey(c)) return `fill="${hair}"`;       // the hair's own brown (the generic recolour keys on the grey flecks)
    // rib / brim shade paths of the cap (lum 45..94, not the main fill): stroked in their own colour at sw px so the rib lines and the brim keep their weight at small sizes (seat 7 at 50-66 px read as a bowl haircut, Fable 9 Dec batch 3 fix 2)
    return t && (part === "cap" || isGrey(c)) ? `fill="${to(c)}"${part === "cap" && sw && lumH(c) < 95 ? ` stroke="${to(c)}" stroke-width="${sw}" stroke-linejoin="round"` : ""}` : mm; }) + "</g>");
}
// His own traced jumper / collar in a close-up (navy, #32323f main, #25222a cable shade, ink below lum 29): the generic recolour finds no fill above lum 60 on it
// and does nothing, so: main -> the seat's jumper colour, shade -> 0.72 x it, ink untouched (the cable lines keep their weight).
function jumperColor(svg, target) {
  const t = hex2(target);
  return svg.replace(/<g data-part="(jumper|collar)">(.*?)<\/g>/gs, (m, part, body) => `<g data-part="${part}">` + body.replace(/fill="(#[0-9a-f]{6})"/g, (mm, c) => {
    const l = lumH(c); return l < 29 ? mm : l < 45 ? `fill="${toHex(t.map((v) => v * 0.72))}"` : `fill="${target}"`; }) + "</g>");
}
// tq neck filler (trace/boyk/neckfix.py): the last two paths of his tq face part (the wedge is in the traced face blob) lie over the notch in Isla's collar where his neck's ragged tip showed: a collar-coloured wedge (the last-but-one path of the face group) and its ink line. The generic recolour leaves the wedge in the trace's colour; here it takes the lightest collar fill actually drawn (recoloured seats follow).
export function neckFiller(svg) {
  const m = svg.match(/(<g data-part="face">)((?:(?!<\/g>).)*)(<\/g>)/s), col = svg.match(/<g data-part="collar">(.*?)<\/g>/s);
  if (!m || !col || !/ fill="#2b140b"\/>$/.test(m[2]) || !m[2].includes("#8e75")) return svg;
  const fills = [...col[1].matchAll(/fill="(#[0-9a-f]{6})"/g)].map((q) => q[1]).filter((c) => lumH(c) > 45);
  if (!fills.length) return svg;
  const light = fills.reduce((a, c) => (lumH(c) > lumH(a) ? c : a));
  const body = m[2].replace(/fill="#8e75[0-9a-f]{2}"/, `fill="${light}"`);
  return svg.replace(m[0], m[1] + body + m[3]);
}
export const boykOn = (o = {}) => {
  const cap = o.look?.colors?.cap, hair = o.look?.colors?.hair, look = cap || hair ? { ...o.look, colors: Object.fromEntries(Object.entries(o.look.colors).filter(([k]) => k !== "cap" && k !== "hair")) } : o.look;
  // close-ups (smile / laugh / shock / scream): his OWN traced head-and-shoulders (neck, rib collar and cable jumper centred under his chin as the sheet draws them)
  // instead of Isla's, whose collar sat off his jaw and whose jumper is her olive one
  const jc = o.view === "close" && (o.look?.colors?.jumper ?? o.look?.colors?.collar);
  let svg = o.view === "close" ? rawBoyK({ ...o, look })
    : tidy(hisNeck(drawIsla({ ...o, look: { ...(look ?? {}), head: BOYK_HEAD_N } })), o.H ?? 100);
  if (jc) svg = jumperColor(svg, jc);
  if (cap || hair) svg = capColor(svg, cap, hair, cap ? Math.max(0.8, 0.012 * (o.H ?? 100) * (o.look?.body?.h ?? 1)) : 0);
  return neckFiller(svg);   // last, so it takes the collar colour actually drawn (body AND close-up: Fable 9 Dec batch 3 fix 1, the khaki bar on navy / teal)
};

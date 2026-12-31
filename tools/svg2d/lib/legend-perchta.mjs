// Frau Perchta: the family rigs (T3, 2 Dec 2026): leni(st,t), sepp(st,t), mama(st,t). Code-drawn SVG, deterministic (hash(), no Math.random,
// no clock). Spec: storyboards/series/legend/perchta/DESIGN-PEOPLE.md sections 0-3. Rig units are cm, feet at 0, up = -y. Perchta is another file.
//
// T6 (2 Dec 2026) ADDITIONS.
// PAGE IDS: call P.resetIds() ONCE per page/frame (never per figure): gradient/clip ids come from a counter and the first definition wins.
// PROPS: held bowl/pot/ladle are the sets lib's (S.bowl/S.pot/S.ladle); the page needs S.defs(). The rig places them (P.props) and draws gripping hands after them.
// BED POSES (leni: bed-freeze quilt-up eyes-to-sepp bed-pretend hold-breath the-idea; sepp: asleep quilt-back belly-close stiff the-tap) return, besides r.svg:
//   r.pillow (draw first), r.svg (body, head, arms), then the QUILT (sets lib, from r.quilt: band path points, mound contour, dome top, px), then r.over (hands on the band, neat braid).
//   ORDER: pillow, body, quilt, over. The rig clips its own body below the quilt edge. st keys: quiltUp (0..1), dome (Sepp end-on belly dome height), part (Leni sit|step), say, stage.
// RESCUE POSES (leni): out-of-bed window-reach turn bowl-up the-wait; (mama): pot-bang ladling ladle-point set-bowl; (sepp): seated, stool-tiptoe.
// OPEN (asked): the spec trunk 40 deg conflicts with mound 12 / pillow top 3.8 over the crown; the rig uses about 14 deg with the head propped by the pillow.
// PLACEMENT.  const r = L.leni({ x, y, k, flip, pose, light, ... }, t);  r.svg is a <g> already placed:
//   x, y   px of the contact point: the floor under the feet (standing/seated poses), or the MATTRESS surface under the head (bed poses)
//   k      px per cm (default 8)           flip  1 | -1 (mirror about the x axis; the key light stays on its screen side)
//   Returned: { svg, anchors:{ head, mouth, eyeL, eyeR, wrL, wrR, collar, ... } (px), quiltEdge:[[x,y]...] px (bed poses: the polyline the quilt
//   edge must cover; the rig is clipped to what is ABOVE it), quiltY (px, lowest point of that edge), quiltCm, floorY }.
//   The quilt, bed, bench, table, bowl, ladle ... belong to the sets lib: poses name the contact (hand ON the band, spoon in the hand) and
//   expose the anchors; standIns(who, pose) gives grey stand-in props in rig cm for sheets only.
//   resetIds() once per frame (clipPath/gradient ids are counted).
//
// st KEYS (all optional).  Common to the three:
//   pose      preset name (below) default "stand"                  light  "warm" | "moon"  (default warm)
//   view      "front" 0 | "3q" 40 | "side" 90 | "back" 180 | number deg (-180..180, + = turns to screen-right)  default: the pose's own
//   key       -1 | 1  screen side the key light comes from (shade on the other side; cold rim on this side), default -1
//   hands     "mitten" | "lobes"  (default: the pose's own; close shots use lobes)
//   breathe   0..1 chest/belly amount (Leni 0.6 cm, Sepp 1.5 cm, Mama 0.8 cm; period 3.2 s calm, 1.4 s scared: st.breatheT s, default per char)
//   hold      0..1 (breath held, cheeks +6 %)  blink 0..1 (4 frames)  eyeOpen 0..1.4  look -1..1  lookY -1..1
//   headTurn  -60..60 deg   headTilt -25..25 deg   headNod -20..30 deg   (these three are the head-join proof range)
//   browIn, browOut -1..1 (x 0.8 cm)   talk 0..1  mouth "rest"|"o"|"wide"|"press"|"tremble"   expr  expression key (below)
//   lean deg (forward, 0)  tremble 0..1 (3 Hz, 0.5 cm)  seed (hair/strand hash, default 0)
// Leni extras:  quiltUp 0..1 (bed-quilt-up: hands lift the band)  reach 0..1 (window reach)  armsUp 0..1  tiptoe 0..1
//   braidFront L/R 0..1 (0 hangs down the back, 1 lies over the shoulder)  blushFade 0..1  braidSwing deg -25..25 (tip lag)
// Sepp extras:  belly -0.3..1.2 (1 normal round)  bellyJiggle 0..1 (spring 4 Hz, 1.2 cm)  gap 0..1  button4 deg swing  straw 0..1
//   slump 0..1  tuck 0..1  tiptoe 0..1  reachUp 0..1  chew 0..1  cheekFull L/R 0..1  grin 0..1  glint 0|1  footSwing 0..1  cowlick deg
// Mama extras:  weight -1..1  hipFist 0|1  potBang 0..1  ladle 0..1  point 0..1  pointDrop 0..1  setBowl 0..1  shiver 0..1  stern 0..1
//   tired 0..1  strand deg (swing)  blow 0..1
// POSES  Leni: bed-freeze(1) quilt-up(3) eyes-to-sepp(5) seated-supper(6,10) at-door(11) bed-pretend(12) hold-breath(13) the-idea(17) out-of-bed(18a)
//   window-reach(18b) turn(18c) bowl-up(18d) the-wait(19) the-stare(21).  Sepp: asleep(5,12,13) supper-slump(6) fish-poke(10) stool-tiptoe(11a)
//   caught(11b) quilt-back(14) belly-close(15) stiff(16) the-tap(19) morning(20) bowl-push(21).  Mama: pot-bang(6a) ladling(6b) ladle-point(6c)
//   set-bowl(8).  Every character also has "stand" (turnaround).  EXPRESSIONS  Leni: L-freeze L-over-edge L-hold L-idea L-plead L-watch L-stare.
//   Sepp: S-pout S-idea S-bliss S-caught S-asleep S-terror S-empty.  Mama: M-tired M-strict M-soft M-careful M-shiver.
// BED POSES draw only what shows over the quilt edge; quiltCm = height of the edge above the mattress that the pose expects (head sunk 30 % in a
//   pillow 12 cm thick): Leni 1: 21 at the chin curving to 16 at the shoulder; the sets lib draws the quilt, curving round the neck.
import * as L from "./legend.mjs";
import { attachedNeck, neckPoints, logHead } from "./limbs.mjs";
import * as S from "./legend-perchta-sets.mjs";   // the bowl, pot and ladle are the sets lib's (one design per object): poses hold the real ones

const { INK, hash, mix, lerp, clamp } = L;
const D = Math.PI / 180;
const f2 = (v) => +(+v).toFixed(2);
let UID = 0;
export function resetIds() { UID = 0; L.resetIds(); }
const uid = (p) => `${p}${UID++}`;
const OW = 1.2, IW = 0.7;           // outer contour / inner line width (spec rule 0)
const RIM = "#bfe0ff";
let RIMCOL = RIM;
const STRAW = { warm: "#ffd23f", moon: "#f4d35e", shade: "#c9983a" };

// ---------------------------------------------------------------- paths
function spath(pts, close = false, noM = false) {
  const N = pts.length, g = (i) => (close ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  let d = noM ? "" : `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  const m = close ? N : N - 1;
  for (let i = 0; i < m; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${f2(p1[0] + (p2[0] - p0[0]) / 6)},${f2(p1[1] + (p2[1] - p0[1]) / 6)} ${f2(p2[0] - (p3[0] - p1[0]) / 6)},${f2(p2[1] - (p3[1] - p1[1]) / 6)} ${f2(p2[0])},${f2(p2[1])}`;
  }
  return d + (close ? " Z" : "");
}
const lin = (pts, close = false) => "M" + pts.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L") + (close ? " Z" : "");
const shape = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${o.stroke === false ? "" : ` stroke="${o.ink ?? INK}" stroke-width="${o.w ?? OW}" stroke-linejoin="round" stroke-linecap="round"`}${o.extra ? " " + o.extra : ""}/>`;
const line = (d, col = INK, w = IW, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
function clipShade(outD, shadeD, fill, op = 1) { const id = uid("sc"); return `<clipPath id="${id}"><path d="${outD}"/></clipPath><path d="${shadeD}" fill="${fill}" opacity="${op}" clip-path="url(#${id})"/>`; }
let KPX = 8;   // px per cm of the figure being drawn (set in figureCore): the rim is sized in px
// a cold rim, INSIDE the shape only (FIX 1, 2 Dec 2026): the shape path itself clips a stroke of ink width + 2 x vis, kept to the key side of the bbox,
// drawn after the fill and BEFORE the ink line, so the ink covers the outer part and only vis (<= 1.5 px at 1080 wide) shows just inside the contour.
function rimClip(outD, lkSide, bbox, col = RIMCOL, inkW = OW, frac = 0.35) {
  const [x0, y0, x1, y1] = bbox, wd = (x1 - x0) * frac, id = uid("rc"), id2 = uid("rd"), vis = Math.max(0.05, Math.min(0.3, 1.4 / KPX));
  const rx = lkSide < 0 ? x0 - 2 : x1 - wd, rw = wd + 2;
  return `<clipPath id="${id2}"><path d="${outD}"/></clipPath><clipPath id="${id}"><rect x="${f2(rx)}" y="${f2(y0 - 2)}" width="${f2(rw)}" height="${f2(y1 - y0 + 4)}"/></clipPath><g clip-path="url(#${id2})"><path d="${outD}" fill="none" stroke="${col}" stroke-width="${f2(inkW + 2 * vis)}" stroke-linejoin="round" clip-path="url(#${id})"/></g>`;
}
const inkOf = (d, w = OW) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

// a tapered continuous tube along pts (2D) with half-widths ws: one closed path (round caps optional)
function tubeEdges(pts, ws) {
  const Lp = [], Rp = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    Lp.push([p[0] - ty * ws[i], p[1] + tx * ws[i]]); Rp.push([p[0] + ty * ws[i], p[1] - tx * ws[i]]);
  });
  return [Lp, Rp];
}
function tubeD(pts, ws, cap0 = true, cap1 = true) {
  const [Lp, Rp] = tubeEdges(pts, ws), N = pts.length, Rr = Rp.slice().reverse();
  let d = spath(Lp);
  d += cap1 ? ` A${f2(ws[N - 1])},${f2(ws[N - 1])} 0 0 0 ${f2(Rr[0][0])},${f2(Rr[0][1])}` : ` L${f2(Rr[0][0])},${f2(Rr[0][1])}`;
  d += " " + spath(Rr, false, true);
  d += cap0 ? ` A${f2(ws[0])},${f2(ws[0])} 0 0 0 ${f2(Lp[0][0])},${f2(Lp[0][1])}` : "";
  return d + " Z";
}
// a limb: outline + fill + one shade shape (no outline) on the shade side sh (-1 left / 1 right), cold rim on the key side
function limbSvg(pts, ws, c, sh, o = {}) {
  const d = tubeD(pts, ws, o.cap0 !== false, o.cap1 !== false);
  const sp = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    let nx = -ty, ny = tx; if (Math.abs(nx) < 0.25 ? ny < 0 : nx * sh < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * ws[i] * 0.42, p[1] + ny * ws[i] * 0.42];
  });
  const sd = tubeD(sp, ws.map((w) => w * 0.7), true, true);
  let s = shape(d, c.f, { stroke: false }) + clipShade(d, sd, c.s);
  if (o.rim) s += rimClip(d, -sh, bboxOf(pts, Math.max(...ws)), RIMCOL, o.w ?? OW, 0.4);
  return s + inkOf(d, o.w ?? OW);
}
const bboxOf = (pts, m = 0) => [Math.min(...pts.map((p) => p[0])) - m, Math.min(...pts.map((p) => p[1])) - m, Math.max(...pts.map((p) => p[0])) + m, Math.max(...pts.map((p) => p[1])) + m];

// ---------------------------------------------------------------- 3D helpers
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// two-bone IK: root S, target T, lengths l1 l2, pole direction -> { mid, end } (the end is pulled in if out of reach: a reaching arm keeps its length)
function ik3(S, T, l1, l2, pole) {
  let v = sub3(T, S), d = len3(v); const max = (l1 + l2) * 0.9995;
  if (d > max) { v = mul3(v, max / d); d = max; }
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const u = mul3(v, 1 / (len3(v) || 1)), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let p = sub3(pole, mul3(u, dot3(pole, u))); const pl = len3(p) || 1; p = mul3(p, 1 / pl);
  return { mid: add3(add3(S, mul3(u, a)), mul3(p, h)), end: add3(S, mul3(u, d)) };
}
const rotPt = (p, c, deg) => { const a = deg * D, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };

// ---------------------------------------------------------------- hands (FIX 2, 2 Dec 2026): the APPROVED simple hand of limbs.mjs simpleHand(), ported into the rig frame
// ONE silhouette (all ink first, then all skin, no inner lines): a rounded palm + FOUR short round finger lobes side by side (joined, no gaps) + a clear thumb + ONE soft crease in the skin shade.
// H1 rest, H2 fist-grip (thumb folded across the front, on top), H3 over-edge (lobes curl over a band, thumb hidden), H4 flat palm, H5 carry (thumb on the rim, lobes under),
// H6 pinch (thumb under, lobes on top), H7 one lobe up from a fist, H8 open reach.  Frame: wrist at 0,0, fingers up (-y), the thumb at -x (o.side -1 mirrors it); units cm for a 9.8 wide hand (palm 8.6 + ink).
//   lens: lobe lengths cm (index nearest the thumb first); fan: lobe angle deg; th: thumb [base, ctrl, tip] (a curved capsule); thw: thumb width; fist: crease across the finger bases; up: one lobe stands up.
const HAND = {
  H1: { lens: [3.2, 4.0, 3.6, 2.8], fan: [-4, 0, 3, 6], th: [[-3.6, -2.2], [-5.6, -3.2], [-5.4, -6.0]] },
  H2: { lens: [1.1, 1.4, 1.3, 1.0], fan: [0, 0, 0, 0], th: [[-3.5, -1.7], [-5.4, -4.7], [-2.4, -4.9], [-0.2, -4.5]], thw: 2.3, fist: 1 },
  H3: { lens: [3.0, 3.6, 3.4, 2.8], fan: [0, 0, 0, 0], th: null },
  H4: { lens: [5.8, 6.8, 6.2, 5.0], fan: [-3, -1, 1, 3], th: [[-3.6, -2.4], [-6.6, -3.4], [-7.4, -7.8]] },
  H5: { lens: [3.0, 3.6, 3.4, 3.0], fan: [0, 0, 0, 0], th: [[-3.6, -3.0], [-6.6, -5.8], [-8.6, -4.6]] },   // carry: held sideways (ang +-90) the lobes lie under the bowl, the thumb climbs the wall and ends over the rim
  H6: { lens: [2.4, 3.0, 2.8, 2.4], fan: [0, 0, 0, 0], th: [[-3.4, -2.6], [-7.0, -5.4], [-3.4, -9.0]] },
  H7: { lens: [1.1, 1.4, 1.3, 1.0], fan: [0, 0, 0, 0], th: [[-3.5, -1.7], [-5.4, -4.7], [-2.4, -4.9], [-0.2, -4.5]], thw: 2.3, fist: 1, up: [1.07, 5.2, -12] },
  H8: { lens: [5.6, 6.8, 6.4, 5.2], fan: [-9, -3, 3, 9], th: [[-3.6, -2.4], [-7.0, -3.2], [-8.4, -6.8]] },
};
// hand(type, { w palm width cm, ang deg, side +1 / -1 mirrors, skin {f,s}, at [x,y] }); no rim on hands (FIX 1): the skin is the character's skin under the scene light
export function hand(type, o) {
  const H = HAND[type] || HAND.H1, sc = (o.w ?? 7.5) / 9.8, sk = o.skin;   // outer silhouette (palm + ink) is 9.8 at scale 1: Leni 7.5, Sepp 7, Mama 9 across
  const LW = 2.3, FX = [-3.2, -1.07, 1.07, 3.2], FY = -5.5, parts = [];   // each: [d, width]
  H.lens.forEach((l, i) => { const a = (H.fan[i] || 0) * D; parts.push([`M${FX[i]},${FY} L${f2(FX[i] + Math.sin(a) * l)},${f2(FY - Math.cos(a) * l)}`, LW]); });
  if (H.up) { const [ux, ul, ua] = H.up, a = ua * D; parts.push([`M${ux},${FY} L${f2(ux + Math.sin(a) * ul)},${f2(FY - Math.cos(a) * ul)}`, LW]); }
  if (H.th) { const T = H.th; parts.push([T.length === 3 ? `M${T[0]} Q${T[1]} ${T[2]}` : `M${T[0]} Q${T[1]} ${T[2]} L${T[3]}`, H.thw ?? 2.4]); }
  const palm = `M-4.3,0.3 Q-5,-2.5 -4.35,-5.9 L4.35,-5.9 Q5.05,-2.5 4.2,0.3 Q0,1.5 -4.3,0.3 Z`;
  const g = (col, w0) => `<path d="${palm}" fill="${col}" stroke="${col}" stroke-width="${w0 ? 1.2 : 0}" stroke-linejoin="round"/>` + parts.map(([d, w]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w + w0)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  let s = g(INK, 1.2) + g(sk.f, 0);
  s += H.fist ? `<path d="M-2.6,-5.2 Q0.6,-4.5 3.4,-5.3" fill="none" stroke="${sk.s}" stroke-width="0.35" stroke-linecap="round" opacity="0.55"/>`
    : `<path d="M-2.7,-1.6 Q-0.2,-0.3 2.3,-1.5" fill="none" stroke="${sk.s}" stroke-width="0.35" stroke-linecap="round" opacity="0.6"/>`;
  return `<g transform="translate(${f2(o.at[0])},${f2(o.at[1])}) rotate(${f2(o.ang ?? 0)}) scale(${f2((o.side ?? 1) * sc)},${f2(sc)})">${s}</g>`;
}

// ---------------------------------------------------------------- the body: stacked ellipse sections [h, a half-width, b half-depth, z0 forward offset], seen at yaw phi
function mkBody(keys, phi, adj) {
  const ph = phi * D, cs = Math.cos(ph), sn = Math.sin(ph), asym = Math.sin(2 * ph);
  const sec = (h) => {
    let r;
    if (h >= keys[0][0]) r = keys[0].slice(1);
    else if (h <= keys[keys.length - 1][0]) r = keys[keys.length - 1].slice(1);
    else for (let i = 0; i < keys.length - 1; i++) if (h <= keys[i][0] && h >= keys[i + 1][0]) { const u = (keys[i][0] - h) / (keys[i][0] - keys[i + 1][0]); r = [0, 1, 2].map((j) => lerp(keys[i][j + 1], keys[i + 1][j + 1], u)); break; }
    return adj ? adj(h, r) : r;
  };
  const fa = (dx) => (dx < 0 ? 1 + 0.08 * asym : 1 - 0.2 * asym);
  const X = (h, al0, grow = 0) => { const al = na(al0); const [a, b, z0] = sec(h); const x = (a + grow) * Math.sin(al * D) * cs + (z0 + (b + grow) * Math.cos(al * D)) * sn, xc = z0 * sn; return xc + (x - xc) * fa(x - xc); };
  const edge = (h, side) => { const [a, b, z0] = sec(h), R = Math.hypot(a * cs, b * sn), xc = z0 * sn; return xc + side * R * fa(side); };
  const na = (al) => ((((al + phi + 540) % 360) + 360) % 360) - 180 - phi;   // alpha brought into the window around the view centre
  const vis = (al) => Math.cos((al + phi) * D) > 0.03;
  const clampAl = (al) => Math.max(-90 - phi + 1.5, Math.min(90 - phi - 1.5, na(al)));
  const hs = (h0, h1, step = 3) => { const out = []; const nn = Math.max(2, Math.ceil(Math.abs(h0 - h1) / step)); for (let i = 0; i <= nn; i++) out.push(lerp(h0, h1, i / nn)); return out; };
  const outline = (h0, h1, hem) => {   // closed silhouette between heights, the bottom a smile curve of depth hem.dip
    const L = hs(h0, h1).map((h) => [edge(h, -1), -h]), R = hs(h1, h0).map((h) => [edge(h, 1), -h]);
    const dip = (hem?.dip ?? 0) * Math.sqrt(Math.abs(cs)), bt = [];
    for (let i = 1; i <= 4; i++) { const u = -1 + 2 * (i / 5), x = lerp(L[L.length - 1][0], R[0][0], (u + 1) / 2); bt.push([x, -(h1 - dip * (1 - u * u))]); }
    return [...L, ...bt, ...R];
  };
  // a panel on the surface: between alpha a0..a1 (clamped to visible), heights h0..h1 (optionally with a curve offset fn(u) on the bottom)
  const panel = (h0, h1, a0, a1, o = {}) => {
    const A0 = na(a0), A1 = na(a1), lo = clampAl(Math.min(A0, A1)), hi = clampAl(Math.max(A0, A1)); if (hi - lo < 1.5) return null;
    const grow = o.grow ?? 0.15, top = [], bot = [], N = 8;
    for (let i = 0; i <= N; i++) { const al = lerp(lo, hi, i / N), u = i / N; top.push([X(h0, al, grow), -(h0 + (o.topCurve ? o.topCurve(u) : 0))]); bot.push([X(h1, al, grow), -(h1 + (o.botCurve ? o.botCurve(u) : 0))]); }
    return [...top, ...bot.reverse()];
  };
  const vline = (h0, h1, al0, grow = 0.2, N = 6, al = na(al0)) => (vis(al) ? Array.from({ length: N + 1 }, (_, i) => { const h = lerp(h0, h1, i / N); return [X(h, al, grow), -h]; }) : null);
  const hline = (h, a0, a1, o = {}) => { const A0 = na(a0), A1 = na(a1), lo = clampAl(Math.min(A0, A1)), hi = clampAl(Math.max(A0, A1)); if (hi - lo < 1.5) return null; return Array.from({ length: 9 }, (_, i) => { const al = lerp(lo, hi, i / 8), u = i / 8; return [X(h + (o.curve ? o.curve(u) : 0), al, o.grow ?? 0.2), -(h + (o.curve ? o.curve(u) : 0))]; }); };
  return { sec, X, edge, vis, panel, vline, hline, outline, hs, clampAl, phi, cs, sn, asym };
}
const pathOf = (pts, close = true) => (pts ? spath(pts, close) : "");

// torso: outline + one shade shape (30-35 % of the width on the shade side) + cold rim on the key side
function torsoSvg(B, h0, h1, c, ctx, hem) {
  const pts = B.outline(h0, h1, hem), d = spath(pts, true);
  const sd = pts.map((p) => { const w = 0.33 * (B.edge(-p[1], 1) - B.edge(-p[1], -1)); return [ctx.sh > 0 ? Math.min(p[0], B.edge(-p[1], 1) - w * 0 ) : p[0], p[1]]; });
  // shade polygon: edge on the shade side, inner edge at 33 % of the width in
  const L = B.hs(h0, h1).map((h) => { const w = B.edge(h, 1) - B.edge(h, -1), e = B.edge(h, ctx.sh); return [e, -h, e - ctx.sh * w * 0.3]; });
  const shp = [...L.map((q) => [q[0] + ctx.sh * 3, q[1]]), ...L.slice().reverse().map((q) => [q[2], q[1]])];
  let s = shape(d, c.f, { stroke: false }) + clipShade(d, spath(shp, true), c.s);
  if (ctx.moon) s += rimClip(d, ctx.lk, bboxOf(pts), RIMCOL, OW, 0.3);
  return { svg: s + inkOf(d, OW), d, pts };
}

// ---------------------------------------------------------------- faces
// F = expression bag: open (eye lid opening x), look/lookY (-1..1), pupil (ratio of iris), glints 0|1|2, lidTop (0..1 of the iris covered), shut 0|1 (tight, curved down + crease ticks),
//   inUp / outUp / lift (brow cm, + = up), inGap (brows drawn together, cm), browL/browR extra lift per side, mouth {type, w, h, off, curve, teeth}, puff (cheek width +frac), squint (lower lid up cm)
function eye2(x, y, w, h, F, dir, c, ctx) {
  const side = dir < 0 ? "L" : "R", open = clamp((F.open ?? 1) * (F["open" + side] ?? 1) * (1 - (F.blink || 0)), 0, 1.5), hh = open < 0.25 ? h * Math.max(0.08, open) : Math.max(h * open, 1.5 / 0.9);   // every open key renders >= 1.5 cm of opening (centre height of the almond = 0.9 hh)
  const shutV = F["shut" + side] ?? F.shut;
  if (open < 0.25 || shutV) {
    const sg = shutV ? (shutV < 0 ? -0.9 : shutV === 1 ? 0.9 : 0.55) : 0.15;
    let s = `<path d="M${f2(x - w * dir)},${f2(y - 0.2)} Q${f2(x)},${f2(y + sg * 1.2 + 0.4)} ${f2(x + w * dir)},${f2(y - 0.6)}" stroke="${INK}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    if (shutV === 1) s += `<path d="M${f2(x + w * dir * 1.0)},${f2(y - 0.5)} l${f2(0.9 * dir)},-0.8 M${f2(x + w * dir * 0.95)},${f2(y + 0.3)} l${f2(1.0 * dir)},0.7" stroke="${INK}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
    return s;
  }
  const id = uid("ey"), sq = F.squint || 0;
  const sh = `M${f2(x - w * dir)},${f2(y + hh * 0.1)} Q${f2(x - w * 0.25 * dir)},${f2(y - hh * 1.05)} ${f2(x + w * dir)},${f2(y - hh * 0.25)} Q${f2(x + w * 0.2 * dir)},${f2(y + hh * 0.75 - sq)} ${f2(x - w * dir)},${f2(y + hh * 0.1)} Z`;
  const ir = Math.min(w * 0.42, 2.6), ix = x + clamp((F.look || 0) + (F.cross || 0) * -dir, -1, 1) * w * 0.4, iy = y - hh * 0.15 + (F.lookY || 0) * hh * 0.28, pr = F.pupil ?? 0.45;
  const lid = F.lidTop ? `<rect x="${f2(x - w * 1.2)}" y="${f2(y - hh * 1.5)}" width="${f2(w * 2.4)}" height="${f2(iy - ir + ir * 2 * F.lidTop - (y - hh * 1.5))}" fill="${c.skin}"/>` : "";
  let s = `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${c.white}"/><g clip-path="url(#${id})"><circle cx="${f2(ix)}" cy="${f2(iy)}" r="${f2(ir)}" fill="${c.iris}"/><circle cx="${f2(ix)}" cy="${f2(iy)}" r="${f2(ir * pr)}" fill="#0b0710"/>`;
  const gl = F.glints ?? 1, sd = ctx.lk;   // highlight dot on the light side
  if (gl >= 1) s += `<circle cx="${f2(ix - sd * ir * 0.38)}" cy="${f2(iy - ir * 0.36)}" r="${f2(ir * 0.28)}" fill="#fff"/>`;
  if (gl >= 2) s += `<circle cx="${f2(ix + sd * ir * 0.42)}" cy="${f2(iy + ir * 0.34)}" r="${f2(ir * 0.17)}" fill="#fff"/>`;
  s += lid + `</g><path d="M${f2(x - w * dir)},${f2(y + hh * 0.1)} Q${f2(x - w * 0.25 * dir)},${f2(y - hh * 1.05)} ${f2(x + w * dir)},${f2(y - hh * 0.25)} l${f2(0.9 * dir)},-0.7" stroke="${INK}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  return s;
}
function mouthSvg(M, x, y, c, ctx) {
  const w = M.w ?? 1.2, h = M.h ?? 0, off = M.off ?? 0, cv = M.curve ?? 0, lip = c.lip, dk = c.mouthIn, X = x + off;
  const t = M.type ?? "rest";
  if (t === "rest" || t === "press") return `<path d="M${f2(X - w)},${f2(y - cv * 0.3)} Q${f2(X)},${f2(y + 0.5 + cv)} ${f2(X + w)},${f2(y - cv * 0.3)}" stroke="${lip}" stroke-width="${t === "press" ? 1.5 : 1.0}" fill="none" stroke-linecap="round"/>`;
  if (t === "suck") { let d = `M${f2(X - 0.9)},${f2(y)}`; for (let i = 1; i <= 6; i++) d += ` L${f2(X - 0.9 + (1.8 * i) / 6)},${f2(y + (i % 2 ? 0.28 : -0.22))}`; return `<path d="${d}" stroke="#7a4a6e" stroke-width="0.35" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }   // S-terror: a wavy line 1.8 wide, 0.35 thick
  if (t === "wave1") return `<path d="M${f2(X - 1.3)},${f2(y)} Q${f2(X - 0.65)},${f2(y - 0.7)} ${f2(X)},${f2(y)} T${f2(X + 1.3)},${f2(y)}" stroke="${lip}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;   // M-shiver: a pressed line 2.6 with one wave
  if (t === "plead") { const id = uid("pl"), d = `M${f2(X - 1.2)},${f2(y - 0.2)} Q${f2(X)},${f2(y - 0.6)} ${f2(X + 1.2)},${f2(y - 0.2)} Q${f2(X + 1.35)},${f2(y + 1.6)} ${f2(X)},${f2(y + 1.6)} Q${f2(X - 1.35)},${f2(y + 1.6)} ${f2(X - 1.2)},${f2(y - 0.2)} Z`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#5a1f30"/><g clip-path="url(#${id})"><rect x="${f2(X - 1.3)}" y="${f2(y - 0.7)}" width="2.6" height="0.75" fill="${c.tooth}"/></g><path d="${d}" fill="none" stroke="${lip}" stroke-width="0.5" stroke-linejoin="round"/>`; }   // L-plead: a rounded open mouth 2.4 x 1.8, tooth band on top
  if (t === "suck-old") { let d = `M${f2(X - w)},${f2(y)}`; for (let i = 1; i <= 4; i++) d += ` L${f2(X - w + (2 * w * i) / 4)},${f2(y + (i % 2 ? 0.45 : -0.35))}`; return `<path d="${d}" stroke="${lip}" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (t === "smirk") return `<path d="M${f2(X - w)},${f2(y + 0.4)} Q${f2(X)},${f2(y + 0.9)} ${f2(X + w)},${f2(y - 1.1)}" stroke="${lip}" stroke-width="1.0" fill="none" stroke-linecap="round"/><ellipse cx="${f2(X - w + 0.2)}" cy="${f2(y + 0.9)}" rx="0.7" ry="0.5" fill="#d9697a" stroke="${lip}" stroke-width="0.5"/>`;
  if (t === "bliss") return `<path d="M${f2(X - w)},${f2(y - 0.2)} Q${f2(X)},${f2(y + 1.1 + (M.chew || 0) * 0.5)} ${f2(X + w)},${f2(y - 0.2)}" stroke="${lip}" stroke-width="1.0" fill="none" stroke-linecap="round"/>`;
  if (t === "tremble") { let d = `M${f2(X - w)},${f2(y)}`; for (let i = 1; i <= 6; i++) d += ` L${f2(X - w + (2 * w * i) / 6)},${f2(y + (i % 2 ? 0.5 : -0.4))}`; return `<path d="${d}" stroke="${lip}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  const hh = Math.max(0.35, h);
  if (t === "o" || t === "parted") return `<ellipse cx="${f2(X)}" cy="${f2(y + hh * 0.4)}" rx="${f2(w)}" ry="${f2(hh * 0.5)}" fill="${dk}" stroke="${lip}" stroke-width="0.8"/>`;
  // wide / talk / grin: an open mouth, upper lip line, optional tooth band with a gap
  let s = `<path d="M${f2(X - w)},${f2(y)} Q${f2(X)},${f2(y - 0.7 - cv * 0.6)} ${f2(X + w)},${f2(y)} Q${f2(X)},${f2(y + hh * 1.6 + cv)} ${f2(X - w)},${f2(y)} Z" fill="${dk}" stroke="${lip}" stroke-width="0.8" stroke-linejoin="round"/>`;
  if (M.teeth) { const tid = uid("mt"); s = `<clipPath id="${tid}"><path d="M${f2(X - w)},${f2(y)} Q${f2(X)},${f2(y - 0.7)} ${f2(X + w)},${f2(y)} Q${f2(X)},${f2(y + hh * 1.6 + cv)} ${f2(X - w)},${f2(y)} Z"/></clipPath>` + s + `<g clip-path="url(#${tid})"><rect x="${f2(X - w * 0.8)}" y="${f2(y - 0.6)}" width="${f2(w * 1.6)}" height="${f2(Math.min(1.4, hh * 0.9))}" fill="${c.tooth}"/><rect x="${f2(X - w * 0.34)}" y="${f2(y - 0.6)}" width="${f2(w * 0.28)}" height="${f2(Math.min(1.4, hh * 0.9))}" fill="${c.toothGap}"/></g>`; }
  return s;
}
// generic front/3q face: spec.head gives the layout
function faceFront(spec, ctx, F, c) {
  const H = spec.head, fx = ctx.fx, exC = fx * H.rx * 0.42, nod = ctx.nod * 0.1, ey = H.ey + nod, puff = 1 + (F.puff || 0);
  const far = (s) => (fx * s > 0.3 ? 0.85 : 1);   // s = -1 left eye, 1 right eye; far eye is on the side the face turns to
  const eL = exC - H.sep, eR = exC + H.sep;
  let s = "";
  // brows
  const bw = H.browW ?? 1.1, by0 = (H.browLen ? ey - Math.max(H.eh * (F.open ?? 1) * 0.9, 1.7) * 0.62 - 1.5 : ey - H.eh * 1.05 - H.browGap) - (F.lift || 0);
  const brow = (cx, sd, ew, extra) => {
    const xi = H.browLen ? cx - sd * H.browLen * 0.45 + sd * (F.inGap || 0) * -1 : cx - sd * ew * 0.95 + sd * (F.inGap || 0) * -1, xo = H.browLen ? cx + sd * H.browLen * 0.55 : cx + sd * ew * 1.15, yi = by0 - (F.inUp || 0) - extra, yo = by0 - (F.outUp || 0) - extra + (H.browTilt ?? 0.3);
    return `<path d="M${f2(xi)},${f2(yi)} Q${f2((xi + xo) / 2)},${f2((yi + yo) / 2 - 0.45)} ${f2(xo)},${f2(yo)}" stroke="${c.brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  };
  s += brow(eL, -1, H.ew * far(-1), F.browL || 0) + brow(eR, 1, H.ew * far(1), F.browR || 0);
  // under-eye line (Mama) / eyes
  s += eye2(eL, ey, H.ew * far(-1), H.eh, F, -1, c, ctx) + eye2(eR, ey, H.ew * far(1), H.eh, F, 1, c, ctx);
  if (H.underEye && F.under) s += [-1, 1].map((sd) => `<path d="M${f2((sd < 0 ? eL : eR) - 0.8)},${f2(ey + H.eh * 0.9 + 0.9)} Q${f2(sd < 0 ? eL : eR)},${f2(ey + H.eh * 0.9 + 1.3)} ${f2((sd < 0 ? eL : eR) + 0.8)},${f2(ey + H.eh * 0.9 + 0.9)}" stroke="${c.skinS}" stroke-width="0.5" fill="none" opacity="0.4"/>`).join("");   // 1.6 long at 40 %, only M-tired and M-shiver
  // nose: a small hook stroke
  const nx = exC + fx * 1.4;
  if (H.softNose) s += `<path d="M${f2(nx - fx * 0.2)},${f2(ey + 2.2)} q${f2(0.5 + fx * 0.5)},${f2(0.9)} ${f2(-0.3 + fx * 0.2)},${f2(1.5)}" stroke="${c.noseLine}" stroke-width="0.5" fill="none" stroke-linecap="round" opacity="0.8"/>`;   // Leni (FIX 3): one short soft line in the skin shade
  else s += `<path d="M${f2(nx - fx * 0.2)},${f2(ey + 1.6)} q${f2(0.9 + fx * 1.2)},${f2(H.noseL ?? 2.2)} ${f2(-0.7 + fx * 0.3)},${f2(H.noseL ?? 2.2) + 0.6}" stroke="${c.noseLine}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  // blush + freckles + extras
  const cb = uid("fb"); s += `<clipPath id="${cb}"><path d="${ctx.skullD}"/></clipPath><g clip-path="url(#${cb})">`;
  if (H.blush && (F.blush ?? 1) > 0.02) s += [-1, 1].map((sd) => `<ellipse cx="${f2(exC + sd * (H.sep + 1.0 - (H.farBlushIn && fx * sd > 0.3 ? H.farBlushIn * Math.abs(fx) : 0)))}" cy="${f2(ey + 4.0)}" rx="${H.blush.rx}" ry="${H.blush.ry}" fill="${c.blush}" opacity="${f2(H.blush.op * (F.blush ?? 1))}"/>`).join("");
  if (H.freckles) s += [-1, 1].map((sd) => Array.from({ length: 5 }, (_, i) => `<circle cx="${f2(exC + sd * (H.sep + 0.6 + (hash(i * 3 + 1 + (sd > 0 ? 40 : 0)) - 0.5) * 3.4))}" cy="${f2(ey + 2.8 + hash(i * 7 + 5 + (sd > 0 ? 40 : 0)) * 2.6)}" r="0.34" fill="${c.freckle}" opacity="0.85"/>`).join("")).join("");
  s += `</g>` + mouthSvg(F.mouth || { type: "rest" }, exC + fx * 0.6, ctx.mouthY + nod, c, ctx);
  return s;
}

// ---------------------------------------------------------------- the head (front / 3/4, profile, back) in head-local cm, origin = the oval's centre
function profilePath(H, noseOut) {
  const { rx, ry, chin } = H, c = chin;
  return `M${f2(-rx * 0.98)},${f2(-ry * 0.1)} C${f2(-rx * 1.04)},${f2(-ry * 1.28)} ${f2(rx * 0.95)},${f2(-ry * 1.32)} ${f2(rx * 0.9)},${f2(-ry * 0.4)} C${f2(rx * 0.94)},${f2(-ry * 0.25)} ${f2(rx * 0.93)},${f2(-ry * 0.12)} ${f2(rx * 0.9)},${f2(-ry * 0.04)} L${f2(rx * 0.9 + noseOut)},${f2(ry * 0.27)} Q${f2(rx * 0.9 + noseOut * 0.7)},${f2(ry * 0.35)} ${f2(rx * 0.86)},${f2(ry * 0.35)} Q${f2(rx * 0.88)},${f2(ry * 0.43)} ${f2(rx * 0.85)},${f2(ry * 0.5)} Q${f2(rx * 0.8)},${f2(ry * 0.55)} ${f2(rx * 0.83)},${f2(ry * 0.62)} Q${f2(rx * 0.78)},${f2(ry * 0.72)} ${f2(rx * 0.66)},${f2(ry * 0.9 * c)} Q${f2(rx * 0.5)},${f2(ry * c * 1.03)} ${f2(rx * 0.22)},${f2(ry * c * 0.97)} C${f2(-rx * 0.2)},${f2(ry * 0.92 * c)} ${f2(-rx * 0.88)},${f2(ry * 0.62)} ${f2(-rx * 0.98)},${f2(-ry * 0.1)} Z`;
}
const n2 = (v) => +(+v).toFixed(2);
// the same head as L.headPath, but the chin is a round arc of radius 2.8 (no spike)
function roundHead(rx, ry, fx, chin) {
  const jx = fx * rx * 0.38, yb = ry * chin, c = 3.0, r = 4.2, ya = yb - 1.3;   // arc radius 4.2 over a 6 wide chord: a round chin, no spike
  return `M${n2(-rx)},${n2(-ry * 0.15)} C${n2(-rx * 1.05)},${n2(-ry * 1.35)} ${n2(rx * 1.05)},${n2(-ry * 1.35)} ${n2(rx)},${n2(-ry * 0.15)} C${n2(rx * 0.98 - (fx < 0 ? 0 : fx * 1.5))},${n2(ry * 0.45)} ${n2(jx + c + 2.2)},${n2(ya - 2.6)} ${n2(jx + c)},${n2(ya)} A${r},${r} 0 0 1 ${n2(jx - c)},${n2(ya)} C${n2(jx - c - 2.2)},${n2(ya - 2.6)} ${n2(-rx * 0.98 - (fx > 0 ? 0 : fx * 1.5))},${n2(ry * 0.45)} ${n2(-rx)},${n2(-ry * 0.15)} Z`;
}
function headSvg(spec, ctx, F, c) {
  const H = spec.head, { rx, ry, chin } = H, psi = ctx.psi, ap = Math.abs(psi), mode = ap <= 72 ? "front" : ap <= 108 ? "side" : "back";
  const hx = { ...ctx, mode, fx: Math.max(-0.82, Math.min(0.82, Math.sin(psi * D) * 0.85)), nod: ctx.nodVal, mouthY: H.mouthY, dirS: psi >= 0 ? 1 : -1, ap };
  const lk = mode === "side" && psi < 0 ? -ctx.lk : ctx.lk, gid = uid("sg");
  const grad = `<linearGradient id="${gid}" x1="${lk < 0 ? 0 : 1}" y1="0" x2="${lk < 0 ? 1 : 0}" y2="0"><stop offset="0" stop-color="${mix(c.skin, "#ffffff", 0.12)}"/><stop offset="0.55" stop-color="${c.skin}"/><stop offset="1" stop-color="${mix(c.skin, c.skinS, 0.55)}"/></linearGradient>`;
  hx.lk = lk;
  let s = grad, skullD, rimBox;
  const wide = rx * (1 + 0.06 * (F.puff || 0));
  if (spec.hair.back) s += spec.hair.back(hx, c, F);
  if (mode === "front") {
    const fx = hx.fx;
    // ears: the near one always, the far one only when nearly front
    const eh = H.earH / 2, ex = rx * (0.985 - 0.04 * Math.abs(fx)) + (H.earOut || 0);
    [-1, 1].forEach((sd) => { if (fx * sd > 0.38) return; s += `<path d="M${f2(sd * (ex - 0.6))},${f2(-eh * 0.9 + 0.5)} Q${f2(sd * (ex + 1.7))},${f2(-eh + 0.2)} ${f2(sd * (ex + 1.6))},${f2(0.6)} Q${f2(sd * (ex + 1.2))},${f2(eh + 0.8)} ${f2(sd * (ex - 0.6))},${f2(eh * 0.9 + 0.8)} Z" fill="${c.skin}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/><path d="M${f2(sd * (ex + 0.3))},${f2(-eh * 0.35)} Q${f2(sd * (ex + 1.0))},${f2(0.3)} ${f2(sd * (ex + 0.3))},${f2(eh * 0.5)}" stroke="${c.skinS}" stroke-width="0.5" fill="none"/>`; });
    skullD = H.roundChin ? roundHead(wide, ry, hx.fx, chin) : L.headPath(0, 0, wide, ry, hx.fx, chin); hx.skullD = skullD;
    s += `<path d="${skullD}" fill="url(#${gid})"/>`;
    if (ctx.moon) s += rimClip(skullD, hx.lk, [-rx - 2, -ry * 1.1, rx + 2, ry * chin], RIMCOL, OW, 0.3);
    s += inkOf(skullD, OW);
    s += faceFront(spec, hx, F, c);
  } else if (mode === "side") {
    const g = psi < 0 ? "scale(-1,1)" : "";
    let inner = "";
    skullD = profilePath(H, H.noseOut);
    inner += `<path d="${skullD}" fill="url(#${gid})" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
    // ear in the middle of the head depth (Leni: a C-shaped ear 4.5 behind the eye corner, hair combed behind it)
    if (H.earC) { const ex0 = H.rx * 0.5 - H.ew * 0.92 - 4.5; inner += `<path d="M${f2(ex0 + 1.2)},${f2(-H.earH * 0.5)} C${f2(ex0 - 2.2)},${f2(-H.earH * 0.6)} ${f2(ex0 - 2.2)},${f2(H.earH * 0.6)} ${f2(ex0 + 1.2)},${f2(H.earH * 0.5)}" fill="${c.skin}" stroke="${INK}" stroke-width="${IW}" stroke-linecap="round"/>`; } else
    inner += `<path d="M${f2(-rx * 0.2)},${f2(-H.earH * 0.45)} Q${f2(rx * 0.12)},${f2(-H.earH * 0.5)} ${f2(rx * 0.14)},${f2(0.4)} Q${f2(rx * 0.08)},${f2(H.earH * 0.55)} ${f2(-rx * 0.18)},${f2(H.earH * 0.45)} Q${f2(-rx * 0.34)},${f2(0)} ${f2(-rx * 0.2)},${f2(-H.earH * 0.45)} Z" fill="${c.skin}" stroke="${INK}" stroke-width="${IW}"/><path d="M${f2(-rx * 0.12)},${f2(-H.earH * 0.2)} Q${f2(rx * 0.06)},${f2(0)} ${f2(-rx * 0.08)},${f2(H.earH * 0.25)}" stroke="${c.skinS}" stroke-width="0.5" fill="none"/>`;
    const fxs = { ...hx, lk };
    inner += faceSide(spec, fxs, F, c);
    s += `<g transform="${g}">${inner}${spec.hair.front(fxs, c, F)}</g>`;
    return { svg: s + (ctx.moon ? "" : ""), mode, hx };
  } else {
    skullD = H.roundChin ? roundHead(rx, ry, 0, chin) : L.headPath(0, 0, rx, ry, 0, chin);
    if (H.backEars) s += [-1, 1].map((sd) => `<path d="M${f2(sd * (rx - 0.4))},-1.6 Q${f2(sd * (rx + 2.2))},-1.4 ${f2(sd * (rx + 2.0))},1.2 Q${f2(sd * (rx + 1.4))},3.2 ${f2(sd * (rx - 0.4))},2.6 Z" fill="${c.skin}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/>`).join("");
    s += `<path d="${skullD}" fill="url(#${gid})"/>`;
    if (ctx.moon) s += rimClip(skullD, hx.lk, [-rx - 2, -ry * 1.1, rx + 2, ry * chin], RIMCOL, OW, 0.3);
    s += inkOf(skullD, OW);
  }
  s += spec.hair.front(hx, c, F);
  return { svg: s, mode, hx };
}
function faceSide(spec, ctx, F, c) {
  const H = spec.head, { rx, ry } = H, ey = H.ey + ctx.nod * 0.1;
  let s = eye2(rx * 0.5, ey, H.ew * 0.92, H.eh, F, 1, c, ctx);
  const by = ey - H.eh * 1.05 - H.browGap - (F.lift || 0);
  s += `<path d="M${f2(rx * 0.22)},${f2(by - (F.outUp || 0) + 0.3)} Q${f2(rx * 0.5)},${f2(by - 0.5)} ${f2(rx * 0.82)},${f2(by - (F.inUp || 0))}" stroke="${c.brow}" stroke-width="${H.browW ?? 1.1}" fill="none" stroke-linecap="round"/>`;
  const my = H.mouthY + ctx.nod * 0.1, M = F.mouth || { type: "rest" }, mw = (M.w ?? 1.2);
  const t = M.type ?? "rest";
  if (t === "rest" || t === "press" || t === "tremble") s += `<path d="M${f2(rx * 0.83)},${f2(my)} Q${f2(rx * 0.6)},${f2(my + 0.5 + (M.curve || 0))} ${f2(rx * 0.83 - mw * 1.1)},${f2(my - 0.2)}" stroke="${c.lip}" stroke-width="${t === "press" ? 1.5 : 1.0}" fill="none" stroke-linecap="round"/>`;
  else s += `<ellipse cx="${f2(rx * 0.78)}" cy="${f2(my + 0.3)}" rx="${f2(Math.max(0.5, (M.h ?? 1) * 0.5))}" ry="${f2(Math.max(0.6, mw * 0.7))}" fill="${c.mouthIn}" stroke="${c.lip}" stroke-width="0.7"/>`;
  if (H.blush) s += `<ellipse cx="${f2(rx * 0.4)}" cy="${f2(ey + 4.0)}" rx="${H.blush.rx}" ry="${H.blush.ry}" fill="${c.blush}" opacity="${f2(H.blush.op * (F.blush ?? 1))}"/>`;
  if (H.freckles) s += Array.from({ length: 5 }, (_, i) => `<circle cx="${f2(rx * 0.3 + hash(i + 70) * 3.2)}" cy="${f2(ey + 2.8 + hash(i + 75) * 2.6)}" r="0.34" fill="${c.freckle}" opacity="0.85"/>`).join("");
  return s;
}

// ---------------------------------------------------------------- the figure engine (shared by Leni, Sepp, Mama)
const VIEWS = { front: 0, "3q": 40, side: 90, back: 180, "3q-back": 140 };
const handFrame = (mid, end) => Math.atan2(end[0] - mid[0], -(end[1] - mid[1])) / D;
// figure(): bed poses ask for P.align = [x, y] (rig cm, where the head centre must sit); a first pass measures the head, the second shifts the whole rig.
function figure(spec, st = {}, t = 0) {
  if (!st._pass) {
    const P0 = (spec.poses[st.pose || "stand"] || spec.poses.stand)(st, t, spec) || {};
    if (P0.align) {
      const r1 = figureCore(spec, { ...st, _pass: 1, _shift: [0, 0], x: 0, y: 0, k: 1 }, t), hc = r1.debug.headC;
      return figureCore(spec, { ...st, _pass: 2, _shift: [P0.align[0] - hc[0], P0.align[1] - hc[1]] }, t);
    }
  }
  return figureCore(spec, st, t);
}
function figureCore(spec, st = {}, t = 0) {
  const light = st.light === "moon" ? "moon" : "warm"; RIMCOL = st.rim || RIM; KPX = st.k ?? 8; const moon = light === "moon" || !!st.rim,  fl = st.flip < 0 ? -1 : 1, key = st.key ?? -1, lk = key * fl, sh = -lk, k = st.k ?? 8;
  const c = spec.col(light), skinO = { f: c.skin, s: c.skinS };
  const P = (spec.poses[st.pose || "stand"] || spec.poses.stand)(st, t, spec) || {};
  const nv = st.view, phi = typeof nv === "number" ? nv : nv != null ? VIEWS[nv] : P.view ?? 0, cs = Math.cos(phi * D), sn = Math.sin(phi * D);
  // breath
  const per = st.breatheT ?? P.breatheT ?? spec.breatheT, br = (st.breathe ?? P.breathe ?? 0.35) * spec.breathCm, bw = (st.hold ?? P.hold ?? 0) > 0.5 ? 0.9 : 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / per));
  const tre = (st.tremble ?? P.tremble ?? 0) * 0.5 * Math.sin(t * 3 * 2 * Math.PI), tre2 = (st.tremble ?? P.tremble ?? 0) * 0.5 * Math.sin(t * 3 * 2 * Math.PI + 1.7);
  const B = mkBody(spec.keys, phi, (h, r) => spec.adj(h, r, { amt: br * bw, st, P, t }));
  // hip + lean (pitch about x, roll about z), then the screen angle of the spine
  const hip = P.hip || [0, spec.hipH, 0], lean = st.lean ?? P.lean ?? 0, roll = P.roll ?? 0, pivL = [0, spec.hipH, 0];
  const Rv = (v) => { const p = lean * D, y1 = v[1] * Math.cos(p) - v[2] * Math.sin(p), z1 = v[1] * Math.sin(p) + v[2] * Math.cos(p), r = roll * D; return [v[0] * Math.cos(r) + y1 * Math.sin(r), -v[0] * Math.sin(r) + y1 * Math.cos(r), z1]; };
  const SH = st._shift || [0, 0], absL = (pl) => add3(hip, Rv(sub3(pl, pivL))), Pj = (p) => [p[0] * cs + p[2] * sn + SH[0], -p[1] + SH[1]], Pn = (p) => [p[0] + SH[0], -p[1] + SH[1]];
  // s2 = a target given as a screen point in rig cm: back to the 3D point the IK wants (z 0 when the view is mostly front, x 0 when mostly side)
  const s2to3 = (X, Y) => (Math.abs(cs) >= Math.abs(sn) ? [(X - SH[0]) / cs, -(Y - SH[1]), 0] : [0, -(Y - SH[1]), (X - SH[0]) / sn]);
  const lie = P.lie;
  let thS = 0, ysqS = 1;
  let M, xf, Parm = Pj, xfH = null, Mh = null;
  if (lie) {
    const a = lie.at, rot = lie.rot, cy = -spec.collarH;
    M = (p) => { const q = rotPt([p[0], p[1] - cy], [0, 0], rot); return [a[0] + q[0], a[1] + q[1]]; };
    xf = `translate(${f2(a[0] + (tre || 0))},${f2(a[1])}) rotate(${f2(rot)}) translate(0,${f2(spec.collarH)})`; Parm = Pn;
    xfH = `translate(${f2(a[0])},${f2(a[1])}) translate(0,${f2(spec.collarH)})`; Mh = (p) => [a[0] + p[0], a[1] + p[1] + spec.collarH];
  } else {
    const up = Rv([0, 1, 0]), th = Math.atan2(up[0] * cs + up[2] * sn, up[1]) / D, pa = Pj(hip);
    thS = th; const ysq0 = P.squash ? Math.max(0.18, Math.hypot(up[0] * cs + up[2] * sn, up[1])) : 1, ysq = ysq0, hd0 = (spec.collarH - spec.hipH) * (1 - ysq);   // squash: a body lying along the view axis is foreshortened (torso only; the head stays whole)
    ysqS = ysq;
    M = (p) => { const q = rotPt([p[0], (p[1] + spec.hipH) * ysq], [0, 0], th); return [pa[0] + q[0], pa[1] + q[1]]; };
    xf = `translate(${f2(pa[0] + tre)},${f2(pa[1])}) rotate(${f2(th)}) scale(1,${f2(ysq)}) translate(0,${f2(spec.hipH)})`;
    if (ysq !== 1) { xfH = `translate(${f2(pa[0] + tre)},${f2(pa[1])}) rotate(${f2(th)}) translate(0,${f2(spec.hipH + hd0)})`; Mh = (p) => { const q = rotPt([p[0], p[1] + spec.hipH + hd0], [0, 0], th); return [pa[0] + q[0], pa[1] + q[1]]; }; }
  }
  xfH = xfH || xf; Mh = Mh || M;
  const ctx = { c, moon, light, lk, sh, fl, phi, cs, sn, B, spec, t, st, P, M, k, skinO, hip, th: thS, get ysq() { return ysqS; } };
  // ---- head state
  const HD = P.head || {}, turn = st.headTurn ?? HD.turn ?? 0, tilt = st.headTilt ?? (HD.abs != null ? HD.abs - thS : HD.tilt ?? 0), nodV = st.headNod ?? HD.nod ?? 0;
  const psi = ((phi + turn + 540) % 360) - 180, sps = Math.sin(psi * D), Hh = spec.head, chinD = Hh.ry * Hh.chin;
  const O0 = [Hh.rx * 0.4 * sps * (Math.abs(psi) > 72 ? 1 : Math.abs(psi) / 72), -(spec.collarH + spec.neckLen + chinD) + (HD.dy || 0)], Cn = [0, -(spec.collarH + spec.neckLen * 0.4)];
  const rotE = tilt + nodV * 0.8 * sps * 0.9;
  const Oh = rotPt(O0, Cn, rotE), neckHead = { x: Oh[0] - Hh.rx * 0.28 * sps * (Math.abs(psi) > 72 ? 1 : Math.abs(psi) / 72), y: Oh[1] };
  ctx.psi = psi; ctx.nodVal = nodV * Math.cos(psi * D);
  // ---- face bag: expression preset + acting overrides
  const F = spec.faceBag(st, P, t, ctx);
  ctx.F = F; ctx.Oh = Oh; ctx.rotE = rotE; ctx.Mh = Mh;
  const neckSvg = attachedNeck({ base: { x: 0, y: -(spec.collarH - 1.4) }, head: neckHead, rot: rotE, scale: 1, jaw: chinD, wTop: spec.neck[0], wBot: spec.neck[1], skin: c.skin, skinS: c.skinS, lw: OW });
  const hd = headSvg(spec, ctx, F, c);
  ctx.mode = hd.mode;
  // ---- bed: the pose's own pillow / quilt geometry from the aligned head and collar (rig cm, mattress y = 0); hands are then aimed at the band
  const headC = Mh(Oh), collarC = Mh([0, -spec.collarH]), hipC = Pj(hip);
  const shPts = [1, -1].map((sg) => Pj(absL([sg * spec.shX, spec.shY, 0.3])));
  const BD = P.bed ? P.bed({ ...ctx, headC, collarC, hipC, Oh, shPts }) : null;
  ctx.BD = BD; ctx.headC = headC; ctx.collarC = collarC; ctx.hipC = hipC;
  const PA = P.armsFn ? P.armsFn(BD, { headC, collarC, hipC }) : P.arms;
  const cl = st.cloud ?? P.cloud ?? 0;   // a small breath cloud in front of the mouth
  const cloudSvg = cl > 0.02 ? `<g opacity="${f2(0.65 * Math.min(1, cl))}">${[[0, 0, 2.6], [3.2, -1.2, 2.2], [5.8, 0.8, 1.7], [2.2, 2.4, 1.6]].map(([dx, dy, r]) => `<circle cx="${f2((Math.abs(sps) < 0.2 ? 0.5 : Math.sign(sps) * (7 + dx)) + (Math.abs(sps) < 0.2 ? dx - 1 : 0))}" cy="${f2(Hh.mouthY + 3 + dy + (Math.abs(sps) < 0.2 ? 4 : 0))}" r="${r * (0.6 + 0.5 * cl)}" fill="#f4f2fb" stroke="#dfe6fa" stroke-width="0.4"/>`).join("")}</g>` : "";
  const headG = `<g transform="translate(${f2(Oh[0])},${f2(Oh[1])}) rotate(${f2(rotE)})">${hd.svg}${cloudSvg}</g>`;
  // ---- arms
  const sd3 = (side) => (side === "L" ? 1 : -1);
  const arms = {};
  for (const side of ["L", "R"]) {
    const sg = sd3(side), A = (PA && PA[side]) || {};
    let S3, P03;
    if (lie) { const s2 = M([sg * spec.shX, -spec.shY]), p2 = M([sg * 5.2, -(spec.collarH - 1.8)]); S3 = [s2[0], -s2[1], 0]; P03 = [p2[0], -p2[1], 0]; }
    else { S3 = absL([sg * spec.shX, spec.shY, 0.3]); P03 = absL([sg * 5.2, spec.collarH - 1.8, 0.3]); }
    const wr = A.s2 ? s2to3(A.s2[0], A.s2[1]) : A.along != null ? add3(sub3(S3, mul3(Rv([0, 1, 0]), A.along)), [sg * (A.out ?? 2.5), 0, 0]) : A.wr || add3(S3, [sg * (spec.hangX ?? 1.0), -(spec.up + spec.fo) * 0.975, 1.2]);
    const wrt = [wr[0] + (st.tremble ? tre : 0), wr[1] + (st.tremble ? tre2 * 0.6 : 0), wr[2]];
    const { mid, end } = ik3(S3, wrt, spec.up, spec.fo, A.pole || [sg * 0.25, -0.35, -1]);
    const pts = [P03, S3, mid, end].map(Parm);
    arms[side] = { pts, S3, mid, end, A, sg, hand: A.hand || "H1", over: !!A.over, z: lie ? 0 : -sg * S3[0] * sn };
  }
  const nearSide = lie ? (P.nearArm || "L") : (sn >= 0 ? "R" : "L"), farSide = nearSide === "L" ? "R" : "L";
  const armSvg = (side, mode = "all") => {
    const a = arms[side], o = { ...a.A };
    const dir = handFrame(a.pts[2], a.pts[3]);
    const ang = o.ang != null ? o.ang : dir, thumb = o.thumb ?? (side === "L" ? -1 : 1);
    const style = st.hands ?? o.style ?? P.hands ?? spec.handStyle;
    const sv = o.shove ?? 0, hat = sv ? [a.pts[3][0] + Math.sin(ang * D) * sv, a.pts[3][1] - Math.cos(ang * D) * sv] : a.pts[3];   // shove: the palm slides along its fingers so it covers the sleeve's end cap (no gap, no knob)
    const hsvg = hand(a.hand, { w: spec.handW, ang, side: thumb, style, skin: skinO, at: hat });
    return mode === "hand" ? hsvg : mode === "sleeve" || (mode === "all" && a.A.holds) ? spec.arm(ctx, a, side) : spec.arm(ctx, a, side) + hsvg;
  };
  // ---- legs
  const legs = {};
  if (spec.leg) for (const side of ["L", "R"]) {
    const sg = sd3(side), Lg = (P.legs && P.legs[side]) || {};
    const hp = [sg * spec.hipX + hip[0], hip[1] - 1, hip[2]], ank = Lg.ank || [sg * 5.8, spec.ankH, 0];
    const { mid, end } = ik3(hp, ank, spec.thigh, spec.shin, Lg.pole || [0, 0.1, 1]);
    const toe = Lg.toe || [end[0], 1.4, end[2] + (spec.footZ ?? 8.5)];
    legs[side] = { hp, mid, end, toe, p: [hp, mid, end].map(Pj), tp: Pj(toe), sg, Lg };
  }
  ctx.legs = legs; ctx.arms = arms;
  const legSvg = (side) => spec.leg(ctx, legs[side], side);
  // ---- assemble
  const shadow = P.noShadow || lie ? "" : `<ellipse cx="${f2(Pj(hip)[0] * 0.3)}" cy="0.4" rx="${spec.shadowW}" ry="3.2" fill="#0b0716" opacity="${moon ? 0.34 : 0.26}"/>`;
  const farL = spec.leg ? legSvg(sn >= 0 ? "L" : "R") : "", nearL = spec.leg ? legSvg(sn >= 0 ? "R" : "L") : "";
  const A1 = `<g transform="${xfH}">` + (spec.backOfBody ? spec.backOfBody(ctx) : "") + neckSvg + `</g><g transform="${xf}">` + spec.torso(ctx) + `</g>`;
  const B1 = `<g transform="${xf}">` + (spec.overBody ? spec.overBody(ctx) : "") + `</g><g transform="${xfH}">` + (spec.overHead ? spec.overHead(ctx) : "") + headG + `</g>`;
  const farArm = armSvg(farSide), nearArm = armSvg(nearSide);
  const overArms = ["L", "R"].filter((s) => arms[s].over).map((s) => armSvg(s)).join("");
  const front = (s) => !arms[s].over;
  const farBehind = Math.abs(sn) > 0.35 || lie;
  let body = shadow + (front(farSide) && farBehind ? farArm : "") + farL + nearL + A1 + (front(farSide) && !farBehind ? farArm : "") + (front(nearSide) ? nearArm : "") + B1 + overArms;
  let over = "", quiltEdge = null, quiltCm = 0;
  const QL = BD ? { edge: BD.edge } : P.quilt;
  if (QL) {
    quiltEdge = QL.edge; quiltCm = Math.max(...quiltEdge.map((p) => -p[1]));
    const cid = uid("qc"), poly = [[quiltEdge[0][0] - 60, -300], ...quiltEdge.map((p) => [p[0], p[1]]), [quiltEdge[quiltEdge.length - 1][0] + 60, quiltEdge[quiltEdge.length - 1][1]], [quiltEdge[quiltEdge.length - 1][0] + 60, -300]];
    // the quilt edge is the lower limit of what shows: clip to above it
    const above = `M${f2(poly[0][0])},-300 ` + quiltEdge.map((p) => `L${f2(p[0])},${f2(p[1])}`).join(" ") + ` L${f2(quiltEdge[quiltEdge.length - 1][0] + 60)},${f2(quiltEdge[quiltEdge.length - 1][1])} L${f2(quiltEdge[quiltEdge.length - 1][0] + 60)},-300 Z`;
    // sleeves, torso and unflagged hands sit under the quilt (clipped); hands flagged onQuilt and the braid on the quilt are returned in `over`
    const onQ = (s) => PA && PA[s] && PA[s].onQuilt, armQ = (s) => (onQ(s) ? "" : armSvg(s, "all"));   // an arm that holds the band lies under the quilt: only its hand shows (in `over`)
    const handsOver = ["L", "R"].filter(onQ).map((s) => armSvg(s, "hand")).join("");
    const braidOver = spec.overQuilt ? spec.overQuilt(ctx) : "";
    body = `<clipPath id="${cid}"><path d="${above}"/></clipPath><g clip-path="url(#${cid})">${front(farSide) ? armQ(farSide) : ""}${A1}${front(nearSide) ? armQ(nearSide) : ""}${B1}</g>`;
    over = handsOver + braidOver;
  }
  // anchors in rig cm -> px
  const toPx = (p) => [f2(st.x + fl * k * p[0]), f2(st.y + k * p[1])];
  const mouthLocal = rotPt([0, Hh.mouthY], [0, 0], rotE);
  const anchors = { head: toPx(headC), mouth: toPx(Mh([Oh[0] + mouthLocal[0], Oh[1] + mouthLocal[1]])), collar: toPx(Mh([0, -spec.collarH])), wrL: toPx(arms.L.pts[3]), wrR: toPx(arms.R.pts[3]), hip: toPx(Pj(hip)), floorY: st.y };
  const wrap = (inner) => `<g transform="translate(${f2(st.x)},${f2(st.y)}) scale(${f2(fl * k)},${f2(k)})">${inner}</g>`;
  if (globalThis.__HEADLOG) {   // headcheck (geometry only): head origin, chin, neck top and collar point in px (rig cm -> Mh -> toPx); the picture is unchanged
    const ra = rotE * D, nk = neckPoints({ base: { x: 0, y: -(spec.collarH - 1.4) }, head: neckHead, rot: rotE, scale: 1, jaw: chinD });
    const hP = toPx(Mh(Oh)), jP = toPx(Mh([Oh[0] - Math.sin(ra) * chinD, Oh[1] + Math.cos(ra) * chinD])), tP = toPx(Mh([nk.tx, nk.ty])), bP = toPx(Mh([nk.bx, nk.by]));
    logHead({ owner: spec.name, head: hP, rot: Math.atan2(hP[0] - jP[0], jP[1] - hP[1]) * 180 / Math.PI, headH: Hh.ry * (1 + Hh.chin) * k, headW: 2 * Hh.rx * k, jaw: jP, neckTop: tP, neckBase: bP, k: 1, view: hd.mode });
  }
  // held props (the sets lib's own bowl / pot / ladle) sit between the sleeves and the gripping hands; placed in px with the rig's k, mirrored with the rig
  const PR = P.props ? P.props({ ...ctx, headC, collarC }) : [];
  const propSvg = PR.map((o) => { const px = toPx(o.at); let inner = S[o.type](px[0], px[1], k * (o.scale ?? 1), o.st || {});
    if (o.clip) { const [c0, c1, cy] = o.clip, p0 = toPx([c0, cy]), p1 = toPx([c1, cy]), cid = "pclip" + o.type + Math.round(p0[0]); inner = `<clipPath id="${cid}"><path clip-rule="evenodd" d="M-9999,-9999 H9999 V9999 H-9999 Z M${f2(Math.min(p0[0], p1[0]))},${f2(p0[1])} H${f2(Math.max(p0[0], p1[0]))} V9999 H${f2(Math.min(p0[0], p1[0]))} Z"/></clipPath><g clip-path="url(#${cid})">${inner}</g>`; }   // SOL2 NEW 10: o.clip = [x0, x1, y] cm: nothing of this prop shows inside x0..x1 below y (the spoon goes behind the pot's near wall)
    return `<g transform="translate(${px[0]},0) scale(${fl},1) translate(${-px[0]},0)${o.rot ? ` rotate(${o.rot} ${px[0]} ${px[1]})` : ""}">${inner}</g>`; }).join("");
  const handsHeld = QL ? "" : ["L", "R"].filter((sd) => arms[sd].A.holds).map((sd) => wrap(armSvg(sd, "hand"))).join("");
  const q = quiltEdge ? quiltEdge.map((p) => toPx(p)) : null;
  const bedOut = BD ? { pillow: BD.pillow ? wrap(BD.pillow) : "", quilt: BD.quiltData(toPx, k) } : {};
  if (BD && BD.pillowOver) body += BD.pillowOver;
  return { svg: wrap(body) + propSvg + handsHeld, ...bedOut, over: over ? wrap(over) : "", anchors, quiltEdge: q, quiltY: q ? Math.max(...q.map((p) => p[1])) : null, quiltCm, floorY: st.y, debug: { headC, C: collarC, phi, neck: neckPoints({ base: { x: 0, y: -(spec.collarH - 1.4) }, head: neckHead, rot: rotE, jaw: chinD }), Oh, rotE, psi, mode: hd.mode, M, spec } };
}

// ---------------------------------------------------------------- shared helpers for the three specs
const unit2 = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const mid2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function bagOf(EXPR, st, P, base) {
  const E = EXPR[st.expr || P.expr] || {}, PF = P.face || {};
  const F = { open: 1, look: 0, lookY: 0, pupil: 0.45, glints: 1, inUp: 0, outUp: 0, lift: 0, inGap: 0, browL: 0, browR: 0, puff: 0, blush: 1, squint: 0, shut: 0, lidTop: 0, blink: 0, ...base, ...E, ...PF };
  F.mouth = { type: "rest", ...(base?.mouth || {}), ...(E.mouth || {}), ...(PF.mouth || {}) };
  if (st.eyeOpen != null) F.open = st.eyeOpen;
  if (st.look != null) F.look = st.look;
  if (st.lookY != null) F.lookY = st.lookY;
  if (st.blink != null) F.blink = st.blink;
  if (st.browIn != null) F.inUp += st.browIn * 0.8;
  if (st.browOut != null) F.outUp += st.browOut * 0.8;
  if (st.mouth) F.mouth = { ...F.mouth, type: st.mouth, ...(st.mouth === "wide" ? { w: 1.2, h: 1.4 } : {}) };
  if (st.talk > 0.12) F.mouth = { ...F.mouth, type: "wide", w: Math.max(F.mouth.w ?? 1.2, 1.2), h: 0.6 + st.talk * 1.6 };
  if ((st.hold ?? P.hold ?? 0) > 0.5) { F.puff = 1; if (st.mouth == null) F.mouth = { type: "press", w: 1.1 }; }
  if (st.flinch) F.open = Math.max(F.open, 0.35), F.shut = 0;
  return F;
}
function crossAt(x, y, r, col) { return `<path d="M${f2(x - r)},${f2(y - r)} L${f2(x + r)},${f2(y + r)} M${f2(x - r)},${f2(y + r)} L${f2(x + r)},${f2(y - r)}" stroke="${col}" stroke-width="0.55" stroke-linecap="round" fill="none"/>`; }
const bandPath = (B, h1, h2, a, b, dip = 0.9) => { const R = Math.hypot(a * B.cs, b * B.sn), xc = B.sec(h1)[2] * B.sn, dp = dip * (Math.abs(B.cs) * 0.8 + 0.3); return `M${f2(xc - R)},${f2(-h1)} Q${f2(xc)},${f2(-h1 + dp * 2)} ${f2(xc + R)},${f2(-h1)} L${f2(xc + R + 0.3)},${f2(-h2)} Q${f2(xc)},${f2(-h2 + dp * 2)} ${f2(xc - R - 0.3)},${f2(-h2)} Z`; };

// ================================================================ LENI
const LCOL = (light) => light === "moon"
  ? { skin: "#cdbfe0", skinS: "#a394c8", hair: "#7c4474", hairS: "#57305e", sheen: "#a970a6", gown: "#cdd9f7", gownS: "#9aaae0", stitch: "#a83a78", ribbon: "#c0447e", ribbonS: "#8c2e68", sock: "#9b9ac0", sockS: "#7676a8", brow: "#57305e", freckle: "#a394c8", blush: "#c97aa8", white: "#dfe6fa", iris: "#3a2a1c", lip: "#7a4a6e", mouthIn: "#3a1a40", noseLine: "#a394c8", tooth: "#e6ecff", toothGap: "#3a1a40" }
  : { skin: "#f3cdb0", skinS: "#dba585", hair: "#c9562a", hairS: "#9a3a1f", sheen: "#ee9455", gown: "#fff0d2", gownS: "#efc993", stitch: "#d6343f", ribbon: "#e8476a", ribbonS: "#bd2f50", sock: "#cbb89a", sockS: "#a8926f", brow: "#8a3a22", freckle: "#c98a66", blush: "#f08a96", white: "#f3ede6", iris: "#3a2a1c", lip: "#8a4a44", mouthIn: "#5a1f30", noseLine: "#c98a66", tooth: "#fff8ea", toothGap: "#5a1f30" };
const LEXPR = {
  "L-freeze": { open: 1.5, look: 0.9, pupil: 0.4, inUp: 1.2, mouth: { type: "parted", w: 0.7, h: 1.0 } },   // 0.5 of white above AND below the iris, inner brow ends up 1.2, mouth open 1.4 x 1.0
  "L-over-edge": { open: 1.4, pupil: 0.35, inUp: 0.6, lift: 1.0 },   // lids 1.4, pupil 0.35, the whole brow up 1.0
  "L-hold": { shut: 1, open: 0, inUp: -0.1, lift: -0.3, inGap: 0.7, puff: 1, mouth: { type: "press", w: 1.1 } },
  "L-idea": { open: 0.9, squint: 0.5, look: 0.9, lookY: 0.1, inUp: 0, lift: -0.5, mouth: { type: "press", w: 1.1 } },   // brows level and 0.5 lower, lids 0.9, lower lids up
  "L-plead": { open: 1.3, glints: 2, inUp: 0.7, browL: 0.35, mouth: { type: "plead" } },
  "L-watch": { open: 1.0, look: 0.9, browR: 1.0, mouth: { type: "rest", w: 1.1, off: 1.0 } },   // one brow up 1.0, the mouth 1.0 to one side
  "L-stare": { open: 1.25, lookY: -0.8, lift: 0.3, mouth: { type: "parted", w: 0.5, h: 0.5 } },
};
// ================================================================ BED SYSTEM (item 4). Rig cm, mattress surface y = 0, x = 0 under the head centre, head end screen-LEFT, feet screen-right (flip mirrors).
// What a bed pose returns (see the usage header): r.pillow (draw first), r.svg (head, neck, collar, shoulders, arms, pillow lip + folds over the back of the head),
// r.quilt (DATA for the sets lib: band pts + width + lining, mound pts, ridge/dome numbers, all in px), r.over (hands on the band, neat braid). r.quiltEdge = the clip line used here.
// a held prop: the sets lib's own bowl, placed where the two gripping hands meet (dy = base of the bowl above the wrists, thumbs reach the rim)
function heldBowl(dy = 4, bst = {}, rot = 0) { return (ctx) => { const a = ctx.arms, w1 = a.L.pts[3], w2 = a.R.pts[3]; return [{ type: "bowl", at: [(w1[0] + w2[0]) / 2, (w1[1] + w2[1]) / 2 - dy], st: bst, rot }]; }; }
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const PILLOW = (moon) => ({ f: moon ? "#e6ecff" : "#fff0d2", s: moon ? "#aeb8e8" : "#efc993" });
const addp = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
function edgeAt(E, x) { for (let i = 0; i < E.length - 1; i++) if (x >= E[i][0] && x <= E[i + 1][0]) return lerp(E[i][1], E[i + 1][1], (x - E[i][0]) / (E[i + 1][0] - E[i][0] || 1)); return x < E[0][0] ? E[0][1] : E[E.length - 1][1]; }
// Leni: a square feather pillow 60 x 60 leaning 50 deg on the headboard (side-on slab 60 long, 14 thick), the head sunk 7 into it
function pillowLeni(H, c, moon, braidCtx) {
  const al = 50 * D, u = [-Math.cos(al), -Math.sin(al)], nn = [Math.sin(al), -Math.cos(al)], pc = PILLOW(moon);
  const F0 = addp(H, nn, -4), sD = -F0[1] / Math.sin(al), L0 = addp(F0, [Math.cos(al), Math.sin(al)], sD), T0 = addp(L0, u, 60);
  const A = L0, B = T0, C2 = addp(T0, nn, -14), Dd = addp(L0, nn, -14);
  const mid = (p, q, o, kk) => addp([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], o, kk);
  const pts = [A, mid(A, B, nn, 1.6), B, mid(B, C2, u, 1.4), C2, mid(C2, Dd, nn, -1.2), Dd, mid(Dd, A, [-u[0], -u[1]], 1.2)];
  const d = spath(pts, true), id = uid("pl"), idc = uid("pc"), pd = `<path d="${d}" fill="${pc.f}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  // three fold wedges fan from the head across the pillow face
  const P0 = addp(H, nn, -9.5); let w = "";
  for (const dv of [u, [-u[0], -u[1]], addp(u, nn, -0.9)]) { const l = Math.hypot(dv[0], dv[1]), dd = [dv[0] / l, dv[1] / l], pp = [-dd[1], dd[0]], tip = addp(P0, dd, 8.5), b1 = addp(P0, pp, 2.1), b2 = addp(P0, pp, -2.1); w += `<path d="${spath([b1, addp(P0, dd, 4.5), tip, addp(P0, dd, 4.5).map((v, j) => v + pp[j] * -0.6), b2], true)}" fill="${pc.s}" opacity="0.6"/>`; }
  const loose = braidCtx ? braid(braidCtx, Array.from({ length: 5 }, (_, i) => { const dd = i * 6.5; return addp(addp(H, nn, -9.5), [Math.cos(al), Math.sin(al)], 4 + dd + (i ? 0 : 0)).map((v, j) => v + (j ? -0.6 : 0)); }), 1, 0) : "";
  return { pillow: `<clipPath id="${id}"><rect x="-200" y="-300" width="400" height="300"/></clipPath><g clip-path="url(#${id})">${pd}${w}${loose}</g>`, over: "", top: Math.min(A[1], B[1], C2[1]), L0, T0 };
}
function bedLeni(ctx, st, P) {
  const { headC: H, collarC: C, hipC, phi, c, moon } = ctx, ca = Math.abs(Math.cos(phi * D)), q = clamp(st.quiltUp ?? P.q ?? 0);
  const T0 = unit2(C, hipC), T = [T0[0], Math.max(0.2, T0[1])], span = lerp(4.5 + 7 * ca, 8.5, q);
  const Bc = [lerp(C[0] + 3.5, H[0] + 1, q), lerp(C[1] + 5.5, H[1] + 3.9, q)], yB = Bc[1];
  const band = Array.from({ length: 9 }, (_, i) => { const uu = -1 + i / 4, lift = 7 * sstep(0.55, 1, Math.abs(uu)) * (1 - 0.55 * q); return [Bc[0] + uu * span, yB - 4 * uu * uu * (1 - 0.5 * q) - lift]; });
  const R = band[8], bump = (x) => (q > 0.5 ? 2.4 * (Math.exp(-(((x - (Bc[0] - 7)) / 3.2) ** 2)) + Math.exp(-(((x - (Bc[0] + 7)) / 3.2) ** 2))) : 0);
  const shoulderBump = (x) => Math.max(0, ...(ctx.shPts || []).map((sp) => (sp[1] - 2.2 - 0) * 0 + 4 * Math.exp(-(((x - sp[0]) / 6) ** 2))));
  const top = band.map((p) => { let y = p[1] - 3.5 - bump(p[0]); for (const sp of ctx.shPts || []) y = Math.min(y, lerp(y, sp[1] - 3, Math.exp(-(((p[0] - sp[0]) / 6.5) ** 2)))); return [p[0], y]; });
  // the mound from the right shoulder: follows the body's top line (9.5 off the trunk axis) down to 12 high over the chest, 8 over the legs, a knee bump 60 from the hips, the feet a bump of 6
  const N = [T[1], -T[0]], mound = [[R[0], R[1] - 3.5]]; const dd = (-12 - (R[1] - 3.5)) / T[1];
  if (dd > 1) mound.push([R[0] + T[0] * dd * 0.5, R[1] - 3.5 + T[1] * dd * 0.5], [R[0] + T[0] * dd, -12]);
  const hx = Math.max(mound[mound.length - 1][0] + 3, hipC[0]);
  mound.push([hx + 4, -12], [hx + 18, -8], [hx + 40, -8.5], [hx + 60, -13], [hx + 80, -8], [hx + 100, -6], [hx + 112, -6], [hx + 122, 0]);
  if (st.ridge || P.ridge) { const rx = P.ridge; mound.splice(2, 0, [rx[0], -(Math.max(12, 0) + 2.5)]); }
  const edge = [[top[0][0] - 14, top[0][1]], ...top, ...mound.slice(1)];
  const pl = pillowLeni(H, ctx.c, moon, { ...ctx, c });
  return { edge, pillow: pl.pillow, pillowOver: pl.over, R, Bc, band, mound, q, span,
    quiltData: (toPx, k) => ({ bandPts: band.map(toPx), bandWidth: f2(7 * k), lining: "#cdd9f7", mound: mound.map(toPx), moundHeights: { chest: 12, legs: 8, knee: 13, feet: 6 }, shoulderLift: 7, dip: 4, checkCm: 9, domeTop: null, lit: "window side", shade: 0.25 }) };
}
const leniBed = (q, extra = {}) => (st, t) => ({
  view: extra.view ?? 40, lean: -76, hip: [0, 4, 0], align: [0, -31], head: { abs: -25 }, hands: "lobes", breathe: 0.5, squash: true, expr: extra.expr,
  bed: (ctx) => bedLeni(ctx, st, { q }),
  legs: { L: { ank: [5.8, -30, 10], pole: [0, 0.1, 1] }, R: { ank: [-5.8, -30, 10], pole: [0, 0.1, 1] } }, ...extra.p });
const LP = { stand: () => ({ view: 0, hands: "mitten" }) };
const bandAt = (g, x) => edgeAt(g.band, x);
const handsOnBand = (mode) => (g) => {
  if (!g) return {};
  const x0 = g.Bc[0];
  if (mode === "one") return { L: { s2: [x0 + 0.5 * g.span, bandAt(g, x0 + 0.5 * g.span) - 2.2], hand: "H3", ang: 180, onQuilt: true, pole: [0.3, -1, 0] }, R: { s2: [x0 + g.span * 0.98, bandAt(g, x0 + g.span * 0.98) - 2.0], hand: "H3", ang: 168, onQuilt: true, pole: [0.3, -1, 0] } };   // FIX 30: the far hand is a small simple hand gripping the band beside the near one (no stump)
  return { L: { s2: [x0 - 7, bandAt(g, x0 - 7) - 2.2], hand: "H3", ang: 180, onQuilt: true, pole: [0.3, -1, 0] }, R: { s2: [x0 + 7, bandAt(g, x0 + 7) - 2.2], hand: "H3", ang: 180, onQuilt: true, pole: [0.3, -1, 0] } };
};
Object.assign(LP, {
  "bed-freeze": (st, t) => ({ ...leniBed(0, { expr: "L-freeze" })(st, t), breatheT: 1.4, breathe: 0.8, armsFn: handsOnBand("one") }),
  "quilt-up": (st, t) => ({ ...leniBed(1, { expr: "L-over-edge" })(st, t), armsFn: handsOnBand("two") }),
  "eyes-to-sepp": (st, t) => ({ ...leniBed(1, { expr: "L-over-edge" })(st, t), armsFn: handsOnBand("two"), face: { lift: 1.0, inUp: 0.9 }, view: 90 }),
  "bed-pretend": (st, t) => ({ ...leniBed(0.18, { expr: "L-hold" })(st, t), armsFn: handsOnBand("two"), face: { shut: 1, inUp: 0, lift: 0, puff: 0, mouth: { type: "rest", w: 1.1 } }, hold: 0 }),
  "hold-breath": (st, t) => ({ ...leniBed(0.18, { expr: "L-hold" })(st, t), armsFn: handsOnBand("two"), hold: 1 }),
  "the-idea": (st, t) => ({ ...leniBed(0, { expr: "L-idea" })(st, t), armsFn: handsOnBand("one"), head: { abs: -25, turn: 15 } }),
});
// standing and seated poses (3D body coords: x + = her left, y up, z forward)
const reachTo = (sg, x, y, z) => [sg * x, y, z];
Object.assign(LP, {
  "seated-supper": (st, t) => {
    const lq = (st.eyeLook ?? 0), spoonX = st.spoon ?? 0;
    return { view: 28, hip: [0, 45, -3], hemH: 62, seat: true, socks: true, lean: 0, breathe: 0.4, expr: "L-watch", hands: "mitten",
      legs: { L: { ank: [6.2, 3, 33], pole: [0, 0.3, 1] }, R: { ank: [-6.2, 3, 33], pole: [0, 0.3, 1] } },
      arms: { L: { wr: [9, 75, 25], hand: "H4", ang: 100, pole: [0.5, -0.8, -0.2] }, R: { wr: [-9, 78 + spoonX, 26], hand: "H2", ang: 58, pole: [-0.5, -0.8, -0.2] } },
      head: { tilt: 0, turn: lq } };
  },
  "at-door": (st, t) => ({ view: 40, lean: 8, hip: [0, 70, 0], hands: "mitten", expr: "L-freeze", face: { open: 1.2, look: 0.5, mouth: { type: "o", w: 0.6, h: 1.0 } }, head: { turn: 0 },
    legs: { L: { ank: [6.5, 3, -3], toe: [6.5, 1.2, 5] , pole: [0, 0.1, 1] }, R: { ank: [-6, 3, 14], pole: [0, 0.1, 1] } },
    arms: { R: { wr: [-8, 110, 36], hand: "H3", ang: 90, pole: [-0.4, -0.6, -0.2] }, L: { wr: [14, 66, 4], hand: "H1" } } }),
  // 18a, two cells: st.part "sit" = on the bed's edge, legs swung out, quilt thrown back, one hand braced on the mattress; "step" = the first step, trunk 15 deg forward toward the window, arms out H8, both feet drawn with toes, back heel up
  "out-of-bed": (st, t) => {
    if ((st.part ?? "step") === "sit") return { view: 40, hip: [0, 52, -3], lean: 6, hemH: 62, seat: true, socks: true, hands: "mitten", expr: "L-idea", face: { open: 1.2 }, breathe: 0.4, head: { turn: 20 },
      legs: { L: { ank: [6.4, 20, 30], toe: [6.4, 15, 38], pole: [0, 0.2, 1] }, R: { ank: [-6.4, 18, 33], toe: [-6.4, 13, 41], pole: [0, 0.2, 1] } },
      arms: { R: { wr: [-12, 54, 10], hand: "H4", ang: 90, thumb: 1, pole: [-0.5, -0.8, 0.2] }, L: { wr: [8, 60, 30], hand: "H1", ang: 90, pole: [0.5, -0.8, -0.2] } } };
    return { view: 40, lean: 15, hip: [0, 66, 0], hands: "mitten", expr: "L-idea", face: { open: 1.2 }, breathe: 0.5,
      legs: { L: { ank: [5.8, 3, 14], toe: [5.8, 1.2, 22], pole: [0, 0.2, 1] }, R: { ank: [-5.8, 12, -14], toe: [-5.8, 1.2, -7], pole: [0, 0.2, 1] } },
      arms: { L: { wr: [24, 84, 26], hand: "H8", pole: [1, 0.3, -0.2] }, R: { wr: [-28, 88, 30], hand: "H8", pole: [-0.3, 0.6, 0.8] } } };
  },
  // 18b (3/4 from behind): belly ON the sill (h 93); trunk bent at the hip 70 deg; right knee on the sill, left foot on tiptoe (heel 7 up, toes drawn); both arms forward 24/24/14, hands H5 on the bowl, thumbs on the rim
  "window-reach": (st, t) => { const r = st.reach ?? 1; return { view: -150, lean: 70, bend: true, squash: true, hip: [0, 77, 0], hands: "mitten", expr: "L-idea", head: { tilt: 0, nod: -20 }, noShadow: false, braidFixed: true,
    legs: { L: { ank: [6, 10, -1], toe: [6, 1.2, 6], pole: [0, 0.2, 1] }, R: { ank: [-6, 73, 1], toe: [-6, 66, 8], pole: [0, 0.5, 1] } },
    arms: { L: { wr: [8.5, 94, 54 + 26 * r], hand: "H5", ang: 0, thumb: -1, holds: true, pole: [0.5, -0.4, -0.2] }, R: { wr: [-8.5, 94, 54 + 26 * r], hand: "H5", ang: 0, thumb: 1, holds: true, pole: [-0.5, -0.4, -0.2] } },
    props: heldBowl(4, { state: "full" }) }; },
  // 18c: the bowl hugged to the chest, forearms under it, thumbs on the rim, the porridge tilted 10 deg
  "turn": (st, t) => ({ view: 62, lean: 4, hip: [0, 68, 0], hands: "mitten", expr: "L-freeze", face: { open: 1.2, look: 0.4, mouth: { type: "rest", w: 1.1 } }, head: { turn: 28 }, hemBlow: 3,
    legs: { L: { ank: [5.8, 9, 2], toe: [5.8, 1.2, 8], pole: [0, 0.2, 1] }, R: { ank: [-6.5, 3, 6], pole: [0, 0.2, 1] } },
    arms: { L: { wr: [10.5, 92, 17], hand: "H5", thumb: -1, ang: 0, holds: true, pole: [0.6, -0.9, -0.2] }, R: { wr: [-10.5, 92, 17], hand: "H5", thumb: 1, ang: 0, holds: true, pole: [-0.6, -0.9, -0.2] } }, braidSwing: 22,
    props: heldBowl(4, { state: "full", tilt: 0.1 }, 10) }),
  // 18d / 19: 3/4 from the side facing Perchta (screen-right), never frontal. Arms forward and up 45 deg, elbows bent 20 deg, the bowl at h 150 and 40 in FRONT of her head, held from below (H5);
  // st.say "please" = head back 15 deg looking up past the bowl; "here" = ducked 20 deg with one eye shut. Knees bent 10 deg, feet 25 apart, one half a step back; st.sink 6 = the second key pose
  "bowl-up": (st, t) => { const here = st.say === "here", sk = st.sink ?? 0; return { view: 68, hip: [0, 65.5, -2], lean: 3, hands: "mitten", expr: "L-plead", shrug: 3, tremble: st.tremble ?? 0, head: { nod: here ? 20 : -15, dy: 0.5 }, face: here ? { shutR: 1, open: 1.2 } : { lookY: -0.9, open: 1.3 }, hemBlow: 0,
    legs: { L: { ank: [12.5, 3, 5], pole: [0, 0.3, 1] }, R: { ank: [-12.5, 3, -9], pole: [0, 0.3, 1] } },
    arms: { L: { wr: [10, 148 - sk, 40], hand: "H5", thumb: -1, ang: 0, holds: true, pole: [0.8, -0.3, -0.3] }, R: { wr: [-10, 148 - sk, 40], hand: "H5", thumb: 1, ang: 0, holds: true, pole: [-0.8, -0.3, -0.3] } }, armsUp: 1,
    props: heldBowl(4, { state: "full" }) }; },
  "the-wait": (st, t) => {
    const stage = st.stage || "hold", B0 = LP["bowl-up"]({ ...st, say: st.say ?? "here", sink: st.sink ?? 6, tremble: st.tremble ?? 0.8 }, t);
    if (stage === "empty") return { ...B0, expr: "L-plead", face: { mouth: { type: "tremble", w: 1.2 } }, props: heldBowl(4, { state: "clean" }), arms: { L: { ...B0.arms.L, hand: "H8", holds: false, wr: [10, 150, 36] }, R: { ...B0.arms.R, hand: "H8", holds: false, wr: [-10, 150, 36] } } };
    if (stage === "pinch") return { view: 28, hip: [0, 70, 0], hands: "mitten", expr: "L-plead", face: { open: 1.1, mouth: { type: "tremble", w: 1.0 } }, head: { nod: 8 }, armsUp: 0, legs: {}, arms: { L: { wr: [8, 66, 12], hand: "H6", ang: 8, thumb: -1, pole: [0.5, -0.4, -1] }, R: { wr: [-8, 66, 12], hand: "H6", ang: -8, thumb: 1, pole: [-0.5, -0.4, -1] } } };
    return { ...B0, expr: "L-plead", face: { ...B0.face, mouth: { type: "tremble", w: 1.1, h: 0.8 } } };
  },
  "the-stare": (st, t) => ({ view: 28, hip: [0, 45, -3], hemH: 62, seat: true, socks: true, lean: -3, hands: "mitten", expr: "L-stare", breathe: 0.2,
    legs: { L: { ank: [6.2, 3, 33], pole: [0, 0.3, 1] }, R: { ank: [-6.2, 3, 33], pole: [0, 0.3, 1] } },
    arms: { L: { wr: [10, 55, 12], hand: "H1", ang: 120, pole: [0.5, -0.8, -0.2] }, R: { wr: [-4, 96, 22], hand: "H2", ang: 20, pole: [-0.6, -0.7, -0.2] } },
    head: { tilt: 0, nod: 12 } }),
});

function leniBraids(ctx, P) {
  const { c, B, st, Oh, rotE, psi } = ctx, H = LENI.head, out = [];
  const bk = P.lie ? null : true;
  if (!bk) return "";
  for (const sd of [1, -1]) {
    const fr = clamp(st["braidFront" + (sd > 0 ? "L" : "R")] ?? P["braidFront" + (sd > 0 ? "L" : "R")] ?? (Math.cos(ctx.phi * D) < -0.2 ? 0 : 1)), swing = st.braidSwing ?? P.braidSwing ?? 0;
    const rootHead = [sd * (H.rx - 0.9) * Math.cos(psi * D), 3.2], r0 = rotPt([Oh[0] + rootHead[0], Oh[1] + rootHead[1]], Oh, ctx.rotE), root = [Oh[0] + (r0[0] - Oh[0]), Oh[1] + (r0[1] - Oh[1])];
    const al = (f, b) => lerp(b, f, fr), cl = (a) => B.clampAl(a);
    const ctrl = [root,
      [B.X(spec_collar() + 0.5, cl(al(sd * 78, sd * 105)), 1.2), -(spec_collar() + 0.5)],
      [B.X(110, cl(al(sd * 56, sd * 130)), 1.8), -110],
      [B.X(103, cl(al(sd * 44, sd * 150)), 1.9), -103],
      [B.X(96, cl(al(sd * 38, sd * 158)), 2.0), -96]];
    out.push(braid(ctx, ctrl, sd, swing));
  }
  return out.join("");
}
const spec_collar = () => 116.5;
function braid(ctx, ctrl, sd, swing) {
  const { c, st } = ctx, undone = sd > 0;
  // resample to 7 nodes by arc length
  const seg = [], tot = ctrl.slice(1).reduce((a, p, i) => { const l = Math.hypot(p[0] - ctrl[i][0], p[1] - ctrl[i][1]); seg.push(l); return a + l; }, 0);
  const at = (d) => { let acc = 0; for (let i = 0; i < seg.length; i++) { if (d <= acc + seg[i] || i === seg.length - 1) { const u = clamp((d - acc) / (seg[i] || 1)); return mid2(ctrl[i], ctrl[i + 1], u); } acc += seg[i]; } return ctrl[ctrl.length - 1]; };
  let nodes = Array.from({ length: 7 }, (_, i) => at((tot * i) / 6));
  // tip lag: rotate each following segment a little more
  if (Math.abs(swing) > 0.1) { const out = [nodes[0]]; let ang = 0; for (let i = 1; i < 7; i++) { ang += swing * (i / 6) * 0.5; const v = [nodes[i][0] - nodes[i - 1][0], nodes[i][1] - nodes[i - 1][1]], r = rotPt(v, [0, 0], ang); out.push([out[i - 1][0] + r[0], out[i - 1][1] + r[1]]); } nodes = out; }
  let s = "";
  const n6 = undone ? 3 : 6;
  for (let i = 0; i < n6; i++) { const w = lerp(4, 3, i / 5) / 2; s += shape(tubeD([nodes[i], nodes[i + 1]], [w * 1.04, w * 0.98]), c.hair, { w: IW + 0.15 }); }
  for (let i = 1; i < n6; i++) { const a = nodes[i - 1], b = nodes[i], u = unit2(a, b), nx = -u[1], ny = u[0], w = lerp(4, 3, i / 5) / 2; s += line(`M${f2(b[0] + nx * w * 0.85)},${f2(b[1] + ny * w * 0.85)} L${f2(b[0] + u[0] * 0.9)},${f2(b[1] + u[1] * 0.9)} L${f2(b[0] - nx * w * 0.85)},${f2(b[1] - ny * w * 0.85)}`, c.hairS, IW); }
  s += line(`M${f2(nodes[1][0])},${f2(nodes[1][1])} L${f2(nodes[n6 > 3 ? 4 : 3][0])},${f2(nodes[n6 > 3 ? 4 : 3][1])}`, c.sheen, 0.5, 'opacity="0.7"');
  if (undone) {   // the last three bulges: a loose wavy tuft; the ribbon hangs untied 12 cm
    const a = nodes[3], b = nodes[6], u = unit2(a, b), nx = -u[1], ny = u[0], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const off of [-1.1, 0, 1.1]) {
      const pts = Array.from({ length: 7 }, (_, i) => { const f = i / 6, wob = Math.sin(f * 9 + off * 2 + hash(off + 20) * 3 + (ctx.t || 0) * 0) * (0.5 + f * 1.1); return [a[0] + u[0] * len * f + nx * (off * (1.0 + f * 0.8) + wob), a[1] + u[1] * len * f + ny * (off * (1.0 + f * 0.8) + wob)]; });
      s += `<path d="${spath(pts)}" fill="none" stroke="${INK}" stroke-width="${IW + 1.7}" stroke-linecap="round"/><path d="${spath(pts)}" fill="none" stroke="${c.hair}" stroke-width="1.7" stroke-linecap="round"/>`;
    }
    const tip = nodes[6], tl = [[tip[0] + 0.5, tip[1] - 0.5], [tip[0] + 1.6, tip[1] + 5], [tip[0] + 0.4, tip[1] + 12]];
    s += `<path d="${spath(tl)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="${spath(tl)}" fill="none" stroke="${c.ribbon}" stroke-width="1.2" stroke-linecap="round"/>`;
  } else {
    const tip = nodes[6], u = unit2(nodes[5], tip), nx = -u[1], ny = u[0];
    for (const sg of [-1, 1]) s += `<path d="M${f2(tip[0])},${f2(tip[1])} q${f2(sg * 3 * nx + 1.5 * u[0])},${f2(sg * 3 * ny + 1.5 * u[1])} ${f2(sg * 1.2 * nx + 4 * u[0])},${f2(sg * 1.2 * ny + 4 * u[1])}" fill="${c.ribbon}" stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round"/>`;
    s += `<circle cx="${f2(tip[0])}" cy="${f2(tip[1])}" r="1" fill="${c.ribbonS}" stroke="${INK}" stroke-width="${IW}"/>`;
  }
  return s;
}

const capOn = (rx, ry, yb, out = 1.4, fxs = 0) => {   // scalp outline points from the left side over the top to the right side
  const P = []; for (let a = 178; a >= 2; a -= 22) { const r = a * D; P.push([Math.cos(r) * (rx + out) * (1 + 0.0), -Math.sin(r) * (ry + out) * 1.0 - 0.0 + ((a > 90 ? 1 : 0) * 0)]); }
  P[0] = [P[0][0], yb]; P[P.length - 1] = [P[P.length - 1][0], yb]; return P;
};
const LENI_HAIR = {
  back(hx, c) { return ""; },
  front(hx, c, F) {
    const H = LENI.head, { rx, ry } = H, fx = hx.fx, mode = hx.mode;
    let s = "";
    if (mode === "front") {
      const out = capOn(rx, ry, -3.4, 1.4), sh = fx * 2.2;
      const hl = [[rx * 0.95, -3.4], [rx * 0.85 + sh * 0.6, -ry * 0.52], [rx * 0.46 + sh, -ry * 0.64], [fx * 3.2, -ry * 0.68], [-rx * 0.46 + sh, -ry * 0.64], [-rx * 0.85 + sh * 0.6, -ry * 0.52], [-rx * 0.95, -3.4]];
      const d = spath(out) + " L" + hl.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L") + " Z";
      const d2 = spath([...out, ...hl], true);
      s += `<path d="${d2}" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      // the hair behind the near ear (3/4) and the shade side
      const nearSd = fx > 0.2 ? -1 : fx < -0.2 ? 1 : 0;
      if (nearSd) s += `<path d="M${f2(nearSd * rx * 0.88)},-3 Q${f2(nearSd * (rx + 1.2))},2 ${f2(nearSd * (rx * 0.9))},7.6 Q${f2(nearSd * rx * 0.8)},4 ${f2(nearSd * rx * 0.84)},0 Z" fill="${c.hair}" stroke="${INK}" stroke-width="${IW}"/>`;
      // FIX 3: at most 2 soft strand lines in the hair SHADE colour, fanning round the head from a side parting (clipped to the cap); no sheen bar, no wisps
      const px = fx * 3.2 - 3.4, cid = uid("hc");
      s += `<clipPath id="${cid}"><path d="${d2}"/></clipPath><g clip-path="url(#${cid})">` + line(`M${f2(px)},${f2(-ry * 0.66)} Q${f2(px - 3.6)},${f2(-ry * 0.98)} ${f2(px - 8.2)},${f2(-ry * 0.84)}`, c.hairS, 0.55, 'opacity="0.75"') + line(`M${f2(px)},${f2(-ry * 0.66)} Q${f2(px + 3.2)},${f2(-ry * 1.04)} ${f2(px + 9.0)},${f2(-ry * 0.9)}`, c.hairS, 0.55, 'opacity="0.75"') + `</g>`;
    } else if (mode === "side") {
      const d = `M${f2(rx * 0.9)},${f2(-ry * 0.46)} C${f2(rx * 0.96)},${f2(-ry * 1.2)} ${f2(-rx * 1.1)},${f2(-ry * 1.5)} ${f2(-rx * 1.05)},${f2(-ry * 0.1)} Q${f2(-rx * 1.06)},${f2(ry * 0.3)} ${f2(-rx * 0.82)},${f2(ry * 0.5)} L${f2(-rx * 0.46)},${f2(ry * 0.34)} Q${f2(-rx * 0.5)},${f2(-ry * 0.02)} ${f2(-rx * 0.46)},${f2(-ry * 0.16)} Q${f2(rx * 0.1)},${f2(-ry * 0.22)} ${f2(rx * 0.28)},${f2(-ry * 0.5)} Q${f2(rx * 0.6)},${f2(-ry * 0.62)} ${f2(rx * 0.9)},${f2(-ry * 0.46)} Z`;
      s += `<path d="${d}" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>` + line(`M${f2(-rx * 0.6)},${f2(-ry * 0.95)} Q${f2(rx * 0.1)},${f2(-ry * 1.12)} ${f2(rx * 0.6)},${f2(-ry * 0.82)}`, c.sheen, 1.0, 'opacity="0.8"');
      s += line(`M${f2(rx * 0.74)},${f2(-ry * 0.5)} q${f2(0.9)},${f2(2)} ${f2(0.2)},${f2(3.6)}`, c.hair, 0.8);
    } else {
      const out = capOn(rx, ry, 7.4, 1.5);
      const lower = [[rx * 0.98 + 0.4, 8.6], [rx * 0.78, 10.2], [rx * 0.4, 8.6], [0, 7.2], [-rx * 0.4, 8.6], [-rx * 0.78, 10.2], [-rx * 0.98 - 0.4, 8.6]];   // the nape triangle: 3 high between the braid roots
      s += `<path d="${spath(out)} L${lower.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L")} Z" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      s += line(`M0,${f2(-ry - 1.0)} L0,6.4`, c.hairS, IW + 0.2) + line(`M${f2(-rx * 0.5)},${f2(-ry * 0.78)} Q0,${f2(-ry * 0.96)} ${f2(rx * 0.5)},${f2(-ry * 0.78)}`, c.sheen, 1.0, 'opacity="0.8"');
      // braid roots behind the ears
      s += [-1, 1].map((sd) => `<ellipse cx="${f2(sd * rx * 0.8)}" cy="9" rx="2.1" ry="2.4" fill="${c.hair}" stroke="${INK}" stroke-width="${IW}"/>`).join("");
    }
    return s;
  },
};

const LENI = {
  name: "leni", hipH: 70, collarH: 116.5, neckLen: 4, shX: 11.2, shY: 112.4, up: 24, fo: 24, handW: 7.5, hipX: 5, ankH: 3, thigh: 34, shin: 33, shadowW: 21, breatheT: 3.2, breathCm: 0.6, handStyle: "mitten",
  neck: [2.5, 3.0], head: { rx: 10.7, ry: 12.3, chin: 1.08, ew: 2.9, eh: 2.6, sep: 5.8, ey: -1.5, browGap: 1.0, browW: 1.2, mouthY: 6.4, earH: 3.4, earC: true, noseOut: 1.6, noseL: 2.2, blush: { rx: 2.0, ry: 1.1, op: 0.45 }, freckles: false, softNose: true, farBlushIn: 4.2 },
  keys: [[116.5, 3.4, 3.4, 0.3], [115, 8.5, 5, 0.3], [112.4, 12.0, 6.4, 0.4], [108, 12.2, 6.9, 0.8], [100, 12, 7.1, 1.2], [90, 13, 7.5, 1.2], [60, 16.5, 9.5, 0.8], [30, 20.5, 11.5, 0.4], [14, 22, 12, 0.3], [8, 22.3, 12, 0.3]],
  col: LCOL, poses: LP, hair: LENI_HAIR,
  adj(h, r, o) { const w = clamp((h - 84) / 26) * clamp((118 - h) / 10); return [r[0], r[1] + o.amt * 0.5 * w, r[2] + o.amt * 0.5 * w]; },
  faceBag(st, P, t) { const F = bagOf(LEXPR, st, P, {}); if (st.blushFade != null) F.blush = lerp(1, 0.33, st.blushFade); return F; },
  torso(ctx) {
    const { B, c, P, st } = ctx, hem = P.hemH ?? 14, bend = !!P.bend, hipH = 70;
    // a bent trunk (P.bend): the body above the hip turns with the spine, the gown below the hip hangs from it and shows the fold at the hip
    let s = torsoSvg(B, 116.5, bend ? hipH : hem, { f: c.gown, s: c.gownS }, ctx, { dip: bend ? 0 : P.seat ? 0.3 : 1.4 }).svg, sk = "";
    const lowBand = bend ? [hipH, hem] : [88, 22];
    if (bend) sk += torsoSvg(B, hipH + 3, hem, { f: c.gown, s: c.gownS }, ctx, { dip: 1.4 }).svg;
    if (!P.seat) { const cr = B.hline(19.5, -86, 86, { curve: (u) => -0.9 * (1 - (2 * u - 1) ** 2), grow: 0.1 }); if (cr) sk += line(spath(cr), c.gownS, IW); }   // the let-down: an old hem crease 5 cm above the real hem
    // the yoke: a half-round 20 wide, 8 below the collar, its edge a row of seven red cross-stitches
    const yh = (a) => 115 - 6.6 * Math.sqrt(Math.max(0, 1 - (a / 42) ** 2));
    const ed = []; for (let a = -42; a <= 42; a += 7) if (B.vis(a)) ed.push([B.X(yh(a), a, 0.2), -yh(a)]);
    if (ed.length > 2) s += line(spath(ed), c.gownS, IW + 0.1);
    const ed2 = []; for (let a = -42; a <= 42; a += 7) if (B.vis(a + 180)) ed2.push([B.X(yh(a), a + 180, 0.2), -yh(a)]);
    if (ed2.length > 2) s += line(spath(ed2), c.gownS, IW + 0.1);
    for (let a = -36; a <= 36; a += 12) if (B.vis(a)) s += crossAt(B.X(yh(a) - 1.0, a, 0.25), -(yh(a) - 1.0), 0.55, c.stitch);
    for (const a of [-16, -5, 5, 16]) { const l = B.vline(106.5, 103.5, a, 0.2, 2); if (l) s += line(lin(l), c.gownS, IW); }
    if (B.vis(180)) s += `<circle cx="${f2(B.X(112.8, 180, 0.3))}" cy="-112.8" r="0.85" fill="${c.gownS}" stroke="${INK}" stroke-width="${IW}"/>`;
    // gown folds
    for (const a of [-52, -20, 18, 50, 120, 160, -120, -160]) { if (Math.abs(B.clampAl(a) - a) > 0.1 || Math.cos((a + B.phi) * D) < 0.4) continue; const l = B.vline(bend ? hipH : 88, P.seat ? (P.hemH ?? 62) + 4 : bend ? 24 : 22, a, 0.1, 5); if (l) (bend ? (sk += line(spath(l), c.gownS, IW, 'opacity="0.55"')) : (s += line(spath(l), c.gownS, IW, 'opacity="0.55"'))); }
    if (bend) { const fh = B.hline(hipH + 2, -80, 80, { curve: (u) => 1.6 * (1 - (2 * u - 1) ** 2), grow: 0.15 }); if (fh) s += line(spath(fh), c.gownS, IW + 0.3); return s + `<g transform="translate(0,${-hipH}) scale(1,${f2(1 / ctx.ysq)}) rotate(${f2(-ctx.th * 0.85)}) translate(0,${hipH})">${sk}</g>`; }
    return s + sk;
  },
  overBody(ctx) {
    const { B, c, P, moon } = ctx;
    let s = "";
    s += `<path d="${bandPath(B, 116.5, 114.4, 4.5, 4.2)}" fill="${c.gown}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/>`;   // collar band over the neck root
    s += leniBraids(ctx, P);
    return s;
  },
  arm(ctx, a, side) {
    const { c, sh, moon, st, P } = ctx, [p0, S, E, W] = a.pts, gown = { f: c.gown, s: c.gownS };
    const slide = clamp(st.armsUp ?? P.armsUp ?? 0), cuffAt = lerp(1, 0.45, slide), u = unit2(E, W);
    let s = "";
    const endP = slide > 0.05 ? mid2(E, W, cuffAt) : [W[0] + u[0] * 0.4, W[1] + u[1] * 0.4];
    if (slide > 0.05) s += limbSvg([E, W], [2.9, 2.4], { f: c.skin, s: c.skinS }, sh, { rim: moon });
    s += limbSvg([p0, S, E, endP], [3.0, 3.9, 3.5, 3.9], gown, sh, { rim: moon });
    const c0 = [endP[0] - u[0] * 2.0, endP[1] - u[1] * 2.0], nx = -u[1], ny = u[0];
    s += shape(tubeD([c0, endP], [4.05, 4.15], false, false), c.gown, { w: IW + 0.15 });
    const m = mid2(c0, endP, 0.5);
    s += line(`M${f2(m[0] - nx * 4.2)},${f2(m[1] - ny * 4.2)} L${f2(m[0] + nx * 4.2)},${f2(m[1] + ny * 4.2)}`, c.stitch, 0.65, 'stroke-dasharray="0.9 0.7"');
    const t0 = [endP[0] - u[0] * 3.6, endP[1] - u[1] * 3.6];   // the cuff is still turned back once
    s += line(`M${f2(t0[0] - nx * 4.0)},${f2(t0[1] - ny * 4.0)} Q${f2(t0[0] + u[0] * 0.7)},${f2(t0[1] + u[1] * 0.7)} ${f2(t0[0] + nx * 4.0)},${f2(t0[1] + ny * 4.0)}`, c.gownS, IW);
    s += line(`M${f2(E[0] - nx * 3.2)},${f2(E[1] - ny * 3.2)} q${f2(nx * 2.4 + u[0] * 0.8)},${f2(ny * 2.4 + u[1] * 0.8)} ${f2(nx * 3.0)},${f2(ny * 3.0)}`, c.gownS, IW - 0.1);
    return s;
  },
  leg(ctx, J, side) {
    const { c, P, sh, moon } = ctx, [hp, kn, an] = J.p, skin = { f: c.skin, s: c.skinS }, sock = { f: c.sock, s: c.sockS }, gown = { f: c.gown, s: c.gownS };
    let s = "";
    const lowerCol = P.socks ? sock : skin;
    if (P.seat) {
      const o = ctx.legs[side === "L" ? "R" : "L"].p;
      if (side === (ctx.sn >= 0 ? "R" : "L")) {   // the near leg also draws the gown that hangs between the knees
        const k1 = kn, k2 = o[1], lx = Math.min(k1[0], k2[0]) - 5.2, rx2 = Math.max(k1[0], k2[0]) + 5.2, ky = Math.min(k1[1], k2[1]) + 1;
        s += shape(`M${f2(lx)},${f2(ky)} Q${f2((lx + rx2) / 2)},${f2(ky - 1.2)} ${f2(rx2)},${f2(ky)} L${f2(rx2 + 0.8)},-21 Q${f2((lx + rx2) / 2)},-19.2 ${f2(lx - 0.8)},-21 Z`, c.gown, { w: OW });
      }
      // sock feet flat on the floor with a contact shadow; the gown bulges over the knees and covers the shins down to h 14
      s += `<ellipse cx="${f2((an[0] + J.tp[0]) / 2)}" cy="0.6" rx="8.5" ry="1.7" fill="#0b0716" opacity="0.32"/>`;
      s += limbSvg([J.tp, an], [3.15, 2.9], sock, sh, { rim: moon });
      s += limbSvg([an, mid2(kn, an, 0.55)], [2.9, 3.2], sock, sh, { rim: moon });
      const e14 = mid2(kn, an, clamp((-14 - kn[1]) / ((an[1] - kn[1]) || 1), 0.3, 0.92));
      s += limbSvg([hp, kn, e14], [6.4, 6.0, 4.6], gown, sh, { rim: moon });
      return s;
    }
    s += limbSvg([kn, an], [3.4, 2.7], lowerCol, sh, { rim: moon });
    s += limbSvg([an, J.tp], [2.8, 3.25], lowerCol, sh, { rim: moon });
    if (kn[1] < -24) s += limbSvg([hp, kn, mid2(kn, an, 0.16)], [6.4, 5.4, 4.2], gown, sh, { rim: moon });   // a lifted knee lifts the hem: the gown stretched over the thigh
    if (ctx.st.tiptoe ?? P.tiptoe) { const tp = J.tp; for (const dx of [-1.6, 0, 1.6]) s += line(`M${f2(tp[0] + dx)},${f2(tp[1] - 1.4)} q0,-1.2 ${f2(dx * 0.3)},-2.2`, c.skinS, 0.6); }
    return s;
  },
  overQuilt(ctx) {   // in bed: the neat braid over the near shoulder and down the quilt (rig coords); the loose one lies on the pillow (pillowLeni)
    const { c, BD, headC } = ctx, E = BD.edge, R = BD.R, r0 = [headC[0] + 6.2, headC[1] + 6.5];
    const pts = [r0, [lerp(r0[0], R[0], 0.5), lerp(r0[1], R[1] - 4, 0.5)], [R[0] - 1, R[1] - 4.5], [R[0] + 8, edgeAt(E, R[0] + 8) - 1.4], [R[0] + 17, edgeAt(E, R[0] + 17) - 1.0]];
    return braid({ ...ctx, c }, pts, -1, 0);
  },
  overHead(ctx) { return ""; },
};
export function leni(st = {}, t = 0) { return figure(LENI, { x: 0, y: 0, k: 8, ...st }, t); }

// ================================================================ SEPP
const SCOL = (light) => light === "moon"
  ? { skin: "#cdbfe0", skinS: "#a394c8", hair: "#4a3566", hairS: "#32244c", sheen: "#6f5a94", suit: "#b6417c", suitS: "#7f2d68", seam: "#7f2d68", button: "#dfe6fa", buttonS: "#9aaae0", gapIn: "#4a1f55", sock: "#9b9ac0", sockS: "#7676a8", brow: "#32244c", freckle: "#a394c8", blush: "#c97aa8", white: "#dfe6fa", iris: "#2a1d24", lip: "#7a4a6e", mouthIn: "#3a1a40", noseLine: "#a394c8", tooth: "#e6ecff", toothGap: "#3a1a40" }
  : { skin: "#f3cdb0", skinS: "#dba585", hair: "#5a3424", hairS: "#3c2118", sheen: "#8a5a3c", suit: "#e2453c", suitS: "#b52d33", seam: "#b52d33", button: "#fff0d2", buttonS: "#efc993", gapIn: "#7d1d36", sock: "#cbb89a", sockS: "#a8926f", brow: "#3c2118", freckle: "#c98a66", blush: "#f08a96", white: "#f3ede6", iris: "#2a1d24", lip: "#8a4a44", mouthIn: "#5a1f30", noseLine: "#c98a66", tooth: "#fff8ea", toothGap: "#5a1f30" };
const SEXPR = {
  "S-pout": { open: 0.7, lookY: -0.8, inUp: -0.3, mouth: { type: "rest", w: 1.1, curve: -1.1, off: 0.9 } },
  "S-idea": { open: 1.15, look: 0.7, lookY: 0.7, outUp: 0.6, mouth: { type: "smirk", w: 1.3 } },
  "S-bliss": { shut: -1, open: 0, lift: 0.4, mouth: { type: "bliss", w: 1.3 } },
  "S-caught": { open: 1.3, look: 0.8, inUp: 0.5, lift: 0.3, puff: 0.5, mouth: { type: "bliss", w: 1.0, off: 0.8 } },   // drawing 1: both eyes open 1.3 toward the door, a full cheek
  "S-caught2": { open: 1.3, look: 0.8, shutL: -1, inUp: 0.5, lift: 0.3, mouth: { type: "wide", w: 2.6, h: 1.3, teeth: true } },   // drawing 2: the wink and the gap-tooth grin
  "S-asleep": { shut: 0.5, open: 0, lift: 0.5, mouth: { type: "parted", w: 0.6, h: 0.8 } },
  "S-terror": { open: 1.45, pupil: 0.3, lift: 0.8, inUp: 0.5, mouth: { type: "suck", w: 0.9 } },
  "S-empty": { open: 1.05, glints: 0, mouth: { type: "rest", w: 0.9 }, blush: 0.36 },
};
const SEPP_HAIR = {
  back(hx, c) { return ""; },
  front(hx, c, F) {
    const H = SEPP.head, { rx, ry } = H, fx = hx.fx, mode = hx.mode, st = hx.st, flat = hx.P.flat ?? 0, cow = (st.cowlick ?? 0) * D;
    let s = "";
    const crown = (ox, oy, sc = 1) => `<g transform="translate(${f2(ox)},${f2(oy)}) rotate(${f2(cow / D)})"><path d="M0,0 q${f2(1.2 * sc)},${f2(-3.4 * sc)} ${f2(3.4 * sc)},${f2(-3.6 * sc)} q${f2(-1.4 * sc)},${f2(1.3 * sc)} ${f2(-1.0 * sc)},${f2(3.2 * sc)} Z" fill="${c.hair}" stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round"/><path d="M${f2(-2.2 * sc)},${f2(0.6 * sc)} q${f2(0.2 * sc)},${f2(-3.2 * sc)} ${f2(2.0 * sc)},${f2(-4.4 * sc)} q${f2(-0.6 * sc)},${f2(1.6 * sc)} ${f2(0.2 * sc)},${f2(3.6 * sc)} Z" fill="${c.hair}" stroke="${INK}" stroke-width="${IW}" stroke-linejoin="round"/></g>`;
    if (mode === "front") {
      const out = capOn(rx, ry, -1.4, 1.2), sh = fx * 2.4;
      // fringe: five spikes pointing different ways (the hairline is the bottom of the spikes)
      const fr = [[rx * 0.95, -1.4], [rx * 0.8 + sh, -6.4], [rx * 0.52 + sh, -7.0], [rx * 0.3 + sh, -7.9], [rx * 0.05 + sh, -7.2], [-rx * 0.2 + sh, -8.0], [-rx * 0.46 + sh, -7.1], [-rx * 0.66 + sh, -7.8], [-rx * 0.82 + sh, -6.4], [-rx * 0.95, -1.4]];   // fringe edge >= 3.5 above the eye (lid line about -3.5)
      s += `<path d="${spath([...out, ...fr], true)}" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      s += line(`M${f2(-rx * 0.55 + fx * 3)},${f2(-ry * 0.85)} Q${f2(fx * 3)},${f2(-ry * 1.02)} ${f2(rx * 0.55 + fx * 3)},${f2(-ry * 0.85)}`, c.sheen, 1.1, 'opacity="0.85"');
      s += crown(fx * 3 + 0.5, -ry - 0.6);
      if (flat) s += `<path d="M${f2(flat * rx * 0.2)},${f2(-ry * 0.95)} Q${f2(flat * rx * 1.0)},${f2(-ry * 0.5)} ${f2(flat * rx * 0.98)},${f2(-1.5)}" stroke="${c.hairS}" stroke-width="2.4" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    } else if (mode === "side") {
      const d = `M${f2(rx * 0.9)},${f2(-ry * 0.44)} C${f2(rx * 0.98)},${f2(-ry * 1.25)} ${f2(-rx * 1.1)},${f2(-ry * 1.5)} ${f2(-rx * 1.04)},${f2(-ry * 0.1)} Q${f2(-rx * 1.04)},${f2(ry * 0.34)} ${f2(-rx * 0.76)},${f2(ry * 0.42)} L${f2(-rx * 0.34)},${f2(ry * 0.22)} Q${f2(-rx * 0.36)},${f2(-ry * 0.02)} ${f2(-rx * 0.32)},${f2(-ry * 0.2)} Q${f2(rx * 0.2)},${f2(-ry * 0.28)} ${f2(rx * 0.36)},${f2(-ry * 0.54)} L${f2(rx * 0.5)},${f2(-ry * 0.4)} L${f2(rx * 0.62)},${f2(-ry * 0.58)} L${f2(rx * 0.76)},${f2(-ry * 0.4)} Z`;
      s += `<path d="${d}" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>` + line(`M${f2(-rx * 0.5)},${f2(-ry * 0.95)} Q${f2(rx * 0.1)},${f2(-ry * 1.1)} ${f2(rx * 0.55)},${f2(-ry * 0.82)}`, c.sheen, 1.1, 'opacity="0.85"');
      s += crown(-rx * 0.22, -ry * 1.02);
    } else {
      const out = capOn(rx, ry, 5.6, 1.5);
      const lower = [[rx * 1.0, 6.4], [rx * 0.7, 8.2], [rx * 0.3, 6.8], [0, 7.6], [-rx * 0.3, 6.8], [-rx * 0.7, 8.2], [-rx * 1.0, 6.4]];
      s += `<path d="${spath(out)} L${lower.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L")} Z" fill="${c.hair}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      // the cowlick's spiral line at the crown + two half-disc ears
      s += line(`M0,${f2(-ry * 0.5)} q${f2(3.4)},${f2(-1.2)} ${f2(2.4)},${f2(-4)} q${f2(-2.4)},${f2(-2.4)} ${f2(-4.4)},${f2(0.4)} q${f2(0.4)},${f2(2.2)} ${f2(2.4)},${f2(1.4)}`, c.hairS, IW + 0.2);
      s += line(`M${f2(-rx * 0.6)},${f2(-ry * 0.8)} Q0,${f2(-ry * 1.05)} ${f2(rx * 0.6)},${f2(-ry * 0.8)}`, c.sheen, 1.1, 'opacity="0.8"');
      s += crown(1.0, -ry - 0.8);
    }
    return s;
  },
};
function sepBack(hx, c) { return ""; }
const BP = (st, P, k) => st[k] ?? P[k];
const SP = {};
// seated Sepp: feet HANG 12 above the floor (ankle h 16), toes down 20 deg, sock foot 14 long
const seatLegs = (z, a, b) => ({ L: { ank: [5.8, 16 + a, z], toe: [5.8, 16 + a - 4.8, z + 13.2], pole: [0, 0.2, 1] }, R: { ank: [-5.8, 16 + b, z], toe: [-5.8, 16 + b - 4.8, z + 13.2], pole: [0, 0.2, 1] } });
// ---- Sepp in bed (item 4): on his back, flat pillow 50 x 40, head rolled 30 deg and sunk 30 %. Two views: "end" = from the foot end 20 deg above (rig front view, body foreshortened), "side" = side-on (rig profile, body flat)
function pillowSepp(H, moon, kind, extra = "") {
  const pc = PILLOW(moon), id = uid("sp"), idc = uid("sc");
  let pts;
  if (kind === "end") pts = [[-25, 3], [-12, 1.2], [12, 1.2], [25, 3], [27.5, 9], [25, 16.5], [0, 18.5], [-25, 16.5], [-27.5, 9]].map((p) => [H[0] + p[0], H[1] + p[1]]);
  else pts = [[-25, 0], [-12, -8.6], [12, -8.6], [25, 0]].map((p) => [H[0] + p[0], 0 + p[1]]);
  const d = kind === "end" ? spath(pts, true) : `M${f2(H[0] - 25)},0 Q${f2(H[0] - 27)},-6 ${f2(H[0] - 21)},-8 Q${f2(H[0])},-10 ${f2(H[0] + 21)},-8 Q${f2(H[0] + 27)},-6 ${f2(H[0] + 25)},0 Z`;
  const pd = `<path d="${d}" fill="${pc.f}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  const fold = kind === "end" ? `<path d="M${f2(H[0] - 22)},${f2(H[1] + 14)} Q${f2(H[0])},${f2(H[1] + 17)} ${f2(H[0] + 22)},${f2(H[1] + 14)}" fill="none" stroke="${pc.s}" stroke-width="1.3" stroke-linecap="round"/>` : "";
  // the lip: the pillow's rim over the lowest 30 % of the head (end-on) / the pillow over the back of the head (side-on)
  const clip = kind === "end" ? `<rect x="${f2(H[0] - 13)}" y="${f2(H[1] + 4.6)}" width="26" height="9"/>` : `<rect x="${f2(H[0] - 14)}" y="${f2(-12)}" width="28" height="12"/>`;
  return { pillow: `${pd}${fold}${extra}`, over: kind === "end" ? "" : `<clipPath id="${idc}">${clip}</clipPath><g clip-path="url(#${idc})">${pd}</g>` };
}
function bedSepp(ctx, st, P) {
  const { headC: H, collarC: C, hipC, phi, c, moon } = ctx, o = P.o, end = o.kind === "end", edge = [], sh = o.shoulderUp ?? 0;
  const ps = pillowSepp(H, moon, o.kind, o.pillowExtra ? o.pillowExtra(H, c) : "");
  let mound = [], dome = null, domeSvg = "";
  if (end) {
    const y0 = C[1] + (o.rolled ? 30 : 8);
    if (!o.rolled) edge.push([-19, y0 + 5], [-18, y0 + 2.5], [-11, C[1] + 5.2 - sh], [-5, y0 - 0.4], [0, y0 - 0.2], [5, y0 - 0.4], [11, C[1] + 5.2 - sh], [18, y0 + 2.5], [19, y0 + 5]);
    else edge.push([-19, y0 + 3], [-17, y0 - 0.5], [-8, y0 - 3], [8, y0 - 3], [17, y0 - 0.5], [19, y0 + 3]);
    const base = C[1] + 26;
    dome = { cx: 0, baseY: base, w: 30, h: o.dome ?? 14, apexY: base - (o.dome ?? 14), gap: o.gap ?? 0.8 };
    const toe = o.toes ? [[-13, y0 + 66], [-9, y0 + 58], [-5, y0 + 68], [5, y0 + 68], [9, y0 + 58], [13, y0 + 66]] : [[-13, y0 + 66], [0, y0 + 70], [13, y0 + 66]];
    mound = [[-18, y0 + 2], [-19, y0 + 12], [-19, y0 + 28], [-17, y0 + 50], ...toe, [17, y0 + 50], [19, y0 + 28], [19, y0 + 12], [18, y0 + 2]];
    if (o.bare) domeSvg = seppDome(ctx, dome, o);
  } else {
    const x0 = C[0] + 4;
    if (!o.rolled) edge.push([H[0] - 30, 0 - 6], [x0 - 2, -4 - (sh)], [x0 + 7, -14 - 6 + 0], [x0 + 18, -9]);
    else edge.push([H[0] - 30, 4], [x0 + 38, -4], [x0 + 46, -12], [x0 + 52, -4]);
    const dx = C[0] + 24, sk = o.dome ?? 14;
    dome = { cx: dx, baseY: -8, w: 30, h: sk, apexY: -8 - sk, gap: o.gap ?? 0.8 };
    mound = [[x0 + 54, -8], [x0 + 80, -8], [x0 + 100, -9], [x0 + 118, -6], [x0 + 128, 0]];
  }
  // legs: a ridge 8 high; feet bump; quilt data for the sets lib
  while (edge.length < 2) edge.push([0, 0]);
  const E = end ? edge : [...edge, ...mound];
  return { edge: E, pillow: ps.pillow, pillowOver: ps.over + domeSvg, R: end ? [11, C[1] + 5.2] : [C[0] + 7, -14], mound, dome, band: null,
    quiltData: (toPx, k) => ({ shoulderLift: 6, ridgeLegs: 8, roll: o.rolled ? { height: 12, at: "mid-thigh" } : null, edgeTop: edge.map(toPx), mound: mound.map(toPx), dome: dome ? { cx: toPx([dome.cx, 0])[0], baseY: toPx([0, dome.baseY])[1], apexY: toPx([0, dome.apexY])[1], widthPx: f2(dome.w * k), heightPx: f2(dome.h * k), over: "ridge", lit: "window side", contactShadow: "far side", checkBendPx: [30, 40] } : null, checkColour: "teal", toes: o.toes ? "pointed" : "relaxed" }) };
}
function seppDome(ctx, D, o) {
  const { c, moon } = ctx, w = D.w / 2, h = D.h, R = (w * w + h * h) / (2 * h), yb = D.baseY, cx = D.cx, ink = `stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"`;
  const d = `M${f2(cx - w)},${f2(yb)} A${f2(R)},${f2(R)} 0 0 1 ${f2(cx + w)},${f2(yb)} Z`, id = uid("dm");
  // FIX 15 (Sol r1): the belly bulge is part of the shirt, not a pasted piece: same fill, NO ink arc and NO pale rim crescent across the cloth (the ink stays only on the hem chord);
  // the shade patch stays on the far side; the button placket is one seam line that follows the curve of the bulge
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.suit}"/><path d="M${f2(cx - w)},${f2(yb)} L${f2(cx + w)},${f2(yb)}" fill="none" ${ink}/>`;
  s += `<g clip-path="url(#${id})"><path d="M${f2(cx + w * 0.15)},${f2(yb - h - 1)} Q${f2(cx + w * 0.55)},${f2(yb - h * 0.5)} ${f2(cx + w * 0.3)},${f2(yb + 1)} L${f2(cx + w + 2)},${f2(yb + 1)} L${f2(cx + w + 2)},${f2(yb - h - 1)} Z" fill="${c.suitS}"/></g>`;   // shade side 33 %
  s += `<path d="M${f2(cx)},${f2(yb - h - 12)} Q${f2(cx + 1.8)},${f2(yb - h * 0.6)} ${f2(cx + 0.4)},${f2(yb)}" fill="none" stroke="${c.seam}" stroke-width="${IW + 0.1}" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f2(cx + w * 0.6)}" cy="${f2(yb + 0.9)}" rx="${f2(w * 0.7)}" ry="1.1" fill="#0b0716" opacity="0.4"/>`;   // contact shadow on the far side
  const dent = o.dent ?? 0, bys = [yb - h - 6.4, yb - h - 3.4, yb - h - 0.4, null, yb - h + 3.8 + (D.gap - 0.8), yb - h + 7.8];
  [yb - D.h - 9.2, yb - D.h - 6.4, yb - D.h - 3.6, yb - D.h + 2.6 + D.gap, yb - D.h + 5.8 + D.gap].forEach((by, i) => { s += `<ellipse cx="${f2(cx)}" cy="${f2(by)}" rx="1.6" ry="1.1" fill="${c.button}" stroke="${INK}" stroke-width="${IW}"/>`; });
  s += `<ellipse cx="${f2(cx)}" cy="${f2(yb - D.h - 0.6 + D.gap * 0.5)}" rx="${f2(0.9 + D.gap)}" ry="${f2(0.6 + D.gap * 0.7)}" fill="${c.gapIn}" stroke="${INK}" stroke-width="${IW}"/>`;   // the gap between button 3 and 4
  if (dent > 0) s += `<ellipse cx="${f2(cx)}" cy="${f2(yb - D.h + 0.6)}" rx="${f2(2.6)}" ry="${f2(1.5 * dent)}" fill="${c.suitS}" opacity="0.9"/>`;
  return s;
}
const seppBed = (o) => (st, t) => ({
  view: o.kind === "end" ? 0 : 90, lean: o.kind === "end" ? -57 : -90, hip: [0, o.kind === "end" ? 30 : 8, 0], align: o.kind === "end" ? [0, -54] : [0, -13], squash: true,
  head: { abs: o.kind === "end" ? (o.tilt ?? 0) : -86, turn: o.kind === "end" ? o.turn ?? 30 : -(o.turn ?? 30), nod: o.nod ?? 0 }, hands: "mitten", flat: o.flat ?? -1, breathe: 1, belly: o.kind === "side" ? (o.dome ?? 14) / 9 : undefined, expr: o.expr, face: o.face, tremble: o.tremble, torsoHem: o.bare && o.kind === "end" ? 64 : undefined, bareDome: o.bare && o.kind === "end",
  bed: (ctx) => bedSepp(ctx, st, { o }),
  armsFn: (g, a) => o.arms(g, a), legs: { L: { ank: [5.8, -20, 10], pole: [0, 0.1, 1] }, R: { ank: [-5.8, -20, 10], pole: [0, 0.1, 1] } } });
Object.assign(SP, {
  stand: () => ({ view: 0, hands: "mitten" }),
  asleep: (st, t) => seppBed({ kind: "end", expr: "S-asleep", turn: 30,
    arms: (g, a) => { const H = a.headC, C = a.collarC; return { L: { s2: [H[0] + 15.5 + (st.fistDx ?? 0), H[1] + 2.5 + (st.fistDy ?? 0)], hand: "H2", ang: 20, thumb: 1, pole: [1, -0.1, 0] }, R: { s2: [-13, C[1] + 20], hand: "H1", pole: [-1, 0, 0] } }; },
    // the sausage string (FIX 4): white #efe6d6 on a thin ink line, 0.8 cm thick (11 px at k 14), looping out of the fist (st.fistDx/fistDy move the fist; the string follows) across the pillow
    pillowExtra: (H) => { const F = [H[0] + 14.4 + (st.fistDx ?? 0), H[1] - 3.2 + (st.fistDy ?? 0)], d = `M${f2(F[0])},${f2(F[1])} c1,4 4,6 7,5 c3,-1 4,-4 2,-6 c-2,-2 -5,-1 -4,2 c1,3 6,5 11,3 l4,-2`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#efe6d6" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>`; } })(st, t),
  "quilt-back": (st, t) => seppBed({ kind: "end", expr: "S-terror", turn: 30, bare: true, rolled: true, dome: 14, gap: 0.8,
    arms: (g, a) => { const C = a.collarC; return { L: { along: 36, out: 3, hand: "H6", ang: 180, pole: [1, 0, 0.2] }, R: { along: 36, out: 3, hand: "H6", ang: 180, thumb: 1, pole: [-1, 0, 0.2] } }; } })(st, t),
  "belly-close": (st, t) => seppBed({ kind: "side", expr: "S-terror", turn: 30, nod: 24, bare: true, rolled: true, dome: st.dome ?? 14, gap: st.dome === 9 ? 0.3 : 0.8, face: { cross: 0.5, lookY: -0.7, open: 1.2 },
    arms: (g, a) => ({ L: { s2: [a.hipC[0] - 6, -9], hand: "H6", ang: 90, pole: [0, 1, 0] }, R: { s2: [a.hipC[0] - 6, -9], hand: "H6", ang: 90, pole: [0, 1, 0] } }) })(st, t),
  stiff: (st, t) => seppBed({ kind: "end", expr: "S-terror", turn: 30, bare: true, rolled: true, dome: 14, gap: 0.8, shoulderUp: 2, nod: -2, toes: true, tremble: st.tremble ?? 0.6, tilt: 0,
    arms: (g, a) => { const C = a.collarC; return { L: { along: 36, out: 7, hand: "H2", ang: 175, pole: [1, 0, 0.2] }, R: { along: 36, out: 7, hand: "H2", ang: 185, thumb: 1, pole: [-1, 0, 0.2] } }; }, face: { lookY: -0.8, open: 1.4 } })(st, t),
  "the-tap": (st, t) => seppBed({ kind: "end", expr: "S-terror", turn: -30, bare: true, rolled: true, dome: 14, gap: 0.8, dent: 0.6, face: { cross: 0.6, puff: 0.06, lookY: -0.2 }, flat: 1, hold: 1, tilt: 12,
    arms: (g, a) => { const C = a.collarC; return { L: { along: 36, out: 12, hand: "H6", ang: 180, pole: [1, 0, 0.2] }, R: { along: 36, out: 12, hand: "H6", ang: 180, thumb: 1, pole: [-1, 0, 0.2] } }; } })(st, t),
  "supper-slump": (st, t) => { const sl = st.slump ?? 0.7; return { view: 30, hip: [0, 43, -3], seat: true, lean: 24 * sl, hands: "mitten", expr: "S-pout", breathe: 0.4,
    legs: seatLegs(26, 3 * Math.sin(t * 0.8 * 6.283), 3 * Math.sin(t * 0.8 * 6.283 + 3.1)),
    arms: { L: { wr: [6, 68, 30], hand: "H1", ang: 90, pole: [0.6, -0.8, -0.3] }, R: { wr: [-6, 68, 30], hand: "H1", ang: 90, pole: [-0.6, -0.8, -0.3] } }, head: { nod: 14 * sl } }; },
  // FIX 27 (Sol r1): st.pk 0..1 mixes "supper-slump" (0, with st.slump) into the poke (1, default): the elbow, hand, lean, view and head move in eased in-betweens, never a pose swap
  "fish-poke": (st, t) => { const pk = st.pk ?? 1, sl = st.slump ?? 0.7, m = (a, b) => lerp(a, b, pk), sw = 3 * Math.sin(t * 0.8 * 6.283) * (1 - pk), sw2 = 3 * Math.sin(t * 0.8 * 6.283 + 3.1) * (1 - pk);
    return { view: m(30, 32), hip: [0, 43, -3], seat: true, lean: m(24 * sl, 10), hands: "mitten", expr: "S-pout", breathe: m(0.4, 0.35), face: { openL: 0.5 * pk },
    legs: seatLegs(26, sw, sw2),
    arms: { L: { wr: [m(6, 7.5), m(68, 93), m(30, 14)], hand: pk > 0.5 ? "H2" : "H1", ang: m(90, 0), thumb: pk > 0.5 ? -1 : -1, pole: [m(0.6, 0.3), m(-0.8, -1), m(-0.3, 1.4)] }, R: { wr: [m(-6, -8), 68, m(30, 30 + 3 * Math.sin(t * 8))], hand: pk > 0.5 ? "H2" : "H1", ang: m(90, 40), pole: [m(-0.6, -0.5), -0.8, -0.3] } }, head: { tilt: m(0, 8), nod: m(14 * sl, 0) } }; },
  "stool-tiptoe": (st, t) => ({ view: 155, hip: [0, 96, 0], lean: 2, hands: "mitten", expr: "S-asleep", face: { shut: 0, open: 1.1, look: 0, lookY: 0.9, mouth: { type: "wide", w: 1.3, h: 2.2 } }, tiptoe: 1, head: { nod: -35 },
    legs: { L: { ank: [5.6, 46 + 6, 0], toe: [5.6, 41, 7], pole: [0, 0.1, 1] }, R: { ank: [-5.6, 46 + 6, 0], toe: [-5.6, 41, 7], pole: [0, 0.1, 1] } },
    arms: { R: { wr: [-6, 172, 3], hand: "H6", ang: 0, thumb: 1, pole: [-0.8, 0, -0.5] }, L: { wr: [12, 90, 4], hand: "H1" } } }),
  // FIX 2 (Sol round 1, 2 Dec 2026): shot 11 whole move in the FLOOR frame (stool seat h 40), st.cT = clip seconds (39.86-42.55).
  //   39.86 left foot on the seat, right foot on its toes on the floor; 39.9-40.2 the back foot lifts, 40.2-40.3 it lands on the seat, 40.28-40.55 the weight rises to tiptoe;
  //   40.45-40.8 the right arm reaches, the open hand closes (H2) on the link at 40.72; 40.8 bite (head snaps forward 0.1 s, hand pulls 3 cm); 40.9-41.8 chew (head nod, small);
  //   41.9-42.3 one eased turn view 155 -> 25 (heels down, arm to the cheek, face values lerped), ends exactly on the "caught" pose (+40 cm: it stands on the seat).
  "stool-climb": (st, t) => {
    const T = st.cT ?? t, ez = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, rp = (a, b) => ez((T - a) / (b - a)), mx = (a, b, u) => a + (b - a) * u;
    const mv = (A, B, u) => A.map((v, i) => mx(v, B[i], u));
    const lift = rp(39.9, 40.2), land = rp(40.2, 40.3), rise = rp(40.28, 40.55), tip = rp(40.42, 40.55), reach = rp(40.35, 40.62), pulld = rp(40.72, 40.86), relz = rp(41.02, 41.5), turn = rp(41.9, 42.3);   // SOL2 R1-2: the hand rises ON the link (closes 40.6-40.8), pulls it to the mouth 40.72-40.86, bite 40.8-41.0, lets go 41.0
    const bt = T < 40.8 ? 0 : T < 40.9 ? ez((T - 40.8) / 0.1) : 1 - ez((T - 40.9) / 0.2), chew = T > 40.95 && T < 41.85 ? Math.sin((T - 40.95) * 5 * 6.283) : 0;
    // hip + lean
    const hipY = mx(mx(52, 62, lift), 96, rise), hipH = mx(hipY, 90, turn), lean = mx(mx(10, 2, rise), 0, turn);
    // feet: right (back) foot toes on the floor -> apex over the seat -> flat on the seat; both rise to tiptoe, then heels down on the turn. toe = ank + rel (foot shape)
    const flatRel = [0, -2.6, 11], tipRel = [0, -11, 7];
    const Rap = mv(mv([-9, 6, -6], [-7, 56, 4], lift), [-5.6, 44, 0], land);
    const Rank = [mx(Rap[0], -5.8, turn), mx(Rap[1] + 8 * tip, 44, turn), Rap[2]], Lank = [mx(5.6, 5.8, turn), mx(44 + 8 * tip, 44, turn), 0];
    const relOf = (r0) => mv(mv(mv(r0, tipRel, tip), flatRel, turn), flatRel, 0);
    const Rrel = relOf(mv([0, -4.6, 8], flatRel, lift)), Lrel = relOf(flatRel);
    // arms (abs rig cm)
    const hang = [-10, hipY + 6, 12], haveR = mv(hang, [-6, 181, 3], reach);
    const Rw = mv(mv(mv(haveR, [-12, 143, 7], pulld), [-4, 134, 13], relz), [-3, 123, 17], turn);
    const Rhand = turn > 0.02 ? "H7" : T < 40.35 ? "H1" : T < 40.58 ? "H8" : T < 41.0 ? "H2" : T < 41.1 ? "H8" : "H1";
    const Rpole = mv(mv([-0.25, -0.35, -1], [-0.8, 0, -0.5], reach), [-0.7, -0.6, -0.4], turn);
    const Lw = mv([14, hipY - 4, 8], [12, 90, 4], rise), Lw2 = mv(Lw, [12, 92, 4], turn);
    const view = mx(155, 25, turn), uu = turn;
    const face = { shut: 0, open: mx(1.1, 1.3, uu), look: mx(0, 0.8, uu), lookY: mx(0.9, 0, uu), lift: mx(0.5, 0.3, uu), inUp: mx(0, 0.5, uu), puff: mx(0, 0.5, uu) };
    if (T < 41.9) face.mouth = T < 40.62 ? { type: "wide", w: 1.3, h: 2.2 } : { type: "rest", w: 1.1 };
    else if (uu < 0.5) face.mouth = { type: "rest", w: 1.1 };
    else face.mouth = { type: "bliss", w: 1.0, off: 0.8, chew: T < 42.3 ? 0.4 * Math.sin((T - 41.9) * 14) : 0 };
    return { view, hip: [0, hipH, 0], lean, hands: "mitten", expr: T < 42.1 ? (uu > 0.5 ? "S-caught" : "S-asleep") : T < 42.3 ? "S-caught" : "S-caught2", face, cheekFull: 1,
      tiptoe: tip * (1 - turn) > 0.5 ? 1 : 0, head: { nod: mx(-35 - 14 * bt + 3 * chew, 0, turn) },
      legs: { L: { ank: Lank, toe: [Lank[0] + Lrel[0], Lank[1] + Lrel[1], Lank[2] + Lrel[2]], pole: [0, 0.1, 1] }, R: { ank: Rank, toe: [Rank[0] + Rrel[0], Rank[1] + Rrel[1], Rank[2] + Rrel[2]], pole: [0, 0.1, 1] } },
      arms: { R: { wr: Rw, hand: Rhand, ang: mx(0, 8, turn), thumb: 1, over: turn > 0.5, pole: Rpole }, L: { wr: Lw2, hand: "H1" } } };
  },
  caught: (st, t) => ({ view: 25, hip: [0, 50, 0], hands: "mitten", expr: "S-caught", face: { mouth: { type: "bliss", w: 1.0, off: 0.8 } }, cheekFull: 1,
    arms: { R: { wr: [-3, 83, 17], hand: "H7", ang: 8, thumb: 1, over: true, pole: [-0.7, -0.6, -0.4] }, L: { wr: [12, 52, 4], hand: "H1" } } }),
  morning: (st, t) => ({ view: 30, hip: [0, 43, -3], seat: true, hands: "mitten", expr: "S-empty", breathe: 0.2, head: { turn: st.headTurn ?? 20 },
    legs: seatLegs(26, 0, 0),
    arms: { L: { wr: [12, 70, 30], hand: "H4", ang: 90, pole: [0.5, -0.8, -0.3] }, R: { wr: [-12, 70, 30], hand: "H4", ang: 90, pole: [-0.5, -0.8, -0.3] } } }),
  "bowl-push": (st, t) => ({ view: 40, hip: [0, 43, -3], seat: true, lean: 10, hands: "mitten", expr: "S-empty", straw: 1, breathe: 0.2,
    legs: seatLegs(26, 0, 0),
    arms: { L: { wr: [12, 70, 28], hand: "H4", ang: 90, pole: [0.5, -0.8, -0.3] }, R: { wr: [-9, 71, 44 + 15 * (st.push ?? 0)], hand: "H4", ang: 85, thumb: 1, pole: [-0.5, -0.8, -0.3] } } }),
});

function seppStraw(ctx, B) {
  const { st, P, c, moon } = ctx, sv = st.straw ?? P.straw ?? 0; if (sv <= 0.01) return "";
  const g = st.gap ?? P.gap ?? 0.7, base = [B.X(64, 0, 0.4), -64], dirv = [Math.cos(25 * D) * B.sn, -Math.sin(25 * D)], len = 8 * sv;
  const tip = [base[0] + dirv[0] * len, base[1] + dirv[1] * len], col = moon ? STRAW.moon : STRAW.warm, u = unit2(base, tip);
  let s = limbSvg([base, mid2(base, tip, 0.5), tip], [0.45, 0.4, 0.38], { f: col, s: STRAW.shade }, ctx.sh, { cap0: false });
  const nd = mid2(base, tip, 0.45); s += line(`M${f2(nd[0] - u[1] * 0.6)},${f2(nd[1] + u[0] * 0.6)} L${f2(nd[0] + u[1] * 0.6)},${f2(nd[1] - u[0] * 0.6)}`, STRAW.shade, 0.5);
  for (const a of [-14, 0, 14]) { const r = rotPt([u[0] * 1.6, u[1] * 1.6], [0, 0], a); s += line(`M${f2(tip[0])},${f2(tip[1])} l${f2(r[0])},${f2(r[1])}`, STRAW.shade, 0.5); }
  return s;
}
const SEPP = {
  name: "sepp", footZ: 11, hipH: 50, collarH: 88, neckLen: 3, shX: 9.6, shY: 85, up: 18, fo: 18, handW: 7, hipX: 5.0, ankH: 4, thigh: 25, shin: 21, shadowW: 18, breatheT: 3.6, breathCm: 1.5, handStyle: "mitten",
  neck: [3.0, 3.5], head: { backEars: true, rx: 11.2, ry: 12.3, chin: 0.95, ew: 2.7, eh: 2.7, sep: 5.95, ey: -1.5, browGap: 3.2, browLen: 2.4, browW: 0.7, mouthY: 5.4, earH: 3.2, earOut: 0.9, noseOut: 1.2, noseL: 1.6, noseU: true, blush: { rx: 2.6, ry: 1.5, op: 0.55 }, freckles: false },
  hangX: 4.2, keys: [[89, 3.6, 3.6, 0.2], [88, 7, 5, 0.3], [85.4, 11.4, 6.2, 0.5], ...[82, 78, 74, 70, 66, 62, 58, 54, 50, 47].map((h) => { const bl = Math.exp(-(((h - 63) / 8.5) ** 2)); return [h, 11.8 + 3.2 * bl + (h < 56 ? 1.2 * (56 - h) / 9 : 0), 7 - (h < 52 ? 1.0 : 0), 0.9]; })],
  col: SCOL, poses: SP, hair: SEPP_HAIR,
  adj(h, r, o) {
    const f = o.st.belly ?? o.P.belly ?? 1, ref = [12.2, 7.2, 1.2], w = clamp((h - 50) / 8) * clamp((78 - h) / 8);
    let [a, b, z] = r; if (f !== 1) { a = lerp(a, ref[0] + (a - ref[0]) * f, w); b = lerp(b, ref[1] + (b - ref[1]) * f, w); z = lerp(z, ref[2] + (z - ref[2]) * f, w); }
    const jig = (o.st.bellyJiggle ?? 0) * 1.2 * Math.sin(o.t * 4 * 2 * Math.PI) * w, br = o.amt * w;
    // the side view's belly is a D: one circular arc of radius 22, deepest 9 beyond the chest at h 64, from the chest line (h 81.7) to the crotch (h 46.3); f scales it
    const dd = h > 46.3 && h < 81.7 ? Math.max(0, Math.sqrt(484 - (h - 64) ** 2) - 13) * 9 / 9 * (f === 1 ? 1 : f) : 0;
    return [a + jig * 0.3, b + br * 0.5 + jig * 0.5 + dd / 2, z + br * 0.5 + jig * 0.5 + dd / 2];
  },
  faceBag(st, P, t) { const F = bagOf(SEXPR, st, P, {}); if (st.glint === 0) F.glints = 0; if (st.grin > 0.4) F.mouth = { type: "wide", w: 2.6, h: 1.2, teeth: st.grin >= 0.5 }; return F; },
  torso(ctx) {
    const { B, c, P, st, t } = ctx, hem = P.torsoHem ?? 47;
    let s = torsoSvg(B, 88, hem, { f: c.suit, s: c.suitS }, ctx, { dip: 0 }).svg;
    // placket: two parallel lines 2.8 apart, the belly pulling the cloth
    const a1 = 6.2, g = clamp(st.gap ?? P.gap ?? 0.7) * 2.2;
    for (const a of [-a1, a1]) { const l = B.vline(87, 48, a, 0.2, 8); if (l) s += line(spath(l), c.seam, IW + 0.1); }
    const cx = (h) => B.X(h, 0, 0.25);
    if (!P.bareDome && B.vis(0) && g > 0.15) s += `<path d="M${f2(cx(68.8))},-68.8 Q${f2(cx(64) + g / 2 * Math.abs(B.cs))},-64 ${f2(cx(59.2))},-59.2 Q${f2(cx(64) - g / 2 * Math.abs(B.cs))},-64 ${f2(cx(68.8))},-68.8 Z" fill="${c.gapIn}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (!P.bareDome) s += seppButtons(ctx, B);
    // sleeves' shoulder seam, crotch sag, centre back seam, drop-seat flap
    const sb = B.vline(87, 60, 180, 0.2, 5); if (sb) s += line(lin(sb), c.seam, IW + 0.1);
    if (B.vis(180) || B.vis(150) || B.vis(-150)) {
      const pn = B.panel(60.5, 47.5, 180 - 40, 180 + 40, { grow: 0.35 });
      if (pn) { s += shape(spath(pn, true), c.suit, { w: IW + 0.2 }); const b1 = [B.X(60, 180 - 36, 0.5), -59.4], b2 = [B.X(60, 180 + 36, 0.5), -59.4];
        s += `<circle cx="${f2(b1[0])}" cy="${f2(b1[1])}" r="1.1" fill="${c.button}" stroke="${INK}" stroke-width="${IW}"/>`;
        s += `<circle cx="${f2(b2[0])}" cy="${f2(b2[1] + 2.4)}" r="1.1" fill="${c.button}" stroke="${INK}" stroke-width="${IW}"/><path d="M${f2(b2[0] - 1)},${f2(b2[1] - 0.6)} l${f2(1.6)},${f2(3.2)}" stroke="${c.seam}" stroke-width="0.6" fill="none"/>`; }   // one button undone, its corner hanging 3 cm
    }
    s += seppStraw(ctx, B);
    return s;
  },
  overBody(ctx) {
    const { B, c } = ctx;
    return `<path d="${bandPath(B, 88.6, 86.2, 5.0, 4.8)}" fill="${c.suit}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/>` + [87.8, 87.0].map((h) => line(`M${f2(B.X(h, -90, 0.2))},${f2(-h)} L${f2(B.X(h, 90, 0.2))},${f2(-h)}`, c.seam, 0.5, 'opacity="0.0"')).join("");
  },
  arm(ctx, a, side) {
    const { c, sh, moon } = ctx, [p0, S, E, W] = a.pts, suit = { f: c.suit, s: c.suitS }, u = unit2(E, W), nx = -u[1], ny = u[0];
    const endP = [W[0] + u[0] * 1.8, W[1] + u[1] * 1.8];
    let s = limbSvg([p0, S, E, endP], [3.2, 4.4, 4.5, 3.9], suit, sh, { rim: moon });
    const c0 = [endP[0] - u[0] * 3.0, endP[1] - u[1] * 3.0];
    s += shape(tubeD([c0, endP], [4.3, 4.4], false, false), c.suit, { w: IW + 0.15 });   // the cuff, rolled once, to the base of the lobes
    s += line(`M${f2(c0[0] - nx * 4.2)},${f2(c0[1] - ny * 4.2)} Q${f2(c0[0] + u[0] * 0.8)},${f2(c0[1] + u[1] * 0.8)} ${f2(c0[0] + nx * 4.2)},${f2(c0[1] + ny * 4.2)}`, c.seam, IW);
    s += line(`M${f2(E[0] - nx * 3.6)},${f2(E[1] - ny * 3.6)} q${f2(nx * 2.2)},${f2(ny * 2.2)} ${f2(nx * 3.4)},${f2(ny * 3.4)}`, c.seam, IW - 0.1);
    return s;
  },
  leg(ctx, J, side) {
    const { c, P, sh, moon } = ctx, [hp, kn, an] = J.p, suit = { f: c.suit, s: c.suitS }, sock = { f: c.sock, s: c.sockS }, skin = { f: c.skin, s: c.skinS };
    let s = "";
    const u = unit2(kn, an), nx = -u[1], ny = u[0], cuffP = mid2(kn, an, 0.92);
    // the red trouser leg runs to a ribbed ankle cuff, then the oat sock foot (14 long); seated, the feet hang
    s += limbSvg([J.tp, an, mid2(an, kn, 0.2)], [3.3, 3.0, 3.1], sock, sh, { rim: moon });
    if (side === "L") for (const q of [0.22, 0.4]) { const m = mid2(an, kn, q * 0.5); s += line(`M${f2(m[0] - 3.2)},${f2(m[1])} q3.2,1 6.4,0`, c.sockS, IW); }
    s += limbSvg([hp, kn, cuffP], [4.9, 4.6, 3.9], suit, sh, { rim: moon });
    const c0 = mid2(kn, an, 0.82); s += shape(tubeD([c0, mid2(kn, an, 0.97)], [3.95, 3.7], false, false), c.suit, { w: IW });
    for (const q of [0.85, 0.89, 0.93]) { const m = mid2(kn, an, q); s += line(`M${f2(m[0] - 3.8)},${f2(m[1])} q3.8,${f2(0.8)} 7.6,0`, c.seam, 0.5); }   // the rib
    s += line(`M${f2(kn[0] + 2.4)},${f2(kn[1] - 2.6)} q-1.6,2.4 0,5.2 M${f2(kn[0] - 1.8)},${f2(kn[1] - 2)} q1.2,1.8 0,3.6`, c.seam, IW - 0.1);   // knee folds
    return s;
  },
};
function seppButtons(ctx, B) {
  const { c, st, P } = ctx; let s = "";
  [84, 76, 68, 60, 52].forEach((h, i) => {
    if (!B.vis(0)) return;
    let x = B.X(h, 0, 0.5), y = -h, b4 = i === 3;
    const ph = Math.cos((0 + B.phi) * D), rx = Math.max(0.45, 1.8 * Math.abs(ph) * (h < 70 && h > 54 ? 0.85 : 1)), swing = b4 ? (st.button4 ?? Math.sin(ctx.t * 5) * 0 ) : 0;
    if (b4) { const sx = Math.sin(swing * D) * 2.2; s += line(`M${f2(x)},${f2(y - 1.6)} L${f2(x + sx)},${f2(y + 0.8)}`, c.seam, 0.5); x += sx; y += 0.8; }
    s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="1.8" fill="${c.button}" stroke="${INK}" stroke-width="${IW}"/>`;
    if (rx > 0.9) s += `<circle cx="${f2(x - rx * 0.35)}" cy="${f2(y - 0.55)}" r="0.22" fill="${INK}"/><circle cx="${f2(x + rx * 0.35)}" cy="${f2(y + 0.55)}" r="0.22" fill="${INK}"/>`;
  });
  return s;
}
export function sepp(st = {}, t = 0) { return figure(SEPP, { x: 0, y: 0, k: 8, ...st }, t); }

// ================================================================ MAMA
const MCOL = (light) => light === "moon"
  ? { skin: "#c4b5d8", skinS: "#9a8abf", hair: "#74406c", hairS: "#522c58", grey: "#cfd3ee", scarf: "#b03c78", scarfS: "#7c2a64", dots: "#dfe6fa", blouse: "#cdd9f7", blouseS: "#9aaae0", stripe: "#d6343f", green: "#1f6f86", greenS: "#154f6a", apron: "#2c3a9a", apronS: "#1f2a72", apronDot: "#cdd9f7", boots: "#3a2a50", bootsS: "#251a38", brow: "#522c58", freckle: "#9a8abf", blush: "#c97aa8", white: "#dfe6fa", iris: "#2a1a24", lip: "#7a4a6e", mouthIn: "#3a1a40", noseLine: "#9a8abf", tooth: "#e6ecff", toothGap: "#3a1a40", flour: "#e8ecff" }
  : { skin: "#eec2a0", skinS: "#cf9874", hair: "#b5502c", hairS: "#8a3820", grey: "#e2d6cc", scarf: "#e23d3d", scarfS: "#b32a35", dots: "#fff0d2", blouse: "#fff0d2", blouseS: "#efc993", stripe: "#d6343f", green: "#1c8a5a", greenS: "#136a45", apron: "#2f3fa8", apronS: "#232f80", apronDot: "#fff0d2", boots: "#4a2c22", bootsS: "#2e1a16", brow: "#8a3820", freckle: "#cf9874", blush: "#f08a96", white: "#f3ede6", iris: "#3a2418", lip: "#8a4a44", mouthIn: "#5a1f30", noseLine: "#cf9874", tooth: "#fff8ea", toothGap: "#5a1f30", flour: "#fff8ea" };
const MEXPR = {
  "M-tired": { open: 0.8, lookY: -0.7, outUp: -0.3, under: 1, mouth: { type: "parted", w: 0.9, h: 0.5 } },
  "M-strict": { open: 0.9, lookY: 0.55, lift: -0.5, inGap: 0.7, mouth: { type: "press", w: 1.2, curve: -0.9 } },
  "M-soft": { open: 0.9, lift: 0.1, mouth: { type: "rest", w: 1.6, curve: 0.7, off: 0.3 } },
  "M-careful": { open: 0.95, lookY: -0.8, inUp: 0.3, mouth: { type: "press", w: 1.4 } },
  "M-shiver": { open: 0.4, lift: 0.1, under: 1, mouth: { type: "wave1" } },
};
const MAMA_HAIR = {
  back(hx, c) {   // the nape knot with two 8 cm tails and the bun bump, behind the head
    const H = MAMA.head, { rx, ry } = H, fx = hx.fx, mode = hx.mode;
    if (mode === "back") return "";
    const sg = mode === "side" ? -1 : fx >= 0 ? -1 : 1, kx = mode === "side" ? -rx * 0.96 : sg * rx * (0.74 + 0.4 * Math.abs(fx)), ky = ry * 0.5;
    if (mode === "front" && Math.abs(fx) < 0.25) return "";
    let s = "";
    for (const [dx, a] of [[-0.9, 8], [1.0, -10]]) s += `<path d="M${f2(kx)},${f2(ky)} q${f2(dx * 1.2)},3 ${f2(dx * 1.6 + a * 0.1)},8.4 q${f2(1.4)},-1 ${f2(2.2)},-0.2 q${f2(-0.4)},-4.4 ${f2(0.6)},-8.2 Z" fill="${c.scarf}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/>`;
    s += `<ellipse cx="${f2(kx)}" cy="${f2(ky)}" rx="2.4" ry="2.1" fill="${c.scarf}" stroke="${INK}" stroke-width="${IW + 0.2}"/><path d="M${f2(kx - 1.4)},${f2(ky + 0.2)} q1.4,1.2 2.8,0" stroke="${c.scarfS}" stroke-width="0.6" fill="none"/>`;
    if (mode === "side") s += `<ellipse cx="${f2(-rx * 0.95)}" cy="${f2(-ry * 0.36)}" rx="4.2" ry="4.6" fill="${c.scarf}" stroke="${INK}" stroke-width="${OW}"/>`;
    return s;
  },
  front(hx, c, F) {
    const H = MAMA.head, { rx, ry } = H, fx = hx.fx, mode = hx.mode, st = hx.st;
    let s = "";
    const dotsOn = (pts, r = 0.55) => pts.map((p) => `<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${r}" fill="${c.dots}"/>`).join("");
    if (mode === "front") {
      const sh = fx * 2.4, edge = [[rx * 1.0, 1.0], [rx * 0.97, -2.4], [rx * 0.74 + sh, -ry * 0.64], [rx * 0.4 + sh, -ry * 0.8], [fx * 3.2, -ry * 0.86], [-rx * 0.4 + sh, -ry * 0.8], [-rx * 0.74 + sh, -ry * 0.64], [-rx * 0.97, -2.4], [-rx * 1.0, 1.0]];
      const hair = [[rx * 0.9, -3.4], [rx * 0.62 + sh, -ry * 0.5], [fx * 3.2, -ry * 0.54], [-rx * 0.62 + sh, -ry * 0.5], [-rx * 0.9, -3.4]];
      // the parted copper hair under the scarf (4 cm), three grey streaks, a part line
      s += `<path d="${spath([...edge.slice(1, 8), ...hair.slice().reverse()], true)}" fill="${c.hair}" stroke="${INK}" stroke-width="${IW}"/>`;
      s += line(`M${f2(fx * 3.2)},${f2(-ry * 0.84)} L${f2(fx * 3.2)},${f2(-ry * 0.55)}`, c.hairS, IW);
      { const cid = uid("hb"); s += `<clipPath id="${cid}"><path d="${spath([...edge.slice(1, 8), ...hair.slice().reverse()], true)}"/></clipPath><g clip-path="url(#${cid})">` + [[-1, 0.5], [1, 0.62], [-1, 0.78]].map(([sg, u]) => line(`M${f2(fx * 3.2 + sg * rx * 0.18 * (u + 0.4) + sh * 0.4)},${f2(-ry * 0.84)} Q${f2(fx * 3.2 + sg * rx * 0.5 * u + sh * 0.7)},${f2(-ry * 0.78)} ${f2(sg * rx * (0.55 + 0.3 * u) + sh * 0.8)},${f2(-ry * 0.5 + 1)}`, c.grey, 0.5)).join("") + `</g>`; }   // grey: 3 streaks 0.5 wide inside the hair band along the comb lines
      const cap = capOn(rx, ry, 1.0, 2.2);
      s += `<path d="${spath([...cap, ...edge], true)}" fill="${c.scarf}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      s += dotsOn(edge.slice(2, 7).map((p) => [p[0], p[1] - 1.2]).concat([[rx * 0.2 + sh, -ry * 0.88 - 1.4], [-rx * 0.2 + sh, -ry * 0.88 - 1.4]]));
      s += line(`M${f2(-rx * 0.6 + sh)},${f2(-ry * 0.98)} Q${f2(fx * 3)},${f2(-ry * 1.12)} ${f2(rx * 0.6 + sh)},${f2(-ry * 0.98)}`, c.scarfS, 1.2, 'opacity="0.7"');
      // the loose strand: one tapering copper strand 0.8 to 0.3 wide, 7 long, from the hairline OUTSIDE the eye to the cheekbone; `blow` lifts it
      { const sw = (st.strand ?? hx.P.strand ?? 0) * D, bl = st.blow ?? hx.P.blow ?? 0, x0 = rx * 0.86 + sh * 0.5, y0 = -3.4;
        const e = [x0 - 0.5 + Math.sin(sw) * 0.8, lerp(3.4, -ry * 0.7, bl)], mp = [x0 + 0.5, (y0 + e[1]) / 2];
        s += `<path d="${tubeD([[x0, y0], mp, e], [0.4, 0.3, 0.15], false, false)}" fill="${c.hair}" stroke="${INK}" stroke-width="0.25" stroke-linejoin="round"/>`; }
    } else if (mode === "side") {
      const d = `M${f2(rx * 0.9)},${f2(-ry * 0.5)} C${f2(rx * 0.98)},${f2(-ry * 1.3)} ${f2(-rx * 1.15)},${f2(-ry * 1.52)} ${f2(-rx * 1.06)},${f2(-ry * 0.1)} L${f2(-rx * 0.96)},${f2(ry * 0.34)} L${f2(-rx * 0.28)},${f2(ry * 0.08)} Q${f2(-rx * 0.3)},${f2(-ry * 0.2)} ${f2(-rx * 0.3)},${f2(-ry * 0.3)} Q${f2(rx * 0.3)},${f2(-ry * 0.5)} ${f2(rx * 0.6)},${f2(-ry * 0.74)} Q${f2(rx * 0.78)},${f2(-ry * 0.74)} ${f2(rx * 0.9)},${f2(-ry * 0.5)} Z`;
      s += `<path d="M${f2(rx * 0.74)},${f2(-ry * 0.5)} Q${f2(rx * 0.4)},${f2(-ry * 0.46)} ${f2(rx * 0.1)},${f2(-ry * 0.5)} L${f2(rx * 0.3)},${f2(-ry * 0.26)} Z" fill="${c.hair}"/>`;
      s += `<path d="${d}" fill="${c.scarf}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>` + dotsOn([[rx * 0.7, -ry * 0.62], [rx * 0.4, -ry * 0.86], [rx * 0.05, -ry * 1.0], [-rx * 0.3, -ry * 1.0], [-rx * 0.62, -ry * 0.86]]);
    } else {
      const out = capOn(rx, ry, 6.4, 1.6);
      s += `<path d="${spath(out)} L${f2(rx * 0.7)},8 Q0,9.4 ${f2(-rx * 0.7)},8 Z" fill="${c.scarf}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
      s += `<path d="M${f2(-rx * 0.5)},${f2(-ry * 0.5)} Q0,${f2(-ry * 0.2)} ${f2(rx * 0.5)},${f2(-ry * 0.5)}" fill="none" stroke="${c.scarfS}" stroke-width="1.2" opacity="0.7"/>`;   // the bun bump under the scarf
      s += dotsOn([[-6, -8], [0, -9.5], [6, -8], [-8, -2], [8, -2], [-4, -3], [4, -3], [0, 3]]);
      s += `<ellipse cx="0" cy="9" rx="2.5" ry="2.2" fill="${c.scarf}" stroke="${INK}" stroke-width="${IW + 0.2}"/>`;
      for (const dx of [-1.1, 1.1]) s += `<path d="M${f2(dx * 0.6)},9.5 q${f2(dx * 1.2)},3 ${f2(dx * 1.8)},8 q1.6,-0.6 2.2,-0.2 q-0.6,-4 -0.4,-7.6 Z" fill="${c.scarf}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round" transform="translate(${f2(dx * 0.6)},0)"/>`;
    }
    return s;
  },
};
const MP = {};
// Mama holds the sets lib's real pot / ladle / bowl: the pot stands ON the table (h 75), the hands are aimed at the props in screen cm from the hip
const potX = (ctx) => ctx.hipC[0] + 24;
Object.assign(MP, {
  stand: () => ({ view: 0, hands: "mitten" }),
  "pot-bang": (st, t) => { const d = st.potBang ?? 0, hx = (a) => a.hipC[0] + 24; return { view: 40, hip: [0, 82 - 1.5 * d, 0], lean: 3, hands: "mitten", expr: "M-tired", head: { tilt: 0 }, face: { lookY: -0.8 }, strand: 30, blow: st.blow ?? 0,
    armsFn: (g, a) => ({ L: { s2: [hx(a) - 17, -100 + 3 * d], hand: "H2", ang: 0, thumb: -1, holds: true, pole: [0.6, -0.8, -0.2] }, R: { s2: [hx(a) + 17, -100 + 3 * d], hand: "H2", ang: 0, thumb: 1, holds: true, pole: [-0.6, -0.8, -0.2] } }),
    props: (ctx) => [{ type: "pot", at: [potX(ctx), -75], st: { steam: 1, t: ctx.t } }],
    legs: { L: { ank: [6, 4, 0], pole: [0, 0.1, 1] }, R: { ank: [-6, 4, 0], pole: [0, 0.1, 1] } }, shrug: d * -1.5 }; },
  ladling: (st, t) => { const l = st.ladle ?? 0.3, w = st.weight ?? 1, hx = (a) => a.hipC[0] + 28; return { view: 40, hip: [4 * w, 82, 0], roll: -3 * w, lean: 2, hands: "mitten", expr: "M-tired", face: { lookY: -0.8 }, strand: 20,
    armsFn: (g, a) => ({ L: { s2: [hx(a) + 4 + 17, -100], hand: "H2", ang: 0, thumb: -1, holds: true, pole: [0.9, -0.2, -0.6] }, R: { s2: [hx(a) + 7 + 3 * l - 12.6, -116 + 2 * Math.sin(l * 3)], hand: "H2", ang: -35, thumb: 1, holds: true, pole: [-0.5, -0.8, -0.2] } }),
    props: (ctx) => [{ type: "pot", at: [potX(ctx) + 4, -75], st: { steam: 1, t: ctx.t } }, { type: "ladle", at: [potX(ctx) + 7 + 3 * l, -98 + 2 * Math.sin(l * 3)], st: { rot: -35 }, clip: [potX(ctx) + 4 - 17, potX(ctx) + 4 + 17, -101] }],
    legs: { L: { ank: [8 * w + 4, 4, 0], pole: [0, 0.1, 1] }, R: { ank: [-6, 4, 6], toe: [-6, 1.4, 14], pole: [0, 0.4, 1] } } }; },
  // FIX 27 (Sol r1): "ladle-scoop" = ladling (st.m 0: the ladle in the pot, st.ladle stirs) eased into ladle-point (st.m 1, point .55, drop .55); the pot is her prop here, no pose swap
  "ladle-scoop": (st, t) => { const m = st.m ?? 0, l = st.ladle ?? 0.3, hx = (a) => a.hipC[0] + 28, mm = (a, b) => lerp(a, b, m);
    return { view: 40, hip: [4, 82, 0], roll: -3 * (1 - m), lean: mm(2, 10), hands: "mitten", expr: m > 0.5 ? "M-strict" : "M-tired", face: { lookY: mm(-0.8, 0) }, head: { nod: mm(0, 8) }, strand: mm(20, 10),
    armsFn: (g, a) => ({ L: { s2: [mm(hx(a) + 21, a.hipC[0] + 15.7), mm(-100, -98)], hand: "H2", ang: mm(0, 90), thumb: -1, holds: true, pole: [0.9, mm(-0.2, -0.2), mm(-0.6, -0.6)] }, R: { s2: [mm(hx(a) + 7 + 3 * l - 12.6, a.hipC[0] + 12.1), mm(-116 + 2 * Math.sin(l * 3), -93)], hand: "H2", ang: mm(-35, 21), thumb: 1, holds: true, pole: [mm(-0.5, -0.7), -0.8, -0.2] } }),
    props: (ctx) => { const a = ctx.arms.R, u = unit2(a.pts[2], a.pts[3]), th = Math.atan2(-u[0], u[1]) / D;
      return [{ type: "pot", at: [potX(ctx) + 4, -75], st: { steam: 1, t: ctx.t } }, { type: "ladle", at: [mm(potX(ctx) + 7 + 3 * l, a.pts[3][0] + u[0] * 30), mm(-98 + 2 * Math.sin(l * 3), a.pts[3][1] + u[1] * 30)], rot: undefined, st: { rot: mm(-35, th) }, clip: [potX(ctx) + 4 - 17, potX(ctx) + 4 + 17, -99.5] }]; },
    legs: { L: { ank: [6, 4, 0], pole: [0, 0.1, 1] }, R: { ank: [-6, 4, 6], toe: [-6, 1.4, 14], pole: [0, 0.4, 1] } } }; },
  // 6c: the arm three-quarters out toward Sepp (elbow about 150 deg), the ladle's bowl at its far end, pointing; the left hand on the apron
  "ladle-point": (st, t) => { const pt = st.point ?? 1, dp = st.pointDrop ?? 0; return { view: 40, lean: 10, hip: [0, 82, 0], hands: "mitten", expr: "M-strict", head: { nod: 8 }, strand: 10,
    arms: { R: { wr: [-9.5, lerp(100, 116, pt) - dp * 24, 6 + 44 * pt], hand: "H2", ang: lerp(10, 80, pt) - dp * 50, thumb: 1, holds: true, pole: [-0.7, -0.7, -0.2] }, L: { wr: [18, 98, 3], hand: "H2", ang: 90, thumb: -1, pole: [0.9, -0.2, -0.6] } },
    props: (ctx) => { const a = ctx.arms.R, u = unit2(a.pts[2], a.pts[3]), th = Math.atan2(-u[0], u[1]) / D; return [{ type: "ladle", at: [a.pts[3][0] + u[0] * 30, a.pts[3][1] + u[1] * 30], st: { rot: th } }]; },
    legs: { L: { ank: [6, 4, 0], pole: [0, 0.1, 1] }, R: { ank: [-6, 4, 7], pole: [0, 0.1, 1] } } }; },
  // 8: hands H5 UNDER the bowl, thumbs on the rim, the bowl set down on the outer sill
  // FIX 9 (Sol r1): st.rel 0..1 = the hands open and lift off the rim (0.2 s), st.up 0..1 = she straightens and the arms come down (0.4 s); the bowl (prop) never moves after sb = 1
  "set-bowl": (st, t) => { const sb = st.setBowl ?? 0, rel = st.rel ?? 0, up = st.up ?? 0, bx = (a) => a.hipC[0] + 30 + 14 * sb, by = 92 + (1 - sb) * 5, hy = (a, x0, y0, x1, y1) => [lerp(x0, x1, up), lerp(y0, y1, up)];
    // SOL2 NEW 8: carry pose: the L palm (H4, fingers pointing in) lies FLAT under the bowl's base, the R hand (H5) on its side with the thumb over the rim; the palm slides out as the base touches the ledge (sb 0.9-1)
    const po = (() => { const u = clamp((sb - 0.9) / 0.1); return u * u * (3 - 2 * u); })(), handR = up > 0.5 ? "H1" : rel > 0.02 ? "H8" : "H5", handL = up > 0.5 ? "H1" : rel > 0.02 ? "H8" : (po > 0.02 ? "H4" : "H4");
    return { view: 38, lean: 4 + 18 * sb * (1 - 0.85 * up), hip: [0, 82, 0], hands: "mitten", expr: sb > 0.7 ? "M-shiver" : "M-careful", head: {}, shrug: st.shiver ?? 0 ? 3 : 0,
    armsFn: (g, a) => ({ L: { s2: hy(a, bx(a) + 7.5 + 3 * rel + 12 * po, -(by - 5.8) + 2 * po - 4 * rel, a.hipC[0] + 9, -76), hand: handL, thumb: -1, ang: lerp(-90, -10, rel * 0.5 + up * 0.5), shove: -2.2 * (1 - up), holds: true, pole: [0.8, -0.5, -0.2] }, R: { s2: hy(a, bx(a) - 9.9 - 3 * rel, -(by - 1.96) - 4 * rel, a.hipC[0] - 7, -76), hand: handR, thumb: 1, ang: lerp(128, 10, rel * 0.5 + up * 0.5), shove: -2.2 * (1 - up), holds: true, pole: [-0.8, -0.5, -0.2] } }),
    props: (ctx) => [{ type: "bowl", at: [ctx.hipC[0] + 30 + 14 * sb, -by], st: { state: "full" } }],
    legs: { L: { ank: [6, 4, 0], pole: [0, 0.1, 1] }, R: { ank: [-6, 4, 6], pole: [0, 0.1, 1] } } }; },
});
function surfPanel(B, h0, h1, xw, grow = 0.3, N = 7) {
  const L = [], R = [];
  for (let i = 0; i <= N; i++) { const h = lerp(h0, h1, i / N), a = B.sec(h)[0], al = Math.asin(Math.min(0.98, xw / a)) / D; L.push([B.X(h, -al, grow), -h]); R.push([B.X(h, al, grow), -h]); }
  return [...L, ...R.reverse()];
}
const MAMA = {
  name: "mama", hipH: 82, collarH: 132, neckLen: 5, shX: 12.2, shY: 128.6, up: 27, fo: 27, handW: 9, hipX: 6, ankH: 4, thigh: 40, shin: 38, shadowW: 27, breatheT: 4, breathCm: 0.8, handStyle: "mitten", hangX: 2.5,
  neck: [3.1, 3.6], head: { rx: 10.5, ry: 13.5, chin: 1.05, ew: 2.6, eh: 2.1, sep: 4.4, ey: -1.5, browGap: 1.4, browW: 0.9, mouthY: 6.9, earH: 3.4, noseOut: 1.8, noseL: 3.2, underEye: true, roundChin: true, browLen: 0, blush: { rx: 2.4, ry: 1.5, op: 0.45 }, freckles: false },
  keys: [[132.5, 3.7, 3.6, 0.3], [131, 9, 5, 0.3], [128.6, 15, 6.6, 0.3], [124, 13.6, 7.4, 1], [116, 13.2, 8.4, 1.8], [108, 11.8, 7.6, 0.8], [100, 12.8, 8.4, 0.5], [92, 14.6, 9.6, 0], [60, 21.5, 13, -1.5], [30, 26, 15.5, -2.5], [12, 29, 17.5, -3], [6, 29.3, 17.6, -3]],
  col: MCOL, poses: MP, hair: MAMA_HAIR,
  adj(h, r, o) { const w = clamp((h - 104) / 8) * clamp((130 - h) / 8); return [r[0], r[1] + o.amt * 0.5 * w, r[2] + o.amt * 0.5 * w]; },
  faceBag(st, P, t) { const F = bagOf(MEXPR, st, P, { lidTop: 0.25 }); const ti = st.tired ?? 0; if (ti) F.open = Math.min(F.open, 1 - ti * 0.4); if (st.stern) { F.lift -= 0.5 * st.stern; F.inGap += 0.7 * st.stern; } if (st.shiver) { F.open = Math.min(F.open, 0.4); } return F; },
  torso(ctx) {
    const { B, c, P, st } = ctx, hem = 12; let s = "";
    s += torsoSvg(B, 132.5, hem, { f: c.green, s: c.greenS }, ctx, { dip: 1.6 }).svg;
    // the blouse yoke at the shoulders (cream) with two bodice straps and the 12 x 6 neckline panel
    const top = B.outline(132.5, 124.6, null); s += shape(spath(top, true), c.blouse, { w: IW + 0.1 });
    const bp = B.panel(125.4, 100, -60, 60, { grow: 0.1 }); // bodice, fitted, over the blouse
    if (bp) { s += shape(spath(B.outline(125.4, 100, null), true), c.green, { w: IW + 0.1 }); }
    for (const sg of [-1, 1]) { const st2 = B.panel(131, 125.4, sg * 28, sg * 52, { grow: 0.25 }); if (st2) s += shape(spath(st2, true), c.green, { w: IW }); }
    const np = B.hline(125.4, -26, 26, { grow: 0.3 }); if (np) s += line(lin(np), INK, IW);
    const gl = B.hline(128.4, -20, 20, { grow: 0.35, curve: (u) => 0.6 * Math.sin(u * Math.PI * 3) }); if (gl) s += line(spath(gl), c.blouseS, IW - 0.1);   // one gather line
    // centre seam on the back, skirt folds
    const cs2 = B.vline(125, 100, 180, 0.2, 5); if (cs2) s += line(lin(cs2), c.greenS, IW + 0.1);
    for (const a of [-58, -30, -8, 14, 38, 62, 150, 175, -150]) { if (Math.cos((a + B.phi) * D) < 0.45) continue; const l = B.vline(98, 14, a, 0.3, 6); if (l) s += line(spath(l), c.greenS, IW, 'opacity="0.7"'); }
    // apron: a 30 wide panel from a 3 cm waistband to h 24, blue print with offset rows of white dots
    if (Math.cos(B.phi * D) > -0.25) {
      const ap = surfPanel(B, 100, 24, 15, 0.45, 9); s += shape(spath(ap, true), c.apron, { w: IW + 0.2 });
      const sd = ctx.sh, shp = surfPanel(B, 100, 24, 15, 0.45, 9);
      const wb = surfPanel(B, 100, 97, 15.3, 0.5, 2); s += shape(spath(wb, true), c.apronS, { w: IW });
      for (let r = 0; r < 14; r++) { const h = 94 - r * 5; for (let j = -3; j <= 3; j++) { const sx = j * 5 + (r % 2) * 2.5; if (Math.abs(sx) > 13.2) continue; const a = B.sec(h)[0], al = Math.asin(Math.min(0.98, sx / a)) / D, fold = 0.6 * Math.sin(sx * 0.45 + r * 0.9), vv = Math.cos((al + B.phi) * D); if (vv < 0.25) continue; s += `<ellipse cx="${f2(B.X(h + fold, al, 0.5))}" cy="${f2(-(h + fold))}" rx="${f2(0.5 * Math.max(0.35, vv))}" ry="0.5" fill="${c.apronDot}"/>`; } }
      // the floury handprint at her right hip
      const hp0 = [B.X(88, -34, 0.55), -88], vv = Math.cos((-34 + B.phi) * D);
      if (vv > 0.3) s += `<g transform="translate(${f2(hp0[0])},${f2(hp0[1])}) scale(${f2(Math.max(0.4, vv))},1) rotate(-10)" opacity="0.8"><ellipse cx="0" cy="0" rx="2.4" ry="2.6" fill="${c.flour}"/>${[-2.4, -0.8, 0.8, 2.4].map((x, i) => `<ellipse cx="${x}" cy="${-3.8 - (i === 1 || i === 2 ? 0.8 : 0)}" rx="0.7" ry="1.4" fill="${c.flour}"/>`).join("")}<ellipse cx="-3.2" cy="-0.5" rx="0.7" ry="1.3" fill="${c.flour}" transform="rotate(-40 -3.2 -0.5)"/></g>`;
    }
    return s;
  },
  overBody(ctx) {
    const { B, c } = ctx; let s = "";
    s += `<path d="${bandPath(B, 132.5, 130.6, 4.5, 4.3)}" fill="${c.blouse}" stroke="${INK}" stroke-width="${IW + 0.2}" stroke-linejoin="round"/>`;
    // the dish towel on her left shoulder: hangs 20 down the front, two red stripes at its end
    const tw = ctx.st.towelOff ? null : B.panel(129.5, 109.4, 18, 72, { grow: 0.9 });   // 9 wide over the shoulder, not a strap
    if (tw) { s += shape(spath(tw, true), c.blouse, { w: IW + 0.2 }); for (const h of [111.6, 110.2]) { const l = B.hline(h, 45, 65, { grow: 0.95 }); if (l) s += line(lin(l), c.stripe, 0.8); } }
    return s;
  },
  arm(ctx, a, side) {
    const { c, sh, moon, st, P } = ctx, [p0, S, E, W] = a.pts, bl = { f: c.blouse, s: c.blouseS }, skin = { f: c.skin, s: c.skinS };
    const R = mid2(S, E, 0.9), u = unit2(S, E), nx = -u[1], ny = u[0];
    let s = limbSvg([R, E, W], [3.8, 3.3, 2.9], skin, sh, { rim: moon });   // bare strong forearm
    s += limbSvg([p0, S, R], [3.2, 5.2, 4.9], bl, sh, { rim: moon });
    for (const q of [0, 1.1, 2.2]) { const m = [R[0] - u[0] * q * 0.9, R[1] - u[1] * q * 0.9]; s += line(`M${f2(m[0] - nx * 5.0)},${f2(m[1] - ny * 5.0)} Q${f2(m[0] + u[0] * 0.6)},${f2(m[1] + u[1] * 0.6)} ${f2(m[0] + nx * 5.0)},${f2(m[1] + ny * 5.0)}`, c.blouseS, IW + 0.1); }
    return s;
  },
  leg(ctx, J, side) {
    const { c, sh, moon } = ctx, [hp, kn, an] = J.p, bt = { f: c.boots, s: c.bootsS };
    let s = limbSvg([J.tp, an], [3.4, 3.6], bt, sh, { rim: false });
    s += limbSvg([an, mid2(an, kn, 0.4)], [3.6, 3.4], bt, sh, {});
    s += `<path d="M${f2(J.tp[0] - 2.2)},${f2(J.tp[1] - 1.4)} q2.2,-1 4.4,0" stroke="${c.bootsS}" stroke-width="0.6" fill="none"/>`;
    return s;
  },
};
export function mama(st = {}, t = 0) { return figure(MAMA, { x: 0, y: 0, k: 8, ...st }, t); }

// ---------------------------------------------------------------- sheet helpers (stand-in props for design sheets only; the real props belong to the sets lib)
// place(st, inner): the same placement group the rigs use.   standIns(who, pose, view): grey boxes in rig cm for the contact of a pose
export const place = (st, inner) => `<g transform="translate(${f2(st.x)},${f2(st.y)}) scale(${f2((st.flip < 0 ? -1 : 1) * (st.k ?? 8))},${f2(st.k ?? 8)})">${inner}</g>`;
function prism(phi, [x0, x1], [y0, y1], [z0, z1], fill = "#5d5a66", op = 0.7) {
  const cs = Math.cos(phi * D), sn = Math.sin(phi * D), pts = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x * cs + z * sn, -y]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const h = lo.slice(0, -1).concat(up.slice(0, -1));
  return `<path d="${lin(h, true)}" fill="${fill}" opacity="${op}" stroke="#2a2630" stroke-width="0.5" stroke-linejoin="round"/>`;
}
const bowlAt = (phi, x, y, z, r = 9) => prism(phi, [x - r, x + r], [y - 6, y], [z - r, z + r], "#8a7a6a", 0.85);
export function standIns(who, pose, phi) {
  const bench = prism(phi, [-34, 34], [38.5, 42.5], [-14, 10]), table = prism(phi, [-48, 48], [70, 73], [22, 76]), sill = (y) => prism(phi, [-34, 34], [y - 5, y], [8, 56]);
  const seated = ["seated-supper", "the-stare", "supper-slump", "fish-poke", "morning", "bowl-push"];
  if (seated.includes(pose)) return bench + table + (pose === "the-stare" || pose === "seated-supper" ? bowlAt(phi, 0, 73, 40) : bowlAt(phi, 0, 73, 40 + (pose === "bowl-push" ? 12 : 0), 8));
  if (who === "leni" && pose === "at-door") return prism(phi, [-13, -4], [0, 196], [32, 40], "#6a5a46", 0.75);
  if (who === "leni" && pose === "window-reach") return sill(86) + bowlAt(phi, 0, 94, 76, 8.5);
  if (who === "leni" && (pose === "turn")) return bowlAt(phi, 0, 97, 22, 9);
  if (who === "leni" && (pose === "bowl-up" || pose === "the-wait")) return pose === "the-wait" ? bowlAt(phi, 0, 150, 32, 9) : bowlAt(phi, 0, 150, 32, 9);
  if (who === "sepp" && pose === "stool-tiptoe") return prism(phi, [-15, 15], [0, 40], [-15, 15], "#6a5a46", 0.8);
  if (who === "mama" && pose === "pot-bang") return prism(phi, [-13, 13], [76, 100], [18, 38], "#4a4a52", 0.85);
  if (who === "mama" && pose === "ladling") return bowlAt(phi, -10, 74, 34, 8);
  if (who === "mama" && pose === "ladle-point") return "";
  if (who === "mama" && pose === "set-bowl") return sill(90) + bowlAt(phi, 0, 100, 36, 8);
  return "";
}

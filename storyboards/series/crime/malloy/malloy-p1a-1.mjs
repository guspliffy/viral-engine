// Iron Mike Malloy board, slice p1a-1: S01-S03 (0.00-5.70 s at 1x). Builder p1a-1, 4 Dec 2026. Spec: SHOT-SPEC-P1.md S01-S03.
// S01 + S02 = ONE take: local wrapper over the lib's b1Layers(t) (Sol flat layers) with a push + pan + pour lift of its own.
// Captions (no CAP lines in S01-S10): director default y 420, splits from BOARD-FINDINGS.
import { b1Layers, S as SOL, FOCUS, barSet } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as O from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, layer, project } from "../../../../tools/svg2d/lib/kit.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { proj } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const n = (v) => Math.round(v * 100) / 100;
const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const kf = (k, v) => { if (v <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (v <= k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * (v - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[k.length - 1][1]; };
const cap = (ph) => ({ x: 540, y: 220, width: 940, ph });   // B6 #4: y 220 = above the card players' faces and Mike's eyes through the whole push

// ---- S01 + S02: one continuous take. Lib push keys (frames) [[0,0],[36,.038],[84,.075]] played to frame 54 = 0.0519 at 1.80 s.
const G = [535, 960];                        // aim: just left of the glass centre (597, 960) so the nose (410, 846) stays in frame for the sniff
const C0 = [540 / SOL, 960 / SOL];           // screen centre in Sol space
const PUSH_END = 3.5;                        // k at 3.50 s: glass (160 Sol px) = 1/3 of the 1672 px frame height (needs k 3.48)
const pushAt = (t) => t < 1.8 ? kf([[0, 0], [36, 0.038], [84, 0.075]], t * 30) : 0.0519;
function take(t, x) {
  const k1 = 1 / (1 - pushAt(t));
  const k = t < 1.8 ? k1 : k1 + (PUSH_END - k1) * ((t - 1.8) / 1.7) ** 2;   // ease-in (spec)
  const w = t < 1.8 ? 0 : ramp(t, 1.8, 3.5);                                     // aim blends to the glass centre
  const gx = FOCUS[0] + k * (G[0] - FOCUS[0]), gy = FOCUS[1] + k * (G[1] - FOCUS[1]);
  const D = [w * (C0[0] - gx), w * (C0[1] - gy)];
  const L = Object.fromEntries(b1Layers(t).map((l) => [l.id, l.svg]));
  // B6 #3: the lib draws the chin spill (puddle + green haze, group with an opacity) at x 498 under Mike's mouth; move it +99 to sit under the glass (cx 597) that takes the pour
  L["b1-glass"] = L["b1-glass"].replace(/<g opacity="/, '<g transform="translate(99 0)" opacity="');
  // Mike's bubble phase shifted so one bubble swells and pops at 3.20 (lib loop pops at frame 39 of 48)
  const M = b1Layers(t + 39 / 30).find((l) => l.id === "b1-mike").svg;
  // Tony's can + stream: the stream retracts along its own path into the can 2.30-2.55 (dash length 1 -> 0; B6 #5: no stub left), the arm lifts out the top right 2.40-2.90
  const lift = ramp(t, 2.4, 2.9), Lr = t >= 2.3 ? 1 - ramp(t, 2.3, 2.55) : 1;
  const drip = t > 2.4 && t < 2.62 ? `<ellipse cx="612" cy="${n(930 + (t - 2.4) * 120)}" rx="${n(7 * (1 - (t - 2.4) / 0.3))}" ry="${n(10 * (1 - (t - 2.4) / 0.3))}" fill="#B9EA7F" stroke="#2B1B16" stroke-width="2"/>` : "";
  let P = L["b1-pour"];
  if (Lr < 1) P = Lr < 0.03 ? P.replace(/<path d="[^"]*" pathLength="1"[^>]*stroke-dasharray="1 2"[^>]*\/>/g, "") : P.replaceAll('stroke-dasharray="1 2"', `stroke-dasharray="${n(Lr)} 2"`);
  // sniff 2.80-3.10: nose 1.0 -> 1.12 -> 1.0 (a copy of the lib's tomato nose scaled about its centre; lib has no nose twitch)
  const sn = t > 2.8 && t < 3.1 ? 1 + 0.12 * Math.sin((t - 2.8) / 0.3 * Math.PI) : 1;
  const nose = sn > 1.002 ? `<g transform="rotate(-12 410 846)"><ellipse cx="410" cy="846" rx="${n(56 * sn)}" ry="${n(50 * sn)}" fill="#CA503F" stroke="#2B1B16" stroke-width="5.2"/><ellipse cx="${n(398 - 4 * (sn - 1))}" cy="831" rx="${n(22 * sn)}" ry="${n(11 * sn)}" fill="#E3706A" transform="rotate(-14 398 831)"/></g>` : "";
  const pour = `<g transform="translate(${n(260 * lift)} ${n(-620 * lift)})">${P}</g>` + drip;
  const body = ["b1-wall", "b1-fixtures", "b1-stove", "b1-flakes", "b1-table", "b1-stools", "b1-bar"].map((i) => `<g id="${i}">${L[i]}</g>`).join("")
    + `<g id="b1-mike">${M}${nose}</g><g id="b1-glass">${L["b1-glass"]}</g>` + pour;
  return `<g transform="scale(${SOL})"><g transform="translate(${n(D[0])} ${n(D[1])}) translate(${FOCUS[0]} ${FOCUS[1]}) scale(${n(k * 1000) / 1000}) translate(${-FOCUS[0]} ${-FOCUS[1]})">${body}</g></g>`;
}

// ---- S03: OTS from the card table. Camera A4 (eye z 6.2 already in the lib), dolly 0 -> 0.08 of d0 toward Mike (O.dolly keeps the lens, loses TONE -> exposure 1.35).
// Spec px win: Mike head ~110 px at (560, 880), Tony (430, 840) are drawn at those px (+ the set's own dolly drift of their world anchors);
// Red, Undertaker and the Fruit Man hand are screen-space foreground overlays after the set (dark rim shapes, lost profiles).
const MIKE_Y = 1160, WS = 1.3, WC = [540, 1000];
const MIKE = mikeCh("A"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh();
const ink = "#1C1210";
// dark silhouette: the figure through a brightness filter (near-black, lamp rim stays from the warm gradient on top)
const dark = (id, svg, k = 0.34) => `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${k} 0 0 0 0.01  0 ${k} 0 0 0.008  0 0 ${k} 0 0.008  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${svg}</g>`;
const litEdge = (id, fig, x0, x1) => `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x1}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-200" y="0" width="1500" height="2000"><rect x="-200" y="0" width="1500" height="2000" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)" opacity="0.9">${dark(id + "f", fig, 0.85)}</g>`;
const rim = (x, y, rx, ry, op, col = "#F2B45A") => `<defs><radialGradient id="rim${Math.round(x)}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rim${Math.round(x)})" style="mix-blend-mode:screen"/>`;
const cards = (x, y, sc, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${n(sc)})">${R.propCards({ n: 4, spread: 18 })}</g>`;
function s03(u, x) {
  const t = x.t, f = 0.08 * E(u / 2.2), K0 = camFor("A4"), K = O.dolly(K0, f, K0.T || [1.9, 1.2, 2.1]);
  const MW = [1.35, 0.9, 2.15], TW = [0.7, 1.0, 0.7];
  const dr = (W) => { const a = proj(K0, W), b = proj(K, W); return [b[0] - a[0], b[1] - a[1]]; };
  const dm = dr(MW), dt = dr(TW);
  const slump = (() => { const p = sitToStand(2, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, MIKE.prop); return layer(p, { pitch: 40, bend: 15, head: { nod: -40, tilt: 15, yaw: 0 } }, 1); })();
  const mpose = { ...slump, expr: { s: "sleep", bar: true, a: 0.5, bubble: 0.5 + 0.5 * Math.sin(t * 2.0) } };
  const km = 90, kt = 95;
  // fix B6 #2: Mike sits ON the near stool (world x 1.35: screen 646, seat y 1062 in the A4 projection, mirrored camera), not beside it
  const mikeA = { at: [1.35, 0, 2.15], bias: -0.05, draw: () => `<g>${drawFigure(MIKE, mpose, { x: 646 + dm[0], y: MIKE_Y + dm[1], k: km, yaw: 20, owner: "p1m3" })}</g>` };
  const tpose = { ...stand(t, { contra: 1 }, TONY.prop), expr: "scheme" };
  const tonyA = { at: [0.7, 0, 0.7], draw: () => `<g>${drawFigure(TONY, tpose, { x: 430 + dt[0], y: 840 + dt[1] + 2.95 * kt, k: kt, yaw: 30, owner: "p1t3" })}<g transform="translate(${n(490 + dt[0])} ${n(985 + dt[1])}) rotate(35) scale(0.36)">${R.propAntifreezeCan({})}</g></g>` };
  // fix B6 #1: the whole set is pushed in 1.3x about (540,1000) = less ceiling, Tony + can + Mike bigger
  let svg = `<g transform="translate(${WC[0]} ${WC[1]}) scale(${WS}) translate(${-WC[0]} ${-WC[1]})">${barSet(K, x.t, { light: "N", exposure: 1.35, actors: [mikeA, tonyA] })}</g>`;
  // foreground. Red (frame left, lost profile facing right): head 330 px at (110, 1010), shoulder below, clipped at the table edge y 1500
  const lower = E((t - 3.8) / 0.4), look = 0.2 * E((t - 5.1) / 0.3);
  const rp = { ...stand(t, { contra: 0 }, RED.prop), expr: { s: "cold", look: [0.6, 0.1], a: 1 - look } };
  svg += `<clipPath id="p1cr"><rect x="0" y="700" width="400" height="800"/></clipPath><g clip-path="url(#p1cr)">${(() => { const fg = drawFigure(RED, rp, { x: 150, y: 1985, k: 250, yaw: 70, owner: "p1r3" }); return dark("p1dr", fg, 0.5) + litEdge("p1lr", fg, 40, 260); })()}</g>`;
  // Undertaker (frame right): tall hat + shoulder, lost profile to 3/4 back, facing left; smile 4.70-5.20 (mouth corner + cheek line)
  const up = { ...stand(t, { contra: 0 }, UT.prop), expr: { s: "lit", a: E((t - 4.7) / 0.5) } };
  svg += `<clipPath id="p1cu"><rect x="650" y="600" width="430" height="900"/></clipPath><g clip-path="url(#p1cu)">${(() => { const fg = drawFigure(UT, up, { x: 945, y: 1871, k: 230, yaw: -72, owner: "p1u3" }); return dark("p1du", fg, 0.5) + litEdge("p1lu", fg, 1040, 820); })()}</g>`;
  // card fans lowering onto the felt 3.80-4.20 (Red + Undertaker, near the table edge), Fruit Man's hand + apple low right (still)
  const cy = 1330 + 90 * lower;
  svg += cards(330, cy, 0.9, -8 + 8 * lower) + mitten({ x: 340, y: cy + 30, scale: 0.34, pose: "hold", skin: "#3A2620", line: ink, w: 5 });
  svg += cards(770, cy, 0.9, 8 - 8 * lower) + mitten({ x: 780, y: cy + 30, scale: 0.34, pose: "hold", skin: "#3A2620", line: ink, w: 5, flip: true });
  svg += `<g transform="translate(910 1560) scale(1.3)">${R.propApple({})}</g>` + mitten({ x: 940, y: 1590, scale: 0.4, pose: "grip", skin: "#3A2620", line: ink, w: 5 });
  // felt + table edge: near-black band under the foreground (y 1500+)
  svg += `<defs><linearGradient id="p1fe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101A12" stop-opacity="0"/><stop offset="0.25" stop-color="#101A12" stop-opacity="0.9"/><stop offset="1" stop-color="#070A07"/></linearGradient></defs><rect x="0" y="1560" width="1080" height="360" fill="url(#p1fe)"/>`;
  x.K.face(560, 880, 60);
  return svg;
}

export const shots = [
  { id: "01", at: 0.0, end: 1.8, cap: cap("Never trust|a free drink."), fn: (u, x) => take(x.t, x) },
  { id: "02", at: 1.8, end: 3.5, cap: cap("That's antifreeze.|Mike Malloy's friends want him dead."), fn: (u, x) => take(x.t, x) },
  { id: "03", at: 3.5, end: 5.7, fn: s03 },
];

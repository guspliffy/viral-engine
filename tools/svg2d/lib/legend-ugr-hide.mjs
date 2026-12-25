// "Who is crying?" (The Unquiet Grave, redo), THE LONGER FILM (25 Dec 2026): UNDER THE TABLE, pictures 30 to 37. Opus 5.6. Story = videos/folklore-legend/unquiet-grave-redo/longer/STORY-v10.md.
// ============================== USAGE ==============================
//   HIDE[shot](t, x) -> svg body, the same kit x as in legend-ugr-scenes.mjs (which calls it and lends its people functions: only used at draw time, so the import circle is harmless)
//   under(t, { feet, cloth, dy, z, at }) -> svg: the room as it is seen from under the kitchen table by moonlight: the table's underside, the far cloth with its hem, the floor behind it, two legs.
//        feet = { x (heel of the front foot, px), ph (steps), hair 0..1 } Rose's bare feet behind the hem, going left     cloth 0..1 = the right half of the far cloth is torn up
//   Rose stage 3 from here on. Tom sits left behind Nell, Rose comes from the right, as in 14. Night: UH.dimPeople first.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import * as UH from "./legend-ug-home.mjs";
import * as K from "./legend-ugr-kit.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import * as CU from "./folklore/cast/ug-closeups.mjs";
import { handAt } from "./folklore/cast/ug-hands.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { nellHead } from "./folklore/cast/ug-heads.mjs";
import * as SC from "./legend-ugr-scenes.mjs";
const { M, E, clamp, lerp, hash, mix } = UG, { tom, rose, lit, all, cam, r1, ease, lin, seg, go, tk, ex, slow, curve } = K;
const COLD = { dir: 1, sh: 12, col: E.moonRim, rim: 0.8, amt: 0.35 };
const P = (d, c, w = 0, o = 1) => `<path d="${d}" fill="${c}"${w ? ` stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"` : ""}${o < 1 ? ` opacity="${o}"` : ""}/>`;
const L = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;

// ============================================================ THE SET
const HEM = 850, FAR = 1150, N = (c, u = 0.45) => mix(c, M.night, u);
function foot(x, y, F, tilt = 0) {      // a bare clay foot from the side, toes to the left. x, y = the heel on the floor, F = its length
  const q = (a) => a.map(([u, v, c]) => [u * F, v * F, ...(c ? [1] : [])]);
  const d = curve(q([[0.03, -2.6], [0.0, -0.75], [0.09, -0.24], [0.07, -0.02], [-0.25, 0.0], [-0.5, -0.05], [-0.8, 0.01], [-1.0, -0.01], [-1.06, -0.1], [-0.92, -0.19], [-0.62, -0.27], [-0.36, -0.5], [-0.27, -0.85], [-0.27, -2.6]]));
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(tilt)})">` + P(d, M.clay, 7) + P(curve(q([[-0.02, -2.6], [-0.05, -0.8], [0.02, -0.2], [-0.3, -0.06], [-0.9, -0.03], [-0.3, 0.02], [0.1, 0.0], [0.12, -0.8], [0.06, -2.6]])), M.clayS, 0, 0.8)
    + [[-1.0, -0.09], [-0.9, -0.12], [-0.8, -0.14]].map(([a, b], i) => L(`M${r1((a + 0.03) * F)} ${r1((b + 0.0) * F)}q${r1(0.05 * F)} ${r1(0.03 * F)} ${r1(0.09 * F)} ${r1(0.06 * F)}`, E.ink, 4)).join("") + P(`M${r1(-1.07 * F)} ${r1(-0.1 * F)}q${r1(-0.05 * F)} ${r1(0.03 * F)} ${r1(-0.03 * F)} ${r1(0.08 * F)}l${r1(0.06 * F)} ${r1(-0.03 * F)}Z`, M.clayD, 3) + RC.hole(-0.12 * F, -0.62 * F, 0.075 * F, { k: 420, seed: 8, squash: 0.9 }) + L(`M${r1(-0.2 * F)} ${r1(-1.1 * F)}l${r1(0.05 * F)} ${r1(0.14 * F)}l${r1(-0.03 * F)} ${r1(0.1 * F)}`, M.clayD, 4) + "</g>";
}
export function feet({ x, ph, hair = 1 }, t) {      // the two feet of a slow walk to the left; ph = steps; the hair drags behind them
  const F = 205, step = 190, y = 1085, one = (o) => { const p = ph + o, n = Math.floor(p / 2), u = p / 2 - n, sw = clamp((u - 0.5) / 0.5); return { x: x - ((n * 2 + (u < 0.5 ? 0 : 2 * ease(sw))) - ph) * step + (o ? step : 0), y: y - 62 * Math.sin(Math.PI * sw), r: u < 0.5 ? 0 : 16 * Math.sin(Math.PI * sw * 0.9), up: sw }; };
  const a = one(0), b = one(1), sh = (q) => `<ellipse cx="${r1(q.x - 90)}" cy="${y + 6}" rx="130" ry="15" fill="${E.ink}" opacity=".45"/>`;
  const st = [0, 1, 2, 3, 4, 5].map((i) => { const wv = 10 * Math.sin(ph * 2.2 + i * 1.7), X = x + 120 + i * 16, pts = [[X - 30, HEM - 260], [X + 6, HEM + 60], [X + 60 + i * 10, y - 26 + i * 5], [X + 210 + i * 34, y + 2 + (i % 3) * 13 + wv * 0.4], [X + 400 + i * 40, y + 10 + ((i * 2) % 5) * 9 - wv * 0.5], [X + 620 + i * 60, y + 6 + (i % 4) * 14]], w = 34 - i * 3; return [UG.taper(pts, w + 11, 0.9), UG.taper(pts, w, 0.9), UG.taper(pts.map(([p, q]) => [p + 3, q - w * 0.22]), w * 0.3, 0.9), i]; });
  return sh(a) + sh(b) + `<g opacity=".93">${foot(b.x, b.y - 16, F * 0.95, b.r)}</g>` + (hair ? st.map((h) => P(h[0], E.ink)).join("") + st.map((h) => P(h[1], h[3] % 2 ? M.rhair : M.rhairD) + P(h[2], M.rhairL, 0, 0.7)).join("") : "") + foot(a.x, a.y, F, a.r);
}
export function under(t, o = {}) {
  const w = N(M.floorD, 0.5), id = UG.uid("ut"), VP = [540, 760]; let s = `<rect x="-200" y="-300" width="1480" height="2900" fill="${N(M.plasterD, 0.62)}"/>`;
  // beyond the cloth: the foot of the wall, the moonlit floor
  s += P(`M-200 ${HEM + 84}H1280V${HEM + 112}H-200Z`, N(M.beam, 0.5), 5) + `<linearGradient id="${id}" x1="0" y1="${HEM + 100}" x2="0" y2="${FAR + 60}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${mix(N(M.floor, 0.5), "#6f8fe0", 0.2)}"/><stop offset="1" stop-color="${mix(N(M.floor, 0.4), "#86a6f0", 0.5)}"/></linearGradient><rect x="-200" y="${HEM + 112}" width="1480" height="260" fill="url(#${id})"/>`;
  s += Array.from({ length: 17 }, (_, i) => { const a = (i - 8) * 120; return L(`M${r1(540 + a * 0.62)} ${HEM + 112}L${r1(540 + a * 1.02)} ${FAR + 40}`, E.ink, 4, 0.5); }).join("");
  s += `<path d="M560 ${HEM + 112}L980 ${HEM + 112}L1120 ${FAR + 40}L520 ${FAR + 40}Z" fill="#b8d0ff" opacity=".22"/>`;
  if (o.feet) s += lit(feet(o.feet, t), { dir: 1, sh: 7, col: E.moonRim, rim: 0.8, amt: 0.3 });
  // the floor under the table
  s += P(`M-200 ${FAR}H1280V2600H-200Z`, w) + Array.from({ length: 15 }, (_, i) => { const a = (i - 7) * 150; return L(`M${r1(VP[0] + a * 0.95)} ${FAR}L${r1(VP[0] + a * 3.4)} 2600`, E.ink, 6, 0.75) + L(`M${r1(VP[0] + a * 0.95 + 9)} ${FAR}L${r1(VP[0] + a * 3.4 + 22)} 2600`, N(M.floorL, 0.55), 4, 0.35); }).join("") + [1330, 1620, 1990].map((y, i) => L(`M${120 + i * 260} ${y}h${150 + i * 60}M${760 - i * 190} ${y + 90}h170`, E.ink, 5, 0.6)).join("") + `<rect x="-200" y="${FAR - 4}" width="1480" height="70" fill="#9fbcff" opacity=".16"/>` + L(`M-200 ${FAR}H1280`, E.ink, 5, 0.6);
  // far legs
  const leg = (x) => P(`M${x - 36} 300H${x + 36}L${x + 27} ${FAR + 56}H${x - 27}Z`, N(M.tableD, 0.3), 8) + P(`M${x + 8} 300H${x + 32}L${x + 24} ${FAR + 52}H${x + 6}Z`, mix(N(M.tableL, 0.3), "#8fb0ff", 0.35), 0, 0.6) + `<ellipse cx="${x}" cy="${FAR + 58}" rx="70" ry="12" fill="${E.ink}" opacity=".4"/>`;
  // the far cloth: moonlight comes through it from behind
  const up = ease(o.cloth ?? 0), hem = (x) => HEM + (Math.round((x + 200) / 95) % 2 ? 14 : -10) + 5 * slow(t, 0.22, x * 0.01) - (x > 430 ? up * 690 * clamp((x - 430) / 170) : 0), xs = Array.from({ length: 17 }, (_, i) => 1280 - i * 95), cd = curve([[-200, 300, 1], [1280, 300, 1], ...xs.map((x) => [x, hem(x)]), [-200, HEM, 1]]), cc = UG.uid("uc");
  let ck = ""; for (let j = 0; j < 6; j++) for (let i = 0; i < 17; i++) if ((i + j) % 2) ck += `M${-200 + i * 92} ${320 + j * 92}h92v92h-92Z`;
  s += `<linearGradient id="${cc}g" x1="0" y1="300" x2="0" y2="${HEM}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${N(M.plateD, 0.72)}"/><stop offset="1" stop-color="${mix(N(M.plate, 0.45), "#8fb0ff", 0.25)}"/></linearGradient><clipPath id="${cc}"><path d="${cd}"/></clipPath>` + P(cd, `url(#${cc}g)`, 8) + `<g clip-path="url(#${cc})">${P(ck, N(M.qblue, 0.3), 0, 0.55)}${P(`M-200 ${HEM - 74}H1280V${HEM - 50}H-200Z`, N(M.qred, 0.35), 0, 0.7)}${[60, 260, 470, 700, 900].map((x, i) => P(`M${x} 300q${20 + i * 3} 300 ${-6 + i * 4} 600h44q10 -300 -12 -600Z`, E.ink, 0, 0.16)).join("")}</g>` + leg(66) + leg(1014);
  // the underside of the table
  s += P("M-200 -300H1280V300Q540 330 -200 300Z", N(M.tableD, 0.42), 8) + [-20, 92, 196].map((y, i) => L(`M-200 ${y}Q540 ${y + 18} 1280 ${y}`, E.ink, 6, 0.7) + L(`M-200 ${y + 9}Q540 ${y + 27} 1280 ${y + 9}`, N(M.tableL, 0.5), 4, 0.35)).join("") + P("M-200 262Q540 292 1280 262V312Q540 344 -200 312Z", N(M.table, 0.4), 7);
  s = `<g transform="translate(0 ${r1(o.dy ?? 0)})">${s}</g>`;
  return o.z ? `<g transform="${UP.push(o.z, o.at ?? [540, 960])}">${s}</g>` : s;
}
// a child's drawn up knees under her gown: closes a sitting person below
const knees = (x, y, k, c = M.gown, cs = M.gownS) => { const q = (a) => curve(a.map(([u, v]) => [x + u * k, y + v * k])); return P(q([[-0.95, 2.6], [-0.92, 1.7], [-0.62, 1.22], [-0.2, 1.3], [0.12, 1.2], [0.5, 1.32], [0.72, 1.8], [0.8, 2.6]]), c, 8) + P(q([[0.1, 1.24], [0.46, 1.34], [0.7, 1.8], [0.78, 2.6], [0.3, 2.6], [0.34, 1.9]]), cs, 0, 0.8) + L(`M${r1(x - 0.14 * k)} ${r1(y + 1.34 * k)}q${r1(-0.05 * k)} ${r1(0.5 * k)} ${r1(0.04 * k)} ${r1(1.1 * k)}`, E.ink, 6, 0.7) + L(`M${r1(x - 0.6 * k)} ${r1(y + 1.55 * k)}q${r1(0.1 * k)} ${r1(0.35 * k)} ${r1(0.02 * k)} ${r1(0.8 * k)}`, cs, 7); };
const shade = (id, a, rgb) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${rgb[0]}  0 0 0 0 ${rgb[1]}  0 0 0 0 ${rgb[2]}  0 0 0 ${a} 0"/></filter>`;

// ============================================================ THE PICTURES
export const HIDE = {
  // 30: the dark kitchen: he is there first, her shadow behind him; the chair is empty; the sob comes from below
  30(t, x) { const s = x.s, u = go(s, -0.15, 0.62, 0.05); UH.dimPeople(0.75); const S0 = SC.kset(t, 1.22, [640, 1100], { lamp: 0 }), step = Math.abs(Math.sin(s * 11)) * (1 - seg(s, 0.5, 0.7));
    const R = rose("garden", { x: lerp(-260, 60, seg(s, 0.1, x.d)), y: 470, k: 330 }, { t, stage: 3, rim: null }, { yaw: 84, roll: 12, pitch: 6, expr: "hungry", look: [1, 0.2], hair: { len: 3 } }), T = tom("faceBust", { x: lerp(-160, 520, u), y: 830 - 26 * step + 70 * seg(s, 1.05, 1.35), k: 340, yaw: 62, roll: 8 }, { t, breath: 2.4 }, { expr: ex(s, [[0, "fright"], [0.75, { name: "search" }, 0.15], [1.1, { name: "worried", mo: 0.02 }, 0.15]]), look: [tk(s, [[0.5, 0.9], [1.0, 0.8], [1.15, 0.4]]), tk(s, [[0.5, 0], [1.0, 0.3], [1.15, 1]])], dp: 22 * seg(s, 1.05, 1.3), redEyes: 0.1 });
    return cam([lerp(1.0, 1.08, x.u), [600, 1050]], S0.back + shade("ugrSh", 0.62, [0.05, 0.04, 0.14]) + `<g filter="url(#ugrSh)">${all(R)}</g>` + lit(T.under, { ...COLD, sh: 14 }) + S0.front + S0.over); },
  // 31: he lifts the cloth: Nell
  31(t, x) { const s = x.s, u = go(s, 0.0, 0.42, 0.04), y = lerp(1640, 470, u), a = 14 * slow(t, 0.5); UH.dimPeople(0.6);
    const n = SC.nellCry({ x: 700, y: 1130, k: 430 }, t, { sobs: 1 }), T = tom("faceBust", { x: lerp(120, 215, u), y: lerp(1500, 830, u), k: 400, yaw: 56, roll: 16 }, { t, breath: 2 }, { expr: ex(s, [[0, "search"], [0.5, { name: "worried", mo: 0.01 }, 0.15]]), look: [0.9, 0.6], talk: x.talk("L22", t), redEyes: 0.1 });
    const g = [470, y + 10], h = handAt("tom", "grip", { by: "grip", grip: g, ang: -62, side: 1, k: 430, fdir: -74, cover: "sleeve", owner: null }), sv = CU.sleeve({ from: [330, y + 760], via: [400, y + 420], to: h.at.wrist, k: 420, who: "tom" }).svg;
    const cd = curve([[-200, -200, 1], [1280, -200, 1], [1280, y + 210], [1090, y + 190 + a], [900, y + 150], [700, y + 90 - a], [560, y + 24], [470, y], [380, y + 30], [250, y + 130 + a], [90, y + 200], [-60, y + 236 - a], [-200, y + 250]]), id = UG.uid("cl"); let ck = ""; for (let j = -3; j < 26; j++) for (let i = 0; i < 13; i++) if ((i + j) % 2 === 0) ck += `M${-200 + i * 116} ${r1(y + 250 - j * 116)}h116v-116h-116Z`;
    const cl = `<clipPath id="${id}"><path d="${cd}"/></clipPath>` + P(cd, N(M.plateD, 0.45), 9) + `<g clip-path="url(#${id})">${P(ck, N(M.qblue, 0.25), 0, 0.6)}${[[470, 0], [470, -190], [470, 210], [470, 420], [470, -400]].map(([X, d]) => P(`M${X} ${r1(y)}Q${X + d * 0.5} ${r1(y - 260)} ${X + d * 1.5} ${r1(y - 900)}h${34}Q${X + d * 0.5 + 26} ${r1(y - 240)} ${X + 10} ${r1(y)}Z`, E.ink, 0, 0.24)).join("")}</g>`;
    return cam([lerp(1.0, 1.07, x.u), [640, 1080]], under(t, { dy: 120 }) + lit(n.svg, { ...COLD, sh: 16 }) + knees(690, 1130, 430) + lit(T.under, { ...COLD, sh: 16 }) + cl + sv + h.under + h.over); },
  // 32: her feet go by
  32(t, x) { const s = x.s; UH.dimPeople(0.6); return cam([lerp(1.0, 1.06, x.u), [560, 1060]], under(t, { feet: { x: lerp(1330, 800, lin(s, 0, x.d)), ph: lin(s, 0, x.d) * 530 / 190 } }) + pair(t, { talk: 0, look: [0.95, -0.35], roll: 6 })); },
  // 33: his hand over her mouth, as Rose did to him; behind them the feet go slowly past
  33(t, x) { const s = x.s; UH.dimPeople(0.55); const u = go(s, -0.1, 0.3, 0.04), n = SC.nellFront({ expr: { name: "crying", open: 0, arc: -0.6, mo: 0 }, fill: 1, look: [0, 0.4], tear: 0.5, noBlink: 1 }, t), sob = Math.max(0, Math.sin(t * 6.4)) ** 4;
    const T = tom("faceBust", { x: 215, y: 610, k: 400, yaw: 58, roll: 4 }, { t, breath: 0.6 }, { expr: { name: "hush" }, look: [0.95, -0.6], redEyes: 0.1, blink: 0 }), m = [690, 1158 - 7 * sob], g = [lerp(400, m[0], u), lerp(1500, m[1], u)];
    const h = handAt("tom", "clap", { by: "palm", grip: g, ang: -14, side: 1, k: 560, fdir: -30, cover: "sleeve", owner: "tom" }), sv = CU.sleeve({ from: [20, 1900], via: [180, 1520], to: h.at.wrist, k: 540, who: "tom" }).svg;
    return cam([lerp(1.0, 1.1, x.u), [640, 1000]], under(t, { dy: -330, feet: { x: lerp(1050, 760, lin(s, 0, x.d)), ph: 2.8 + lin(s, 0, x.d) * 290 / 190 } }) + lit(T.under, { ...COLD, sh: 16 }) + `<g transform="translate(290 330) scale(.78)">${n}</g>` + sv + h.under + h.over); },
  // 34: silence; one tear on her chin
  34(t, x) { const s = x.s, k = 1650; UH.dimPeople(0.5); const o = { k, yaw: -30, roll: 2, pitch: 0, expr: { name: "crying", open: 0, mo: 0.004 }, t, plait: { none: true, side: "back" } }, h0 = nellHead({ x: 0, y: 0, ...o }), c = h0.at.chin; UG.resetIds(); const h = nellHead({ x: 560 - c[0], y: 1130 - c[1] - 8 * slow(t, 0.8), ...o }), p = h.at.chin;
    const nk = P(curve([[430, 900], [440, 1300], [340, 1560], [120, 1760], [-120, 1850], [-120, 2100], [1240, 2100], [1240, 1800], [1010, 1700], [860, 1520], [830, 1100], [840, 900]]), M.skinS, 10) + P(curve([[-140, 1740], [180, 1690], [420, 1810], [620, 1860], [820, 1800], [1000, 1660], [1240, 1700], [1240, 2100], [-140, 2100]]), M.gown, 10);
    return cam([lerp(1.0, 1.12, seg(s, 0, x.d)), [560, 1130]], under(t, { dy: -250, z: 1.5, at: [700, 900] }) + SC.dark(0.25) + nk + h.back + lit(h.front, { ...COLD, sh: 30, box: [-1200, -1600, 3600, 4200] }) + RC.tear({ mode: "hang", from: [p[0], p[1] - 24], to: p, u: lerp(0.35, 1, lin(s, 0, x.d)), k: 1200, size: lerp(90, 170, ease(lin(s, 0, x.d))), t })); },
  // 35: it falls; his hand is too short; one tick on the boards
  35(t, x) { const s = x.s, B = UP.VIEWS.BOARDS.at, C = B.crack ? [B.crack.x ?? B.crack[0], B.crack.y ?? B.crack[1]] : [B.board.x ?? 540, B.board.y], land = 0.42; UH.dimPeople(0.6); const H = UH.home("BOARDS", t, { lamp: 0, drop: s < land ? 0 : clamp(0.02 + (s - land) / 1.6 * 0.6) });
    const u = go(s, 0.12, 0.5, 0.05), g = [lerp(-330, C[0] - 330, u), lerp(1700, C[1] + 120, u)], h = handAt("tom", "rest", { by: "palm", grip: g, ang: -22, side: 1, k: 900, fdir: -34, cover: "sleeve", owner: "tom" }), W = h.at.wrist, sv = CU.sleeve({ from: [W[0] - 620, W[1] + 520], via: [W[0] - 300, W[1] + 230], to: W, k: 900, who: "tom" }).svg;
    return cam([lerp(1.0, 1.12, seg(s, land, x.d)), C], H.back + h.shadow + sv + h.svg + (s < land ? RC.tear({ from: [C[0], -160], to: C, u: lin(s, 0, land), k: 900, size: 120, t }) : "") + H.over); },
  // 36: "There you are."
  36(t, x) { const s = x.s, u = go(s, 0.02, 0.24, 0.1), sw = 10 * slow(s, 1.1) * Math.exp(-1.3 * s); UH.dimPeople(0.5);
    const hx = 640 + 1.2 * sw, hy = lerp(-420, 820, u) + 24 * lin(s, 0.3, x.d), hd = { x: hx, y: hy, k: 600, yaw: -16, roll: 180 + 8 * Math.sin(s * 1.7) + sw, stage: 3, expr: ex(s, [[0, "hungry"], [0.35, { name: "tender", mw: 1.2 }, 0.3]]), look: [-0.5, 0.5], talk: x.talk("L24", t), t, hair: false, drips: 0 }, h = roseHead(hd);
    const lk = (i, n, dx0, dx1, w, z) => { const a = lerp(-1, 1, i / (n - 1)), wv = 26 * Math.sin(s * 2.3 + i * 1.9), X = hx + a * 235, Y = hy + 190 + 110 * Math.sqrt(Math.max(0, 1 - a * a)); const pts = [[hx + a * 250, hy - 40 + 60 * (1 - Math.abs(a))], [X + a * 40, Y - 40], [X + a * dx0 + wv * 0.3, Y + 230], [X + a * dx1 + wv, Y + 560], [X + a * dx1 * 1.25 + wv * 1.5, Y + 980 + 90 * hash(i * 3 + z)]]; return [UG.taper(pts, w + 13, 0.75), UG.taper(pts, w, 0.75), UG.taper(pts.map(([p, q]) => [p + 5, q]), w * 0.26, 0.8), i + z]; };
    const draw = (A) => A.map((q) => P(q[0], E.ink)).join("") + A.map((q) => P(q[1], q[3] % 3 === 1 ? M.rhair : M.rhairD) + P(q[2], M.rhairL, 0, 0.65)).join(""), back = draw(Array.from({ length: 9 }, (_, i) => lk(i, 9, 50, 110, 92, 0))), cap = P(curve([[hx - 262, hy - 10], [hx - 250, hy + 170], [hx - 130, hy + 318], [hx, hy + 350], [hx + 140, hy + 318], [hx + 256, hy + 160], [hx + 262, hy - 10], [hx + 214, hy + 120], [hx + 90, hy + 196], [hx - 40, hy + 200], [hx - 190, hy + 128]]), M.rhair, 9), front = draw([0, 1, 5, 6].map((i) => lk(i, 7, 70, 150, 60, 20)));
    const water = Array.from({ length: 9 }, (_, i) => { const p = (s * 1.6 + hash(i * 2.3)) % 1, X = hx - 330 + 660 * hash(i * 5.1); return `<path d="M${r1(X)} ${r1(hy + 420 + 760 * p * p)}q-9 26 0 38q9 -12 0 -38Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="2.5" opacity="${r1((1 - p) * 90) / 100}"/>`; }).join("");
    return cam([lerp(1.02, 1.16, seg(s, 0.1, x.d)), [620, 860], s < 0.5 ? 14 * Math.sin(s * 48) * Math.exp(-8 * s) : 0, 0], under(t, { cloth: lin(s, 0, 0.16) }) + lit(back, { ...COLD, sh: 12 }) + lit(h.back + h.front, { dir: 1, sh: 18, amt: 0.35, rim: 0.8 }) + cap + front + water + `<g transform="translate(-60 250)">${pair(t, { look: [0.9, -0.5], ex: { name: "fright", mo: 0.05 }, roll: -10 })}</g>`); },
  // 14: her lips go straight for Nell's cheek, his hand gets in between
  14(t, x) { const s = x.s, u = go(s, 0.0, 0.3, 0.05); UH.dimPeople(0.5); const n = SC.nellCry({ x: 360, y: 1130, k: 430 }, t, { sobs: 1, roll: 4 }), h = roseHead({ x: lerp(1010, 860, u), y: lerp(820, 940, u), k: 480, yaw: -74, roll: lerp(-34, -20, u), stage: 3, expr: "hungry", look: [-0.8, 0.4], t, hair: { len: 3 } }), T = tom("faceBust", { x: 330, y: 660, k: 330, yaw: 46, roll: 10 }, { t, breath: 2.2 }, { expr: "fright", look: [1, 0.4], talk: x.talk("L11", t), redEyes: 0.1 });
    const m = h.at.mouth, v = go(s, 0.12, 0.38, 0.05), tg = [lerp(560, m[0] - 60, v), lerp(1560, m[1] + 30, v)], Hd = handAt("tom", "push", { by: "palm", grip: tg, ang: -92, side: -1, k: 480, fdir: -88, cover: "sleeve", touch: { id: "rose", at: m }, owner: "tom" }), sv = CU.sleeve({ from: [560, 1900], via: [600, 1560], to: Hd.at.wrist, k: 430, who: "tom" }).svg;
    return cam([lerp(1.06, 1.16, seg(s, 0, x.d)), [560, 960], s < 0.6 ? 10 * Math.sin(s * 50) * Math.exp(-7 * s) : 0, 0], under(t, { cloth: 1 }) + lit(T.under, { ...COLD, sh: 14 }) + lit(h.back + h.front, { dir: 1, sh: 16, amt: 0.35, rim: 0.7 }) + lit(n.svg, { ...COLD, sh: 14 }) + knees(350, 1130, 430) + sv + Hd.under + Hd.over); },
  // 15: "I'm not crying for Rose."
  15(t, x) { const s = x.s; UH.dimPeople(0.45); return cam([lerp(1.0, 1.09, x.u), [540, 1000]], under(t, { dy: -300, z: 1.35, at: [860, 800], cloth: 1 }) + SC.dark(0.12) + SC.nellFront({ talk: x.talk("L12", t), fill: 1, tear: lin(s, x.d - 0.95, x.d + 0.05), look: [0, 1], pitch: 20, expr: "crying" }, t)); },
  // 37: she crawls out, right between the two of them, and sees neither
  37(t, x) { const s = x.s, u = lin(s, 0, x.d), z = lerp(0.46, 1.32, u ** 1.5), bob = Math.sin(s * 5.6), Y = lerp(930, 1010, u); UH.dimPeople(0.5);
    const n = SC.nellFront({ expr: { name: "tearHeld", open: 0.86 }, fill: 0.8, look: [0.05, 0.1], tear: 0.25, noBlink: 0 }, t), T = tom("faceBust", { x: 120, y: 800, k: 440, yaw: 72, roll: 4 }, { t, breath: 0.8 }, { expr: ex(s, [[0, "worried"], [0.8, { name: "blank", mo: 0.02 }, 0.3]]), look: [lerp(0.9, 0.6, u), lerp(0, 0.7, u)], redEyes: 0.1, blink: 0 });
    const h = roseHead({ x: 985, y: 800, k: 500, yaw: -78, roll: lerp(-6, -16, u), stage: 3, expr: { name: "hungry", mo: 0.07 }, look: [-0.9, lerp(0, 0.7, u)], t, hair: { len: 2.8 } });
    return cam([1.03, [540, 960]], under(t, { cloth: 1 }) + lit(T.under, { ...COLD, sh: 16 }) + lit(h.back + h.front, { dir: -1, sh: 18, amt: 0.35, rim: 0.6 }) + `<g transform="translate(${r1(540 + 26 * bob * z)} ${r1(Y + 14 * Math.abs(bob))}) rotate(${r1(3 * bob)}) scale(${r1(z * 1000) / 1000}) translate(-540 -930)">${n}</g>`); },
  // 17: she lights the lamp: one bowl, the empty chair
  17(t, x) { const s = x.s, l = s < 0.42 ? 0 : 0.8 * clamp(0.35 + 0.65 * seg(s, 0.42, 0.85) + 0.18 * Math.sin(s * 40) * Math.exp(-6 * (s - 0.42))); UH.dimPeople(0.8 - l); return cam([lerp(1.0, 1.15, lin(s, 0.3, x.d)), [540, 1040]], SC.alone(t, s, l)); },
};
// Tom behind Nell under the table, both small
function pair(t, q) {
  const n = SC.nellCry({ x: 400, y: 1370, k: 300 }, t, { sobs: 1, roll: 4 }), T = tom("faceBust", { x: 268, y: 1110, k: 275, yaw: 52, roll: q.roll ?? 6 }, { t, breath: 0.7 }, { expr: q.ex ?? { name: "hush" }, look: q.look, talk: q.talk ?? 0, redEyes: 0.1, blink: 0 });
  return `<ellipse cx="400" cy="1830" rx="420" ry="60" fill="${E.ink}" opacity=".4"/>` + lit(T.under, { ...COLD, sh: 11 }) + knees(230, 1190, 300, M.trou, M.trouD) + lit(n.svg, { ...COLD, sh: 11 }) + knees(395, 1370, 300);
}

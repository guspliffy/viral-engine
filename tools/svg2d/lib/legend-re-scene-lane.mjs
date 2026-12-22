// The Red Envelope: SHOTS 1-10, the lane (part A). SA (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import { HAS, draw, stateOf, FR } from "./legend-re-scene-lane.mjs";     the board has done RE.resetIds() + RE.mood()
//   draw(shot, t, x) = FR[s.fr](s, t) with s = stateOf(shot, t, x)      set + people + light, screen px; x = the board's kit (x.s, x.d, x.framing, x.f0, x.talk, x.word, x.voEnd)
//   stateOf(shot, t, x) -> a plain object { fr, z, at, ... }: bend any number before drawing.
//   FRAMINGS: street (1, 3) | crack (2) | doors (4) | shrine (5B, 6A) | bowl (6B) | two (5A, 7, 8, 9, 10A) | drop (9, the insert) | walkoff (10B)
//   Every framing: z, at = push about a screen point (one <g> round everything).
// Pure functions of t. No random, no clock.
// ===================================================================
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RL from "./legend-re-lane.mjs";
import * as RX from "./legend-re-props.mjs";
import * as MEI from "./folklore/cast/paper-bride.mjs";
import * as RC from "./folklore/cast/re-closeups.mjs";
import { junHead, blinkAt } from "./folklore/cast/re-heads.mjs";
import { junBody } from "./folklore/cast/re-bodies.mjs";
import { parent } from "./folklore/cast/re-parents.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
// Mei: a paper step: 5 frames, then dead still. steps(t, v0, [[time, value], ...])
const steps = (t, v0, L, d = 0.17) => { let v = v0; for (const [a, b] of L) if (t >= a) v = mixV(v, b, ease((t - a) / d)); return v; };
const stopsOf = (L, d = 0.17) => L.map((q) => (Array.isArray(q) ? q[0] : q) + d + 0.004);
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- light on people: a violet shadow side away from the light, one thin rim on its side. Crisp, never a veil.
function lit(svg, o = {}) {
  if (!svg) return ""; const id = RE.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 30) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-140" y="-60" width="1360" height="2100" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${o.shade ?? "#2a1240"}" flood-opacity="${r1(0.5 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 7}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.85}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feColorMatrix in="SourceGraphic" type="matrix" values="${o.gain ? `${o.gain[0]} 0 0 0 0 0 ${o.gain[1]} 0 0 0 0 0 ${o.gain[2]} 0 0` : "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0"} 0 0 0 1 0" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const cam = (s, body) => { const z = s.z ?? 1, at = s.at ?? [540, 1000]; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${RP.push(z, at, s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const all = (L, body, o = {}) => (o.behind ?? "") + L.back + body + L.front + (o.light === false ? "" : L.light);
const dim = (a = 0.42) => { const id = RE.uid("d"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0f30" stop-opacity="${a}"/><stop offset=".7" stop-color="#1c0f30" stop-opacity="${a}"/><stop offset="1" stop-color="#1c0f30" stop-opacity="0"/></linearGradient><rect x="-140" y="-140" width="1360" height="760" fill="url(#${id})"/>`; };   // the mourning cloth sits in the caption band: keep it back
const matr = (a, svg) => `<g transform="matrix(${a.map((v) => Math.round(v * 1e4) / 1e4).join(" ")})">${svg}</g>`;

// =====================================================================================================================================
// STREET (1, 3): key-I1b
// =====================================================================================================================================
const JUNS = RP.VIEWS.STREET.people.jun, MEIS = RP.VIEWS.STREET.people.mei;
export const FR = {};
const pathC = (P) => P.map((p, i) => i ? `L${r1(p[0])},${r1(p[1])}` : `M${r1(p[0])},${r1(p[1])}`).join("") + "Z";
// the hand's ink stops a few px before the piece of forearm it brings along ends: no spikes on the skin
const clean = (svg, k) => svg.replaceAll('stroke-linecap="butt"/>', `stroke-linecap="butt" stroke-dasharray="0 9 ${r1(0.205 * k - 20)} 9999"/>`);
// her cuff's upper corner as one curve (key px of key-I1b, it hangs on the glove)
const cuffEdge = (W, k) => { const P = [[224, 716], [247, 749], [261, 772], [270, 792], [271, 811], [255, 809], [247, 775], [234, 749]].map(([x, y]) => [r1(W[0] + (x - 202) / 300 * k), r1(W[1] + (y - 862) / 300 * k)]); return `<path d="M${P[0]}Q${P[1]} ${P[2]}Q${P[3]} ${P[4]}L${P[5]}L${P[6]}L${P[7]}Z" fill="${E.ink}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/>`; };
// his near ear stands before her cape: the cape is left out where the ear is
const earOf = (h, k) => { const [x, y] = h.at.ear, R = 0.108 * k * 1.13, a = h.roll * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), w = 0.62 + 0.38 * Math.abs(Math.sin(h.yaw * Math.PI / 180)); return Array.from({ length: 28 }, (_, i) => { const v = i / 28 * Math.PI * 2, u = -(0.25 + 0.8 * Math.cos(v)) * w * R, z = (0.05 + 1.07 * Math.sin(v)) * R; return [x + u * c - z * q, y + u * q + z * c]; }); };
const around = (P, svg) => { const id = RE.uid("n"); return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-300,-300H1400V2300H-300Z${pathC(P)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
FR.street = (s, t) => {
  const L = RL.lane("STREET", t, s.set), [mx, my, mk] = MEIS, [jx, jy, jk] = JUNS;
  const b = junBody("crouch", { head: [jx, jy], k: jk, t, seed: 1, light: 1, rim: E.laneRim, ...s.jun }), hy = b.at.headAt.yaw + (s.jh?.dyaw ?? 0), hr = b.at.headAt.roll + (s.jh?.droll ?? 0), h = junHead({ ...b.at.headAt, t, seed: 1, light: 1, rim: E.laneRim, blink: blinkAt(t + 0.9, 4), ...s.jh, x: b.at.headAt.x + (s.jh?.dx ?? 0), yaw: hy, pitch: b.at.headAt.pitch + (s.jh?.dpitch ?? 0), roll: hr });
  const m = MEI.bride("lean", { x: mx, y: my, k: mk, t, ...s.mei });
  // the envelope lies in the hands' own slant (at.sheet): its long axis falls away to the lower left
  const q = b.at.sheet, w = Math.hypot(q.t[0] - q.tl[0], q.t[1] - q.tl[1]), k = w / 0.62, X = [(q.t[0] - q.tl[0]) / w, (q.t[1] - q.tl[1]) / w], Y = [-0.3, 0.954], c = [(q.t[0] + q.tl[0]) / 2 + Y[0] * 0.4 * k, (q.t[1] + q.tl[1]) / 2 + Y[1] * 0.4 * k];
  const e = RX.envelope({ x: 0, y: 0, k, open: 0.08, notes: 0, ring: false, print: true, ...s.env }), ev = (v) => matr([X[0], X[1], Y[0], Y[1], c[0], c[1]], v);
  // the ring stands behind the front edge, unslanted: half of it looks over the paper
  const up = s.ringUp ?? 1, rp = [lerp(q.tl[0], q.t[0], 0.6), lerp(q.tl[1], q.t[1], 0.6)], ring = s.ring === false ? "" : RX.ring({ x: rp[0] - 4 + 10 * up, y: rp[1] + 6 - 34 * up, r: 70, yaw: 28, dir: -14, roll: 60, glint: s.glint ?? null }).svg;
  const jun = h.back + b.back + b.front + h.front + b.handsUnder + ev(e.back) + ring + ev(e.front);
  const LT = { dir: 1, col: E.laneRim, shade: "#1e1048", amt: 0.8, sh: 32, w: 4, gain: [1.07, 1.06, 1] };
  const bh = clean(b.hands, jk), over = lit(m.hands.over + (s.mei?.left?.to ? cuffEdge(s.mei.left.to, mk) : ""), LT);
  let body = lit(m.back + m.front, LT) + lit(jun + m.hands.under + (s.nearTop ? "" : bh), LT) + (s.ear ? around(earOf({ at: h.at, yaw: hy, roll: hr }, jk), over) : over);
  if (s.nearTop) body += lit(bh + (s.lock ? s.lock(b) : ""), LT);
  return cam(s, all(L, L.light + body, { light: false }));
};

// =====================================================================================================================================
// CRACK (2): his palm big in front; behind it a door that opens a hand, and three pairs of wet eyes
// =====================================================================================================================================
const DOORX = 285, DOORZ = 0.86;
function wetEyes(P, open, look) {      // drawn in the set's own px, over the darkened slit
  return P.map(([x, y], i) => { const o = open[i], tilt = [2, -3, 1][i], k = [1.02, 1.1, 1][i]; if (o <= 0.02) return ""; let s = "";
    for (const g of [-1, 1]) { const w = 38, up = 30 * o, dn = 15 * Math.min(1, o * 1.6), d = `M${-w},2C${-w * 0.5},${r1(-up * 1.1)} ${w * 0.5},${r1(-up * 1.1)} ${w},1C${w * 0.5},${r1(dn + 4)} ${-w * 0.5},${r1(dn + 4)} ${-w},2Z`, id = RE.uid("e"), ix = look[0] * 11, iy = look[1] * 6 - 3;
      s += `<g transform="translate(${g * 50} 0) rotate(${g * -4})"><path d="M${-w - 9},6C${-w * 0.5},${r1(-up * 1.1 - 17)} ${w * 0.5},${r1(-up * 1.1 - 17)} ${w + 9},4C${w * 0.5},${r1(dn + 18)} ${-w * 0.5},${r1(dn + 18)} ${-w - 9},6Z" fill="${mix(M.skinS, "#2a1240", 0.62)}"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(M.white, E.rim, 0.22)}"/><g clip-path="url(#${id})"><path d="M${-w},-40H${w}V${r1(-up * 0.42)}Q0,${r1(-up * 0.72)} ${-w},${r1(-up * 0.35)}Z" fill="#8f7390"/><circle cx="${r1(ix)}" cy="${r1(iy)}" r="18" fill="${E.iris}"/><circle cx="${r1(ix + 7)}" cy="${r1(iy - 7)}" r="6.5" fill="${E.glint}"/><circle cx="${r1(ix - 7)}" cy="${r1(iy + 7)}" r="3" fill="${E.glint}"/><path d="M${-w * 0.6},${r1(dn - 1)}Q0,${r1(dn + 5)} ${w * 0.7},${r1(dn - 3)}" fill="none" stroke="${E.tear}" stroke-width="5"/></g><path d="M${-w - 3},4C${-w * 0.5},${r1(-up * 1.1)} ${w * 0.5},${r1(-up * 1.1)} ${w + 3},3" fill="none" stroke="${E.ink}" stroke-width="8" stroke-linecap="round"/></g>`; }
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${tilt}) scale(${k})">${s}</g>`; }).join("");
}
FR.crack = (s, t) => {
  const c = s.crack, L = RL.lane("CRACK", t, { crack: Math.max(0.02, c) }), hw = 150 * c, id = RE.uid("k");
  const dark = c < 0.03 ? "" : `<clipPath id="${id}"><rect x="${r1(540 - hw)}" y="262" width="${r1(hw * 2)}" height="1740"/></clipPath><g clip-path="url(#${id})"><rect x="340" y="262" width="400" height="1740" fill="#150a22" opacity=".88"/>${wetEyes([0, 1, 2].map((i) => L.at("eyes" + i)), s.open, s.look)}</g>`;
  // the shop front goes on to the right: shuttered boards, a post
  let more = `<rect x="-140" y="-120" width="1360" height="2160" fill="${mix(M.houseD, E.ink, 0.25)}"/><rect x="780" y="-120" width="440" height="2160" fill="${mix(M.houseD, E.ink, 0.25)}"/>`; for (let i = 0; i < 5; i++) more += `<rect x="${812 + i * 82}" y="-120" width="77" height="2160" fill="${mix(M.houseD, M.house, i % 2 ? 0.3 : 0.5)}"/>`;
  const set = `${more}<g transform="translate(${r1(DOORX - 540 * DOORZ)} ${s.setY ?? 78}) scale(${DOORZ})">${L.back}${dark}</g>`;
  const R = RC.palmRing({ t, ...s.palm }), LT = { dir: 1, col: E.laneRim, shade: "#1e1048", amt: 0.75, sh: 40, w: 5, ink: 9, gain: [1.07, 1.06, 1] };
  return cam(s, set + lit(R.back + R.front, LT));
};

// =====================================================================================================================================
// THE FAMILY'S DOOR (4-10): warm light behind and right
// =====================================================================================================================================
const WARM = { dir: 1, col: E.rim, shade: "#3c1440", amt: 0.7, sh: 30, w: 4 };
const junAt = (pose, st, face, t) => { const b = junBody(pose, { t, seed: 1, light: 1, ...st }), a = b.at.headAt, h = junHead({ ...a, t, seed: 1, light: 1, blink: blinkAt(t + 1.3, 4), ...face, yaw: a.yaw + (face.dyaw ?? 0), pitch: a.pitch + (face.dpitch ?? 0), roll: a.roll + (face.droll ?? 0) }); return { b, h, body: h.back + b.back + b.front + h.front, hands: b.handsUnder + b.hands, svg: h.back + b.back + b.front + h.front + b.handsUnder + b.hands }; };
// a parent who runs: X = where the head IS now; the walk phase follows from the way made
const runner = (who, X, y, k, way, face, t, st = {}) => { const len = who === "mother" ? 0.84 : 1, ph = way / (len * k); return parent(who, "run", { head: [X + way, y], k, phase: ph, flip: true, t, light: -1, face, ...st }); };
FR.doors = (s, t) => {
  const L = RL.lane("DOORS", t, { doors: s.doors, chair: false }), m = s.mother, f = s.father;
  const Ma = m && runner("mother", m.x, m.y, m.k, m.way, m.face, t, m.st), Fa = f && runner("father", f.x, f.y, f.k, f.way, f.face, t, f.st);
  // his hands lie in hers as soon as she is there
  const hold = s.hold ?? 0, hd = Ma ? { near: { pose: "clasp", grip: [Ma.at.handL[0] - 6, Ma.at.handL[1] - 8], mix: hold }, far: { pose: "palmUp", grip: [Ma.at.handR[0] - 30, Ma.at.handR[1] - 14], mix: hold } } : {};
  const J = junAt("standSide", { ...s.jun, ...(hold > 0 ? hd : {}) }, s.jf, t);
  // while the leaves swing, the parents are seen only through the opening
  const id = RE.uid("o"), hw = 345 * s.doors, thru = (v) => s.doors > 0.96 ? v : `<clipPath id="${id}"><rect x="${r1(640 - hw)}" y="300" width="${r1(2 * hw)}" height="1400"/></clipPath><g clip-path="url(#${id})">${v}</g>`;
  return cam(s, all(L, L.light + dim(0.36) + thru((Fa ? lit(Fa.svg, WARM) : "") + (s.doors > 0.96 ? lit(J.body, WARM) : "") + (Ma ? lit(Ma.svg, WARM) : "")) + (s.doors > 0.96 ? "" : lit(J.body, WARM)) + lit(J.hands, { ...WARM, sh: 14 }), { light: false }));
};
// what is seen of the ring in his fist: a sliver of gold between two fingers, one glint
const sliver = ([x, y], o) => { const g = Math.sin(Math.PI * (o.glint ?? 0)), a = 26 * g; return `<g transform="translate(${r1(x + (o.dx ?? 13))} ${r1(y + (o.dy ?? -11))}) rotate(${o.ang ?? -42})"><path d="M-20,4Q-2,-17 20,1Q2,9 -20,4Z" fill="${E.ring}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-11,0Q-1,-10 11,-2" fill="none" stroke="${E.ringL}" stroke-width="3" stroke-linecap="round"/>` + (g > 0.05 ? `<path d="M0,${r1(-a - 3)}Q3,-6 ${r1(a)},-3Q3,0 0,${r1(a - 3)}Q-3,0 ${r1(-a)},-3Q-3,-6 0,${r1(-a - 3)}Z" fill="${E.glint}"/>` : "") + "</g>"; };
// chest-up before the lit doorway (5A, 7, 8, 9, 10A)
FR.two = (s, t) => {
  const L = RL.lane("LANETWO", t, { doors: 1, ...s.set }); let o = {};
  if (s.father) o.father = lit(parent("father", "stand", { t, light: 1, ...s.father }).svg, WARM);
  if (s.mother) { const { face, ...st } = s.mother; const q = parent("mother", "bust", { t, flip: true, light: 1, ...st, face: { blink: blinkAt(t + 0.4, 9), ...face } }); o.mother = lit(q.svg, WARM); }
  if (s.jun) { const J = junAt("bust", s.jun, s.jf, t); o.jun = lit(J.body + J.b.handsUnder + J.b.hands + (s.sliver ? sliver(J.b.at.near.grip, s.sliver) : ""), WARM); }
  if (s.arm) { const a = MEI.brideArm({ t, side: 1, pose: "lay", ...s.arm }); const p = a.parts, u = s.arm.over ?? 0; o.arm = lit(a.under + p.base + p.glove.over + `<g transform="translate(${r1(a.at.wrist[0] - s.arm.from[0] > 0 ? u : -u)} 0)">${p.sleeve}</g>`, { ...WARM, amt: 0.5 }); }
  return cam(s, all(L, L.light + dim() + (s.order ?? ["father", "jun", "mother", "arm"]).map((k) => o[k] ?? "").join(""), { light: false }));
};
FR.shrine = (s, t) => {
  const L = RL.lane("SHRINE", t, { doors: 1, ...s.set }), m = MEI.bride("sit", { x: 540, y: 800, k: 250, t, chair: false, ...s.mei });
  let o = L.back + `<ellipse cx="540" cy="1772" rx="330" ry="34" fill="${E.ink}" opacity=".4"/>` + L.light + dim() + lit(m.svg, { ...WARM, amt: 0.35 }) + (s.things ? s.things(L) : "");   // she stands in front of the glow, never under it: black hair, red dress
  if (s.setcam) o = `<g transform="${RP.push(...s.setcam)}">${o}</g>`;
  if (s.boards) { let b = `<path d="M-140,${s.boards}H1220V2060H-140Z" fill="${mix(M.floorLit, M.floor, 0.45)}"/><path d="M-140,${s.boards}H1220v26H-140Z" fill="${M.floorLit}"/>`, l = `M-140,${s.boards}H1220M-140,${s.boards + 26}H1220`; for (let i = 0; i < 9; i++) l += `M${540 + (i - 4) * 150},${s.boards + 26}L${540 + (i - 4) * 235},2060`; o += b + `<path d="${l}" fill="none" stroke="${E.ink}" stroke-width="5" opacity=".75"/>`; }
  for (const k of ["father", "mother"]) if (s[k]) { const { face, pose, bowl, ...st } = s[k], q = parent(k, pose ?? "stand", { t, light: 1, ...st, face: { blink: blinkAt(t + (k === "father" ? 2 : 0.4), k === "father" ? 6 : 9), ...face } }), B = bowl ? RX.fireBowl({ x: q.at.bowl[0] + 6, y: q.at.bowl[1] + 0.44 * st.k, k: st.k * 1.05, t, fire: 0.75, sparks: 1 }) : null; o += (B ? `<ellipse cx="${r1(q.at.bowl[0] - 150)}" cy="${r1(q.at.bowl[1] + 0.47 * st.k)}" rx="420" ry="40" fill="${E.ink}" opacity=".4"/>` + B.back : "") + lit(q.svg, WARM) + (B ? B.front : ""); }
  return cam(s, o + (s.front ? s.front(L) : "") + L.front);
};
// sparks climb past her eyes, along the sides of her face; one big one leads, her pupils go after it
function sparks(s, t) {
  let o = ""; const one = (x, y, r, a) => { const d = (q) => `M${r1(x)},${r1(y - q * 1.7)}Q${r1(x + q * 0.35)},${r1(y - q * 0.35)} ${r1(x + q)},${r1(y)}Q${r1(x + q * 0.35)},${r1(y + q * 0.35)} ${r1(x)},${r1(y + q * 1.4)}Q${r1(x - q * 0.35)},${r1(y + q * 0.35)} ${r1(x - q)},${r1(y)}Q${r1(x - q * 0.35)},${r1(y - q * 0.35)} ${r1(x)},${r1(y - q * 1.7)}Z`; o += `<path d="${d(r)}" fill="${E.halo}" stroke="${mix(E.halo, E.ink, 0.55)}" stroke-width="3" opacity="${r1(a * 10) / 10}"/><path d="${d(r * 0.5)}" fill="${E.flameCore}" opacity="${r1(a * 10) / 10}"/>`; };
  for (let i = 0; i < 22; i++) { const per = 1.5 + 0.9 * hash(i + 3), u = (((s.sp + 4 * hash(i * 2.3)) / per) % 1 + 1) % 1, sd = i % 2 ? 1 : -1, x = 590 + sd * (90 + 150 * Math.min(1, u * 2.2) + 60 * hash(i * 5)) + 22 * Math.sin(u * 9 + i), y = 1230 - 900 * u; one(x, y, (13 + 12 * hash(i + 8)) * (1 - 0.6 * u), Math.min(1, u * 9, (1 - u) * 4)); }
  if (s.lead > 0 && s.lead < 1) { const u = s.lead; one(lerp(560, 790, u) + 26 * Math.sin(u * 7), 1180 - 700 * u, 32 - 10 * u, Math.min(1, u * 8, (1 - u) * 5)); }
  return o;
}
FR.bowl = (s, t) => {
  const L = RL.lane("BOWL", t, { fire: s.fire }), h = MEI.bride("stand", { x: 600, y: 705, k: 420, t, left: { pose: "none" }, right: { pose: "none" }, ...s.mei, yaw: s.mei.yaw - 12, pitch: s.mei.pitch - 4, roll: s.mei.roll - 8 }), k = 590, cid = RE.uid("w"), bx = 540, by = 1640;
  const B = RX.fireBowl({ x: bx, y: by, k, t, fire: s.fire, sparks: 1 }), H = RX.paperHouse({ x: bx, y: by - 0.36 * k, k: k * 0.92, t, burn: s.burn, ang: -3 });
  return cam(s, L.back + `<clipPath id="${cid}"><rect x="-140" y="-140" width="1360" height="${by - 0.12 * k + 140}"/></clipPath><g clip-path="url(#${cid})">` + lit(h.back + h.front, { dir: -1, col: E.halo, shade: "#3c1440", amt: 0.5, sh: 40, w: 5 }) + "</g>" + B.back + H.svg + B.front + sparks(s, t) + L.front + L.light);
};
FR.drop = (s, t) => { const L = RL.lane("LANETWO", t, { doors: 1, chair: false }), D = RC.drop({ t, ...s.drop }); return cam(s, `<g transform="${RP.push(1.5, [770, 1000])}">${L.back}${L.light}</g>${dim(0.36)}` + lit(`<g transform="matrix(-1 0 0 1 1060 0)">${D.back + D.front}</g>`, { ...WARM, sh: 40, w: 5, ink: 9 })); };
FR.walkoff = (s, t) => { const L = RL.lane("WALKOFF", t, s.set), F = RC.fistRing({ t, ...s.fist }); return cam(s, L.back + L.light + lit(F.back + F.front, { dir: 1, col: E.rim, shade: "#1e1048", amt: 0.8, sh: 44, w: 5, ink: 9 })); };

const S = {};
S[4] = (t, x) => {
  const s = x.s, a = seg(s, 0.18, 1.1), b = seg(s, 0.36, 1.3), hold = seg(s, 0.48, 1.22), start = seg(s, 0.05, 0.3);
  return { fr: "doors", z: lerp(1, 1.05, ease(s / x.d)), at: [420, 900], dy: 5 * Math.sin(s * 60) * Math.exp(-Math.max(0, s - 0.24) * 16) * (s > 0.24 ? 1 : 0), doors: clamp(seg(s, -0.04, 0.27) - 0.05 * Math.sin(Math.PI * clamp((s - 0.27) / 0.2)), 0, 1), hold,
    jun: { head: [250, 830], k: 215, step: -0.5 * seg(s, 0.1, 0.5), lean: tk(s, [[0.05, 0], [0.3, -7], [0.9, 2]]), sh: 0.6 * start * (1 - 0.6 * seg(s, 0.9, 1.3)) },
    jf: { expr: ex(s, [[0, "uneasy"], [0.06, "startled", 0.12]]), look: tk(s, [[0, [-0.2, 0.6]], [0.12, [1, 0]]]), dyaw: tk(s, [[0, -10], [0.2, 18]]), blink: 0 },
    mother: { x: lerp(650, 585, a), y: lerp(800, 862, a), k: lerp(146, 208, a), way: 330 * a, face: { expr: "joy", tears: 0.3 + 0.5 * clamp(s / 1.6), look: [-0.6, 0], talk: x.talk("L04", t) } },
    father: { x: lerp(705, 868, b), y: lerp(770, 806, b), k: lerp(138, 204, b), way: 190 * b, face: { expr: "joy", tears: 0.5, look: [-0.8, 0.1] } } };
};
S[5] = (t, x) => {
  const s = x.s, k = t - x.f0;
  if (x.framing === "A") return { fr: "two", z: lerp(1, 1.03, k), at: [540, 860], set: { chair: false }, order: ["father", "mother", "jun"],
    father: { head: [70, 800], k: 300, face: { expr: "joy", look: [0.9, 0.1] } }, mother: { head: [985, 880], k: 310, act: "heart", face: { expr: "proud", look: [-0.9, 0] } },
    jun: { head: [520, 905], k: 350, sh: 0.4 }, jf: { expr: "startled", look: tk(k, [[0, [1, 0]], [0.18, [1, 0]], [0.32, [-1, 0]]]), dyaw: tk(k, [[0.02, 8], [0.22, 8], [0.42, -52]]), talk: x.talk("L05", t), blink: 0 } };
  const w = (i, d) => { const v = x.word("L06", i); return v == null ? d : v - x.f0; }, d = x.f1 - x.f0, a = go(k, 0.0, 0.62, 0.03), dead = w(2, 1), tl = [[0.95, 3], [dead + 0.35, 7]];
  return { fr: "shrine", z: lerp(1.0, 1.09, ease(k / d)), at: [540, 900],
    mei: { stops: stopsOf(tl), roll: steps(k, 0, tl), look: [0, 0.1], right: { pose: "offer", to: [700, 1215], ang: 22 } },
    mother: { head: [lerp(400, 130, a), 770], k: 215, lean: 4 * Math.sin(Math.PI * a), face: { expr: ex(k, [[0, "proud"], [dead, "sadSmile", 0.5]]), look: tk(k, [[0.3, [0.2, 0]], [0.6, [1, 0.2]]]), talk: x.talk("L06", t), tears: 0.4 } },
    father: { head: [lerp(690, 1026, a), 720], k: 220, flip: true, lean: 4 * Math.sin(Math.PI * a) + 5 * seg(k, dead + 0.2, dead + 0.9), face: { expr: ex(k, [[0, "still"], [dead + 0.1, "grief", 0.5]]), look: [-0.5, 0.4], pitch: 7 + 16 * seg(k, dead + 0.2, dead + 0.9) } } };
};
S[6] = (t, x) => {
  const k = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") return { fr: "shrine", z: lerp(1, 1.04, k / d), at: [600, 1300], setcam: [1.12, [540, 1500], 30, -40], boards: 1520, mei: { look: [0.2, 0.6], roll: 7, right: { pose: "offer" } },
    things: (L) => RX.paperHouse({ x: L.at("bowl")[0], y: L.at("bowl")[1], k: 300, t, burn: 0 }).svg,
    father: { pose: "crouch", head: [262, 770], k: 300, u: 0.05 + 0.95 * clamp(k / 0.95), bowl: true, face: { expr: "grief", look: [0.5, 1] } } };
  const w = (i, q) => { const v = x.word("L07", i); return v == null ? q : v - x.f0; }, st = [[w(6, 1.75) + 0.1, 1]], q = steps(k, 0, st);
  return { fr: "bowl", z: lerp(1, 1.07, ease(k / d)), at: [580, 860], fire: 1, burn: clamp(0.06 + 0.8 * (k / d)), sp: k + 0.5, lead: clamp((k - (w(6, 1.75) - 0.55)) / 1.15), mei: { yaw: 0, pitch: lerp(6, 0, q), roll: lerp(3, -2, q), look: [lerp(-0.25, 0.35, q), lerp(1, -0.7, q)], stops: stopsOf(st) } };
};
const FISTC = (jx, jy, k) => [jx + 0.18 * k, jy + 1.58 * k];
S[7] = (t, x) => {
  const s = x.s, jx = 330, jy = 860, k = 330;
  return { fr: "two", z: lerp(1, 1.05, ease(s / x.d)), at: [480, 1050],
    jun: { head: [jx, jy], k, sh: 0.25, near: { pose: "fist", grip: FISTC(jx, jy, k), ang: -30 } }, jf: { expr: ex(s, [[0, "startled"], [0.35, "uneasy", 0.4]]), look: tk(s, [[0, [0.9, 0]], [1.2, [0.9, 0]], [1.35, [0.3, 0.5]], [1.8, [0.9, 0]]]), dyaw: 10, droll: slow(t, 0.3) },
    mother: { head: [800, 925], k: 322, act: "heart", lean: 5 * seg(s, 0, 0.9), face: { expr: "hope", tears: clamp(0.2 + 0.35 * s), look: [-0.8, 0], talk: x.talk("L08", t), roll: -4 + 2 * slow(t, 0.4) } },
    arm: { side: -1, from: [1250, 1450], to: [660, 1480], k: 330, bend: 0.1, over: 28 } };   // over: the sleeve comes 28 px further down her arm, so little of the dark opening is seen
};
S[8] = (t, x) => {
  const s = x.s, w = (i, d) => { const v = x.word("L09", i); return v == null ? d : v - x.t0; }, sv = w(4, 1.85), rg = w(7, 2.06), jx = 395, jy = 895, k = 400;
  return { fr: "two", z: lerp(1, 1.1, ease(s / x.d)), at: [440, 1130],
    jun: { head: [jx, jy], k, near: { pose: "fistGap", grip: FISTC(jx, jy, k), ang: -40 } }, sliver: { glint: s > rg && s < rg + 0.7 ? (s - rg) / 0.7 : 0 }, jf: { expr: ex(s, [[0, "honest"], [w(1, 0.4), "love", 0.35], [sv - 0.1, "honest", 0.3]]), look: tk(s, [[0, [0.8, 0]], [sv, [0.8, 0]], [sv + 0.12, [0.1, 1]], [sv + 0.5, [0.1, 1]], [sv + 0.65, [0.8, 0]]]), dpitch: tk(s, [[sv, 0], [sv + 0.2, 9], [sv + 0.5, 9], [sv + 0.75, 0]]), dyaw: 6, talk: x.talk("L09", t) },
    mother: { head: [955, 900], k: 335, act: "free", face: { expr: ex(s, [[0, "hope"], [w(1, 0.4) + 0.35, "calm", 0.6], [sv, "sadSmile", 0.7]]), look: [-0.9, 0] } } };
};
S[9] = (t, x) => {
  const s = x.s, w = (i, d) => { const v = x.word("L10", i); return v == null ? d : v - x.t0; }, a = Math.min(0.75, w(3, 1.1) - 0.25), b = Math.max(a + 1.3, Math.min(a + 1.55, w(4, 1.75) + 0.3)), out = x.d - 0.8;
  if (s >= a && s < b) return { fr: "drop", z: lerp(1, 1.04, (s - a) / (b - a)), at: [520, 1200], drop: { u: clamp((s - a + 0.12) / 1.5) } };
  const tk1 = w(11, 4.4), gr = seg(s, tk1 - 0.35, tk1 - 0.05) * (1 - 0.35 * seg(s, out + 0.1, out + 0.5)), first = s < a, turn = seg(s, out, out + 0.24), st = clamp((s - out - 0.14) / 0.66) * 2, way = (Math.min(1, st) - 0.09 * Math.sin(2 * Math.PI * Math.min(1, st)) + (st > 1 ? st - 1 - 0.09 * Math.sin(2 * Math.PI * (st - 1)) : 0)) / 2, jx = 250 - 530 * way, jy = 880 - 14 * Math.abs(Math.sin(Math.PI * st));   // he turns to the way out, then two steps: head over the shoulders all the way
  return { fr: "two", z: first ? lerp(1, 1.02, s / a) : lerp(1.02, 1.09, ease((s - b) / (x.d - b))), at: [640, 880], order: ["jun", "mother"],
    jun: { head: [first ? 300 : jx, jy], k: 335, twist: -turn, lean: -2.5 * turn, near: { pose: "fist", grip: FISTC((first ? 300 : jx) - 16 * turn, jy, 335), ang: -30 } }, jf: { expr: ex(s, [[0, "honest"], [b, "uneasy", 0.1], [tk1 - 0.2, "startled", 0.2], [out, "ashamed", 0.25]]), look: tk(s, [[0, [0.9, 0]], [tk1, [0.9, 0]], [tk1 + 0.2, [0.5, 0.9]], [out, [-0.6, 0.6]]]), dyaw: 8 - 62 * turn, dpitch: 9 * turn },
    mother: { head: [720, 880], k: 400, act: "env", env: { notes: first ? 0.1 : 0.4, ang: -3 }, ...(!first ? { far: { pose: "flat", grip: [lerp(640, 400, gr), lerp(1400, 1330, gr)], bend: 1, ang: 190 } } : {}), lean: 5 * gr, face: { expr: "grave", look: [-0.8, 0], talk: x.talk("L10", t), pitch: 2 + 3 * gr } } };
};
S[10] = (t, x) => {
  const k = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") { const lk = tk(k, [[0.05, 0], [0.4, 0.7], [0.75, 0.7], [1.0, 1], [1.4, 1], [1.7, 0]]), tl = tk(k, [[0.4, 0], [0.65, 1], [0.95, 1], [1.4, 0]]);
    return { fr: "two", z: lerp(1, 1.05, k / d), at: [560, 950], mother: { head: [560, 870], k: 380, act: "env", look: lk, env: { notes: 0.35, ang: -3 }, twist: 0.5 * tl, face: { expr: ex(k, [[0, "calm"], [0.55, "grave", 0.25], [1.0, "fallen", 0.2]]), look: tk(k, [[0, [-0.2, 0.7]], [1.35, [-0.2, 1]], [1.6, [-1, -0.1]]]), roll: 8 * tl, blink: k > 0.8 ? 0 : blinkAt(t, 9) } } }; }
  return { fr: "walkoff", z: lerp(1, 1.2, ease((k - 0.2) / 1.1)), at: [600, 1250], fist: { gap: seg(k, 0.35, 0.8), phase: 0.1 + 0.9 * Math.min(k, 0.75) + 0.2 * (1 - Math.exp(-Math.max(0, k - 0.75) * 3)) } };
};
S[2] = (t, x) => {
  const s = x.s, w = (i, d) => { const v = x.word("L02", i); return v == null ? d : v - x.t0; }, a = Math.min(w(4, 1.85), x.d - 1.3), op = (t0, bl) => seg(s, t0, t0 + 0.14) * (1 - Math.max(0, ...bl.map((b) => Math.max(0, 1 - Math.abs(s - b) / 0.1))));
  return { fr: "crack", z: lerp(1, 1.03, clamp(s / x.d)) * lerp(1, 1.2, ease((s - a + 0.1) / (x.d - a + 0.1))), at: [300, 760], crack: 0.68 * go(s, a - 0.1, a + 0.3, 0.05), open: [op(a + 0.5, [a + 1.12]), op(a + 0.24, [a + 0.86]), op(a + 0.72, [a + 1.3])], look: [0.25, lerp(0.6, 1, seg(s, a + 0.7, a + 0.9))],
    palm: { fall: clamp((s + 0.1) / 1.15), close: clamp((s - 1.55) / 0.65) } };
};
S[1] = (t, x) => {
  const s = x.s, roll = [[0.7, 3], [1.4, 7]], c = go(s, 0, 0.5, 0.05), fl = seg(s, 0.9, 1.35);
  return { fr: "street", ear: true, z: lerp(1, 1.05, ease(s / x.d)), at: [640, 1010],
    mei: { stops: [0.504, ...stopsOf(roll)], roll: steps(s, -2, roll), left: { pose: "lay", to: [MEIS[0] + (202 - 345) / 300 * MEIS[2] - 16 * (1 - c), MEIS[1] + (862 - 315) / 300 * MEIS[2] - 40 * (1 - c)] } },
    jh: { expr: { name: "lucky", open: 0.98, ly: 1.6, bi: 0.022, bo: -0.008, ms: 1.2 }, look: [-0.25, 1], droll: 1.5 * slow(t, 0.28), dpitch: 5 + 2 * seg(s, 0.8, 1.2) },
    env: { open: 0.06 + 0.3 * fl }, glint: s > 1.15 && s < 1.75 ? (s - 1.15) / 0.6 : null, ringUp: 0.8 + 0.5 * fl };
};
// 3: her hair. The lock hangs LEFT of the notch it was cut from, side by side; he looks at the lock, she is above and behind his eyes
S[3] = (t, x) => {
  const s = x.s, up = go(s, 0.12, 0.85, 0.05), tn = [[0.45, 4], [1.0, 9]], q0 = [520, 1575], P1 = [240, 735], hair = x.word("L03", 2) - x.t0, sw = up < 0.98 ? -16 * Math.sin(Math.PI * clamp((s - 0.12) / 0.75)) : 0, swing = sw + 13 * Math.sin((s - 0.8) * 5.2) * Math.exp(-Math.max(0, s - 0.8) * 1.5) * (s > 0.8 ? 1 : 0);
  const g = [lerp(q0[0], P1[0], up) - 60 * Math.sin(Math.PI * up), lerp(q0[1], P1[1], up)];
  return { fr: "street", z: lerp(1.12, 1.16, ease(s / x.d)), at: [470, 980], nearTop: true, ring: false,
    mei: { stops: stopsOf(tn), roll: 6 + steps(s, 0, tn) * 0.4, yaw: steps(s, 0, tn), look: steps(s, [0.25, 0.45], [[0.45, [0, 0.7]], [1.0, [-0.3, 0.9]]]), gapLit: seg(s, 0.8, 1.05), left: { pose: "lay", to: [430, 1330], ang: 24 } },
    jun: { near: { pose: "pinch", grip: g, free: true, elbow: [lerp(215, 122, up), lerp(1700, 1125, up)], ang: lerp(-50, -52, up), side: 1 } },
    jh: { expr: ex(s, [[0, { name: "puzzled" }], [hair, "uneasy", 0.3]]), look: tk(s, [[0, [-0.4, 0.9]], [0.7, [-0.9, 0]]]), dyaw: -tk(s, [[0.15, 0], [0.75, 52]]), dpitch: -tk(s, [[0.15, 0], [0.8, 20]]), droll: -tk(s, [[0.15, 0], [0.8, 18]]), dx: -60 * seg(s, 0.15, 0.75), talk: x.talk("L03", t) },
    env: { open: 0.95, notes: 0.5 },
    lock: (b) => RX.hairLock({ x: b.at.near.grip[0], y: b.at.near.grip[1], k: 400, len: 0.62, swing, t, thick: 1.25 }).svg };
};

export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export function stateOf(shot, t, x) { return S[shot](t, x); }
export function draw(shot, t, x) { const s = stateOf(shot, t, x); return FR[s.fr](s, t, x); }

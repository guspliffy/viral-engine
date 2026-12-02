// Shots 7-11 (kitchen, 14.40-43.06 s): board builder B. Contract: /tmp/claude-0/perchta/BOARD-CONTRACT.md
import { L, S, P, standin, fin, cam, camFace, E, ramp, seg, pulse, breath, blinkAt, lerp, clamp, out, n, hash } from "./pe-kit.mjs";

// ---- the supper table. The set draws only the table's front slab (y 1390-1426); the children sit behind it on the far bench. A table-top surface is added
// in set px from the slab back to a far edge FE; the children (floor KFLOOR, k KK) are clipped at that edge, their hands lie on it.
const FE = 1250, SEPPX = 750, LENIX = 890, KFLOOR = 1540, KK = 4.4;
const PINE = S.OBJ.pineL, PINES = S.OBJ.pineS;
const toSet = (c, p) => ({ x: c.x + (p.x - 540) / c.z, y: c.y + (p.y - 960) / c.z });
const tableTop = (c, inner = "") => S.frame(c, `<path d="M392,${FE} L958,${FE} L1020,1426 L330,1426 Z" fill="${PINE}" stroke="#2a1d3e" stroke-width="${2.6 / c.z}" stroke-linejoin="round"/>`
  + Array.from({ length: 6 }, (_, i) => `<path d="M${lerp(392, 958, (i + 1) / 7)},${FE} L${lerp(330, 1020, (i + 1) / 7)},1426" stroke="${PINES}" stroke-width="${3 / c.z}" opacity="0.7"/>`).join("")
  + `<path d="M392,${FE} L958,${FE}" stroke="#f0d09a" stroke-width="${5 / c.z}" opacity="0.8"/>`
  + `<path d="M330,1426 L1020,1426" stroke="#2a1d3e" stroke-width="${2.6 / c.z}"/>`
  + `<circle cx="205" cy="1390" r="420" fill="url(#ppwarm)" opacity="0.5" style="mix-blend-mode:screen"/>`
  + lamp(940, 1418) + inner);
const lamp = (x, y) => `<g transform="translate(${x},${y}) scale(1.6)"><path d="M-14,0 L14,0 L10,-8 L-10,-8 Z" fill="#c9a24a" stroke="#2a1d3e" stroke-width="1.4"/><path d="M-9,-8 L-12,-34 Q0,-44 12,-34 L9,-8 Z" fill="#ffe8b0" opacity="0.95" stroke="#2a1d3e" stroke-width="1.4"/><path d="M0,-12 q-4,-8 0,-16 q4,8 0,16 Z" fill="#ffb040"/></g>`;
const behind = (c, id, svg, fe = FE) => `<clipPath id="${id}"><rect x="-400" y="-400" width="2400" height="${960 + (fe + 3 - c.y) * c.z + 400}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
const slotAt = (c, x, y, k) => ({ x: 540 + (x - c.x) * c.z, y: 960 + (y - c.y) * c.z, k: k * c.z });
const sp = (c, p, k, st) => S.frame(c, ""), unused = null;
// a prop drawn in set px inside the camera
const prop = (c, fn, x, y, k, st = {}) => S.frame(c, fn(x, y, k, st));
const fc = (p, r) => ({ x: p[0], y: p[1], r });

export function shot7(x) {
  const t = x.t, wide = t < 17.6, ladlePhase = t;
  const c = wide ? { x: 675, y: 1127, z: 1.07 * lerp(1, 1.03, clamp((t - 14.4) / 3.2)) } : { x: 697, y: 1141, z: 3.1 };
  const base = S.kitchen(c, t, { light: "stoveEve", pot: 0, sillBowl: null });   // FIX 19: the sill is empty until Mama sets the bowl in shot 8
  const mk = base.screen.mama;
  const sp_ = slotAt(c, SEPPX, KFLOOR, KK), ln_ = slotAt(c, LENIX, KFLOOR, KK);
  // --- Mama
  let mpose = "pot-bang", mst = {};
  if (t < 15.5) mst = { potBang: 1 - ramp(t, 14.45, 14.95) };
  else if (t < 17.6) { // two scoops, ONE continuous pose (FIX 27): dip in the pot, ease up over Sepp's bowl (0.2 s), hold, ease down (0.2 s); the ladle stirs smoothly; 17.0-17.6 stays in the pot
    const v = (((t - 15.6) % 0.7) + 0.7) % 0.7, mix = t < 17.0 ? E((v - 0.2) / 0.2) * (1 - E((v - 0.5) / 0.2)) : 0;
    mpose = "ladle-scoop"; mst = { m: mix, ladle: t < 15.6 ? 0.2 : t < 17.0 ? 0.2 + 0.9 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t - 15.6) / 0.7)) : lerp(0.2, 0.3, ramp(t, 17.0, 17.2)) };
  }
  else { const fl = pulse(t, 19.1, 19.45); mpose = "ladle-point"; mst = { point: 1, pointDrop: 0.35 * fl }; }
  const mm = wide ? { x: mk.x, y: mk.y, k: mk.k } : { x: -540, y: 2760, k: 15 };
  const m = P.mama({ ...mm, pose: mpose, ...mst, view: wide ? undefined : 130, blink: blinkAt(t, [15.3, 18.6]) }, t);
  // --- Sepp and Leni
  const seppLook = t < 17.0 ? { lookY: -0.7 } : t < 17.7 ? { lookY: 0.8, look: -0.6 } : { lookY: 0, look: -0.9 };
  const se = P.sepp({ x: sp_.x, y: sp_.y, k: sp_.k, flip: -1, pose: "fish-poke", pk: E((t - 16.0) / 0.2) * (1 - E((t - 16.3) / 0.2)), slump: 0.25,   // FIX 27: Sepp's elbow eased in/out, 0.2 s after Mama's moves
       blink: blinkAt(t, [16.7, 18.9]), ...seppLook }, t);
  const le = P.leni({ x: ln_.x, y: ln_.y, k: ln_.k, flip: -1, pose: "seated-supper", blink: blinkAt(t, [15.9, 19.4]) }, t);
  // table things (set px): bowls and the fish plate under Sepp's poking hand
  const bowlSt = t < 16.0 ? "clean" : t < 16.7 ? "half" : "full";
  const wr = toSet(c, { x: se.anchors.wrR[0] ?? 0, y: se.anchors.wrR[1] ?? 0 });
  const things = S.frame(c, S.bowl(SEPPX - 70, FE + 62, 4.6, { state: bowlSt }) + S.fishPlate(SEPPX + 62, FE + 60, 4.6, {}) + S.bowl(LENIX - 60, FE + 62, 4.6, { state: "full" }));
  const faces = [fc([se.anchors.head[0], se.anchors.head[1]], 110), fc([le.anchors.head[0], le.anchors.head[1]], 110), fc([m.anchors.head[0], m.anchors.head[1]], 110)];
  const potExtra = (mpose === "ladle-point") ? S.pot(m.anchors.hip[0] + 26 * mm.k, mm.y - 75 * mm.k, mm.k, { steam: 1, t }) : "";
  return out(fin(base.svg + tableTop(c) + things + behind(c, "cl7", le.svg + se.svg) + potExtra + m.svg), faces);
}

// ---------------------------------------------------------------- shot 8
export function shot8(x) {
  const t = x.t;
  if (t < 22.6) {
    const c = { x: 740, y: 900, z: lerp(2.0, 2.06, clamp((t - 20.2) / 2.4)) };
    const sb = seg(t, 20.5, 22.0);                                   // the bowl travels to the outer sill, the last 0.3 s down onto the ledge (FIX 9)
    const rel = seg(t, 22.0, 22.2), up = seg(t, 22.2, 22.6);          // hands open and come off 0.2 s, then she straightens and lowers her arms 0.4 s; the held bowl prop never moves after sb = 1
    const base = S.kitchen(c, t, { light: "stoveEve", pot: 0, sillBowl: null });
    const mp = slotAt(c, 560, 1425, 4.6);
    const m = P.mama({ x: mp.x, y: mp.y, k: mp.k, pose: "set-bowl", setBowl: sb, rel, up, shiver: 0, blink: blinkAt(t, [21.0, 22.3]), lookY: t > 21.9 ? 0.6 : -0.8 }, t);
    // window closing at 22.6: the sashes swing shut as a dark glass pane sliding in
    const faces = [fc(m.anchors.head, 130)];
    return out(fin(base.svg + m.svg), faces);
  }
  const u = t - 22.6, z = lerp(1.0, 1.1, clamp(u / 2.8));
  const c = { x: 540 + (620 - 540) * (1 - 1 / z) * 0.0, y: 960, z };
  const cx = 620 - (620 - 540) / z, cy = 1100 - (1100 - 960) / z;     // push toward the nearest print (620,1100)
  const cc = { x: cx, y: cy, z };
  const w = S.windowIn(cc, t, { light: "duskSill" });
  // gust lifting snow dust off the prints at 23.5; two tiny eye glints in the tree line, one blink at 24.6
  let ov = "";
  const g = pulse(t, 23.3, 24.2);
  for (let i = 0; i < 14; i++) { const a = hash(i * 3) * 6.28, px = 480 + hash(i) * 280, py = 1120 + hash(i + 7) * 120 - g * (30 + 70 * hash(i + 2)), op = g * 0.7; if (op > 0.02) ov += `<circle cx="${n(px + g * 60 * hash(i + 4))}" cy="${n(py)}" r="${n(3 + 3 * hash(i + 5))}" fill="#f6eaff" opacity="${n(op)}"/>`; }
  const eyeOpen = 1 - pulse(t, 24.5, 24.7);
  ov += `<circle cx="420" cy="770" r="${n(3 * eyeOpen + 0.01)}" fill="#f0d0ff"/><circle cx="450" cy="772" r="${n(3 * eyeOpen + 0.01)}" fill="#f0d0ff"/>`;
  return out(fin(S.frame(cc, w.svg) + S.frame(cc, ov), 0.3), []);
}

// ---------------------------------------------------------------- shot 9
export function shot9(x) {
  const t = x.t;
  const flakes = (cc, t0, seed) => { let o = ""; for (let i = 0; i < 8; i++) { const ph = clamp(((t - t0) * 0.5 + hash(i + seed) * 0.6) % 1.4); o += `<circle cx="${n(380 + hash(i * 3 + seed) * 300 + ph * 20)}" cy="${n(700 + ph * 160)}" r="${n(3 + 2 * hash(i + seed + 5))}" fill="#fff" opacity="${n((1 - ph) * 0.8)}"/>`; } return S.frame(cc, o); };
  const sweep = (cc, t0) => { const u = (t - t0) / 0.4; if (u < 0 || u > 1) return ""; const sx = lerp(360, 720, u); return S.frame(cc, `<clipPath id="swp"><ellipse cx="540" cy="470" rx="190" ry="150"/></clipPath><g clip-path="url(#swp)"><path d="M${sx - 40},330 L${sx + 10},330 L${sx - 50},620 L${sx - 100},620 Z" fill="#fff" opacity="0.55"/></g>`); };
  if (t < 31.4) {
    const v = t < 27.6 ? 0 : t < 29.8 ? 1 : 2, t0 = [25.4, 27.6, 29.8][v], u = t - t0;
    const cc = v === 0 ? { x: 540, y: 960, z: lerp(1, 1.05, clamp(u / 2.2)) } : v === 1 ? { x: 540 + 30 * seg(u, 0, 2.2), y: 960, z: 1 } : { x: 540, y: 960, z: lerp(1, 1.08, clamp(u / 1.6)) };
    const w = S.sillOut(S.CAM.sillDown && cc, t, { bowl: "clean", night: [3, 7, 11][v], light: "dawnSill" });
    return out(fin(w.svg ? S.frame(cc, w.svg) + flakes(cc, t0 + 0.2, v * 11) + sweep(cc, t0 + 1.0) : "", 0.28), []);
  }
  const u = t - 31.4, z = lerp(1.3, 1.43, clamp(u / 3.46));
  const cc = { x: 540, y: 883, z };
  const w = S.sillOut(cc, t, { bowl: "full", night: 3, light: "duskSill" });
  return out(fin(w.svg, 0.34), []);
}

// ---------------------------------------------------------------- shot 10
export function shot10(x) {
  const t = x.t;
  if (t < 37.26) {
    const z = 4.3 * lerp(1, 1.04, clamp((t - 34.86) / 2.4)), hx = SEPPX - 6.1 * KK, hy = KFLOOR - 94.9 * KK;
    const c = { x: hx - 20 / z, y: hy + 60 / z, z };
    const base = S.kitchen(c, t, { light: "stoveEve", pot: 0 });
    const sp_ = slotAt(c, SEPPX, KFLOOR, KK);
    const eyeUp = ramp(t, 36.6, 36.95);
    const look = t < 36.1 ? { lookY: -0.8 } : t < 36.6 ? { lookY: -0.3 } : { lookY: -0.8 + 1.7 * eyeUp };
    const se = P.sepp({ x: sp_.x, y: sp_.y, k: sp_.k, flip: -1, pose: "fish-poke", slump: 0.4, blink: blinkAt(t, [36.4]), ...look }, t);
    const slide = 30 * seg(t, 35.4, 35.8), wr_ = toSet(c, { x: se.anchors.wrR[0], y: se.anchors.wrR[1] });
    if (process.env.DBG) console.error('wrR', JSON.stringify(wr_), 'FE', FE, 'plate', SEPPX + 72 + slide / z);
    const things = S.frame(c, S.bowl(SEPPX + 70, FE + 62, 4.6, { state: "full" }) + S.fishPlate(wr_.x - 40 - slide / z, FE + 50, 4.6, {}));
    return out(fin(base.svg + tableTop(c) + things + behind(c, "cl10", se.svg), 0.34), [fc(se.anchors.head, 230)]);
  }
  const u = t - 37.26, z = lerp(1.15, 1.22, clamp(u / 2.6));
  const c = { x: 280, y: 926 - 40 * seg(u, 0, 2.6) / z, z };
  const base = S.kitchen(c, t, { light: "stoveEve", pot: 0 });
  const g = pulse(t, 39.0, 39.5);
  const drip = g > 0 ? S.frame(c, `<ellipse cx="352" cy="${n(640 + 70 * (1 - g))}" rx="3.4" ry="5" fill="#ffe9a0" opacity="${n(g)}"/><circle cx="351" cy="${n(638 + 70 * (1 - g))}" r="1.6" fill="#fff"/>`) : "";
  return out(fin(base.svg + drip, 0.34), []);
}

// ---------------------------------------------------------------- shot 11
// SOL2 R1-2: the sausage link at x 286 of the set (hook (286,578), top 588, chord 138, ink 34 / meat 28 / shade 8 / red 5 widths over the cam zoom), redrawn in shot 11 because the hand has to carry it.
// It hangs LINK_DY lower on a longer string there (Sepp's arm tops out at 167 cm, the set link ends at 183). The fist holds it at 0.8 of its length (the end sticks out below the fist, hidden by the forearm);
// pulled, the link swings round that grip until its end points at the mouth (behind the head), the string stretches; after the release it springs back on the string.
const LINK_DX = 8, LINK_DY = 100, HOOK = [286, 578], LB = [[0, 0], [-19.6, 48.3], [14, 99.4], [-8.4, 138]], GF = 0.7, A0 = Math.atan2(138, -8.4) * 180 / Math.PI;
const bz = (P, u) => { const a = [0, 1, 2].map((i) => [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]), b = [0, 1].map((i) => [lerp(a[i][0], a[i + 1][0], u), lerp(a[i][1], a[i + 1][1], u)]); return [P[0], a[0], b[0], [lerp(b[0][0], b[1][0], u), lerp(b[0][1], b[1][1], u)]]; };
const lerpA = (a, b, u) => a + (b - a) * u;
// the link's pose while held: top T and rotation th (deg), from the fist G and the mouth M (set px) and the pull u 0..1
function linkHeld(G, M, u) {
  const am = Math.atan2(M[1] - G[1], M[0] - G[0]) * 180 / Math.PI, a = lerpA(A0, am, u), Lc = Math.hypot(LB[3][0], LB[3][1]), r = a * Math.PI / 180;
  return { T: [G[0] - GF * Lc * Math.cos(r), G[1] - GF * Lc * Math.sin(r)], th: a - A0 };
}
const linkSvg = (c, t, hold, relSt) => {
  const zk = Math.max(0.7, c.z), rest = [286 + LINK_DX, 588 + LINK_DY], bitten = t >= 40.86, wi = (v) => n(v / zk);
  const grab = ramp(t, 40.55, 40.65), tau = Math.max(0, t - 41.0);
  let T, th;
  if (t < 41.0) { T = [lerp(rest[0], hold.T[0], grab), lerp(rest[1], hold.T[1], grab)]; th = hold.th * grab; }
  else { const d = Math.exp(-5 * tau) * Math.cos(10 * tau), dec = d < 0 ? d * 0.5 : d; T = [rest[0] + (relSt.T[0] - rest[0]) * dec, rest[1] + (relSt.T[1] - rest[1]) * dec]; th = relSt.th * dec + 7 * Math.exp(-2.2 * tau) * Math.sin(9 * tau) * (1 - Math.exp(-tau * 30)); }
  const P = bitten ? bz(LB, 0.9) : LB, d = `M0,0 C${n(P[1][0])},${n(P[1][1])} ${n(P[2][0])},${n(P[2][1])} ${n(P[3][0])},${n(P[3][1])}`;
  const taut = Math.hypot(T[0] - HOOK[0], T[1] - HOOK[1]) > 120, ln = `M${HOOK[0]},${HOOK[1]} L${n(T[0])},${n(T[1])}`;
  let g = (taut ? `<path d="${ln}" stroke="#15111d" stroke-width="${wi(5.4)}" stroke-linecap="round"/>` : "") + `<path d="${ln}" stroke="#efe6d6" stroke-width="${wi(3)}" stroke-linecap="round"/>`;
  g += `<g transform="translate(${n(T[0])},${n(T[1])}) rotate(${n(th)})"><path d="${d}" fill="none" stroke="#15111d" stroke-width="${wi(34)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${S.OBJ.wurst}" stroke-width="${wi(28)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${S.OBJ.wurstS}" stroke-width="${wi(8)}" stroke-linecap="round" transform="translate(8,4)" opacity="0.8"/><path d="${d}" fill="none" stroke="#c0583e" stroke-width="${wi(5)}" stroke-linecap="round" transform="translate(-7,0)"/>`;
  if (bitten) { const e = P[3]; g += `<ellipse cx="${n(e[0])}" cy="${n(e[1])}" rx="${wi(17)}" ry="${wi(12)}" fill="#d98a7a" stroke="#15111d" stroke-width="${wi(3)}" transform="rotate(8 ${n(e[0])} ${n(e[1])})"/><circle cx="${n(e[0] - 5)}" cy="${n(e[1] + 1)}" r="${wi(3)}" fill="#f3e6dc"/><circle cx="${n(e[0] + 6)}" cy="${n(e[1] - 1)}" r="${wi(2.4)}" fill="#f3e6dc"/>`; }
  else g += `<path d="M${n(LB[3][0])},${LB[3][1] + 6} q4,14 -2,22" fill="none" stroke="#efe6d6" stroke-width="${wi(3)}" stroke-linecap="round"/>`;
  return g + `<path d="M-12,6 h24" stroke="#efe6d6" stroke-width="${wi(4)}"/></g>`;
};
const c11 = (t) => ({ x: 245, y: 1217, z: lerp(1.2, 1.25, clamp((t - 39.86) / 2.7)) });
const sepp11 = (t) => { const c = c11(t), sp_ = slotAt(c, 262, 1660, 5.09); return P.sepp({ x: sp_.x, y: sp_.y, k: sp_.k, pose: "stool-climb", cT: t, blink: t > 42.3 ? blinkAt(t, [42.45]) : 0 }, t); };
const heldAt = (t) => { const c = c11(t), se = sepp11(t), h = toSet(c, { x: se.anchors.wrR[0], y: se.anchors.wrR[1] }), m = toSet(c, { x: se.anchors.mouth[0], y: se.anchors.mouth[1] }); return linkHeld([h.x - 6, h.y - 25], [m.x, m.y], seg(t, 40.72, 40.86)); };
let relSt = null;

export function shot11(x) {
  const t = x.t;
  if (t < 42.55) {
    const c = c11(t);
    const base = S.kitchen(c, t, { light: "stoveEve", pot: 0 });
    // FIX 2: one pose "stool-climb" for the whole shot (step up 39.9-40.5, reach, bite 40.8, chew, eased turn 41.9-42.3); the rig keeps it in the floor frame
    const se = sepp11(t);
    // SOL2 R1-2: the set's link at x 286 is cut out of the base svg and redrawn by linkSvg (fist closes on it, pulls it to the mouth, bite 40.86, release 41.0, springs back)
    const bs = base.svg.replace(/<path d="M286,664 C[^"]*"[^>]*>/g, "").replace(/<path d="M286,652 L286,668"[^>]*>/, "").replace(/<path d="M274,670 h24"[^>]*>/, "").replace(/<path d="M277\.\d*,808 q4,14 -2,22"[^>]*>/, "");
    if (t >= 41.0 && !relSt) relSt = heldAt(41.0);
    const w = S.frame(c, linkSvg(c, t, t < 41.0 ? heldAt(t) : null, relSt));
    return out(fin(bs + w + se.svg, 0.34), [fc(se.anchors.head, 120)]);
  }
  const z = 3.5, c = { x: 967, y: 980, z };
  const base = S.kitchen(c, t, { light: "stoveEve", pot: 0 });
  const lp = slotAt(c, 1010, 1470, 4.1);
  const door = S.frame(c, `<rect x="1070" y="300" width="300" height="1300" fill="#241a38"/><rect x="1056" y="300" width="22" height="1300" fill="#4a2a20" stroke="#1b1a38" stroke-width="${3 / z}"/>`);
  const le = P.leni({ x: lp.x, y: lp.y, k: lp.k, flip: -1, pose: "at-door", expr: "L-watch", mouth: "rest", face: { open: 1, look: -0.8, mouth: { type: "rest", w: 1, h: 1 } }, blink: blinkAt(t, [42.95]), lookY: 0, look: -0.8, browOut: 0.9 * ramp(t, 42.62, 42.72), headTilt: 5 * pulse(t, 42.7, 43.06) }, t);
  return out(fin(base.svg + door + le.svg, 0.34), [fc(le.anchors.head, 150)]);
}

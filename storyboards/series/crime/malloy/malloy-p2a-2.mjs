// Iron Mike Malloy board, PART 2a slice 2: S25-S27 (49.75-55.35 s at 1x). Builder p2a-2, 4 Dec 2026. Spec: SHOT-SPEC-P2.md S25-S27.
// Contract: BOARD-CONTRACT.md. One owner: this file. No lib edits.
// Local helpers (lib gaps): topdown sandwich / tin / dropper / sleeves (S25 is a flat top-down plate drawn in page px over barSet(A13s25));
// handPx (solve a kit hand's wrist onto a pixel target), headAt (place a kit figure by its head pixel), sandwichFront (bitten sandwich, S26).
// Captions: the P2 blocks carry no CAP line, so every line sits at y 330 (above the 640 face line), phrases from STORY.md.
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, stand, sitToStand, joints } from "../../../../tools/svg2d/lib/kit.mjs";
import { mitten } from "../../../../tools/svg2d/lib/kit/mitten.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, CAST } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (t, a, b) => E((t - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330, INK = "#24181A";
// contract cam: (cx, cy) goes to screen centre, so a push about a fixed point P with scale z needs c = P - (P - centre) / z
const pushAbout = (P, z) => ({ z, cx: P[0] - (P[0] - 540) / z, cy: P[1] - (P[1] - 960) / z });
const MA = mikeCh("A"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();

// ---------------------------------------------------------------- helpers
// place a kit figure so its head joint lands on a page pixel
function headAt(ch, pose, k, yaw, hx, hy, owner, extra = {}) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw }).Jp.head;
  return { x: hx - j[0], y: hy - j[1], k, yaw, owner, ...extra };
}
// move a hand's wrist (pose.hands[S].at, figure space) until the projected wrist sits on a page pixel (Newton on x, y; z fixed)
function handPx(ch, pose, at, S, tgt, hp = "hold", elbowDelta = [0, -0.5, -0.4]) {
  const h = { ...(pose.hands?.[S] ?? {}) }; let a = [...h.at];
  const wr = (q) => { const p = { ...pose, hands: { ...pose.hands, [S]: { ...h, at: q, elbow: [q[0] + elbowDelta[0], q[1] + elbowDelta[1], q[2] + elbowDelta[2]], pose: hp } } }; return joints(ch, p, at).Jp["wrist" + S]; };
  for (let it = 0; it < 8; it++) {
    const w0 = wr(a), ex = tgt[0] - w0[0], ey = tgt[1] - w0[1]; if (Math.hypot(ex, ey) < 1.5) break;
    const d = 0.04, wx = wr([a[0] + d, a[1], a[2]]), wy = wr([a[0], a[1] + d, a[2]]);
    const J = [[(wx[0] - w0[0]) / d, (wy[0] - w0[0]) / d], [(wx[1] - w0[1]) / d, (wy[1] - w0[1]) / d]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    if (Math.abs(det) < 1e-6) break;
    a = [a[0] + (J[1][1] * ex - J[0][1] * ey) / det, a[1] + (-J[1][0] * ex + J[0][0] * ey) / det, a[2]];
  }
  return { ...h, at: a, elbow: [a[0] + elbowDelta[0], a[1] + elbowDelta[1], a[2] + elbowDelta[2]], pose: hp };
}
const seated = (ch, seat) => sitToStand(1, { seat, dir: "down", t0: 0, dur: 1 }, ch.prop);
const bread = (x, y, w, h, sx = 1, sy = 1, bright = 1) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sx)} ${n(sy)})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="46" fill="#B07A3C" stroke="${INK}" stroke-width="7"/><rect x="${-w / 2 + 20}" y="${-h / 2 + 20}" width="${w - 40}" height="${h - 40}" rx="34" fill="${bright ? "#F6DCA0" : "#E8C688"}" stroke="#C99A58" stroke-width="3"/><circle cx="${-w * 0.2}" cy="${-h * 0.15}" r="5" fill="#D9B27A"/><circle cx="${w * 0.12}" cy="${h * 0.18}" r="6" fill="#D9B27A"/><circle cx="${w * 0.25}" cy="${-h * 0.2}" r="4" fill="#D9B27A"/></g>`;
// one top-down sardine: body along +x, tail at -x; flip = tail angle (deg)
function sardine(x, y, rot, s = 1, flip = 0) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s)})"><path d="M-62,0 L-92,${n(-22 + flip * 0.5)} L-90,${n(20 + flip * 0.5)} Z" fill="#7C838A" stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="rotate(${n(flip)} -62 0)"/><ellipse cx="0" cy="0" rx="72" ry="21" fill="#9BA3AA" stroke="${INK}" stroke-width="6"/><path d="M-50,6 Q0,18 56,6" stroke="#C7CDD2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-40,-8 Q0,-14 44,-8" stroke="#6E757C" stroke-width="3" fill="none"/><circle cx="52" cy="-4" r="5" fill="#EEE" stroke="${INK}" stroke-width="2.5"/><circle cx="53" cy="-4" r="2.2" fill="${INK}"/></g>`;
}
function tin(x, y) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(-8)"><rect x="-112" y="-78" width="224" height="156" rx="26" fill="#B7B7A6" stroke="${INK}" stroke-width="7"/><rect x="-94" y="-60" width="188" height="120" rx="18" fill="#3A3A34" stroke="${INK}" stroke-width="4"/><rect x="-90" y="-56" width="180" height="112" rx="16" fill="#8A6A30" opacity="0.6"/>`
    + sardine(-6, -22, 4, 0.9) + sardine(4, 22, -3, 0.9) + `<path d="M104,-60 Q170,-96 150,-30 Q136,6 118,-18 Q108,-34 126,-40" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M104,-60 Q170,-96 150,-30 Q136,6 118,-18 Q108,-34 126,-40" stroke="#D8D8C6" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
const fly = (x, y, sc, a) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)}) rotate(${n(a)})"><ellipse cx="0" cy="0" rx="10" ry="7" fill="#2A2420" stroke="${INK}" stroke-width="2.5"/><path d="M-3,-6 L-12,-17 M3,-6 L10,-18" stroke="#2A2420" stroke-width="3" stroke-linecap="round"/></g>`;
// jacket sleeve from the top edge to the cuff (x0 = top centre, x1 = cuff centre, y1 = cuff bottom, w = top half width, hw = cuff half width): curved sides,
// fabric folds, a shirt cuff band and a button; drawn AFTER the mitten so the cuff covers the wrist (no gap)
const sleeve = (x0, x1, y1, w = 76, hw = 54) => {
  const m = (a, b, u) => a + (b - a) * u, yc = y1 - 30, bw = hw + 7;
  const L = (u) => [n(m(x0 - w, x1 - hw, u) - 7 * Math.sin(u * Math.PI)), n(m(-30, yc, u))], Rr = (u) => [n(m(x0 + w, x1 + hw, u) + 7 * Math.sin(u * Math.PI)), n(m(-30, yc, u))];
  const us = [0, 0.25, 0.5, 0.75, 1], pl = us.map((u) => L(u).join(",")), pr = us.map((u) => Rr(u).join(",")).reverse();
  let s = `<path d="M${pl.join(" L")} L${pr.join(" L")} Z" fill="#A07E4E" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M${n(x0 - w * 0.55)},-30 Q${n(m(x0 - w * 0.55, x1 - hw * 0.5, 0.5))},${n(yc * 0.5)} ${n(x1 - hw * 0.5)},${n(yc - 6)} L${n(x1 - hw * 0.1)},${n(yc - 6)} Q${n(m(x0 - w * 0.2, x1, 0.5))},${n(yc * 0.5)} ${n(x0 - w * 0.15)},-30 Z" fill="#B99562" opacity="0.7"/>`;
  s += `<path d="M${n(x1 + hw * 0.2)},-30 L${n(x1 + hw * 0.55)},${n(yc - 4)} L${n(x1 + hw)},${n(yc - 4)} L${n(x0 + w)},-30 Z" fill="#7A5F3A" opacity="0.45"/>`;
  for (const [u, d] of [[0.3, 1], [0.52, -1], [0.72, 1]]) { const yy = m(-30, yc, u), xa = m(x0 - w, x1 - hw, u) + 10, xb = m(x0 + w, x1 + hw, u) - 10; s += `<path d="M${n(xa)},${n(yy)} Q${n((xa + xb) / 2)},${n(yy + 14 * d)} ${n(xb)},${n(yy - 4 * d)}" stroke="#6A4F2E" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  s += `<rect x="${n(x1 - bw)}" y="${n(yc - 4)}" width="${n(bw * 2)}" height="38" rx="12" fill="#E9DEC4" stroke="${INK}" stroke-width="6"/><path d="M${n(x1 - bw + 8)},${n(yc + 22)} L${n(x1 + bw - 8)},${n(yc + 22)}" stroke="#CDBE9C" stroke-width="5"/><circle cx="${n(x1 + bw * 0.55)}" cy="${n(yc + 15)}" r="5" fill="#5A4A32" stroke="${INK}" stroke-width="2.5"/>`;
  return s;
};
const mit = (x, y, ang, sc, pose, owner) => mitten({ x, y, ang, scale: sc, pose, owner, skin: CAST.skin, w: 6, line: INK });

export const shots = [];

// ================================================================ S25 49.75-52.13 Murphy builds the poisoned sandwich (top-down)
shots.push({
  id: "25", at: 49.75, end: 52.13, cap: cap(CY, "Then a sandwich of rotten sardines,|poison and carpet tacks."),
  fn: (u, x) => {
    const t = x.t;
    let s = barSet(camFor("A13s25"), t, { light: "N" });
    // bar top boards + two old glass rings fill the plate
    s += `<rect width="1080" height="1920" fill="#6A4A2E"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M0,${i * 230 + 30} L1080,${i * 230 + 30}" stroke="#4A3220" stroke-width="${i % 2 ? 5 : 8}"/><path d="M0,${i * 230 + 150} L1080,${i * 230 + 142}" stroke="#7E5A38" stroke-width="3" opacity="0.7"/>`;
    for (const [rx, ry, rr] of [[170, 1500, 74], [850, 1700, 62]]) s += `<ellipse cx="${rx}" cy="${ry}" rx="${rr}" ry="${rr}" fill="none" stroke="#3E2A1A" stroke-width="9" opacity="0.55"/><ellipse cx="${rx}" cy="${ry}" rx="${rr}" ry="${rr}" fill="none" stroke="#8A6A48" stroke-width="3" opacity="0.7"/>`;
    s += `<defs><radialGradient id="p25g"><stop offset="0" stop-color="#FFE9A8" stop-opacity="0.75"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="1020" r="420" fill="url(#p25g)"/>`;
    s += tin(290, 1160);
    // the bottom slice + shadow
    s += `<ellipse cx="552" cy="1040" rx="196" ry="170" fill="#2A1A0E" opacity="0.35"/>` + bread(540, 1020, 360, 330);
    // sardines flop onto the bread
    const SP = [[468, 985, -16, 50.05], [548, 1035, 9, 50.15], [618, 995, -7, 50.25]];
    for (const [sx, sy, sr, tl] of SP) {
      if (t < tl) continue;
      const q = cl((t - tl) / 0.1), land = E(q), fl = t > tl + 0.1 && t < tl + 0.3 ? 28 * Math.sin((t - tl - 0.1) / 0.2 * Math.PI) : 0;
      s += sardine(sx + 30 * (1 - land), sy - 380 * (1 - land) * (1 - land), sr + 40 * (1 - land), 1.2 - 0.2 * land, fl);
    }
    // three drops of poison land: stain + splash ring
    const DT = [[50.95, 512, 968], [51.10, 560, 1010], [51.25, 596, 1052]];
    for (const [td, dx, dy] of DT) {
      if (t >= td + 0.12) { s += `<ellipse cx="${dx}" cy="${dy}" rx="14" ry="10" fill="#2F4C86" stroke="${INK}" stroke-width="3"/>`; const r = cl((t - td - 0.12) / 0.15); if (r < 1) s += `<ellipse cx="${dx}" cy="${dy}" rx="${n(14 + 26 * r)}" ry="${n(10 + 19 * r)}" fill="none" stroke="#5B7EC4" stroke-width="4" opacity="${n(1 - r)}"/>`; }
    }
    // the dropper enters 50.60-50.90, drops, leaves 51.45-51.75 (Murphy's right mitten, pinch)
    const dIn = ramp(t, 50.60, 50.90), dOut = ramp(t, 51.45, 51.75), dy0 = -420 * (1 - dIn) - 420 * dOut, wob = 3 * Math.sin(t * 9) * dIn * (1 - dOut);
    if (dIn > 0 && dOut < 1) {
      const bx = 600 + wob, by = 560 + dy0;
      s += `<g transform="translate(${n(bx)} ${n(by)})"><path d="M-30,0 L-30,110 L-18,150 L-8,198 L8,198 L18,150 L30,110 L30,0 Z" fill="#2F4C86" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-30,0 L-30,110 L-18,150 L-8,198" fill="none" stroke="#1D3058" stroke-width="12" opacity="0.5"/><rect x="-22" y="-34" width="44" height="40" rx="14" fill="#2A2420" stroke="${INK}" stroke-width="5"/><path d="M0,40 C10,62 10,82 0,92 C-10,82 -10,62 0,40Z" fill="#E6D8B4" stroke="${INK}" stroke-width="3"/><rect x="-7" y="198" width="14" height="10" fill="#2A2420"/></g>`;
      s += mit(bx, by - 40, 180, 0.52, "pinch", "murphy.R") + sleeve(bx + 20, bx, by - 34, 70, 42);
      for (const [td, dx, dy] of DT) { const q = (t - td) / 0.12; if (q > 0 && q < 1) { const yy = by + 214 + (dy - by - 214) * q; s += `<path d="M${n(dx + (bx - dx) * (1 - q))},${n(yy - 22)} C${n(dx + (bx - dx) * (1 - q) + 9)},${n(yy)} ${n(dx + (bx - dx) * (1 - q) + 8)},${n(yy + 10)} ${n(dx + (bx - dx) * (1 - q))},${n(yy + 12)} C${n(dx + (bx - dx) * (1 - q) - 8)},${n(yy + 10)} ${n(dx + (bx - dx) * (1 - q) - 9)},${n(yy)} ${n(dx + (bx - dx) * (1 - q))},${n(yy - 22)}Z" fill="#2F4C86" stroke="${INK}" stroke-width="3"/>`; } }
    }
    // the top slice in Murphy's left mitten: raised at the left, then over the bread (51.30-51.60), pressed 15 % (51.65-51.85)
    const mv = ramp(t, 51.30, 51.60), pr = ramp(t, 51.65, 51.85);
    const tx = 330 + (540 - 330) * mv, ty = 800 + (1020 - 800) * mv, lift = 1 - mv, sY = 1 - 0.15 * pr, sX = 1 + 0.04 * pr;
    s += `<ellipse cx="${n(tx + 14)}" cy="${n(ty + 24 + 20 * lift)}" rx="${n(196 * (1 + 0.04 * lift))}" ry="${n(170 * (1 + 0.04 * lift))}" fill="#2A1A0E" opacity="${n(0.3 - 0.1 * lift)}"/>`;
    if (pr > 0.2) s += `<g transform="translate(${n(tx + 190 * sX)} ${n(ty + 30)}) rotate(-14)"><path d="M0,-6 L36,-14 L40,6 L0,10Z" fill="#8A9096" stroke="${INK}" stroke-width="5" opacity="${n(cl((pr - 0.2) * 2))}" stroke-linejoin="round"/></g>`;
    s += bread(tx, ty, 360, 330, sX * (1 + 0.04 * lift), sY * (1 + 0.04 * lift), 1);
    const hy = ty - 165 * sY - 66, press = pr;
    const wl = hy + 16 * press;
    s += mit(tx, wl, 180, press > 0 || t > 51.62 ? 0.74 : 0.66, t > 51.6 ? "open" : "hold", "murphy.L") + sleeve(tx - 20, tx, wl + 8, 76, 52);
    // flies circle from 50.55 (r 110 about (540, 960), 1.5 turns per s, depth wobble)
    if (t > 50.55) for (let i = 0; i < 3; i++) { const a = (t - 50.55) * 1.5 * Math.PI * 2 + i * 2.094, r = 110 * (1 + 0.12 * Math.sin(t * 7 + i * 2)), sc = 1.7 * (1 + 0.35 * Math.sin(t * 5.5 + i * 1.7)); s += fly(540 + r * Math.cos(a), 960 + r * Math.sin(a) * 0.9, sc, a * 57.3 * 1.5 + t * 900 % 40); }
    return s;
  },
  cam: (u) => pushAbout([540, 1000], 1 + 0.10 * E(u / 2.38)),
});

// ================================================================ S26 52.13-53.85 Mike bites the tacks
// bitten sandwich, front view: two slices + sardine filling, a bite scooped from the bottom-right, 5 tack heads in the bite
// b = bite size 0..1 (0 = intact sandwich); w = width px; the bite grows from the camera-facing bottom-right corner
function sandwichFront(cx, cy, w, glintT, b = 1) {
  const h = w * 0.5;
  let s = `<g transform="translate(${n(cx)} ${n(cy)})"><path d="M${-w / 2},${-h * 0.42} Q${-w / 2},${-h * 0.5} ${-w * 0.4},${-h * 0.5} L${w * 0.4},${-h * 0.5} Q${w / 2},${-h * 0.5} ${w / 2},${-h * 0.42} L${w / 2},${-h * 0.08} L${-w / 2},${-h * 0.08} Z" fill="#E4BE7C" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M${-w / 2 + 6},${-h * 0.08} L${w / 2 - 6},${-h * 0.08} L${w / 2 - 6},${h * 0.1} L${-w / 2 + 6},${h * 0.1} Z" fill="#9BA3AA" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${-w / 2 + 14 + i * w / 4},${h * 0.0} Q${-w / 2 + 40 + i * w / 4},${-h * 0.04} ${-w / 2 + 66 + i * w / 4},${h * 0.0}" stroke="#6E757C" stroke-width="4" fill="none"/>`;
  s += `<path d="M${-w / 2},${h * 0.1} L${w / 2},${h * 0.1} L${w / 2},${h * 0.44} Q${w / 2},${h * 0.5} ${w * 0.4},${h * 0.5} L${-w * 0.4},${h * 0.5} Q${-w / 2},${h * 0.5} ${-w / 2},${h * 0.42} Z" fill="#E4BE7C" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  // the bite: a scalloped dark notch in the camera-facing edge (bottom-right), tacks inside
  if (b > 0.01) s += `<g transform="translate(${n(w * 0.3)} ${n(h * 0.5)}) scale(${n(b)}) translate(${n(-w * 0.3)} ${n(-h * 0.5)})"><path d="M${w * 0.1},${h * 0.5} Q${w * 0.14},${h * 0.18} ${w * 0.24},${h * 0.3} Q${w * 0.3},${h * 0.04} ${w * 0.38},${h * 0.26} Q${w * 0.46},${h * 0.1} ${w * 0.5},${h * 0.5} Z" fill="#5A3E24" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(${n(w * 0.3)} ${n(h * 0.34)}) scale(0.8)">${R.propTacks({})}</g></g>`;
  const TK = [[-42, -8], [-6, -18], [33, -6], [-19, 6], [21, 8]];
  if (b > 0.99) TK.forEach(([tx, ty], i) => { const q = cl((glintT - i * 0.04) / 0.15), g = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; if (g > 0.02) { const gx = w * 0.3 + tx * 0.8, gy = h * 0.34 + ty * 0.8, L = 30 * g; s += `<path d="M${n(gx - L)},${n(gy)} L${n(gx + L)},${n(gy)} M${n(gx)},${n(gy - L)} L${n(gx)},${n(gy + L)} M${n(gx - L * 0.6)},${n(gy - L * 0.6)} L${n(gx + L * 0.6)},${n(gy + L * 0.6)} M${n(gx - L * 0.6)},${n(gy + L * 0.6)} L${n(gx + L * 0.6)},${n(gy - L * 0.6)}" stroke="#FFF8E2" stroke-width="5" stroke-linecap="round"/><circle cx="${n(gx)}" cy="${n(gy)}" r="${n(8 * g)}" fill="#FFF8E2"/>`; } });
  return s + `</g>`;
}

shots.push({
  id: "26", at: 52.13, end: 53.85,
  fn: (u, x) => {
    const t = x.t;
    let s = barSet(camFor("A1n"), t, { light: "N" });
    const k = 420, yaw = -22, at0 = { k, yaw };
    // warm bar-lamp glow behind the face
    s += `<defs><radialGradient id="p26g"><stop offset="0" stop-color="#FFE2A0" stop-opacity="0.55"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></radialGradient></defs><ellipse cx="560" cy="960" rx="520" ry="520" fill="url(#p26g)"/>`;
    const pose = seated(MA, 1.55), ch = t > 52.5 ? t - 52.5 : 0;
    const crunch = t >= 52.63 ? 1 : 0, bite = ramp(t, 52.33, 52.43);
    let expr;
    if (t < 52.33) expr = { s: "calm", look: [0.1, 0.8] };
    else if (t < 52.63) expr = { s: "calm", look: [0.1, 0.8], a: 0 };
    else if (t < 53.00) expr = { s: "chew", a: ((t - 52.63) / 0.35) % 1 };
    else if (t < 53.33) expr = { s: "proud", look: [0, 0.2] };
    else expr = { s: "chew", a: ((t - 53.33) / 0.52) % 1 };
    pose.expr = expr;
    // jaw open for the chomp (0.1 s), mouth shut for the bite
    pose.talk = t >= 52.33 && t < 52.43 ? 0.9 : 0;
    // hat bobs with the chew
    pose.head = { ...(pose.head || {}), nod: (t >= 53.33 ? 4 * Math.sin(((t - 53.33) / 0.52) * Math.PI * 2) : crunch && t < 53.0 ? 2 * Math.sin((t - 52.63) / 0.35 * Math.PI * 2) : 0), tilt: 0 };
    const at = headAt(MA, pose, k, yaw, 560, 960, "mikeS26");
    pose.hands = { ...pose.hands, L: handPx(MA, pose, at, "L", [715, 1300], "hold"), R: handPx(MA, pose, at, "R", [405, 1300], "hold") };
    x.K.face(560, 960, 160);
    s += drawFigure(MA, pose, at);
    // the sandwich in both mittens, bitten edge toward the camera; it lifts a little with the chomp
    const lift = -26 * bite * (1 - ramp(t, 52.5, 52.7)) + 0;
    s += sandwichFront(560, 1235 + lift, 340, t - 52.63, ramp(t, 52.38, 52.46));
    return s;
  },
  cam: (u) => pushAbout([560, 1100], 1 + 0.10 * E(u / 1.72)),
});

// ================================================================ S27 53.85-55.35 He loved it; the gang stare
shots.push({
  id: "27", at: 53.85, end: 55.35, cap: cap(CY, "He loved it."),
  fn: (u, x) => {
    const t = x.t, K = mkCam([1.6, 1.40, 0.45], [1.4, 1.30, 3.5], 900);
    let s = barSet(K, t, { light: "N", exposure: 1 });
    // the card table in its pendant pool (the set's table is off to the left of this camera; pixel targets win): pool, then the gang seated behind it
    s += `<defs><radialGradient id="p27g"><stop offset="0" stop-color="#FFD98A" stop-opacity="0.55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs><ellipse cx="310" cy="900" rx="420" ry="380" fill="url(#p27g)"/>`;
    const gk = 98, gang = [[RED, 180, 760, "red", { s: "cold", look: [0.9, 0.2] }], [UT, 310, 730, "undertaker", { s: "lit" }], [FRUIT, 440, 780, "fruit", { s: "gape" }]];
    for (const [ch, hx, hy, own, ex] of gang) {
      const pose = seated(ch, ch === UT ? 1.7 : 1.4); pose.expr = ex; pose.yaw = 20 + (ch === FRUIT ? -10 : 0);
      if (ch === UT) pose.head = { ...(pose.head || {}), nod: t > 54.85 ? 3 * ramp(t, 54.85, 54.97) : 0 };
      const at = headAt(ch, pose, gk, 20, hx, hy, own + "S27");
      if (ch === FRUIT) { const a = ramp(t, 54.45, 54.85); pose.hands = { ...pose.hands, L: handPx(ch, pose, at, "L", [hx - 40, hy + 130 - 70 * a], "grip") }; pose.hands.L.glass = { w: 70, h: 74, fill: CAST.apple }; }
      x.K.face(hx, hy, 60);
      s += `<clipPath id="c27${own}"><rect x="0" y="0" width="1080" height="962"/></clipPath><g clip-path="url(#c27${own})">${drawFigure(ch, pose, at)}</g>`;
    }
    s += `<path d="M30,930 L50,1010 L70,1010 L82,950 Z M520,930 L506,1010 L528,1010 L548,950 Z M286,980 L290,1050 L322,1050 L324,980 Z" fill="#3A281A" stroke="${INK}" stroke-width="5"/><path d="M26,946 Q36,900 310,898 Q584,900 596,946 Q586,994 310,998 Q36,994 26,946Z" fill="#6E4A2C" stroke="${INK}" stroke-width="7"/><path d="M70,946 Q80,918 310,916 Q540,918 552,946 Q542,976 310,978 Q80,976 70,946Z" fill="#3E6A4A" stroke="#2A4A32" stroke-width="3"/><g transform="translate(230 960) scale(0.5)">${R.propCards({ n: 3, spread: 22 })}</g><g transform="translate(400 956) scale(0.42)">${R.propCards({ n: 2, spread: 16 })}</g>`;
    // Tony at chair S, back to us, head turned in lost profile
    { const pose = seated(TONY, 1.4); pose.expr = "narrow"; const at = headAt(TONY, pose, 110, 165, 300, 900, "tonyS27");
      s += `<path d="M236,1090 L236,1160 L250,1160 L252,1100 L348,1100 L350,1160 L364,1160 L364,1090 Z" fill="#4A3220" stroke="${INK}" stroke-width="5"/><clipPath id="c27t"><rect x="0" y="0" width="1080" height="1092"/></clipPath><g clip-path="url(#c27t)">${drawFigure(TONY, pose, at)}</g><path d="M226,1086 L374,1086 L370,1108 L230,1108 Z" fill="#5A4028" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; x.K.face(300, 900, 60); }
    // Mike on the end stool facing the camera
    const k = 250, pose = seated(MA, 1.55);
    const wipe = ramp(t, 54.05, 54.15) * (1 - ramp(t, 54.25, 54.35)), up = ramp(t, 54.45, 54.57), over = up > 0 ? 1 + 0.08 * Math.sin(Math.min(1, (t - 54.45) / 0.12) * Math.PI) : 1;
    pose.expr = t >= 54.45 ? "beam" : { s: "calm", look: [-0.9, 0] };
    pose.yaw = -12;
    const at = headAt(MA, pose, k, 0, 720, 900, "mikeS27");
    // screen-right hand = the thumbs-up hand (spec: "right mitten" at (870, 1010)); the screen-left hand wipes the mouth
    const sr = joints(MA, pose, at).Jp.shoulderL[0] > joints(MA, pose, at).Jp.shoulderR[0] ? "L" : "R", sl = sr === "L" ? "R" : "L";
    const tu = [870, 1010 + 60 * (1 - up)];
    const held = t < 54.40;
    pose.hands = { ...pose.hands, [sr]: { ...handPx(MA, pose, at, sr, held ? [870, 1075] : tu, up > 0.5 ? "thumbup" : "relax", [sr === "L" ? 0.7 : -0.7, -0.9, 0.1]), pose: up > 0.4 ? "thumbup" : held ? "hold" : "relax" } };
    pose.hands[sl] = handPx(MA, pose, at, sl, [sl === "L" ? 850 : 590, 1235], "relax");
    const J = joints(MA, pose, at).Jp, wsr = J["wrist" + sr];
    x.K.face(720, 900, 140);
    s += `<clipPath id="c27m"><path d="M0,0 H1080 V1146 L0,1158 Z"/></clipPath><g clip-path="url(#c27m)">${drawFigure(MA, pose, at)}</g>`;
    // the bitten sandwich (same bite + tacks as S26): in the screen-right hand until 54.40, then set down on the bar in front of him
    { const sd = ramp(t, 54.36, 54.52); s += sandwichFront(n(wsr[0] - 10 + (850 - wsr[0] + 10) * sd), n(wsr[1] - 30 + (1232 - wsr[1] + 30) * sd), 200, 9, 1); }
    // the wipe (back of the left mitten across the mouth, 54.05-54.35) and the thumbs-up pop (54.45, 8 % overshoot) are drawn as kit mittens on top: the arm solve can't bend that close to the shoulder
    if (wipe > 0.02) { const wx = 610 + 54 * wipe + 20 * Math.sin((t - 54.05) * 30) * wipe, wy = 1200 - 168 * wipe; s += mitten({ x: wx, y: wy, ang: 60, scale: 0.5, pose: "relax", owner: "mikeS27wipe.R", skin: CAST.skin, w: 6, line: INK }); }
    if (up > 0) s += mitten({ x: wsr[0], y: wsr[1] + 30 * (1 - up), ang: 6, scale: 0.5 * over, pose: "thumbup", owner: "mikeS27up.L", skin: CAST.skin, w: 6, line: INK });
    return s;
  },
  cam: (u) => pushAbout([700, 900], 1 + 0.03 * E(u / 1.5)),
});

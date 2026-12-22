// The Selkie's skin: SHOTS 17-30 (CB, Opus 5.6, 22 Dec 2026): she pulls, the skin gets eyes, Mom goes, Mom comes back, the sea keeps a place. Text: SHOT-SPEC.md part B.
// ============================== USAGE ==============================
//   draw(shot, t, x) -> svg of the frame body (the board adds grade, vignette, grain, captions).      One function per framing takes a plain STATE and draws it; SHOTS types the motion of each shot against x.t0 / cues / words.
//   roomShot pullShot rimShot faceShot noseShot surfShot nailShot wristShot glideShot ringShot deepShot headPose moonShot; the bed (23-25) = bed() of legend-sk-scene-bed.mjs, the worn body laid in through its `mid` and `over`.
//   headPose(st): 29, the pose of 13a: her head and the hand on it stand on SP.VIEWS.UNDER / HEAD.
// ===================================================================
import * as SK from "./legend-sk-look.mjs";
import * as SP from "./legend-sk-plan.mjs";
import * as RM from "./legend-sk-room.mjs";
import * as TB from "./legend-sk-tub.mjs";
import * as SEA from "./legend-sk-sea.mjs";
import { bed, inga, dad, wrap, clipped, FRAME0 } from "./legend-sk-scene-bed.mjs";
import { ingaWrist, blinkAt } from "./folklore/cast/sk-inga.mjs";
import { momHead } from "./folklore/cast/sk-mom.mjs";
import { dadBlow } from "./folklore/cast/sk-dad.mjs";
import { skinFace, skinHide, selkieBody, bigHand, headOn } from "./folklore/cast/selkie-skin.mjs";
import { momInJaw } from "./folklore/cast/selkie-mom.mjs";
import { tube, coat, spots, furOn, wetEdge, glints, folds, knobs, runs, arm } from "./folklore/cast/selkie-hide.mjs";
const { M, E, lerp, clamp, hash, mix } = SK, V = SP.VIEWS;
// ---- time: s = smooth from a to b, o = fast then soft, bump = there and back
const s = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, o = (a, b, t) => { const u = clamp((t - a) / (b - a)); return 1 - (1 - u) ** 3; }, i = (a, b, t) => clamp((t - a) / (b - a)) ** 2;
const bump = (a, m, b, t) => (t < m ? s(a, m, t) : 1 - s(m, b, t)), over = (a, b, t, k = .08) => { const u = clamp((t - a) / (b - a)); return u >= 1 ? 1 : u * u * (3 - 2 * u) + k * Math.sin(u * Math.PI) * u * u * 2; };
const wink = (at, t, n = 7) => { const f = (t - at) * 30; return f <= 0 || f >= n + 3 ? 0 : f < 3 ? s(0, 3, f) : f < 5 ? 1 : 1 - s(5, n + 3, f); };
const g = (tr, q) => `<g transform="${tr}">${q}</g>`, scr = (q) => (q ? `<g style="mix-blend-mode:screen">${q}</g>` : ""), P = (d, f, a = 1, ex = "") => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}${ex}/>`, R1 = (v) => Math.round(v * 10) / 10;
const sm = (p, closed = true) => { const N = p.length, at = (j) => closed ? p[(j + N) % N] : p[clamp(j, 0, N - 1)]; let d = `M${R1(p[0][0])},${R1(p[0][1])}`; for (let j = 0; j < (closed ? N : N - 1); j++) { const a = at(j - 1), b = at(j), c = at(j + 1), e = at(j + 2); d += `C${R1(b[0] + (c[0] - a[0]) / 6)},${R1(b[1] + (c[1] - a[1]) / 6)} ${R1(c[0] - (e[0] - b[0]) / 6)},${R1(c[1] - (e[1] - b[1]) / 6)} ${R1(c[0])},${R1(c[1])}`; } return d + (closed ? "Z" : ""); };
const ell = (x, y, rx, ry, sd = 1, amp = .04, n = 14) => sm(Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2, r = 1 + (hash(sd + j * 2.7) - .5) * 2 * amp; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }));
const MOON = { col: E.moonRim, a: .75 };
// a drop that falls from y0 to y1 (u = x.drip = seconds since it left; it LANDS at exactly FALL, where the sound sits) and breaks there
const FALL = .42;
function drop(x, y0, y1, u, k = 1) {
  if (u === null || u === undefined || u < 0 || u > FALL + .3) return ""; const T = FALL, R = 11 * k;
  if (u < T) { const y = y0 + (y1 - y0) * (u / T) ** 2; return P(`M${R1(x)},${R1(y - R * 3.4)}C${R1(x + R * .4)},${R1(y - R)} ${R1(x + R)},${R1(y - R * .4)} ${R1(x + R)},${R1(y + R * .3)}C${R1(x + R)},${R1(y + R * 1.5)} ${R1(x - R)},${R1(y + R * 1.5)} ${R1(x - R)},${R1(y + R * .3)}C${R1(x - R)},${R1(y - R * .4)} ${R1(x - R * .4)},${R1(y - R)} ${R1(x)},${R1(y - R * 3.4)}Z`, E.drop, 1, ` stroke="${M.ink}" stroke-width="2.5"`) + P(ell(x - R * .3, y + R * .3, R * .25, R * .4, 2), "#ffffff"); }
  const q = (u - T) / .3; let z = ""; for (let j = 0; j < 7; j++) { const a = Math.PI * (1.08 + .84 * j / 6), l = (26 + 26 * hash(j * 3.3)) * k * o(0, 1, q), px = x + Math.cos(a) * l * 1.3, py = y1 + Math.sin(a) * l + 46 * k * q * q; z += P(ell(px, py, (4.6 - 3 * q) * k, (6 - 4 * q) * k, j), j % 2 ? "#ffffff" : E.drop); } return z + P(ell(x, y1, (10 + 24 * q) * k, (4 + 5 * q) * k, 5), E.dropL, .7 * (1 - q));
}

// ================================================================ ROOM (17a, 21a)
const TUBAT = [170, 118];      // the tub stands further right here, so the bench and Dad's fall are free
export function roomShot(st = {}) {
  const t = st.t ?? 0, H = V.ROOM.heads, R = RM.room("ROOM", t, { door: st.door ?? "shut", burst: st.burst, bench: st.bench ?? 0, torn: st.torn ?? 0, tub: false, tip: st.tip ?? 0, water: st.water, ...(st.lampOn === undefined ? {} : { lampOn: st.lampOn }) });
  const T = TB.tub("ROOM", t, { tip: st.tip ?? 0, fill: st.fill ?? 1 }), tb = V.ROOM.tub, mv = `translate(${TUBAT[0]} ${TUBAT[1]})`;
  let mom = ""; if (st.mom) { const m = momHead({ x: tb.x - 96, y: tb.y + 14, k: 128, yaw: 16, roll: -74, expr: "smile", dry: 1, hair: "float", hairR: .8, t, lt: 1 }); mom = clipped(ell(tb.x, tb.y + 14, tb.rx - 34, tb.ry - 22, 1, 0), g(`translate(0 ${R1((tb.y + 14) * .3)}) scale(1 .7)`, m.back + m.front) + P(ell(tb.x, tb.y + 14, tb.rx, tb.ry, 1, 0), M.water, .34)); }
  const tubS = g(st.tip !== undefined ? `translate(${2 * tb.x + TUBAT[0]} ${TUBAT[1]}) scale(-1 1)` : mv, T.back + mom + T.rim);
  let I = ""; if (st.inga) { const { x = 290, y = 752, k = 174, up = 1, tiptoe, handL, handR, yaw = 10, lean, sh, head, ...h } = st.inga, q = inga("stand", { x, y, k, up, tiptoe: tiptoe ?? up, yaw, handL, handR, lean, sh, head, t }, { expr: "decide", ...h }); I = st.inga.free ? q.all : clipped(R.at.gapClip ?? "M0,470H1080V1920H0Z", q.all); }
  let D = ""; if (st.dad) { const { u = 0, ...h } = st.dad; D = dad("run", { ...H.dad, u, t }, h).all; }
  const DS = st.seals ? SEA.doorSeals(st.seals, t, { look: st.sealLook }) : null; let dart = "";
  if (st.dart > 0 && st.dart < 1) { const b = selkieBody("dart", { u: st.dart, t, k: 190, w: .82, len: 5.6, limbs: true, shoulderAt: .66, path: [[1120, 1830], [940, 1760], [740, 1690], [610, 1590], [610, 1490], [680, 1410], [726, 1340], [742, 1240]], far: .42 }), d = V.ROOM.door; dart = clipped(`M${d.x0 + 14},${d.y0 + 10}H${d.x1 - 14}V${d.y1}H1100V1920H-20V${d.y1}H${d.x0 + 14}Z`, b.front); }
  return wrap(st.cam, R.back + (DS ? DS.back : "") + R.mid + (DS ? P("M614,1372H836L1010,1920H300Z", M.waterL, .16) : "") + (st.ingaFront ? "" : I) + D + (DS ? DS.front : "") + (st.tip > .3 ? dart + tubS : tubS + dart) + R.front + (st.ingaFront ? I : "") + (st.over ?? "") + R.light);
}
// ================================================================ PULL (17b, 18a)
export function pullShot(st = {}) {
  const t = st.t ?? 0, H = V.PULL.heads.inga, R = RM.room("PULL", t, { torn: st.torn ?? 0 }), { head, yaw = 34, pull = 0, ...h } = st.inga ?? {};
  // 18a: her right fist closes on the near edge of the falling hide and comes down with it, in front of it
  if (st.pour !== undefined) { const p = s(0, 1, pull), a = -5 * p * Math.PI / 180, y0 = -1.32 + .34 * p - 2.4; st = { ...st, fistOnlyR: st.pour > .3, handR: [H.x + (.2 * Math.cos(a) - y0 * Math.sin(a)) * H.k + 92 * s(.12, .5, st.pour), H.y - 95 + (.2 * Math.sin(a) + y0 * Math.cos(a) + 2.4 + .62 * p) * H.k] }; }
  const q = inga("pull", { ...H, y: H.y - 95, yaw, pull, head, t, handL: st.handL, handR: st.handR, fistOnlyR: st.fistOnlyR, sh: st.sh }, { expr: "tearful", rim: { side: 1, ...MOON }, ...h });
  const clip = R.at.gapClip ?? "M0,250H1080V1920H0Z"; let hb = "", hf = "";
  if (st.pour !== undefined) { const G = V.PULL.gap, dy = q.at.headAt.y - H.y, dx = q.at.headAt.x - H.x, b = [[360, 600], [640, 600], [760, 700], [800, 860], [790, 1010], [790, 1200], [840, 1500], [900, 1960], [90, 1960], [150, 1500], [205, 1200], [205, 1010], [180, 860], [230, 700]].map(([a, c]) => [a + dx, c + dy]), p = skinHide("pour", { u: st.pour, body: b, gap: [G.x - 40, G.y - 60, G.w * 1.5], breath: 2.4 * (st.breath ?? 0), k: 355, t, face: null, arms: false }), hx = st.hang ?? 0;
    // the hide falls behind her and round her; its head comes down beside her face and stays hanging there, upside down
    const c = [[600, 600], [900, 600], [930, 760], [960, 900], [930, 1050], [850, 1190], [800, 1330], [600, 1330], [585, 1190], [600, 1060], [628, 900], [610, 760]].map(([a, e]) => [a + dx * .4, e + dy]), fr = skinHide("pour", { u: st.pour, body: c, gap: [G.x + 95, G.y - 60, G.w * 1.05], breath: 0, k: 355, t, armV: -.66, armU: .3, arms: "near", face: { x: lerp(690, 660, st.pour) + 46 * hx, roll: 180 + 13 * hx, yaw: -16 - 8 * hx, jaw: .5, sway: hx, ...st.face } });
    hb = clipped(clip, p.back); hf = clipped(clip, fr.front); }
  return wrap(st.cam, R.back + R.mid + hb + clipped(clip, st.handR ? q.hb + q.bb + q.bf + q.hf : q.all) + hf + (st.handR ? clipped(clip, q.hands) : "") + R.front + R.light);
}
// ================================================================ RIM (18b)
export function rimShot(st = {}) {
  const t = st.t ?? 0, R = RM.room("RIM", t, {}), T = TB.tub("RIM", t, { hit: st.hit, spill: st.spill ?? 0, rings: [300] }), W0 = V.RIM.waterY, p = st.pull ?? 0, slide = st.slide ?? 0;
  const q = inga("drag", { x: 395 + (st.dx ?? 0), y: 720, k: 340, yaw: 34, pull: p, t, handL: st.hands?.[0], handR: st.hands?.[1], open: st.open, lean: st.lean }, { expr: "decide", rim: { side: 1, ...MOON }, ...st.inga });
  const m = momHead({ x: 285, y: W0 + 96, k: 300, yaw: 14, roll: -78, expr: st.momExpr ?? "under", dry: 1, hair: "float", hairR: .85, t, blink: 0 });
  const momS = g(`translate(0 ${R1((W0 + 96) * .42)}) scale(1 .58)`, m.back + m.front), hold = st.hold ?? [690, 1010];
  const to = [lerp(1020, 800, slide), lerp(1900, W0 + 60, slide)], ov = [lerp(720, 740, slide), lerp(1405, W0 + 20, slide)], h = skinHide("drag", { from: [lerp(hold[0], 640, slide), lerp(hold[1], W0 + 20, slide)], over: ov, to, u: st.u ?? 0, k: lerp(400, 330, slide), t }), inside = slide > .55;
  return wrap(st.cam, R.back + R.mid + q.hb + q.bb + q.bf + q.hf + T.back + (inside ? clipped(`M-20,-20H1100V${W0 + 150}H-20Z`, h.front) : "") + T.over + momS + P(ell(300, W0 + 104, 330, 82, 3, .03), M.water, .3) + P(`M60,${W0 + 78}q120,-12 250,2M140,${W0 + 128}q140,14 300,-4`, "none", 1, ` stroke="${M.waterL}" stroke-width="5" stroke-linecap="round" opacity=".7"`) + T.rim + (inside ? "" : h.front) + q.hands + R.front + R.light + (T.light ?? ""));
}
// ================================================================ FACE (19)
export function faceShot(st = {}) {
  const t = st.t ?? 0, F = V.FACE.heads, T = TB.tub("FACE", t, { hit: st.hit }), m = momHead({ ...F.mom, yaw: 0, expr: "under", dry: 1, hair: "float", hairR: 1.0, t, blink: st.momBlink ?? 0, look: [0, 0] }), momS = m.back + m.front, d = st.down ?? 1, beh = st.see > .02 ? momS + P("M0,0H1080V1920H0Z", "#07060f", 1 - st.see) : "";
  const f = skinFace({ x: F.skin.x + (st.dx ?? 0), y: lerp(-420, F.skin.y, d), k: F.skin.k * lerp(1.12, 1, d), yaw: 0, roll: lerp(-5, 0, d), pitch: lerp(-8, 0, d), t, state: st.eyes > 0 ? "worn" : "empty", eyes: st.eyes ?? 0, blink: st.blink ?? 0, sag: st.sag ?? 1, jaw: st.jaw ?? .3, look: st.look ?? [0, 0], sniff: st.sniff ?? 0, neck: 90, behind: beh ? { L: beh, R: beh } : undefined });
  return wrap(st.cam, T.back + (d < .995 || st.see > .02 ? momS : "") + f.back + f.inner + f.front + T.over + (T.rim ?? "") + scr(T.light));
}
// ================================================================ NOSE (20)
export function noseShot(st = {}) {
  const t = st.t ?? 0, N = V.NOSE, R = RM.room("NOSE", t, {}), T = TB.tub("NOSE", t, { hit: st.hit, spill: st.spill ?? 0, rings: [930] }), { head, sh, lean, ...h } = st.inga ?? {}, S = N.heads.skin;
  const q = inga("nose", { ...N.heads.inga, rimY: N.rimY, handL: [486, T.at.rim(486) + 16], handR: [622, T.at.rim(622) + 4], poseL: "rest", poseR: "rest", angL: 4, angR: 2, armL: { bendMax: 80 }, armR: { bendMax: 80 }, head, sh, lean, t }, { expr: "hope", rim: { side: 1, ...MOON }, ...h }), up = st.up ?? 1, b = selkieBody("nose", { t, face: { eyes: 1, look: st.look, blink: st.blink ?? 0, sniff: st.sniff ?? 0, drop: .5 }, headAt: { x: S.x + (st.dx ?? 0), y: S.y + (st.dy ?? 0) + lerp(640, 0, up), yaw: st.yaw ?? -80, roll: (st.roll ?? S.roll) }, base: [930 + (st.dx ?? 0) * .25, N.rimY + 190 + lerp(420, 0, up)], hand: st.hand === false || up < .96 ? null : undefined });
  const wl = T.at?.wl ? T.at.wl(900) : N.rimY - 130;
  return wrap(st.cam, R.back + R.mid + T.back + clipped(`M-20,-20H1100V${R1(wl + 60)}H-20Z`, b.front) + T.over + T.rim + b.hands + q.all + R.front + R.light + (T.light ?? ""));
}
// ================================================================ SURF (21b)
// 21b: seen for half a second: a dark wet back, bumps of a spine, a waist and shoulders like a person's and two arms that are far too long; only the moon draws its edge
function nightBack(t, u) {
  const k = 300, keep = {}, dark = { hide: mix(M.hideD, M.ink, .5), hideD: mix(M.hideD, M.ink, .74), hideL: mix(M.hide, M.ink, .3), blotch: mix(M.blotchD, M.ink, .5), blotchD: M.ink, wet: mix(M.hideL, M.hideD, .45), nose: M.ink }; for (const q in dark) keep[q] = M[q]; Object.assign(M, dark);
  const L = tube([[60, 2130], [250, 1800], [400, 1560], [560, 1330], [640, V.SURF.surfY - 10], [690, V.SURF.surfY - 160]], [[0, 1], [1, 1]]), len = 5.4 * k, hd = lerp(.2 * L.len, L.len + len * .96, u), a = clamp((hd - len) / L.len), b = clamp(hd / L.len), W = [[0, .1], [.1, .17], [.24, .3], [.38, .45], [.5, .36], [.66, .6], [.74, .56], [.82, .27], [.88, .25], [.95, .31], [1, .1]];
  const wd = (q) => { let n = 0; while (n < W.length - 2 && W[n + 1][0] < q) n++; return lerp(W[n][1], W[n + 1][1], s(W[n][0], W[n + 1][0], q)); }, sOf = (x) => (lerp(a, b, x) * L.len - (hd - len)) / len, uOf = (q) => ((q * len + hd - len) / L.len - a) / (b - a || 1); let out = "";
  if (b - a > .03) {
    const T = tube(Array.from({ length: 7 }, (_, n) => { const x = lerp(a, b, n / 6), p = L.P(x), nr = L.nrm(x); return [p[0] + nr[0] * 16 * Math.sin(x * 9 - t * 11), p[1] + nr[1] * 16 * Math.sin(x * 9 - t * 11)]; }), Array.from({ length: 15 }, (_, n) => [n / 14, wd(clamp(sOf(n / 14))) * k * 1.5 * lerp(1.05, .8, lerp(a, b, n / 14))]), 34);
    const st = Math.sin(t * 9), one = (v, f, sd) => { const q = uOf(.68); if (q > 1.05) return ""; const S = T.at(clamp(q), v * .7), d = [L.P(clamp(b + .02))[0] - L.P(clamp(b - .1))[0], L.P(clamp(b + .02))[1] - L.P(clamp(b - .1))[1]], l = Math.hypot(...d) || 1, e = [d[0] / l, d[1] / l], n = [-e[1] * -v, e[0] * -v], pt = (x, y) => [S[0] + (e[0] * x + n[0] * y) * k, S[1] + (e[1] * x + n[1] * y) * k]; return arm(S, pt(lerp(-.45, .35, f), 1.05), pt(lerp(-1.5, 1.1, f), .8), k * 1.05, { t, seed: sd, w: .8, hand: { pose: "rest", size: .85 }, owner: "selkie.near", cover: "swims" }).s; };
    let m = spots(T, 9, 13, k, { r: 1.2 }) + P(sm([T.at(.02, .55), T.at(.3, .4), T.at(.6, .5), T.at(.95, .3), T.at(.95, -.2), T.at(.6, -.1), T.at(.3, -.05)]), M.hideL, .5); for (let n = 0; n < 17; n++) { const q = uOf(.2 + .6 * n / 16); if (q < .02 || q > .98) continue; const c = T.at(q, .12), e = T.nrm(q), R = k * (.075 + .03 * Math.sin(n * 1.1)); const o2 = (x, y) => [c[0] + (e[0] * x + e[1] * y) * R, c[1] + (e[1] * x - e[0] * y) * R]; m += P(sm([o2(-1.1, 0), o2(-.6, .75), o2(.5, .7), o2(1.1, 0), o2(.4, -.8), o2(-.6, -.8)]), M.ink, .85) + P(sm([o2(-.1, .55), o2(.7, .45), o2(.95, 0), o2(.5, -.1), o2(.1, .1)]), mix(E.moonRim, M.hide, .72)); }
    out = one(-1, .5 - .5 * st, 9) + coat([T.out(.2, .3)], m, k, { s1: .12, s2: .06 }) + one(1, .5 + .5 * st, 4) + P(sm(T.edge(.97, .02, .98, 26), false), "none", .95, ` stroke="${E.moonRim}" stroke-width="7" stroke-linecap="round" stroke-dasharray="150 14 60 22 210 12"`);
  }
  Object.assign(M, keep); return out || " ";
}
export function surfShot(st = {}) { const t = st.t ?? 0, u = st.u ?? 0; return wrap(st.cam, SEA.draw("SURF", t, { u, body: nightBack(t, st.dart ?? u) })); }
// ================================================================ NAIL (22)
export function nailShot(st = {}) {
  const t = st.t ?? 0, bd = st.boards ?? [1, 1, 0, 0], R = RM.room("NAIL", t, { boards: bd, shake: [.35 * (st.jolt ?? 0), st.jolt ?? 0, 0, .5 * (st.jolt ?? 0)] }), H = { inga: V.NAIL.heads.inga, dad: { ...V.NAIL.heads.dad, x: 575 } }, j = st.jolt ?? 0, N0 = st.nail ?? [786, 726];      // so far left that the whole hammer, his fist and his elbow stay in the picture
  // the nail goes in with every blow; each blow shakes a little dust out of the wood and the thatch over it
  const hs = (st.hits ?? []).filter((h) => t >= h), inn = Math.max(5, 40 - 8 * hs.length); let dust = P(`M${N0[0] - 4},${N0[1] + 3}l${R1(inn)},${R1(inn * .55)}l5,-9l${R1(-inn)},${R1(-inn * .55)}z`, M.stoneL, 1, ` stroke="${M.ink}" stroke-width="3"`);
  for (const [n, h] of hs.entries()) { const u = (t - h) / .85; if (u > 1) continue; for (let q = 0; q < 13; q++) { const a = hash(q * 3.7 + n * 11), b = hash(q * 7.3 + n * 5), v = Math.min(1, u * (1.05 + .5 * b)), hi = q % 3 === 0, x = hi ? 520 + 440 * a : N0[0] + (a - .5) * 260, y = (hi ? 560 : N0[1] + 44) + (40 + 230 * b) * v * v + 18 * v; dust += P(ell(x + 14 * (a - .5) * v, y, 3.5 + 5 * b, 3 + 4 * a, q, .2, 6), q % 2 ? M.stoneL : M.woodL, .9 * (1 - v)); }
    if (t - h < .11) for (let q = 0; q < 6; q++) { const an = -2.9 + q * .95, r0 = 30 + 260 * (t - h), r2 = r0 + 26; dust += P(`M${R1(N0[0] + Math.cos(an) * r0)},${R1(N0[1] + Math.sin(an) * r0)}L${R1(N0[0] + Math.cos(an) * r2)},${R1(N0[1] + Math.sin(an) * r2)}`, "none", .85, ` stroke="${M.pillow}" stroke-width="7" stroke-linecap="round"`); } }
  const D = dad("hammer", { ...H.dad, t, blow: st.blow ?? 0, look: st.look ?? 0, nail: N0, handL: st.handL ?? [432, 752], lt: -1 }, { expr: "haunted", pitch: 8 * (st.look ?? 0), look: st.dadLook ?? [-.5, .5], rim: { side: 1, ...MOON }, ...st.dad });
  const { head, ...h } = st.inga ?? {}, I = inga("behind", { ...H.inga, k: 330, y: 1400, head, t }, { yaw: 158, rim: { side: 1, ...MOON }, ...h });
  return wrap(st.cam, R.back + R.mid + dust + g(`translate(${R1(j * 2)} ${R1(j * 3)})`, D.all) + R.front + I.all + R.light);
}
// ================================================================ WRIST (25b)
export function wristShot(st = {}) {
  const t = st.t ?? 0, [X, Y] = V.WRIST.wrist, R = RM.room("WRIST", t, {}), k = 500, br = Math.sin(t * 1.75) * 8;
  // her neck behind the two hands: big, wet, spotted, breathing
  const N = tube([[1180, 330 + br], [860, 560 + br], [560, 690 + br], [230, 700 + br], [-160, 610]], [[0, 640], [.35, 560 + br], [.7, 470], [1, 430]], 40), kn = knobs(N, .06, .96, 9, 560, .1, .93);
  const nk = coat([N.out(.1, .1), ...kn.ds], folds(N, [[.5, .3, .1, .8, .9], [-.4, -.55, .2, .9, .9]], 420, t) + spots(N, 60, 9, 520, { r: 1.2 }) + furOn(N, 90, 4, 520) + kn.s + glints(N, 14, 3, 520) + wetEdge(N, -1, .04, .96, 420, 4) + wetEdge(N, 1, .04, .96, 420, 6), 520, { s1: .16, s2: .07 });
  const u = st.u ?? 1, a = -34 + (st.turn ?? 0), w = ingaWrist({ x: X, y: Y, ang: a, k: 520, pose: "relax", to: "closeOn", u: st.hold ?? .3, t, wet: .3, lt: 1 }), b = bigHand({ x: X, y: Y, k: 520, ang: a, u, wr: .14, t });
  return wrap(st.cam, R.back + R.mid + nk + runs([N.at(.3, -1), N.at(.46, -1), N.at(.62, -1), N.at(.8, -1)], 420, t, 4, .3) + g(`translate(0 ${R1(lerp(150, 0, st.come ?? 1))})`, b.back) + w.back + w.hand + g(`translate(0 ${R1(lerp(150, 0, st.come ?? 1))})`, b.front) + drop(X - 40, 300, Y - 80, st.drip, 1.6) + R.front + R.light);
}
// ================================================================ GLIDE (26a)
export function glideShot(st = {}) {
  const t = st.t ?? 0, G = V.GLIDE, H = G.heads, R = RM.room("GLIDE", t, { torn: 1 }), dy = st.dy ?? 0, dx = st.dx ?? 0, { lips = 0, yaw = -20, roll = 0, ...h } = st.inga ?? {};
  const q = inga("carried", { ...H.inga, x: H.inga.x + dx, y: H.inga.y + dy, yaw, lips, t, head: { roll } }, { expr: "wonder", rim: { side: -1, ...MOON }, ...h }), b = selkieBody("glide", { t, jaw: st.jaw ?? 1, headAt: { x: H.skin.x + 14 + dx, y: H.skin.y - 52 + dy, yaw: -15, ...st.headAt }, child: [H.inga.x - 8 + dx, H.inga.y + 130 + dy], face: { eyes: 1 }, mom: momInJaw({ t, look: [-.45, .9], dyaw: -12, pitch: 8, droll: 5, ...st.mom }) });
  const { x, y, k } = H.dad, D = dad("sleep", { x, y, k, t }, { expr: "asleep", blink: 0, ...st.dad });
  return wrap(st.cam, R.back + R.mid + b.back + q.hb + q.bb + q.bf + q.hf + b.front + q.hands + D.all + drop(408, 1130 + dy, 1505, st.drip, 1.3) + R.front + R.light);
}
// ================================================================ the sea (27, 28, 29, 30)
export const ringShot = (st = {}) => wrap(st.cam, SEA.draw("RING", st.t ?? 0, { room: st.room ?? 0, look: st.look, sink: st.sink ?? 0 }));
export const moonShot = (st = {}) => wrap(st.cam, SEA.draw("MOON", st.t ?? 0, { n: st.n ?? 11, long: st.long ?? 0, light: st.light ?? 1 }));
function twoInSea(st, D, bodySt) {
  const t = st.t ?? 0, wy = st.waterY, S = SEA.sea("DEEP", t, { waterY: wy, close: st.close ?? 0, rise: st.rise ?? 0, bodies: [[D.inga.x, 215], [D.skin.x + 150, 330]] }), { head, ...h } = st.inga ?? {};
  const q = inga("sea", { ...D.inga, waterY: wy, wet: 1, head, t, hideR: true, ...bodySt }, { wet: 1, yaw: D.inga.yaw, expr: "trust", rim: { side: -1, ...MOON }, ...h });
  const b = selkieBody("water", { t, x: D.skin.x, y: D.skin.y + (st.bob ?? 0), k: D.skin.k, waterY: wy, jaw: st.jaw ?? 1, headAt: { yaw: D.skin.yaw, roll: st.roll ?? 0 }, handL: st.handL, hand: st.hand, elbow: st.elbow, touch: st.touch, face: { eyes: 1, look: [-.7, .5], blink: st.blink ?? 0, ...st.face }, mom: momInJaw({ t, look: [-.7, .45], ...st.mom }) });
  return { S, q, b };
}
export function deepShot(st = {}) {
  const { S, q, b } = twoInSea({ waterY: V.DEEP.waterY[0], ...st }, V.DEEP.heads);
  return wrap(st.cam, S.back + S.water + b.back + q.all + b.front + S.front + scr(S.light));
}
export function headPose(st = {}) {
  const { S, q, b } = twoInSea({ waterY: V.HEAD.waterY, close: 1, handL: V.HEAD.hand, hand: { ang: 160 }, elbow: [575, 1085], ...st, mom: { dx: .03, ...st.mom } }, { ...V.HEAD.heads, skin: { ...V.HEAD.heads.skin, x: V.HEAD.heads.skin.x + 40 } });
  const O = st.wave > 0 ? SEA.sea("OVER", st.t ?? 0, { u: st.wave }) : null, all = S.back + S.water + b.back + q.all + b.front + S.front + scr(S.light);
  return wrap(st.cam, all) + (O ? (O.back ?? "") + (O.water ?? "") + O.front + scr(O.light) : "");
}
// ================================================================ BED (23-25): CA's framing, the worn body laid in
export function bedShot(st = {}) {
  const { worn, mom, ...q } = st; if (!worn) return bed(q).s; const b = selkieBody("bed", { x: FRAME0.face.x, y: FRAME0.face.y, t: st.t, ...worn, mom: momInJaw({ t: st.t, look: [-.55, .55], ...mom }) });
  return bed({ ...q, skinState: null, mid: b.back + (q.mid ?? ""), over: b.front + (b.hands ?? "") + (q.over ?? "") }).s;
}

// ===================================================================================================== the shots
const hitAt = (t, l) => l.filter(([q]) => t >= q).map(([q, x, a]) => ({ t: q, x, a }));
const SHOTS = {
  "17a"(t, x) {
    const a = x.t0, C = x.cues, u = clamp((t - a) / 1.6), dark = s(C.lampOut, C.lampOut + .12, t), e = s(a + .1, a + .34, t), tk = x.talk("L17", t);
    return roomShot({ t, cam: [lerp(1.0, 1.045, x.u), [560, 1150], [0, 0], bump(a + 1.02, a + 1.08, a + 1.4, t) * .5], door: over(a + .02, a + .2, t, .12), bench: s(a + .94, a + 1.3, t), lampOn: 1 - dark, mom: true, inga: { up: 1, yaw: lerp(14, 42, e), expr: { from: "decide", to: "scared", u: e }, look: [e, .3 * e], head: { roll: 3 * e } }, dad: { u, expr: { from: "shout", to: "fall", u: s(a + .84, a + 1.0, t) }, look: [-.8, -.35], talk: tk } });
  },
  "17b"(t, x) {
    const a = x.t0, C = x.cues, look = s(a + .02, a + .3, t), up = s(C.pull - .28, C.pull - .06, t), e = s(C.pull - .34, C.pull - .12, t);
    return pullShot({ t, cam: [lerp(1, 1.04, x.u), [520, 900]], sh: .3 * up, inga: { yaw: lerp(lerp(70, 40, look), 22, up), look: [lerp(.7, -.1, e), lerp(.9, -1, e)], expr: { from: "tearful", to: "decide", u: e }, pull: -.04 * up, head: { pitch: lerp(12, -18, up), roll: lerp(9, -4, up) }, blink: wink(a + .62, t) } });
  },
  "18a"(t, x) {
    const a = x.t0, p = clamp((t - a - .1) / .86), pull = over(a, a + .34, t, .12) * .55 + .3 * s(a + .34, a + .9, t);
    return pullShot({ t, cam: [lerp(1.04, 1.075, x.u), [520, 900], [0, 0], -.5 * bump(a, a + .16, a + .5, t)], pour: lerp(.02, 1, over(a + .1, a + .74, t, .035)), breath: s(a + .84, a + 1.24, t), hang: 1.7 * Math.exp(-(t - a) * 1.1) * Math.sin((t - a - .62) * 5.4) * s(a + .3, a + .7, t), inga: { yaw: lerp(22, 44, s(a + .74, a + 1.0, t)), look: [lerp(-.1, .8, s(a + .62, a + .74, t)), lerp(-1, .75, s(a + .62, a + .74, t))], expr: { from: "decide", to: "scared", u: s(a + .66, a + .86, t) }, pull, head: { pitch: lerp(-18 + 26 * s(a + .1, a + .3, t), 5, s(a + .7, a + .95, t)), roll: lerp(-4, -7, s(a + .74, a + 1, t)) }, blink: s(a + .12, a + .22, t) * (1 - s(a + .62, a + .72, t)) } });
  },
  "18b"(t, x) {
    const a = x.t0, pl = [a + .08, a + .5, a + .92], q = pl.map((k) => over(k, k + .26, t, .14)), n = q.reduce((c, d) => c + d, 0), last = i(a + 1.2, a + 1.52, t), lean = pl.reduce((c, k) => c + bump(k, k + .16, k + .4, t), 0), hold = [690 - 38 * n - 40 * lean, 985 - 14 * lean];
    return rimShot({ t, cam: [lerp(1, 1.05, x.u), [470, 1200]], pull: .25 + .75 * lean * (1 - last), u: n, slide: last, hold, dx: -10 * lean, open: s(a + 1.24, a + 1.4, t), hands: ((g) => [[lerp(hold[0] - 60, 560, g), lerp(hold[1] + 18, 1120, g)], [lerp(hold[0] + 34, 720, g), lerp(hold[1] - 6, 1075, g)]])(s(a + 1.2, a + 1.44, t)), hit: hitAt(t, [[a + .3, 640, .5], [a + .72, 660, .7], [a + 1.4, 720, 1.5]]), spill: .55 * s(a + 1.42, a + 1.62, t), inga: { look: [.55, .8], expr: { from: "decide", to: "watch", u: s(a + 1.35, a + 1.6, t) }, head: undefined } });
  },
  19(t, x) {
    const a = x.t0, e = x.cues.eyesOpen, d = s(a + .02, a + .84, t), op = s(e, e + .3, t), w = e + .42;
    return faceShot({ t, cam: [lerp(1.0, 1.07, s(a, x.t1, t)), [540, 880]], hit: hitAt(t, [[a + .4, 540, 1]]), down: d, dx: 7 * Math.sin((t - a) * 5) * (1 - s(a + .5, a + 1.1, t)), see: 1 - s(a + .78, a + 1.12, t), eyes: op, sag: 1 - s(e + .1, e + .34, t), jaw: .3 * (1 - s(e + .06, e + .32, t)), look: [lerp(.55, 0, s(w - .1, w + .04, t)), lerp(-.8, 0, s(w - .1, w + .04, t))] });
  },
  20(t, x) {
    const a = x.t0, up = o(a - .08, a + .6, t), sn = x.cues.sniff, past = s(sn + .72, sn + .92, t), tn = s(sn + 1.05, sn + 1.85, t), v = s(sn - .1, sn + .15, t) * (1 - s(sn + .7, sn + .9, t)), ex = s(sn + .98, sn + 1.25, t), y0 = lerp(-80, 78, tn), sf = v * Math.max(0, Math.sin((t - sn) * 13));
    return noseShot({ t, cam: [lerp(1.0, 1.045, x.u), [470, 1040]], up, hit: hitAt(t, [[a + .05, 860, 1.4], [a + .5, 900, .6], [sn + 1.2, 920, .7]]), spill: .8 * bump(a + .15, a + .5, a + 1.2, t), sniff: v * (.4 + .6 * sf), dx: 10 - 26 * v - 10 * sf + 240 * tn, dy: -84 + 30 * v * Math.sin((t - sn) * 4.4) - 8 * sf - 20 * tn, roll: lerp(-22, 8, tn), yaw: y0, blink: wink(sn + 1.0, t, 9), look: [lerp(lerp(-.5, -.75, v), -1, past) * (1 - tn) + .3 * tn, lerp(lerp(.45, .1 + .7 * Math.sin((t - sn) * 4.4), v), -.45, past) * (1 - tn)], hand: false, inga: { talk: x.talk("L20", t), expr: { from: { from: "hope", to: "wonder", u: s(a + .1, a + .4, t) * (1 - s(sn + .1, sn + .4, t)) }, to: "crushed", u: ex }, look: [.9, lerp(-.3, -.1, ex)], head: { roll: lerp(lerp(4, 0, up), 7, ex), pitch: 8 * ex, dx: -.02 * v }, sh: .25 * v, blink: wink(sn + 1.32, t, 9) } });
  },
  "21a"(t, x) {
    const a = x.t0, bu = a + .1, tp = clamp((t - a - .34) / .42), da = clamp((t - a - .56) / .62), sh = bump(bu, bu + .07, bu + .4, t);
    return roomShot({ t, cam: [lerp(1.02, 1.07, x.u), [600, 1300], [8 * sh * Math.sin(t * 70), 6 * sh * Math.cos(t * 63)]], door: "broken", burst: t < bu ? 0 : .12 + .88 * o(bu, bu + .34, t), bench: 1, lampOn: 0, seals: clamp((t - bu - .08) / .75), sealLook: -8 * s(a + .8, a + 1, t), tip: tp, water: s(a + .5, a + 1.25, t), fill: 1, dart: da, dad: { u: 1, expr: "afraid", look: [.8, -.2], yaw: 40 }, inga: { free: true, x: 262, y: 1010, k: 190, up: 0, yaw: lerp(20, 48, s(bu + .1, bu + .3, t)), expr: "stare", look: [1, .2], blink: 0, sh: .5, lean: -4 * s(bu, bu + .2, t) }, ingaFront: true });
  },
  "21b"(t, x) { return surfShot({ t, u: lerp(.12, 1, x.u), dart: lerp(.33, 1, clamp((t - x.t0 + .02) / .56) ** 1.15), cam: [lerp(1, 1.03, x.u), [560, 1200]] }); },
  22(t, x) {
    const a = x.t0, P0 = .38, b0 = a + .25 - .45 * P0, lk = s(a + 1.66, a + 1.82, t) * (1 - s(a + 2.5, a + 2.64, t)), n = (t - b0) / P0, b1 = a + 2.95 - .45 * P0, m = (t - b1) / P0, hits = [...[0, 1, 2, 3].map((q) => b0 + (q + .45) * P0), ...[0, 1, 2].map((q) => b1 + (q + .45) * P0)], jolt = hits.reduce((c, q) => c + (t >= q ? Math.exp(-(t - q) * 22) * Math.cos((t - q) * 60) : 0), 0);
    const blow = n >= 0 && n < 4 ? dadBlow(n % 1) : m >= 0 ? dadBlow(m % 1) : 0, nb = s(a + 2.6, a + 2.82, t);
    return nailShot({ t, cam: [lerp(1, 1.05, x.u), [520, 1050]], boards: [1, .72 + .28 * s(b0, b0 + 1.5, t), 0, nb], blow, jolt, hits, look: lk, dadLook: [-.55, .55], dad: { blink: wink(a + 2.1, t, 9), expr: "haunted" }, handL: [432 + 2 * Math.sin(t * 31), 752 + 2 * Math.sin(t * 37)], inga: { head: { roll: 11 * over(a + .95, a + 1.5, t, .08), dx: 0 } } });
  },
  23(t, x) {
    const a = x.t0, u = x.drip ?? 9, sl = clamp((t - a - .4) / 1.9);
    // the long back goes over the hole: the same body, only night on it
    let back = ""; if (sl > 0 && sl < 1) { Object.assign(M, { hide: "#12153a", hideD: "#0a0b24", hideL: "#1e2456", blotch: "#0b0d2a", blotchD: "#080920", wet: "#6f82d0", throat: "#1e2456" }); back = selkieBody("dart", { t, u: sl, k: 235, w: .8, len: 4.6, spine: -.92, path: [[330, 330], [560, 235], [800, 200], [1180, 260]] }).front; SK.mood("blue"); }
    return bedShot({ t, torn: 1, cam: [lerp(1.045, 1, s(a, x.t1, t)), [400, 1120]], inga: { expr: "asleep", blink: 0, arms: "hidden", nw: 0, wet: 0 }, over: (back ? clipped(sm([[478, 205], [520, 130], [600, 86], [720, 60], [900, 62], [1040, 90], [1100, 150], [1100, 260], [1040, 306], [960, 300], [880, 326], [780, 300], [700, 316], [560, 290]]), back) : "") + (t > x.t0 + 1 ? drop(366, 300, 1206, u, 1.5) + (u > FALL && u < 3 ? tearRun(364, 1210, s(FALL, FALL + .6, u)) : "") : "") });
  },
  24(t, x) {
    const a = x.t0, w = x.cues.wake, op = s(w + .02, w + .2, t), low = (q) => { const u = clamp((q - w - .02) / .17); return 1 - (1 - u) ** 3; };
    return bedShot({ t, torn: 1, cam: [lerp(1, 1.018, s(a + .3, x.t1, t)), [500, 1100]], inga: { expr: { from: "asleep", to: "stare", u: op }, look: [lerp(0, .5, op), lerp(0, -.8, op)], blink: 0, arms: "hidden" }, worn: { jaw: 0, lower: low, breath: .5 + .5 * Math.sin((t - w) * 1.9), face: { eyes: 1, blink: wink(w + 1.0, t, 9), look: [-.62, .62], drop: .4 } }, over: tearRun(364, 1210, 1) + (t > w + .3 ? drop(560, 1215, 1392, x.drip, 1.1) : "") });
  },
  25(t, x) {
    const a = x.t0, j0 = x.cues.jawOpen, L = x.LINE.L23, bk = x.word("L23", 2), my = x.word("L23", 5), jw = s(j0 - .04, j0 + .7, t) * .97 + .03 * s(j0 + .5, j0 + .8, t), w1 = s(j0 + .35, j0 + .75, t), jy = s(bk + .05, bk + .5, t), up = over(L.words && x.word("L23", 4) + .16, my + .1, t, .06), lift = s(j0 + .5, bk + .6, t);
    return bedShot({ t, torn: 1, lift, cam: [lerp(1.018, 1.09, s(a, x.t1, t)), [500, 1090]], inga: { expr: { from: { from: "scared", to: "wonder", u: w1 }, to: "joy", u: jy }, look: [lerp(.5, .75, w1), lerp(-.8, -.55, w1)], arms: "reach", up, blink: Math.max(wink(j0 + .62, t), wink(my + .4, t)), tear: .5 * jy, head: { dx: .05 * up, dy: -.05 * up, roll: lerp(-38, 0, s(j0 + .06, j0 + .56, t)) } }, over: tearRun(364, 1210, 1 - s(j0 + .02, j0 + .3, t)), worn: { jaw: jw, lower: 1, breath: .5 + .5 * Math.sin((t - a) * 2.1), face: { eyes: 1, look: [-.62, .62], drop: .3 }, headAt: undefined }, mom: { talk: x.talk("L23", t), blink: wink(x.word("L23", 4) + .25, t, 11), dy: .012 * Math.sin(t * 2.1), droll: 3 * s(bk, bk + .5, t) - 2 * up } });
  },
  "25b"(t, x) { const a = x.t0, w = x.cues.wrist; return wristShot({ t, cam: [lerp(1.0, 1.06, x.u), [560, 940]], u: s(w - .3, w + .28, t), come: o(a - .1, w - .02, t), hold: .2 + .5 * s(w + .2, w + .5, t), turn: 2 * Math.sin(t * 1.6), drip: x.drip }); },
  "26a"(t, x) {
    const a = x.t0, l = x.cues.lips, dr = x.cues.drips.find((d) => d > a && d < x.t1), end = x.LINE.L24.voEnd, li = over(l - .1, l + .34, t, .05), st = bump(dr + .08, dr + .24, dr + .9, t), dy = lerp(300, 36, s(a - .4, l + .1, t)) - 320 * i(l + .5, x.t1 + .06, t), wd = x.word("L24", 4);
    return glideShot({ t, cam: [lerp(1.05, 1.0, s(a, x.t1, t)), [540, 1300]], dy, dx: 10 * Math.sin(t * 1.3), headAt: { roll: 8 + 3 * Math.sin(t * 1.1) }, inga: { lips: li, yaw: lerp(-30, -8, s(l - .16, l + .1, t)), expr: { from: "moved", to: "secret", u: s(l - .1, l + .3, t) }, look: [lerp(-.55, 0, s(l - .2, l - .06, t)), lerp(.85 * s(wd - .3, wd, t) * (1 - s(l - .2, l - .06, t)), 0, s(l - .2, l - .06, t))], blink: wink(l - .16, t) }, dad: { expr: { from: "asleep", to: "stirs", u: st }, roll: -52 + 2 * st }, drip: x.drip });
  },
  27(t, x) { return ringShot({ t, room: over(x.t1 - .78, x.t1 - .2, t, .05), look: [0, .1], cam: [lerp(1.0, 1.1, s(x.t0 - .6, x.t1 + .6, t)), [540, 1180]] }); },
  28(t, x) {
    const a = x.t0, sm0 = s(x.word("L26", 1) - .1, x.word("L26", 2) + .2, t), wy = lerp(...V.DEEP.waterY, s(a + .5, x.t1 - .3, t)) + 7 * Math.sin(t * 1.9);
    return deepShot({ t, waterY: wy, close: s(a, x.t1, t), cam: [lerp(1, 1.05, x.u), [560, 980]], bob: 6 * Math.sin(t * 1.9 - .5), inga: { talk: x.talk("L26", t), expr: { from: "trust", to: "small", u: sm0 }, look: [lerp(.8, .1, s(a + .4, a + .55, t) * (1 - s(x.cues.small - .9, x.cues.small - .75, t))), lerp(-.5, .8, s(a + .4, a + .55, t) * (1 - s(x.cues.small - .9, x.cues.small - .75, t)))], head: { pitch: 5 * s(a + .45, a + .7, t) * (1 - s(x.cues.small - .85, x.cues.small - .6, t)), roll: -4 * sm0, dy: .012 * Math.sin(t * 1.9 - .3) } }, mom: { blink: wink(a + 1.6, t, 12), dy: .008 * Math.sin(t * 1.9) } });
  },
  29(t, x) {
    const a = x.t0, h = x.cues.handOnHead2, b = x.cues.breath, on = s(h - .62, h, t), sh = s(b + .04, b + .46, t), ck = s(b + .1, b + .4, t), [hx, hy] = V.HEAD.hand, press = s(h, h + .5, t), wv = clamp((t - x.cues.waterOver) / .35);
    return headPose({ t, cam: [lerp(1.05, 1.0, s(a, h, t)), [560, 980]], waterY: V.HEAD.waterY + 6 * Math.sin(t * 1.9) * (1 - s(h - .2, h + .2, t)), handL: [(1 - on) ** 2 * 610 + 2 * on * (1 - on) * 640 + on * on * hx, (1 - on) ** 2 * 1560 + 2 * on * (1 - on) * 560 + on * on * hy], elbow: [lerp(670, 575, on), lerp(1500, 1085, on)], jaw: 1 - sh, wave: wv, inga: { cheeks: ck, expr: { from: "small", to: "trust", u: s(h - .1, h + .5, t) }, look: [lerp(.75, .85, on), lerp(-.35, -.55, on)], blink: Math.max(wink(h + .08, t, 9), 0), head: { dy: .02 * press, pitch: 2 * press } }, mom: { talk: x.talk("L27", t), blink: wink(b - .5, t, 12), droll: -3 * s(a + .6, a + 1.2, t) }, face: { eyes: 1, look: [-.7, .5], blink: Math.max(0, .9 * (1 - s(b + .36, b + .6, t)) * sh) } });
  },
  30(t, x) {
    const w = [0, 1, 2].map((n) => x.word("L28", n)), a = x.t0, li = 1 - .17 * s(w[0] + .2, w[0] + .6, t) - .2 * s(w[1] + .2, w[1] + .6, t) - .22 * s(w[2] + .15, w[2] + .5, t);
    return moonShot({ t, n: lerp(9.6, 11, s(a, a + 1.6, t)), long: clamp((t - w[1] + .2) / (x.t1 + 1.7 - w[1])), light: li, cam: [lerp(1, 1.06, x.u), [540, 820]] });
  },
};
// a run of water on her cheek
function tearRun(x, y, u) { const l = 58 * u; return P(sm([[x - 7, y], [x + 7, y - 2], [x + 8, y + l * .6], [x + 10, y + l], [x + 3, y + l + 8], [x - 4, y + l], [x - 5, y + l * .5]]), E.drop, .8) + P(ell(x + 3, y + l - 4, 3, 5, 3), "#ffffff"); }
export const draw = (shot, t, x) => { const f = SHOTS[shot]; if (!f) throw new Error(`sk scene b: no shot ${shot}`); return f(t, x); };
void headOn;

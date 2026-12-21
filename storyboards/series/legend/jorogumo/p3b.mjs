// Jorogumo board slice p3b = shots 34-36 (the wet red sandal on her foot, the drop on his wrist; "Papa... who is the lady?"; he tells her, grandma goes white).
// SHOT-SPEC-P3.md 74-113, SLICES.md rules, LIB-NOTES.md. Home, relit (pendant 1, cordLen 25). The pair at FK (embrace, one knee), grandma at GK (L hand on the bead), the axe lies at (7480, 4775).
// 34A V34 foot close (still poses, k ~350) | 34B V34B the wipe (k <= 130) | 35 V35 her face lifts and asks (headUp) | 36A V36 he strokes her hair (stroke) | 36B V36B grandma's face goes white.
// Frame order (SLICES home order): S.back, S.paper, floorPool, axe, people (+ bodyLight), sandal on her foot, S.mid, S.front, S.light, air, grade, vignette, grain.
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { embrace, drawEmbrace, embraceHeads } from "../../../../tools/svg2d/lib/folklore/stock/embrace.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { solve, project as skProject } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------------------------------------------------------------- plan numbers (SHOT-SPEC-P3 header, SLICES act-3 plan)
const FK = [7520, 4720, 35], GK = [7640, 4640, 35], BULB = [7600, 4650, 213], BEAD = [7600, 4650, 159], AXE = [7480, 4775, 35];
const V34 = { C: [7430, 4650, 55], yaw: 26.6, pitch: -7, F: 1700, cx: -217, cy: 522 }  // spec cx 541 cy 999; panned: the stock pair puts her near foot ~(1298, 1477), not (540, 1000) (spec foot h 70 is 35 cm above the tatami);
const V34B = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 560, cx: 461, cy: 1004 }  // spec cx 412 cy 1077; panned (his head 49 px left / 73 px low);
const V35 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 945, cx: 123, cy: 957 }  // spec cx 242 cy 1149; panned so her face lands (560, 1020);
const V36 = { C: [7560, 4885, 150], yaw: -100.8, pitch: -4.6, F: 800, cx: 471, cy: 987 }  // spec cx 440 cy 1061; panned so his face lands (440, 1060);
const V36B = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 2100, cx: 863, cy: 1485 }  // spec cx 956 cy 1103; panned so her face lands (540, 1180);
const yawIn = (v, feet, phi) => {
  const c = v.yaw * D2R, f = [Math.cos(phi * D2R), Math.sin(phi * D2R)], r = [-Math.sin(c), Math.cos(c)], tc = [v.C[0] - feet[0], v.C[1] - feet[1]], L = Math.hypot(tc[0], tc[1]);
  return Math.atan2(f[0] * r[0] + f[1] * r[1], (f[0] * tc[0] + f[1] * tc[1]) / L) / D2R;
};

// ---------------------------------------------------------------- cast
const girl = preset("girl-palenight", { owner: "girl" }), dad = preset("man-woodcutter", { owner: "dad" }), gran = preset("granny-kappogi", { owner: "gran" });
const AF = actor(dad, { dir: 1 }), AK = actor(girl, { dir: 1 });
const GRAN = {};
const granClip = (dir) => (GRAN[dir] ??= (() => { const A = actor(gran, { dir }); return { A, K: A.kneel(80) }; })());
const TC0 = 2.4;   // inside the kneel hold (as p2a)
const HOME = { futons: 1, quilts: { F: "on", K: "on", G: "empty" }, pendant: 1, boards: 1, lamp: 1, lived: 1, corner: 0.6, cornerLayer: "back", cord: 1, cordLen: 25 };
const blink = (t, a, d = 0.17) => { const q = (t - a) / d; return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; };
const breathBlink = (t, ph) => { const q = ((t + ph) % 3.4 + 3.4) % 3.4; return q < 0.17 ? Math.sin(q / 0.17 * Math.PI) : 0; };

const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function heads(fn) {   // dry draw with the logs open: the head entries of what fn draws; the real frame's logs untouched
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  let h = []; try { fn(); h = globalThis.__HEADLOG; } finally { for (const [n, v] of keep) globalThis[n] = v; }
  return h;
}
const faces = (x, hs, k) => { for (const h of hs) if (h && !h.hidden && h.view !== "back") x.face(h.head[0], h.head[1], 0.6 * k); };   // head log k is 1: r from the figure k

// ---------------------------------------------------------------- the pair at FK
// c.emb(u) -> embrace state; c.hand = { side, tg(t, J) } his near hand (reachTo); c.sandal side; c.drop = { ... }
function pairOf(cam, t, u, c) {
  const q = cam.project(FK), k = 25.5 * q.s, kk = 0.94 * k;
  const s = embrace(AF, AK, c.emb.t, c.emb.o);
  if (c.emb.breath) { const bf = (x) => 0.5 - 0.5 * Math.cos(2 * Math.PI * x / 3.4); s.F.pose.breath = bf(c.emb.breath.f); s.K.pose.breath = bf(c.emb.breath.k * 1.15); }   // clutch breath continuous with headUp (the stock adds +1.0 s to his clock inside headUp)
  const sh0 = -((-0.15 * s.mirror) * Math.cos((s.Yc ?? s.Yf) * D2R) + (-1.3) * Math.sin((s.Yc ?? s.Yf) * D2R)) * k;   // drawEmbrace "center"
  const atF = { x: q.x + sh0 + s.F.x * k, y: q.y, k, yaw: s.F.yaw, on: "floor" }, atK = { x: q.x + sh0 + s.K.x * kk, y: q.y, k: kk, yaw: s.K.yaw, on: "floor" };
  const P = dad.fig.P, J0 = solve(s.F.pose, P).J, pr = (p) => skProject(p, { x: atF.x, y: atF.y, k }, s.F.yaw);
  const out = { s, q, k, atF, atK, sh0 };
  if (c.hand) {   // his near hand: reachTo his own knee / thigh (own knee-top point + 0.1 hh)
    const S = c.hand.side, kn = J0["knee" + S], hp = J0["hip" + S], dl = Math.hypot(hp[0] - kn[0], hp[1] - kn[1], hp[2] - kn[2]) || 1;
    const top = (p) => { const r = pr(p); return [(r[0] - atF.x) / k, (atF.y - r[1]) / k + 0.1]; };
    const knee = top(kn), thigh = top([kn[0] + (hp[0] - kn[0]) / dl * 0.25, kn[1] + (hp[1] - kn[1]) / dl * 0.25, kn[2] + (hp[2] - kn[2]) / dl * 0.25]);
    const loc = (sx, sy) => [(sx - atF.x) / k, (atF.y - sy) / k];   // screen px -> his floor-origin hh
    const tgt = c.hand.to ? loc(c.hand.to[0], c.hand.to[1]) : null;
    const tg = (tt) => {
      if (tgt) { const a = sm((tt - 0.1) / 0.8); return [lerp(knee[0], tgt[0], a), lerp(knee[1], tgt[1], a)]; }   // 34A: his hand goes down to the floor under her foot (the drop lands on that wrist)
      const a = c.hand.wipe ? 1 - sm((tt - 0.08) / 0.62) : 0;   // 34B: one brush of the wet wrist DOWN his trouser leg: thigh -> knee
      return [lerp(knee[0], thigh[0], a), lerp(knee[1], thigh[1], a)];
    };
    const st = reachTo(AF, { pose: s.F.pose, Y: s.F.yaw, x: s.F.x }, S, tg, { t: c.hand.t, t0: -10, ramp: 0.4, step: false, pose: "hold" });
    s.F.pose = st.pose;
    const J1 = solve(s.F.pose, P).J, w = pr(J1["wrist" + S]);
    out.wrist = [w[0], w[1]]; out.knee = pr(kn);
  }
  if (c.fexpr) s.F.pose = { ...s.F.pose, expr: c.fexpr };
  if (c.kexpr || c.kblink) s.K.pose = { ...s.K.pose, expr: c.kexpr ?? s.K.pose.expr, blink: Math.max(s.K.pose.blink ?? 0, c.kblink ?? 0) };
  embraceHeads(s, AF, AK);   // after reachTo / expr changes: head-neck <= 30 deg
  out.draw = () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k, center: true });
  out.footAt = (side) => JP.footPoints(girl, s.K.pose, atK, side);
  return out;
}

function grandma(cam, t, v, o) {
  const sp = GK, q = cam.project(sp), k = 25.5 * q.s, Y = yawIn(v, sp, 180), dir = Math.sin(Y * D2R) >= 0 ? 1 : -1, { A, K } = granClip(dir);
  let st = { ...K.at(TC0 + t), Y };
  const origin = [q.x, q.y], bead = () => { const b = cam.project(BEAD); return [(b.x - origin[0]) / k, (origin[1] - b.y) / k]; };
  st = reachTo(A, st, "L", bead, { t, t0: -10, ramp: 0.4, step: false, pose: "hold", touch: { id: "gran" } });   // the bead hangs in front of her face in V36B
  const pose = { ...st.pose, blink: Math.max(st.pose.blink ?? 0, breathBlink(t, 1.1)), head: { ...st.pose.head, yaw: 0 }, expr: o.expr ?? "calm" };
  const at = { x: q.x + (st.x ?? 0) * k, y: q.y, k, yaw: st.Y, on: "floor-gran" };
  logSurface({ id: "floor-gran", a: [0, q.y], b: [1080, q.y] });
  return { pose, at, k, svg: drawStock(gran, pose, at), person: gran };
}

// ---------------------------------------------------------------- the frame
const POOL_CM = 330 / KW.camera({ ...KW.VIEWS["H-WIDE"] }).project([7600, 4650, 35]).s;
function frame(t, x, v, c) {
  resetIds(); KLK.resetIds(); KLK.mood(-0.3);
  const S = JH.joroHome(v, t, HOME), cam = S.cam, bulb = cam.project(BULB), pool = cam.project([7600, 4650, 35]);
  let out = S.back + S.paper + floorPool({ x: pool.x, y: pool.y, rx: POOL_CM * pool.s, col: KLK.E.pendant, a: 0.5 });
  const ax = cam.project(AXE); out += JP.prop("axe", ax.x, ax.y, ax.s, { state: "lying" }, t);
  const lampOn = (hd) => !hd || Math.hypot(hd.head[0] - bulb.x, hd.head[1] - bulb.y) <= 500;
  let G = null, Pr = null, post = "";
  const qg = cam.project(GK);
  if (c.gran && cam.depth(GK) > 60 && qg.x > -300 && qg.x < 1400) {
    G = grandma(cam, t, v, c.gran);
    const hd = heads(() => drawStock(gran, G.pose, G.at)); faces(x, hd, G.k);
    G.out = G.svg + (lampOn(hd[0]) ? bodyLight(gran, G.pose, G.at, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.30, heads: 4.6 }) : "") + (c.gran.white ? bodyLight(gran, G.pose, G.at, { from: [bulb.x, bulb.y], col: "#5F6FB0", mode: "multiply", a: c.gran.white, heads: 4.6 }) : "");
  }
  if (c.pair) {
    Pr = pairOf(cam, t, c.u, c.pair);
    const hd = heads(() => Pr.draw()); faces(x, hd, 0.97 * Pr.k);
    const lit = c.pair.light ?? lampOn(hd.find((h) => !h.hidden));
    const pairSvg = Pr.draw() + (lit ? bodyLight(() => Pr.draw(), null, { x: Pr.q.x, y: Pr.q.y, k: Pr.k }, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.30, heads: 4.6 }) : "");
    const front = G && cam.depth(GK) < cam.depth(FK);
    out += (G && !front ? G.out : "") + pairSvg + (G && front ? G.out : "");
    if (c.pair.sandal) {
      const side = c.pair.sandal, foot = Pr.footAt(side), st = { state: "onFoot", wet: 1, foot, pitch: 0, dir: foot.toe[0] >= foot.heel[0] ? 1 : -1 };
      if (c.pair.drop) {
        post = JP.prop("sandal", foot.heel[0], foot.heel[1], foot.k / 25.5, st, t);
        // a bright drop (#dff2ff, r 0.08 hh) falls from her wet dress against his dark cuff and lands on his wrist; the splash is 0.1 s
        const w = Pr.wrist, tFall = 0.3, lu = c.u - c.pair.drop.landU, hh = Pr.k, r = 0.08 * hh * 0.75, x0 = w[0] + 0.12 * hh, y0 = w[1] - 0.55 * hh;
        const fu = (c.u - (c.pair.drop.landU - tFall)) / tFall;
        if (fu >= 0 && lu < 0) { const yy = y0 + (w[1] - y0) * fu * fu; post += `<ellipse cx="${(x0 + (w[0] - x0) * fu * fu).toFixed(1)}" cy="${yy.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.5).toFixed(1)}" fill="#dff2ff" stroke="#8fb4d4" stroke-width="2"/>`; }
        if (lu >= 0 && lu < 0.35) {   // splash 0.1 s, then a bright wet blot on the cuff that fades
          const a = Math.min(1, lu / 0.1); let sp = "";
          if (lu < 0.1) [[-1, 0.8], [0.1, 1.2], [1, 0.9]].forEach(([dx, hgt]) => { sp += `<circle cx="${(w[0] + dx * 30 * a).toFixed(1)}" cy="${(w[1] - hgt * 36 * Math.sin(a * Math.PI * 0.8)).toFixed(1)}" r="${(r * 0.5 * (1 - 0.4 * a)).toFixed(1)}" fill="#dff2ff" opacity="${(1 - a).toFixed(2)}"/>`; });
          sp += `<ellipse cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" rx="${(r * 1.6 * a).toFixed(1)}" ry="${(r * 0.8 * a).toFixed(1)}" fill="#dff2ff" opacity="${(0.9 * (1 - sm((lu - 0.1) / 0.25))).toFixed(2)}"/>`;
          post += sp;
        }
      } else post = JP.prop("sandal", foot.heel[0], foot.heel[1], foot.k / 25.5, st, t);
      out += post;
    }
  } else if (G) out += G.out;
  out += S.mid + S.front + S.light;
  out += air({ x: bulb.x, y: bulb.y, r: 300, col: KLK.E.bulb, a: 0.16, faces: faceBoxes() });
  return out + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
}

// ---------------------------------------------------------------- shots
// 36A: his free hand rises slowly (u 0 - 1.45), makes ONE slow pass over the top of her hair (1.0 s, u 1.45 - 2.45: the stock stroke 0.9 -> 1.5 = one down-up) and rests there at the cut (84.50)
const stT = (u) => u < 1.45 ? 0.9 * u / 1.45 : u < 2.45 ? 0.9 + 0.6 * (u - 1.45) : 1.5;
const SIDE_NEAR = { L: "L", R: "R" };
export const dbg = { frame, V34, V34B, V35, V36, V36B, FK, GK, pairOf, yawIn };
export const shots = [
  { shot: 34, draw: (t, x) => {
    const cutT = x.cut?.[0] ?? 78.15;
    if (t < cutT) {   // A: V34, foot close, still poses (breath)
      const u = t - x.t0;
      return frame(t, x, V34, { u, pair: { emb: { t: u, o: { phase: "clutch", yaw: "overShoulder" } }, hand: { side: "R", t: u, wipe: false, to: [470, 800] }, sandal: "L", drop: { landU: 1.25 } } });
    }
    const uB = t - cutT;
    return frame(t, x, V34B, { u: uB, pair: { emb: { t: t - x.t0, o: { phase: "clutch", yaw: "overShoulder" } }, hand: { side: "R", t: uB, wipe: true }, sandal: "L" }, gran: {} });
  } },
  { shot: 35, draw: (t, x) => {
    const u = t - x.t0, cl = { phase: "clutch", yaw: "overShoulder" };
    const up = u < 0.10 ? { t: u, o: cl, breath: { f: u + 0.9, k: u - 0.1 } } : u < 0.50 ? { t: u - 0.10, o: { phase: "headUp", yaw: "overShoulder" } } : { t: u, o: { ...cl, head: 1 }, breath: { f: u + 0.9, k: u - 0.1 } };
    const tk = x.talk("L18", t);
    return frame(t, x, V35, { u, pair: { emb: up, sandal: "L", light: true, kexpr: tk > 0.03 ? { state: "talk", talk: tk } : { state: "fear" }, kblink: blink(u, 1.0) } });   // grandma stands 76 pct outside the frame here (FACE_EDGE): not drawn; the dark corner stays in the wall
  } },
  { shot: 36, draw: (t, x) => {
    const cutT = x.cut?.[0] ?? 84.5;
    if (t < cutT) {
      const u = t - x.t0, tk = x.talk("L19", t);
      return frame(t, x, V36, { u, pair: { emb: { t: stT(u), o: { phase: "stroke", yaw: 35 } }, sandal: "L", light: true, fexpr: tk > 0.03 ? { state: "talk", talk: tk } : "calm" }, gran: {} });
    }
    const uB = t - cutT;
    return frame(t, x, V36B, { u: uB, gran: { expr: { state: "fear", talk: 0.25 }, white: 0.25 * sm(uB / 0.4) } });
  } },
];

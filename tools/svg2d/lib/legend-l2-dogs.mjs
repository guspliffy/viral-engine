// Lock it twice (Lobizón redo): THE TWO DOGS (stock dogs, legend-lb-animals.mjs looks: black-and-tan, village). O, 25 Dec 2026.
// ============================== USAGE ==============================
//   import * as DG from "./legend-l2-dogs.mjs";     LB.resetIds(); LB.mood("night") first. Pure functions of (t, numbers).
//   dogs2(t, { mode, at, u, ropes }) -> { back, front, svg, at: [{ head, neck }] }      draw over S.back of out(); with their stakes, ropes, shadows
//        mode "sit"   (VIGIL)  both sit, both heads the same way, out of the picture to the right front. at = L2.VIEWS.VIGIL.dogs (default); up [a, b] 0..1 = each one's head: hangs .. up (default up); their size here = real beside Bruno (k 205)
//        mode "stare" (DOGS)   from behind three-quarter: stiff legs, hackles up, tail between the legs, ears flat, trembling; heads to the house. ropes 0..1 = how tight (default 1). at = L2.VIEWS.DOGS.dogs
//        mode "run"   (DOGS)   u 0..1 in 0.9 s, linear: 0 = the ropes snap (same picture as "stare"), 0.4 = turned round, 1 = both gone at the left front. Draw front OVER Bruno's shoulder or not, as you like: back = the farther dog
//   dogsFar(t, [{ x, y, k }, ..]) -> { svg }   KEYCH: the same two, small, stiff, before the house. at = out("KEYCH").at("dogs")
import * as LB from "./legend-lb-look.mjs";
import * as L2 from "./legend-l2-plan.mjs";
import { path } from "./folklore/cast/kun-hands.mjs";
import { form, fil, tube, line, dust } from "./legend-lb-props.mjs";
import { animal } from "./folklore/stock/animals/index.mjs";
const { M, E, clamp, lerp, hash } = LB;
const r1 = (v) => Math.round(v * 10) / 10, ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
const DOGS_AT = L2.VIEWS.DOGS.dogs.map((d, i) => ({ ...d, x: d.x + (i ? 0 : 50) }));      // the near one 50 px right of the plan: free of Bruno's shoulder
const LOOK = [{ look: "guard", seed: 4 }, { look: "village", seed: 9 }], RUN = 0.9, TURN = 0.34;
// frightened: stands on stiff legs, weight thrown back, back up, tail under the belly, ears flat, mouth shut
const STIFF = { hip: [-20.5, 38.5], ch: [13.5, 41], neckA: 40, headP: -4, tailA: 266, tailC: 20, flatF: 0, flatH: 0, dF: [3.5, 0], dH: [1.5, 0], arch: 3, ear: 1, lid: 0, jaw: 0, fluff: 0.9, headY: 0, headR: 0 };
const FLEE = { ...STIFF, hip: [-20, 36], ch: [15.5, 34.5], neckA: 22, headP: 2, arch: 1, dF: [0, 0], dH: [0, 0], fluff: 0.6, jaw: 0.12 };
function make(i, p, mode, k, yaw, up = 1) {      // up 0..1 (sit) = the head: hangs, tired .. up, ears up
  const script = mode === "sit" ? [{ at: -2, do: "sit" }] : mode === "run" ? [{ at: 0, do: "turn", turn: 168, dur: TURN }, { at: TURN, do: "run", dist: 480, exit: true, enter: true }] : [];
  const A = animal("dog", { ...LOOK[i % 2], x: p.x, y: p.y, k, yaw, tilt: 10, script, still: mode !== "sit", mood: mode === "sit" ? "calm" : "scared", light: { from: -1, col: E.moonRim, a: 0.55 } });
  A.A.poses = mode === "sit" ? { ...A.A.poses, sit: { ...A.A.poses.sit, neckA: lerp(30, 78, up), headP: lerp(-24, -1, up), ear: lerp(0.55, 0, clamp(up)), headY: lerp(0, (A.A.poses.sit.headY ?? 0), up) } } : { ...A.A.poses, stand: mode === "run" ? FLEE : STIFF }; return A;
}
const ropeS = (P, k) => { const w = clamp(k * 0.5, 2, 4.5), rw = k * 0.62; return fil(tube(P, rw + w * 0.6, 6), E.ink) + fil(tube(P, rw, 6), M.rope) + `<path d="${path(P, false)}" fill="none" stroke="${M.pBrown}" stroke-width="${r1(rw * 0.9)}" stroke-dasharray="${r1(k * 0.7)} ${r1(k * 1.5)}"/>`; };
function stake(st, k, i) { const w = clamp(k * 0.5, 2, 4.5), S = (L) => L.map(([a, b]) => [st[0] + a * k, st[1] + b * k]); return fil(S([[-9, 4], [4, 1], [16, 4], [6, 8], [-6, 8]]), M.earthDD, 0.6) + form(S([[-2.4, -15], [0.4, -17], [3, -14.6], [3.4, 4], [2, 6], [-2.6, 5.6], [-3, 3]]), M.post, fil(S([[0.8, -18], [4, -18], [4, 7], [0.6, 7]]), M.postD) + fil(S([[-2, -14], [-1, -14.6], [-1.4, 2], [-2.4, 2]]), M.woodL), w, i) + form(S([[-3.2, -5], [3.6, -5.6], [4, -2], [-3, -1]]), M.rope, line(S([[-3, -3.2], [3.6, -3.8]]), w * 0.6, M.pBrown), w * 0.8, 3); }
export function dogs2(t = 0, o = {}) {
  const mode = o.mode ?? "stare", run = mode === "run", sit = mode === "sit", u = clamp(o.u ?? 0), at = o.at ?? (sit ? L2.VIEWS.VIGIL.dogs : DOGS_AT), res = []; let back = "", front = "";
  at.map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y).forEach(([p, i]) => {
    const k = 4.9 * p.k * (sit ? 1.5 : 1), yaw = sit ? [58, 50][i % 2] : [138, 128][i % 2], T = run ? Math.max(0, u * RUN - 0.05 * i) : 0, A = make(i, p, mode, k, yaw, o.up?.[i] ?? 1), z = 1 + 0.32 * ss((T - TURN) / 0.8);
    // trembling: small, quick, in bursts; gone while they run
    const tr = sit ? 0 : (0.55 + 0.45 * Math.sin(t * 5.1 + i * 2)) * (run ? 1 - clamp(T * 8) : 1), sx = 1.5 * tr * Math.sin(t * 71 + i), sy = 0.8 * tr * Math.sin(t * 59 + i * 3), c = { k: k * z }, time = run ? T : t;
    const G = A.at(time, c), body = A.svg(time, { ...c, shadow: false }), nk = xy(G.neck ?? G.head), hd = xy(G.head), w = clamp(k * 0.5, 2, 4.5);
    const st = sit ? [p.x - 26 * k, p.y + 5 * k] : [p.x - (i % 2 ? 46 : 52) * k, p.y + (i % 2 ? 8 : 11) * k], gx = p.x + (G.back ? 0 : 0);
    const cx = run ? (hd[0] + (G.top ? xy(G.top)[0] : hd[0])) / 2 : gx, off = run ? clamp((T - 0.1) * 5) : 0;
    const sh = (x, y, q, a) => fil([[x - 36 * q, y], [x - 18 * q, y - 3.4 * q], [x + 22 * q, y - 2.6 * q], [x + 38 * q, y + 0.8 * q], [x + 18 * q, y + 4 * q], [x - 22 * q, y + 3.4 * q]], M.earthDD, a);
    // the shadow runs with him: its middle lies under the body on the line he runs along
    const y1 = p.y + Math.max(0, nk[1] - (A.at(0, c).neck ? xy(A.at(0, c).neck)[1] : nk[1])) * (run ? 0.8 : 0); let s = stake(st, k, i) + sh(run ? lerp(p.x, cx + 14 * k * off, off) : p.x, y1, k * z * (sit ? 0.72 : 0.9), 0.6);
    const kn = [st[0] + 1.5 * k, st[1] - 4 * k], tight = sit ? 0 : clamp(o.ropes ?? 1);
    if (!run || T < 0.03) { const m = [(nk[0] + kn[0]) / 2, (nk[1] + kn[1]) / 2 + k * lerp(sit ? 13 : 8, 1.2, tight) + tr * Math.sin(t * 63) * k * 0.12]; res[i] = { head: hd, neck: nk }; s += `<g transform="translate(${r1(sx)} ${r1(sy)})">${body}</g>` + ropeS([kn, m, nk], k); }
    else { // snapped: his end flies after him, the other whips back and falls
      const v = clamp(T / 0.35), wv = Math.sin(T * 24 + i) * k * 5 * (1 - 0.4 * v), dx = Math.sign(cx - nk[0] || 1), len = 30 * k, bk = T < TURN ? 1 : 1.0, tail = [[nk[0], nk[1]], [nk[0] + bk * len * 0.4, nk[1] + wv * 0.5 + 5 * k], [nk[0] + bk * len * 0.8, nk[1] - wv + 7 * k], [nk[0] + bk * len * 1.15, nk[1] + wv * 1.2 + 10 * k]];
      const fl = ss(T / 0.4), e = [[kn[0], kn[1]], [kn[0] + 12 * k, kn[1] - 9 * k * (1 - fl) + 5 * k * fl], [kn[0] + (22 - 3 * fl) * k, kn[1] - 16 * k * (1 - fl) + 4.6 * k * fl], [kn[0] + (30 - 12 * fl) * k, kn[1] - 10 * k * (1 - fl) + 8 * k * fl]]; void dx; res[i] = { head: hd, neck: nk };
      s += ropeS(e, k) + ropeS(tail, k * z) + body + dust(T - 0.06, { x: p.x - 6 * k, y: p.y + 2 * k, w: 60 * k, h: 20 * k, dir: 0.5, dur: 0.6, count: 8, seed: i * 20 + 1, col: M.earthL }) + dust(T - TURN - 0.05, { x: p.x - 30 * k, y: p.y + 10 * k, w: 70 * k, h: 24 * k, dir: 0.6, dur: 0.6, count: 8, seed: i * 20 + 7, col: M.earthL }); }
    s += form([[nk[0] - 2.2 * k * z, nk[1] - 1.2 * k], [nk[0], nk[1] - 1.8 * k], [nk[0] + 1.4 * k * z, nk[1] + 0.4 * k], [nk[0] - 1 * k, nk[1] + 1.4 * k]], M.rope, "", w * 0.8);
    if (i === 0) front += s; else back += s;
  });
  return { back, front, svg: back + front, at: res };
}
export function dogsFar(t = 0, at = [{ x: 905, y: 1196, k: 0.92 }, { x: 1002, y: 1176, k: 0.8 }]) {
  return { svg: at.map((p, i) => { const k = 1.15 * p.k, A = make(i, p, "stare", k, [150, 172][i % 2]), sx = 0.7 * Math.sin(t * 71 + i * 2); return fil([[p.x - 34 * k, p.y], [p.x, p.y - 4 * k], [p.x + 40 * k, p.y + 1 * k], [p.x + 4 * k, p.y + 6 * k]], M.earthDD, 0.6) + `<g transform="translate(${r1(sx)} 0)">${A.svg(t, { shadow: false })}</g>`; }).join("") };
}

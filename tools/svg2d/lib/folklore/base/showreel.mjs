// Movement base: THE SHOWREEL a board is made of: one move after the other, the camera walks round it, its name stands above it.
//   export const { TIMELINE, DUR, draw } = reel(SHOTS);      shot = { id, label, move, t: [from, to] s of the move, yaw: [from, to] deg, k: px per head, eye: [x, y, z] in the middle of the picture (added to the move's track when it walks) }
import { readFileSync } from "node:fs";
import { camera, scene, solved, resetIds } from "./figure.mjs";
import { soft } from "./moves.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const BACK = `<defs><radialGradient id="wl" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#a48fb0"/><stop offset=".55" stop-color="#7b6a94"/><stop offset="1" stop-color="#4c4068"/></radialGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a6e"/><stop offset="1" stop-color="#3a2f50"/></linearGradient><filter id="sf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
function shadows(f, cam) {
  let s = ""; const spot = (p, rx) => { const q = cam.px([p[0], 0, p[2]]); s += `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${(rx * cam.k).toFixed(1)}" ry="${(rx * 0.26 * cam.k).toFixed(1)}"/>`; };
  for (const st of f.people) if (!st.covered) { const { J } = solved(st); for (const S of ["L", "R"]) spot(J["ankle" + S].map((v, i) => (v + J["ball" + S][i]) / 2), 0.5); spot(J.pelvis, 0.75); }
  for (const q of f.solids) for (const b of (q.blocks ?? []).slice(2)) spot(b.c, 0.26);
  for (const q of f.solids) if (q.lies) for (const v of [-2, -1, 0, 1, 2]) spot(q.top(v * 1.1), 1.1);
  return `<g fill="#1d1430" opacity=".42" filter="url(#sf)">${s}</g>`;
}
export function reel(SHOTS) {
  let at = 0; const TIMELINE = SHOTS.map((s) => { const e = { id: s.id, at, end: Math.round((at + s.t[1] - s.t[0]) * FPS) / FPS }; at = e.end; return e; }), DUR = at;
  function draw(time) {
    resetIds(); const i = Math.max(0, TIMELINE.findIndex((s) => time < s.end - 1e-6)), n = time >= DUR ? SHOTS.length - 1 : i, S = SHOTS[n], u = (time - TIMELINE[n].at), v = Math.min(1, u / (S.t[1] - S.t[0])), f = S.move.at(S.t[0] + u);
    const yaw = S.yaw[0] + (S.yaw[1] - S.yaw[0]) * (0.35 * v + 0.65 * soft(0, 1, v)), c0 = camera({ x: 0, y: 0, k: S.k, yaw }), e = c0.px(f.track ? S.eye.map((v, q) => v + f.track[q] * (S.follow ?? 1)) : S.eye), cam = camera({ x: 540 - e[0], y: 1030 - e[1], k: S.k, yaw }), far = cam.px([0, 0, 0])[1] - 0.55 * S.k;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${BACK}<rect width="${W}" height="${H}" fill="url(#wl)"/><rect y="${far.toFixed(1)}" width="${W}" height="${H}" fill="url(#fl)"/>${shadows(f, cam)}${scene(f.people, f.solids, cam).svg}`
      + `<text x="540" y="215" font-family="Inter" font-weight="900" font-size="58" text-anchor="middle" fill="#fff6e6" stroke="#1a1226" stroke-width="12" paint-order="stroke" stroke-linejoin="round">${S.label}</text></svg>`;
  }
  return { TIMELINE, DUR, draw };
}

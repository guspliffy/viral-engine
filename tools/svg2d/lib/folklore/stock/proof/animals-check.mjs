// Computed check of the stock animals' legs and feet (wings and heads are not measured: look at strips for those): node tools/svg2d/lib/folklore/stock/proof/animals-check.mjs [kind]      (no browser; under a minute a kind: run the kinds side by side)
//   SLIDE    a foot on the ground moves over it (cm per frame)          REACH  a leg is stretched past its bones            SINK  a foot goes under the ground
//   (the limit for POP grows with the speed of the body: a running animal needs fast feet)
//   POP      a leg joint jumps in one frame (against the frame before and after)                                    NAN   a broken number in the drawing
import { animal, LOOKS, MOVES } from "../animals/index.mjs";
import { LIMBS } from "../animals/log.mjs";
const only = process.argv[2], F = 60; let bad = 0, runs = 0, frames = 0;
const fail = (c, w) => { bad++; if (bad < 60) console.log(c.padEnd(6), w); };
for (const kind of Object.keys(LOOKS)) { if (only && kind !== only) continue;
  const builds = new Set(), looks = Object.keys(LOOKS[kind]).filter((l) => { const b = JSON.stringify(LOOKS[kind][l].build ?? {}); return builds.has(b) ? false : builds.add(b); });   // two looks on one build have the same legs
  for (const [name, script] of Object.entries(MOVES[kind])) for (const yaw of [90, 25]) for (const look of looks.length > 2 && yaw === 25 ? [looks[0]] : looks) {
    runs++; const a = animal(kind, { look, yaw, k: 6, script }), T = Math.max(...script.map((m) => m.at + (m.dur ?? 1.4))) + 0.6, size = a.A.size, prev = {}, worst = {};
    const note = (c, v, t, x = "") => { if (!worst[c] || v > worst[c].v) worst[c] = { v, t, x }; };
    LIMBS.on = true;
    for (let i = 0; i <= T * F; i++) { const t = i / F; LIMBS.list = []; const svg = a.draw(t).svg; frames++; if (/NaN|undefined|Infinity/.test(svg)) note("NAN", 1, t);
      for (const e of LIMBS.list) { const p = prev[e.leg] ?? (prev[e.leg] = []), h = e.root.h * Math.PI / 180, W = ([X, Y, Z]) => [e.root.x / size + X * Math.cos(h) - Z * Math.sin(h), Y + (e.root.y ?? 0), e.root.z / size + X * Math.sin(h) + Z * Math.cos(h)], q = { pts: e.pts.map(W), foot: e.foot && W(e.foot), down: e.down };
        if (e.over > 1.085) note("REACH", e.over, t, e.leg); if (e.foot && e.foot[1] + (e.root.y ?? 0) - (e.root.floor ?? 0) < -0.05) note("SINK", (e.root.floor ?? 0) - e.foot[1] - (e.root.y ?? 0), t, e.leg);
        const o = p.at(-1), oo = p.at(-2); if (o && e.foot && e.down && o.down) { const d = Math.hypot(q.foot[0] - o.foot[0], q.foot[2] - o.foot[2]); if (d > 0.12) note("SLIDE", d, t, e.leg); }
        if (o && oo) q.pts.forEach((v, j) => { const a2 = Math.hypot(...v.map((z, m) => z - 2 * o.pts[j][m] + oo.pts[j][m])), run = Math.hypot(q.pts[0][0] - o.pts[0][0], q.pts[0][2] - o.pts[0][2]), lim = (e.pop ?? 1) * (({ dog: 2.6, cat: 1.8 }[kind] ?? 0.11 * a.A.B.pose.stand.ch) + (a.A.bird ? 0.8 : 0.3) * run); if (a2 > lim) note("POP", a2, t, `${e.leg}.${j}`); });
        p.push(q); if (p.length > 2) p.shift(); } }
    LIMBS.on = false;
    for (const [c, v] of Object.entries(worst)) fail(c, `${kind} ${look} "${name}" yaw ${yaw}: ${v.v.toFixed(2)} at ${v.t.toFixed(2)} s ${v.x}`);
  } }
console.log(`${bad ? "FAIL" : "PASS"} animals-check: ${bad} findings in ${runs} runs, ${frames} frames`); process.exitCode = bad ? 1 : 0;

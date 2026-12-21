// FACE_CROSS (stock DESIGN 3.1, builder 4b, 9 Dec 2026): every upper arm and forearm of everyone against every head ellipse grown by
// 0.1 hh, sampled every --every s (default 0.1). Exempt: an arm whose hand logs touch: { id: <its own owner> } (the fold layout:
// own hands in a face pose), against its own head only. Reads the board's arm / hand / head logs (logArm, logHand, logHead).
//   node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs [board.mjs] [--every 0.1]   -> one line per hit, "FACE_CROSS hits N"; exit 1 on hits
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2), ev = args.indexOf("--every"), every = ev >= 0 ? +args[ev + 1] : 0.1;
const file = args.find((a, i) => !a.startsWith("--") && (ev < 0 || i !== ev + 1)) ?? new URL("./board.mjs", import.meta.url).pathname;
const B = await import(pathToFileURL(resolve(file)).href);
const base = (o) => String(o).split(/[.#]/)[0];
const P = (v, k = 1) => [v[0] * k, v[1] * k];

// the head as an ellipse in px: centre half a head above the jaw, semi-axes half the width / height, each + 0.1 hh
function ellipse(h) {
  const k = h.k ?? 1, hh = (h.headH ?? 1) * k, hw = (h.headW ?? 0.8 * (h.headH ?? 1)) * k, jaw = P(h.jaw ?? [h.head[0], h.head[1] + 0.5 * (h.headH ?? 1)], k);
  const rot = ((h.rot ?? 0) * Math.PI) / 180, c = [jaw[0] + Math.sin(rot) * 0.5 * hh, jaw[1] - Math.cos(rot) * 0.5 * hh];
  return { owner: base(h.owner), c, a: hw / 2 + 0.1 * hh, b: hh / 2 + 0.1 * hh, rot };
}
const inside = (p, E) => {
  const dx = p[0] - E.c[0], dy = p[1] - E.c[1], cs = Math.cos(-E.rot), sn = Math.sin(-E.rot), x = dx * cs - dy * sn, y = dx * sn + dy * cs;
  return (x / E.a) ** 2 + (y / E.b) ** 2 < 1;
};
const crosses = (a, b, E) => { for (let i = 0; i <= 24; i++) { const u = i / 24; if (inside([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], E)) return true; } return false; };
const shotOf = (t) => B.TIMELINE.find((s) => t >= s.at && t < s.end)?.id ?? "?";

let hits = 0, frames = 0;
const seen = new Map();
for (let f = 0; f * every < B.DUR - 1e-6; f++) {
  const t = +(f * every).toFixed(4);
  globalThis.__ARMLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = []; globalThis.__LEGLOG = [];
  B.draw(t); frames++;
  const heads = globalThis.__HEADLOG.map(ellipse), hands = globalThis.__HANDLOG;
  for (const a of globalThis.__ARMLOG) {
    const k = a.k ?? 1, sh = P(a.shoulder, k), wr = P(a.wrist, k), el = a.elbow ? P(a.elbow, k) : null, who = base(a.owner);
    const hand = [...hands].reverse().find((h) => h.owner === a.owner), touch = hand?.touch?.id != null ? base(hand.touch.id) : null;
    for (const E of heads) {
      if (touch && touch === E.owner) continue;   // own hands in a face pose
      const segs = el ? [["upper arm", sh, el], ["forearm", el, wr]] : [["arm", sh, wr]];
      for (const [name, p, q] of segs) if (crosses(p, q, E)) {
        hits++;
        const key = `${shotOf(t)} ${a.owner} ${name} -> ${E.owner}`;
        seen.set(key, [...(seen.get(key) ?? []), t]);
      }
    }
  }
}
globalThis.__ARMLOG = globalThis.__HANDLOG = globalThis.__HEADLOG = globalThis.__LEGLOG = undefined;
for (const [k, ts] of seen) console.log(`FACE_CROSS ${k} at ${ts.slice(0, 6).join(", ")}${ts.length > 6 ? ` ... (${ts.length})` : ""}`);
console.log(`facecheck: ${frames} frames every ${every} s, FACE_CROSS hits ${hits}${hits ? "" : " (PASS)"}`);
process.exit(hits ? 1 : 0);

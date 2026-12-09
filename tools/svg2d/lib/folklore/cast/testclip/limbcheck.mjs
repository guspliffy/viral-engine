// limb gate for the test clip's poses: node tools/svg2d/lib/folklore/cast/testclip/limbcheck.mjs (arms + legs, no render)
process.argv[1] = "/tmp/x.mjs";
const lc = await import("../../../../legcheck.mjs"), ac = await import("../../../../armcheck.mjs"), r = await import("../resi.mjs"), m = await import("../mama.mjs");
const L = [[m.drawMama, "sit", { ground: true }], [m.drawMama, "sit", { ground: true, head: 6 }], [r.drawResi, "tq", { ground: true }], ...[0, .125, .25, .375, .5, .625, .75, .875, 1].map((t) => [r.drawResi, "walk", r.walkPose(t)])];
let n = 0;
for (const [d, v, p] of L) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; d({ view: v, pose: p, x: 500, y: 900, H: 100, flip: -1, id: v });
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { n++; console.log(v, JSON.stringify(p).slice(0, 50), x.kind, x.text); }
}
console.log("findings", n);

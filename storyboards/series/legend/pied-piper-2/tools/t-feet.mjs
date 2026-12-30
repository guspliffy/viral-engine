import * as PP from "../../../../../tools/svg2d/lib/legend-pp-look.mjs"; import { foot, stand, up, steps } from "../../../../../tools/svg2d/lib/folklore/cast/pp-feet.mjs"; import { snap } from "./snap.mjs";
PP.resetIds(); PP.mood("moon"); let s = `<rect width="1080" height="1920" fill="#38505c"/>`;
const L = [up(-14, 0), up(20, 20), up(0, -35), up(-60, 10), stand(0), stand(40), stand(90), stand(-90), stand(90, { lift: 45 }), stand(180), stand(150, { lift: 50 }), stand(60, { roll: 40, lift: 30 })];
L.forEach((q, i) => { const x = 180 + (i % 4) * 240, y = 300 + Math.floor(i / 4) * 400, u = i < 4; s += foot({ x, y, k: 250, ...q, side: i % 2 ? 1 : -1, knee: u ? [x + 20, y + 170] : [x, y - 230], dust: .8, child: i < 6, rope: i === 5 ? 1 : 0 }).svg; });
for (let i = 0; i < 5; i++) s += steps({ x: 120 + i * 210, y: 1740, k: 150, t: i * .1, yaw: [0, 0, 60, 60, 60][i], wild: 1 }).svg;
await snap([{ svg: s, label: "feet" }], process.argv[2], { w: 1000, cols: 1 });

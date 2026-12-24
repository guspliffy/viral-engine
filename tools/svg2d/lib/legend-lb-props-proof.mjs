// Proof sheets of legend-lb-props + legend-lb-animals: node legend-lb-props-proof.mjs <outdir> [props|animals]  -> .svg files (screenshot them with Playwright)
import fs from "fs"; import * as LB from "./legend-lb-look.mjs"; import * as PR from "./legend-lb-props.mjs";
const out = process.argv[2] ?? "/tmp/lbc", what = process.argv[3] ?? "all"; fs.mkdirSync(out, { recursive: true });
const { M } = LB, save = (name, w, h, s) => fs.writeFileSync(`${out}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${LB.defs()}${s}</svg>`);
const all = (l) => l.back + l.front, bg = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
if (what !== "animals") {
  LB.resetIds(); let s = "";
  LB.mood("lamp"); s += bg(0, 0, 1000, 1500, M.woodD) + bg(0, 760, 1000, 740, mix2(M.floorD, M.woodDD));
  let l = PR.lantern({ x: 260, y: 560, k: 900, r: 1, pool: 1, burn: 0.35 }); s += l.light + all(l);
  s += all(PR.lantern({ x: 660, y: 180, r: 60 })) + all(PR.lantern({ hook: [860, 60], k: 100, ang: 9 })) + all(PR.lantern({ x: 950, y: 160, k: 60 })) + all(PR.lantern({ x: 640, y: 480, r: 60, burn: 0 }));
  s += PR.key({ x: 800, y: 560, len: 230, ang: 90, cord: [[690, 330], [905, 330]] }).svg;
  const hp = PR.strawHeap({ x: 500, y: 1300, w: 900, h: 220 }); s += hp.back; l = PR.lantern({ x: 420, y: 1180, r: 88, pool: 1 }); s += l.light + all(l) + PR.blanketRoll({ x: 740, y: 1260, w: 260 }) + hp.front;
  s += PR.strawIn({ pts: [[80, 1420, 20], [140, 1440, -40]], len: 50 });
  LB.mood("night"); s += bg(1000, 0, 800, 760, M.wood);
  s += PR.key({ x: 1250, y: 100, len: 420, ang: -8 }).svg + PR.key({ x: 1590, y: 100, len: 185, ang: -8 }).svg + PR.key({ x: 1740, y: 100, len: 60 }).svg + PR.lock({ x: 1310, y: 520, r: 130, key: 0 }).svg + PR.lock({ x: 1660, y: 360, r: 60, bar: false, key: 0.6 }).svg + PR.lock({ x: 1660, y: 580, r: 70, bar: false, shut: 0 }).svg + PR.dust(0.4, { x: 1180, y: 740, w: 260 });
  LB.mood("moon"); s += bg(1000, 760, 800, 330, M.rwall); [1, 2, 3, 4, 5, 6, 7].forEach((k, i) => { s += PR.hat(k, { x: 1100 + (i % 4) * 200, y: 800 + Math.floor(i / 4) * 160 }); });
  LB.mood("day"); s += bg(1000, 1090, 800, 410, M.table) + PR.bowls().near.replace(/^/, `<g transform="translate(860 -120)">`) + "</g>" + `<g transform="translate(1170 90)">${PR.bowls({ push: 0 }).far}</g>`;
  LB.mood("morn"); s += bg(0, 1340, 330, 160, M.earth) + PR.flowerY({ x: 30, y: 1420, k: 250, laid: true }) + bg(330, 1340, 330, 160, M.door) + PR.ringHandle({ x: 420, y: 1420, r: 50 }) + PR.lock({ x: 560, y: 1450, r: 30, bar: false }).svg + bg(660, 1340, 340, 160, M.earth) + PR.flowerY({ x: 700, y: 1470, k: 110, ang: -70 }) + all(PR.lantern({ x: 860, y: 1430, k: 120, burn: 0.5 }));
  save("props", 1800, 1500, s);
}
function mix2(a, b) { return LB.mix(a, b, 0.5); }
if (what !== "props") await (await import("./legend-lb-animals.mjs").then((A) => sheet(A), (e) => console.log("animals: " + e.message)));
function sheet() {}

import * as I from "./legend-ha-ink.mjs"; import * as TA from "./legend-ha-tall.mjs"; import * as SE from "./legend-ha-set.mjs"; import { snap } from "../../../storyboards/series/legend/okiku/tools/snap.mjs";
const wrap = (f, m = "warm") => { I.resetIds(); I.mood(m); const s = f(); return `<rect width="1080" height="1920" fill="#22303a"/>${I.defs ? I.defs() : ""}${s}`; };
const F = (o) => { const f = TA.face(o); return f.back + f.front; };
const L = {
 a: ["arch", () => TA.arch({ t: .5, aR: { over: TA.pencil(655, 1128, 1, 250) } }).all],
 s1: ["attic", () => { const A = SE.attic({ t: 0 }); return A.back + A.lamp + SE.night({}); }],
 p1: ["picture 1", () => { const A = SE.attic({ t: 0 }), b = TA.arch({ t: .5, aR: { over: TA.pencil(655, 1128, 1, 250) } }); return A.back + b.back + b.head + b.arm + A.lamp + SE.night({}); }],
 f: ["face", () => F({ x: 540, y: 800, k: 1.9, t: 0 })],
};
await snap(process.argv.slice(4).map((k) => ({ label: L[k][0], svg: wrap(L[k][1], L[k][2]) })), process.argv[2], { w: +process.argv[3], cols: 4 });

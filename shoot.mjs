// ALL SHEETS OF A ROUND IN ONE GO: node shoot.mjs all (body) | heads (head)
// HER NEXT POSES: node shoot.mjs poses   beside the paintings + in motion -> out/poses-all.jpg, out/moves.jpg
// HER LAST PICTURES: node shoot.mjs last | wedding   beside the paintings + in motion -> out/last-all.jpg, out/last-moves.jpg | out/wedding-all.jpg, out/wedding-moves.jpg
// HER FACES: node shoot.mjs faces   beside the paintings + in between -> out/faces-all.jpg, out/faces-moves.jpg
// HER WHOLE BODY: node shoot.mjs nell [pull | stand | kneel]   beside the paintings -> out/<name>.jpg      node shoot.mjs turn | reach | pulls | shadow   sheets      node shoot.mjs check
// HER HEAD: node shoot.mjs targets [name]   each painting beside yours, with the difference map and numbers -> out/<name>.jpg   (names: upright, sideways, down, floor)
// node shoot.mjs sheet | swing    contact sheets -> out/sheet.jpg, out/swing.jpg          node shoot.mjs check   same input = same picture, size, no NaN
import { mkdirSync, writeFileSync, readFileSync, existsSync, renameSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { nellHead } from "./nell-head.mjs";
import { TARGETS, SHEET, SWING } from "./views.mjs";
import { nell } from "./nell.mjs";
import * as N from "./views-nell.mjs";
import * as P from "./views-poses.mjs";
import * as F from "./views-faces.mjs";
import * as Z from "./views-last.mjs";
import { photo } from "./tools/photo.mjs";
const [, , what = "targets", only] = process.argv;
process.chdir(dirname(fileURLToPath(import.meta.url))); mkdirSync("out", { recursive: true });
const draw = (o, w, h, bg) => { const r = nellHead(o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${r.back}${r.front}</svg>`; };
const body = (o, w, h, bg) => { const r = nell(o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${r.back}${r.front}${r.hands}${r.head}</svg>`; };
const jobs = [];
if (what === "poses") { for (const [name, v] of Object.entries(P.TARGETS)) { const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: body(v.o, w, h, v.bg) }], opt: { w: 720, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); } jobs.push({ name: "moves", list: P.MOVES.map(([label, o]) => ({ label, svg: body(o, 1080, 1920, "#0b0a18") })), opt: { w: 330, cols: 8, crop: [0, 0, 1080, 1920] } }); }
const all = what === "all", heads = what === "heads";   // every sheet in ONE command = one Chrome, half the load for this PC
if (what === "faces") { for (const [name, v] of Object.entries(F.TARGETS)) { const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: (v.body ? body : draw)(v.o, w, h, v.bg) }], opt: { w: 720, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); } jobs.push({ name: "faces-moves", list: F.MOVES.map(([label, kind, o]) => ({ label, svg: (kind === "body" ? body : draw)(o, 1080, 1300, "#0b0a18") })), opt: { w: 420, cols: 4, crop: [0, 0, 1080, 1300] } }); }
for (const [mode, views, moves] of [["last", Z.LAST, Z.LAST_MOVES], ["wedding", Z.WEDDING, Z.WEDDING_MOVES]]) if (what === mode) { for (const [name, v] of Object.entries(views)) { const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: body(v.o, w, h, v.bg) }], opt: { w: 720, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); } jobs.push({ name: mode + "-moves", list: moves.map(([label, o]) => ({ label, svg: body(o, 1080, 1920, "#0b0a18") })), opt: { w: 420, cols: 4, crop: [0, 0, 1080, 1920] } }); }
if (what === "nell" || all) for (const [name, v] of Object.entries(N.TARGETS)) { if (only && only !== name) continue; const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: body(v.o, w, h, v.bg) }], opt: { w, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); }
for (const [name, list, w, cols] of [["turn", N.TURN, 420, 4], ["reach", N.REACH, 420, 4], ["pulls", N.PULL, 420, 4], ["shadow", N.SHADOW, 540, 4]]) if (what === name || all) jobs.push({ name, list: list.map(([label, o]) => ({ label, svg: body(o, 1080, 1920, "#0b0a18") })), opt: { w, cols, crop: name === "turn" || name === "reach" ? [0, 200, 1080, 1420] : [0, 0, 1080, 1920] } });
if (what === "targets" || heads) for (const [name, v] of Object.entries(TARGETS)) { if (only && only !== name) continue; const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: draw(v.o, w, h, v.bg) }], opt: { w, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); }
if (what === "sheet" || heads) jobs.push({ name: "sheet", list: Object.entries(SHEET).map(([label, o]) => ({ label, svg: draw(o, 1080, 1300, "#0b0a18") })), opt: { w: 420, cols: 4, crop: [0, 0, 1080, 1300] } });
if (what === "swing" || heads) jobs.push({ name: "swing", list: SWING.map((o) => ({ label: `t ${o.t.toFixed(2)}`, svg: draw(o, 1080, 1500, "#0b0a18") })), opt: { w: 300, cols: 6, crop: [0, 0, 1080, 1500] } });
if (jobs.length) {
  const end = process.env.PICTURES_UNTIL;
  if (end && Date.now() > Date.parse(end)) { console.log(`PICTURES CLOSED since ${end}: other jobs need the memory. Finish up without new pictures.`); process.exit(3); }
  if (process.env.PHOTO_DESK) {   // a helper outside this sandbox takes the pictures: it only gets the finished svg text
    writeFileSync("out/desk.tmp", JSON.stringify(jobs)); rmSync("out/desk-done.txt", { force: true }); renameSync("out/desk.tmp", "out/desk-job.json");
    const t0 = Date.now(); while (!existsSync("out/desk-done.txt")) { if (Date.now() - t0 > 90000) { console.log("the photo desk does not answer; say so in your report"); process.exit(4); } await new Promise((r) => setTimeout(r, 200)); }
    await new Promise((r) => setTimeout(r, 100)); console.log(readFileSync("out/desk-done.txt", "utf8"));
  } else console.log(await photo(jobs));
}
if (what === "check") { let bad = 0;
  for (const [n, o] of [...Object.entries(N.TARGETS).map(([n, v]) => [n, v.o]), ...N.TURN, ...N.REACH, ...N.PULL, ...N.SHADOW, ...Object.entries(P.TARGETS).map(([n, v]) => [n, v.o]), ...P.MOVES, ...Object.entries(F.TARGETS).filter(([, v]) => v.body).map(([n, v]) => [n, v.o]), ...F.MOVES.filter((m) => m[1] === "body").map((m) => [m[0], m[2]])]) {
    const f = () => { const r = nell(o); return [r.back + r.front + r.hands + r.head, r]; }, [a, r] = f(), [b] = f(), kb = Math.round(a.length / 1024), e = [a !== b && "two calls differ", /NaN|undefined|Infinity/.test(a + JSON.stringify(r.at)) && "NaN or undefined", kb > 350 && "over 350 KB", /<image|data:|<filter|<script|<foreignObject/i.test(a) && "image, filter or script"].filter(Boolean);
    for (const s of "LR") { const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), A = r.at, up = d(A["shoulder" + s], A["elbow" + s]) / o.k, lo = d(A["elbow" + s], A["wrist" + s]) / o.k, want = o["hand" + s]?.at; if (up > 1.45 || lo > 1.3) e.push(`arm ${s} stretched (${up.toFixed(2)} + ${lo.toFixed(2)} heads)`); if (want && !r.miss && d(want, A["grip" + s]) > 6) e.push(`hand ${s} is ${d(want, A["grip" + s]).toFixed(0)} px beside its point`); }
    if (e.length) bad++; if (e.length || r.miss) console.log(n, kb + " KB", r.miss ? "miss " + JSON.stringify(r.miss) : "", e.join(", ")); }
  for (const [n, o] of [...Object.entries(TARGETS).map(([n, v]) => [n, v.o]), ...Object.entries(SHEET), ...SWING.map((o, i) => ["swing " + i, o]), ...Object.entries(F.TARGETS).filter(([, v]) => !v.body).map(([n, v]) => [n, v.o]), ...F.MOVES.filter((m) => m[1] === "head").map((m) => [m[0], m[2]])]) {
  const f = () => { const r = nellHead(o); return r.back + r.front; }, a = f(), b = f(), kb = Math.round(a.length / 1024), e = [a !== b && "two calls differ", /NaN|undefined|Infinity/.test(a) && "NaN or undefined", kb > 350 && "over 350 KB", /<image|data:|<filter|<script|<foreignObject/i.test(a) && "image, filter or script"].filter(Boolean);
  if (e.length) { bad++; console.log(n, kb + " KB", e.join(", ")); } } console.log(bad ? `${bad} FAIL` : "check PASS"); process.exit(bad ? 1 : 0); }

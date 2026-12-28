// node shoot.mjs targets [name]   each painting beside yours, with the difference map and numbers -> out/<name>.jpg   (names: upright, sideways, down, floor)
// node shoot.mjs sheet | swing    contact sheets -> out/sheet.jpg, out/swing.jpg          node shoot.mjs check   same input = same picture, size, no NaN
import { mkdirSync, writeFileSync, readFileSync, existsSync, renameSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { nellHead } from "./nell-head.mjs";
import { TARGETS, SHEET, SWING } from "./views.mjs";
import { photo } from "./tools/photo.mjs";
const [, , what = "targets", only] = process.argv;
process.chdir(dirname(fileURLToPath(import.meta.url))); mkdirSync("out", { recursive: true });
const draw = (o, w, h, bg) => { const r = nellHead(o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${r.back}${r.front}</svg>`; };
const jobs = [];
if (what === "targets") for (const [name, v] of Object.entries(TARGETS)) { if (only && only !== name) continue; const [w, h] = v.box; jobs.push({ name, list: [{ label: name, svg: draw(v.o, w, h, v.bg) }], opt: { w, cols: 1, crop: [0, 0, w, h] }, ref: v.ref }); }
if (what === "sheet") jobs.push({ name: "sheet", list: Object.entries(SHEET).map(([label, o]) => ({ label, svg: draw(o, 1080, 1300, "#0b0a18") })), opt: { w: 420, cols: 4, crop: [0, 0, 1080, 1300] } });
if (what === "swing") jobs.push({ name: "swing", list: SWING.map((o) => ({ label: `t ${o.t.toFixed(2)}`, svg: draw(o, 1080, 1500, "#0b0a18") })), opt: { w: 300, cols: 6, crop: [0, 0, 1080, 1500] } });
if (jobs.length) {
  const end = process.env.PICTURES_UNTIL;
  if (end && Date.now() > Date.parse(end)) { console.log(`PICTURES CLOSED since ${end}: other jobs need the memory. Finish up without new pictures.`); process.exit(3); }
  if (process.env.PHOTO_DESK) {   // a helper outside this sandbox takes the pictures: it only gets the finished svg text
    writeFileSync("out/desk.tmp", JSON.stringify(jobs)); rmSync("out/desk-done.txt", { force: true }); renameSync("out/desk.tmp", "out/desk-job.json");
    const t0 = Date.now(); while (!existsSync("out/desk-done.txt")) { if (Date.now() - t0 > 90000) { console.log("the photo desk does not answer; say so in your report"); process.exit(4); } await new Promise((r) => setTimeout(r, 200)); }
    await new Promise((r) => setTimeout(r, 100)); console.log(readFileSync("out/desk-done.txt", "utf8"));
  } else console.log(await photo(jobs));
}
if (what === "check") { let bad = 0; for (const [n, o] of [...Object.entries(TARGETS).map(([n, v]) => [n, v.o]), ...Object.entries(SHEET), ...SWING.map((o, i) => ["swing " + i, o])]) {
  const f = () => { const r = nellHead(o); return r.back + r.front; }, a = f(), b = f(), kb = Math.round(a.length / 1024), e = [a !== b && "two calls differ", /NaN|undefined|Infinity/.test(a) && "NaN or undefined", kb > 350 && "over 350 KB", /<image|data:|<filter|<script|<foreignObject/i.test(a) && "image, filter or script"].filter(Boolean);
  if (e.length) bad++; console.log(n, kb + " KB", e.join(", ")); } console.log(bad ? `${bad} FAIL` : "check PASS"); process.exit(bad ? 1 : 0); }

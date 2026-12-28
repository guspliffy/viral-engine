// The photo desk, started by the person's helper outside the sandbox: node tools/desk.mjs <until ISO time>
import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { photo } from "./photo.mjs";
const end = Date.parse(process.argv[2]); if (!end) throw new Error("until when?");
console.log("photo desk open");
while (Date.now() < end) {
  if (existsSync("out/desk-job.json")) { let s; try { const j = JSON.parse(readFileSync("out/desk-job.json", "utf8")); rmSync("out/desk-job.json"); s = await photo(j); } catch (e) { s = "photo desk error: " + String(e.message).slice(0, 400); rmSync("out/desk-job.json", { force: true }); } writeFileSync("out/desk-done.txt", s); console.log(new Date().toTimeString().slice(0, 8), s.split("\n")[0]); }
  await new Promise((r) => setTimeout(r, 300));
}
console.log("photo desk closed");

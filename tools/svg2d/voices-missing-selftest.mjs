// node tools/svg2d/voices-missing-selftest.mjs
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { missing, shards } from "./voices-missing.mjs";
const d = mkdtempSync(join(tmpdir(), "vm-")), put = (f, s = "x") => writeFileSync(join(d, f), s);
put("L01.wav"); put("L01.words.json"); put("L02.wav"); put("L03.wav", ""); put("L03.words.json");
assert.deepEqual(missing(d, ["L01", "L02", "L03", "L04"]), ["L02", "L03", "L04"], "no words, empty sound, nothing at all = missing");
assert.deepEqual(missing(join(d, "none"), ["L01"]), ["L01"], "no runner handed anything over");
assert.deepEqual(shards([]), [], "nothing missing -> no runner");
const many = Array.from({ length: 50 }, (_, i) => `L${i}`), s = shards(many);
assert.equal(s.length, 12); assert.deepEqual(s.flatMap((q) => q.ids.split(" ")).sort(), [...many].sort(), "every take once");
assert.equal(shards(["a", "b", "c", "d"]).length, 2); assert.equal(shards(["a"])[0].i, "again-00");
rmSync(d, { recursive: true }); console.log("voices-missing-selftest: PASS");

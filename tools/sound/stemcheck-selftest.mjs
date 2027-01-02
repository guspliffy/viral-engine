#!/usr/bin/env node
import { folders, missing, silent } from "./stemcheck.mjs";
import assert from "node:assert";
const T = { cues: { bang24: 1, wave31: 2 }, lines: { L01: {}, L02: {} } };
assert.deepEqual(missing('const Q = TJ.cues; at(Q.wave31); hush(["L01", 0.5]);', T), { cues: [], lines: [] });
assert.deepEqual(missing('const Q = TJ.cues;\n// Q.old1 in a comment\nat(Q.wave31, Q.knock7); hush(["L09", 0.5]);', T), { cues: ["knock7"], lines: ["L09"] });
assert.deepEqual(missing("const C = T.cues; at(C.nope)", T).cues, ["nope"]);
const S = [{ name: "bed", file: "b", inputs: 20 }, { name: "her", file: "h", inputs: 3 }, { name: "wet", file: "w", inputs: 0 }];
assert.deepEqual(silent(S, (f) => (f === "h" ? -8 : -91)).map((s) => s.name), ["bed"]);
assert.deepEqual(folders('// "out/old/mix"\nconst TMP = "out/legend-xx/mix", VO = "out/legend-xx/vo/"; x("out/legend-xx/mix"); y("about/it");'), ["out/legend-xx/mix", "out/legend-xx/vo"]);
assert.deepEqual(folders('const TMP = join(root, "tmp")'), []);
console.log("stemcheck selftest: PASS (7 cases)");

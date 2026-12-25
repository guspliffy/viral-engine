// Self-test for tools/svg2d/strangerfilm.mjs: spoken order, roles hidden, broken lines left out.  node tools/svg2d/strangerfilm-selftest.mjs
import { spoken } from "./strangerfilm.mjs";
const got = spoken({ lines: { L02: { who: "WOLF", text: "Mama?", at: 9.04 }, L01: { who: "N", text: "Lock him in.", at: 0.15 }, L03: { who: "M", text: "Nico.", at: 12 }, L04: { who: "WOLF", text: "One more.", at: 20 }, L05: { who: "N", text: "no time" }, L06: null } }).join("\n");
const want = "0.1 s  Narrator: Lock him in.\n9.0 s  Voice A: Mama?\n12.0 s  Voice B: Nico.\n20.0 s  Voice A: One more.";
const ok = got.replace(/^0\.[12] s/, "0.1 s") === want && spoken({}).length === 0;
console.log(ok ? "strangerfilm selftest ok" : `strangerfilm selftest: FAIL\n${got}`);
process.exit(ok ? 0 : 1);

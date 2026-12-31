// Selftest for purecheck.mjs: made-up svg strings.   node tools/svg2d/purecheck-selftest.mjs
import { plain, isBad, squashed, frameFault } from "./purecheck.mjs";
let bad = 0; const eq = (n, g, w) => { const ok = g === w; if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${n}${ok ? "" : `: ${g}  want ${w}`}`); };
const f = (id, r) => `<clipPath id="${id}"><path d="M0 0L9 9"/></clipPath><circle r="${r}" clip-path="url(#${id})"/><use href="#${id}"/>`;
eq("only the id numbers differ", plain(f("an12", 5)) === plain(f("an340", 5)), true);
eq("a real difference", plain(f("an12", 5)) === plain(f("an12", 6)), false);
eq("a reference to another id", plain('<g id="a"/><g id="b"/><use href="#a"/>') === plain('<g id="a"/><g id="b"/><use href="#b"/>'), false);
eq("NaN", isBad('<path d="M0 NaN"/>'), true); eq("a clean path", isBad('<path d="M0 1"/>'), false);
eq("a horse rounded to a wedge", squashed('<path d="M0 0C0 0 0 0 0 0C0 0 1 0 1 0C1 0 0 0 0 0L0 1"/>'), 1);
eq("the same horse unrounded", squashed('<path d="M0 0C.1 .2 .3 .1 .4 .2C.5 .3 1 .2 1 0C.9 0 0 .1 0 0L0 1"/>'), 0);
eq("a unit square", squashed('<path d="M0 0L1 0L1 1L0 1L0 0L1 0L1 1Z"/>'), 0);
eq("a frame that can't be drawn", frameFault(() => { throw new TypeError("undefined is not iterable"); }, 5.2333)?.[0], "CRASH");
eq("it says when and why", /^5\.233 s undefined is not iterable/.test(frameFault(() => { throw new TypeError("undefined is not iterable"); }, 5.2333)[1]), true);
eq("a drawn frame with NaN", frameFault(() => '<path d="M0 NaN"/>', 1)?.[0], "BAD"); eq("a clean frame", frameFault(() => '<path d="M0 1"/>', 1), null);
console.log(bad ? `purecheck-selftest: ${bad} FAILED` : "purecheck-selftest: all ok"); process.exit(bad ? 1 : 0);

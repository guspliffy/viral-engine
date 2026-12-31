// Which sounds of a film need a credit line in the post, or may not be used at all? (24 Dec 2026, Was it like this?: the first mix held four
// CC BY recordings, one of them a street player's tune nobody could name. It was seen only in the finished mix's report and cost four more mixes.)
//   node tools/sound/licencecheck.mjs [file ...] [--credits]
// Reads the lines of a mix script, a mix report or a SOURCES.md (default: every assets/sfx/*/SOURCES.md) and sorts every licence it names:
//   ok      CC0, public domain, own recordings
//   CREDIT  CC BY (any version): the post would need a credit line -> FAIL, unless --credits says that the line is in the post pack
//   NO      NC, ND, SA, Sampling+: not for a posted video -> FAIL
//   ?       a line with a freesound link or number, but no licence beside it -> FAIL
// Run it on the mix script as soon as its table of recordings stands, BEFORE the first mix. Exit 1 on a FAIL.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const NO = /\bCC[ -]?BY[ -](?:NC|ND|SA)\b|\bNon-?Commercial\b|\bNo ?Deriv\w*|\bSampling ?(?:Plus|\+)/i, BY = /\bCC[ -]?BY\b|\bcreativecommons\.org\/licenses\/by\/|\bAttribution (?:\d|licen[cs]e)/i, FREE = /\bCC0\b|\bpublic domain\b|publicdomain\/zero/i;
const LINK = /freesound(?:\.org\/(?:s|people\/[^/]+\/sounds)\/| )\d{3,}/i;
// one line -> "no" | "credit" | "ok" | "?" | null (names no licence and no recording)
export function judge(line) { if (NO.test(line)) return "no"; if (BY.test(line)) return "credit"; if (FREE.test(line)) return "ok"; return LINK.test(line) ? "?" : null; }
export function scan(text) { return text.split("\n").map((s, i) => ({ n: i + 1, k: judge(s), s: s.trim() })).filter((r) => r.k); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), credits = a.includes("--credits"), odd = a.find((x) => x.startsWith("--") && x !== "--credits");
  if (odd) { console.error(`licencecheck: unknown option ${odd}`); process.exit(2); }
  let F = a.filter((x) => !x.startsWith("--")); const S = "assets/sfx";
  if (!F.length) F = readdirSync(S).map((d) => `${S}/${d}/SOURCES.md`).filter((f) => existsSync(f));
  let bad = 0; const sum = { ok: 0, credit: 0, no: 0, "?": 0 };
  for (const f of F) {
    if (!existsSync(f)) { console.error(`licencecheck: no file ${f}`); process.exit(2); }
    for (const r of scan(readFileSync(f, "utf8"))) {
      sum[r.k]++; if (r.k === "ok") continue;
      const fail = r.k !== "credit" || !credits; if (fail) bad++;
      console.log(`${{ credit: "CREDIT", no: "NO    ", "?": "?     " }[r.k]} ${f}:${r.n}  ${r.s.slice(0, 170)}`);
    }
  }
  console.log(`licencecheck: ${F.length} file(s), ${sum.ok} free, ${sum.credit} need a credit line, ${sum.no} not allowed, ${sum["?"]} without a licence -> ${bad ? "FAIL" : "PASS"}`);
  process.exit(bad ? 1 : 0);
}

// Movement base: every move with the people it was tuned for. basecheck.mjs walks through this list; a new move or person adds a line here.
import { MOVES } from "./moves.mjs";
import { makeKate } from "./people/kate.mjs";
import { makeDad } from "./people/wendigo-dad.mjs";
import { makeTom, makeNell } from "./people/grave.mjs";
import { makeLittleTom, makeGran } from "./people/dullahan.mjs";
import { makeGirl, makeMama } from "./people/kuntilanak.mjs";
import { makeHusband, makeIzanami } from "./people/izanami.mjs";
import { makeNico } from "./people/nico.mjs";
import { makeJosie, makeBrother } from "./people/wendigo-kids.mjs";
import { makeMika, makeHana, makeTekeGran } from "./people/teke-teke.mjs";
import { makeSayFather, makeSayGirl, makeSayMother } from "./people/sayona.mjs";
import { makeLuz, makeLechuzaGran } from "./people/lechuza.mjs";
import { makeInga, makeSelkieDad, makeSelkieMom } from "./people/selkie.mjs";
import { makeJiangGirl, makeJiangDad, makeJiangMom, makeWalker } from "./people/jiangshi.mjs";
import { makeMateo, makeNanay } from "./people/manananggal.mjs";
import { makeMina, makeEmil } from "./people/sandman.mjs";
import { makeGudrun, makeSister } from "./people/dark-river.mjs";
import { makeJun, makeLin, makeLinMother } from "./people/red-envelope.mjs";
import { makeTundaMama, makeTundaLuz, makeNilo, makeAbuela } from "./people/la-tunda.mjs";
import { makeMiser, makeWife } from "./people/two-mouths.mjs";
import { scCases } from "./people/santa-compana-moves.mjs";
import { makeAda, makeTailypoPa } from "./people/tailypo.mjs";
import { makeAsha, makeRavi, makeMom } from "./people/nale-ba.mjs";
import { NB_MOVES } from "./moves-nale-ba.mjs";
import { makeOla, makeLiv, makeGrandma } from "./people/draug.mjs";
import { DR_MOVES } from "./moves-draug.mjs";
import { makeRypa } from "./people/pesta-girl.mjs";
import { makePeMum, makePeDad, makePeGramps, makePeBoy, makePeTot } from "./people/pesta-home.mjs";
export const PEOPLE = { kate: makeKate, dad: makeDad, tom: makeTom, nell: makeNell, "little tom": makeLittleTom, grandma: makeGran, girl: makeGirl, mama: makeMama, husband: makeHusband, nico: makeNico, ...{ josie: makeJosie, brother: makeBrother, mika: makeMika, hana: makeHana, tekegran: makeTekeGran, sayfather: makeSayFather, saygirl: makeSayGirl, saymother: makeSayMother, luz: makeLuz, lechuzagran: makeLechuzaGran, inga: makeInga, selkiedad: makeSelkieDad, selkiemom: makeSelkieMom, jianggirl: makeJiangGirl, jiangdad: makeJiangDad, jiangmom: makeJiangMom, walker: makeWalker, mateo: makeMateo, nanay: makeNanay, mina: makeMina, emil: makeEmil, gudrun: makeGudrun, sister: makeSister, jun: makeJun, lin: makeLin, linmother: makeLinMother, tundamama: makeTundaMama, tundaluz: makeTundaLuz, nilo: makeNilo, abuela: makeAbuela, miser: makeMiser, wife: makeWife, izanami: makeIzanami, ada: makeAda, pa: makeTailypoPa, pemum: makePeMum, pedad: makePeDad, pegramps: makePeGramps, peboy: makePeBoy, petot: makePeTot, rypa: () => makeRypa({ id: "rypa" }), rypawild: () => makeRypa({ id: "rypawild", state: "wild" }) }, asha: makeAsha, ravi: makeRavi, mom: makeMom };
// the 33 of step 4 (and Izanami), in the pairs their films had: [the bigger one, the smaller one]
const LATER = Object.keys(PEOPLE).slice(10), PAIRS = [["pa", "ada"], ["pemum", "peboy"], ["pedad", "petot"], ["sayfather", "saygirl"], ["saymother", "saygirl"], ["lechuzagran", "luz"], ["selkiedad", "inga"], ["selkiemom", "inga"], ["jiangdad", "jianggirl"], ["jiangmom", "jianggirl"], ["mika", "hana"], ["tekegran", "mika"], ["josie", "brother"], ["mina", "emil"], ["tundamama", "nilo"], ["abuela", "tundaluz"], ["linmother", "lin"], ["jun", "lin"], ["miser", "wife"], ["mateo", "nanay"], ["gudrun", "sister"]], COUPLES = [["pemum", "pedad"], ["sayfather", "saymother"], ["selkiedad", "selkiemom"], ["jiangdad", "jiangmom"], ["jun", "lin"], ["mateo", "nanay"], ["miser", "wife"], ["walker", "jiangmom"]];
export const CASES = () => {
  const dad = makeDad(), nico = makeNico(), kate = makeKate(), man = makeDad({ id: "man", patch: null }), NEW = Object.fromEntries(["tom", "nell", "little tom", "grandma", "girl", "mama", "husband"].map((n) => [n, PEOPLE[n]()])), c = (id, move, o) => ({ id, move: MOVES[move](o) });
  return [
    ...draug(),   // Wake the dead: its own moves with its own people, and the base moves they use
    c("stand dad", "stand", { a: dad }), c("stand kate", "stand", { a: kate }), c("pot dad", "pot", { a: dad }), c("pot kate", "pot", { a: kate }), c("give dad kate", "give", { a: dad, b: kate }), c("give kate dad", "give", { a: kate, b: dad }),
    c("table dad", "table", { a: dad }), c("table kate", "table", { a: kate }), c("hug dad kate", "hug", { a: dad, b: kate }),
    c("hand in hand", "handInHand", { a: dad, b: kate }), c("hand in hand men", "handInHand", { a: dad, b: man }), c("hug kneel", "hugKneel", { a: dad, b: kate }), c("hug adults", "hugAdults", { a: dad, b: man }), c("shoulder", "touch", { a: dad, b: kate }), c("shoulder up", "touch", { a: kate, b: dad }), c("shoulder men", "touch", { a: dad, b: man, hand: "L" }), c("cheek", "touch", { a: dad, b: kate, to: "face" }), c("carry", "carry", { a: dad, b: kate }), c("carry walk", "carry", { a: dad, b: kate, walk: true, side: "R" }), c("pull", "pull", { a: dad, b: kate }), ...two(c, "dad kate", dad, kate), ...two(c, "dad man", dad, man),
    ...[["dad", dad], ["kate", kate]].flatMap(([n, a]) => solo(c, n, a)),
    // the eight of 23 Dec: every move alone, and the moves for two in the pairs their films had
    ...Object.entries(NEW).flatMap(([n, a]) => [c("stand " + n, "stand", { a }), c("pot " + n, "pot", { a }), c("table " + n, "table", { a }), ...solo(c, n, a)]),
    ...[[NEW.tom, NEW.nell], [NEW.grandma, NEW["little tom"]], [NEW.mama, NEW.girl], [NEW.husband, NEW.girl]].flatMap(([a, b]) => { const n = `${a.id} ${b.id}`; return [c("give " + n, "give", { a, b }), c("hug " + n, "hug", { a, b }), c("hand in hand " + n, "handInHand", { a, b }), c("hug kneel " + n, "hugKneel", { a, b }), c("shoulder " + n, "touch", { a, b }), c("cheek " + n, "touch", { a, b, to: "face" }), c("carry " + n, "carry", { a, b }), c("pull " + n, "pull", { a, b }), ...two(c, n, a, b)]; }),
    c("hug adults husband mama", "hugAdults", { a: NEW.husband, b: NEW.mama }), c("hug adults tom grandma", "hugAdults", { a: NEW.tom, b: NEW.grandma }),
    ...["clap", "reach", "cry", "look"].map((does) => c("baby " + does, "baby", { a: nico, does })), c("baby crawls", "babyCrawl", { a: nico }), ...[NEW.mama, dad, NEW.nell, NEW.grandma].map((a) => c("baby held " + a.id, "babyHeld", { a, b: nico })), c("baby held cries", "babyHeld", { a: NEW.mama, b: nico, cry: true, side: "R" }), c("baby carried", "babyHeld", { a: dad, b: nico, walk: true }),
    ...naleba(),   // Come tomorrow: its own moves with its own people
    ...LATER.flatMap((n) => { const a = make(n); return [c("stand " + n, "stand", { a }), c("pot " + n, "pot", { a }), c("table " + n, "table", { a }), ...solo(c, n, a)]; }), ...PAIRS.flatMap(([a, b]) => pair(c, make(a), make(b))), ...COUPLES.map(([a, b]) => c(`hug adults ${a} ${b}`, "hugAdults", { a: make(a), b: make(b) })), ...scCases(c)];
};
const MADE = {}, make = (n) => (MADE[n] ??= PEOPLE[n]());
const pair = (c, a, b) => { const n = `${a.id} ${b.id}`, small = b.kind === "child"; return [c("give " + n, "give", { a, b }), c("hand in hand " + n, "handInHand", { a, b }), c("shoulder " + n, "touch", { a, b }), c("cheek " + n, "touch", { a, b, to: "face" }), c("pull " + n, "pull", { a, b }), ...two(c, n, a, b), ...(small && a.kind !== "child" ? [c("hug " + n, "hug", { a, b }), c("hug kneel " + n, "hugKneel", { a, b }), c("carry " + n, "carry", { a, b })] : [])]; };
const two = (c, n, a, b) => [c("behind " + n, "behind", { a, b }), c("both hands " + n, "bothHands", { a, b }), c("bench " + n, "bench", { a, b })];
// every move for one person
const solo = (c, n, a) => [...["fear", "cry", "scream", "lie", "relief"].map((mood) => c(`feel ${mood} ${n}`, "feel", { a, mood })), c("feel scream2 " + n, "feel", { a, mood: "scream", hands: a.kind === "child" ? "fists" : "cheeks" }), c("turn " + n, "turn", { a }), c("turn right " + n, "turn", { a, deg: -110 }), c("walk " + n, "walk", { a }), c("run " + n, "run", { a }), c("kneel " + n, "kneel", { a }), c("kneel one " + n, "kneel", { a, one: true }), c("crawl " + n, "crawl", { a }), c("stairs " + n, "stairs", { a }), c("stairs down " + n, "stairs", { a, down: true }), c("fall " + n, "fall", { a }), c("crouch " + n, "crouch", { a }), c("crouch head " + n, "crouch", { a, hands: "head" }), c("floor " + n, "sitFloor", { a }), c("bed " + n, "bedEdge", { a }), c("bed rest " + n, "bedEdge", { a, rest: "bed", head: "R" }),
      c("drink " + n, "drink", { a }), c("eat " + n, "eat", { a }), c("candle " + n, "candle", { a }), c("candle walk " + n, "candle", { a, walk: true }), c("lantern " + n, "lantern", { a }), c("lantern walk " + n, "lantern", { a, walk: true }), c("match " + n, "match", { a }), c("comb " + n, "comb", { a }), c("cut " + n, "cut", { a }), c("door " + n, "door", { a }), c("door push " + n, "door", { a, bolt: false, hand: "L" }), c("blanket " + n, "blanket", { a }), c("blanket right " + n, "blanket", { a, head: "R" }),
      ...["point", "wave", "call", "hush", "gasp", "ears", "shield", "pray", "cold", "backAway", "tiptoe", "pickUp", "knock", "read", "write", "stir", "sweep", "dig", "climb", "wake"].map((m) => c(`${m} ${n}`, m, { a })), c("pray kneeling " + n, "pray", { a, kneel: true }), c("point up " + n, "point", { a, hand: "L", deg: -10, up: 35 }), c("wake right " + n, "wake", { a, head: "R" })];
const naleba = () => { const a = make("asha"), b = make("ravi"), m = make("mom"), n = (id, move, o) => ({ id: `nb ${id}`, move: NB_MOVES[move]({ ...o }) });
  return [n("holdMouth", "holdMouth", { a, b }), n("earOn ravi", "earOn", { a: b, knock: 0.9 }), n("earOn asha", "earOn", { a, side: "L" }), n("foreheadOn", "foreheadOn", { a: b }), n("liftBar ravi", "liftBar", { a: b }), n("liftBar asha", "liftBar", { a }), n("throwOn", "throwOn", { a }), n("brace", "brace", { a }), n("catchBack", "catchBack", { a, b }), n("tug", "tug", { a, b }),
    n("bedKiss", "bedKiss", { a: m }), n("tie", "tie", { a, b }), n("tie not", "tie", { a, b, ribbon: false }), n("umbrellaWalk", "umbrellaWalk", { a: m }), n("chalkTeach", "chalkTeach", { a: m, b: a }), n("runIn", "runIn", { a }), n("hugBack", "hugBack", { a }), n("horror", "horror", { a: b }), ...[0, 1, 2, 3].map((q) => n(`proud ${q}`, "proud", { a, n: q }))]; };
const draug = () => {
  const ola = makeOla({ cap: false, vest: false }), olaV = makeOla(), liv = makeLiv(), sock = makeLiv({ feet: "sock" }), shoe = makeLiv({ feet: "shoe" }), home = makeLiv({ cap: false, coat: false, feet: "sock" }), homeShoe = makeLiv({ cap: false, coat: false, feet: "shoe" }), gran = makeGrandma(), n = (id, move, o) => ({ id: `dr ${id}`, move: DR_MOVES[move](o) }), b = (id, move, o) => ({ id: `drb ${id}`, move: MOVES[move](o) }), ab = { a: ola, b: sock };
  return [...["run", "walk", "stand", "climb", "fall", "grab"].map((mode) => n("piggyback " + mode, "piggyback", { ...ab, mode, look: (t) => 0.5 + 0.5 * Math.sin(t * 1.3), travel: true, ...(mode === "grab" ? { free: (t) => (t - 1.4) / 0.35 } : {}) })), n("piggyback vest", "piggyback", { a: olaV, b: sock, travel: true }), n("piggyback R", "piggyback", { ...ab, side: "R", travel: true }), n("crouch", "crouch", { ...ab, away: (t) => (t - 1) / 0.5 }), n("holdBowl", "holdBowl", { a: liv }), n("holdBowl walk", "holdBowl", { a: liv, walk: true, travel: true }), n("dragged", "dragged", { a: liv }), n("rush", "rush", { a: ola }), n("spoonFalls", "spoonFalls", { a: ola }), n("behindMe", "behindMe", ab), n("watch", "watch", { a: ola, b: home }), n("wakeHim", "wakeHim", { a: ola, b: homeShoe }), n("pushLid", "pushLid", { a: olaV }), n("spoonGrave", "spoonGrave", { a: shoe }), n("count", "count", { a: shoe, travel: true }), n("standLid", "standLid", { a: olaV }), n("pointUp", "pointUp", { a: shoe }), n("headTurn", "headTurn", { a: olaV }), n("warn", "warn", { a: gran }), n("atWindow", "atWindow", { a: gran }),
    ...[["ola", olaV], ["liv", shoe], ["gran", gran]].flatMap(([w, a]) => ["walk", "run", "call", "kneel", "backAway", "shield", "wake", "sitFloor", "feel", "turn", "eat"].map((m) => b(`${m} ${w}`, m, { a }))), b("carry", "carry", { a: gran, b: liv }), b("touch", "touch", { a: olaV, b: liv }), b("pull", "pull", { a: olaV, b: liv }), b("hand in hand", "handInHand", { a: olaV, b: liv })];
};

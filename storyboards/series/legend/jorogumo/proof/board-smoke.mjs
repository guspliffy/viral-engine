const B = await import("../board.mjs"); const x = (id, t) => B.draw(0) && 0;
console.log(B.DUR, B.TIMELINE.length, Object.keys(B.LINE).length, B.ORDER.every((i) => B.LINE[i].words.length && B.LINE[i].env.length));
const p = B.probe(29.0); console.log(Object.keys(p.talks).join(","), p.talks.L06, p.talks.L11);
console.log(B.probe(43.25).talks.L11, B.LINE.L02.text, B.draw(93.0).includes("shot") , B.parts(93.0).cap === "");
console.log(B.LINE.L12.words[0], B.LINE.L12.at);

import * as BV from "./legend-bv-look.mjs";
export const box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
export const inWin = (at, svg) => { const id = BV.uid("w"); return `<clipPath id="${id}"><path d="${at.clip}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };

import * as TG from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
const f=(X,h,Y)=>TG.gapPx(X,h,Y).map(Math.round);
console.log(f(-40,84,120), f(-40,0,120), f(40,0,120), f(40,96,120), f(-45,0,170), f(-45,84,170));

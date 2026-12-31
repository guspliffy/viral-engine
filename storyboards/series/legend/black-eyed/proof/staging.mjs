// Black-Eyed Children: the 55 staging framings, drawn THROUGH K.frame / K.closet (B0). Exports STAGING = [{ id, shot, t, draw(t, x) }].
//   node storyboards/series/legend/black-eyed/proof/staging.mjs [--only 3A,12] [--dir <out dir>]   contact sheets staging-N.jpg (360 px cells, 4 columns, 12 cells a sheet),
//   written to /tmp then copied to /mnt/project-files/videos/folklore-legend/black-eyed/sheets/ (a network folder). t = board time of the framing (shot t0, cuts from timing.json; "e" / "2" variants mid-shot).
// Stand-in poses only (idle / kneel / point): framing and sizes, not acting. Everyone fine: true.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered as drawStock } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";  // June and Sam ONLY via drawLayered (braid in front, dino tail)
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
const { BW, LB, BP, BE, BC } = K;
const TIM = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url), "utf8"));
// the 55 framings (spec helper H1, /tmp/bek-h1 all.mjs + f10 + f11 merged as fin.mjs does); data only, drawing is below
const ALL = (() => {
const DS={C:[-2,-36,122],yaw:90,F:2000,cx:560,cy:900,cut:["north","front"]};
const phone=(o)=>(c,BP,t)=>BP.phone(BP.phoneView(c),t,o);
const J=(x={})=>({who:"june",at:[31,126],hd:180,yaw:70,...x}), B=(x={})=>({who:"boy",at:[-31,146],yaw:-36,st:{headYaw:-8},...x}), G=(x={})=>({who:"girl",at:[-17,112],yaw:-34,st:{headYaw:-8},...x});
const curl={who:"girl",at:[-122,150],yaw:48,st:(A,BE)=>BE.curled(1,{dir:-1})}; const kn={clip:A=>A.kneel(),ct:2.6};
const heap=(p)=>(c,BP,t)=>{const q=c.project([-46,122,-8]);const K=BP.blanket("heap",{k:23*q.s,yaw:0},t,{c:[q.x,q.y],pitch:p});return K.back+K.front};
const sit=(x={})=>({who:"girl",at:[-44,118],hd:10,st:(A,BE)=>BE.sitStep(0,{yaw:A.yaw}),bl:"wrap",bu:1,...x});
const boyW={who:"boy",at:[-16,43],h:8,hd:0};
const S=(at,hd,x={})=>({who:"sam",at,hd,cape:1,...x}), S0=(at,hd,x={})=>({who:"sam",at,hd,...x});
const wide={open:100,chain:"off",mood:"snow",heap:.3,la:.5}, dk={mood:"dark",lamps:[0,0,0],moon:1,snowIn:.8,heap:1,open:100,chain:"off"}, ci=["closet"];
const gp=[722,72,56];
const jc={who:"june",at:[734,84],hd:320,expr:{state:"fakeSleep"}}, jo={...jc,expr:{state:"calm"}};
const gc={who:"girl",at:[728,56],hd:335,yaw:165,sa:0,st:(A,BE,P)=>{const s=BE.closetStand(9,{yaw:165,dim:1,hand:"L",grip:P(gp)}); s.st.snow=0;s.st.frost=0;return s}};
const gl={who:"girl",at:[728,56],hd:335,yaw:-38,sa:.5,bl:"worn",st:(A,BE,P)=>BE.lookUp36(9,{yaw:A.yaw,dimTo:0,hand:"R",grip:P(gp)})};
const slit=(F,p)=>({C:[717,84,109.4],yaw:174.8,pitch:p,F,cut:["closetSlit"]});
const chn={open:8.8,jam:1,la:.5};
const F=[
{id:"1",v:{...DS,C:[40,-36,122],F:1750,cx:245},...chn,p:[J(),B(),G()]},
{id:"2",v:{C:[68,8,122],yaw:122,F:1700,cx:430,cut:["front","north"]},...chn,p:[J({yaw:null}),B({at:[-44,132],yaw:-10,st:{tilt:14}}),G({at:[-24,88],yaw:-14,st:{tilt:14}})]},
{id:"3A",v:{...DS,C:[40,-36,122],F:1900,cx:235,cy:880},...chn,p:[J(),B(),G()]},
{id:"3B",v:{...DS,C:[40,-36,122],F:2600,cx:-180,cy:880},...chn,p:[J(),B({st:{face:"talk",talk:.6}}),G({st:{face:"talk",talk:.6}})]},
{id:"3C",v:{C:[50,8,74],yaw:118,pitch:33,F:1350,cut:["north","front"]},...chn,p:[J({at:[40,126],hd:200,yaw:null}),B({at:[-26,140]}),G({at:[-24,106]})]},
{id:"4",v:{...DS,C:[34,-36,112],F:1500,cx:130,cy:1000},...chn,p:[J(),B({at:[-30,150]}),G({at:[-44,112],yaw:-52,st:(A,BE)=>BE.palmAir(9,{yaw:-52})})]},
{id:"5A",last:1,v:{C:[-70,-40,128],yaw:54.5,F:1100,cut:["north","front"]},open:8.8,p:[J({yaw:null}),B({yaw:-70,st:{headYaw:30}}),G({at:[-20,116],yaw:-75,st:{headYaw:30}}),S([263,190],215,{h:19})]},
{id:"5B",v:{C:[170,110,146],yaw:32,pitch:-2,F:2300,cx:640},p:[S([315,198],212,{h:57})]},
{id:"6",v:{...DS,C:[40,-36,122],F:1500,cx:330,cy:930},open:4,la:.5,p:[J({at:[31,126]}),B(),G()]},
{id:"7",v:{C:[72,164,110],yaw:240,F:1550,cy:1080},bolt:1,p:[S([17,58],180),{who:"june",at:[42,60],hd:180},{who:"girl",at:[-70,6],hd:40}]},
{id:"8",v:{C:[215,110,124],yaw:131,F:1500},bolt:1,p:[J({at:[112,200],yaw:-62}),S([128,170],350)],pre:phone({receiver:"hung"})},
{id:"9A",v:{C:[330,104,128],yaw:180,F:1600},bolt:1,p:[J({at:[205,118],yaw:null}),S([222,92],180)]},
{id:"9B",v:{C:[430,120,120],yaw:328,F:2600,cy:860},p:[]},
{id:"10",v:{C:[208,60,132],yaw:182,F:2700,cx:600,cy:960},bolt:1,hp:1,hn:4,p:[J({at:[52,98],hd:190,yaw:null}),S([66,78],180),{...boyW,st:(A,BE)=>BE.scream(9,{yaw:0})}]},
{id:"10e",v:{C:[208,60,132],yaw:182,F:2900,cx:600,cy:960},bolt:1,hp:1,hn:4,p:[J({at:[52,98],hd:190,yaw:null}),S([66,78],180),{...boyW,st:(A,BE)=>BE.scream(9,{yaw:0})}]},
{id:"11",v:{C:[2,48,112],yaw:39,F:1350},bolt:1,p:[J({at:[82,124],yaw:null,hd:215}),S([66,86],205)]},
{id:"12",v:{C:[400,96,128],yaw:178,F:1500},bolt:1,p:[J({at:[90,112],hd:195,yaw:null}),S([102,82],180)]},
{id:"13",v:{C:[34,-60,120],yaw:92,F:2500,cy:950,cx:480,cut:["north"]},la:.5,bolt:1,p:[J({at:[24,128],yaw:62}),S([50,118],180,{yaw:62})]},
{id:"14A",v:{C:[36,44,150],yaw:146,pitch:22,F:1300},bolt:1,prints:"one",p:[curl,J({at:[26,84],hd:190,yaw:null})]},
{id:"14B",v:{C:[-20,70,120],yaw:141,pitch:38,F:1500,cut:["front"]},prints:"one",p:[curl]},
{id:"15",v:{...DS,F:1500,cy:800},open:8.8,la:.5,prints:"one",p:[J({clip:A=>A.reach(),ct:1.2}),curl]},
{id:"15e",v:{...DS,F:1200,cx:200,cy:640},open:8.8,la:.5,prints:"one",p:[J({clip:A=>A.reach(),ct:1.2}),curl],out:heap(12)},
{id:"16",v:{C:[30,-30,126],yaw:91,F:2300,cx:520,cut:["north"]},la:.5,p:[J({at:[26,130],yaw:74,head:{nod:12}})]},
{id:"17",v:{C:[56,-60,108],yaw:92,F:2050,cy:1020,cut:["north"]},la:.5,p:[J({at:[34,130],yaw:60}),S0([72,124],180,{yaw:62})]},
{id:"18",v:{C:[96,84,126],yaw:168,F:2000},p:[]},
{id:"18e",v:{C:[176,124,120],yaw:181,F:1250},...wide,p:[J({at:[62,158],hd:190,yaw:null}),curl],out:heap(20)},
{id:"19A",v:{C:[180,112,92],yaw:182,pitch:3,F:1800,cx:640},...wide,p:[J({at:[34,142],hd:195,yaw:null,...kn}),sit()]},
{id:"19B",v:{C:[-4,-34,78],yaw:91,F:1650,cx:560,cut:["north","front"]},...wide,p:[J({at:[18,140],hd:190,yaw:null,...kn}),sit({yaw:-60})]},
{id:"20A",v:{C:[150,188,30],yaw:186,pitch:-6,F:1700,cx:440,cy:760},...wide,p:[J({at:[36,142],hd:195,yaw:null,...kn}),sit(),{who:"boy",at:[-31,168],hd:0}]},
{id:"20A2",v:{C:[150,188,30],yaw:186,pitch:-22,F:1700,cx:440,cy:1150},...wide,p:[J({at:[36,142],hd:195,yaw:null,...kn}),sit(),{who:"boy",at:[-31,168],hd:0,st:{tilt:10}}]},
{id:"20B",v:{C:[-4,-34,78],yaw:91,F:1900,cx:330,cy:820,cut:["north","front"]},...wide,p:[J({at:[18,140],hd:190,yaw:null,...kn}),sit({yaw:-50,st:(A,BE)=>BE.letGo(2,{yaw:-50})}),{who:"boy",at:[-31,168],yaw:-50}]},
{id:"20B2",v:{C:[22,-70,78],yaw:91,F:1050,cx:640,cut:["north","front"]},...wide,open:45,p:[J({at:[104,140],yaw:69,clip:A=>A.sit(),ct:1.6}),sit({yaw:-60}),{who:"boy",at:[-31,168],yaw:-60}]},
{id:"21",v:{C:[150,60,112],yaw:134,F:1750,cx:590,cy:1060},bolt:1,mood:"calm",p:[J({at:[40,135],hd:30,yaw:null}),S0([82,160],210)]},
{id:"22",v:{C:[232,160,122],yaw:154,F:1450},bolt:1,p:[J({at:[70,205],hd:20,yaw:null}),S0([98,184],30)],pre:phone({receiver:"hung",ring:1})},
{id:"23",v:{C:[215,184,128],yaw:174,F:1500},bolt:1,p:[J({at:[108,190],hd:20,yaw:null})]},
{id:"24",v:{C:[230,128,128],yaw:190,F:1900,cy:900},bolt:1,p:[J({at:[85,122],hd:50,yaw:null}),S0([118,92],190),{...boyW,st:(A,BE)=>BE.phoneMime(9,{yaw:0,talk:.6})}]},
{id:"25A",v:{C:[215,100,126],yaw:180,F:1600},bolt:1,p:[J({at:[85,118],hd:10,yaw:null}),boyW]},
{id:"25B",v:{C:[190,100,112],yaw:182,F:1500,cy:1080},bolt:1,p:[J({at:[85,118],hd:10,yaw:null}),S0([94,90],60,{clip:A=>A.point(),ct:1.4}),{...boyW,st:{face:"smile",smile:1}}]},
{id:"26",v:{C:[190,150,132],yaw:180,F:1500},bolt:1,p:[],post:(c,BP,t)=>BP.handset(420,1240,30,-20,{cordTo:[300,-60],inner:true})},
{id:"27",v:{C:[640,84,128],yaw:175,F:2000},...dk,mood:["lamp","dark",.33],lamps:[0,1,1],moon:.3,p:[J({at:[330,104],hd:180,yaw:null}),S0([350,74],180)]},
{id:"28A",v:{C:[640,92,124],yaw:180,F:1600,cx:620},...dk,mood:["lamp","dark",.66],lamps:[0,0,1],moon:.6,p:[J({at:[500,112],hd:0,yaw:null}),S0([430,70],0)]},
{id:"28B",v:{C:[640,92,78],yaw:180,F:2300,cx:800,cy:560},...dk,p:[J({at:[500,116],hd:0,yaw:null}),{who:"girl",at:[505,88],h:58,hd:180,st:{only:"hand",dim:1,dimHand:.1,snow:0,frost:0,hand:{ang:190,curl:.25,arm:2,side:1}}}]},
{id:"28C",v:{C:[470,96,118],yaw:0,F:1100},...dk,closet:.5,p:[]},
{id:"29",v:{C:[782,34,120],yaw:143,pitch:1,F:1000,cut:ci},...dk,press:1,p:[jc,gc]},
{id:"29e",v:{C:[778,40,100],yaw:144,pitch:20,F:1700,cut:ci},...dk,press:1,p:[jc,gc]},
{id:"30",v:"CLOSET-SLIT",...dk,shadow:{x:560,w:330},p:[]},
{id:"31",v:{C:[782,34,120],yaw:140,pitch:4,F:1250,cy:1090,cut:ci},...dk,press:1,p:[jc,gc]},
{id:"32",v:{C:[778,40,122],yaw:134,pitch:1,F:1400,cy:1120,cut:ci},...dk,press:1,p:[jc,gc],fi:c=>({push:1,face:{x:378,y:1034,rx:260,ry:290}})},
{id:"33",v:{C:[778,40,122],yaw:146,pitch:1,F:2000,cy:1120,cut:ci},...dk,press:1,p:[jc,gc],fi:c=>({push:1,cover:1,face:{x:20,y:1000,rx:370,ry:410}})},
{id:"34",v:{C:[778,40,124],yaw:133,pitch:0,F:1300,cy:1080,cut:ci},...dk,press:1,p:[jo,gc]},
{id:"35",v:slit(3300,5.5),...dk,prints:"two",p:[{who:"boy",at:[-160,158],h:-34,hd:180},S0([-150,122],180,{h:-34})]},
{id:"35e",v:slit(3500,5.2),...dk,prints:"two",p:[{who:"boy",at:[-265,154],h:-34,hd:180},S0([-255,120],180,{h:-34})]},
{id:"36a",v:{C:[778,40,122],yaw:132,pitch:1,F:1300,cut:ci},...dk,press:.6,p:[jo,gc]},
{id:"36b",v:{C:[782,34,120],yaw:145,pitch:8,F:1000,cy:1000,cut:ci},...dk,press:.6,p:[jo,gl]},
{id:"36e",v:{C:[782,34,116],yaw:151,pitch:8,F:1600,cy:1080,cut:ci},...dk,press:.3,p:[jo,gl]},
];

return F; })();
const F10 = (() => { const A = ALL;
const g=(id)=>A.find(f=>f.id===id), DS={C:[-2,-36,122],yaw:90,cut:["north","front"]};
const F=[
{...g("3A"),v:{...DS,C:[40,-36,122],F:1900,cx:235,cy:880}},{...g("3B"),v:{...DS,C:[40,-36,122],F:2600,cx:-180,cy:880}},{...g("25A"),v:{C:[215,100,126],yaw:180,F:2100,cx:760}},
{...g("28B"),v:{C:[640,92,78],yaw:180,F:4000,cx:740,cy:0}},
];

return F; })();
const F11 = (() => { const A = ALL;
const g=(id)=>A.find(f=>f.id===id), sl=(F,p)=>({C:[717,84,109.4],yaw:174.8,pitch:p,F,cut:["closetSlit"]});
const F=[
{...g("35"),v:sl(3300,5.5)},
{...g("35e"),v:sl(3700,4.9),p:[{who:"boy",at:[-400,162],h:-34,hd:180},{who:"sam",at:[-392,130],h:-34,hd:180}]},
{...g("28B"),v:{C:[640,92,78],yaw:180,F:4000,cx:800,cy:200}},
{...g("30"),v:sl(2700,2),shadow:{x:560,w:330}},
];

return F; })();
const OVER = {}; for (const f of [...F10, ...F11]) OVER[f.id] = f;
const RAW = ALL.map((f) => OVER[f.id] ?? f);

// ---------------------------------------------------------------- drawing through the kit
const P = { june: preset("girl-june", { owner: "june", fine: true }), sam: preset("boy-sam", { owner: "sam", fine: true }) };
const cam = (v) => BW.camera(v);
function person(q, v, t) {
  let r = "";
  if (q.who === "boy" || q.who === "girl") {
    const st = typeof q.st === "function" ? q.st(q.A, BE, (p) => { const z = cam(v).project(p); return [z.x, z.y]; }) : { st: q.st ?? {}, yaw: q.A.yaw };
    const D = BE.drawBek(q.who, st.st, { ...q.A }); r = D.svg;
    if (globalThis.__heads) globalThis.__heads.push([q.who, D.pts.head, q.A.k]);   // head measuring (scratch scripts set globalThis.__heads = [])
    if (q.bl) { const B = BP.blanket(q.bl, K.bekBody(D, q.A, q.bl === "wrap"), t, { u: q.bu ?? 1, free: q.free ?? "R", fine: false }); r = B.back + D.back + D.body + B.front + D.front; }
  } else {
    const A = actor(P[q.who], { dir: q.dir ?? (q.A.yaw >= 0 ? 1 : -1) }), c = q.clip ? q.clip(A) : A.idle(3, [9]); let pose = c.at(q.ct ?? 0.5).pose;
    if (q.expr) pose = { ...pose, expr: q.expr };
    if (q.head) pose = { ...pose, head: { ...(pose.head || {}), ...q.head } };
    r = drawStock(P[q.who], pose, { ...q.A, on: "floor" });
    if (globalThis.__heads) globalThis.__heads.push([q.who, BP.ptsOf(P[q.who], pose, q.A).head, q.A.k]);
    if (q.cape) { const a = BP.ptsOf(P[q.who], pose, q.A), B = BP.blanket("cape", a, t, { fine: false }); r = B.back + r + B.front; }
  }
  return r;
}
function drawFraming(f, t) {
  LB.mood(f.mood ?? "lamp");
  const v = typeof f.v === "string" ? BW.view(f.v) : { pitch: 0, cx: 540, cy: 960, cut: [], ...f.v };
  const clos = (v.cut || []).some((x) => /closet/.test(x));
  const pl = (f.p ?? []).map((q) => { const A = K.put(v, q.who, q.at, q.hd ?? 0, q.h ?? (q.at[0] < 0 ? -8 : 0), q.yaw ?? null); return { ...q, A }; }).sort((a, b) => b.A.z - a.A.z);
  const outs = pl.filter((q) => q.at[0] < 0), ins = pl.filter((q) => q.at[0] >= 0), c = cam(v);
  const out = (q) => person(q, v, t), inn = (q) => ({ svg: person(q, v, t), foot: [q.A.x, q.A.y], ...(q.sa != null ? { stripes: { a: q.sa || 0.5, at: q.A } } : {}), at: q.A });
  const o = {
    hall: { lamps: f.lamps ?? [1, 1, 1], moon: f.moon ?? 0, snowIn: f.snowIn ?? 0, closet: f.closet ?? 0, max: 0.2, room: f.room ?? true },
    out: { prints: f.prints, heap: f.heap ?? 0 }, door: { open: f.open ?? 0, chain: f.chain ?? "on", bolt: f.bolt ?? 0, jam: f.jam ?? 0 },
    win: f.hp ? { prints: { grow: f.hp, n: f.hn ?? 6 } } : {}, la: f.la ?? 1, plain: false,
  };
  const far = outs.filter((q) => q.at[0] < -150).map(out), por = outs.filter((q) => q.at[0] >= -150).map(out);
  const heapSvg = f.out ? f.out(c, BP, t) : "";
  if (f.last) { o.far = far; o.porch = [...por, heapSvg]; o.outsideLast = []; } else { o.far = far; o.porch = [...por, heapSvg]; }
  if (clos) {
    o.closet = { press: f.press ?? 0, shadow: f.shadow };
    if (f.fi) o.fingers = { ...f.fi(c) };
    o.inside = ins.map((q) => { const e = inn(q); if (q.sa === 0) e.stripes = false; else e.stripes = { a: q.sa ?? 0.5, at: q.A }; return e; });
    return K.closet(v, t, o);
  }
  o.inside = ins.map((q) => { const e = inn(q); delete e.stripes; return e; });
  if (f.pre) o.afterDoor = f.pre(c, BP, t);
  if (f.post) o.front = f.post(c, BP, t);
  if (f.last) { o.outsideLast = [...far, ...por]; o.far = []; o.porch = [heapSvg]; }
  return K.frame(v, t, o);
}
const shotOf = (id) => parseInt(id, 10);
const at = (id) => {
  const n = shotOf(id), s = TIM.shots.find((q) => q.shot === n), suf = id.slice(String(n).length);
  const cuts = [s.t0, ...(s.cuts ?? [])], L = suf.match(/^[A-Z]/)?.[0], i = L ? L.charCodeAt(0) - 65 : suf ? -1 : 0;
  return +(i >= 0 && i < cuts.length ? cuts[i] + 0.05 : s.t0 + s.dur * 0.55).toFixed(2);
};
export const STAGING = RAW.map((f) => ({ id: f.id, shot: shotOf(f.id), t: at(f.id), draw: (t) => drawFraming(f, t ?? at(f.id)) }));

// ---------------------------------------------------------------- CLI: contact sheets
if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file://").href) {
  const { resetIds } = await import("../../../../../tools/svg2d/lib/folklore/stock/stock.mjs");
  const { writeFileSync, mkdirSync, copyFileSync, existsSync } = await import("node:fs");
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const only = arg("--only")?.split(","), outDir = arg("--dir") ?? "/tmp/bek-staging", NET = "/mnt/project-files/videos/folklore-legend/black-eyed/sheets";
  mkdirSync(outDir, { recursive: true });
  const { chromium } = createRequire("/opt/node-tools/")("playwright");
  const list = STAGING.filter((f) => !only || only.includes(f.id)), CW = 360, CH = 640, COLS = 4, PER = 12;
  const br = await chromium.launch();
  for (let s = 0, n = 1; s < list.length; s += PER, n++) {
    const part = list.slice(s, s + PER), rows = Math.ceil(part.length / COLS), pg = await br.newPage({ viewport: { width: COLS * CW, height: rows * CH } });
    const cells = part.map((f) => {
      const t0 = Date.now();
      try {
        resetIds(); LB.resetIds(); BP.breathReset();
        const body = f.draw(f.t), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${LB.defs()}${body}<text x="20" y="90" font-size="90" fill="#fff" stroke="#000" stroke-width="3">${f.id}</text></svg>`;
        console.log(f.id.padEnd(5), "shot", f.shot, "t", f.t, "KB", Math.round(svg.length / 1024), "ms", Date.now() - t0);
        return `<img width=${CW} height=${CH} src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`;
      } catch (e) { console.log(f.id, "ERROR", e.stack.split("\n").slice(0, 3).join(" | ")); return `<div style="width:${CW}px;height:${CH}px;color:#f55;font:20px sans-serif">${f.id} error</div>`; }
    });
    await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;background:#000">${cells.join("")}</body>`, { timeout: 120000 }); await pg.waitForTimeout(1200);
    const file = `${outDir}/staging-${n}.jpg`; await pg.screenshot({ path: file, type: "jpeg", quality: 82, timeout: 120000 }); await pg.close();
    try { if (!only && existsSync(NET)) copyFileSync(file, `${NET}/staging-${n}.jpg`); } catch (e) { console.log("copy failed", e.message); }
    console.log("sheet", file);
  }
  await br.close();
}

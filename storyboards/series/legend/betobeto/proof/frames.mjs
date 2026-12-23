// Every framing put together once from the parts (design check, 23 Dec 2026): a working call per view, the composers' starting point. node CLIP/proof/frames.mjs HOOK,CUT out.jpg [columns] [width]
import { createRequire } from "node:module";
const R="/home/user/viral-engine/tools/svg2d/lib/";
const [BT,BP,ST,HS,RM,SM,PR,FP,TH,MI,PP,SI,BI]=await Promise.all(["legend-bt-look","legend-bt-plan","legend-bt-street","legend-bt-house","legend-bt-room","legend-bt-storm","legend-bt-props","legend-bt-prints","folklore/cast/bt-thing","folklore/cast/bt-mice","folklore/base/people/betobeto","folklore/stock/draw","folklore/base/figure"].map(f=>import(R+f+".mjs")));
const all=f=>f.back+f.front+f.claws, V=BP.VIEWS, at=(v,w,o={})=>{const h=V[v].heads[w];return{x:h.x,y:h.y,k:h.k,yaw:h.yaw,...o};};
const P=(w,m,t,v,o={})=>PP.person3(w,m,t,v,o);
const fin=(t,v,shot,S,mid,front="",o={})=>S.back+SM.fall(t,v,"back",{shot})+(S.mid??"")+mid+(S.front??"")+SM.fall(t,v,"front",{shot})+front+(S.light??"");
const taroAt=(v)=>V[v].heads.taro;
export const F={
 HOOK:["lantern",()=>{const t=1.2,L={x:690,y:1800,r:135},S=ST.street("HOOK",t,{lamp:{...L,a:1}}),T=TH.thing("hook",{tipX:455,t,open:1,hits:[0]});let ln;const m=globalThis.mm=P("mio","stiff",t,"HOOK",{expr:"stiff",lamp:1,grips:{R:[455,1650]},held:{R:(g)=>{ln=PR.lantern({...L,t,stick:{hand:g}});return ln.back;}}});return S.back+T.back+S.mid+m.svg+(ln?ln.front:"")+T.front+T.claws+S.front+SM.fall(t,"HOOK","front",{shot:1})+S.light+PR.breath(t,{x:m.at.mouth[0],y:m.at.mouth[1],dir:0,size:220});}],
 HOOK0:["lantern",()=>{const t=0,L={x:690,y:1800,r:135},S=ST.street("HOOK",t,{lamp:{...L,a:1}}),T=TH.thing("hook",{tipX:455,t,open:0,hits:[0]});let ln;const m=globalThis.mm=P("mio","stiff",t,"HOOK",{expr:"stiff",lamp:1,grips:{R:[455,1650]},held:{R:(g)=>{ln=PR.lantern({...L,t,stick:{hand:g}});return ln.back;}}});return S.back+T.back+S.mid+m.svg+(ln?ln.front:"")+T.front+T.claws+S.front+SM.fall(t,"HOOK","front",{shot:1})+S.light;}],
 EARF:["lantern",()=>{const t=2,S=ST.street("EARF",t),T=TH.thing("ear",{t,lean:1}),m=P("mio","stand",t,"EARF",{expr:"remember",lamp:1});return S.back+T.back+S.mid+m.svg+T.front+T.claws+S.front+SM.fall(t,"EARF","front",{shot:4})+S.light;}],
 MASKS:["lantern",()=>{const t=2,L=V.MASKS.lantern,S=ST.street("MASKS",t,{lamp:{...L,a:1}}),T=TH.thing("masks",{t,down:1,lit:.9,lamp:[L.x,L.y]}),ln=PR.lantern({...L,t});return S.back+T.back+S.mid+T.front+T.claws+ln.back+ln.front+S.front+S.light;}],
 ROAD:["lantern",()=>{const t=1,S=ST.street("ROAD",t),m=P("mio","bowOut",1,"ROAD",{expr:"polite"});return S.back+S.mid+m.svg+S.front+SM.fall(t,"ROAD","front",{shot:6})+S.light;}],
 LONG:["lantern",()=>{const t=1,S=ST.street("LONG",t,{prints:FP.row("LONG",7,{t})}),T=TH.thing("walkAway",{t,phase:.2,lit:.8}),ln=PR.lantern({x:0,y:0,r:26,t,hook:T.at.lamp}),m=P("mio","stand",t,"LONG",{expr:"relief"});return S.back+T.back+T.front+ln.back+ln.front+T.claws+S.mid+m.svg+S.front+S.light;}],
 RISE:["lantern",()=>{const t=1,S=ST.street("RISE",t),T=TH.thing("rise",{t,lift:1,lit:1}),ln=PR.lantern({x:700,y:560,r:105,t,hook:T.at.lamp}),m=P("mio","lookUp",.8,"RISE",{expr:"search"});return S.back+T.back+T.front+ln.back+ln.front+T.claws+S.mid+m.svg+S.front+S.light;}],
 BACK:["night",()=>{const t=.25,S=ST.street("BACK",t),m=P("mio","run",.25,"BACK",{});const b=m.at.back;return S.back+S.mid+m.svg+MI.growth(b,.5,{k:380,from:[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],to:[(b[2][0]+b[3][0])/2,(b[2][1]+b[3][1])/2]})+S.front+S.light;}],
 ROW:["night",()=>{const t=1,S=ST.street("ROW",t,{prints:FP.row("ROW",16,{t})}),m=P("mio","stand",t,"ROW",{headYaw:-40});return S.back+S.mid+m.svg+S.front+S.light;}],
 FENCE:["night",()=>{const t=1,S=ST.street("FENCE",t),d=PR.dog(t,{x:290,y:1560,k:1,happy:1}),m=P("mio","armOut",1.5,"FENCE",{x:930,k:235,expr:"smileDog",snow:.7});return S.back+d.back+S.mid+d.front+m.svg+S.front+S.light;}],
 FRONTH:["door",()=>{const t=1,S=HS.house("FRONTH",t,{shadow:`<circle cx="810" cy="980" r="55"/><rect x="750" y="1020" width="120" height="200"/>`}),T=TH.thing("walkAway",{view:"FRONTH",t,lit:.7}),ln=PR.lantern({x:0,y:0,r:44,t,hook:T.at.lamp}),m=P("mio","run",0,"FRONTH",{});return S.back+S.mid+T.back+T.front+ln.back+ln.front+T.claws+m.svg+S.front+S.light;}],
 GRAB:["door",()=>{const t=1.6,S=HS.house("GRAB",t),T=TH.thing("cape",{t,drain:.5}),m=P("mio","throwGrab",1.6,"GRAB",{expr:"shout",grips:{L:[560,1130],R:[540,1230]}});return S.back+S.mid+T.back+m.svg+T.front+T.claws+S.front+S.light;}],
 BREAKT:["door",()=>{const t=1,S=HS.house("BREAK",t),T=TH.thing("break",{t,u:1,crack:.6});return S.back+S.mid+all(T)+S.front+S.light;}],
 BREAKM:["door",()=>{const t=1.8,S=HS.house("BREAK",t),m=P("man","lift",1.8,"BREAK",{expr:"numb",y:800,k:130,ground:1620});return S.back+S.mid+TH.heap({x:540,y:1600,w:860,t})+m.svg+S.front+S.light;}],
 MANF:["door",()=>{const t=.2,S=HS.house("MANF",t),m=P("man","bow",0,"MANF",{expr:"forgive",tears:1});return S.back+S.mid+m.svg+S.front+S.light;}],
 HANDS:["door",()=>{const t=1,S=HS.house("HANDS",t);return S.back+S.mid+MI.frostHands({L:[330,1080],R:[750,1080],h:560,turn:.1,t})+S.front+S.light;}],
 OPEN:["door",()=>{const t=1.5,S=HS.house("OPEN",t),m=P("taro","search",.65,"OPEN",{k:247,expr:"look",indoors:true}),q=MI.mice("shoulder",at("OPEN","mio",{t,warm:.8,from:[700,900]}));return S.back+m.svg+S.mid+all(q)+S.front+S.light;}],
 SHOUT:["door",()=>{const t=1,S=HS.house("SHOUT",t),m=P("taro","shout",.6,"SHOUT",{k:305,expr:"shout",talk:.8,tears:1,indoors:true});return S.back+S.mid+m.svg+S.front+S.light;}],
 THROUGH:["door",()=>{const t=1,S=HS.house("THROUGH",t),m=P("taro","run",.2,"THROUGH",{lantern:true,expr:"run"}),q=MI.mice("thruBack",at("THROUGH","mio",{t}));return S.back+S.mid+m.svg+all(q)+S.front+S.light;}],
 SNOWF:["door",()=>{const t=1,S=HS.house("SNOWF",t),h=at("SNOWF","mio",{t}),f=MI.snowFace({...h,expr:"plead",talk:.8}),s=MI.scarf({x:h.x,y:h.y+.62*h.k,k:h.k,yaw:2,t,frost:.7,snow:.6});return S.back+S.mid+s.back+f.back+s.front+f.front+S.front+S.light;}],
 BEHIND:["storm",()=>{const t=1,S=SM.storm("BEHIND",t),m=P("taro","hug",.5,"BEHIND",{expr:"wide"}),q=MI.mice("hooked",at("BEHIND","mio",{t,look:[.8,.6]}));return S.back+S.mid+all(q)+m.svg+S.front+SM.fall(t,"BEHIND","front",{shot:29})+S.light;}],
 ASIDE:["storm",()=>{const t=1,S=SM.storm("ASIDE",t),m=P("taro","bowOut",1.2,"ASIDE",{expr:"polite",aside:.7,shiver:1,T:{down:.6}}),q=MI.mice("tall",at("ASIDE","mio",{t,lift:.3}));return S.back+S.mid+all(q)+m.svg+S.front+S.light;}],
 HIGH:["storm",()=>{const t=1,S=SM.storm("HIGH",t),m=P("taro","bowOut",1.2,"HIGH",{}),q=MI.mice("shoulder",at("HIGH","mio",{t}));return S.back+S.mid+m.svg+all(q)+S.front+S.light;}],
 CHASE:["storm",()=>{const t=1,S=SM.storm("CHASE",t,{home:.5}),m=P("taro","run",.14,"CHASE",{expr:"run",step:.28}),q=MI.mice("chase",{x:540,y:-330,k:560,yaw:0,t,phase:.36,veil:0});return S.back+S.mid+q.back+q.front+m.svg+S.front+SM.fall(t,"CHASE","front",{shot:33})+S.light;}],
 ROAR:["storm",()=>{const t=1,S=SM.storm("ROAR",t),q=MI.mice("roar",{x:500,y:600,k:400,yaw:-22,roll:-10,t,lunge:.9,talk:.8});return S.back+S.mid+all(q)+S.front+SM.fall(t,"ROAR","front",{shot:36})+S.light;}],
 CUT:["half",()=>{const t=1,S=RM.room("CUT",t),m=P("taro","slideSit",2.6,"CUT",{k:185,expr:"sob",tears:1,wall:535}),q=MI.mice("door",{x:665,y:800,k:228,yaw:-75,t});return S.back+S.mid+m.svg+q.back+q.front+q.claws+S.front+SM.fall(t,"CUT","front",{shot:38})+S.light;}],
 GOES:["door",()=>{const t=1,S=HS.house("GOES",t),f=MI.mice("goes",at("GOES","mio",{t,step:.4,open:0})),b=PR.bell({x:f.at.fist[0],y:f.at.fist[1],r:67,t});return S.back+S.mid+f.back+f.front+b.svg+f.claws+S.front+S.light;}],
 BOLT:["home",()=>{const t=1,S=RM.room("BOLT",t,{bolt:1}),m=P("taro","bolt",2.3,"BOLT",{expr:"scream",grips:{R:[616,861]}});return S.back+S.mid+m.svg+S.front+S.light;}],
 LAST:["home",()=>{const t=1,h=V.LAST.heads.mio,f=MI.mice("awaySmall",{...h,t,step:.4}),S=RM.room("LAST",t,{pale:.85,out:all(f)}),m=P("taro","handUp",1.5,"LAST",{expr:"open",grips:{R:[616,991]},indoors:true});return S.back+S.mid+m.svg+S.front+S.light;}],
 WINDOW:["home",()=>{const t=1,S=RM.room("WINDOW",t,{wiped:1,out:`<circle cx="700" cy="820" r="22" fill="${BT.M.lit}"/>`}),m=P("taro","tiptoe",.68,"WINDOW",{k:247,expr:"wait",indoors:true,grips:{R:[700,850],L:[420,1010]}});return S.back+S.mid+m.svg+S.front+S.light;}],

 PALM:["lantern",()=>TH.palmWall({t:1,slap:1,slide:.3,light:.5}).back],
 STICK:["lantern",()=>{const t=1.2,k=BP.VIEWS.STICK.stick,S=ST.street("KNOWS",t,{lod:0}),c=TH.stickClaw({u:.8,frost:.5,x:760,y:k.y,k:560,t}),m=PP.mitten({x:380,y:k.y,k:520,open:0,frost:.3}),ln=PR.lantern({x:620,y:1330,r:230,t,stick:[[120,900],[960,900]]});return S.back+c.under+m.back+ln.back+c.frost+m.front+c.claws+ln.front;}],
 STEP:["lantern",()=>{const t=1,S=ST.street("STEP",t),b=PP.boots({mode:"slide",x:420,y:1240,k:300,u:.5,dist:200}),c=TH.stepClaw({x:760,y:1180,open:.6,k:560,t});return S.back+S.mid+b.svg+c.claws+S.front+S.light;}],
 FEET:["night",()=>{const t=1,S=ST.street("FEET",t,{prints:FP.side({kind:"huge",x:230,y:1330,w:520,dir:1,press:1,t})}),b=PP.boots({x:640,y:1330,k:230,phase:.3});return S.back+S.mid+b.svg+S.front+S.light;}],
 ABOVE:["night",()=>{const t=1,a=FP.above({x:540,y:1200,k:590})+FP.above({x:600,y:440,k:590,foot:-1}),S=ST.street("ABOVE",t,{prints:a}),b=PP.boots({mode:"above",k:210,feet:{L:{x:600,y:440,lift:0},R:{x:540,y:1200,lift:.3}}});return S.back+S.mid+b.svg+S.front+S.light;}],
 CORNER:["night",()=>{const t=1,S=ST.street("CORNER",t,{win:.12}),T=TH.thing("far",{x:400,y:940,k:60,t}),m=P("mio","stand",t,"CORNER",{expr:"dread"});return S.back+all(T)+S.mid+m.svg+S.front+S.light;}],
 AFTER:["night",()=>{const t=.15,S=ST.street("AFTER",t,{prints:FP.row("AFTER",8,{t})}),m=P("mio","run",t,"AFTER",{});return S.back+S.mid+m.svg+S.front+S.light;}],
 HOOKL:["door",()=>{const t=.2,S=HS.house("HOOKL",t,{lamp:{x:330,y:860,a:1}}),m=P("man","run",.2,"HOOKL",{stumble:1}),ln=PR.lantern({x:330,y:860,r:190,t,hook:[330,560]});return S.back+S.mid+m.svg+ln.back+ln.front+S.front+S.light;}],
 LUMP:["door",()=>{const t=1,B=PR.insertBelt({t,frozen:1}),b=V.LUMP.bell,h=MI.bellHand("lump",{...b,t,shake:1}),p=PR.bell({x:b.x+h.move[0],y:b.y+h.move[1],r:b.r,t,ice:1});return B.back+h.under+p.svg+h.over+B.front;}],
 FIST:["storm",()=>{const t=1,B=PR.insertBelt({t,frozen:1}),b=V.LUMP.bell,h=MI.bellHand("fist",{...b,t,u:1}),p=PR.bell({x:b.x,y:b.y,r:b.r,t});return B.back+h.under+p.svg+h.over+B.front;}],
 WHIRL:["storm",()=>{const t=1,S=SM.storm("WHIRL",t),m=P("taro","whirl",2.2,"WHIRL",{expr:"lost"});return S.back+S.mid+m.svg+S.front+SM.fall(t,"WHIRL","front",{shot:28})+S.light;}],
 NEXT:["storm",()=>{const t=1,S=SM.storm("NEXT",t),m=P("taro","bowOut",1.2,"NEXT",{x:180,y:980,k:320,expr:"polite",frost:1}),b=MI.iceBoot({x:850,y:1180,w:380,ang:5,top:[960,-60]});return S.back+S.mid+m.svg+b.svg+S.front+S.light;}],
 STAMP:["storm",()=>{const t=1,S=SM.storm("STAMP",t),b=MI.iceBoot({x:380,y:1400,w:380,shoot:.9});return S.back+S.mid+b.svg+S.front+S.light;}],
 FREE:["storm",()=>{const t=1,S=SM.storm("FREE",t),h=at("FREE","mio",{t}),f=MI.snowFace({...h,expr:"long",drop:1,skin:1,cloud:.5}),s=MI.scarf({x:h.x,y:h.y+.62*h.k,k:h.k,yaw:-3,t,frost:.7,snow:.6});return S.back+S.mid+s.back+f.back+s.front+f.front+S.front+S.light;}],
 EYES:["home",()=>{const t=1,S=RM.room("EYES",t,{bolt:1}),m=P("taro","stand",t,"EYES",{expr:"open",indoors:true,look:[.8,0]});return S.back+S.mid+m.svg+S.front+S.light;}],
};
const {chromium}=createRequire("/home/user/viral-engine/x.js")("playwright");
const [,,names,out,cols="4",w="300"]=process.argv,N=names.split(","),W=+w,H=Math.round(W*16/9),C=+cols;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:C*W,height:Math.ceil(N.length/C)*(H+18)}});
let html="";
import fsx from "node:fs";
for(const n of N){const [m,f]=F[n];BT.resetIds();SI.resetIds?.();BI.resetIds?.();BT.mood(m);let s;try{s=f();if(n==="HOOK")console.log(JSON.stringify(mm.at.mitts),JSON.stringify(mm.at.miss));}catch(e){console.log(n,e.message);s="";}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${BT.defs()}${s}${BT.grade()}${BT.vignette()}</svg>`;console.log(n,Math.round(svg.length/1024)+"KB");
 html+=`<div style="position:relative;float:left;width:${W}px;height:${H+18}px;color:#fff;font:14px sans-serif"><img style="width:${W-4}px;height:${H}px" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">${n}</div>`;}
await p.setContent(`<body style="margin:0;background:#222">${html}`);await p.waitForTimeout(800);await p.screenshot({path:out,type:"jpeg",quality:88});await b.close();

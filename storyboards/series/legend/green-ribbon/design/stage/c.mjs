const L=[1100,1300],lt={from:L,a:1};
const T=(cx,cy,s,g,ox=540,oy=960,r=0)=>`<g transform="translate(${ox} ${oy}) rotate(${r}) scale(${s}) translate(${-cx} ${-cy})">${g}</g>`;
const all=(R)=>R.back+(R.mid??'')+(R.tv??'')+(R.chairFront??'');
const n4=(n)=>n.back+n.front+n.head+n.hands;
const chair=(k,h)=>{const {RM}=k;const R=RM.room('chairNear',{t:0});const j=k.jack({x:560,y:1800,k:380,pose:'chair',mode:'tv',t:0,light:lt,tie:{on:true,pull:.2}});
 const H=k.jackHead({x:j.at.headAt[0]+(h.dx??0),y:j.at.headAt[1]+(h.dy??0),k:443,mode:'tv',light:-1,...h});return R.back+R.mid+(R.tv??'')+(R.chairFront??'')+j.back+j.front+H.back+H.front+j.hands;};
const KT=await import(new URL('../../../../../../tools/svg2d/lib/legend-gr-set-kitchen.mjs',import.meta.url));
const fist=({jack})=>{const j=jack({x:270,y:2214,k:430,pose:'kneel',mode:'tv',grip:true});const defs=(j.back.match(/<defs>[\s\S]*?<\/defs>/)||[''])[0];return defs+`<clipPath id="fs"><path d="M-80,1400H640V1716H440V2300H-80Z"/></clipPath><g clip-path="url(#fs)">${j.hands}</g>`;};
const moon={from:[650,300],a:1};
export const STAGE={
 s12a:{mood:'kitchen',f:({nell,nellHead})=>{const K=KT.kitchen({t:0,push:0});const n=nell({x:537,y:1687,k:205,yaw:180,pose:'stand',handL:{at:[437,590],pose:'cup'},handR:{at:[640,606],pose:'cup'},head:{mode:'on',yaw:180},light:moon,t:0});return K.back+n4(n)+K.mid+K.front+K.light;}},
 s12b:{mood:'kitchen',f:({nell,nellHead})=>{const h=nellHead({x:778,y:470,k:158,yaw:8,face:'cry',ribbon:'none',light:moon,t:0});const K=KT.kitchen({t:0,push:1,reflection:h.back+h.front,headGap:1});const n=nell({x:537,y:1687,k:205,yaw:180,pose:'stand',handL:{at:[480,360],pose:'cup'},handR:{at:[667,380],pose:'cup'},head:{mode:'held',x:580,y:307,yaw:180},light:moon,t:0});return K.back+n4(n)+K.mid+K.front+K.light;}},
 s13a:(k)=>{const {PR,RM}=k;const R=RM.room('carpetLow',{t:0});const b=PR.basketNear({x:500,y:1180,w:900,t:0});return T(300,1500,1.6,R.back)+(b.svg??b)+`<g transform="translate(890 660) rotate(-78) scale(-2.1 2.1) translate(-290 -1720)">${fist(k)}</g>`;},
 s13b:({jackHead,nellHead})=>{const J=jackHead({x:590,y:800,k:520,yaw:-12,pitch:-4,mode:'tv',expr:'frightened',light:-1});const N=nellHead({x:270,y:1370,k:330,yaw:10,tilt:70,face:'tender',ribbon:'none',look:[540,960],light:lt,t:0});
  const p='M-80,1640L470,470Q700,60 1040,-30Q1090,200 960,560L330,1980L-80,1980Z';
  return `<rect width="1080" height="1920" fill="#07060b"/><clipPath id="bl"><path d="${p}"/></clipPath><path d="${p}" fill="#2a2c38"/><g clip-path="url(#bl)"><path d="M-80,1640L470,470Q700,60 1040,-30L560,520L-10,1760Z" fill="#3a3e4e"/><g opacity=".9">${N.back+N.front+J.back+J.front}</g><path d="M240,1980L880,560Q1000,240 1030,40L1045,40Q1040,260 915,560L290,1980Z" fill="#dfe9ff" opacity=".35"/></g><path d="M-80,1640L470,470Q700,60 1040,-30" fill="none" stroke="#8fa0c4" stroke-width="6"/><path d="M1040,-30Q1090,200 960,560L330,1980" fill="none" stroke="#eef4ff" stroke-width="12"/>`;},
 s14a:(k)=>T(330,1000,1.7,chair(k,{yaw:30,pitch:-12,roll:-16,expr:'asleep',blink:1})),
 s14b:(k)=>T(640,1500,1.7,chair(k,{yaw:30,pitch:-12,roll:-16,expr:'asleep',blink:1})),
 s15a:({nell,RM})=>{const R=RM.room('hallway',{t:0});const n=nell({x:529,y:1307,k:162,yaw:4,pose:'walk',step:.3,head:{mode:'side',behind:true,yaw:19,roll:177},ribbon:{drop:2.1},light:lt,t:0});return R.back+n4(n)+(R.mid??'')+(R.tv??'')+(R.chairFront??'');},
 s15b:({nell,RM})=>{const R=RM.room('hallway',{t:0});const n=nell({x:480,y:2050,k:330,yaw:4,pose:'walk',step:.8,head:{mode:'side',x:850,y:1130,yaw:19,roll:172,look:[540,900]},ribbon:{drop:2.1},light:lt,t:0});return T(540,900,1.35,all(R))+n4(n);},
};

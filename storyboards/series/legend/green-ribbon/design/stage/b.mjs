const L=[200,900],lt={from:L,a:.6};
const T=(cx,cy,s,g,ox=540,oy=960,r=0)=>`<g transform="translate(${ox} ${oy}) rotate(${r}) scale(${s}) translate(${-cx} ${-cy})">${g}</g>`;
const n4=(n)=>n.back+n.front+n.head+n.hands;
export const STAGE={
 s6a:{mood:'morning',f:({jackAll,nell,RM})=>{const n=nell({x:408,y:2460,k:240,yaw:6,pose:'stand',handL:null,handR:null,head:{mode:'on',tilt:3,face:'tender',look:[700,800]},light:lt,t:0});const j=jackAll({x:712,y:1560,k:270,mode:'morning',pose:'stand',yaw:-6,handR:{at:[676,1060],pose:'collar'}},{expr:'warm',yaw:-16});const R=RM.room('mirrorNear',{t:0,reflection:j.svg+n4(n)});return R.back;}},
 s6b:{mood:'morning',f:({jack,nell,nellHead,RM})=>{const j=jack({x:540,y:2560,k:900,mode:'morning',pose:'stand',yaw:0});const R=RM.room('mirrorNear',{t:0});const h=nellHead({x:560,y:620,k:640,pitch:30,tilt:-10,look:[560,-600],face:'tender',ribbon:'none',light:lt,t:0});return T(200,900,1.6,R.back)+j.back+j.front+j.hands+h.back+h.front;}},
};

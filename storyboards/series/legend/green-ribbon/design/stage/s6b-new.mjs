// 6 B new (28 Dec 23:40): s6push = start of the shot, s6kiss = at mark kiss6. mk(Jack, Nell, knot drawn once more over her hair)
const L=[200,900],lt={from:L,a:.6};
const mk=(J,N,K)=>({mood:'morning',f:({jackAll,nell,RM})=>{const j=jackAll({x:J.x,y:J.y,k:J.k,mode:'morning',pose:'stand',yaw:J.yaw??-8},{expr:'warm',yaw:J.hy??-14,pitch:J.p??0});
 0;
 const n=nell({x:N.x,y:N.y,k:N.k,yaw:N.yaw,pose:'stand',lean:N.lean??0,bend:N.bend??0,handL:N.l,handR:N.r,head:{mode:'on',face:'tender',look:[640,200],...N.h},light:lt,t:0});console.log('neck',n.at.neck,'mouth',n.at.mouth,'knot',j.b.at.knot,'miss',JSON.stringify(n.miss));
 const R=RM.room('mirrorNear',{t:0});return R.back+j.svg+n.back+n.front+n.head+(K?`<clipPath id="kk"><path d="M${j.b.at.knot[0]-52},${j.b.at.knot[1]-40} l118,-8 l-22,120 l-72,0z"/></clipPath><g clip-path="url(#kk)">${j.b.front}</g>`:'')+(n.hands??'');}});
export const STAGE={
 s6push:mk({x:700,y:2250,k:640,hy:-20},{x:250,y:4290,k:540,yaw:22,l:{at:[722,1235],pose:'pinch'},r:{at:[618,1215],pose:'pinch'},h:{yaw:24,tilt:-4,look:[640,500]}}),
 s6kiss:mk({x:760,y:2230,k:640,hy:-18,p:-8},{x:360,y:4085,k:540,yaw:22,lean:10,l:{at:[782,1240],pose:'pinch'},r:{at:[690,1225],pose:'pinch'},h:{yaw:38,tilt:-2,pitch:4,look:[800,300]}},1),
};

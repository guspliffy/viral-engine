// 22 A staged: his tie on his chest, torn from the left edge. u = 0..1 (tear), n = blade length ahead of the lip
const h=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const lerp=(a,b,t)=>a+(b-a)*t, cl=(x)=>Math.max(0,Math.min(1,x));
export const tear=(u,t=0)=>{
 const X0=230,X1=900,cy=1010, tip=X0+ (X1-X0)*(.10+.72*u), op=60+230*u;            // tip of the tear, half opening at the edge
 const top=x=>cy-op*Math.pow(cl((tip-x)/(tip-X0)),.8), bot=x=>cy+op*.92*Math.pow(cl((tip-x)/(tip-X0)),.8);
 const lip=(f)=>{let d='';for(let i=0;i<=16;i++){const x=lerp(X0,tip,i/16);d+=`${i?'L':'M'}${x.toFixed(0)} ${(f(x)+(i%2?5:-5)*(1-i/16)).toFixed(0)}`;}return d;};
 const gap=lip(top)+lip(bot).replace(/M/,'L').split('L').filter(Boolean).reverse().map(p=>'L'+p).join('').replace('LL','L')+'Z';
 let s=`<rect width="1080" height="1920" fill="#c9b193"/>`;
 for(const [x,w,r] of [[60,46,6],[150,26,-4],[990,60,-7],[935,22,5]])s+=`<path d="M${x} -20 C${x+r*9} 600 ${x-r*8} 1300 ${x+r*4} 1960 l${w} 0 C${x+w-r*2} 1300 ${x+w+r*12} 600 ${x+w} -20Z" fill="#a98f74" opacity=".55"/>`;
 const tie=`M${X0+70} -20 C${X0+40} 500 ${X0+6} 800 ${X0} ${cy-op} L${tip} ${cy} L${X0} ${cy+op} C${X0-10} 1350 ${X0-40} 1700 ${X0-60} 1960 L${X1+60} 1960 C${X1+30} 1500 ${X1-10} 700 ${X1-60} -20Z`;
 s+=`<path d="${tie}" transform="translate(16 14)" fill="#3a2a22" opacity=".45"/>`;
 s+=`<clipPath id="tieC"><path d="${tie}"/></clipPath><path d="${tie}" fill="#17573c"/>`;
 let w1='',w2='';for(let i=-10;i<120;i++){const y=i*21;w1+=`M80 ${y+260}L1010 ${y-160}`;if(i%6===0)w2+=`M80 ${y+266}L1010 ${y-154}`;}
 s+=`<g clip-path="url(#tieC)"><path d="${w1}" stroke="#0f4430" stroke-width="5" fill="none"/><path d="${w2}" stroke="#2f8a63" stroke-width="5" fill="none" opacity=".8"/><path d="M${X0-80} -20 L${X0+150} -20 C${X0+90} 700 ${X0+90} 1400 ${X0+40} 1960 L${X0-90} 1960Z" fill="#0a3323" opacity=".5"/><path d="M${X1-190} -20 C${X1-150} 700 ${X1-140} 1300 ${X1-110} 1960 L${X1-40} 1960 C${X1-80} 1300 ${X1-90} 700 ${X1-130} -20Z" fill="#59b58c" opacity=".35"/>`;
 // pull creases that run out of the tip
 for(let i=0;i<7;i++){const a=(i-3)*.23;s+=`<path d="M${tip+14} ${cy+i*3-9} Q${tip+130} ${cy+a*150} ${tip+300} ${cy+a*420}" stroke="#0a3323" stroke-width="${9-Math.abs(i-3)*1.6}" fill="none" opacity=".6"/>`;}
 s+=`</g><path d="${tie}" fill="none" stroke="#100d14" stroke-width="9" stroke-linejoin="round"/>`;
 // blade, from the left, trembling
 const q=2.5*Math.sin(t*46),bx=tip-26;
 s+=`<g transform="translate(0 ${q.toFixed(1)})"><path d="M-40 ${cy-86} L${bx-120} ${cy-40} Q${bx-20} ${cy-22} ${bx} ${cy+4} L${bx-210} ${cy+34} L-40 ${cy+70}Z" fill="#6f6a78" stroke="#100d14" stroke-width="8" stroke-linejoin="round"/><path d="M-40 ${cy+20} L${bx-8} ${cy+4} L${bx-210} ${cy+34} L-40 ${cy+70}Z" fill="#cfd8ea"/><path d="M-40 ${cy-66} L${bx-150} ${cy-26}" stroke="#97a0b8" stroke-width="6" opacity=".7"/></g>`;
 // threads across the gap: straight and tight, the left ones have snapped and curl
 for(let i=0;i<11;i++){const f=(i+.6)/11,x=lerp(X0+10,tip-18,f),y0=top(x),y1=bot(x),sn=cl((u*1.25-(.12+f*.95))/.1),c=i%3?"#3da87e":"#7fd3ae",sw=i%2?7:10;
  if(sn<=0){s+=`<path d="M${x-6} ${y0-6} Q${x+10*Math.sin(t*30+i)} ${cy} ${x+8} ${y1+6}" stroke="#0b2c1f" stroke-width="${sw+6}" fill="none"/><path d="M${x-6} ${y0-6} Q${x+10*Math.sin(t*30+i)} ${cy} ${x+8} ${y1+6}" stroke="${c}" stroke-width="${sw}" fill="none"/>`;}
  else for(const [yy,d] of [[y0,1],[y1,-1]]){const L=(34+46*h(i,d))*(.6+.4*sn),dir=h(i,d+3)<.5?-1:1;const p=`M${x} ${yy-d*4} c${dir*4} ${d*L*.5} ${dir*L*.2} ${d*L} ${dir*L*.55} ${d*L*.9} c${dir*L*.4} ${-d*L*.1} ${dir*L*.3} ${-d*L*.6} ${-dir*L*.02} ${-d*L*.42}`;s+=`<path d="${p}" stroke="#0b2c1f" stroke-width="${sw+5}" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${c}" stroke-width="${sw-1}" fill="none" stroke-linecap="round"/>`;}}
 return s;};
export const STAGE={t1:{f:()=>tear(.1,.1)},t2:{f:()=>tear(.45,.5)},t3:{f:()=>tear(.75,.9)},t4:{f:()=>tear(1,1.3)}};

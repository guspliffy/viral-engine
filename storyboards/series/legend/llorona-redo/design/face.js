// La Llorona's face, coded: two washed-out channels (no eyes) that pour into her mouth. Space: 720x832 = left head of google/s1-llorona-v3.jpg (painted hair, brow, ears, shoulders stay).
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const NS='http://www.w3.org/2000/svg';
function rough(d,amp,seed,warp=(x,y)=>[x,y]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const L=p.getTotalLength(),n=Math.round(L/5),R=rng(seed),k=[...Array(6)].map(()=>[R()*6.28,2+R()*26,R()]);const q=[];for(let i=0;i<n;i++){const a=p.getPointAtLength(L*i/n),b=p.getPointAtLength(L*((i+1)%n)/n),l=Math.hypot(b.x-a.x,b.y-a.y)||1;let o=0;k.forEach(([f,w,m])=>o+=Math.sin(i/n*6.283*Math.round(w)+f)*m);o*=amp/2.2;q.push(warp(a.x+(b.y-a.y)/l*o,a.y-(b.x-a.x)/l*o))}
 const r=new Path2D;q.forEach((a,i)=>{const b=q[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?r.quadraticCurveTo(a[0],a[1],m[0],m[1]):r.moveTo(m[0],m[1])});r.closePath();return r}
const W=(x,y)=>[x+(x>352?(y-300)*-.012+5*Math.sin(y/70):4*Math.sin(y/95+1)),y+(x>352&&y<420?9*Math.max(0,1-(y-260)/160):0)];
const HOLE=rough('M224 300 C230 268 262 254 294 263 C318 270 333 288 333 314 C334 352 329 384 329 408 C329 432 338 446 352 448 C366 446 375 432 375 408 C375 384 370 352 371 314 C371 288 386 270 410 263 C442 254 472 268 480 300 C487 344 474 400 456 446 C442 486 434 520 433 556 C432 618 414 700 352 706 C290 700 272 618 271 556 C270 520 262 486 248 446 C230 400 217 344 224 300Z',2.6,5,W);
const JAW=new Path2D('M206 400 C210 450 218 500 232 550 C246 610 262 668 292 716 C318 758 386 758 412 716 C444 664 462 604 474 548 C486 496 494 450 498 400 L470 330 L230 330Z');
function strand(c,x,y,x2,y2,w,col,bx,by){const dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1,nx=-dy/l*w/2,ny=dx/l*w/2;c.beginPath();c.moveTo(x+nx,y+ny);c.quadraticCurveTo(bx+nx,by+ny,x2,y2);c.quadraticCurveTo(bx-nx,by-ny,x-nx,y-ny);c.closePath();c.fillStyle=col;c.fill()}
const HC=['#04060a','#070a10','#0a0f18','#111a28','#1d2b3e'];
function drawFace(c,{t=0,shade=.8,hair=true}={}){const R=rng(11),rr=(a,b)=>a+(b-a)*R();c.save();c.lineJoin=c.lineCap='round';
 if(hair){ // hair over the old painted streams
  for(const m of [1,-1])for(let i=0;i<60;i++){const X=x=>m>0?x:708-x;const th=i<26,x=rr(188,214),y=rr(300,420),x2=rr(188,306),y2=rr(730,850),bx=rr(200,246),by=rr(560,640),w=th?rr(13,24):rr(1.6,4);
  // tapered at both ends
  c.beginPath();c.moveTo(X(x),y);c.quadraticCurveTo(X(bx-w/2),by,X(x2),y2);c.quadraticCurveTo(X(bx+w/2+4),by,X(x),y);c.closePath();c.fillStyle=th?'#040609':['#080c13','#0c121c','#141e2c'][R()*3|0];c.fill()}}
 // jaw: one layer, faded into the painted cheeks at the top
 const L=document.createElement('canvas');L.width=1440;L.height=1664;const q=L.getContext('2d');q.scale(2,2);q.lineJoin=q.lineCap='round';
 q.fillStyle='#8f9285';q.fill(JAW);q.save();q.clip(JAW);
 q.fillStyle='#a9ab9b';q.fill(new Path2D('M222 440 C232 500 252 580 282 664 C280 620 270 590 268 550 C262 500 250 470 240 430Z'));q.fill(new Path2D('M300 716 C324 742 382 742 406 716 C384 724 324 724 300 716Z'));
 q.fillStyle='#6f766c';q.fill(new Path2D('M212 470 C224 560 250 660 292 722 C270 660 246 580 236 500Z'));q.fill(new Path2D('M300 738 C324 752 384 752 404 738 C420 730 430 700 440 680 L430 770 L280 770 L284 700Z'));
 q.fillStyle='#4a544f';q.fill(new Path2D('M500 400 C492 520 462 640 412 720 C400 744 384 752 366 754 C410 720 436 650 446 570 C452 520 470 470 482 420Z'));
 for(let i=0;i<70;i++){const x=rr(215,490),y=rr(420,745),r=rr(5,26);const g=q.createRadialGradient(x,y,0,x,y,r),d=R()<.5;g.addColorStop(0,d?'rgba(60,72,62,.22)':'rgba(214,214,190,.2)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r)}
 // water lines in the stone
 for(let i=0;i<17;i++){if(R()<.42)continue;const y=452+i*16+rr(-6,6);q.strokeStyle=`rgba(28,38,36,${rr(.2,.5)})`;q.lineWidth=rr(.8,1.6);const s=i*3;q.beginPath();q.moveTo(212+s*1.5,y-8);q.quadraticCurveTo(232+s*1.2,y+rr(5,12),rr(250,262)+s*.8,y+rr(0,10));q.stroke();q.beginPath();q.moveTo(494-s*1.5,y-8);q.quadraticCurveTo(472-s*1.2,y+rr(5,12),rr(442,454)-s*.8,y+rr(0,10));q.stroke()}
 q.restore();q.globalCompositeOperation='destination-in';let g=q.createLinearGradient(0,392,0,470);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');q.fillStyle=g;q.fillRect(0,0,720,832);c.drawImage(L,0,0,720,832);
 c.strokeStyle='#0b0f12';c.lineWidth=3.6;c.stroke(new Path2D('M217 492 C222 520 228 540 234 560 C248 614 262 668 292 716 C318 758 386 758 412 716 C444 664 462 604 474 548 C478 530 482 510 486 492'));
 // the opening: dark, with walls eroded in steps
 c.save();c.clip(HOLE);c.fillStyle='#010304';c.fillRect(180,230,360,520);
 [['#11191b',74],['#1c2829',58],['#2b3938',44],['#414f4b',31],['#5f6b62',19],['#868c7c',9]].forEach(([col,w],i)=>{c.strokeStyle='#04080a';c.lineWidth=w+3.2;const p=HOLE;c.save();c.translate(Math.sin(i*2.1)*1.5,i*.5);c.stroke(p);c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore()});
 g=c.createLinearGradient(0,258,0,410);g.addColorStop(0,'rgba(0,2,3,.96)');g.addColorStop(.35,'rgba(0,2,3,.9)');g.addColorStop(1,'rgba(0,2,3,0)');c.fillStyle=g;c.fillRect(180,230,360,190);
 for(const m of [1,-1]){const X=x=>m>0?x:706-x;const cx=y=>{const u=Math.max(0,(y-320)/370);return X(278+44*Math.pow(u,1.25)+3*Math.sin(y/60+m))};const hw=y=>(y<450?27-(y-320)*.055:19.8-(y-450)*.012)*(m>0?1:.86);
  // glow of the water on the walls
  c.save();c.globalCompositeOperation='screen';g=c.createRadialGradient(cx(470),480,5,cx(470),480,120);g.addColorStop(0,'rgba(90,150,155,.5)');g.addColorStop(1,'rgba(90,150,155,0)');c.fillStyle=g;c.fillRect(180,330,360,300);c.restore();
  g=c.createLinearGradient(0,312,0,700);g.addColorStop(0,'rgba(90,140,146,0)');g.addColorStop(.16,'rgba(100,152,158,.85)');g.addColorStop(.36,'#a6cdcc');g.addColorStop(.62,'#8dbabc');g.addColorStop(.9,'#4b7980');g.addColorStop(1,'#35595f');
  c.fillStyle=g;c.beginPath();for(let y=312;y<=690;y+=8)c.lineTo(cx(y)-hw(y)+Math.sin(y*.07+t*6)*1.7,y);for(let y=690;y>=312;y-=8)c.lineTo(cx(y)+hw(y)+Math.sin(y*.06+2+t*6)*1.7,y);c.closePath();c.fill();
  g=c.createLinearGradient(0,330,0,420);g.addColorStop(0,'rgba(4,12,16,0)');g.addColorStop(1,'rgba(4,12,16,.95)');c.strokeStyle=g;c.lineWidth=2.8;for(const s of[-1,1]){c.beginPath();for(let y=330;y<=690;y+=8)c.lineTo(cx(y)+s*(hw(y)+Math.sin(y*.07+s)*1.5),y);c.stroke()}
  for(let i=0;i<26;i++){const o=rr(-.88,.88),y0=rr(350,600),l=rr(40,210),ph=(t*300)%50,li=R();c.strokeStyle=li<.42?'rgba(240,252,250,.95)':li<.7?'rgba(200,228,228,.75)':'rgba(24,54,62,.7)';const lw=rr(.9,4.4),y1=Math.min(690,y0+ph+l);c.beginPath();const e=[];for(let y=y0+ph;y<=y1;y+=6){const k=Math.sin((y-y0-ph)/(y1-y0-ph)*3.14)*lw/2;e.push([cx(y)+o*hw(y)+Math.sin(y*.045+i)*1.2,y,k])}if(e.length<3)continue;e.forEach(a=>c.lineTo(a[0]-a[2],a[1]));e.reverse().forEach(a=>c.lineTo(a[0]+a[2],a[1]));c.closePath();c.fillStyle=c.strokeStyle;c.fill()}
 }
 // pool in the mouth, spray
 c.fillStyle='#071317';c.beginPath();c.ellipse(352,690,104,24,0,0,7);c.fill();for(let i=0;i<5;i++){c.strokeStyle=i%2?'#4f8086':'#9cc6c6';c.lineWidth=2.5-i*.35;c.globalAlpha=.9-i*.13;c.beginPath();c.ellipse(350,684+i*2.6,24+i*14,4.5+i*3.4,0,rr(0,1),rr(4.6,6.2));c.stroke()}c.globalAlpha=1;
 for(let i=0;i<26;i++){c.fillStyle='rgba(225,244,242,.85)';c.beginPath();c.arc(rr(300,405),rr(650,690),rr(.7,2.3),0,7);c.fill()}
 c.restore();
 // rim: worn smooth, wet
 c.save();c.lineWidth=7;c.strokeStyle='rgba(205,205,184,.85)';c.beginPath();c.rect(0,300,720,500);c.clip();c.globalCompositeOperation='source-over';const out=new Path2D;out.rect(0,0,720,832);out.addPath(HOLE);c.clip(out,'evenodd');c.stroke(HOLE);c.restore();
 c.lineWidth=3.8;c.strokeStyle='#080c0f';c.stroke(HOLE);
 c.strokeStyle='rgba(235,248,244,.9)';c.lineWidth=2.4;[['M222 372 C226 392 232 410 238 424'],['M284 676 C292 696 306 708 322 714'],['M266 560 C266 580 268 596 271 610']].forEach(d=>c.stroke(new Path2D(d[0])));
 // cracks
 const crack=(x,y,a,l,w)=>{if(l<10)return;const x2=x+Math.cos(a)*rr(8,17),y2=y+Math.sin(a)*rr(8,17);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle='#10171a';c.stroke();crack(x2,y2,a+rr(-.6,.6),l-13,w*.85);if(R()<.28)crack(x2,y2,a+rr(-1.2,1.2),l*.5,w*.6)};
 crack(246,440,2.5,44,2.6);crack(270,600,2.3,34,2.3);crack(455,455,.7,40,2.6);crack(430,610,.8,34,2.2);crack(318,706,2,34,2.4);crack(378,704,1.1,30,2.2);
 // half in shadow, cold light from below
 c.save();c.globalCompositeOperation='multiply';g=c.createLinearGradient(300,250,540,200);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.35,`rgba(70,88,100,${shade*.5})`);g.addColorStop(.75,`rgba(10,18,28,${shade})`);g.addColorStop(1,`rgba(10,18,28,${shade*.4})`);c.fillStyle=g;c.filter='blur(6px)';c.fill(new Path2D('M300 122 C420 110 492 180 504 300 C512 420 480 560 446 650 C420 720 390 752 352 752 L300 740Z'));c.restore();
 c.restore()}

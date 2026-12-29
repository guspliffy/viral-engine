import {ink,clamp,color,mix,grad,ref,nib,path,place,clip,spline,oval,xy,rad} from './ink.mjs'
import {add,sub,unit,len,rot} from './nell-rig.mjs'
import {palm} from './nell-arms.mjs'

// The wedding drawings use a 240 (road) or 245 (standing) unit head.
export function satin(c){
  const wet=clamp(c.o.wet??0), dye=(a,b)=>color(a,b,wet)
  const light=dye('#f3e6cb','#f5e1d3'), mid=dye('#e8dcc4','#d8bfb2')
  const fold=dye('#c4a988','#a17c72'), dark=dye('#916f57','#58434a')
  const pearl=dye('#fff5d8','#fff5e6')
  const wash=(key,stops,attr)=>{
    c.defs+=grad(c.id+key,stops,attr)
    return ref(c.id+key)
  }
  const cloth=wash('satin',[[0,light],[.46,mid],[.86,fold],[1,dark]],'cx="32%" cy="28%" r="94%"')
  const lap=wash('lap',[[0,light],[.46,mid],[.8,fold],[1,dark]],'cx="29%" cy="40%" r="79%"')
  return Object.assign(c,{wet,light,mid,fold,dark,pearl,cloth,lap})
}

// Each glint follows the lit bank of a trough, dying out before the shadow.
export function drape(c,rows){
  let s=''
  for(const row of rows){
    const shift=(k,w)=>row.map(([x,y,r],i)=>{
      const v=unit(sub(row[i+1]||row[i],row[i-1]||row[i]))
      return [x+k*r*v[1],y-k*r*v[0],w*r]
    })
    s+=nib(shift(.08,1.52),c.fold,.21)+nib(row,c.fold,.56)+nib(shift(.31,.24),c.dark,.64)
      +nib(shift(-.61,.5),c.light,.69)
    if(c.wet)s+=nib(shift(-.81,.092),c.pearl,c.wet*.95)
  }
  return s
}

const gauze='#ceb19d', edging='#f5e0c7'
export function tulle(c,outline,folds,holes=''){
  const d=outline+holes
  const body='<g fill-rule="evenodd">'+path(d,gauze,0,ink,.44)+'</g>'
  let sh=''
  for(const row of folds){
    sh+=nib(row,edging,.34)+nib(row.map(([x,y,w])=>[x-.35*w,y,w*.14]),'#fff2d6',.81)
  }
  const net='<clipPath id="'+c.id+'mesh"><path clip-rule="evenodd" d="'+d+'"/></clipPath>'
  return clip(c.id+'net',outline,body+net+'<g clip-path="url(#'+c.id+'mesh)">'+sh+'</g>'
    +(holes?path(holes,'none',2.4,edging,.95):''))+path(outline,'none',2.4,edging,.95)
}
export function roadVeil(c,H){
  const dx=H[0]-614,dy=H[1]-622, a=xy([520+dx,508+dy])
  const rag='Q1020 947 1017 990 L1007 971 Q1000 976 1000 946 Q983 938 980 965 L968 948 Q958 949 950 978 L938 944'
  const tatters='L535 948 Q527 887 508 905 L501 883 Q482 880 475 924 Q472 881 457 886 L446 852 Q425 836 420 901 L411 861 Q403 828 385 845 L395 816 Q405 794 378 792 L389 764 Q385 751 369 765'
  const drift=[Math.max(0,dx)*.72,Math.min(0,dy)*.25]
  const follow=d=>d.replace(/([\d.]+)[ ,]([\d.]+)/g,(_,x,y)=>+x<600?xy(add([+x,+y],drift)):x+' '+y)
  const fray=(d,hem)=>d.replace(/(\d+) (\d+)/g,(_,x,y)=>xy([+x,mix(hem(+x),+y,c.wet)]))
  const edge='M'+a+' Q'+xy([753+dx*.6,562+dy*.6])+' 978 733 Q997 778 1025 952 '+
    fray(rag,x=>952+12*Math.sin((x-938)/87*Math.PI))+' Q744 967 '+xy(add([564,919],drift))+' '+
    follow(fray(tatters,x=>765+155*(1-Math.exp((369-x)/46))))+' C'+xy(add([435,653],drift))+' '+xy([420+dx,530+dy])+' '+a+'Z'
  const holes=follow(fray('M412 755 Q429 687 425 746 Q426 789 412 755Z M432 813 Q444 772 446 804 Q439 839 432 813Z M988 919 Q993 873 995 914 L993 933Z',x=>x<430?755:x<500?813:919))
  return tulle(c,edge,[[[515+dx,493+dy,1],[441+dx*.5,648,19],[383+drift[0],794+drift[1],32]],[[531+dx,507+dy,1],[439+dx*.6,705,29],[419+drift[0],898+drift[1],16]],[[555+dx,512+dy,1],[471+dx*.6,708,13],[451+drift[0],901+drift[1],34]],[[960,708,2],[988,855,18],[1011,975,6]],[[938,714,1],[967,824,14],[969,963,24]]],c.wet?holes:'')
}

function mud(c){
  // Broken tide mark, then small irregular flecks that thin out up the skirt.
  let s=path('M429 1522 Q449 1554 458 1543 L482 1607 L511 1584 Q523 1637 565 1602 L599 1637 L656 1606 Q715 1684 757 1621 L795 1650 L887 1604 L883 1620 Q973 1564 1055 1617 L1131 1580 V1790 H404Z','#7c5a49',0,ink,.5)
  const noise=i=>.5+.5*Math.sin(i*37.31+Math.sin(11*i)*16)
  const flecks=Array(12).fill('')
  let grit=''
  for(let i=0;i<225;i++){
    const x=436+noise(i)*682, h=noise(i+1234)
    const y=1655+30*Math.sin(x/90)-Math.max(0,554-x)*.91-93*h*h+noise(i*3)*34
    const r=(2+15*noise(i+73))*(1-.74*h)
    const p=Array.from({length:9},(_,j)=>{
      const a=j*6.283/9, u=r*(.42+.98*noise(i*21+j))
      return [x+Math.cos(a)*u,y+Math.sin(a)*u*1.4]
    })
    flecks[(i%3?0:6)+Math.floor(5.99*noise(i+9))]+='M'+p.map(v=>v.map(Math.round).join(' ')).join(' ')+'Z'
    if(i%2)grit+='M'+xy([x+7,y-15])+'q4 4 0 6q-4-3 0-6Z'
  }
  for(let i=0;i<12;i++)s+=path(flecks[i],i<6?'#57392f':'#392831',0,ink,.46+.086*(i%6))
  return s+path(grit,'#493031',0,ink,.8)
}

export function train(c){
  const {lap,fold,dark,light,pearl,wet}=c
  const outline='M649 1070 Q556 1148 505 1269 C453 1305 396 1386 410 1466 Q424 1498 431 1546 Q443 1596 487 1615 Q505 1652 533 1644 Q557 1680 606 1662 Q635 1695 678 1680 Q703 1701 751 1690 Q798 1721 845 1701 C895 1704 929 1665 961 1670 Q993 1708 1023 1689 L1143 1718 L1164 1420 Q1090 1387 1004 1333 Q998 1217 868 1061Z'
  let s=path('M471 1302 C588 1176 838 1217 904 1289 Q812 1126 858 1080 Q862 1140 913 1197 Q995 1280 998 1364 Q954 1254 849 1253 C681 1194 538 1286 471 1302',fold)
    +path('M505 1269 C577 1180 745 1199 831 1114 C772 1196 642 1185 505 1269 M541 1275 C716 1196 843 1201 930 1283 C817 1221 680 1238 541 1275',light)
    +path('M699 1264 C828 1243 949 1320 932 1405 Q975 1407 1004 1340 Q1061 1416 1153 1420 C1021 1378 944 1464 884 1430 Q831 1311 699 1264',dark,0,ink,.76)
    +path('M642 1271 C768 1270 810 1427 878 1453 C963 1454 1039 1413 1136 1441 L1153 1580 C964 1473 838 1582 747 1429Z',c.mid)
    +path('M412 1462 C432 1363 500 1279 609 1269 Q462 1321 423 1504 M460 1390 Q514 1266 690 1266 Q549 1280 460 1390',light)
  s+=drape(c,[
    [[662,1083,0],[610,1177,29],[511,1269,2]],
    [[838,1083,2],[800,1151,42],[685,1210,1]],
    [[576,1276,0],[757,1209,17],[882,1201,21],[963,1309,0]],
    [[576,1284,0],[489,1362,14],[448,1502,30],[430,1550,0]],
    [[524,1351,0],[485,1489,42],[487,1587,29],[506,1640,2]],
    [[521,1409,0],[535,1521,22],[553,1607,32],[532,1648,18]],
    [[594,1342,0],[612,1477,35],[658,1601,45],[609,1664,4]],
    [[638,1353,0],[706,1518,55],[738,1602,40],[680,1677,4]],
    [[701,1334,0],[791,1466,39],[916,1542,54],[1020,1505,17],[1137,1549,1]],
    [[708,1268,0],[813,1323,27],[889,1441,46],[1024,1439,8],[1111,1458,0]],
    [[798,1256,1],[915,1326,34],[939,1404,17],[993,1356,0]],
    [[642,1674,1],[797,1615,31],[967,1576,40],[1105,1606,2]]
  ])
  s+=path('M465 1340 Q506 1269 632 1257 Q521 1277 465 1340 M494 1311 Q530 1271 599 1265 Q541 1278 494 1311 M672 1265 C813 1247 877 1382 888 1411 Q791 1238 672 1265 M742 1598 Q819 1597 928 1559 Q817 1605 742 1598 M915 1472 Q1018 1420 1105 1462 Q1044 1436 915 1472',pearl,0,ink,wet)
  // Broken glints along the turn over the knee and the underside of the train.
  s+=nib([[492,1294,0],[563,1260,6],[640,1262,2],[703,1287,0]],pearl)
    +nib([[450,1483,0],[468,1391,7],[500,1336,0]],pearl)
    +nib([[604,1280,0],[645,1311,5],[666,1381,0]],pearl)
    +nib([[730,1365,0],[791,1447,8],[833,1480,0]],pearl)
    +nib([[771,1625,0],[874,1583,12],[946,1570,1],[1053,1586,0]],pearl)
    +nib([[411,1469,0],[413,1417,7],[446,1343,4],[505,1273,0]],'#fff9e7')
    +path('M483 1584 Q490 1630 535 1644 Q557 1680 606 1662 Q653 1707 701 1671 Q765 1649 802 1657 Q927 1644 953 1613 Q995 1681 1103 1661 V1755 H430Z',dark,0,ink,.68)
  return path(outline,lap,3.8)+clip(c.id+'train',outline,s+mud(c))+path(outline,'none',2.5)
}

export function roadBody(c){
  const {cloth,shade,skin,light,dark,fold,pearl}=c
  const neck='M763 619 Q785 674 772 708 Q761 731 659 770 Q733 827 969 757 C918 714 866 721 838 580Z'
  const top='M655 765 Q741 814 958 739 Q987 760 978 813 L872 1088 Q749 1121 640 1090 C636 1022 600 978 590 935 Q564 878 655 765Z'
  const cap=oval(0,0,44,16,ink)+oval(0,-1,42,13,'#6d2934')+oval(0,1,39,10,ink)+path('M-42 -2 Q-32 -22 27 -12 Q-24 -17 -42 -2',c.rim)
  let s=path(neck,skin,3)+path('M765 618 Q822 711 746 738 L681 767 L778 783 Q815 731 802 663Z',shade,0,ink,.59)+path(neck,shade,0,ink,.42)
    +path('M837 587 Q857 687 898 713 Q855 695 837 587',c.rim)+place(cap,800,600,1,1,-29)
    +path(top,cloth,3)
  const detail=path('M624 770 Q730 943 963 738 Q780 983 624 770 M591 903 Q638 969 747 939 C832 930 837 843 933 811 Q811 982 748 980 Q654 986 591 936',fold,.1,ink,.76)
    +path('M655 773 Q734 830 931 755 Q723 855 655 773 M626 855 Q701 935 765 916 Q706 949 626 855',light)
    +path('M923 775 Q801 968 764 1106 L877 1099Z',dark,0,ink,.64)
    +drape(c,[[[647,786,0],[710,867,18],[777,899,4],[892,818,0]],[[648,820,0],[709,895,15],[764,921,0]],[[610,933,0],[674,978,27],[709,1026,1]],[[926,777,0],[815,929,27],[757,1066,0]],[[623,985,0],[662,1020,17],[713,1098,0]]])
    +path('M681 790 Q788 815 912 764 Q789 822 681 790 M705 891 Q743 928 765 915 Q752 937 705 891',pearl)
  return s+clip(c.id+'satinTop',top,detail)
}

// In each sleeve frame +y runs down a bone. The forearm rounds the
// upper arm's end at the same hinge, even with the arm doubled back.
export function sleeve(c,b){
  const {S,E,W,d,pose,a}=b,{wet,light,mid,dark,pearl,cloth,fold}=c
  const axis=(p,q)=>Math.atan2(p[0]-q[0],q[1]-p[1])/rad
  const upper=len(sub(E,S)), lower=len(sub(W,E))
  const arm=(top,r)=>{
    const P=(x,t)=>xy([x,r*t])
    const outline=top?
      'M-34 2 C-28 -44 29 -48 36 -2 C'+P(42,.38)+' '+P(35,.53)+' '+P(35,.66)+' Q'+P(35,.84)+' '+P(38,.93)+' C'+P(43,1.14)+' '+P(-37,1.15)+' '+P(-35,1)+' Q'+P(-32,.83)+' '+P(-39,.57)+' Q'+P(-48,.29)+' -34 2Z':
      'M-36 1 C-35 -42 32 -49 36 0 C'+P(42,.33)+' '+P(24,.62)+' '+P(26,.89)+' Q'+P(28,.96)+' '+P(25,1)+' Q'+P(0,1.03)+' '+P(-25,1)+' C'+P(-24,.73)+' '+P(-42,.41)+' -36 1Z'
    const stripe=(pts,col,op=1)=>nib(pts.map(([x,t,w])=>[x,r*t,w]),col,op)
    let paint=top?
      stripe([[-27,-.07,0],[-20,.17,21],[-30,.52,16],[-16,.84,0]],fold)+
      stripe([[31,0,0],[32,.31,12],[23,.68,20],[34,.96,2]],dark,.46)+
      stripe([[-35,.49,0],[-12,.39,11],[29,.18,0]],light)+
      stripe([[-34,.72,1],[-2,.56,7+wet*8],[36,.38,0]],light)+
      stripe([[-37,.94,0],[-15,.81,16],[29,.64,0]],fold)+
      stripe([[-33,.96,0],[-12,.84,6],[24,.69,0]],pearl,.81)+
      stripe([[-33,.9,1],[-3,.89,11],[29,.96,1]],dark,.75)+
      path('M-34 27 Q-37 -24 -2 -32 Q26 -35 34 4 Q11 -50 -20 -6Z',pearl,.1,ink,.88):
      stripe([[30,-.04,1],[23,.27,20],[23,.66,9],[24,.99,4]],dark,.55)+
      stripe([[-30,0,2],[-24,.26,14],[-16,.65,9],[-21,1,1]],light)+
      stripe([[-35,.23,0],[-4,.12,12],[35,.14,1]],fold)+
      stripe([[-34,.26,2],[-4,.16,6],[28,.15,0]],pearl,.77)+
      stripe([[-35,.32,0],[-11,.25,7],[20,.27,0]],dark,.72)+
      stripe([[27,.68,0],[-1,.75,8],[-29,.74,0]],fold)+
      stripe([[-27,.83,1],[-10,.87,10],[24,.8,0]],fold)+
      stripe([[-26,.84,0],[-8,.9,5],[19,.84,0]],pearl)+
      stripe([[-27,.95,0],[6,.94,6],[23,.89,0]],dark,.52)
    if(wet)paint+=stripe([[-32,.12,0],[-24,.29,3],[-25,.48,1],[-21,.62,0]],pearl,wet)+stripe([[26,.31,0],[8,.43,3],[-19,.57,0]],pearl,wet)+stripe([[-30,.72,0],[-17,.76,2],[9,.77,0]],pearl,wet)
    if(wet)paint+=stripe([[-29,.05,0],[-13,.11,4],[12,.12,0]],pearl,wet)+stripe([[25,.9,1],[1,.93,3],[-19,.9,0]],pearl,wet)
    const line=top?outline:'M36 0 '+outline.slice(outline.indexOf(' C',9),-1)
    return path(outline,cloth)+clip(c.id+(top?'up':'low')+d,outline,paint)+path(line,'none',2.8)
  }
  // The turned elbow is inked from behind, so that no seam crosses the sleeve.
  const heel=path('M-36 1 C-35 -42 32 -49 36 0','none',5.6)
  const width=c.o.pose==='road'?1.24:1
  const upperArt=place(arm(true,upper),...S,d*width,1,axis(S,E))
  const lowerArt=place(arm(false,lower),...E,d*width,1,axis(E,W))
  const outer=place(heel,...E,d*width,1,axis(E,W))
  if(b.bouquet)return {upper:outer+upperArt,lower:lowerArt}
  const {s,d:edge}=palm({...c,hug:d<0&&pose==='pull'},b)
  const hand=place(path('M-92 0 '+edge+' Q0 -135 -92 0Z',c.skin,12)+s,...W,d*b.scale,b.scale,a/rad)
  return {upper:outer+upperArt,lower:hand+lowerArt}
}


// The two front views share a single cut of dress. The gathers narrow as
// the fabric gets wet. There is no separate collar piece at the neckline.
export function bridalGown(c){
  const {mid,light,fold,pearl,cloth,dark,wet,id}=c
  const portrait=c.o.pose==='portrait', turn=Math.sin((c.o.yaw||0)*rad)
  const X=425+turn*26
  const neck='M255 375 C302 357 380 366 386 320 Q390 288 385 206 L461 208 Q456 289 462 320 C467 357 540 354 584 374 L536 402 H302Z'
  const chin=c.at.chin?c.local(c.at.chin):c.H
  c.defs+=grad(id+'jaw',[[0,portrait?'#b16b50':c.shade,.93],[1,portrait?'#c98a68':c.shade,0]])
  const skin=path(neck,portrait?'#e8b088':c.skin,3.3)+clip(id+'throat',neck,oval(chin[0],chin[1]-14,76,61,ref(id+'jaw')))
  const top='M254 375 Q'+X+' 423 584 374 C551 424 556 489 536 551 Q498 673 551 799 Q417 819 270 800 C349 620 280 578 286 485 Q282 414 254 375Z'
  let bodice=path('M252 373 Q420 474 584 374 Q427 565 252 373',fold,0,ink,.6)
    +path('M255 375 Q417 438 584 374 Q423 462 255 375 M277 406 Q406 537 559 403 Q443 565 277 406',pearl,0,ink,.62)
    +nib([[290,484,0],[347,550,19],[433,560,26],[497,539,16],[549,470,0]],fold,.61)
    +nib([[302,493,0],[363,515,17],[461,517,16],[538,481,0]],light)
    +nib([[273,401,0],[307,529,21],[340,665,0]],fold)
    +nib([[576,390,0],[528,518,24],[504,583,13],[498,700,0]],dark,.46)
    +nib([[344,583,0],[330,685,18],[302,800,4]],fold)
    +nib([[412,620,0],[474,713,22],[494,806,0]],light)
  if(wet)bodice+='<g opacity="'+wet+'">'+drape(c,[
    [[264,392,0],[340,468,14],[405,493,9],[483,470,0]],
    [[596,378,0],[528,469,18],[464,501,13],[410,504,0]],
    [[288,455,0],[326,513,10],[411,541,0]],
    [[553,482,0],[486,570,21],[394,604,13],[308,578,0]],
    [[313,530,0],[361,628,13],[418,691,0]],
    [[523,554,0],[492,636,18],[428,692,12],[315,724,0]],
    [[514,633,0],[472,707,19],[396,763,0]],[[320,660,0],[328,718,13],[389,784,0]]
  ])+nib([[263,377,0],[327,398,3],[407,406,4],[498,398,2],[568,380,0]],pearl)+'</g>'
  const skirt='M271 799 Q146 998 92 1340 H699 Q644 984 550 797 Q425 816 271 799Z'
  const pleats=[[278,121],[323,182],[354,228],[386,310],[455,515],[479,584],[526,653]].map(([x,end],i)=>
    [[x,795,3],[(x+end)*.5+(i<4?-18:16),1045,22+5*(i%3)],[end,1330,39]])
  const base=path(skirt,mid,4)+clip(id+'gown',skirt,drape(c,pleats))
  return {base,body:skin+path(top,cloth,3)+clip(id+'breast',top,bodice)+path('M254 375 Q'+X+' 423 584 374','none',3.8)}
}

export function bridalVeil(c){
  const {wet:w,H:[x,y]}=c
  const seam=(d,r,v)=>xy([x+d*r,y+v])
  const side=d=>[seam(d,100,-77),seam(d,181-34*w,71),seam(d,266-52*w,242)]
  const [a,b,e]=side(-1),[f,g,h]=side(1)
  let holes='',folds=[],sprigs=''
  const lace=(d)=>{
    const tip=(r,v)=>seam(d,r-52*w,v)
    for(const i of [0,1,2])folds.push([[x+d*(97-16*i),y-79,1],[x+d*(172-30*i-w*22),y+90,10+i*3],[x+d*(250-48*i-w*54),y+281,13+i*5]])
    if(w>.12)for(const [r,v] of [[251,232],[207,255],[188,234]]){
      holes+='M'+tip(r,v)+' q'+d*9*w+' '+(-45*w)+' '+d*9*w+' '+(-7*w)+' Q'+tip(r+7*w,v+11*w)+' '+tip(r,v)+'Z'
    }
    if(c.o.pose==='portrait')for(const [r,v,s] of [[229,225,1],[180,251,.8]]){
      let twig=nib([[6,25,2],[0,2,2],[-8,-34,1],[-5,-54,0]],edging)
      for(const [u,t,a] of [[0,0,72],[0,0,-75],[0,0,147],[0,0,-145],[-4,-20,42],[-7,-31,-35],[-6,-46,6]])
        twig+=place(path('M0 0 Q-10 -16 0 -21 Q8 -15 0 0',edging),u,t,1,1,a)
      sprigs+=place(twig,x+d*r,y+v,s*d,s,-d*11)
    }
  }
  lace(1);lace(-1)
  const edge=(d,i)=>seam(d,[266,254,241,231,218,206,194,182,163,144][i]-w*52,
    [242,256,259,257,260,271,282,285,284,278][i]+w*[8,-29,26,-18,-9,34,-23,-43,12,-22][i])
  const outline='M'+a+' Q'+xy([x,y-141])+' '+f+' Q'+g+' '+edge(1,0)+' Q'+edge(1,1)+' '+edge(1,2)+' L'+edge(1,3)+' Q'+edge(1,4)+' '+edge(1,5)+' L'+edge(1,6)+' Q'+edge(1,7)+' '+edge(1,8)+' L'+edge(1,9)+' H'+(x-144+w*52)+' L'+edge(-1,8)+' Q'+edge(-1,7)+' '+edge(-1,6)+' L'+edge(-1,5)+' Q'+edge(-1,4)+' '+edge(-1,3)+' L'+edge(-1,2)+' Q'+edge(-1,1)+' '+edge(-1,0)+' Q'+b+' '+a+'Z'
  const short=c.o.pose==='portrait'?.81:.89
  const breadth=c.o.pose==='portrait'?.886:.96
  return place(tulle(c,outline,folds,holes)+sprigs,x*(1-breadth),(y-79)*(1-short),breadth,short)
}

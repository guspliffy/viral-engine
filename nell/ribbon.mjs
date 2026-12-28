import {ink,path,place,ss,rad,n,clip,oval} from './ink.mjs'
const velvet='#133034', green='#265449', silk='#568462', deep='#101f2a'
export function knot(c,hanging) {
  let s=''
  for(let side of [-1,1]){
    let loop=path('M0 -9 C56 -38 151 -43 162 -19 Q178 23 161 59 Q134 95 17 20Z',green,9)
      +path('M12 12 C60 9 145 -18 162 47 C153 86 69 50 12 12Z',deep,6)
      +path('M24 13 C54 16 127 21 148 58 C96 60 41 25 24 13',velvet)
      +path('M19 -4 Q91 -43 149 -23 Q105 -29 25 1Z',silk)
      +path('M159 -17 Q172 23 159 50 Q162 12 142 -20Z','#709970')
      +path('M14 4 Q61 -11 109 -3 Q59 -2 14 12Z',velvet)
      +path('M59 40 Q125 77 156 56 Q133 85 59 40',silk)
      +path('M29 -4 Q105 -29 148 -12 Q89 -21 29 -4Z','#87ad7b',0,ink,.69)
      +path('M54 23 Q124 32 148 53 Q97 28 54 23Z','#376354')
      +path('M28 0 Q104 -10 126 -4 Q90 -7 28 7Z','#132b30')
    s+=place(loop,0,0,side*(side>0?1:.97),1,hanging?side*1:side*26)
  }
  s+=path('M-29 -22 Q-28 -38 16 -34 C36 -33 32 4 25 27 Q20 38 -13 32 Q-26 31 -29 -22Z',green,10)
    +path('M-18 -26 Q19 -33 21 -20 Q6 -24 -10 -10 Q-10 15 -18 -26Z',silk)
    +path('M12 -22 C4 3 19 9 3 28 L18 26 Q26 -7 12 -22Z',velvet)
    +path('M-6 28 Q-12 0 -7 -8 Q-1 4 -1 28Z',deep)
    +path('M-18 -26 Q1 -36 18 -25 Q-1 -29 -18 -21 M-14 -14 Q-9 13 -14 15Z','#89a575')
    +path('M6 -11 Q12 11 4 22 Q7 3 6 -11','#101823')
  return s
}

function loose() {
  // A silk strip turns edge-on twice before the end folds back on itself.
  return path('M337 -8 C548 -27 667 -250 883 -265 C1127 -283 1198 -43 1053 64 C945 147 762 52 817 168 C866 269 1077 157 1251 137 C1441 115 1488 340 1267 361 Q1210 362 1219 326 Q1221 296 1295 293 C1445 281 1370 172 1233 210 C1066 260 883 358 778 232 C697 123 842 68 961 69 C1160 61 1078 -245 907 -228 C738 -214 629 44 345 74Z',deep,12)
    +path('M337 -8 C555 -20 698 -269 903 -263 C717 -223 641 20 345 66Z',green,6)
    +path('M358 2 Q531 -3 718 -196 Q499 14 360 15Z',silk)
    +path('M864 -254 C1062 -291 1195 -133 1095 19 C1123 -98 1034 -256 864 -254Z',green)
    +path('M894 -259 C1072 -270 1144 -140 1115 -49 C1126 -181 1009 -250 894 -259Z',silk)
    +path('M779 203 C718 88 866 79 953 78 Q1072 76 1110 -30 C1054 180 752 45 779 203Z',green,6)
    +path('M771 172 C782 298 1048 185 1232 146 Q1368 119 1415 221 C1328 107 1171 253 1003 277 Q793 319 771 172Z',green,6)
    +path('M803 230 Q871 276 1097 189 Q901 272 803 230Z',silk)
    +path('M1410 212 C1448 287 1360 349 1255 355 Q1200 348 1243 317 C1305 286 1419 311 1410 212Z',velvet,8)
    +path('M1238 323 Q1246 304 1331 303 Q1276 311 1238 323Z',green)
    +path('M545 -56 Q771 -258 873 -259 Q806 -240 699 -161 Q737 -196 758 -204Z','#6d9670')
    +path('M923 259 Q1083 249 1222 169 Q1122 247 923 259',silk)
    +path('M1227 337 C1249 290 1392 332 1417 237 Q1411 310 1290 311 Q1250 316 1227 337',green)
}
export function collar(c) {
  const {o,a,roll,sign,sp,cp}=c, bow=o.ribbon==='bow', hang=o.ribbon==='hang'
  const shift=Math.sin(roll*rad)*(-430+157*ss(30,80,Math.abs(roll))), nx=shift-65*c.sy*sign
  const neck=bow?[nx,685]:c.rotate([sign*28*c.sy,(hang?619:537)*cp-40*sp])
  if(bow){
    const lean=-shift*ss(16,87,Math.abs(roll))
    const contour='M'+n(lean-155)+' 68 C-153 311 -152 470 -156 669 C-161 811 -315 874 -473 927 C-326 990 -114 1086 78 1117 Q299 1065 455 931 C240 840 158 789 158 657 Q155 305 '+n(lean+155)+' 68Z'
    const skin=path(contour,'#dcb2aa',10)
      +clip(c.id+'throat',contour,path('M-492 45 L479 45 L232 337 Q54 797 -231 438Z','#835e75')
      +path('M-423 65 L471 67 L224 310 Q55 738 -248 389Z','#5d425f'))
      +path('M-159 717 Q-17 819 164 720 L155 668 Q10 765 -154 670Z','#976a7b')
      +path('M153 519 L157 640 L142 666Z','#f4caba')
    let band=path('M-167 633 Q-46 722 32 721 Q109 705 167 640 L177 731 Q87 796 11 774 Q-112 768 -178 717Z',velvet,10)
      +path('M-162 643 Q-25 745 64 718 Q118 701 165 652 L164 684 C104 760 -61 779 -166 688Z',green)
      +path('M-158 648 Q-78 708 6 723 Q-96 711 -158 648Z M73 721 Q130 695 164 660 Q146 696 73 721Z',silk)
      +path('M-167 700 Q-51 753 11 741 Q-78 767 -167 700Z',deep)
      +path('M-156 658 Q-97 703 -59 710 Q-97 708 -156 658 M164 677 Q141 702 107 716 Q151 709 164 677',silk)
    let tails=''
    for(let s of [-1,1]) tails+=place(path('M2 5 Q42 90 59 248 L81 231 L112 237 Q94 110 24 0Z',green,9)
      +path('M12 11 Q54 120 62 206 Q67 112 27 20Z',velvet)
      +path('M99 223 Q78 115 60 95 Q86 181 99 223Z',silk)
      +path('M81 211 Q73 164 55 115 Q77 142 81 211',velvet),0,0,s,1,s*-2)
    const by=745, bx=25+123*c.sy*sign, show=1-ss(90,113,a)
    const tie=show?place(tails+knot(c,false),bx,by,(1.01-.28*c.sy)*show,.99):''
    return {neck,back:'',body:place(skin+band+tie,nx,0),over:''}
  }
  if(o.ribbon==="joined")return {neck,back:"",body:"",over:""}
  const cap=place(place(path('M-150 321 Q-175 446 -111 506 Q-13 570 119 504 Q153 468 148 318Z','#aa7983',9)
    +oval(0,504,129,38,'#090815')+path('M-131 504 C-121 561 119 557 131 505 C103 548 -103 552 -131 504Z','#792031',3,'#4e1725'),sign*28*c.sy,-40*sp,1,cp*(hang?1.13:1)),0,0,1,1,roll)
  let back='',over=''
  if(hang){
    const strap=path('M-40 1 L-155 -1200 L-155 -15000 L155 -15000 L155 -1200 L39 8Z',green,11)
      +path('M-21 -12 L-55 -1400 L-29 -1400Z M23 -9 L55 -1400 L42 -1400Z',deep)
      +path('M-39 -37 L-73 -1400 L-56 -1400Z M37 -16 L68 -1400 L63 -1400Z',silk)
    let arms=''
    for(let s of [-1,1]) arms+=place(path('M-10 7 Q52 57 155 223 L188 217 Q105 69 19 -8Z',velvet,9)+path('M13 8 Q117 123 157 205 Q89 74 13 8Z',green),0,0,s,1)
    const pull=Math.asin(-Math.sin(roll*rad))/rad
    back=place(strap,...neck,1,1,pull*(1-.46*ss(27,90,Math.abs(pull))))
    over=place(arms,...neck,1,1,roll-180)
    return {neck,back,body:cap+over,over:place(knot(c,true),...neck,1.3,1.27,roll-180)}
  }
  if(o.ribbon==='floor') {
    const s=neck[0]<0?-1:1
    back=place(loose(),neck[0]-s*385,c.ground-382,s*1.1,1)
  }
  return {neck,back,body:cap,over}
}


// Four-eye thread binding. Paper, boards and the thread all use metres.
// The lower book takes the next one on its plane face, without a plaque
// or a knot trapped between them.
import {PI,half,tau,sin,cos,abs,min,max,lerp,col,tint,surface,WHITE} from './base'
import {honed,carved,axle} from './shapedwood'
import {FIBRE,COPPER,CELADON} from './springclay'
import {pair} from './craft'
const navy=0x203454,cream=0xf6e2b5,silk=0xefcb90,ink=0x2c2426
const palettes=[
 [0x913f4c,0x622131,0xffbf92,0xd3776c],[0x24675e,0x173f43,0x93d1a2,0xb7ce90],
 [0x994724,0x592626,0xffcf6c,0xe68d34],[0x3e537d,0x1d334e,0xd9edfb,0x8bb5d3],
 [0x274663,0x172736,0xffce72,0x82c4c2],[0x24515b,0x103239,0xe7c67d,0x76b8aa]
]
// Brush paths for the six vertical title slips. The variable downstroke
// width and the nib at the bottom of each stroke are modelled on the slip.
const strokes={
 春:'2,2 8,1.6|2.5,3.4 7.6,3|.9,4.9 9,4.4|5.3,.1 4,4 2.9,5.5 .5,7.4|6,4.6 7.5,6 9.5,6.8|3.3,6.3 3.6,9.9|3.4,6.4 6.9,6 6.7,9.7|3.5,7.9 6.5,7.6|3.6,9.4 6.7,9.1',
 夏:'1,.9 8.9,.6|5,.9 4.2,2|2.8,2 3,6.1|2.8,2.1 7.5,1.8 7.2,5.8|3.3,3.4 7.1,3.1|3.4,4.5 7,4.2|3,5.7 7.3,5.4|4.3,5.6 3.1,7 1.6,7.9|3.8,6.7 6.9,6.4 5.1,8.2 3.2,9.1 1,9.7|3.1,7 5.6,8.3 9.3,9.3',
 秋:'4,.6 2.6,1.6 .8,2|.6,3.8 4.7,3.2|2.9,1.7 2.8,9.9|2.6,3.8 1.8,5.8 .2,7.5|3.1,4.6 4.5,5.6|4.9,3.4 5.3,5|8.8,2.7 7.2,4.8|6.8,.3 6.4,4.9 5.8,7.1 3.8,9.6|6.5,4.3 7.5,7.3 9.6,9.3',
 冬:'4.3,.1 2.9,2.5 1.6,3.4|3.5,1.6 7.4,1.1 5.2,3.9 3.6,5.2 .4,6.5|2.7,2.7 4.8,4.1 7.5,5.5 9.7,5.9|4,6.1 6.3,7.3|3,8 5,8.5 6.8,9.7',
 分:'3.7,.5 2.2,3 .3,4.6|5.6,.3 7.7,2.9 9.8,4.2|2,4.9 7.6,4.5 7.1,8.4 6.6,9.4 5.2,8.3|4.6,4.9 3.8,7.2 1.6,9.6',
 至:'1,1.3 8.8,.9|4.1,1.2 2,4.5 7.7,3.7|6.3,2.4 8.4,4.8|5.2,4.1 5,8.7|1.9,6.8 8,6.1|.5,9.1 9.5,8.6',
 日:'2.2,.8 2.6,9.4|2.2,1.1 7.7,.7 7.4,9.1|2.4,5 7.1,4.6|2.6,8.8 7.3,8.4',
 月:'2.7,1 2.7,5.7 2.1,7.9 .8,9.7|2.5,1.2 7.9,.8 7.8,9.3 6,8.1|3,3.8 7.1,3.5|2.7,6.2 7.3,5.9',
 风:'2,.9 1.9,5.6 1.4,8.1 .4,9.8|1.9,1.1 7.8,.8 7.5,4.5 7.7,7.6 9,9.3 9.6,7|3.1,3 6.4,7.6|6.3,2.5 5.1,5.1 2.6,7.9',
 云:'2.1,1.6 7.8,1.2|.7,4.6 9.2,4.1|4.6,4.7 1.9,8.8 7.4,7.7|6,6 8.6,9'
}
const names=['春分','夏至','秋分','冬至','日月','风云']
function imprint(b,char,X,Y,Z,r){
 let i=0
 for(const stroke of strokes[char].split('|')){
    const points=stroke.split(' ').map(t=>t.split(',').map(Number))
    const y=Y+.000047*i++
    const p=[points[0],...points,points.at(-1)],k=p.length-1
    const g=surface(1,k,(u,v,_a,j)=>{
       const before=p[max(0,j-1)],after=p[min(k,j+1)],pt=p[j]
       const x=j===0?p[1][0]-p[2][0]:j===k?pt[0]-p[j-2][0]:after[0]-before[0]
       const z=j===0?p[1][1]-p[2][1]:j===k?pt[1]-p[j-2][1]:after[1]-before[1]
       const d=Math.hypot(x,z),q=(j===0?-1:1)/(d||1)
       const nib=j===0||j===k,tip=nib?(j===0?-.24:.34):0
       const m=(u-.5)*(nib?.068:j===k-1?.779:.53+.07*sin(i))
       return [X+r*(pt[0]-5+q*(x*tip+z*m)),y,Z+r*(pt[1]-5+q*(z*tip-x*m))]
    },true)
    b.add(g,ink)
 }
}
function titleSlip(b,k,u,v,H){
 const x=-u*.633,w=min(.055,u*.435),depth=v*.922,z=-.295*v
 honed(b,0x392c22,x,H,z,w+.0042,.00086,depth+.004,.0021,.00021,FIBRE,2)
 honed(b,cream,x,H+.00086,z,w,.00094,depth,.0019,.00022,FIBRE,2)
 const q=H+.00185
 for(const d of pair){
    b.box(0x986442,x+d*(w*.5-.0035),q,z,.00073,.00013,depth-.006)
    b.box(0x986442,x,q,z+d*(depth*.5-.0031),w-.006,.00013,.00073)
 }
 for(let i=0;i<2;i++)imprint(b,names[k][i],x,q+.00008,z+depth*(i*.315-.251),min(w*.072,depth*.0287))
 // Intaglio keeper's seal at the foot of the slip.
 const Z=z+.337*depth
 b.box(0xa43223,x,q+.00011,Z,.017,.00028,.017)
 for(let d of pair){
    b.box(cream,x+d*.0046,q+.00031,Z,.0012,.00018,.0104)
    b.box(cream,x,q+.00031,Z+d*.0049,.0083,.00016,.00113)
 }
 b.box(cream,x,q+.00031,Z,.00119,.00016,.0088)
}
function field(b,k,u,v,H){
 const [cloth,spine,bright,dye]=palettes[k],gold=0xcf9d59
 // A hairline rule and a single small embroidery, leaving the cloth visible.
 for(const d of pair){
    b.box(dye,d*(u-.0216)-.0126,H+.00022,0,.00087,.00049,2*v-.018)
    b.box(dye,-.0126,H+.00022,d*(v-.009),2*u-.0432,.00049,.00084)
 }
 const X=u*.173,Z=v*.244
 if(k===4||k===5){
    const stars=k===4?[[-.13,-.472],[-.214,-.186],[-.054,-.057],[.142,-.187],[.279,.049],[.309,.338],[.455,.549]]:
      [[-.344,-.139],[-.142,-.234],[.129,-.096],[.36,-.161],[.482,-.036],[.391,.18],[.172,.309]]
    const path=stars.map(([x,z])=>[X+x*u,H+.00088,Z+z*v])
    b.tube(gold,path,.00086,18,4,.00064)
    path.forEach(([x,y,z],i)=>b.egg(bright,x,y,z,i%3?.0032:.0045,.00181,i%3?.0032:.0045,0,6))
    return
 }
 const n=k===0?5:k===1?8:k===2?12:6
 for(let i=0;i<n;i++){
    const a=tau*i/n+k*.327,s=sin(a),c=cos(a),length=.036+(.005*cos(3*a)),width=.093/n
    const g=surface(4,5,(t,z)=>{
       const h=sin(PI*z),p=t*2-1,r=.0037+z*length
       const b=(.057+h)*p*width*(.521+.624*z),y=H+.00041+.00135*h*(1-p*p)
       const color=col(spine).lerp(col(dye),.48+.474*z).lerp(col(bright),abs(p)**4*.557+.152*h)
       return [X+s*r+c*b,y,Z+c*r-s*b,t*.027,z*.055,color]
    },true)
    b.add(g,WHITE,FIBRE)
 }
 b.egg(bright,X,H+.00087,Z,.0056,.0021,.0056,0,9)
}
function stitching(b,u,v,H,upper){
 const x=u-.019,t=.00133,n=b.compact?4:6,h=upper?H+.00136:H-.00198
 const pts=[]
 for(const p of [-.817,-.273,.273,.817]){
    const z=v*p
    // Four turnbacks over the fore-edge and the two end stations.
    if(upper){
       b.cyl(0x18151b,x,H+.00029,z,.00306,.00064,.0031,0,9)
       b.ring(0xb57b45,x,H+.00064,z,.00351,.00063,half,0,0,b.compact?8:12,4)
    }
    b.tube(silk,[[x,h-.0026,z],[x+.0031,h,z],[u-.004,h,z],[u-.0002,h-.00054,z],[u+.00127,h-.0042,z],[u+.00128,.008,z],[u,.00187,z],[u-.005,.00175,z]],t,b.compact?8:14,n,t*.925,FIBRE)
    pts.push([x,h,z])
 }
 if(upper){
    b.rod(0xf5d9a3,pts[0],pts[3],t,t,FIBRE,n)
    for(let d of pair){
       b.tube(silk,[[x,h,d*.816*v],[x,h,d*(v-.0054)],[x,h-.00057,d*v],[x,h-.0071,d*(v+.0013)],[x,.006,d*(v+.00132)],[x,.00178,d*(v-.002)]],t,b.compact?9:13,n,t*.826,FIBRE)
    }
 }
}
export function almanac(b,W,D,H,k,upper=true,cut=()=>{}){
 const u=.5*W,v=.5*D,[cloth,indigo]=palettes[k],h=.00338,n=b.compact?5:10
 const X=u-.0038,Z=v-.0025
 const layers=[[h,0,0,0,ink],[h,X-.002,Z-.002,.0014,0x855534]]
 for(let i=0;i<n;i++){
    const L=(H-h*2)/n,y=h+i*L
    const edge=sin(i*11+k)*.00041,stain=cos(i*21+k)*.0004
    const c=tint(0xf3d9a9,(.873+.127*sin(PI*i/n))*(.977+.031*cos(11*i+k)))
    layers.push([y+L*.091,X-.00131+edge,Z-.00084+stain,.0027,0xbb885a],
      [y+L*.398,X+edge,Z+stain,.0027,c],
      [y+L*.753,X-.0002+edge,Z-.00019+stain,.0027,c])
 }
 layers.push([H-h,X-.001,Z-.001,.0019,0xb8885c],[H-h,0,0,0,0xb8885c])
 carved(b,layers,FIBRE,b.compact?1:2)
 for(let y of [0,H-h])honed(b,cloth,0,y,0,W,h,D,.004,.00105,FIBRE,b.compact?1:3)
 // Dye the spine in the same cloth. End guards meet the silk tape under the top boards.
 honed(b,indigo,u-.00287,h,0,.00552,H-h*2,D-.00166,.002,.00089,FIBRE,2)
 for(let d of pair)honed(b,0xa76837,u-.0082,h,d*(v-.00736),.015,.993*(H-h*2),.0144,.0029,.00113,FIBRE,2)
 cut()
 stitching(b,u,v,H,upper)
 if(upper){field(b,k,u,v,H);titleSlip(b,k,u,v,H)}
}

// A lacquered axle, the folded paper and two facing silk cuffs. The
// exposed ends are helical rather than a decal or a stack of discs.
function rolledEdge(b,d,h,r){
 const bands=b.compact?5.19:8.19,N=b.compact?81:217
 const g=surface(N,2,(u,v)=>{
    const t=tau*bands*u+.97,q=r*(.398+.548*u)+(v-.5)*.00246
    const c=v===.5?0xa87145:v===0?0xc59157:0xffedc3
    return [d*(h+.00026+.00047*sin(v*PI)),-sin(t)*q,cos(t)*q,u,v,c]
 },d===1)
 b.add(g,WHITE,FIBRE)
}
function sash(b,r,k,dark,red){
 const f=.036,n=b.compact?32:56,t0=.814
 axle(b,[[-f,r-.0037,dark],[-f,r-.0013,red],[-f+.001,r,0xffd191],[-f+.0029,r,0xaa612e],
        [-f+.0041,r,dark],[-f+.0053,r,red],[f-.0053,r,red],[f-.0041,r,dark],[f-.0029,r,0xaa612e],
        [f-.001,r,0xffd191],[f,r-.0013,red],[f,r-.0037,dark]],n,FIBRE,'x')
 // The knot is at the upper front, not at the bottom of the scroll.
 const path=(x,a,h=0)=>[x,(r+h)*cos(t0+a),(r+h)*sin(t0+a)]
 for(let d of pair){
   b.tube(0xffd184,[path(.012*d,0,.0031),path(.021*d,-.087,.0042),path(.0178*d,-.231,.0022),path(.009*d,-.31,.002),path(0,-.273,.002),
      path(-d*.014,-.159,.002),path(-d*.015,.003,.0032),path(-d*.011,.113,.0031),path(-d*.0012,.25,.0037)],.00192,b.compact?12:22,b.compact?4:6,.00138,FIBRE)
   b.tube(dark,[path(d*.006,.126,.002),path(.016*d,.3,.0024),path(.033*d,.451,.0022),path(.068*d,.64,.0033),path(.107*d,.72,.002)],.00324,b.compact?8:14,5,.00196,FIBRE)
 }
 const origin=path(0,0,.0052)
 b.frame(...origin,0,()=>{
    axle(b,[[-.023,0,0xb97634],[-.023,.00482,0xb97634],[-.021,.0064,silk],[-.017,.0069,0x4f8179],
       [-.014,.0052,0x255c5d],[.014,.0052,0x699b8a],[.017,.0069,0x7aa8a8],[.021,.0064,silk],
       [.023,.00482,0xb97634],[.023,0,0xb97634]],b.compact?9:16,CELADON,'x')
 })
 for(let i=-1;i<=1;i++)b.tube(cream,[path(i*.003,-.147,.0042),path(i*.003,-.063,.009),path(i*.003,0,.0116),path(i*.003,.081,.0084),path(i*.003,.108,.0031)],.00154,b.compact?5:9,5,.00154,FIBRE)
 // Embroidered lozenges inlaid along the top half of the sash.
 for(let j=-3;j<=2;j++){
    if(j===0)continue
    const angle=.567*j
    b.add(surface(2,4,(u,v)=>{
       const p=(2*u-1)*(.001+.016*sin(v*PI))
       return [...path(p,angle+(v-.5)*.288,.00036+.00065*sin(u*PI)),u,v,u===.5?0xc98848:0xeab673]
    },true),WHITE,FIBRE)
 }
}
export function edict(b,L,R,k,cut=()=>{}){
 const h=L*.5,n=b.compact?24:40,q=R-.00374,c=k===4?0x206064:0x813331
 axle(b,[[-h,0,0xb5825b],[-h,q-.0017,0xe3c294],[-h+.001,q,0xb28559],
    [-h+.006,q,cream],[0,q,0xf3e1bd],[h-.006,q,cream],[h-.001,q,0xb28559],
    [h,q-.0017,0xe3c294],[h,0,0xb5825b]],n,FIBRE,'x')
 for(const d of pair){
    rolledEdge(b,d,h,q)
    const side=(rows,k,n)=>axle(b,(d===1?rows:rows.slice().reverse()).map(([s,w,color])=>[d*(h+s),w,color]),n,k,'x')
    side([[-.044,q-.0004,0x7e4625],[-.043,R-.00064,0xce9e5d],[-.042,R,0xefd192],
       [-.04,R,0xb8763d],[-.038,R,navy],[-.009,R,c],[-.006,R,0xe6b167],[-.003,R,0x744529],[-.0006,R-.001,0xffdc92],[0,q-.00017,0x774832]],FIBRE,n)
    side([[-.003,0,0x382229],[-.003,.0192,0x7a482c],[.0015,.0232,0x7f522d],[.003,.027,0xc68b3f],[.006,.028,0xf5d591],
      [.008,.026,0xdca15b],[.009,.021,0x694632],[.013,.017,0x7c5e42],[.021,.016,0x4d272a],
      [.026,.019,0xc58444],[.028,.022,0x9f6235],[.031,.022,0xfae1ae],[.032,.019,0x855428],[.032,0,0x855428]],COPPER,b.compact?14:26)
    side([[.032,.0142,0x255a5f],[.034,.0169,0x317775],[.043,.0167,0x78aba1],
       [.047,.014,0xa8cfb3],[.049,.0119,0x5a9a8d],[.05,0,0x2a6763]],CELADON,b.compact?14:26)
 }
 cut()
 sash(b,R,k,0x6f2722,k===4?0x922728:0x294c57)
}

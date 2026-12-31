// Folded, fissured azurite cliffs. The shoulder of each formation follows
// the drawn summit, with a different rake at the foot of the rock. Seeded
// ledges grow pines on actual vertices, not in a ring around the hill.
import {T,PI,tau,half,sin,cos,hypot,sqrt,abs,min,max,pow,smooth,lerp,clamp,rng,col,tint,vec,group,mesh,Batch,surface,WOOD,STONE,LEAF,PINE,BARK,WHITE} from './base'
import {weld} from './craft'
import {grass} from './nature'

const dye=[0x1b4059,0x265970,0x468684,0x70a583,0x94b86b]
const layers=[
 [[0,.64],[.097,.867],[.249,.934],[.408,.93],[.483,.834],[.521,.748],[.557,.73],[.654,.716],
 [.679,.648],[.743,.619],[.818,.579],[.847,.537],[.849,.438],[.931,.387],[.977,.321],[.989,.284],[1,.101],[1,0]],
 [[0,.74],[.142,.911],[.311,.992],[.399,.927],[.476,.942],[.513,.865],[.538,.74],[.661,.74],[.748,.652],
  [.83,.638],[.859,.549],[.972,.508],[.986,.46],[.991,.325],[1,.099],[1,0]],
 [[0,.72],[.116,.926],[.213,.961],[.335,.93],[.492,.806],[.55,.74],[.646,.573],[.711,.563],
  [.767,.56],[.871,.521],[.893,.431],[.93,.409],[.986,.347],[.994,.277],[1,.133],[1,0]]
]
const micro=[[0,.77],[.229,1.018],[.515,.942],[.851,.793],[.962,.59],[.992,.339],[1,0]]
export function jadeSpire(b,x,z,low,high,R,D,seed,N=13,small=false,brown=false){
   const random=rng(seed)
   const type=seed%3,profile=small?micro:layers[type],h=high-low
   const drift=random(-.397,.467)*R,tilt=random(-.319,.211)*D
   const twist=random(-.662,.872),yaw=random(.161,tau),tooth=random(.871,1.18)
   const mask=Array.from({length:N},(_,j)=>{
     const p=j*tau/N+yaw
     const split=(j%4===0||j%7===1)
     return [p+random(-.41,.32)*tau/N,random(.823,1.13)*(split?.873:1),split?random(.474,.717):random(.817,1.073),random(-.091,.066)]
   })
   const foot=col(small?(brown?0x79655a:0x405351):0x2e4451)
   const sky=col(small?(brown?0xb09169:0x77917b):[0x508d85,0x507d8b,0x2a848a][type])
   const moss=col(small?(brown?0xb6a572:0x8d9b61):0xa8ba67)
   let seam=[],M=profile.length-1
   const g=surface(N,M,(u,v,i,j)=>{
       if(i===N)return seam[j]
       const [a,k,hue,sk]=mask[i],[height,r]=profile[j]
       const axis=a+twist*height*.551
       const m=pow(r,tooth)*k*(.971+.052*sin(i*3.747+v*6.17)+random(-.036,.036))
       const strand=max(0,1-height),f=sin(height*PI)
       const X=x+sin(axis)*m*R+strand*drift+f*.099*R
       const Z=z+cos(axis)*m*D+strand*tilt
       const Y=height+sk*(.031+f*.487)*min(1,r*4)+.016*r*cos(2*a)+f*random(-.009,.009)
       const c=foot.clone().lerp(sky,smooth(Y,.17,.971))
       const plane=j>1&&height-profile[j-1][0]<.042&&profile[j-1][1]-r>.052
       if(plane||height>.967)c.lerp(moss,(.391+.494*cos(axis))*.412+.323)
       if(j>=M-1)c.lerp(moss,.779)
       c.multiplyScalar(hue*(.819+.207*height)*random(.889,1.159)*(plane?1.214:1))
       const pt=[X,low+h*Y,Z,u,v,c]
       if(!i)seam.push(pt)
       return pt
   })
   b.add(weld(g,N),WHITE)
   return g
}
export function paintedPine(b,t,x,y,z,H,seed,rich=false){
 const random=rng(seed),yaw=random(0,tau),c=cos(yaw),s=sin(yaw),lean=random(.129,.347)
 const at=(u,v,d=0)=>[x+H*(u*c+d*s),y+H*v,z+H*(d*c-u*s)]
 const pts=[at(0,-.076),at(-.026,.116),at(lean*.191,.208,.026),at(lean*.677,.324),
     at(lean*.861,.389,-.02),at(lean*.62,.535),at(lean*.648,.659),at(lean*1.21,.829),at(lean*.947,.921)]
 const radix=[.093,.065,.052,.04,.038,.031,.029,.016,.009]
 const n=rich?9:6
 const main=surface(n,pts.length-1,(u,v,i,j)=>{
    const [X,Y,Z]=pts[j],a=tau*u,r=H*radix[j]*(.913+.134*cos(3*a+v))
    return [X+sin(a)*r,Y,Z+cos(a)*r,u,v,tint(0xb49071,(.741+.214*sin(3*a))) ]
 })
 b.add(weld(main,n),WHITE,BARK)
 if(rich){
    for(let k=0;k<4;k++){
       const a=k*1.571
       b.tube(0x674128,[at(0,.136),at(.066*cos(a),.043,.076*sin(a)),at(.157*cos(a),-.016,.168*sin(a))],.027*H,5,5,H*.003,BARK)
    }
 }
 const needles=[0x328265,0x5c9357,0x7bb767,0x35775b]
 for(let k=0;k<7;k++){
    const [A,B,C]=pts[2+k],rot=yaw+k*2.399+random(-.377,.377)
    const reach=H*(.101+.33*(1-k/7))*random(.811,1.267)
    const fork=(v,y)=>[A+cos(rot)*reach*v,B+H*y,C+sin(rot)*reach*v]
    const dest=fork(1,k===6?.012:random(.026,.143)),bend=fork(.369,.016-.078*(1-k/7))
    b.rod(0x674733,[A,B,C],bend,.021*H,.015*H,WOOD,5)
    b.rod(0x74553e,bend,dest,.017*H,.005*H,WOOD,5)
    const width=H*random(.283,.548)*(1-.029*k)
    const hue=col(needles[k%4]).lerp(col(0xacc985),k*.047)
    const [xx,yy,zz]=dest
    for(let i=0;i<(rich?5:3);i++){
       const a=rot+i*2.031,gain=.631+random(.131,.622)
       const g=surface(rich?6:4,rich?3:2,(u,v)=>{
           const r=width*gain*(u-.5),d=width*(v-.277)
           const h=H*(.012+.077*sin(PI*u))*sin(PI*v*.85)+.047*H*v
           return [xx+r*cos(a)-d*sin(a)*.553,yy+d*(.13+i*.094)+h,zz+r*sin(a)+d*cos(a)*.553,u,v,hue.clone().multiplyScalar(.926+.604*v-.054*i)]
       })
       t.add(g,WHITE,LEAF)
    }
    if(rich){
       for(let j=0;j<3;j++){
          let a=j*tau/3
          b.rod(0x634335,bend,[xx+width*.2*sin(a),yy+.032*H,zz+width*.2*cos(a)],.009*H,.002*H,WOOD,4)
       }
    }
 }
}
export function paintRocks(w,field,stone){
 const {hill,share}=field
 const rock=new Batch(),bark=new Batch(),leaf=new Batch()
 const random=rng(77773+(Math.abs(hill.grain)*82314|0))
 const ranges=[]
 const low=.461
 for(let k=0;k<3;k++){
   for(let x=-15.119+random(0,.89);x<15.136;x+=random(.965,2.142)){
     const a=hill.top(x),Z=a+(k===0?random(.153,1.16):k===1?random(1.564,2.81):random(2.86,4.071))
     if(abs(x)<2.09&&k>0||abs(x)<.68||k===2&&abs(x)<3.78)continue
     const r=random(.657,1.632)*(k===2?.722:1),D=random(.716,1.424)
     const Y=hill.at(x,a),h=min(Y+random(-.364,.547),hill.at(x,Z)+random(.626,1.616)+.21*(Y-2))
     if(h<1.056)continue
     const seed=456727+ranges.length*31
     jadeSpire(rock,x,Z,low,h,r,D,seed,w.compact?11:17)
     ranges.push({x,z:Z,h,r})
     if(random()>.499&&r>.707){
       const H=clamp(random(.692,2.016)*(h/7)**.21,.581,2.14)
       paintedPine(bark,leaf,x,h-.034,Z,H,seed+11,H>1.632&&!w.compact)
     }
   }
 }
 // Shrubs and rocks at the foot alternate bare gaps and dense clumps.
 for(let i=0;i<39;i++){
    const x=random(-16.16,16.16),z=random(-4.322,-2.638)
    if(abs(x)<2.114||hill.at(x,z)>2.776)continue
    const s=random(.297,.751),Y=hill.at(x,z)
    jadeSpire(rock,x,z,max(.113,Y-s),Y+s*random(.557,1.738),s,s*.763,i*73+16,8,true)
    for(let k=0;k<3;k++){
       const a=x+random(-.948,.948),c=z+random(.47,1.86),y=hill.at(a,c)
       if(y>.641)grass(leaf,a,y-.041,c,random(.352,.699),k+i*71)
    }
 }
 const seq=[[rock,stone,2,'石青 · 山骨'],[bark,w.pal.arch,1,'石青 · 苍干'],[leaf,w.pal.leaf,0,'石青 · 松针']]
 for(let [source,mat,physical,name] of seq){
    if(!source.i.length)continue
    const o=source.draw(null,mat)
    o.name=name
    share(o,physical)
    source.release()
 }
 field.ranges=ranges
}

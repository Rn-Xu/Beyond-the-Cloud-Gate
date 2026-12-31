// A trained, double-trunk peach. Each twig ends in a live bud. Petals
// unfurl around their own calyx, leaving the branches and soil stationary.
import {T,Batch,WHITE,WOOD,BARK,group,mesh,lit,vec,col,tint,PI,half,tau,sin,cos,sqrt,min,max,abs,lerp,smooth,clamp,rng,surface} from './base'
import {pair,teal,bronze,gilt,wire,malachite,turn,leafRelief,flourish,jewel,lotusBoss} from './craft'
import {sweep,ramp,pa} from './carving'
const bark=0x502519,bole=0x311922,glaze=0x0c4a56,stem=0x774227
export const cultivars=[
 {zh:'绯霞',en:'Blush',base:0xab1940,mid:0xfa5262,rim:0xffbaa4,dot:0xff6969},
 {zh:'霜月',en:'Frost',base:0x209b88,mid:0x9de9db,rim:0xfff9db,dot:0xa1ffe6},
 {zh:'流金',en:'Honey',base:0xd64515,mid:0xff9324,rim:0xffdf75,dot:0xffcc46}
]
function bowl(b){
 for(let d of pair){
    for(let s of pair){
       const k=d*.387,z=s*.114
       b.box(bark,k,.023,z,.102,.034,.068,0,0,0,d*.17)
       b.box(bronze,k,.009,z,.119,.012,.075)
       b.box(bole,k,.049,z,.081,.022,.058)
    }
    b.box(0x9f4221,d*.386,.06,0,.117,.028,.319,WOOD)
 }
 b.box(bole,0,.071,0,.932,.024,.347,WOOD)
 b.box(wire,0,.087,0,.95,.006,.358)
 b.box(glaze,0,.098,0,.943,.018,.352)
 const X=[.43,.455,.44,.441,.503,.534,.541,.546,.551,.549,.533,.507,.5,.493]
 const Z=[.135,.149,.133,.133,.181,.215,.233,.241,.24,.237,.224,.207,.204,.19]
 const Y=[.106,.119,.134,.143,.173,.229,.246,.251,.266,.272,.276,.27,.251,.198]
 const H=[glaze,gilt,bronze,teal,glaze,0x167488,glaze,gilt,bronze,wire,0xae733e,glaze,glaze,bole]
 const sign=a=>Math.sign(a)*abs(a)**.69
 b.add(surface(80,X.length-1,(u,v,i,j)=>{
    const a=u*tau
    return [X[j]*sign(sin(a)),Y[j],Z[j]*sign(cos(a)),u,v,tint(H[j],.87+.145*sin(a*12))]
 }),WHITE)
 for(let d of pair)b.frame(0,0,0,d===1?0:PI,()=>{
   for(let m of pair){
      const planar=(u,v,h)=>{
         const x=.092+u*.391,y=.194+.116*v
         const t=clamp((y-.173)/.073)
         return [m*x,y,h+(.181+.052*t)*max(.001,1-(x/(.504+t*.038))**2.91)**.345+.004]
      }
      flourish(b,planar,.006)
      for(let i=0;i<4;i++){
         const x=.118+i*.165
         leafRelief(b,planar,[x,-.107],[x+.15,.212],.054,[gilt,bronze,wire],.043,6,.006)
      }
   }
   lotusBoss(b,0,.203,.226,.068,0,10)
 })
 b.egg(0x38241e,0,.222,0,.509,.054,.211,0,35)
 const random=rng(13357)
 for(let n=0;n<98;n++){
    const a=n*2.412,R=sqrt(random(.01,1)),r=random(.021,.061)*(1.22-.412*R)
    b.egg(tint(n%8?0x63722d:0x627674,random(.4,1.34)),.448*R*sin(a),.268-.014*R,.167*R*cos(a),r,r*.558,r*.759,0,7)
 }
 // A pierced scholar's stone with a seam of pale quartz.
 for(let i=0;i<4;i++){
    const point=(t,r)=>[.289+.077*cos(t)*r+.018*sin(t*2.121),.371+.091*sin(t)*r+.021*sin(3*t),.006+.056*cos(5*t+i*.47)]
    let P=Array.from({length:10},(_,k)=>point(k*tau/9,.99+i*.037))
    sweep(b,P,[.03,.023,.038,.025,.027,.061,.053,.021,.04],(v,x,y)=>tint(i%2?0x728486:0x506161,.81+.367*x+.099*y+.143*sin(v*49)),.54,8,23,[0,0,1])
 }
 for(let k=0;k<5;k++){
    b.egg(k%2?0x324647:0x596b66,.286+k*.028,.313,.064,.056-k*.006,.087-k*.013,.056,0,7,0,0,-.126*k)
 }
}
// A reusable, dished five-petal blossom. The S fold, the pair of
// overlapping arcs at each tip and the warm centre are geometric detail.
export function floret(b,center,R,normal,roll,k=0,full=true){
 const axis=vec(...normal).normalize(),side=vec(0,1,0).cross(axis).normalize()
 if(side.lengthSq()<.3)side.set(1,0,0)
 const up=axis.clone().cross(side),q=vec(),a0=vec(...center)
 const {base,mid,rim}=cultivars[k]
 const L=ramp([base,mid,rim])
 const at=(a,r,z,h=0)=>q.copy(a0).addScaledVector(axis,z*R).addScaledVector(side,(r*cos(a)-h*sin(a))*R).addScaledVector(up,(r*sin(a)+h*cos(a))*R).toArray()
 for(let i=0;i<5;i++){
    const phi=i*tau/5+roll
    b.add(surface(full?4:2,full?4:3,(u,v)=>{
       const s=u*2-1,d=sin(v*PI*.85)**.718
       const drift=sin(v*2.913)*.081
       const h=s*d*.468
       const r=.033+v*(1-.142*s*s-.047*cos(s*5.864))
       const z=.298*v+.128*d*s*s+.087*s+.072*sin(v*4.221+i*6.213)-.061*sin(v*PI)
       return [...at(phi,r,z,h+drift),u,v,L(v,.863+.118*cos(i*5.814)+.16*abs(s))]
    },true),WHITE)
 }
 b.egg(0xffb13a,...at(0,0,.189),R*.253,R*.23,R*.216,0,6)
 if(full)for(let j=0;j<7;j++){
    const a=roll+j*tau/7
    const c=at(a,.31,.38+.12*cos(3*a))
    b.rod(wire,at(a,.063,.15),c,R*.018,R*.024,0,4)
    b.egg(0xffe39b,...c,.061*R,.065*R,.052*R,0,4)
 }
}
function arbor(wood,blossoms){
 const random=rng(16083),limbs=[],face=[0,0,1]
 function branch(P,W,story=false){
    const path=new T.CatmullRomCurve3(P.map(q=>vec(...q)),false,'catmullrom',.49)
    const n=story?21:8,L=P.length*4
    const stripe=random(0,tau)
    const paint=(v,c,s,j,i)=>{
       const h=sin(5*tau*i/n+v*7.836+stripe)+.58*sin(tau*i*3/n-v*14.63)
       return tint(story?0x723e2b:stem,.875+.226*c+.184*s+.219*h-.338*(1-v))
    }
    sweep(wood,P,W,paint,.846,n,L,face,0,1.196)
    if(story){
       // Split, interleaved bark ridges. Follow the tangents of the
       // trained trunk all the way around each bend.
       const axis=vec()
       function point(v,a,h=1){
          const tangent=path.getTangent(v)
          const ex=axis.set(...face)
          ex.addScaledVector(tangent,-tangent.z).normalize()
          const ey=tangent.clone().cross(ex),r=max(.004,pa(W,v))*h
          return path.getPoint(v).addScaledVector(ex,r*cos(a)).addScaledVector(ey,r*.849*sin(a)).toArray()
       }
       for(let i=0;i<16;i++){
          let f=random(.001,.577),g=min(.987,f+random(.171,.661))
          const a0=tau*i/16
          const P=Array.from({length:10},(_,j)=>{
             const v=lerp(f,g,j/9)
             return point(v,a0+.197*sin(17*v+i)+.053*sin(27*v+i),.993)
          })
          wood.tube(i%3?0x653327:0x9a5931,P,pa(W,f)*.087,13,5,.001)
       }
       for(let i=0;i<8;i++){
          const t=random(.043,.738),a=random(-1.623,1.41),k=pa(W,t)*random(.107,.189)
          wood.egg(i%2?0xa29d5f:0x757739,...point(t,a,1.008),k,k*.931,k*.547,0,6)
       }
    }
    return path
 }
 // Buttress roots hug the stones at different heights.
 for(let i=0;i<10;i++){
    const a=i*tau*.1,x=sin(a),z=cos(a)
    branch([[-.176,.404,.006],[-.162+x*.091,.353,z*.064],[-.159+x*.152,.294,z*.102],[-.184+x*.225,.272,z*.146]], [.035,.051,.023,.005])
 }
 const stem0=branch([[-.169,.251,.012],[-.194,.461,-.013],[-.052,.547,.019],[.072,.676,.006],[.018,.756,-.062],[-.187,.844,-.032],[-.121,.998,.025],[.081,1.046,-.008],[.127,1.126,-.069],[.092,1.198,-.054],[.299,1.304,-.027],[.364,1.435,-.071]], [.142,.099,.086,.064,.061,.051,.047,.039,.03,.028,.019,.005],true)
 const plan=[
   [.243,[[.222,.691,.036],[.304,.827,.068],[.484,.836,.016],[.624,.922,-.073],[.834,.908,-.036],[.941,1.057,.011]],.053],
   [.289,[[.184,.743,-.127],[.213,.84,-.163],[.308,.947,-.124],[.388,1.061,-.106]],.023],
   [.427,[[-.305,.812,-.046],[-.383,.746,-.099],[-.551,.796,-.039],[-.656,.748,.029],[-.836,.835,.013]],.041],
   [.526,[[-.293,1.008,.065],[-.451,1.178,.011],[-.582,1.191,-.072],[-.624,1.272,-.086],[-.796,1.279,-.049]],.042],
   [.67,[[.244,1.125,.015],[.405,1.213,.003],[.584,1.194,.046],[.699,1.279,.063]],.028],
   [.712,[[-.104,1.221,.076],[-.16,1.374,.023],[-.304,1.478,.058],[-.442,1.488,.048]],.032],
   [.829,[[.147,1.38,.077],[.217,1.452,.098],[.098,1.571,.051]],.02]
 ]
 for(let [t,arr,w] of plan){
    const path=branch([stem0.getPoint(t).toArray(),...arr],[w,w*.774,w*.47,w*.297,.004],w>.027)
    limbs.push(path)
 }
 const flowers=new Batch(),leaves=new Batch(),all=[]
 function bud(where,F=.8,detail=false){
    const [x,y,z]=where,scale=random(.034,.061)*F
    const normal=[random(-.719,.719),random(-.32,.953),random(.53,1.367)]
    let type=0
    const sp=flowers.a.length,sl=leaves.a.length
    if(random()<.211){
       flowers.egg(0xe8455c,x,y,z,scale*.396,scale*.485,scale*.419,0,7)
    }else floret(flowers,where,scale,normal,random(0,tau),type,detail)
    const n=random()<.54?2:1
    for(let j=0;j<n;j++){
       let a=random(0,tau)
       const d=sin(a),c=cos(a),v=random(-.045,.035),q=random(.051,.111)
       const map=(u,f,h)=>[x+f*c*q-d*u,y+f*d*q+c*u,z+v*f+h-.024*sin(PI*f)]
       leafRelief(leaves,map,[0,0],[0,1],.021,[0x75ae57,0x216c54,0xbcc760],.006,6,.006)
    }
    all.push({x,y,z,p:sp,e:flowers.a.length,l:sl,u:leaves.a.length,t:(y-.4)*.47+random(-.142,.219)})
 }
 for(let [idx,path] of limbs.entries()){
    for(let j=0;j<8;j++){
       const t=(j+1)*.125
       const p=path.getPoint(t)
       const d=Math.sign(p.x)||1,r=j%2?1:-1
       const tip=p.clone().add(vec(d*random(.019,.138),random(.011,.132),r*random(.048,.109)))
       tip.y=min(1.602,tip.y)
       const middle=p.clone().lerp(tip,.546).add(vec(random(-.03,.031),random(-.034,.03),random(-.027,.029)))
       const sprig=branch([p.toArray(),middle.toArray(),tip.toArray()],[.011,.007,.002])
       bud(tip.toArray(),1.068,j%4===1&&tip.z>-.051)
       bud(sprig.getPoint(random(.193,.673)).toArray(),.863)
       if(j%3===0)bud(p.toArray(),.781)
    }
 }
 blossoms.push({flowers,leaves,all})
}
export function trainedTree(w){
 const b=new Batch(),out=[]
 bowl(b);arbor(b,out)
 const {flowers,leaves,all}=out[0]
 const wood=b.geo(),petals=flowers.geo(),foliage=leaves.geo()
 const orig=petals.attributes.color.array.slice()
 const primaries=cultivars.map(obj=>[obj.base,obj.mid,obj.rim].map(q=>col(q)))
 const colours=primaries.map((set,idx)=>{
   const a=orig.slice()
   if(idx)for(let j=0;j<a.length;j+=3){
      if(a[j+2]<a[j+1]*.603||a[j]<a[j+1])continue
      const g=clamp((a[j+1]-.012)*2.37),h=sqrt(g),s=set[0].clone().lerp(set[1],min(1,h*1.77)).lerp(set[2],g)
      a[j]=s.r;a[j+1]=s.g;a[j+2]=s.b
   }
   return a
 })
 function sprout(geo,l){
    const a=geo.attributes.position,base=a.array.slice()
    a.setUsage(T.DynamicDrawUsage)
    return (growth)=>{
      for(const m of all){
         const k=.003+.997*smooth(growth,m.t+(l?0:.062),m.t+(l?.221:.29))
         const start=l?m.l:m.p,end=l?m.u:m.e
         for(let j=start;j<end;j+=3){
            a.array[j]=lerp(m.x,base[j],k)
            a.array[j+1]=lerp(m.y,base[j+1],k)
            a.array[j+2]=lerp(m.z,base[j+2],k)
         }
      }
      a.needsUpdate=true
    }
 }
 const bloom=sprout(petals,false),leaf=sprout(foliage,true)
 let variety=-1,size=-1
 function pose(growth,k=0){
    growth=clamp(growth,0,1.19)
    if(growth!==size){bloom(growth);leaf(growth+.186);size=growth}
    if(k!==variety){
        variety=k
        petals.attributes.color.array.set(colours[k])
        petals.attributes.color.needsUpdate=true
    }
 }
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,specular:0x190c0c,shininess:21})
 function plant(p){
    const root=group(p)
    mesh(root,wood,w.pal.arch);mesh(root,petals,m);mesh(root,foliage,m)
    return root
 }
 return {plant,pose,all,parts:[wood,petals,foliage]}
}

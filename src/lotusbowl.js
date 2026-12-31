// Flower and evening shape are the same mesh. Concentric whorls open
// from one receptacle rather than a pile of intersecting planar fans.
import {T,PI,tau,abs,min,max,sqrt,pow,smooth,clamp,sin,cos,vec,col,WHITE,Batch,surface} from './base'
import {weld} from './craft'
import {pa,ramp} from './carving'
import {lotusHeart} from './lotusheart'
const chart=[
 [0xfef2d9,0xf594a4,0xb62c64],
 [0xffefc4,0xffceb5,0xe15063],
 [0xf6f6d9,0xffeee1,0xef7e93],
 [0xffecdf,0xdf859d,0x9c2d66]
]
const whorls=[
 // tepals, base, outer radius, toe height and rise at the free end
 [7,.068,.721,.091,.058],
 [11,.084,1.007,.137,.169],
 [10,.092,.887,.159,.388],
 [9,.096,.717,.184,.524],
 [8,.095,.521,.211,.613],
 [7,.095,.337,.249,.581]
]
export function lotusTepal(kind,row,k,u,t){
 const [n,hub,outer,heel,rise]=whorls[row]
 const seed=k*1.713+row*4.677+kind*3.229,lip=sin(PI*t),a=u*2-1
 const w=.294*(1-t)+.899*pow(max(.000391,lip),.726)+.0121
 const width=min(.986,w)
 const angle=tau*(k/n+.068*row+.167*kind)+.117*t+.037*t*t+PI/n*a*width
 const r=hub+(outer-hub)*(1+.033*sin(seed))*t
 const bow=(row?.071:.018)*sin(PI*t)*(1-.428*t)
 const x=.043*t*t*cos(seed)+.026*sin(PI*t)*sin(seed)
 const curled=(.007+.041*row/5)*t**6
 const h=heel+rise*t*(1+.052*sin(seed))-(row<5?.063:.044)*lip+(row?.022:.008)*t*t*cos(seed)
   +bow*pow(abs(a),1.617)+.0041*cos(a*PI*3)*lip+curled+x*.21
 // The lower parts splay earlier, leaving an unobstructed pollen cup.
 // Apply the same continuous flare to every whorl and retain the less
 // open, white tipped variety. Lateral growth has a positive derivative.
 const spread=[.236,.211,.173,.254][kind]
 const R=r+spread*(h-.134)
 const H=h-(.219+.042*sin(kind*4.98))*(h-.138)
 return [R*sin(angle),H,R*cos(angle)]
}
function lotusFace(kind,row,k,u,t){
 const [root,veil,tip]=chart[kind].map(col)
 const edge=abs(u*2-1),blush=smooth(t,.16,1)
 const k0=.042*cos(18*u+7*k)+.057*sin(9*u+3.18*k)+.029*sin(8*t+k)
 if(!row)return col(0x50643f).lerp(col(0xa6a14f),t).lerp(tip,.477*smooth(t,.445,.986))
 const C=col(0xe9a039).lerp(root,smooth(t,.003,.33))
 const light=.616+.326*smooth(t,.064,.636)+.049*row
 C.lerp(veil,clamp(blush*(1.333-.096*row)-.247*edge+k0))
 C.lerp(tip,clamp(smooth(t,.68,1)*(.544+.156*sin(u*8+k))+.137*edge*t))
 C.lerp(root,.113*pow(edge,3.6))
 return C.multiplyScalar(light*(.894+.096*edge+.049*sin(1.462*k)))
}
function fold(g,heart){
 const pos=g.attributes.position,tags=g.attributes.atlas,n=pos.count
 const target=g.clone(),m=target.attributes.position,p=vec()
 for(let i=0;i<n;i++){
    if(tags.getX(i)!==6)continue
    p.fromBufferAttribute(pos,i)
    const r=Math.hypot(p.x,p.z)
    const radial=max(0,r-.144)
    // Continuous positive radial derivative, with the central pod and
    // stamens left standing. The inner faces cannot fold through them.
    const h=smooth(p.y,.236,.862)
    const radius=r-.626*radial-.083*h*smooth(r,.216,.732)
    const s=radius/max(.001,r)
    m.setXYZ(i,p.x*s,p.y+.716*radial+.163*smooth(p.y,.347,.761),p.z*s)
 }
 // Both endpoints belong to the same filament. Keep its pollen tip
 // attached while the whole crown follows the closing inner petals.
 for(const [j,profile] of heart.work)m.array.set(profile,j)
 target.computeVertexNormals()
 g.morphAttributes.position=[m];g.morphAttributes.normal=[target.attributes.normal]
 g.morphTargetsRelative=false
 g.computeBoundingSphere()
 target.dispose()
}
export function lotusBowl(kind,q=0){
 const b=new Batch(),parts=[]
 for(let row=0;row<whorls.length;row++){
    const n=whorls[row][0]
    for(let k=0;k<n;k++){
       const start=b.faces
       const M=q===2?4:q?7:15,N=q===2?7:q?9:17
       const at=(u,t)=>lotusTepal(kind,row,k,u,t)
       b.add(surface(M,N,(u,t)=>[...at(u,t),u,t,lotusFace(kind,row,k,u,t)],true),WHITE,6)
       if(__DEBUG__)parts.push({row,k,start,end:b.faces})
       if(!q&&row){
          for(let side of [-1,1]){
             const edge=Array.from({length:13},(_,i)=>at(side<0?.006:.994,.081+.913*i/12))
             b.tube(lotusFace(kind,row,k,.182,.739),edge,.00181,15,4,.00081,6)
          }
       }
    }
 }
 const heart=lotusHeart(b,kind,q)
 const g=b.geo();delete g.parametric;delete g.partStarts
 fold(g,heart)
 if(__DEBUG__){g.userData.tepals=parts;g.userData.heart=heart.report}
 return g
}
export function seedPod(kind,q){
 const b=new Batch(),n=q?18:32
 const profile=[.093,.121,.181,.243,.354,.395,.402,.378,.331,.246,.121,.046,.002]
 const height=[-.046,.076,.174,.277,.382,.529,.573,.594,.608,.619,.623,.626,.629]
 const tones=ramp([0x41562a,0x6c7429,0x81903c,0x857739,0xe4bb54,0x807d2b,0xaf9d46])
 b.add(weld(surface(n,19,(u,v)=>{
    const a=tau*u,r=pa(profile,v)*(1+.024*cos(12*a))
    return [r*sin(a),pa(height,v),r*cos(a),u,v,tones(v,.922+.099*sin(13*a))]
 }),n),WHITE,7)
 for(let k=0;k<21;k++){
    const a=k*2.3999,r=sqrt(k)*.069
    const p=[r*sin(a),.631-r*r*.22,r*cos(a)]
    b.egg(0x484c24,...p,.061,.017,.057,7,q?6:14)
    b.egg(0xb4ad51,p[0],p[1]+.017,p[2],.039,.046,.041,7,q?6:12)
 }
 return b.geo()
}

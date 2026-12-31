// Cut two real openings in the upper lakebed. The concave shell reuses
// the *same* edge samples upside down. All three surfaces go into the
// triangle index as well as the draw list, including both stepped ramps.
import {T,abs,min,max,PI,tau,half,tint,col,vec,sin,cos,hypot,lerp,smooth,mesh,surface,WHITE,STONE,PAVE,rng} from './base'
import {sandbed} from './ripples'
import {pair,weld,gilt,wire,turn} from './craft'

const left=2.374,right=4.551,near=7.436,far=2.869
export const entry=(left+right)*.5,rampWidth=right-left
export function inWell(x,z,pad=0){
  return z<near+pad&&z>far-pad&&abs(x)>left-pad&&abs(x)<right+pad
}
export const reefY=-8.362,run=.298,risers=28
export const stepZ=i=>near-(i+.5)*run
export const stepY=i=>lerp(-.339,reefY+.14,i/(risers-1))
export function sand(x,z){
 const r=hypot(x,z)
 return reefY+smooth(r,5.9,9.061)*(.26+.366*sin(x*.396+z*.31)**2)+
     (.067*sin(x*1.32+cos(z*2.09))+.047*cos(3*x-.91*z)+.042*sin(1.41*z+x*.563))*
     (.16+.84*smooth(hypot(abs(x)-entry,z+.57),.6,2.66))
}
function vault(x,z){
 const r=hypot(x,z)
 const edge=min(abs(abs(x)-left),abs(abs(x)-right),abs(z-far),abs(z-near))
 return -2.371-.223*smooth(r,3.21,8.85)+(.054+.946*smooth(edge,.04,1.487))*
   (.316*sin(.79*x+sin(.631*z))+.183*cos(z*1.386+.173*x)+.133*sin(x*3.48+z*.839))
}
function geometry(rows,faces){
 const g=new T.BufferGeometry()
 for(let [label,i,k] of [['position',0,3],['uv',3,2],['color',5,3]]){
   const a=new Float32Array(rows.length*k)
   for(let m=0;m<rows.length;m++)for(let j=0;j<k;j++)a[m*k+j]=rows[m][i+j]
   g.setAttribute(label,new T.BufferAttribute(a,k))
 }
 g.setIndex(faces)
 g.computeVertexNormals()
 return g
}
export function carve(b,g){
 const {position:p,uv:t,color:c}=g.attributes,ii=g.index.array
 const rows=Array.from({length:p.count},(_,k)=>[p.getX(k),p.getY(k),p.getZ(k),t.getX(k),t.getY(k),c.getX(k),c.getY(k),c.getZ(k)])
 const faces=[],joins=[],crossed=new Map()
 function cross(a,d,i,v){
   const key=min(a,d)*65536+max(a,d)
   if(crossed.has(key))return crossed.get(key)
   const A=rows[a],B=rows[d],q=(v-A[i])/(B[i]-A[i])
   if(q<1e-8)return a
   if(q>.99999999)return d
   const C=A.map((k,j)=>lerp(k,B[j],q));C[i]=v
   rows.push(C)
   crossed.set(key,rows.length-1)
   return rows.length-1
 }
 function emit(out){
   for(let k=2;k<out.length;k++)if(out[0]!==out[k-1]&&out[k]!==out[k-1]&&out[k]!==out[0])faces.push(out[0],out[k-1],out[k])
 }
 for(let k=0;k<ii.length;k+=3){
   let shape=[ii[k],ii[k+1],ii[k+2]]
   const side=rows[shape[0]][0]<0?-1:1
   const test=[[0,side*left,side],[0,side*right,-side],[2,far,1],[2,near,-1]]
   if(test.some(([i,v,d])=>shape.every(h=>d*(rows[h][i]-v)<=0))){emit(shape);continue}
   // Keep the exterior of each half space exactly once. Never use a
   // centre-point rejection which leaves triangles across the opening.
   for(const [i,v,d] of test){
     const rest=[],out=[]
     if(shape.length<3)break
     for(let l=0,a=shape.at(-1);l<shape.length;l++){
       const q=shape[l],inside=(rows[q][i]-v)*d>=0
       if(inside!==((rows[a][i]-v)*d>=0)){
          const h=cross(a,q,i,v);rest.push(h);out.push(h)
       }
       ;(inside?rest:out).push(q)
       a=q
     }
     emit(out);shape=rest
   }
   for(let i=0;i<shape.length;i++){
     const a=shape[i],d=shape[(i+1)%shape.length]
     if(a!==d&&test.some(([k,v])=>rows[a][k]===v&&rows[d][k]===v))joins.push([a,d])
   }
 }
 // Smooth across the original polar seam before separately beveling the jambs.
 const f=geometry(rows,faces)
 weld(f,g.gridSize[0],g.gridSize[1])
 b.add(f,WHITE,STONE)
 const ceiling=rows.map(([x,y,z,u,v])=>{
    const k=.681+.13*cos(x*2.372+z*.193)+.091*sin(z*3.19+x*.304)
    return [x,vault(x,z),z,u,v,.059*k,.153*k,.22*k]
 })
 const under=geometry(ceiling,faces.slice().reverse())
 weld(under,g.gridSize[0],g.gridSize[1])
 b.add(under,WHITE,STONE)
 for(const [a,d] of joins){
   const A=rows[a],D=rows[d],len=hypot(A[0]-D[0],A[2]-D[2])
   if(len<.00001)continue
   b.add(surface(1,3,(u,q,i,j)=>{
      const k=i?d:a,[x,y,z]=rows[k]
      return [x,lerp(y,ceiling[k][1],q),z,u*len*.462,q, [0x749aa3,0x3f7184,0x234253,0x26475b][j]]
   }),WHITE,STONE)
 }
 return f
}
export function chambers(s){
 const {b,pad}=s
 const N=b.compact?76:112
 // Exposed faults, projecting lips, and erosional undercuts. The
 // rounded walls meet both the ceiling and the contoured sandy floor.
 b.add(weld(surface(N,21,(u,v,i,j)=>{
   const a=i%N*tau/N
   const h=cos(a*3+.41)*.299+sin(a*7)*.142
   const layer=.189*sin(a*6+v*12)*cos(v*7-a*3)+.146*cos(8*a-.41)+.099*sin(a*16)
   const shelf=.328*sin(v*19.26+.6*sin(a*7))+.129*cos(v*5.7+a)
   const opening=smooth(cos(a),.664,.824)
   const r=lerp(8.004+h+layer+shelf,8.948+.081*cos(a*17)+layer*.216,opening)
   const shade=.69-.24*smooth(v,.58,.78)+.082*cos(u*62+j*.42)+.229*sin(v*2.64+.137)+.121*layer
   const dark=col(0x163248).lerp(col(0x5a8082),.46+.32*sin(22*v+1.3*cos(6*a))).multiplyScalar(shade)
   return [r*sin(a),lerp(-8.678,-1.47,v)+.081*cos(7*a+v*11),r*cos(a),u*13.02,v*2.416,dark]
 },true),N),WHITE,STONE)
 const bed=weld(surface(N,35,(u,v,i)=>{
   const a=(i%N)*tau/N,r=9.325*v,x=sin(a)*r,z=cos(a)*r
   const c=col(0xc5d9c3).lerp(col(0x416b77),.233+.734*smooth(r,3.982,8.692))
   const salt=.836+.072*sin(2.13*x+1.21*z)+.053*cos(3.86*z+x*2.57)
   return [x,sand(x,z),z,x*.324,z*.324,c.multiplyScalar(salt)]
 },true),N)
 bed.setAttribute('atlas',new T.Uint8BufferAttribute(new Uint8Array(bed.attributes.position.count).fill(STONE),1))
 const bottom=mesh(s.p,bed,sandbed(s.w).m)
 bottom.userData.walkSite=3
 s.w.masonry.push(bottom)
 s.w.actors.push(({pos})=>{bottom.visible=pos.distanceToSquared(s.p.position)<37*37})
 for(const d of pair){
    const x=d*entry
    for(let k=0;k<risers;k++){
      // The bottom three treads fan into a landing so the natural
      // diagonal from either planter never catches a two-riser corner.
      const z=stepZ(k),y=stepY(k),foot=[.634,1.248,1.858][k-25]||0,W=rampWidth+foot-.024
      // A freestanding pair of stairs. The light under each tread
      // remains visible when a swimmer turns back underneath it.
      const trailing=k>=25?[.899,1.204,1.506][k-25]:(z+run*.5)
      const length=trailing-(z-run*.5),middle=trailing-length*.5
      b.box(k%2?0x49778a:0x3a6478,x,y-.244,middle,W-.034,.322,length+.042,STONE)
      b.box(k%2?0xb0cbbb:0xa1bdba,x,y-.057,middle,W,.114,length-.003,PAVE,0,0,0,.7,length*.891)
      b.box(0xb79059,x,y-.014,z-run*.388,W-.06,.034,.034)
      pad(x,y,middle,(rampWidth+foot)*.5,length*.5+.003)
      for(const sign of pair){
        const X=x+sign*(W*.5-.135)
        b.box(0x1b505d,X,y+.003,z,.15,.007,.145,0,0,.785)
        b.detail.box(wire,X,y+.008,z,.083,.007,.083,0,0,.785)
        b.detail.box(0x28626a,X,y+.013,z,.044,.007,.044,0,0,.785)
        if(foot){
           b.detail.box(gilt,X,y+.003,middle+.056,.019,.007,length-.32)
           b.detail.box(0x24525d,X,y+.003,trailing-.124,.114,.008,.114,0,0,.785)
           b.detail.box(wire,X,y+.009,trailing-.124,.054,.008,.054,0,0,.785)
        }
      }
    }
 }
}

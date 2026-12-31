import {T,PI,tau,sin,cos,abs,min,max,floor,pow,sqrt,smooth,clamp,lerp,col,vec,group,Batch,surface,WHITE,rng} from './base'
import {ramp,pa} from './carving'
import {silkLock} from './silkmane'
import {ends,silk,almond,peach,frost} from './baifur'
import {velvet} from './velvet'
import {G} from './baimask'

// One large brush stroke with raised flutes, a second shell of tapered
// locks and three independent joints at the sacrum after the moon trial.
const heights=[0,-.031,-.033,.036,.174,.349,.521,.672,.773]
const depth=[0,-.204,-.391,-.555,-.667,-.719,-.759,-.865,-1.048]
const width=[0,.081,.11,.136,.166,.191,.213,.228,.221,.196,.167,.133,.091,.052,.021,0]
const shaft=t=>vec(0,pa(heights,t),pa(depth,t))
const tangent=t=>shaft(t+.001).sub(shaft(t-.001)).normalize()
const normal=t=>vec(1,0,0).cross(tangent(t)).normalize()
const tone=[0xc0857d,0xd79f88,0xe5b29a,0xf0c9ac,0xffe9cd,0xfff4e5,0xffead6,0xfff5e3,0xfffcdb,0xd77956,0xb83b2a]
const cinnabar=[0x873a36,0xf1a871,0xffe19c,0xe57943,0xbd3422,0x8e152a]
const rose=[0x9e574a,0xf1b784,0xf8d8ae,0xffbe87,0xd5784c,0xde6734]
const ice=[0xbb7770,0xe0b497,0xf8dac2,0xfff7e2,0xfffff1]
const div=10
function silkspine(b,small,steps){
 const n=small?46:84,m=small?44:76
 const dye=ramp(tone)
 let radius,center,ortho
 const g=surface(n,m,(u,v,i,j)=>{
    if(!i){center=shaft(v);ortho=normal(v);radius=pa(width,v)}
    const a=tau*(i%n)/n
    const s=a-.719*v+.039*sin(a*3-v*6.37)
    const tip=cos(8*s-2.3*v)
    const furrow=.561*cos(11*s-.82*v)+.233*cos(19*s-4.13*v)+.151*sin(29*s-2.381*v)
    const reed=.123*sin(5*s+1.426*v)+.066*cos(23*s+3.093*v)
    const r=radius*(1.+.048*furrow+.049*tip+.151*reed)
    const x=cos(a)*r*.853,y=sin(a)*r
    const flow=.944*v+.041*sin(7.431*v+4*a)+.046*tip
    const C=dye(flow,.809+.127*sin(a+.047)+.171*furrow+.223*reed+.068*tip)
    const ink=.728+.046*cos(5*s)+.032*sin(4*s+.172)
    const vein=G(v-ink,.021)*(.68-.31*tip)
    C.lerp(col(0xe68857),vein*.463)
    steps.push(v)
    return [x,center.y+ortho.y*y,center.z+ortho.z*y,u,v,C]
 },true)
 b.add(ends(g,n,m),WHITE)
}
function fan(b,small,steps){
 const random=rng(37611),E=vec(1,0,0)
 function lock(a,start,finish,fat,lift,twist,shade,phase){
    const path=[]
    for(let j=0;j<=5;j++){
       const f=j/5,t=lerp(start,finish,f),theta=a+twist*(f-.083)
       const s=min(t,.9997),r=pa(width,s)
       const q=shaft(s),N=normal(s)
       const height=r*(.722+.27*smooth(f,.036,.481))+lift*pow(f,1.862)
       if(t>1)q.addScaledVector(tangent(s),1.538*(t-1))
       q.addScaledVector(E,height*cos(theta)*.862)
       q.addScaledVector(N,height*sin(theta))
       path.push(q.toArray())
    }
    const axis=normal(start).multiplyScalar(cos(a)).addScaledVector(E,-sin(a)).normalize()
    const first=b.n
    silkLock(b,path,fat,shade,axis.toArray(),-.743*twist,small?11:17,.394,small?7:10,phase)
    for(let i=first;i<b.n;i++)steps.push(lerp(start,finish,b.tex[2*i+1]))
 }
 for(let j=0;j<3;j++){
    const n=small?[6,8,6][j]:[8,11,10][j]
    for(let i=0;i<n;i++){
       const a=tau*(i+random(-.087,.087))/n+j*.357
       const start=[.107,.275,.519][j]+random(-.062,.063)
       const finish=[.484,.787,.943][j]+random(-.036,.063)
       const fat=[.058,.074,.055][j]*random(.78,1.19)*(small?1.183:1)
       const lift=[.029,.052,.081][j]*random(.572,1.12)
       const shade=j===2?[silk,rose,frost,almond,ice][i%5]:[almond,peach,silk,ice][(i+3*j)%4]
       lock(a,start,finish,fat,lift,.614+random(-.339,.287),shade,random(-4,4))
    }
 }
 for(let i=0;i<(small?4:7);i++){
    const a=tau*i/(small?4:7)+.411
    lock(a,.634+random(-.043,.041),random(.928,1.052),.029+random(0,.011),random(.037,.071),.73+random(-.211,.471),i%3===1?cinnabar:i%3===2?rose:ice,.61*i)
 }
 if(!small)for(let i=0;i<9;i++){
    const a=tau*i/9-.561,u=random(.206,.517)
    lock(a,u,u+random(.372,.493),.0154,random(.037,.059),.476+random(-.097,.191),[silk,rose,ice,frost][i%4],1.24*i)
 }
}

function bind(geo,steps){
 const n=steps.length
 if(geo.attributes.position.count!==n)throw Error('Brush stations')
 const I=new Uint16Array(n*4),W=new Float32Array(n*4)
 for(let k=0;k<n;k++){
    const t=clamp(steps[k])*div,i=floor(t),u=t-i,v=1-u
    const spline=[v*v*v/6,(4-6*u*u+3*u**3)/6,(4-6*v*v+3*v**3)/6,u**3/6]
    for(let j=0;j<4;j++){
       I[4*k+j]=clamp(i+j-1,0,div)
       W[4*k+j]=spline[j]
    }
 }
 geo.setAttribute('skinIndex',new T.BufferAttribute(I,4))
 geo.setAttribute('skinWeight',new T.BufferAttribute(W,4))
 return geo
}
function sculpt(small,kit){
 const a=new Batch(),b=new Batch(),A=[],B=[]
 silkspine(a,small,A)
 fan(b,small,B)
 return [[bind(a.geo(),A),velvet('tail'),'毫'],[bind(b.geo(),B),kit.plumes,'穗']]
}
function branch(rig,d,data){
 const root=group(),bones=[]
 const name='月白 · '+(d===0?'望月':d>0?'既白':'流光')
 root.name=name
 for(let i=0;i<=div;i++){
    const bone=new T.Bone()
    bone.name=name+' '+i
    bone.position.copy(shaft(i/div))
    if(i)bone.position.sub(shaft((i-1)/div))
    ;(bones[i-1]||root).add(bone)
    bones.push(bone)
 }
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 for(const [g,m,label] of data){
    const o=new T.SkinnedMesh(g,m)
    o.name=name+' · '+label
    o.frustumCulled=false
    root.add(o)
    o.bind(skeleton,new T.Matrix4())
 }
 rig.hips.add(root)
 root.position.set(.021*d,.013,-.113)
 return {root,d,bones,skeleton}
}
export function yueBrush(rig,kit,small){
 const data=sculpt(small,kit)
 const row=[0,1,-1].map(d=>branch(rig,d,data))
 function pose(t,yaw,tilt,{extra=0,flight=0,bound=0,run=0,step=0,stepPhase=0}){
    for(const {root,d,bones} of row){
       const spread=d?smooth(extra,0,1):1,side=abs(d)
       root.visible=spread>.001
       if(!root.visible)continue
       const wave=1.894*t+1.588*d
       const front=.243*sin(wave)+.096*sin(3.36*t+.416*d)
       root.scale.setScalar(spread*(1-.131*side))
       const drift=(1-.879*extra)*(.874+.709*front)
       root.position.y=.029+.044*flight
       root.rotation.set(.146+.046*cos(wave)-.067*side-.219*flight+.017*step*cos(stepPhase),
          drift-1.049*d-.119*yaw-.074*step*sin(stepPhase),
          -.534*d+.077*cos(wave+.411),'YXZ')
       for(let i=0;i<=div;i++){
          const q=bones[i],u=i/div,phase=wave-2.914*u
          const lift=.0282*cos(phase)+.0104*cos(3.191*phase)
          const lash=.0438*sin(phase)+.019*sin(2.327*phase+1.17*u)
          const fly=flight*.0416*sin(run-3.423*u)
          q.rotation.set(lift+fly-.0837*flight*smooth(u,.126,.386)+.0174*tilt,lash*(1-.472*extra)-.00947*d,
             .019*cos(phase-.762)+.0088*bound+.0227*side*d*sin(3.34*u+.837),'YXZ')
       }
    }
 }
 return {row,pose}
}

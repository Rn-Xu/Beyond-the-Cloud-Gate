// Coordinates are measured in leaf radii, with a short uncut heart and
// a widening sinus. Veins, rim, dew and leaf share one wavy surface.
import {PI,tau,abs,pow,min,max,lerp,smooth,clamp,cos,sin,sqrt,col,tint,surface,rng,WHITE,Batch} from './base'
const blue=col(0x305044),reed=col(0x759756),cream=col(0xaab86c),rust=col(0xa05936)
const hues=[0x407356,0x648342,0x467b62,0x736b38,0x809333]
export function padPoint(kind,u,t,y=0){
 const q=kind*4.336+.137,cut=.143+.056*sin(1.87*q)
 const angle=(u-.5)*(tau-2*cut*(1.863-.971*t))+.023*t*sin(q+PI*u*4)
 const ripple=sin(8*angle+q)+.633*sin(16*angle-.953*q+2.3*t)
 const cleft=(1-smooth(min(u,1-u),.002,.119))
 const lip=pow(t,3.781)
 const rho=t*(.977-.096*cos(angle)+.048*cos(2*angle+q)+.028*sin(3*angle+q)-cleft*.157)
 const radial=rho+.014*sin(12*angle+q)*lip+.0097*sin(30*angle+q)*lip
 const a=sin(angle),c=cos(angle)
 const w=.993+.026*sin(q)
 const cup=.027+.015*cos(kind*.973)
 const height=.003+.021*smooth(t,.018,.339)+t*t*(cup+.011*ripple)+.012*sin(5*angle+q)*t
 const curl=(.031+.018*cos(angle*3+q)+.024*sin(7*angle+q)+.077*cleft)*lip
 return [radial*a*w,height+y+curl,radial*c*.932]
}
function sprinkle(b,kind,small){
 const r=rng(70147+kind),marks=[[.369,.517,.044],[.716,.453,.033],[.642,.277,.016]]
 const shade=0x91bbb1
 for(let i=0;i<(small?2:9);i++){
    let [u,t,R]=i<3?marks[i]:[r(.147,.942),r(.286,.857),r(.009,.024)]
    const p=padPoint(kind,u,t,.009+R*.376)
    b.egg(shade,...p,R,R*.626,R*.924,3,small?7:i<3?15:8)
    b.egg(0xfdeccd,p[0]-.301*R,p[1]+.571*R,p[2]+.126*R,.261*R,.119*R,.213*R,4,small?5:7)
 }
}
export function lotusLeaf(kind=0,q=0){
 const b=new Batch(),n=q===2?28:q?56:96,m=q===2?5:q?9:17
 const offset=kind*4.336+.137,body=col(hues[kind])
 const vein=kind===3?0xb59258:0x8da457
 const at=(u,t,y)=>padPoint(kind,u,t,y)
 b.add(surface(n,m,(u,v,i,j)=>{
    const t=.009+.991*v,a=2*PI*u
    const fleck=cos(53.1*u+1.76*t+offset)*sin(20.74*t+sin(a*5.031))
    const patch=sin(a*3+offset+1.31*t)+.369*cos(33*a+offset)*t
    const c=blue.clone().lerp(body,.521+.473*smooth(t,.079,.778))
    c.lerp(reed,.094+.061*patch).lerp(rust,smooth(1.002*fleck+.361*t+.796*patch,.916,1.347)*.326)
    c.lerp(cream,.269*pow(v,6))
    c.multiplyScalar(.926+.037*fleck+.059*patch+.069*cos(12*a)*t)
    return [...at(u,t),u,t,c]
 },true),WHITE,1)
 b.egg(0x73884c,0,.004,0,.054,.013,.051,2,9)
 if(q===2)return b.geo()
 // The outer edge folds back down on itself rather than terminating
 // in a paper-thin edge. The notch has its own vein on either side.
 b.add(surface(n,3,(u,v)=>{
    const [x,y,z]=at(u,1)
    const f=1+.0032*sin(v*PI)
    return [x*f,y-v*.0104,z*f,u,v,body.clone().lerp(cream,.612-.537*v)]
 }),WHITE,2)
 const primary=12
 for(let j=0;j<=primary;j++){
    const v0=j/primary,step=1/primary
    const spoke=t=>v0+.0053*sin(PI*t)*cos(3.375*j)*sin(PI*v0)
    const run=.914+.073*sin(j*3.1+offset)
    const veinPoint=t=>at(spoke(t),t,.0013+.0006*cos(PI*t))
    const line=Array.from({length:18},(_,i)=>veinPoint(.034+run*i/17))
    // Tube follows parameter spacing directly. The secondary ridges
    // split off around 30 degrees and end before the margin.
    b.tube(vein,line,.0069,q?9:23,q?3:5,.00123,2)
    if(q===1)continue
    for(let d of [-1,1]){
       if(d<0&&!j||d>0&&j===primary)continue
       for(let k=0;k<5;k++){
          const s=.163+.139*k+sin(j+4.146*k+.7*d)*.027
          const branch=Array.from({length:9},(_,i)=>{
             const t=i/8,r=s+t*(.113+.041*sin(j+2.731*k))
             return at(clamp(spoke(r)+d*step*t*(.486-.046*t)),r,.00046)
          })
          b.tube(0x818f4d,branch,.00237,8,3,.00034,2)
       }
    }
 }
 sprinkle(b,kind,q)
 const g=b.geo();delete g.parametric;delete g.partStarts
 return g
}

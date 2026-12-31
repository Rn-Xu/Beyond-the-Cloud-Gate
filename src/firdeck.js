// Planing and fitting the floor in metres. A closed subfloor remains
// under every room, including the open space beside the stairs.
import {PI,half,max,min,abs,ceil,sin,cos,lerp,rng,surface,tint,WOOD,WHITE} from './base'
const FIR=71
// Hand-rubbed edges catch a narrow reflection. The top remains planar
// all the way between the edge fillets. Zero is the walking surface.
const trim=[
   [[.0014,-.051,-.992,.823],[.002,-.009,-.936,.761],[.005,-.0024,-.412,1.127],[.009,-.001,0,1.009],[.017,-.001,0,.972]],
   [[.0014,-.051,-.99,.742],[.0023,-.006,-.817,.839],[.008,-.001,0,1.042],[.018,-.001,0,.971]]
]
export function plank(b,A,B,D,z,P,u,v,compact){
 const halfW=(B-A)*.5,halfD=D*.5,m=(A+B)*.5,n=P.length*2-1
 const X=i=>i<P.length?i:n-i
 const sign=i=>i<P.length?1:-1
 const g=surface(n,n,(a,c,i,j)=>{
    const p=P[X(i)],q=P[X(j)],x=(p[0]-halfW)*sign(i),r=(q[0]-halfD)*sign(j)
    const wear=(p[3]*q[3])*(.994+.021*cos(x*11.62+r*52.4+u*97.1))
    return [m+x,min(p[1],q[1]),z+r,u+x,v+r,tint(WHITE,wear)]
 },true)
 const normal=g.attributes.normal
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const p=P[X(i)],q=P[X(j)]
    const x=sign(i)*(p[1]<=q[1]?p[2]:0),z0=sign(j)*(q[1]<=p[1]?q[2]:0)
    const y=Math.sqrt(max(.002,1-x*x-z0*z0)),inv=1/Math.hypot(x,y,z0)
    normal.setXYZ(j*(n+1)+i,x*inv,y*inv,z0*inv)
 }
 return g
}
export function flooring(s,x,y,z,W,D,axis=false){
 const {b,floor}=s,L=axis?D:W,B=axis?W:D
 const n=ceil(B/.301),step=B/n,small=!!b.compact
 const random=rng(71347+Math.round(x*1181+y*337+z*571+L*457))
 const radius=trim[small?1:0]
 b.box(0x3c261d,x,y-.139,z,W,.206,D,WOOD,0,0,0,2,2)
 floor(x,y,z,W*.5+.008,D*.5+.008,false,.251)
 const count=max(1,ceil(L/4.51)),average=L/count
 const grade=[0xffb98a,0xf5a470,0xf6af78,0xe89967,0xffc18c,0xf1af81,0xf7b279]
 const audit=[]
 let lastKind=-1
 b.frame(x,y,z,axis?half:0,()=>{
   for(let i=0;i<n;i++){
     const center=(i+.5-n*.5)*step,row=[]
     let a=-L*.5
     for(let j=0;j<count;j++){
        const shift=((i%2?1:-1)*random(.102,.249)+.024*sin(i*1.691+j*.75))*average
        const end=j===count-1?L*.5:average*(j+1)+shift-L*.5
        const u=random(-.67,2.1),v=random(-.27,2.37)
        let variant=Math.floor(random(0,grade.length))
        if(variant===lastKind)variant=(variant+1)%grade.length
        lastKind=variant
        const g=plank(b,a,end,step,center,radius,u,v,small)
        const start=b.n
        const dye=tint(grade[variant],random(.858,1.053))
        b.lod?.push([start,...g.gridSize,'sheet','floor'])
        b.add(g,dye,FIR)
        if(__DEBUG__)row.push({a,end,center,start,n:b.n-start})
        a=end
     }
     if(__DEBUG__)audit.push(row)
   }
 })
 if(__DEBUG__&&b.audit)(b.audit.boards??=[]).push({x,y,z,W,D,L,B,axis,n,count,step,audit})
}

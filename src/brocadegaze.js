// A curved iris in a toroidal socket. The viewing axis is computed from
// the facial surface; narrow heads therefore do not swallow the eyes.
import {tau,sin,cos,max,min,sqrt,pow,vec,col,rng,lerp,surface,WHITE} from './base'
import {weld} from './craft'
import {pa,ramp} from './carving'
export function koiGaze(b,id,d,q,surfacePt){
 const v=.155,a=d*1.201,axis=vec(...surfacePt(v,a))
 const along=vec(...surfacePt(v+.002,a)).sub(axis).normalize()
 const over=vec(...surfacePt(v,a+.009)).sub(axis).normalize()
 const N=over.cross(along).normalize()
 const right=vec(0,1,0).cross(N).normalize(),up=N.clone().cross(right)
 const R=id===4?.01461:.01156
 const map=(x,y,z)=>axis.clone().addScaledVector(N,R*z).addScaledVector(right,R*x).addScaledVector(up,R*y).toArray()
 const n=q===2?10:q?18:id===4?48:35,ring=q===2?4:q?7:14
 const amber=id===3?0x3c674f:0xb06420
 const profile=ramp([0x2d1722,0x402029,0x935026,0xf7c069,id===3?0xcdd3a3:0xffd8a2,id===3?0x456074:0xde6b2f,id===3?0x18293c:0x9b381e])
 b.add(weld(surface(n,ring,(u,t)=>{
    const s=u*tau,r=pa([.693,.77,.839,.89,1.01,1.135,1.26,1.449],t)
    const z=pa([.261,.284,.307,.371,.398,.184,-.004,-.49],t)
    return [...map(r*sin(s),r*.931*cos(s),z),u,t,profile(t,.778+.201*cos(s))]
 }),n),WHITE,5)
 const p=ramp([0x0c1521,0x080f23,0x0c1122,0x251520,0xb36c27,id===3?0x9eb894:0xf5be53,amber,0x451f16,0x251321])
 const cornea=(x,y)=>.684-.253*(x*x+y*y)-.293*(x*x+y*y)**2
 const radial=q===2?5:q?9:id===4?24:16
 b.add(weld(surface(n,radial,(u,r)=>{
    const z=tau*u,x=.871*sin(z)*r-.036*d*(1-r),y=.831*cos(z)*r
    const depth=cornea(x,y)
    const v=r<.531?r*.64:.341+(r-.531)*1.403
    const sun=.894-.4*cos(z)+.14*sin(z*17+.4)+.098*sin(35*z)
    const C=p(v,sun)
    if(y>.33)C.lerp(col(0x739aa0),.16)
    return [...map(x,y,depth),x,y,C]
 }),n),WHITE,6)
 if(q===2)return
 for(const [x,y,r,c] of [[-.242*d,.281,.141,0xfff6de],[-.043*d,.407,.045,0xf5f6e4],[.293*d,-.263,.071,0xec9e40]]){
    b.egg(c,...map(x,y,cornea(x,y)+.005),r*R,r*R*.968,r*R,7,q?6:11)
 }
 // Soft ridge down to the operculum
 const line=Array.from({length:13},(_,j)=>{
    const x=j/12
    return surfacePt(.092+.128*x,d*(1.173-.325*sin(x*3.14)),.00051)
 })
 b.tube(id===3?0x667e76:0xffb650,line,.00029,q?7:24,q?4:7,.00154,3)
}

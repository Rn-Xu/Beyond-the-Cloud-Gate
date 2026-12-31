// The rim, recessed inner fold and back of each ear share one meridian.
// The rear surface also defines the exclusion volume for the moving mane.
import {vec,PI,tau,abs,sin,cos,max,min,smooth,clamp,pow,lerp,tint,col,surface,WHITE} from './base'
import {weld} from './craft'
import {ramp} from './carving'

const O=vec(1.169,.671,-.421),T=vec(2.384,1.617,1.645),L=T.length()
T.normalize()
const V=vec(0,1,0).addScaledVector(T,-T.y).normalize(),N=V.clone().cross(T).normalize()
const shade=ramp([0x143745,0x123749,0x0c4962,0x175867,0x327f80,0x4e9d8f,0xa1c3a1])
const edge=ramp([0x6a4929,0xcb8439,0xe7a857,0xeee0aa])
const growth=v=>.653*pow(max(0,sin(PI*v)),.796)*(1-.358*v)
const bend=v=>.187*sin(v*PI)-.093*sin(v*tau)
const curve=v=>.116*sin(v*tau+.241)-.047
const G=(x,k)=>Math.exp(-(x*x)/(k*k))
export function earFins(s,d,small){
 const n=small?30:56,rows=small?33:58
 const g=surface(n,rows,(u,v,i,j)=>{
    const a=i===n?0:u*tau,p=cos(a),q=sin(a)
    const r=j===0||j===rows?0:growth(v)
    const ridge=G(abs(p)-.748,.189),inside=smooth(q,0,.476)
    const furrow=G(abs(p)-.433,.147)*inside
    const upper=smooth(p,.213,.792),lower=1-smooth(p,-.824,-.248)
    const velum=sin(PI*v)
    const h0=p+.116*q+.021*sin(v*16.63-.397*p)*q
    const groove=.053*cos(19.31*p-6.93*v+.847*sin(v*tau))*inside*velum
    const height=q>0?q*(-.086+.714*ridge-.072*furrow+.247*upper+.139*lower+groove):q*(.533+.173*ridge+.063*sin(13*v+6*p))
    const fixed=O.clone().addScaledVector(T,v*L).addScaledVector(V,bend(v)+h0*r).addScaledVector(N,curve(v)+height*r)
    const c=shade(v,.779+.241*p+.312*ridge-.161*inside)
    const fur=G(p-.136,.187)+.683*G(p+.347,.081)
    const fiber=sin(v*26.-6*p)*.059+.097*cos(v*11.13+33*p)
    const old=sin(PI*smooth(v,.097,1.022))
    c.lerp(col(0x0a1e34),inside*G(p,.353)*.669)
    c.lerp(col(0x2e8f86),inside*fur*.546*velum)
    c.lerp(col(0x67afa2),lower*inside*.419*ridge)
    c.lerp(edge(v),clamp((G(p-.871,.075)+.547*G(p+.816,.051))*smooth(q,-.04,.286)*old))
    c.lerp(col(0x935e35),.264*G(p-.594,.059)*inside*old)
    c.multiplyScalar(.937+fiber*.5+.119*ridge-.381*furrow)
    return [fixed.x*d,fixed.y,fixed.z,u,v,c]
 },d<0)
 const idx=g.index.array,m=6*n,f=new idx.constructor(idx.length-m)
 let k=0
 for(let i=0;i<idx.length;i+=3){
    if((i<m&&i%6===0)||(i>=idx.length-m&&i%6===3))continue
    f[k++]=idx[i];f[k++]=idx[i+1];f[k++]=idx[i+2]
 }
 g.index.array=f;g.index.count=f.length
 const normal=g.attributes.normal
 for(let j=0;j<=n;j++){
    normal.setXYZ(j,-T.x*d,-T.y,-T.z);normal.setXYZ(j+rows*(n+1),T.x*d,T.y,T.z)
 }
 if(__DEBUG__)(s.ears??=[]).push({d,lo:s.faces,hi:s.faces+g.index.count,n,rows,first:s.n})
 s.add(weld(g,n),WHITE,2.71)
}

export function earSpace(x,y,z,d=1){
 const p=vec(d*x,y,z).sub(O)
 const v=p.dot(T)/L
 return {v,h:p.dot(V)-bend(v),n:p.dot(N)-curve(v),r:growth(clamp(v))}
}

// Move the guide curves first. Adjusting the whole lock keeps its cross
// section round, unlike clipping it to the surface of the ear at runtime.
export function partHair(guide,width,d,front){
 const result=[]
 for(let [i,p] of guide.entries()){
    const {v,h,n,r}=earSpace(...p,d)
    const f=front?1:-1
    const radius=width*(.764+.248*cos(PI*i/guide.length))
    const outside=max(0,abs(h)-r-radius-.099)
    const lift=.093+radius+r*(front?.532:.719)
    const move=max(0,lift-f*n)*smooth(v,.013,.174)*(1-smooth(v,.867,1.113))*(1-smooth(outside,.0,.492))
    const k=i===0?0:f*min(.988,move)
    result.push([p[0]+k*N.x*d,p[1],p[2]+k*N.z])
 }
 return result
}

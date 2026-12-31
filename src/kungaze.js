// 杏核形的眼裂与琥珀色瞳仁。The eyelids roll over the curved cornea.
// Both are parameterised in the same coordinates as the underlying cheek.
import {T,PI,cos,sin,tau,min,max,abs,pow,mod,lerp,smooth,clamp,col,vec,surface,WHITE,Batch} from './base'
import {pair,weld} from './craft'
import {ramp} from './carving'
import {surfacePoint as skin,g,Aeye,Zeye} from './kunhull'
import {weightLids} from './lids'
import {greeting} from './kungreeting'

const edge=x=>pow(max(0,1-x*x),.67)
const irisX=.113,w=.568,h=.918
export const eyeCo=(d,x,y,f=0)=>{
 const z=Zeye+.372*x
 const a=Aeye+.047*x+.013*x*x-.222*y
 const lens=1-x*x-pow(abs(y),2/.67)
 const b=max(0,1-((x-irisX)/w)**2-(y/h)**2)
 const heel=.014+.077*max(0,lens)+.022*b*b
 return skin(z,d*a,heel+f)
}
const amber=ramp([0x1e2231,0x6d322a,0xba5626,0xf7aa35,0xffdf76,0xe68c2d,0xae4e25,0x652e1d,0x3e1d20,0x131529])
const shadow=ramp([0x521d23,0x1a3348,0x3f8493,0x214c66,0x092134,0x220f1c])
function jewel(b,d,small){
 const n=small?72:116,N=small?24:37,p=small?5:7,k=small?16:26
 const iris=surface(n,N,(u,v,i,j)=>{
    const a=tau*(i%n)/n,c=cos(a),s=sin(a)
    const innerX=.323*c,innerY=.662*s
    let x,y,l
    if(j<=p){
       const t=j/p
       x=irisX+innerX*t
       y=innerY*t+.038*t
       l=col(0x070d1d).lerp(col(0x251421),.512*t*(1-smooth(y,-.471,.177)))
    }else if(j<=k){
       const t=(j-p)/(k-p)
       x=irisX+lerp(innerX,c*w,t)
       y=lerp(innerY+.038,h*s,t)
       const grain=.267*sin(a*41+1.37*t)+.183*sin(21*a+1.39*t+.122)+.078*cos(29*a+3.111*t)
       const ray=cos(14*a-1.47*t)+.373*cos(8*a+.86)
       const light=.967-.749*smooth(y,-.528,.736)
       l=amber(t*.98,light*(1+grain*1.19+ray*.231))
       l.lerp(col(0xffed9f),clamp(grain+.276*ray)*g(t-.46,.294)*light)
       l.lerp(col(0xffc848),.326*g(y+.76,.152)*g(t-.551,.156))
       l.lerp(col(0x1b1227),.655*smooth(y,.087,.586))
    }else{
       const t=(j-k)/(N-k)
       x=lerp(irisX+w*c,c,t)
       y=lerp(h*s,edge(c)*Math.sign(s),t)
       l=shadow(.5*y+.463,.747-.512*x*x)
       l.lerp(col(0x101424),1-smooth(t,.008,.267))
       l.lerp(col(0x53262a),.633*smooth(abs(x),.744,.97))
    }
    if(j===N){x=c;y=edge(c)*Math.sign(s)}
    const q=x*x+pow(abs(y),2/.67)
    const sky=g((x-irisX)*d-.147,.094)*g(y-.374,.141)
    const sun=g((x-irisX)*d+.139,.044)*g(y+.511,.071)
    l.lerp(col(0xfffdf4),clamp(1.422*sky+sun))
    l.multiplyScalar(1-.43*smooth(q,.739,.979))
    return [...eyeCo(d,x,y,-.025*smooth(q,.876,.999)),-d*(x-irisX),y,l]
 },d<0)
 const ix=iris.index.array,tri=[]
 for(let j=0;j<ix.length;j+=3)if(j>=n*6||j%6===3)tri.push(ix[j],ix[j+1],ix[j+2])
 iris.setIndex(tri)
 const N0=iris.attributes.normal,M=vec(),V=vec()
 for(let j=0;j<n;j++)M.add(V.fromBufferAttribute(N0,j+n+1))
 M.normalize()
 for(let j=0;j<=n;j++)N0.setXYZ(j,M.x,M.y,M.z)
 b.add(weld(iris,n),WHITE)
}
const upper=ramp([0x165870,0x0c294a,0x1c3658,0x194167,0x348686,0xa4bd93,0x9b6334,0x512f2c,0x1c1831,0x0e1123])
const bottom=ramp([0x388796,0x166475,0x206878,0x317f8e,0x488e8c,0xb69771,0xa56943,0x461e21,0x1d1629])
const rolls=[0,0,.023,.056,.079,.107,.152,.201,.268,.341,.421,.513,.573,.623,.681,.72,.768,.815,.877,.929,.967,.992,1,1]
function palpebra(q,small){
 const b=new Batch(),n=small?43:69
 for(let d of pair)for(let sign of pair){
    const top=sign>0,dye=top?upper:bottom
    b.add(surface(n,rolls.length-1,(u,v,i,j)=>{
       const t=rolls[j],s=(u*2-1)*.999976,x=s*(1+.043*s**4),e=edge(s)
       const closure=q*(.127-.349*e)
       const margin=closure+sign*(.892-.932*q)
       const thickness=top?.447:.362
       const cover=top?1.173:.899
       const y=(margin+sign*(thickness*(1-t)+cover*q*(1-t)**2.164))*e
       const bulge=.0194*sin(PI*t)+.0044*sin(4*PI*t)+.0036*cos(6*PI*t)
       const dip=j===0?.082:.0178*(1-smooth(t,.012,.234))
       const corner=smooth(abs(x),.857,1.041)
       const socket=j===rolls.length-1?.027*(1-.931*q):0
       const lift=(.0145+bulge)*(.543+.457*e)-dip-socket-.022*corner
       const c=dye(t,.672+.324*e+.144*cos(PI*x))
       return [...eyeCo(d,x,y,lift),u,t,c]
    },d*sign<0),WHITE)
 }
 return b.geo()
}
export function kunBlink(t){
 let k=mod(t,32.557)
 for(let [at,span] of [[4.235,1],[10.56,1.314],[16.624,.926],[21.462,1.274],[28.876,1.046]]){
    const q=(k-at)/span
    if(q>-.171&&q<.191)return smooth(q,-.171,-.021)*(1-smooth(q,.054,.191))
 }
 return 0
}
// Displace the pigment along the cornea. Each direction is sampled on
// its own curved surface. The outer margin is locked to the sculpted lid,
// even at a full blink. Four local offsets serve both eyes in one draw.
const reach=.139,lift=.124
function pigment(g){
 const {uv,position:p}=g.attributes
 const offsets=[[reach,0],[-reach,0],[0,lift],[0,-lift]]
 const dirs=['lookFore','lookAft','lookUp','lookDown']
 for(let k=0;k<4;k++){
    const [dx,dy]=offsets[k],a=new T.BufferAttribute(new Float32Array(3*p.count),3)
    for(let i=0;i<p.count;i++){
       const d=Math.sign(p.getX(i)),x=irisX-d*uv.getX(i),y=uv.getY(i)
       const q=x*x+pow(abs(y),2/.67)
       const move=1-smooth(q,.24,.848)
       if(move<=0)continue
       const v=eyeCo(d,x+move*dx,y+move*dy)
       a.setXYZ(i,v[0]-p.getX(i),v[1]-p.getY(i),v[2]-p.getZ(i))
    }
    g.setAttribute(dirs[k],a)
 }
}
// The aperture can move on the lens. Reflections belong to the clear
// cornea, so they move far less than the golden inner ring.
function attention(w,root,mesh){
 pigment(mesh.geometry)
 const focus=w.kunEye={value:new T.Vector4(0,0,0,0)}
 const pupil=focus.value,vector=vec(),visitor=vec(),pen=vec()
 const planes=[-1,1].map(d=>{
    const mid=vec(...eyeCo(d,irisX,0))
    const tangent=vec(...eyeCo(d,irisX+.01,0)).sub(mid).normalize()
    const vertical=vec(...eyeCo(d,irisX,.01)).sub(mid).normalize()
    vertical.addScaledVector(tangent,-tangent.dot(vertical)).normalize()
    return {mid,tangent,vertical}
 })
 let last=-100
 return (t,offered)=>{
    const calling=w.ferry?.visit
    const j=w.journey
    const m=w.ferry?.trip(),answer=m?.answer&&m.t>1.073&&m.t<4.897
    if((!answer&&(!calling?.active||calling.age<1.45))||!j||root.userData.study){
       pupil.set(0,0,0,0);last=-100;return
    }
    const age=answer?m.t:calling.age
    const home=j.vr?(w.vr?.viewpoint||j.pos):(w.eye?.position||j.pos)
    root.worldToLocal(visitor.copy(home))
    // Shift from the guest's face to the sword. Trace it up to the
    // seal on the brow, then look back to the guest as the lids open.
    const drop=smooth(offered,0,.53)*(1-smooth(offered,1.01,2.778))
    const head=smooth(offered,1.771,3.623)*(1-smooth(offered,4.405,5.047))
    visitor.y-=.562*drop;visitor.z-=.361*drop
    const wake=answer?smooth(age,1.073,1.703)*(1-smooth(age,4.163,4.897)):smooth(age,1.86,3.219)
    if(answer){
       // Follow the reflected line, then return to the guest.
       const glance=smooth(age,1.65,2.22)*(1-smooth(age,3.923,4.436))
       visitor.x*=1-glance;visitor.y+=glance*.49
       visitor.z-=glance*1.415
       // A moving highlight is available on the previous rendered tick.
       // Use its real pen position while the star is in front of the eye.
       // Ignore stale measurements after a jump or an interrupted call.
       const l=w.kunSignal?.value
       if(l?.w>.06&&t>=w.kunLampAge&&t-w.kunLampAge<.121){
          const track=smooth(age,1.965,2.448)*(1-smooth(age,3.557,3.979))
          pen.set(l.x,l.y,l.z)
          root.worldToLocal(pen)
          visitor.lerp(pen,.787*track)
       }
    }
    const ease=t<last||t-last>.323?1:1-Math.exp(-14.25*(t-last))
    last=t
    const drift=.037*sin(1.71*t)+.022*cos(.718*t)
    const flick=.098*(smooth(age,7.271,7.411)-smooth(age,7.682,7.855))
    for(let i=0;i<2;i++){
       const {mid,tangent,vertical}=planes[i]
       vector.subVectors(visitor,mid).normalize()
       const x=clamp(1.37*vector.dot(tangent)-.23+drift+flick+.32*head,-1,1)*wake
       const y=clamp(1.76*vector.dot(vertical)-.043+drift*.63-.35*drop+.34*head,-1,1)*wake
       const ax=i?'z':'x',ay=i?'w':'y'
       pupil[ax]+=ease*(x-pupil[ax]);pupil[ay]+=ease*(y-pupil[ay])
    }
 }
}
export {attention}
export function eyeSet(root,small,part,material,updates){
 const gems=part('iris',0,'琥珀瞳')
 for(let d of pair)jewel(gems,d,small)
 const rest=palpebra(0,small),count=6
 rest.morphAttributes.position=[]
 rest.morphAttributes.normal=[]
 for(let i=1;i<=count;i++){
    const next=palpebra(i/count,small)
    for(let k of ['position','normal']){
       next.attributes[k].name='眠云 '+i
       rest.morphAttributes[k].push(next.attributes[k])
    }
 }
 const o=new T.Mesh(rest,material('skin'))
 o.name='游衡 · 云睑'
 root.add(o)
 updates.push((t,offered=-1)=>{
    const lowering=smooth(offered,.483,1.443)*(1-smooth(offered,4.46,5.971))
    const opening=smooth(offered,-.01,.108)*(1-smooth(offered,5.838,6.442))
    const m=w.ferry?.trip()
    const nod=m?.answer?smooth(m.t,.793,1.411)*(1-smooth(m.t,4.454,4.793)):0
    const lid=nod?greeting(m.t).close*.898:0
    weightLids(o.morphTargetInfluences,nod*lid+(1-nod)*(kunBlink(t)*(1-opening)+lowering*.94))
 })
}

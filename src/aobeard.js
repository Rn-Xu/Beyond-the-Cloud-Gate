// 云水长髯. The short dark root and the lighter plume are one loft. Each
// crest grows at a different elevation and sheds into the common current.
import {T,PI,tau,half,abs,min,max,clamp,lerp,smooth,sin,cos,vec,col,WHITE,Batch} from './base'
import {weld,pair} from './craft'
import {sweep,pa,ramp,X,Y} from './carving'
import {at,Y0,Z0,local} from './aoskull'
import {volute} from './aovolute'
import {aoEnamel} from './aolacquer'

const brine=[0x5c4430,0xb7834d,0xe4bf81,0xf5d696,0xffedca,0xe3d2a4,0xa7bea1,0x8cb9a1]
const husk=[0x54412d,0xa8733e,0xe6b05b,0xffdc91,0xffebb3,0xeebb70,0xc99555,0xdcbb78]
const sea=[0x133141,0x254949,0x51745e,0x85986f,0xa5ad80,0x9db696,0x65a397,0x398b84]
const frost=[0x825a31,0xc99657,0xf6d38b,0xffde9c,0xffdda0,0xede0b7,0xedad5a,0xf1cc8f]
const sun=[0x533220,0xb05d23,0xe99736,0xfdc769,0xffeb9e,0xf2c561,0xe99d41,0xffe2a3]
const clasp=[0x20333b,0x6b482d,0xc08435,0x9f5728,0x439790,0x30554b,0xe0b15c,0xa3612e,0x6b432e]
const forest=[0x193b40,0x4b4637,0x8b704a,0xbd985c,0xd6bd7c,0xc9c273,0x92b78f,0x64ac93]
const flame=[0x542e20,0xbc732a,0xdf9e43,0xc78235,0xe6ac57,0xf6d387,0xedc26a,0xe09a3c]

function lock(b,path,w,dye,opt){
 const {d,n,m,k,tip=0,guide=X,crush=.56,curl=.277,root=.436}=opt
 const profile=[w*root,w*.876,w,w*.831,w*(.513+tip),w*.249,w*.087,.001]
 return volute(b,path,profile,dye,{
    n,m,crush,guide,twist:d*curl,flute:.143,grain:1,tilt:.081*cos(3*k),seed:k*.716
 })
}
function beard(b,fringe,small,d){
 // Five broad asymmetric billows on each side. The outermost pair is
 // swept up under the temples. The inner pair hangs well below the jaw.
 const curls=[
  [.156,2.633,.751,.681,brine,[[1.335,-2.166,-5.998],[1.237,-3.126,-5.711],[1.621,-4.316,-4.826],[1.352,-5.635,-3.927],[.843,-6.39,-2.648],[1.106,-6.623,-1.151],[1.678,-6.111,-.413]]],
  [.196,2.377,.783,.257,frost,[[2.166,-1.971,-5.613],[2.388,-3.289,-5.086],[2.791,-4.219,-3.937],[2.688,-4.982,-2.696],[2.295,-5.111,-1.233],[2.601,-4.79,.084],[3.045,-4.01,.462]]],
  [.268,2.199,.868,.487,brine,[[3.051,-1.687,-4.861],[3.628,-2.438,-4.541],[3.688,-3.323,-3.491],[3.727,-3.662,-2.172],[4.244,-3.816,-.57],[4.167,-3.157,.94],[3.851,-2.632,1.424]]],
  [.342,2.089,.882,.319,forest,[[3.893,-1.549,-3.744],[4.542,-2.317,-2.96],[4.539,-2.883,-1.689],[4.96,-3.117,-.15],[5.676,-2.842,.996],[5.831,-2.144,1.897],[5.473,-1.778,2.648]]],
  [.418,1.889,.667,.398,sea,[[4.5,-.842,-2.076],[5.031,-1.398,-1.333],[5.227,-2.016,-.146],[5.52,-2.035,1.47],[6.013,-1.437,2.559],[6.513,-1.04,3.36],[6.862,-1.043,4.467]]]
 ]
 for(const [k,[v,a,w,curl,dye,points]] of curls.entries()){
    const start=at(v,d*a,-.263)
    const path=[start,...local(points.map(([x,y,z],i)=>[x+.125*d*sin(i+k*.659)*i/7,y+.229*d*sin(k+i*.267)*i/7,z+.271*d*sin(i+3.11*k)*i/7]),d)]
    const n=small?12:19,m=small?24:36
    lock(b,path,w,dye,{d,n,m,k,curl,crush:.681})
    // Independent undercoat, visible between the split tips.
    const line=path.map(([x,y,z],i)=>{
       const t=i/7,h=sin(PI*t),j=.276*cos(k)
       return [x+d*(.159*t+.179*h+.343*t*t*sin(2*k)),y+h*.247+t*t*(j-.621),z+h*.899+t*t*(1.01-j)]
    })
    lock(b,line,w*.779,k===0?brine:k>2?sea:forest,{d,n:small?9:14,m:small?19:28,k:k+6,curl:curl-.511,crush:.857})
    // Fine, light split growing out of the first ridge. It is carried by
    // the same wind phase, has no bright flat card and curls independently.
    const fine=path.map(([x,y,z],i)=>{
       const t=i/7,g=sin(PI*t)
       return [x+d*(.173*g-.248*t+.149*sin(1.936*i)*g),y-.248*t*g-.39*t*t*cos(1.72*k),z-.642*g+.143*t*sin(k)]
    })
    lock(fringe,fine,.146+.036*sin(k),k>2?husk:frost,{d,n:small?7:11,m:small?20:31,k:k+3,curl:curl+.171,crush:.821,root:.251})
 }
}

function fall(b,small){
 const rootColors=[0x875333,0xa27449,0xdab06e,0xf7d18c,0xfed99e,0xdeb168,0xd4a363]
 const bright=[0x9e6c3b,0xb18049,0xedd48b,0xffdf9b,0xffebb1,0xf4d090,0xcd8f4c]
 const N=8
 for(let i=-N;i<=N;i++){
    const k=abs(i)/N,d=i<0?-1:1
    const v=.082+.101*k**1.27,a=d*(PI-1.116*k**.887)
    const root=at(v,a,-.215),mid=at(v-.003,a,.051),[x,y,z]=mid
    const C=sin(2.516*i+.271),D=cos(i*.978-.216),P=.191*D-.053
    const K=.83+.28*C-.29*k
    const arc=[root,mid,
       [x+.046*d,y-.273+.092*k,z-.135],
       [x+(.198+.175*k)*d+.058*D,y-.736+.213*k,z-.273-.09*C],
       [x+(.481+.213*k)*d+.167*C,y-1.192+.19*k,z-.251-.114*D],
       [x+(.774+.126*k)*d+.22*C,y-1.3-.535*K,z-.041+.128*C],
       [x+(.961+.091*k)*d+P,y-1.453-.799*K,z+.262+.063*C],
       [x+(.932-.113*k)*d+P,y-1.287-1.221*K,z+.719-.287*C]]
    const w=.314+.056*sin(i*1.153+.274)
    volute(b,arc,[.106,.191,w*.826,w,w*.67,w*.4,w*.149,.0004],i%3?rootColors:bright,
        {n:small?8:13,m:small?14:23,crush:.584,guide:X,twist:.417*d+.203*D,flute:.134,grain:1,tilt:-.26*k*d,seed:i*.49})
 }
}
function whisker(s,parts,hair,fringe,d){
 const small=s.w.compact
 const line=[at(.208,d*1.496,-.286),...local([
    [3.153,-.336,-5.446],[3.926,-.567,-5.922],[5.058,-1.191,-6.099],[6.281,-1.429,-5.617],
    [7.362,-1.12,-4.259],[8.006,-.411,-2.618],[7.966,.117,-1.254],[7.581,.147,-.668],
    [7.114,-.029,-.649],[6.987,-.24,-1.061],[7.101,-.333,-1.402]],d)]
 const path=new T.CatmullRomCurve3(line.map(p=>vec(...p)),false,'catmullrom',.477)
 const ribbon=volute(hair,line,[.236,.152,.122,.104,.093,.074,.052,.036,.017,.0005],sun,{
    n:small?11:18,m:small?53:83,crush:.731,guide:Y,twist:d*.776,flute:.062,grain:.557
 })
 // Mount locked into a raised roll of the jaw skin.
 const base=Array.from({length:9},(_,i)=>path.getPoint(.146*i/8).toArray())
 volute(parts.metal,base,[.186,.261,.288,.237,.223,.237,.197,.14],clasp,{
    n:small?18:28,m:18,guide:Y,crush:.91,twist:.06*d,flute:.061
 })
 const seam=Array.from({length:10},(_,i)=>path.getPoint(.031+.073*i/9).toArray())
 volute(parts.body,seam,[.227,.361,.321,.241,.207],[0x274e4b,0x467867,0x987349,0x583e2e],{n:19,m:11})
 const apex=path.getPoint(.118)
 parts.marks.egg(0x70c6a1,apex.x+d*.039,apex.y+.196,apex.z-.034,.106,.089,.136,0,13,0,-.943*d,.156*d)
 // Second fibre has a flattened, reed-like end and a more open S curve.
 const wisp=[at(.208,d*1.495,-.191),...local([
    [3.132,-.431,-5.414],[3.999,-.886,-5.976],[5.141,-1.631,-5.586],[6.548,-2.186,-4.344],
    [7.124,-1.919,-2.812],[7.081,-1.386,-1.131],[7.378,-1.24,.241],[7.826,-1.617,1.213],[7.773,-1.966,1.56]],d)]
 volute(fringe,wisp,[.103,.085,.061,.052,.037,.031,.022,.01,.0007],husk,{n:8,m:small?32:54,crush:.737,guide:Y,twist:.77*d})
}
export function aoLocks(s,parts){
 const {w}=s,small=w.compact
 const b=new Batch(),thin=new Batch()
 // A central turn prevents the mirror plane from opening into a V gap.
 lock(b,local([[0,-1.513,-6.027],[-.077,-2.362,-6.252],[-.16,-3.385,-6.012],[.167,-4.344,-5.287],[.084,-5.34,-4.23],[-.363,-6.461,-3.186],[-.242,-7.244,-1.857],[.31,-7.568,-.379],[.76,-7.432,.447]]),.916,brine,
     {n:small?15:23,m:small?32:45,d:-1,k:16,crush:.747,curl:.64})
 for(let d of pair){
    const begin=b.faces
    beard(b,thin,small,d)
    const w0=b.faces,t0=thin.faces
    whisker(s,parts,b,thin,d)
    if(__DEBUG__){
       parts.mark('beard'+d,b,begin,w0)
       parts.mark('gold'+d,b,w0)
       parts.mark('tgold'+d,thin,t0)
    }
    const reed=local([[.136,-1.582,-6.095],[.239,-2.481,-6.629],[.527,-3.718,-6.276],[.372,-4.583,-5.422],[.211,-5.797,-4.295],[.441,-6.692,-3.073],[.261,-7.148,-1.878]],d)
    lock(thin,reed,.178,husk,{d,n:10,m:31,k:9,crush:.741,curl:.643})
 }
 fall(b,small)
 return {b,thin}
}
export function finishHair(w,parts,{b,thin}){
 const m=aoEnamel(w,'hair')
 for(let [batch,name,detail] of [[b,'玄鳌 · 潮鬓',false],[thin,'玄鳌 · 春丝',true]]){
    const g=batch.draw(parts.parent,m)
    g.name=name;g.userData.flow=.384
    g.geometry.boundingSphere.radius+=.411
    batch.release()
    parts.extras.push(g)
    if(detail)parts.detailed.push(g)
 }
}

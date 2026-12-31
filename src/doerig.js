import {T,vec,PI,tau,abs,hypot,sqrt,sin,cos,min,max,smooth,lerp,mod,clamp,group} from './base'
import {skullAt} from './doeface'
import {hairSurface,deerSkin} from './doecoat'
import {pasterns,splits} from './doehooves'
const central=[
  ['躯干',0,1167,-34],['腰椎',0,1192,-554],['肩带',0,1181,518],
  ['颈椎 · 下',0,1211,627],['颈椎 · 上',0,1587,712],['枕骨',...skullAt]
]
function points(d,front){
 return front?[[d*144,1102,642],[d*149,795,508],[d*153,491,616],[d*159,149,604],[d*159,0,678]]:
   [[d*146,1191,-558],[d*135,823,-436],[d*161,516,-689],[d*166,152,-638],[d*168,0,-556]]
}
function insert(x,y,z,I,W,k){
 const d=x<0?0:1,front=z>=0,T=6+(front?0:10)+5*d
 let sum=0,idx=0
 function wt(i,w){
    if(w<.00003)return
    if(idx===4){
       let j=0
       for(let n=1;n<4;n++)if(W[k+n]<W[k+j])j=n
       if(w<=W[k+j])return
       sum-=W[k+j];sum+=w;W[k+j]=w;I[k+j]=i
    }else{
       I[k+idx]=i;W[k+idx]=w;sum+=w;idx++
    }
 }
 const r=abs(x),mask=front?smooth(z,270,456):smooth(-z,251,411)
 // Blend the limbs into the moving girdles. The belly between the legs
 // carries no lateral weight even when a hoof is well off the ground.
 const stride=(1-smooth(y,front?925:966,front?1305:1363))
 const hint=smooth(r,37,162)*.86+.14
 const hip=mask*stride*(1-smooth(y,827,1011)*(1-hint))
 if(hip>0){
    const v=front?smooth(y,705,934):smooth(y,695,965)
    const u=front?smooth(y,423,572):smooth(y,453,590)
    const a=smooth(y,103,189),b=smooth(y,56,111)
    wt(T,hip*v);wt(T+1,hip*(u-v));wt(T+2,hip*(a-u))
    wt(T+3,hip*(b-a));wt(T+4,hip*(1-b))
 }
 if(hip<1){
    const bend=smooth(z,272,563)*smooth(y+.506*(z-628),1147,1521)
    const neck=(1-hip)*bend
    const upper=smooth(y,1421,1748),joint=smooth(y,1756,1936)
    wt(3,neck*(1-upper));wt(4,neck*(upper-joint));wt(5,neck*joint)
    const torso=(1-hip)*(1-bend)
    const rear=smooth(-z,59,454),chest=smooth(z,88,541)
    wt(1,torso*rear);wt(2,torso*chest);wt(0,torso*(1-rear-chest))
 }
 if(!sum)throw Error('unweighted vertex')
 for(let i=0;i<idx;i++)W[k+i]/=sum
}
const spin=new T.Euler(),sideAxis=vec(1,0,0)
function about(b,pitch,yaw=0,roll=0){
 b.quaternion.setFromEuler(spin.set(pitch,yaw,roll,'YXZ'))
 return b
}
function link(a,b){
 b.position.subVectors(b.base,a.base).applyQuaternion(a.quaternion).add(a.position)
}
export function elkRig(root,palette){
 const bones=[]
 function node(title,x,y,z){
   const b=new T.Bone()
   b.name=title;bones.push(b)
   b.base=vec(x,y,z);b.position.copy(b.base)
   root.add(b)
   return b
 }
 const [trunk,hip,chest,neck,throat,skull]=central.map(row=>node(...row))
 const joints=[]
 for(let front of [true,false])for(let d of [-1,1]){
    const tag=(front?'前':'后')+(d<0?'右':'左')
    const [A,B,C,D,E]=points(d,front).map((p,i)=>node(tag+'肢 '+['近端','中段','管部','系','蹄'][i],...p))
    joints.push(leg(front?chest:hip,A,B,C,D,E,d,front))
    pasterns(D,front,palette)
    splits(E,front,palette)
 }
 const geo=deerSkin(insert),skin=new T.SkinnedMesh(geo,hairSurface())
 skin.name='九秋 · 连身皮毛'
 // Bind in millimetres, before the metre conversion at the instance.
 root.add(skin);root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 skin.bind(skeleton)
 skin.frustumCulled=false
 function mantle(batch,material,title,fit=insert){
    const g=batch.geo(),attr=g.attributes.position,n=attr.count
    batch.release()
    const ids=new Uint16Array(n*4),values=new Float32Array(n*4)
    for(let i=0;i<n;i++)fit(attr.getX(i),attr.getY(i),attr.getZ(i),ids,values,i*4,insert)
    g.setAttribute('skinWeight',new T.BufferAttribute(values,4))
    g.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
    const m=new T.SkinnedMesh(g,material)
    m.name=title;m.frustumCulled=false
    root.add(m)
    m.bind(skeleton,skin.bindMatrix)
    return m
 }
 function pose(t,state={}){
    const {phase=0,speed=0,feed=0,alert=0,bow=0,breath=1,yaw=0,pitch=0,lean=0,flight=0,rapture=0}=state
    const angle=tau*phase
    const walk=smooth(speed,.014,1.032),pace=smooth(speed,2.47,4.931)
    const alive=sin(2.174*t+.219)*breath,rock=sin(t*1.717+.49)*breath
    const gait=(1-pace)*sin(2*angle-.48)*walk
    const throwY=-cos(angle+.497)*pace
    const lift=gait*13.64+throwY*54.17-pace*32.71-walk*7.5
    trunk.position.copy(trunk.base)
    trunk.position.y+=lift-feed*49.318-bow*34.17+alert*18.36+rock*2.78
    trunk.position.x+=sin(angle)*14*walk
    const tip=feed*.114+bow*.061+sin(angle)*pace*.058-.017*alert
    about(trunk,tip,0,.147*lean+.016*gait)
    link(trunk,hip);link(trunk,chest)
    about(hip,tip-.046*gait,-.079*sin(angle)*walk,.146*lean+.054*cos(angle)*walk)
    about(chest,tip+.057*gait+.064*throwY,.077*sin(angle)*walk,.169*lean-.041*cos(angle)*walk)
    link(chest,neck)
    const a=smooth(feed,0,1),b=smooth(bow,0,1)
    const rise=.122*alert
    const nod=.018*alive+.043*gait-.173*throwY+.397*b-.113*pitch
    const y=yaw*(1-.882*a)
    neck.position.z+=158*a
    about(neck,nod+2.287*a-.148*alert,.26*y,-.251*y+.084*lean)
    link(neck,throat)
    throat.position.lerpVectors(neck.position,throat.position,1+.061*a)
    about(throat,.833*nod+.523*b+2.196*a-rise,.492*y,-.317*y)
    link(throat,skull)
    skull.position.lerpVectors(throat.position,skull.position,1+.037*a)
    about(skull,.031*alive+.07*gait-.104*throwY-.116*alert-.667*pitch+.833*b+.773*a,
       y,.039*rock-.066*y+.113*lean)
    for(let f of joints)f.pose(phase,walk,pace,feed,flight,state)
    if(state.springs)state.springs(joints)
 }
 return {pose,mantle,insert,trunk,hip,chest,neck,throat,skull,skin,skeleton,joints,bones}
}
// The elbow / carpus and stifle / hock bend in opposite directions.
// Solve the distal two links exactly and retain the cloven heel target.
function leg(parent,A,B,C,D,E,d,front){
 const p=vec(),q=vec(),k=vec(),mid=vec(),h=vec(),aim=vec()
 const ua=vec().subVectors(B.base,A.base),ub=vec().subVectors(C.base,B.base)
 const uc=vec().subVectors(D.base,C.base),ud=vec().subVectors(E.base,D.base)
 const L0=ua.length(),L1=ub.length(),L2=uc.length()
 ua.normalize();ub.normalize();uc.normalize();ud.normalize()
 const bias=front?-.423:.307,sg=front?1:-1,step=d<0?0:1
 const shift=step*.5+(front?.177:0)
 const result={A,B,C,D,E,d,front,contact:true,pose}
 function align(a,b,base){
    a.quaternion.setFromUnitVectors(base,aim.subVectors(b.position,a.position).normalize())
 }
 function pose(phase,w,fast,feed,flight,state){
    link(parent,A)
    const f=mod(phase+lerp(shift,(front?.304:0)+.123*step,fast))
    const duration=lerp(.631,.247,fast),t=clamp((f-duration)/(1-duration))
    const stride=state.stride??lerp(1094,3041,fast)
    const path=f<=duration?(.5*duration-f):(-.5*duration-t*(1-duration)+smooth(t))
    const swing=sin(PI*t),knee=swing*swing
    E.position.copy(E.base)
    E.position.x+=d*(feed*(front?158:34)+12.67*swing*w)
    E.position.z+=w*path*stride+(front?168:-56)*feed
    E.position.y+=w*(front?142:117)*knee*(1+1.421*fast)+flight*(front?126:148)
    result.contact=f<=duration||w<=.001
    const roll=knee*w*(.78-t)*1.746
    about(E,roll,0,0)
    if(state.foot)state.foot(result,E.position,f,duration)
    D.position.subVectors(D.base,E.base).applyQuaternion(E.quaternion).add(E.position)
    // Shoulder blades glide along the ribs before the foot leaves the
    // ground. Lower a girdle under load so the limb never telescopes.
    A.position.z+=w*(D.position.z-D.base.z)*(.118+.129*fast)
    const raw=D.position.distanceTo(A.position)
    const yieldLength=11.7*Math.log1p(Math.exp((raw-(L0+L1+L2-17.3))/11.7))
    A.position.lerp(D.position,yieldLength/raw)
    const axis=p.subVectors(D.position,A.position)
    const dist=axis.length(),offset=axis.x,angle=Math.atan2(axis.z,-axis.y)
    const maxBend=Math.acos(clamp((dist*dist+L0*L0-(L1+L2-1.5)**2)/(2*L0*dist),-1,1))
    const free=abs(bias)+.032*front+.127*feed+.241*knee*w
    const flex=free/(1+(free/max(.05,maxBend))**8)**.125
    const a=angle-sg*flex
    q.set(offset*.335,-cos(a)*L0,sin(a)*L0).setLength(L0)
    B.position.copy(A.position).add(q)
    const dx=k.subVectors(D.position,B.position).length()
    k.normalize()
    mid.set(0,k.z,-k.y).normalize()
    const proj=clamp((L1*L1+dx*dx-L2*L2)/(2*dx),-L1,L1)
    const offsetZ=sg*sqrt(max(0,L1*L1-proj*proj))
    C.position.copy(B.position).addScaledVector(k,proj).addScaledVector(mid,offsetZ)
    align(A,B,ua);align(B,C,ub);align(C,D,uc);align(D,E,ud)
 }
 return result
}

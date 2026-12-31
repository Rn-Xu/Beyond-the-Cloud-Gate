import {T,vec,sin,cos,abs,max,min,smooth,clamp,PI,tau} from './base'
import {relief} from './relief'
import white from '../assets/yuebai.skin'
import bind from '../assets/yuebaiRig.skin'
import {velvet} from './velvet'

export function whiteFox(root,baking=false){
 const bones=[],legs=[]
 function append(parent,name,x,y,z){
    const o=new T.Bone()
    o.name='月白 · '+name
    o.bind=vec(x,y,z);o.idInRig=bones.length
    o.position.copy(o.bind)
    if(parent)o.position.sub(parent.bind)
    ;(parent||root).add(o)
    bones.push(o)
    return o
 }
 const ribs=append(null,'脊',0,.529,-.023)
 const hips=append(ribs,'腰',0,.531,-.31)
 const nape=append(ribs,'颈',0,.589,.324)
 const skull=append(nape,'首',0,.771,.433)
 for(let d of [-1,1])for(let fore of [true,false]){
    const id=(d<0?'左':'右')+(fore?'前':'后')
    const q=append(null,id+'肢',d*.126,fore?.524:.544,fore?.271:-.333)
    const limb=append(q,id+'膝',d*.136,fore?.318:.329,fore?.223:-.239)
    const ankle=append(limb,id+'踝',d*(fore?.135:.144),fore?.114:.192,fore?.274:-.369)
    const pad=append(ankle,id+'爪',d*(fore?.136:.148),.042,fore?.317:-.311)
    legs.push({d,fore,q,limb,ankle,pad})
 }
 // Use a partition of unity on the branches. The roots of the tufts
 // and the skin beneath them receive matching skeletal weights.
 function fit(g,method){
    const p=g.attributes.position,L=p.count
    const I=new Uint16Array(4*L),W=new Float32Array(4*L)
    const put=(i,node,w)=>{if(w>.0000001){I[i]=node.idInRig;W[i]=w}}
    for(let k=0;k<L;k++){
       const x=p.getX(k),y=p.getY(k),z=p.getZ(k),h=abs(x),i=4*k
       if(!baking&&method==='coats'){
          if(bind.length!==L*8)throw Error('Stale fox skeleton')
          for(let j=0;j<4;j++){I[i+j]=bind[8*k+j];W[i+j]=bind[8*k+4+j]/255}
          continue
       }
       const fore=z>0
       const {q,limb,ankle,pad}=legs[(x<0?0:2)+(fore?0:1)]
       const coupling=fore?smooth(z,.071,.214):1-smooth(z,-.211,-.062)
       // The pad and lower leg move freely. At the armpit and the
       // stifle the influence fades to zero across the sternum, so
       // opposite feet never pull on the same strip of ventral fur.
       const anchor=smooth(h,.018,.142)*coupling
       const reach=(1-smooth(y,.32,.72))*anchor
       const free=1-smooth(y,.254,.297)*(1-(1-smooth(y,.274,.367))*smooth(h,.003,.106)*smooth(abs(z),.046,.165))
       const mount=method==='neck'?0:free+(1-free)*reach
       const middle=1-smooth(y,fore?.246:.26,fore?.42:.445)
       const leg=1-smooth(y,fore?.065:.123,fore?.192:.253)
       const toe=1-smooth(y,.014,.106)
       if(mount>0){
          put(i,q,mount*(1-middle));put(i+1,limb,mount*middle*(1-leg))
          put(i+2,ankle,mount*middle*leg*(1-toe));put(i+3,pad,mount*middle*leg*toe)
       }
       if(mount<1){
          const n0=(1-mount)*(1-(1-smooth(y,.448,.708))*smooth(.429-z,-.021,.331))
          const neck=fore?smooth(z,.075,.245)*n0:0
          const chin=smooth(y,.647,.821)*smooth(z,.181,.454)
          const back=fore?0:(1-smooth(z,-.362,-.072))*(1-mount)
          if(mount>0&&middle>0){
             const rear=neck+back
             put(i+2,ribs,1-mount-rear)
             put(i+3,fore?nape:hips,rear)
          }else{
             put(i+1,ribs,1-mount-neck-back)
             put(i+2,fore?nape:hips,fore?neck*(1-chin):back)
             put(i+3,skull,neck*chin)
          }
       }
       const s=W[i]+W[i+1]+W[i+2]+W[i+3]
       if(!s)throw Error('Unbound point '+k)
       for(let j=0;j<4;j++)W[i+j]/=s
    }
    g.setAttribute('skinIndex',new T.BufferAttribute(I,4))
    g.setAttribute('skinWeight',new T.BufferAttribute(W,4))
    return g
 }
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 function attach(g,mat,name,mode){
    const o=new T.SkinnedMesh(fit(g,mode),mat)
    o.name=name;root.add(o)
    o.bind(skeleton,new T.Matrix4())
    o.frustumCulled=false
    return o
 }
 const g=relief(white)
 g.setAttribute('atlas',new T.BufferAttribute(new Uint8Array(g.attributes.position.count),1))
 const skin=attach(g,velvet('pelt'),'月白 · 霜绒','coats')
 function pose(t,look,tilt,{bound=0,flight=0,run=0,stepPhase=0,step=0}={}){
    const breath=sin(t*2.736+.117)
    ribs.position.y=.529+.0051*breath+.031*bound
    ribs.rotation.x=.0084*breath-.052*flight*cos(run)
    hips.rotation.x=-.071*bound
    nape.rotation.set(-.247*tilt+.009*breath,.317*look,-.041*look,'YXZ')
    // Fold from the base of the neck. When dipping the nose the
    // throat extends slightly, so the mandible stays above the knot.
    skull.position.y=skull.bind.y-nape.bind.y+.048*smooth(-tilt,0,.49)
    skull.rotation.set(-.753*tilt-.016+.022*cos(2.163*t),.683*look,.032*sin(t*2.146)-.095*look,'YXZ')
    for(const {q,limb,ankle,pad,d,fore} of legs){
       const phase=run+(fore?0:2.832)+d*.371
       const sweep=sin(phase),lift=cos(phase)
       const hand=stepPhase+(fore?0:PI)+(d>0?PI:0)
       const stride=step*sin(hand),up=step*max(0,cos(hand))
       q.position.y=q.bind.y+.024*bound
       q.rotation.set(flight*((fore?-.206:.172)+(fore?.333:.229)*sweep)-.184*stride,d*flight*.054*lift,
         d*(.093*flight+.046*flight*cos(phase+.387)+.038*up),'ZXY')
       limb.rotation.x=flight*(fore?-.109+.271*lift:.247-.214*lift)+(fore?-.291:.318)*up
       ankle.rotation.x=flight*(fore?.328+.272*cos(phase+.367):-.536-.278*lift)+(fore?.351:-.418)*up
       pad.rotation.x=flight*(.182+.102*cos(phase+.71))-.357*up+.184*stride
    }
 }
 return {ribs,hips,nape,skull,bones,legs,skeleton,skin,attach,pose}
}

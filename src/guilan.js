// 桂生. The same folded osmanthus floret grows along the antlers and
// beside hoof prints. Every stem is attached to a tine or an actual
// terrain triangle. No particle is used in place of an open flower.
import {T,PI,tau,half,sin,cos,sqrt,abs,min,max,hypot,floor,clamp,smooth,lerp,col,vec,tint,rng,surface,Batch,mesh,group,lit,glow,WHITE} from './base'
import {pair,turn} from './craft'
import {sweep,X,Y} from './carving'
import {crests} from './antlers'
const stem=0x5b5326,tea=0x386245,moth=0xafb537
function leaf(b,p,a,h,w,lift,c){
 const [x,y,z]=p
 const map=(u,v)=>{
    const k=sin(PI*v)**.69,L=h*(.18*v+.719*v**.88),j=2*u-1
    const edge=w*k*(j-.11)*(1+.087*cos(v*PI*12))
    const H=lift*v+.38*h*k+w*k*(.31-.43*abs(j))
    return [x+edge*cos(a)+L*sin(a),y+H,z-edge*sin(a)+L*cos(a)]
 }
 b.add(surface(4,8,(u,v)=>{
   const shade=col(c).lerp(col(0xb1b963),.174*v+.187*smooth(u,.23,.96))
   return [...map(u,v),u,v,shade.multiplyScalar(u===.5?1.39:.687+.437*v)]
 }),WHITE)
 b.rod(0x74904d,p,map(.5,.31),.0012,.0009,0,5)
}
function flower(b,tip,a,r,hue){
 const [x,y,z]=tip
 const u=vec(sin(a)*.582,.73+.141*sin(1.283*a),cos(a)*.549).normalize()
 const v=vec(cos(a),0,-sin(a)),w=vec().crossVectors(u,v).normalize()
 const col0=col(hue),col1=col(0xffedaf)
 for(let i=0;i<4;i++){
    const angle=tau*i/4+.17*cos(.2*i+a),c=cos(angle),s=sin(angle)
    b.add(surface(4,5,(U,t)=>{
       const e=U*2-1,q=r*e*(.014+.436*sin(PI*t**1.227)**.566)
       const H=r*(.144+.614*t-.347*t*t+.114*e*e*sin(t*PI)+.11*sin(i*3.47+a)*t)
       const d=(.089+.936*t)*r
       const rx=c*d+s*q,rz=s*d-c*q
       const shade=col0.clone().lerp(col1,.723*smooth(t,.244,.953)).multiplyScalar(.576+.457*t+.121*sin(U*PI))
       return [x+rx*v.x+rz*w.x+H*u.x,y+rx*v.y+rz*w.y+H*u.y,z+rx*v.z+rz*w.z+H*u.z,U,t,shade]
    }),WHITE)
 }
 b.egg(0xbc6437,x+.17*r*u.x,y+.17*r*u.y,z+.17*r*u.z,.21*r,.26*r,.21*r,0,7)
 for(let q of pair){
    const dx=q*r*.082
    b.egg(0xffd77b,x+.31*r*u.x+dx*v.x,y+.31*r*u.y,z+.31*r*u.z+dx*v.z,.084*r,.15*r,.095*r,0,6)
 }
}
export function blossomSprig(seed=194){
 const b=new Batch(),r=rng(seed)
 const line=[[0,-.015,0],[.011,.024,.006],[-.007,.083,.011],[.014,.143,.019]]
 sweep(b,line,[.003,.0028,.0024,.002],[stem,0x779942],1,6,11,X)
 for(let i=0;i<5;i++){
    const a=i*2.417+1.214
    const from=i<2?line[1]:line[2]
    const tip=[from[0]+.043*sin(a),from[1]+r(.047,.092),from[2]+.053*cos(a)]
    b.rod(stem,from,tip,.0025,.0017,0,6)
    const len=i<2?.091:.055
    leaf(b,from,a-.76,len,len*.211,r(-.023,.027),i%2?tea:0x627835)
    flower(b,tip,a,r(.022,.029),i%3?0xec9539:0xe36a39)
    const q=[tip[0]+.028*cos(a),tip[1]-.021,tip[2]+.019*sin(a)]
    b.rod(stem,tip,q,.0014,.0009,0,4)
    flower(b,q,a+1.814,r(.014,.022),i%3?0xffcf65:0xf19943)
 }
 leaf(b,line[3],.312,.061,.015,.057,0x789647)
 return b.geo()
}
function batch(p,g,n,name){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:13,specular:0x19130c})
 m.onBeforeCompile=q=>{
    q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
      float pollen=smoothstep(.037,.683,diffuseColor.r-diffuseColor.b);
      outgoingLight+=diffuseColor.rgb*(.08+.681*pollen);
      #include <opaque_fragment>
    `)
 }
 const o=new T.InstancedMesh(g,m,n)
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.count=0;o.name=name;o.frustumCulled=false;p.add(o)
 return o
}
function seeds(antlers,g){
 // Use actual branch knots to keep the clusters on the antlers as the
 // head turns. The asymmetry keeps both sides individually recognisable.
 const list=[]
 for(let d of pair){
    for(let [n,i,a] of [[0,4,.07],[0,6,.536],[1,3,-.103],[3,3,-.576],[4,1,.971],[5,1,.134]]){
       if(d===1&&n===4||d===-1&&n===5)continue
       const [x,y,z]=crests[n].points[i]
       list.push({x:d*x,y,z,q:new T.Quaternion().setFromEuler(new T.Euler(a,d*(i*.91),-d*(.311+.182*n))),
          lag:.421*(y-280)/400,k:(n===0?.735:.517)*(.846+.172*cos(i*7.53))})
    }
 }
 const o=batch(antlers.root,g,list.length,'丹桂 · 角上春')
 const R=new T.Matrix4(),P=vec(),size=vec(),breeze=new T.Quaternion()
 return (t,since,visible)=>{
    o.visible=visible&&since>0
    if(!o.visible)return
    let id=0
    for(const m of list){
       const u=smooth(since,m.lag,m.lag+.64)
       if(!u)continue
       P.set(m.x,m.y,m.z)
       size.setScalar(1000*u*m.k*(1+.128*sin(PI*u)))
       breeze.setFromAxisAngle(axis,.079*sin(2.17*t+m.x*.011)).premultiply(m.q)
       R.compose(P,breeze,size)
       o.setMatrixAt(id++,R)
    }
    o.count=id;o.instanceMatrix.needsUpdate=true
 }
}
const axis=vec(0,0,1)
export function guilan(stag){
 const {s,model,path,driver,life}=stag,{w,p}=s
 const g=blossomSprig(),sprig=seeds(model.antlers,g)
 const n=w.compact?33:52,slots=Array.from({length:n},()=>({p:vec(),a:0,t:-100,k:1}))
 const flowers=batch(p,g,n,'蹄下桂花')
 const matrix=new T.Matrix4(),ori=new T.Quaternion(),scale=vec(),euler=new T.Euler(0,0,0,'YXZ')
 let idx=0
 const contact=[true,true,true,true]
 const last=Array.from({length:4},()=>vec(99,0,0))
 function bud(x,z,t,h,bias=0){
    const item=slots[idx++%n]
    const angle=cos(81.37*x+z*41.51)
    item.p.set(x,s.elevation(x,z),z);item.t=t;item.a=h+2.127*angle+bias
    item.k=.673+.186*cos(x*36.88+z*.758)+.161*sin(t*14.5)
    if(bias)item.k*=.736
 }
 function plant(t){
    const f=model.root.rotation.y
    for(let i=0;i<4;i++){
       const a=model.rig.joints[i],pt=path.samples[i]
       if(!contact[i]&&a.contact&&last[i].distanceToSquared(pt)>.064&&driver.profile.v>.431){
          const x=pt.x+.146*a.d*cos(f),z=pt.z-.146*a.d*sin(f)
          bud(x,z,t+.096,f)
          if(i===1||i===2)bud(x+.103*sin(f),z+.103*cos(f),t+.247,f,1)
          last[i].copy(pt)
       }
       contact[i]=a.contact
    }
 }
 function burst(t){
    const base=model.root.position
    const h=model.root.rotation.y
    for(let i=0;i<18;i++){
       const a=i*tau/18
       const u=.64*sin(a)*(1+.32*sin(5*a)),v=1.217*cos(a)
       bud(base.x+u*cos(h)+v*sin(h),base.z+v*cos(h)-u*sin(h),t+.741+.057*i,a)
    }
 }
 function reset(){
    idx=0;for(let o of slots)o.t=-100
    for(let q of last)q.set(99,0,0)
 }
 function update(t){
    if(life.flower&&model.root.visible)plant(t)
 }
 w.actors.push(({t,pos})=>{
    const visible=life.flower&&model.root.visible
    sprig(t,t-(life.bloomAt??-34),visible)
    flowers.visible=visible&&pos.distanceToSquared(p.position)<42*42
    if(!flowers.visible)return
    let count=0
    for(const m of slots){
       const u=t-m.t
       if(u<0||u>14.17)continue
       const k=smooth(u,0,.53)*(1-smooth(u,10.33,14.17))*m.k
       if(k<.006)continue
       const a=.124*sin(2.2*t+m.p.x)+.061*sin(t*3.64+m.p.z)
       ori.setFromEuler(euler.set(.111+a*.31,m.a,a))
       scale.set(k,k*(1+.079*sin(2.79*t+m.a)),k)
       matrix.compose(m.p,ori,scale)
       flowers.setMatrixAt(count++,matrix)
    }
    flowers.count=count;flowers.instanceMatrix.needsUpdate=true
 })
 return {burst,update,reset,flowers,slots}
}

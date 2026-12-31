import {T,PI,half,tau,rng,lerp,smooth,min,max,sin,cos,abs,sqrt,group,col,vec,tint,lit,surface,WHITE,Batch} from './base'
import {pair,weld,wire} from './craft'
import {shell,sweep,side,pa,ramp,Y} from './carving'
import {nacre} from './reefstone'

// Slender schooling fish. The tail fin bifurcates and two threads trail
// from the pelvic fins. Flex happens before the rigid instance transform.
function fry(){
 const b=new Batch(),ice=0xc3fffe,sky=0x4bbdf9,teal=0x146b91,ink=0x0b223a
 const c=ramp([0x091c3c,0x155295,0x26ceee,ice,0xfffcbe])
 shell(b,[[-.122,.002,.004,-.004],[-.089,.007,.008,-.008],[-.061,.012,.011,-.014],[-.024,.022,.026,-.023],
    [.009,.026,.034,-.026],[.048,.025,.029,-.025],[.073,.021,.022,-.013],[.096,.011,.009,-.004],[.101,.001,.004,.003]],
   (q,v,p,[x,y,z])=>{
     const stripe=smooth(abs(y-.003-.003*sin(z*36)),0,.008)
     const k=c(.162+.551*(1-q)*.5+.289*(1-stripe)+.119*sin(v*14.61)**4)
     return k.lerp(col(0xffc562),smooth(v,.566,.911)*.561*(1-stripe))
   },12,19)
 for(let d of pair){
   b.egg(ink,.017*d,.007,.073,.008,.009,.009,0,9)
   b.egg(ice,.023*d,.01,.077,.003,.004,.004,0,6)
   b.add(surface(5,6,(u,v)=>{
      const y=d*(.058*v*v+.007*v),w=.02*(1-v)+.016*sin(v*PI)
      return [.003*sin(4*v),y,-.089-.097*v+w*u,u,v,col(sky).lerp(col(ice),u*.416+v*.571)]
   }),WHITE)
   sweep(b,side([[.021,-.003,.032],[.04,-.014,.006],[.044,-.021,-.049]],d),[.003,.01,.0017],[ice,sky,teal],.19,5,6)
   b.tube(0xffdc72,side([[.013,-.017,.027],[.015,-.041,-.019],[.02,-.037,-.11],[.027,-.051,-.161]],d),.0024,9,4,.0007)
 }
 b.add(surface(3,7,(u,v)=>[0,.011+(1-v)*.016+u*.046*v,.039-.111*v,u,v,u>.8?ice:sky]),WHITE)
 return b.geo()
}
function fishMat(w){
 const base=nacre(w),m=base.clone()
 m.customProgramCacheKey=()=>'glassfish-bend-3'
 m.onBeforeCompile=s=>{
    base.onBeforeCompile(s)
    s.vertexShader='uniform float refTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float push=smoothstep(.052,.238,.054-position.z);
       float yaw=sin(position.z*37.1-refTime*9.153+float(gl_InstanceID)*1.437);
       transformed.x+=push*.043*yaw;
       transformed.z+=push*.012*yaw*yaw;
    `)
 }
 return m
}
export function school(w,p,reef){
 const N=w.compact?16:24,bank=new T.InstancedMesh(fry(),fishMat(w),N)
 const rnd=rng(6161),fish=[],head=vec(),motion=vec(),forward=vec(),at=vec(),next=vec(),eye=vec(),body=new T.Object3D()
 bank.frustumCulled=false;bank.visible=false;bank.name='流光银鱼';p.add(bank)
 for(let i=0;i<N;i++){
    const a=i*2.3982,h=i%2,k=i>>1
    fish.push({h,k,f:sin(a),v:cos(a),offset:rnd(0,tau),size:rnd(.784,1.404),a:k*.119+h*PI})
    bank.setColorAt(i,new T.Color(h?0xffddb3:0xb3fffa))
 }
 const trail=[null,null],mark=[null,null]
 // A branch casts a current. Pass along the silhouette in front of the
 // coral, in the direction originally drawn, then rejoin the upper ring.
 const sample=(f,t,out,r)=>{
    const {f:l,h,v,k,a}=f,age=r.elapsed(h?'coral-east':'coral-west')
    const q=t*.281-a
    const radius=4.772+l*.327+.093*cos(q*7+v)
    out.set(sin(q)*radius,-4.311+.411*v+.246*sin(q*3+l*4.15),-3.312+(2.683+.227*v)*cos(q))
    if(!trail[h]||k>=5)return
    const clock=age-3.13-.431*k
    if(clock<0||clock>10.7)return
    const u=smooth(clock,.518,9.07)
    trail[h].getPoint(u,head)
    const tray=reef.trays[h],c=cos(tray.tree.rotation.y),s=sin(tray.tree.rotation.y)
    const x=head.x,b=head.z+.471+.154*k
    head.set(x*c+b*s,head.y,x*-s+b*c).add(tray.tree.position).add(tray.pose.position)
    const stay=smooth(clock,0,2.531)*(1-smooth(clock,7.579,10.7))
    out.lerp(head,stay)
 }
 function tick({t,pos}){
    const r=w.realm
    eye.copy(pos).sub(p.position)
    bank.visible=eye.y<4&&eye.y>-12.49&&eye.lengthSq()<16.9**2
    if(!bank.visible||!r)return
    for(let h=0;h<2;h++){
       const q=reef.trays[h]
       if(q.mark!==mark[h]){
          mark[h]=q.mark
          trail[h]=q.plant?new T.CatmullRomCurve3(q.plant.chain):null
       }
    }
    const {root}=reef.king
    let count=0
    for(const f of fish){
       sample(f,t,at,r);sample(f,t+.074,next,r)
       forward.subVectors(next,at).normalize()
       // Avoid the tower, the two new branches and the observer.
       const d=hypot3(at.x-root.position.x,at.y-root.position.y-3.56,at.z-root.position.z+.844)
       if(d<1.24)at.y+=1.264-d
       let ds=at.distanceTo(eye)
       if(ds<1.461){
          motion.subVectors(at,eye).normalize()
          at.addScaledVector(motion,.703*(1-smooth(ds,.322,1.461)))
       }
       at.y=min(at.y,-3.432)
       const gain=smooth(at.distanceTo(eye),.387,.853)
       const u=w.collision.body(at.x+89,at.y+22,at.z-30,false,true,.298)
       const scale=smooth(u,.091,.263)*f.size*gain
       body.scale.setScalar(scale)
       body.position.copy(at)
       body.rotation.set(-Math.asin(clampY(forward.y)),Math.atan2(forward.x,forward.z),.151*f.v+.117*sin(3*t+f.offset),'YXZ')
       body.updateMatrix();bank.setMatrixAt(count++,body.matrix)
    }
    bank.instanceMatrix.needsUpdate=true
 }
 w.actors.push(tick)
 return bank
}
const hypot3=(x,y,z)=>sqrt(x*x+y*y+z*z),clampY=n=>min(.934,max(-.934,n))

import {T,PI,tau,half,sin,cos,atan2,abs,max,min,hypot,smooth,clamp,lerp,damp,wrap,vec,group} from './base'
import {Batch,flat,WHITE} from './base'
import {houseCat,stepLength} from './banxia'
import {penumbra} from './penumbra'
import {point} from './interest'
const start=[-.794,-2.363,PI]
const hearth=[-.625,-.062,PI]
const routes={
 herbs:[-2.113,3.452,-.854],tea:[-1.424,-1.438,-2.072],
 brew:[-2.269,1.657,-1.19],shrine:[2.473,.941,2.221],letter:[.755,1.834,.859],
 rest:[1.166,-2.247,-2.032],hello:start
}
const targets={
 herbs:['开柜采药','Find moonwort',-3.165,1.432,44.376],
 tea:['案前煮茶','Pour spring tea',-3.584,1.528,37.615],
 brew:['开炉炼丹','Light the furnace',-4.63,1.895,42.274],
 shrine:['照屋脊画猫耳','Trace the roof ears',4.365,1.565,39.449],
 letter:['展信钤印','Read and seal the letter',2.601,1.547,43.226]
}
function recipe(r){
 return !r.has('herb')?'herbs':!r.has('tea')?'tea':!r.has('elixir')?'brew':!r.has('puppet')?'shrine':'letter'
}
// Lane for the guide's own paws. These tests never stop or displace the
// traveller. All corners have room to turn around with a full-length tail.
function safe(x,z){
 return x>=-2.596&&z>=-3.847&&z<=3.821&&(x<=1.729||x<=2.703&&z>=.652&&z<=1.884)&&
 !(x< -1.672&&z< -1.16)&&!(x>1.026&&z>2.14)
}
// Brief gold toe marks. One instanced mesh, each heel strikes only once.
function prints(p,y){
 const b=new Batch()
 b.egg(0xffb953,0,0,-.005,.045,.003,.031,0,14)
 for(let i=0;i<4;i++){
   const a=(i-1.5)*.593
   b.egg(0xffed8f,.069*sin(a),0,.055*cos(a),.0126,.003,.0189,0,8,0,a)
 }
 const m=flat(WHITE,{vertexColors:true,transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending})
 const o=new T.InstancedMesh(b.geo(),m,10),q=new T.Object3D()
 o.frustumCulled=false;o.visible=false;o.name='寻药 · 足印';p.add(o)
 const pool=Array.from({length:10},()=>({t:-100}))
 let slot=0
 return {
   clear(){for(let a of pool)a.t=-100},
   step(t,P,angle,side){
      const a=pool[slot++%pool.length]
      a.t=t;a.angle=angle
      a.x=P.x+.117*side*cos(angle)-.186*sin(angle)
      a.z=P.z-.117*side*sin(angle)-.186*cos(angle)
   },
   animate(t,show){
      o.visible=false
      if(!show)return
      let count=0
      for(let a of pool){
         const h=t-a.t
         if(h<0||h>3.06)continue
         q.position.set(a.x,y+.0075,a.z);q.rotation.y=a.angle
         q.scale.setScalar(smooth(h,0,.181)*(1-smooth(h,1.612,3.06)))
         q.updateMatrix();o.setMatrixAt(count,q.matrix)
         count++
      }
      o.count=count;o.visible=count>0
      if(count)o.instanceMatrix.needsUpdate=true
   }
 }
}
export function catGuide(s,y){
 const {w,p}=s
 const rig=houseCat(w,p),{root,head}=rig
 const shade=penumbra(root)
 shade.at(0,.001,0,.981,1.577,.65)
 shade.at(0,.001,.247,.728,.87,.59)
 for(let d of [-1,1]){
    shade.at(.103*d,.001,.219,.371,.431,.61)
    shade.at(.121*d,.001,-.192,.371,.487,.617)
 }
 shade.finish()
 const track=prints(p,y)
 const P=root.position
 let reach=.483,active=false,aim='hello',via=false,arrived=false,idle=0,walk=0,cycle=0,sit=1,pose=PI,heading=0,tilt=0,lean=0
 let ready=-10,last=-10,petted=-10,total=0,stop=0,wait=false,atRest=0,pace=0,spin=0,prev=-10
 function reset(){
    track.clear()
    P.set(start[0],y+.003,start[1]);pose=root.rotation.y=start[2]
    sit=1;cycle=heading=tilt=walk=lean=0
    active=via=wait=false;arrived=true;aim='hello'
    total=atRest=pace=spin=stop=0;last=ready=petted=prev=-10
 }
 reset()
 const q=point(s,'banxia',[0,.696,.159],'摸摸半夏','Pet Banxia',(r,j)=>{
    if(j.t-petted<1.256)return
    petted=j.t
    const first=r.obtain('banxia')
    const goal=recipe(r)
    if(first||goal!=='letter'){
       active=true
       aim=goal;via=false;arrived=false;idle=0;ready=j.t+1.278
       const lines={
         herbs:['跟好我，月见草藏在后排的小药屉。','Follow me to the little drawer at the back.'],
         tea:['有了月见草，还缺一盏春茶。','We have moonwort. Let’s brew the tea.'],
         brew:['药材齐了，带你去找丹炉。','All set. Come to the furnace.'],
         shrine:['楼梯下也有一座小院。看屋脊上的猫耳，照着画一笔。','There is a little court under the stairs. Trace the two ears on the roof.'],
         letter:['去灯下，师父给你留了一封信。','Your teacher left a letter beside the lamp.']
       }
       r.message('守药灵狸 · 半夏','Banxia',...lines[goal],4.6)
    }else{
       r.message('半夏','Banxia','咕噜，咕噜……','Prrrrr…')
    }
    w.sound.event('arrive')
 },{parent:root,range:3.59,aim:.779,weight:-.34,tolerance:.243,
     when:(r,j)=>!j.fly&&j.pos.y<3.497&&j.pos.y>1.614&&j.pos.z>35.077&&!w.borrow?.on})
 // Project motion half a step ahead. Pick the clearest arc, including
 // sideways hops if the traveller tries to cross the cat's path.
 function steer(x,z,u,v,angle,dt,flee,desired,cap){
    let best=-Infinity,dir=angle
    const R=flee?.71:reach
    for(let i=0;i<24;i++){
       const a=angle+(i%2?1:-1)*Math.ceil(i/2)*tau/24
       const h=sin(a),k=cos(a)
       if(!safe(P.x+h*.092,P.z+k*.092))continue
       let cost=2.3*cos(a-angle)+.41*cos(a-pose)
       if(!safe(P.x+h*R,P.z+k*R))cost-=3.1
       const dx=P.x+h*R-x-u*.232,dz=P.z+k*R-z-v*.232
       const dist=dx*dx+dz*dz
       cost-=3.434/(.152+dist)
       if(cost>best){best=cost;dir=a}
    }
    if(!flee&&best< -1.947&&cap<1.46)desired=0
    const old=pose
    pose+=clamp(wrap(dir-pose),-dt*(flee?11:6.31),dt*(flee?11:6.31))
    spin=abs(pose-old)
    pace=damp(pace,desired*(flee?1:smooth(cos(dir-pose),.039,.876)),flee?21:9.41,dt)
    let distance=pace*dt
    const move=flee?dir:pose
    const a=P.x+distance*sin(move),b=P.z+distance*cos(move)
    if(safe(a,b)){P.x=a;P.z=b}else distance=0
    cycle+=(distance+.079*spin)/stepLength
    const heel=Math.floor(total/.354)
    total+=distance
    if(active&&Math.floor(total/.354)>heel&&w.journey.t-petted>1.071)track.step(w.journey.t,P,pose,heel%2?1:-1)
    walk=damp(walk,smooth((distance+.086*spin)/dt,.056,1.17),14,dt)
 }
 function tick(dt){
    const j=w.journey,r=w.realm,t=j.t
    const tiny=w.borrow?.on
    const x=j.pos.x,z=j.pos.z-40
    if(abs(x)>11||abs(z)>13||j.pos.y>4.966){
       if(t-last>8&&aim!=='hello')reset()
       return
    }
    last=t
    let u=j.vel.x,v=j.vel.z
    if(j.fly){u=0;v=0}
    const dx=P.x-x,dz=P.z-z,d=hypot(dx,dz),speed=hypot(u,v)
    const ahead=clamp((dx*u+dz*v)/max(.01,speed**2),0,.486)
    const dist=hypot(dx-ahead*u,dz-ahead*v)
    const watching=j.pos.y>(tiny?.62:1.405)&&j.pos.y<3.291&&z> -4.701
    const flee=watching&&(d<.926||dist<.943&&d<2.244&&speed>1.01)
    if(active&&recipe(r)!==aim){
       aim=recipe(r);arrived=false;via=false;ready=t+1.084;idle=0
    }
    if(active&&aim==='letter'&&r.has('letters')){active=false;idle=0}
    if(!active){
       idle+=dt
       if(idle>19.064&&d>2.431&&watching){
          const order=['hello','rest','letter','brew','tea']
          aim=order[(order.indexOf(aim)+1)%order.length];idle=0;arrived=false;via=false
       }
    }
    let [gx,gz,yaw]=routes[aim]
    if(P.x< -1.63&&gz< -1.149||P.z< -1.151&&gx< -1.647)via=true
    if(aim==='shrine'&&P.z<.59&&P.x<1.283){gx=1.336;gz=1.121}
    if(P.x>1.728&&aim!=='shrine'){gx=1.172;gz=1.08}
    if(via&&hypot(P.x-hearth[0],P.z-hearth[1])<.491)via=false
    if(via){gx=hearth[0];gz=hearth[1]}
    let left=hypot(P.x-gx,P.z-gz)
    if(flee||left>.417)arrived=false
    if(!via&&!arrived&&left<.158){arrived=true;stop=t}
    if(watching&&d<3.326)wait=false
    if(active&&(d>4.066||!watching))wait=true
    if(!active)wait=false
    reach=min(.483,left)
    const moving=!arrived&&!wait&&t>ready
    let turning=false
    if(flee){
       // Resolve both a direct approach and a near pass without moving
       // through the predicted body of the visitor.
       const a=speed>1?atan2(u,v):atan2(dx,dz)
       const side=dx*cos(a)-dz*sin(a)
       const target=speed>1?a+(side>=0?1:-1)*1.562:atan2(dx,dz)
       steer(x,z,u,v,target,dt,true,min(3.683,max(1.284,speed*.803+.46)),d)
    }else if(moving){
       steer(x,z,u,v,atan2(gx-P.x,gz-P.z),dt,false,(active?1.277:.932)*smooth(left,.033,.559),d)
    }else{
       const greet=t-petted<1.225
       const interested=watching&&(wait&&d<7.19||d<3.89&&(greet||!active||t-stop<.867))
       const want=interested?atan2(-dx,-dz):yaw
       const step=clamp(wrap(want-pose),-3.891*dt,3.891*dt)
       turning=abs(step)>1.183*dt&&abs(wrap(want-pose))>.269&&!greet
       pose+=step;cycle+=abs(step)*.154/stepLength
       pace=0;walk=damp(walk,turning?.46:0,10,dt)
    }
    atRest=walk<.183&&!moving&&!flee&&!turning?atRest+dt:0
    sit=damp(sit,atRest>.256?1:0,6.77,dt)
    const gaze=watching?smooth(4.953-d,0,2.038):0
    const facing=wrap(atan2(-dx,-dz)-pose)
    heading=damp(heading,clamp(facing,-.979,.979)*gaze*(1-.628*walk)*smooth(PI-abs(facing),.033,.781),6.721,dt)
    const dy=j.pos.y-y-.714
    tilt=damp(tilt,clamp(atan2(dy,d)*.756,-.37,.554)*gaze*(1-.593*walk)*smooth(PI-abs(facing),.312,1.97),7.31,dt)
    lean=damp(lean,clamp(heading*.21+sin(1.24*t)*.051,-.143,.143)*gaze,4.8,dt)
    root.rotation.y=pose
 }
 function goal(){
    if(!active)return null
    if(arrived){
       const [zh,en,...v]=targets[aim]
       return {id:0,zh,en,pos:vec(...v)}
    }
    return {id:0,zh:'跟随半夏',en:'Follow Banxia',pos:vec(P.x,y+.862,40+P.z)}
 }
 w.cat={...rig,q,tick,reset,goal,get state(){return {active,aim,arrived,via,walk,wait,pace,total,cycle,sit,pose,atRest}}}
 w.actors.push(({pos,t,vr})=>{
    const dist=(pos.x-P.x)**2+(pos.y-y-.676)**2+(pos.z-40-P.z)**2
    root.visible=dist<(w.compact?21:31)**2&&pos.y> -1.36
    track.animate(t,root.visible)
    if(!root.visible)return
    if(dist>66&&t>=prev&&t-prev<1/12)return
    prev=t
    const delta=t-petted
    const pet=smooth(delta,.016,.247)*(1-smooth(delta,.639,1.284))
    const paw=active&&arrived&&t-stop<5.611&&t-stop>0?
      smooth(t-stop,.762,1.114)*(1-smooth(t-stop,2.366,2.921))*(.921+.079*sin(11.47*t)):0
    rig.animate({t,sit,walk,cycle,pet,paw,yaw:heading,pitch:tilt,roll:lean})
    q.at.copy(head.position);q.at.z+=.083
 })
}

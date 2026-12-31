import {T,PI,tau,half,sin,cos,hypot,min,max,abs,wrap,clamp,lerp,damp,smooth,vec,group} from './base'
import {homeMooring} from './windship'
import {helmBounds} from './airchart'
import {platform,blocked} from './flight'
import {point} from './interest'

const stopControl={key:'ship-stop',zh:'停舟离舵',en:'Drop anchor'}
const courseControl={key:'ship-course',zh:'中途落锚',en:'Stop cruise'}
const homeControl={key:'ship-hold',zh:'中途落锚',en:'Stop return'}
export function captains(w){
 const boat=w.ship,j=w.journey,r=w.realm
 const {root,space,chart,helm}=boat,H=homeMooring,P=root.position
 const centre=vec(H.x,H.y,H.z),from=vec(),velocity=vec()
 const limits=helmBounds
 const safeAtPort=chart.altitude(H.x,H.z)+.042
 let yaw=0,tiller=0,command=0,passage=null,clear=false
 let edge=-30,held=-30,active=false,beckoned=-1
 function atPort(){return !clear&&P.distanceToSquared(centre)<.000019&&abs(wrap(yaw))<.0007}
 function reset(){
    active=clear=false;passage=null;beckoned=-1
    velocity.set(0,0,0);yaw=tiller=0;command=0
    P.copy(centre);root.rotation.y=0;space.sync()
    boat.turn=boat.rate=0
 }
 function anchor(quiet=false){
    if(!active&&!passage)return
    const onWheel=active
    active=false;passage=null;velocity.set(0,0,0);command=P.y
    if(onWheel){j.vel.set(0,0,0);j.speed=0}
    if(!quiet){
       w.sound.event('stone',1)
       r.message('落锚','At anchor','可以在甲板走动、进舱、垂钓或召剑离船。再碰罗盘可掌舵。','Walk the deck, fish or fly off. Use the compass again to steer.')
    }
 }
 function aboard(){
    return !j.fly&&!j.arm&&!j.riding&&!w.borrow?.on&&!w.moon?.race&&P.distanceToSquared(j.pos)<16.5**2&&space.support(j.pos.x,j.pos.y-j.eyeH,j.pos.z,.236)
 }
 function take(){
    if(!aboard()||j.mode!=='play')return false
    w.ink?.reset()
    const a=space.attach(j.pos)
    if(a.y>2.421||a.z< -7.76||a.z> -3.31)return false
    active=true;passage=null
    velocity.set(0,0,0);j.vel.set(0,0,0);j.speed=0
    command=clear?P.y:safeAtPort
    held=-30;edge=-30
    w.sound.event('arrive')
    r.message(clear?'接过船舵':'扶摇离岸',clear?'At the helm':'Under way',
      j.vr?'左手捏住前推或用摇杆行船。轻捏落锚，双手捏合返航。':'朝想去的方向前行。停舟后能自由走动。按返航可在归途中逛船。',
      j.vr?'Push a left pinch to sail. Tap to stop. Pinch both hands to return.':'Face a heading and move. Stop or set a course home to walk on deck.',6.7)
    r.obtain('captain')
    return true
 }
 function pace(){
    if(r.air===1)return .678
    if(r.air===2)return j.vr?1.109:1.263
    return 1
 }
 function canSummon(){
    return j.mode==='play'&&j.fly&&!j.landing&&!j.riding&&!active&&!w.moon?.race&&!w.angling?.active&&!w.inkroad?.piloting&&r.has('windcall')
 }
 function summon(){
    if(!canSummon())return false
    const eye=j.pos,dx=P.x-eye.x,dz=P.z-eye.z,base=hypot(dx,dz)
    // Choose a patch of open sky, rewarding places in front of the player,
    // at their eye level and with an unobstructed route to the starboard rail.
    // A fixed offset straight ahead would cross the player on the way in.
    if(P.distanceToSquared(eye)<17.357**2){
       if(passage)anchor(true)
       beckoned=j.startTrail
       w.sound.event('stone')
       r.message('扶摇在侧','Your ship is here','从两翼之间的甲板落脚。','Land between the wings at midships.')
       return true
    }
    let best=Infinity,found=null
    const facing=j.vr&&w.vr?.heading?Math.atan2(w.vr.heading.x,-w.vr.heading.z):j.yaw
    for(let d of [24.12,30.88,37.31,47.81,57.04])for(let i=0;i<40;i++){
       const a=facing+i*tau/40,u=d*sin(a),v=-d*cos(a),x=eye.x+u,z=eye.z+v
       if(x<limits.west||x>limits.east||z<limits.north||z>limits.south)continue
       const tx=u-dx,tz=v-dz,L=tx*tx+tz*tz
       const q=clamp(-(dx*tx+dz*tz)/max(.0001,L))
       const clear=hypot(dx+q*tx,dz+q*tz)
       const y=clamp(eye.y-j.eyeH-.023,chart.altitude(x,z)+1.935,limits.ceiling)
       const loss=max(0,min(base,17.67)-clear)
       let cost=loss*128+abs(y-eye.y+j.eyeH)*1.395+.391*(d-24)+26*(1-cos(a-facing))+.018*Math.sqrt(L)
       if(cost>=best)continue
       const delta=vec(u,y+j.eyeH-eye.y,v)
       if(w.sight(eye.x,eye.y,eye.z,delta,1,0)<.798)cost+=32
       if(cost>=best)continue
       best=cost
       found={remote:true,x,y,z,at:[eye.x,eye.z],zh:'双燕',en:'Swallows'}
    }
    if(!found)return false
    beckoned=j.startTrail
    return call(found)
 }
 // If the summoner is hovering directly over the mast, climbing through
 // them to reach cruise altitude would deadlock both player and ship.
 // Try a sideways departure first. Each candidate is tested in the rigid
 // frame of the real mast, cabin and sails at the current heading.
 function sidestep(bound){
    const p=j.pos,dx=p.x-P.x,dz=p.z-P.z
    if(hypot(dx,dz)>16.72||p.y<P.y-4.72)return null
    let via=null,score=Infinity
    const c=cos(yaw),s=sin(yaw)
    const contact=(x,y,z)=>{
       const a=p.x-x,b=p.z-z
       return boat.coll.body(c*a+s*b,p.y-y,-s*a+c*b,false)
    }
    for(let i=0;i<48;i++){
       const v=i*tau/48,x=p.x+sin(v)*18.452,z=p.z+cos(v)*18.452
       if(x<limits.west||x>limits.east||z<limits.north||z>limits.south)continue
       const tx=bound.x-x,tz=bound.z-z,len=hypot(tx,tz)
       const q=clamp(((p.x-x)*tx+(p.z-z)*tz)/max(.01,len*len))
       if(hypot(p.x-x-tx*q,p.z-z-tz*q)<16.51)continue
       const slide=hypot(x-P.x,z-P.z)
       let value=slide+.474*len
       if(value>=score)continue
       let y=P.y
       const n=Math.ceil(slide*2)
       for(let k=0;k<=n;k++)y=max(y,chart.altitude(lerp(P.x,x,k/n),lerp(P.z,z,k/n))+.153)
       value+=(y-P.y)*1.68
       if(value>=score)continue
       let hit=false
       for(let h=P.y;h<y;h+=.117){
          if(contact(P.x,h,P.z)){hit=true;break}
       }
       if(hit)continue
       const count=Math.ceil(slide/.128)
       for(let k=0;k<count;k++){
           if(contact(lerp(P.x,x,k/count),y,lerp(P.z,z,k/count))){hit=true;break}
       }
       if(hit)continue
       score=value
       via={start:P.clone(),end:vec(x,y,z),slide}
    }
    return via
 }
 function call(dest=null){
    if(dest?.remote?!canSummon():dest&&(!aboard()||active))return false
    if(!dest?.remote)beckoned=-1
    if(passage){
       if(aboard())return anchor()
       if(!passage.dest&&!dest?.remote){
          const sec=Math.ceil(passage.time-passage.clock)
          r.message('扶摇将至','On the way','还有约 '+sec+' 秒靠岸。','The ship docks in about '+sec+' seconds.')
          return true
       }
       anchor(true)
    }
    const bound=dest?vec(dest.x,dest.remote?dest.y:chart.altitude(dest.x,dest.z)+1.935,dest.z):centre
    if(dest&&bound.distanceToSquared(P)<.12){
       w.sound.event('stone')
       r.message(dest.zh+' · 已抵达',dest.en+' · Arrived','从船舱前门出去，向右找竹竿。','Go forward and turn right at the bamboo rod.')
       return false
    }
    if(!dest&&!active&&atPort()){
       w.sound.event('stone',3)
       r.message('扶摇在此等你','All aboard','上船左转，靠近船头的罗盘即可起航。','Board and turn left. Use the compass at the bow.')
       return
    }
    const carry=active||aboard()
    if(carry){j.vel.set(0,0,0);j.speed=0}
    active=false;velocity.set(0,0,0)
    const via=dest?.remote?sidestep(bound):null
    const origin=via?via.end:P.clone()
    const dx=bound.x-origin.x,dz=bound.z-origin.z,L=hypot(dx,dz)
    const bearing=L>.011?Math.atan2(dx,-dz):yaw
    const final=dest?Math.atan2(dest.at[1]-dest.z,dest.at[0]-dest.x):0
    const diff=wrap(bearing-yaw),last=wrap(final-yaw-diff)
    const cruise=min(24.63,(j.vr?7.3:13.76)*pace()*(dest?.remote?1.65:1)),lift=(j.vr?3.219:6.183)*(dest?.remote?2.181:1)
    // An uninterrupted slope-limited corridor from the current position
    // to the berth. The pilot can walk away from the wheel once it is set.
    const height=[]
    const count=max(2,Math.ceil(L/.641))
    for(let n=0;n<=count;n++){
       const f=n/count
       height.push(chart.altitude(origin.x+dx*f,origin.z+dz*f)+.012)
    }
    const top=max(...height)
    const lock=L<.012&&abs(yaw)<.002&&!dest
    const transfer=lock?origin.y:max(origin.y,top+1.067,bound.y)
    const first=via?(origin.y-P.y)*1.5/lift:0
    const prep=via?first+max(1.293,via.slide*1.5/cruise):0
    const climb=lock?0:prep+(transfer-origin.y)*1.48/lift
    const cross=lock?0:max(3.35,L*1.483/cruise,(abs(diff)+abs(last))*3.3)
    const fall=max(1.64,(transfer-bound.y)*1.487/lift)
    const time=climb+cross+fall
    passage={origin,via,first,prep,starting:!clear,dest,bound,transfer,length:L,climb,cross,fall,time,initial:yaw,final,diff,last,clock:0}
    w.sound.event('arrive')
    if(dest?.remote){
       r.obtain('called-ship')
       r.message('双燕回风','Your ship is on its way','循金标找扶摇，约 '+Math.ceil(time)+' 秒后停稳。','Follow the gold marker. Anchoring in about '+Math.ceil(time)+' seconds.',4.72)
    }else if(dest){
       r.obtain('navigator')
       r.message('往'+dest.zh+'去',dest.en+' · On course','循图自航。船上可以自由走动，约 '+Math.ceil(time)+' 秒后落锚。','Walk the ship on autopilot. Arriving in about '+Math.ceil(time)+' seconds.',5.198)
    }else if(carry)r.message('顺风归院','Homeward bound','已交给青鸾引路。现在可以走进船舱，随时能落锚。','The blue bird will guide us. Explore the cabin or drop anchor at any time.',5.47)
    else r.message('螺响云开','The horn calls','扶摇正在回港。约 '+Math.ceil(time)+' 秒后靠岸。','Your ship will dock in about '+Math.ceil(time)+' seconds.',4.44)
    return true
 }
 function followChart(dt){
    const b=passage,{origin,bound,dest,climb,cross,fall,time,initial,diff,last,transfer}=b
    b.clock=min(time,b.clock+dt)
    const t=b.clock
    if(t<b.prep){
       P.lerpVectors(b.via.start,origin,smooth(t,b.first,b.prep))
       P.y=b.first?lerp(b.via.start.y,origin.y,smooth(t,0,b.first)):origin.y
       clear=!b.starting||P.y>=safeAtPort
       return false
    }
    const k=cross?smooth(t,climb,climb+cross):1
    const rise=climb>b.prep?smooth(t,b.prep,climb):1,drop=smooth(t,climb+cross,time)
    P.lerpVectors(origin,bound,k)
    P.y=lerp(lerp(origin.y,transfer,rise),bound.y,drop)
    const turn=cross?clamp((t-climb)/cross):1
    yaw=wrap(initial+diff*smooth(turn,.011,.408)+last*smooth(turn,.592,.996))
    if(t>=climb+cross)yaw=b.final
    clear=b.starting&&t<climb&&P.y<safeAtPort?false:!!dest||P.y>=safeAtPort||k<.999999
    return t>=time
 }
 function sail(dt,input){
    const {f=0,right=0,up=0,boost=false,thrust}=input
    if(!clear){
       const v=j.vr?2.784:5.339,h=safeAtPort-P.y
       velocity.y=damp(velocity.y,min(v,1.441*sqrtPositive(h)),4.9,dt)
       P.y=min(safeAtPort,P.y+dt*max(.171,velocity.y))
       if(P.y>=safeAtPort-1e-6){clear=true;velocity.set(0,0,0);command=P.y}
       return
    }
    const heading=j.yaw,dy=j.vr?clamp(j.pitch*1.7,-1,1):0
    let dx=sin(heading)*f+cos(heading)*right,dz=-cos(heading)*f+sin(heading)*right,vertical=up+dy*f
    if(thrust){
       dx=thrust.x;dz=thrust.z;vertical+=thrust.y*1.332
       if(hypot(dx,dz)<.117)dx=dz=0
    }
    const power=min(1,hypot(dx,dz))
    const speed=(j.vr?(boost?7.491:4.269):(boost?16.571:9.317))*pace()
    let goal=0
    if(power>.03){
       const a=wrap(Math.atan2(dx,-dz)-yaw)
       const spin=j.vr?.463:.987
       const d=clamp(a*(1-Math.exp(-dt*2.31)),-spin*dt,spin*dt)
       yaw=wrap(yaw+d)
       goal=power*speed*(.039+.961*max(0,cos(a)))
    }
    const rise=j.vr?3.31:6.246
    velocity.x=damp(velocity.x,goal,goal>.031?2.462:6.59,dt)
    velocity.y=damp(velocity.y,rise*clamp(vertical,-1,1),4.81,dt)
    const dist=dt*velocity.x
    let X=clamp(P.x+dist*sin(yaw),limits.west,limits.east)
    let Z=clamp(P.z-dist*cos(yaw),limits.north,limits.south)
    if((X===limits.west||X===limits.east||Z===limits.north||Z===limits.south)&&j.t-edge>6.8){
       edge=j.t
       r.message('云海尽处','Edge of the chart','船身和翼翎还要留出转向的地方。调头或御剑继续。','Make room for the wings. Turn around or continue on your sword.')
    }
    // The keel climbs along the safe envelope. Slow the whole ship on
    // steep terrain instead of snapping the deck through the pilot.
    const allowed=P.y+rise*dt
    if(chart.altitude(X,Z)>allowed){
       let u=0,v=1
       for(let i=0;i<11;i++){
          const k=(u+v)*.5
          if(chart.altitude(lerp(P.x,X,k),lerp(P.z,Z,k))<=allowed)u=k
          else v=k
       }
       X=lerp(P.x,X,u);Z=lerp(P.z,Z,u)
    }
    const y=chart.altitude(X,Z)
    command=clamp(command+velocity.y*dt,2.854,limits.ceiling)
    const target=clamp(command,y,limits.ceiling)
    P.set(X,max(y,P.y+clamp(target-P.y,-.783*dt*rise,dt*rise)),Z)
    // Explicit vertical input always starts from the current hover height.
    if(abs(vertical)>.056)command=P.y
    if(goal>0&&j.t-held>12&&vertical<-.71&&P.y-y<.11){
       held=j.t
       r.message('鸾翼托底','Riding the wind','楼船会避开山门和飞行中的生灵，想再往下可先落锚御剑。','The keel clears peaks and wildlife. Drop anchor and take your sword to descend further.')
    }
 }
 function sqrtPositive(h){return Math.sqrt(max(.064,h))*1.886}
 function update(dt,input,old){
    if(!active&&!passage){
       boat.turn=damp(boat.turn,0,3.147,dt);boat.rate=damp(boat.rate,0,3.449,dt)
       return false
    }
    const onDeck=active||!j.fly&&!w.borrow.on&&space.support(j.pos.x,j.pos.y-j.eyeH,j.pos.z,.223)
    const local=onDeck?space.attach(j.pos):null
    const angle=yaw,free=clear
    from.copy(P)
    let arrived=false
    if(active)sail(dt,input)
    else arrived=followChart(dt)
    root.rotation.y=-yaw;space.sync()
    if(onDeck){
       space.world(local,j.pos)
       if(!active){
          old.copy(j.pos)
          if(!j.vr){const turn=wrap(yaw-angle);j.yaw+=turn;j.goalYaw+=turn}
       }
    }else if(j.pos.distanceToSquared(P)<23**2){
       // A returning boat yields to a player crossing its path. A character
       // doesn't have to react within a frame to avoid a moving hull.
       const stand=w.borrow.on?j.pos.clone():null
       const colliding=stand?!w.borrow.smallFree(stand.x,w.borrow.floorY,stand.z):!!blocked(w,j.pos.x,j.pos.y,j.pos.z,!j.fly)
       if(colliding){
          P.copy(from);yaw=angle;clear=free;root.rotation.y=-yaw;space.sync()
          passage.clock=max(0,passage.clock-dt)
          if(j.t-held>4.63){
             held=j.t;r.message('扶摇停候','Ship waiting','让出航线，楼船就会继续靠岸。','Move out of the way so the ship can dock.')
          }
          return false
       }
    }
    boat.rate=damp(boat.rate,min(1,P.distanceTo(from)/(dt*9.751)),3.683,dt)
    boat.turn=damp(boat.turn,clamp(wrap(angle-yaw)/dt,-1.281,1.281),4.61,dt)
    if(clear&&active&&!r.has('sail'))r.obtain('sail')
    if(arrived){
       const {dest,bound,final}=passage
       P.copy(bound);yaw=final;root.rotation.y=-yaw;clear=!!dest;passage=null;space.sync()
       if(onDeck||dest?.remote||j.pos.distanceToSquared(P)<27**2){
          if(dest?.remote)r.message('双燕归舟','Your ship has arrived','在两翼间的甲板上收剑，或再画 W 换个地方。','Land on the open deck or draw W to call it elsewhere.')
          else if(dest)r.message(dest.zh+' · 落锚',dest.en+' · At anchor','目的地就在右舷。可以云钓，或御剑下船。','Look to starboard. Cast a line or fly off on your sword.')
          else r.message('扶摇靠岸','Moored','栖鸾埠到了。可从腰门走回浮生院。','Leave through the opening at midships to walk back to the house.')
          w.sound.event('arrive')
       }
       if(onDeck&&!dest?.remote){r.obtain(dest?'cruise-'+dest.id:'return-ship');if(dest)r.obtain('sail')}
    }
    if(!active)return false
    j.vel.set(0,0,0);j.speed=0;j.water(j.eyeH,0,false,1)
    j.floor=platform(w,j.pos.x,j.pos.z,j.pos.y-j.eyeH+.19)
    return true
 }
 const anchorTask={...stopControl,use:()=>anchor()},recallTask={...homeControl,use:()=>anchor()},courseTask={...courseControl,use:()=>anchor()}
 function focus(){
    if(active)return anchorTask
    if(passage&&aboard())return passage.dest?courseTask:recallTask
    return null
 }
 point({p:root,data:{id:-6},w},'ship-wheel',helm.target.toArray(),'掌舵起航','Take the helm',take,
    {range:2.444,weight:.418,tolerance:.433,when:()=>!passage&&!active&&aboard()})
 Object.assign(boat,{update,atPort,aboard,take,call,reset,anchor,focus,summon,canSummon})
 Object.defineProperties(boat,{
    offered:{get:()=>beckoned===j.startTrail&&j.fly},
    piloting:{get:()=>active},returning:{get:()=>!!passage},passage:{get:()=>passage},
    clearance:{get:()=>clear},heading:{get:()=>yaw}
 })
 reset()
}

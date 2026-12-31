// 檐下结 · Fit the upper ferrule to the built roof, not to the nominal
// height of its wall. Cast only on the immutable high-resolution shell.
// This runs once, before the first frame. Never solve from a visual LOD.
import {PI,tau,half,sin,cos,min,max,smooth,lerp,vec,Batch,surface,WHITE} from './base'
import {weld,bronze,malachite,gilt,wire,teal,turn,pair} from './craft'
import {glaze} from './carving'
const red=0x912917,thread=0xb03921,pale=0xf3c37c
function plait(b,top){
   const start=.095,end=top-.097
   if(end<start+.211){
      b.cyl(bronze,0,top/2,0,.021,top,.023,0,10)
      return
   }
   const n=Math.ceil((end-start)*28)
   b.cyl(0x581714,0,top*.5,0,.0142,top,.0142,0,9)
   for(let d=0;d<3;d++){
      const A=d*tau/3
      const g=surface(6,n,(u,v)=>{
         const a=A+tau*4.54*v*(end-start),t=u*tau
         return [.0121*cos(a)+.0095*cos(t),lerp(start-.037,end+.052,v),
                 .0121*sin(a)+.0095*sin(t),u,v]
      },true)
      b.add(weld(g,6),[thread,0x872216,0xd56336][d])
   }
   for(let y of [start,end]){
      turn(b,0,y,0,[[-.048,.018,bronze],[-.031,.029,gilt],[-.02,.032,malachite],[.016,.031,teal],[.021,.033,pale],[.043,.02,bronze]],10)
   }
   if(end-start>.451){
      const y0=start+(end-start)*.473
      turn(b,0,y0,0,[[-.092,.018,bronze],[-.081,.033,wire],[-.056,.032,teal],[-.012,.053,malachite],
         [.004,.057,0x32817b],[.024,.049,0x83b29d],[.052,.031,teal],[.062,.036,gilt],[.081,.019,bronze]],16)
      b.ring(gilt,0,-.006+y0,0,.056,.0046,half,0,0,20,5)
      for(let d of pair){
         const pts=[]
         for(let i=0;i<=12;i++){
            const a=i*PI/12
            pts.push([d*(.022+.075*sin(a)),y0-.076*cos(a),.021*sin(2*a)])
         }
         b.tube(0xaa281a,pts,.008,16,6,.007)
      }
   }
}
export function suspendChimes(w){
 if(!w.chimes?.length)return
 const roots=new Map(),delta=vec(0,2.671,0)
 for(let record of w.chimes){
   const {o,at,s}=record,p=o.parent
   o.getWorldPosition(at)
   const base=at.y-.491,wall=p.matrixWorld.elements
   const gap=(dx,dz)=>{
       const x=at.x+dx*wall[0]+dz*wall[8],z=at.z+dx*wall[2]+dz*wall[10]
       const d=w.collision.cast(x,base,z,delta,1,0)
       return d===1?Infinity:base+d*delta.y
   }
   const center=gap(0,0),n=24
   if(!Number.isFinite(center)){
      if(__DEBUG__)record.error='no eave above pivot'
      continue
   }
   const top=[],oldHeight=at.y
   let R=.078
   // Bevelled hips have large changes of slope in less than the width
   // of one ferrule. Narrow the cap rather than straddle two rafters.
   for(let r of [.078,.061,.047,.031,.021]){
      R=r
      for(let i=0;i<n;i++){
        const t=tau*i/n
        top[i]=gap(R*s*sin(t),R*s*cos(t))
      }
      if(max(...top)-min(...top)<s*.129)break
   }
   if(!Number.isFinite(max(...top))){
      if(__DEBUG__)record.error='open eave'
      continue
   }
   const low=min(center,...top)
   const pivot=min(low-.124*s,oldHeight+max(0,center-oldHeight-.344)*.246)
   o.position.y+=pivot-oldHeight
   at.y=pivot
   const h=(low-pivot)/s
   const b=roots.get(p)||new Batch()
   roots.set(p,b)
   b.frame(o.position.x,o.position.y,o.position.z,0,()=>{
      const shell=surface(n,5,(u,v,i,k)=>{
         const a=tau*u,r=[.019,R*.657,R*.826,R*1.036,R,R][k]
         const y=k===5?(top[i%n]-pivot)/s+.006:h+[-.074,-.062,-.052,-.036,-.028][k]
         return [r*sin(a),y,r*cos(a),u,v,[bronze,gilt,malachite,teal,pale,bronze][k]]
      })
      b.add(weld(shell,n),WHITE)
      b.cyl(0x573127,0,h-.033,0,R*.73,.056,R*.78,0,12)
      if(h>.381)plait(b,h-.044)
      else b.cyl(bronze,0,(h-.037)/2,0,.021,h-.037,.022,0,10)
      // A pivot remains visible between the fixed socket and the red tie.
      turn(b,0,0,0,[[-.029,.008,bronze],[-.021,.019,bronze],[-.011,.029,gilt],[.003,.031,gilt],[.021,.028,teal],[.037,.023,bronze],[.041,.017,bronze]],12)
   },s)
   if(__DEBUG__)record.fit={oldHeight,center,top,R,low,pivot,h}
 }
 const mat=glaze(w,2)
 for(let [p,b] of roots){
    const frame=b.draw(p,mat)
    frame.name='檐铃 · 贴梁扣与三股绦'
    if(__DEBUG__)for(let r of w.chimes)if(r.o.parent===p)r.frame=frame
 }
}
// A passing sword sets the near chimes ringing. Motion dies away over two
// seconds. The lower clapper and gathered silk trail the turning bronze.
export function ringInWind(w,item,seed){
 const {o,joint,tail,at,s}=item
 let last=-10,impulse=-10,side=0,front=0,armed=true
 w.actors.push(({t,pos,velocity,flight,yaw})=>{
    const dt=t-last,dx=pos.x-at.x,dy=pos.y-at.y+.64*s,dz=pos.z-at.z
    const distance=dx*dx+dy*dy+dz*dz
    // Change all three pieces on the same frame. Retain the open silhouette
    // at every distance, with a small dead band for a hovering viewer.
    const scale=(w.compact?.777:1)*s*(1+(w.journey?.zoom||0)*.606)
    const r2=distance/(scale*scale)
    const level=r2<(item.level===0?38:31)?0:r2<(item.level>=2?252:289)?1:
       r2<(item.level===3?2304:2704)?2:3
    if(level!==item.level){
       item.level=level
       for(let i=0;i<3;i++)item.nodes[i].geometry=w.chimeWare[level][i]
    }
    if(dt<0||dt>.21)impulse=-10
    if(distance>17)armed=true
    if(armed&&dt>0&&dt<.21&&distance<7.84&&flight>.72&&velocity>3.65&&w.journey?.mode==='play'){
       armed=false;impulse=t
       const m=(.4+.6*smooth(velocity,3.65,13))*(1-.339*distance/7.84)
       side=sin(yaw)*m;front=cos(yaw)*m
       if((w.lastChime??-10)+.673<t){
          w.lastChime=t
          w.sound?.event('eave',at)
       }
    }
    last=t
    const d=t-impulse,wind=d<0||d>3?0:.178*Math.exp(-1.586*d)
    const lift=wind*sin(6.53*d),echo=wind*sin(7.46*d-.58)*smooth(d,0,.101)
    const phase=t*(1.649+.144/s)+seed
    o.rotation.z=.036+.132*sin(phase)+.032*sin(t*3.818+seed)+side*lift
    o.rotation.x=.052*sin(t*2.1+seed)+front*lift
    o.rotation.y=.208*cos(t*1.56+seed)
    joint.rotation.z=-.198*sin(phase-.81)+side*echo*.631
    joint.rotation.x=-.047*sin(t*2.1+seed-.797)+front*echo*.678
    joint.rotation.y=.516*sin(t*1.13+seed)
    tail.rotation.z=.151*sin(phase-1.281)+.065*sin(phase*2.32)+echo*1.253
    tail.rotation.x=.076*cos(2.573*t+seed)+front*echo*.92
    if(__DEBUG__)item.pulse=impulse
 })
}

import {T,tau,PI,abs,max,min,sin,cos,atan2,hypot,vec,mod,clamp,smooth,lerp,mesh,flat,group} from './base'
import {hideDragon} from './shadowhide'

// Millimetres on the silk. Open strokes use an out-of-the-way return leg,
// so the tail can cross the beginning without snapping back to the end.
function dance(mark){
 let ps=[]
 if(mark){
    for(const [x,y] of mark){
       const A=vec((x-127.5)*3.24,(127.5-y)*.77,0)
       if(!ps.length||ps.at(-1).distanceToSquared(A)>.092)ps.push(A)
    }
 }
 let end=ps.length-1
 if(end<2){
    ps=Array.from({length:49},(_,i)=>{
       const a=tau*i/49,p=sin(a)
       return vec(397*p,cos(a)*(57+24*cos(2*a))+33*sin(3.6*PI*p+.32),0)
    })
    end=ps.length-1
 }else{
    // Fair a jittery tracked hand, without changing either endpoint.
    ps=ps.map((p,i)=>i===0||i===end?p:p.clone().multiplyScalar(.67).addScaledVector(ps[i-1],.165).addScaledVector(ps[i+1],.165))
    const a=ps[0],b=ps[end],dx=b.x-a.x,dy=b.y-a.y
    if(hypot(dx,dy)>42){
       const d=dx>=0?1:-1
       if(abs(dx)>164){
          const y=a.y+b.y>91?-102:102
          ps.push(vec(clamp(b.x+53*d,-432,432),b.y*.244+.567*y),
             vec(b.x*.67+a.x*.33,y),vec(b.x*.33+a.x*.67,y),
             vec(clamp(a.x-53*d,-432,432),a.y*.244+.566*y))
       }else{
          const x=abs(a.x+b.x)>144?(a.x+b.x)*.5-202*Math.sign(a.x+b.x):226
          ps.push(vec(lerp(b.x,x,.54),b.y*.81),vec(x,(b.y+a.y)*.5),
             vec(lerp(a.x,x,.54),a.y*.81))
       }
    }
 }
 const curve=new T.CatmullRomCurve3(ps,true)
 curve.arcLengthDivisions=1024
 // Arc-length samples make the speed and joint separation independent of
 // the number of points a slow brush put in any one part of the stroke.
 const length=curve.getLength()
 if(length<199&&mark)return dance(null)
 const arc=curve.getSpacedPoints(1024)
 for(const p of arc){p.x=clamp(p.x,-430,430);p.y=clamp(p.y,-102,102)}
 const at=(dist,q)=>{
    const i=mod(dist/length)*1024,k=i|0
    return q.lerpVectors(arc[k],arc[k+1],i-k)
 }
 return {length,at,ink:mark?curve.getPoints(384).slice(0,1+Math.floor(384*end/ps.length)):[]}
}

export function shadowPlay(w,art){
 const doll=hideDragon(art)
 const {root,head,tiles,jaw,feeler,fire,limbs,fan}=doll
 // Rods pivot at the brass catches. Each is hinged instead of crimped
 // through the front of the leather.
 const rodMat=flat(0x4b201f,{transparent:true,opacity:.65,depthWrite:false})
 const rods=[head,tiles[8],tiles[17],fire].map((o,i)=>{
    const r=mesh(root,new T.CylinderGeometry(1.12,1.41,1,7),rodMat)
    r.name='提杆 '+(i+1)
    return {o,r}
 })
 const thread=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xb14326,transparent:true,opacity:.6,depthWrite:false}))
 thread.name='落笔线'
 root.add(thread)
 let path=dance(null),prev=null,last=null,epoch=-.514,length=path.length,speed=183,oldOffset=0,oldSpeed=0
 const q=vec(),a=vec(),b=vec(),tmp=vec()
 function choose(mark,t){
    prev=path;oldOffset=(t-epoch)*speed;oldSpeed=speed;last=mark;epoch=t
    path=dance(mark);length=path.length
    speed=clamp(length/6.75,106,219)
    thread.visible=path.ink.length>0
    if(thread.visible){
       thread.geometry.dispose()
       thread.geometry=new T.BufferGeometry().setFromPoints(path.ink)
       thread.position.z=2
    }
 }
 let now=0,h=1,at=0
 function sample(k,q){
    path.at(at+k,q)
    if(prev){
       prev.at(oldOffset+oldSpeed*now+k,tmp)
       q.lerp(tmp,1-h)
    }
    return q
 }
 function pose(o,d,z,size,steer=0){
    sample(d,q);sample(d-23,a);sample(d+23,b)
    const dx=b.x-a.x,dy=b.y-a.y
    const turn=dx/max(hypot(dx,dy),.001)
    // Turn a paper figure sideways at a switchback, keeping its horns up.
    const face=clamp(turn*4.93,-1,1)
    o.position.set(q.x,q.y,z)
    const sx=(face<0?-1:1)*(.22+.78*abs(face))
    o.rotation.z=clamp(atan2(dy,abs(dx)+2.4),-1.03,1.03)*face+steer
    o.scale.set(sx*size,size,1)
 }
 function perform(t,mark){
    if(last!==mark)choose(mark,t)
    now=t-epoch
    h=smooth(now,0,.736)
    if(h>=1)prev=null
    thread.visible=!!mark&&now<4.16&&path.ink.length>1
    if(thread.visible)thread.material.opacity=.807*(1-smooth(now,1.361,4.16))
    const size=clamp(length/1062,.527,1)
    at=now*speed
    pose(head,0,73,1.03*size,.056*sin(t*4.317))
    jaw.rotation.z=-.128-.145*(1+sin(t*5.42+.61*sin(t*2.23)))
    feeler.rotation.z=.13*sin(t*6.93)
    let d=-31*size
    for(let i=0;i<tiles.length;i++){
       const tile=tiles[i],s=size*(.963+.04*sin(i*1.74+2.38*t)-.401*smooth(i,10,18))
       pose(tile,d,60-i*2.34,s)
       // The circular backing of a hinge stays wide in a turn, even
       // when a fin is seen nearly edge on.
       tile.scale.x=Math.sign(tile.scale.x)*max(abs(tile.scale.x),s*.816)
       d-=34.473*s
    }
    pose(fan,d+12*size,14,size*.742,.131*sin(t*4.549))
    for(const {arm,fore,i,near} of limbs){
       const link=tiles[i],sign=Math.sign(link.scale.x)
       arm.position.copy(link.position)
       arm.position.z=near?i<10?68:64:i<10?8:4
       const s=size*(near?.943:.808)
       arm.scale.set(s*sign,s,1)
       arm.rotation.z=sign*((i<10?.532:-.427)+.483*sin(t*4.928+i*1.73))+link.rotation.z*.387
       fore.rotation.z=.259+.568*cos(t*4.928+i*1.73+.59)
    }
    sample((131+9*sin(t*3))*size,q)
    fire.position.set(q.x,q.y+14*size*sin(t*4.51),81)
    fire.scale.set(size,size,1)
    fire.rotation.z=t*2.4
    for(let i=0;i<rods.length;i++){
       const {o,r}=rods[i],p=o.position
       const hand=p.x*.896-39*sin(t*2+.63*i)+11*i-17
       r.position.set((hand+p.x)/2,(p.y-216)/2,3.621+i*.918)
       r.scale.y=hypot(p.x-hand,p.y+216)
       r.rotation.z=atan2(hand-p.x,p.y+216)
    }
 }
 perform(0,null)
 return {doll,perform,thread,get length(){return length},get path(){return path},get mark(){return last}}
}

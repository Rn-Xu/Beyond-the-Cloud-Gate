// Lotus steps exist only under the current walker. A previous footprint
// dissolves. Real terrain, the deck and the pools always win on landing.
import {T,Batch,vec,group,mesh,lit,flat,sin,cos,PI,tau,half,min,max,sqrt,abs,mod,clamp,smooth,lerp,WHITE,surface,tint,col,glow} from './base'
import {ramp} from './carving'
import {gilt,teal,wire,lotusBoss,turn} from './craft'
import {cultivars} from './returntree'
function rosette(k){
 const colour=cultivars[k],b=new Batch(),f=new Batch()
 const paint=ramp([0x80251c,colour.base,colour.mid,colour.rim,0xffefc5])
 // Pointed lower calyx, two interleaved sets of petals and a raised pod.
 // The landing surface is the centre of the pod at y = 0.
 for(let row of [0,1,2]){
    const n=[9,13,9][row]
    for(let i=0;i<n;i++){
       const angle=tau*(i/n+row*.0628)
       const point=(u,v,t=0)=>{
          const s=2*u-1
          const L=[.731,.761,.553][row]*(1+.043*cos(3.552*i))
          const width=[.244,.218,.226][row]
          const H=sin(v*PI)**.791
          const w=width*H*s*(1+.283*v)
          const a=angle+.122*(1-v)**2+.073*v
          const r=.112+v*L-.132*H*s*s
          const h=[-.269,-.17,-.084][row]+.124*v-.052*H
                 +.042*H*s*s+.045*sin(5.719*i)*v*v+.018*v*cos(s*PI*2+t)
          return [cos(a)*r+sin(a)*w,h,sin(a)*r-cos(a)*w]
       }
       b.add(surface(6,9,(u,v)=>{
          const c=row===0?tint(0x378984,.48+v*.78):paint(.184+.675*v+.127*(u-.51)**2,.955-.084*row+.117*cos(i*9.29)+.154*sin(u*PI*4))
          return [...point(u,v),u,v,c]
       },true),WHITE)
       for(let u of row===0?[.5]:[.045,.5,.955]){
          const P=Array.from({length:8},(_,j)=>{
             const a=point(u,.082+.916*j/7);a[1]+=.0041;return a
          })
          f.tube(u===.5?colour.rim:wire,P,.0046,9,4,.0011)
       }
    }
 }
 turn(b,0,0,0,[[-.296,.068,0x206461],[-.224,.198,teal],[-.172,.236,gilt],[-.083,.283,0x925034],[-.034,.319,wire],[-.017,.297,0xffb64c],[-.02,.263,0x9d4935],[-.004,.198,0x976023],[.002,.036,0xe39733],[.002,.001,0xf7b55b]],28)
 for(let i=0;i<19;i++){
    let a=i*2.39996,r=.221*sqrt(i/18)
    b.ring(0xa14e30,r*cos(a),.001,r*sin(a),.037,.007,half,0,0,13,4)
    b.egg(0xffdd8f,r*cos(a),.002,r*sin(a),.025,.016,.023,0,9)
 }
 f.ring(wire,0,-.009,0,.324,.006,half,0,0,35,5)
 for(let i=0;i<28;i++){
    const a=tau*i/28,r=.328+.021*sin(2.69*i)
    const end=[r*sin(a),.035+.023*sin(4.31*i),r*cos(a)]
    b.rod(0xf6c458,[.272*sin(a),-.069,.272*cos(a)],end,.006,.004,0,4)
    f.egg(0xffedb6,...end,.011,.013,.011,0,5)
 }
 return [b.geo(),f.geo()]
}
export function cloudWalk(w){
 const j=w.journey,r=w.realm
 const root=group(w.scene)
 root.name='步步生莲'
 const floor={site:-7,lotus:true,y:0}
 const dense=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:27,specular:0x47321c})
 const line=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 const pool=[],palette=[]
 const dots=new Batch(),ring=new Batch()
 ring.ring(WHITE,0,0,0,1,.006,half,0,0,50,4)
 for(let i=0;i<13;i++){
    const a=i*tau/13,r=.591+.208*sin(i*3.572)
    dots.egg(i%3?0xffefa2:0x99ffea,r*sin(a),.273+.241*cos(3.426*i),r*cos(a),.012,.025,.012,0,4)
 }
 const points=dots.geo(),halo=ring.geo()
 let heel=null,step=0,current=false,edge=-12
 function stop(hard=false){
    if(heel)heel.lift=j.t
    current=false;heel=null
    if(hard){
       root.visible=false
       for(const n of pool){n.lift=-30;n.p.visible=false}
    }
 }
 function plant(at,first=false){
    const colour=r.sprig||0
    if(!palette[colour])palette[colour]=rosette(colour)
    const [g,t]=palette[colour]
    let q=pool[step%14]
    if(!q){
       const p=group(root)
       const stone=mesh(p,g,dense),inlay=mesh(p,t,line),pollen=mesh(p,points,line)
       const m=flat(wire,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
       const aura=mesh(p,halo,m)
       q={p,stone,inlay,pollen,aura}
       pool.push(q)
    }
    q.stone.geometry=g;q.inlay.geometry=t;q.aura.material.color.set(cultivars[colour].rim)
    q.p.position.set(at.x,floor.y-.034,at.z)
    const h=Math.hypot(j.vel.x,j.vel.z)
    if(!first&&h>.13){
       const s=(step%2?.079:-.079)/h
       q.p.position.x+=j.vel.z*s
       q.p.position.z-=j.vel.x*s
    }
    q.p.rotation.y=step*2.137
    q.start=j.t;q.lift=Infinity;q.primary=first
    q.y=floor.y-.03
    if(heel)heel.lift=j.t
    step++;heel=q
 }
 function open(){
    if(!r.has('nectar')||j.riding||j.prepare||w.inkroad?.piloting||w.moon?.race||j.mode!=='play'||!j.fly)return null
    if(current)return floor
    current=true;floor.y=j.pos.y-j.eyeH
    plant(j.pos,true)
    r.obtain('petals')
    w.sound.event('stone',3)
    r.message('步步生莲','On the petals','低头看花，往前走。踏上实地后莲步就会收起。','Look down and take a step. On solid ground the flowers will fade.',4.61)
    return floor
 }
 function floorAt(x,z,h,ordinary){
    if(!current||h<floor.y-.025||h>floor.y+2.226||j.fly&&!j.landing||abs(x-j.pos.x)>1.462||abs(z-j.pos.z)>1.462)return ordinary
    if(ordinary&&ordinary.y>=floor.y-.387)return ordinary
    return floor
 }
 function extent(x,z){
    if(!current||x>=-164&&x<=166&&z>=-228&&z<=153)return true
    if(j.t-edge>5){
       edge=j.t
       r.message('风尽花收','A turning wind','前方已到云海尽头，回身看看来路。','The edge of the cloud sea. Turn back to see your trail.')
    }
    return false
 }
 function follow(){
    if(!current)return
    if(j.floor!==floor||j.fly&&!j.landing){stop();return}
    const p=heel.p.position
    if((j.pos.x-p.x)**2+(j.pos.z-p.z)**2>.79**2)plant(j.pos)
 }
 w.actors.push(({t})=>{
    root.visible=false
    for(const n of pool){
       const age=t-n.start,fade=smooth(t-n.lift,.18,1.641)
       n.p.visible=fade<1&&age>=0
       if(!n.p.visible)continue
       root.visible=true
       const growth=smooth(age,0,n.primary?.552:.114)
       const fold=smooth(t-n.lift,0,.178)
       const s=(1-.968*fade)*(.33+.67*growth)*lerp(n.primary?1.151:1,.426,fold)
       n.p.scale.set(s,s,s)
       n.p.position.y=n.y-.403*fade-.213*fold-.09*(1-growth)
       n.aura.visible=n.primary&&age<1.72
       n.aura.material.opacity=.314*(1-smooth(age,.31,1.69))
       n.aura.scale.setScalar(.251+age*1.425)
       n.aura.position.y=-.094
       n.pollen.rotation.y=age*.649
       n.pollen.position.y=.171+sin(3*age)*.089
       n.pollen.scale.setScalar(.824+.143*cos(4*age))
    }
 })
 return {open,stop,floorAt,follow,extent,root,get active(){return current},get count(){return step},get anchor(){return heel?.p}}
}

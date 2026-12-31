// Each constellation grows from the lakebed. The four designs can be read
// from a tower window, from the bridges and at eye height in the water.
import {T,tau,half,PI,abs,max,min,sin,cos,smooth,vec,col,group,rng,glow,flat,mesh,Batch,WHITE} from './base'
import {bed} from './basin'
import {gilt,wire,pair,turn} from './craft'
export const seasons=[0xff917f,0x47ffe0,0xffad42,0x84bcff]
const banks=[[-5.281,5.611],[-5.151,-5.874],[5.322,5.612],[5.067,-5.988]]
function flower(s,i,parent){
 const b=new Batch(),g=new Batch(),d=new Batch(),color=seasons[i],rand=rng(3973+i)
 const [x,z]=banks[i],depth=bed(3,x,z)
 function bead(X,H,Z,R,hue=color){
    b.egg(hue,X,H,Z,R,R*1.23,R,0,9)
    b.egg(0xfffabd,X,H+.003,Z,R*.83,R*1.66,R*.81,0,8)
    for(let d of pair)b.egg(hue,X,H,Z,R*.365,R*.34,R*1.632,0,6,0,d*.777)
    g.egg(0xfffece,X,H,Z,R*2.97,.017,R*.53,0,6)
    g.egg(color,X,H,Z,R*.532,.017,R*2.95,0,6)
    d.egg(color,X,-H*.731-.011,Z,R*.853,R*.513,R*.853,0,7)
 }
 function trace(ps,c=color,r=.021){
    b.tube(c,ps,r,13,5,.008)
    d.tube(c,ps.map(([x,y,z])=>[x,-y*.89,z]),r,12,4,.002)
 }
 const petals=[5,8,5,6][i]
 for(let n=0;n<petals;n++){
    const a=tau*n/petals+.13*i
    const R=i===1?(n%2?1.39:1.874):i===2?(1.139+.766*(.5+.5*cos(a-.266))):1.672
    const v=(r,u,h)=>[r*sin(a)+u*cos(a),h,r*cos(a)-u*sin(a)]
    const make=ps=>ps.map(row=>v(...row)),spread=rand(.819,1.037)
    for(const q of pair){
      if(i===3){
        for(let h of [.776,1.13]){
           const Y=h*.148+.131
           trace(make([[h,0,Y],[h+.256,.242*q,Y+.172],[h+.362,q*.326,Y+.276]]),0xdfffff,.017)
           bead(...v(h+.364,.327*q,Y+.268),.05)
        }
        continue
      }
      let arc
      if(i===0)arc=[[.23,0,.178],[.687,.421*q,.231],[1.231,.56*q,.29],[1.577,.199*q,.406],[1.421,0,.34]]
      if(i===1)arc=[[.226,0,.159],[.556,.206*q,.23],[.541*R,.283*q,.309],[R,0,.497]]
      if(i===2)arc=[[.25,0,.159],[R*.494,.231*q,.346],[R*.697,.37*q,.423],[R*.677,.122*q,.409],[R,0,.457]]
      trace(make(arc))
      bead(...v(...arc[2]),.046,i===0?0xffcdc0:wire)
      if(i===0)bead(...v(...arc[3]),.073)
    }
    const tip=i===0?1.43:R
    trace(make([[.086,.0,.151],[.429,0,.212],[tip*.72,0,.336],[tip,0,.457]]),0xffe69d,.016)
    bead(...v(tip,0,.457),.073*spread)
    bead(...v(.712,0,.275),.049,wire)
 }
 b.ring(color,0,.148,0,.251,.018,half,0,0,32,6)
 bead(0,.284,0,.127,wire)
 const [shape,reflection,bloom]=[
   b.draw(parent,s.w.pal.light),
   d.draw(parent,flat(WHITE,{transparent:true,vertexColors:true,opacity:.64,depthWrite:false})),
   g.draw(parent,flat(WHITE,{transparent:true,blending:T.AdditiveBlending,vertexColors:true,opacity:.663,depthWrite:false}))
 ]
 const shine=glow(parent,s.w.maps.glow,color,0,.289,0,1.456,.86)
 for(let q of [reflection,bloom])q.renderOrder=3
 const root=group(s.p,x,depth,z),f=new Batch()
 turn(f,0,0,0,[[-.123,.761,0x354f54],[.051,.742,0x518281],[.093,.6,gilt],[.147,.531,0x1a5355],[.177,.487,0x347a71]],16)
 for(let n=0;n<10;n++)f.frame(0,0,0,n*tau/10,()=>{
   f.egg(n%3?0x38ba9c:0x64c6b2,0,.179,.36,.112,.072,.269,0,8,-.393)
   f.egg(wire,0,.243,.483,.041,.041,.068,0,6)
 })
 f.draw(root,s.w.pal.arch)
 const band=mesh(root,new T.TorusGeometry(.413,.011,6,39),flat(color),0,.289,0)
 band.rotation.x=half
 return {x,z,depth,parent,shine,root,band,bloom}
}
export function starsInWater(w,s){
 const {p}=s
 const slots=banks.map(([x,z],i)=>flower(s,i,group(p,x,0,z)))
 const q=new T.Object3D(),N=48,motes=new T.InstancedMesh(new T.OctahedronGeometry(.057),flat(0xffffff),4*N)
 motes.setColorAt(0,new T.Color()) // Include instanced colour in shader warm-up.
 motes.frustumCulled=false;motes.visible=false;p.add(motes)
 const es=seasons.map(c=>col(c)),sun=col(0xffe89e)
 slots.forEach((k,i)=>{k.parent.name=['春樱','夏荷','秋枫','冬雪'][i]})
 w.actors.push(({t,pos})=>{
   const r=w.realm,near=p.position.distanceToSquared(pos)<65*65
   let count=0
   for(let i=0;i<4;i++){
     const k=slots[i]
     k.root.visible=near
     k.parent.visible=near&&!!r?.has('season-'+i)
     k.band.visible=k.parent.visible
     if(!k.parent.visible)continue
     const h=smooth(r.elapsed('season-'+i),0,2.17)
     k.parent.position.y=.087+.031*sin(t*1.61+i)+(1-h)*k.depth
     k.parent.rotation.y=(1-h)*2.311+.17*sin(.344*t+i)
     k.parent.scale.setScalar(.016+.984*h)
     k.shine.material.opacity=.591+.222*sin(2*t+i)
     k.bloom.material.opacity=.536+.158*sin(3.147*t+i)
     for(let j=0;j<N;j++){
        const v=(j*.61803399+t*(.227+.073*(j%3)))%1,a=2.3999*j+t*.35+v*1.86
        const radius=(j%8)*.194+.292
        const H=r.has('year')?.87+1.774*(.5+.5*sin(t*.462+i+j)):1.17
        q.position.set(k.x+radius*sin(a),k.depth+(H-k.depth)*v,k.z+radius*cos(a))
        q.rotation.set(a,.2*t+v,1.2*sin(a))
        q.scale.setScalar((.187+.269*(j%4))*sin(PI*v)*h);q.scale.y*=1.72
        q.updateMatrix();motes.setMatrixAt(count,q.matrix)
        motes.setColorAt(count++,j%3?es[i]:sun)
     }
   }
   motes.visible=!!count
   if(count){motes.count=count;motes.instanceMatrix.needsUpdate=motes.instanceColor.needsUpdate=true}
 })
 if(__DEBUG__)w.starFlowers=slots
}

import {T,PI,tau,half,sin,cos,hypot,abs,clamp,lerp,smooth,vec,col,rng,min,max,group,mesh,surface,tint,flat,lit,glow,Batch,WHITE} from './base'
import {sword} from './blade'
import {echoMesh} from './guard'
import {glaze,sweep,ramp} from './carving'
import {gilt,bronze,wire,teal,malachite,pair,leafRelief,jewel,turn,lotusBoss,flourish} from './craft'

const jade=0x165267,blue=0x0d3149,edge=0xffdc8c,ice=0xd6fff0
function lotusThrone(b,l){
 turn(b,0,0,0,[[.562,.028,blue],[.562,.796,blue],[.581,.822,bronze],[.607,.832,gilt],
 [.624,.796,wire],[.668,.771,malachite],[.682,.754,gilt],[.693,.728,bronze],[.761,.654,teal],
 [.794,.673,wire],[.81,.703,gilt],[.832,.706,malachite],[.864,.536,teal],[.917,.295,blue],
 [.96,.198,gilt],[1.038,.165,ice],[1.07,.042,malachite]],48,(a,v)=>.015*cos(a*12)*sin(PI*v))
 for(let j=0;j<24;j++){
    const a=tau*j/24
    leafRelief(b,(u,v,k)=>{
       const r=.737-.073*v+k
       return [r*sin(a+u),.687+.089*v,r*cos(a+u)]
    },[0,.026],[0,.993],.114,[gilt,bronze,wire],0,6,.025)
    l.egg(j%2?0x84d8d0:wire,.791*sin(a),.652,.791*cos(a),.012,.012,.012,0,7)
 }
 for(let i=0;i<8;i++){
   const a=tau*i/8
   b.frame(0,0,0,a,b=>{
       const point=(x,v,k)=>[x,.702+.141*v+k,.704+.419*v]
       leafRelief(b,point,[0,0],[0,1],.173,[teal,malachite,wire],0,8,.046)
       for(const d of pair)b.tube(gilt,[[.033,.713,.737],[d*.152,.772,.839],[d*.136,.803,1.011],[0,.843,1.119]],.018,12,5,.008)
       b.egg(0x298f8b,0,.798,.883,.066,.051,.095,0,9)
   })
 }
 for(let k=0;k<2;k++){
  for(let i=0;i<12;i++){
    const a=tau*(i+k*.5)/12
    const petal=(x,v)=>{
     const r=.279+(.477-k*.277)*v+.041*x*x
     const t=a+x*(.054+(sin(v*PI)**.61)*.181)*(1-.97*v**5)
     const y=.875+.171*v+(.119+.131*k)*v*v+.043*x*x+.053*k
     return [r*sin(t),y,r*cos(t)]
    }
    b.add(surface(10,12,(u,v)=>[...petal(u*2-1,v),u,v,tint(v>.92?ice:k?0x45d2cd:0x3ba7a9,.52+v*.71+.138*sin(PI*u))]),WHITE)
    for(let d of [-1,1]){
     const pts=Array.from({length:8},(_,j)=>petal(d,j/7))
     b.tube(0xf8cf76,pts,.019,9,4,.006)
    }
   }
 }
 l.egg(0xaafff6,0,1.097,0,.126,.123,.126,0,20)
 for(let j=0;j<12;j++){
    let a=tau*j/12
    b.frame(0,0,0,a,b=>{
      b.tube(wire,[[0,.931,.206],[0,1.04,.182],[0,1.118,.156],[0,1.201,.128]],.016,7,5,.003)
    })
 }
}
function aureole(w,p){
 const frame=group(p,0,3.544,-2.741),rim=new Batch(),inlay=new Batch()
 frame.name='十二辰 · 玉璧'
 const seal=group(frame),body=new Batch()
 for(const r of [1.78,2.097,2.671,2.788])body.ring(malachite,0,0,0,r,.027,0,0,0,112,7)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   const at=(u,v,h=0)=>[(2.087+v)*sin(a+u),(2.087+v)*cos(a+u),.022+h]
   for(let d of pair){
     leafRelief(body,at,[.187*d,.067],[.027*d,.521],.041,[gilt,bronze,wire],d*.009,8,.033)
     const pt=(u,v,k)=>at(d*(.018+u*.171),.467+.384*v,k)
     flourish(body,pt,.012)
   }
   jewel(body,...at(0,.575,.009),.112,i%3?teal:gilt)
   jewel(body,...at(0,-.287,.009),.081,teal)
 }
 body.draw(seal,glaze(w,4))
 for(const r of [1.798,2.051,2.118,2.708,2.789]){
   rim.ring(r>2.2?edge:0xe7ba74,0,0,0,r,r===2.051?.029:.014,0,0,0,144,5)
 }
 for(let i=0;i<12;i++){
  let A=i*PI/6
  const pt=(r,t,z=.016)=>[r*sin(A+t),r*cos(A+t),z]
  for(let d of [-1,1]){
   // A repeated openwork cloud scroll around the central axis.
   const pts=[pt(1.822,.188*d),pt(2.032,.126*d),pt(2.251,.146*d),pt(2.42,.076*d),pt(2.657,0)]
   rim.tube(0xf5d38c,pts,.015,18,5,.004)
   rim.tube(0xe0b960,[pt(2.025,.236*d),pt(2.162,.18*d),pt(2.391,.199*d),pt(2.476,.222*d)],.017,12,5,.004)
   let x=pt(2.311,0),end=pt(2.546,0)
   inlay.rod(i%3?0xffe799:ice,x,end,.043,.003,0,5)
  }
  for(let j=0;j<8;j++){
    let a=j*PI/48,r=j%4===0?.118:.064
    rim.rod(edge,pt(2.71-r,a),pt(2.706,a),.007,.009,0,4)
  }
  inlay.egg(i%3?0xffcb71:0x95ffff,...pt(2.763,.0),.043)
 }
 const ring=rim.draw(frame,glaze(w,4))
 const light=inlay.draw(frame,w.pal.light)
 const dial=new Batch()
 for(let i=0;i<8;i++){
   const a=i*tau/8
   for(let d of [-1,1]){
    const points=Array.from({length:7},(_,k)=>{
     let t=k/6,r=.854+.742*t
     return [sin(a+.339*d*sin(t*PI))*r,cos(a+.339*d*sin(t*PI))*r,.071]
    })
    dial.tube(0xa6ecd6,points,.011,14,5,.004)
   }
 }
 dial.ring(ice,0,0,.07,1.578,.013,0,0,0,92)
 const inner=dial.draw(frame,flat(WHITE,{side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.723,depthWrite:false}))
 return (t,rise,k)=>{
   seal.rotation.z=ring.rotation.z=light.rotation.z=t*.051+rise*.447
   inner.rotation.z=-t*.121-rise*.54
   frame.scale.setScalar(.967+rise*.137+.037*k)
   frame.position.y=3.551+rise*.389+.041*k
 }
}
export function sanctuary(w,s,shrine){
 const {b,l,p}=s,center=group(p,0,0,-.774)
 const shrineCopper=new Batch(),lamps=new Batch()
 lotusThrone(shrineCopper,lamps)
 shrineCopper.draw(center,glaze(w,4));lamps.draw(center,w.pal.light)
 const main=sword(w,center,true,true)
 main.scale.set(.604,.571,.516)
 const prepare=aureole(w,center)
 const groupSize=10,flank=echoMesh(w,groupSize)
 center.add(flank)
 const light=glow(center,w.maps.glow,0x57ecff,0,1.242,.124,3.387,.71)
 const line=glow(center,w.maps.glow,0xa2fff7,0,1.713,.061,.264,.87,2.611)
 const gem=glow(center,w.maps.glow,0x8bfcee,0,4.26,.122,1.654,.653)
 const puffs=Array.from({length:10},(_,i)=>glow(center,w.maps.glow,i%4<2?0x9dfff2:0xffdb82,0,0,0,.84,.54))
 const temp=new T.Object3D(),vel=vec(0,0,-1.572)
 const pose=(node,t,dt,pulse)=>{
   const rise=smooth(dt,.0,1.16)*(1-smooth(dt,2.876,5.23)),awake=node.active?1:0
   main.rotation.set(-half,PI+.24*sin(t*.643)+.21*rise,0,'YXZ')
   main.position.y=4.31+.082*sin(t*1.261)+.419*rise
   const u=main.position.y-2.918
   light.position.y=u-.062;gem.position.y=main.position.y
   light.material.opacity=.435+.069*sin(t*1.71)+.246*pulse
   line.material.opacity=.561+.326*pulse
   prepare(t,rise,awake)
   for(let i=0;i<groupSize;i++){
     let d=i%2?1:-1,k=Math.floor(i/2),q=k/4
     let surge=smooth(dt-k*.099,0,.718)*(1-smooth(dt-k*.112,1.749,4.16))
     const phi=.206+k*.168+surge*(.098+.193*q)
     const z=-.67-.531*q-.742*q*q+surge*.411
     const y=3.938+.261*sin(PI*q)-q*1.361+.079*sin(t*1.469-k*.462)+surge*(.81+.571*q)
     const x=1.288+.858*k+surge*(.201-q*.081)
     const a=1.157-.163*q+surge*.123
     temp.position.set(d*x,y,z)
     temp.rotation.set(-half+.016*sin(t*.84),.224*d*cos(t*.994-k*.529),-phi*d,'ZXY')
     temp.scale.set(a*.748,a,a)
     temp.updateMatrix();flank.setMatrixAt(i,temp.matrix)
     let sp=puffs[i]
     sp.position.copy(vel).applyMatrix4(temp.matrix)
     sp.material.opacity=.355+.36*surge+.114*sin(t*1.853+.84*k)
   }
   flank.instanceMatrix.needsUpdate=true
 }
 const node=shrine(w,4,p,0,3.148,-.774,0x5effef,pose)
 node.circle.visible=false
 s.solid(0,.51,-.774,.817,5.421,.817,true,1.374)
 w.blocks.at(-1).walkBerth=.192
 // The suspended flanking blades move in an inclined fan. Reserve the
 // swept volumes of the fan and the rear dial in free flight.
 for(const d of pair){
    s.solid(2.289*d,1.317,-1.568,1.893,4.673,.767);w.blocks.at(-1).mobile=true
    s.solid(4.171*d,1.018,-2.144,1.322,4.41,.864);w.blocks.at(-1).mobile=true
 }
 s.solid(0,.617,-3.515,3.247,6.644,.143)
 w.relics.push({at:w.nodes[4].pos,nodes:[center]})
 if(__DEBUG__)w.arrayProps={center,main,flank,pose}
}


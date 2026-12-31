// The Nine Petal Stove. The flame can be seen through the cast grilles,
// through a hollow lip and in the gap as each of the nine leaves unfolds.
import {T,PI,tau,half,sin,cos,abs,lerp,clamp,smooth,pow,vec,col,group,mesh,glow,Batch,lit,flat,rng,surface,GLAZE,WHITE} from './base'
import {pair,turn,weld,flourish,leafRelief,gilt,wire,teal,malachite,bronze} from './craft'
import {point} from './interest'
import {vapour} from './atelier'

const oxide=0x352723,verdigris=0x226965,brass=0xac652c,edge=0xe19d47,rim=0xffcd76,
      enamel=0x0c4147,jade=0x55bb9d,deep=0x092931
function metal(b,p,m){
 // Tint the casting along three irregular bands of patina. This is sampled
 // in the rest pose, so corrosion follows a moving leaf.
 for(let i=0;i<b.a.length;i+=3){
   const x=b.a[i],y=b.a[i+1],z=b.a[i+2]
   const t=.89+.123*sin(19*x+6*y)*cos(15*z-18*y)+.075*sin(63*y-56*z)*cos(44*x)
   const e=.086*clamp((.53-y)*1.71)
   b.c[i]*=t-e;b.c[i+1]*=t+e;b.c[i+2]*=t+e*1.56
 }
 return b.draw(p,m)
}
function foot(b){
 const pad=[[.183,.419,oxide],[.19,.513,brass],[.234,.511,edge],[.251,.437,oxide],[.266,.402,bronze],[.274,.351,oxide],[.295,0,oxide]]
 turn(b,0,0,0,pad,36)
 for(let h of [.093,.166,.204])b.ring(h>.2?brass:edge,0,h,0,h>.2?.509:h>.1?.574:.686,.008,half,0,0,48,6)
 for(let i=0;i<3;i++)b.frame(0,0,0,(i+.5)*tau/3,()=>{
   // Fluted foot, rolled ankle, split claws, and the raised ruyi on its knee.
   b.tube(oxide,[[0,.253,.488],[0,.358,.433],[0,.468,.447],[0,.646,.516]],.077,13,10,.113)
   b.tube(edge,[[0,.214,.558],[0,.361,.511],[0,.458,.529],[0,.647,.602]],.019,11,6,.026)
   b.egg(0x844525,0,.243,.517,.127,.067,.122,0,16)
   for(let k=-1;k<=1;k++){
     b.egg(brass,k*.068,.218,.583,.045,.037,.087,0,10,.127,k*.28,0)
     b.egg(rim,k*.081,.21,.637,.024,.017,.038,0,9,.091,k*.286,0)
   }
   b.ring(gilt,0,.336,.449,.08,.013,1.862,0,0,23,6)
   b.ring(edge,0,.566,.491,.107,.017,1.227,0,0,23,6)
   b.egg(brass,0,.604,.523,.127,.144,.091,0,13)
   b.egg(enamel,0,.608,.571,.096,.119,.063,0,12)
   for(let d of pair)flourish(b,(x,y,h)=>[d*x*.124,.622+y*.168,.632-.049*x*x+h],.011)
   b.egg(jade,0,.616,.64,.034,.049,.019,0,12)
 })
}
function chamber(b){
 turn(b,0,0,0,[
  [.384,0,deep],[.382,.171,deep],[.42,.324,brass],[.484,.404,oxide],[.524,.431,edge],[.556,.48,verdigris],
  [.612,.517,teal],[.673,.552,enamel],[.689,.559,oxide],[.706,.584,edge],[.722,.585,brass],[.74,.574,deep],[.74,.474,oxide],[.674,.461,oxide],[.56,.294,oxide],[.553,0,oxide]
 ],72)
 turn(b,0,0,0,[
  [.93,.474,oxide],[.929,.568,oxide],[.937,.585,edge],[.959,.58,brass],[.972,.547,enamel],[1.018,.516,teal],[1.056,.456,deep],
  [1.081,.455,brass],[1.086,.484,edge],[1.108,.487,oxide],[1.122,.48,rim],[1.131,.443,oxide],
  [1.137,.528,brass],[1.154,.545,gilt],[1.178,.542,brass],[1.19,.515,oxide],[1.202,.513,gilt],[1.209,.481,edge],[1.209,.419,rim],[1.198,.398,oxide],[1.078,.404,oxide],[.963,.47,oxide],[.93,.474,oxide]
 ],72)
 for(let i=0;i<18;i++)b.frame(0,0,0,tau*i/18,()=>{
    b.tube(oxide,[[0,.719,.526],[0,.807,.54],[0,.893,.531],[0,.943,.526]],.051,7,7,.049)
    b.tube(teal,[[0,.725,.564],[0,.81,.579],[0,.879,.574],[0,.943,.558]],.026,7,6,.021)
    b.egg(rim,0,.834,.598,.013,.021,.009,0,7)
    // Daylight through the petalled mullions around each coal.
    b.frame(0,0,0,PI/18,()=>{
      for(let d of pair){
        b.tube(edge,[[d*.099,.733,.57],[d*.094,.79,.578],[d*.06,.891,.584],[0,.923,.583]],.012,8,6,.01)
        b.tube(brass,[[d*.09,.837,.573],[d*.06,.786,.579],[0,.749,.58]],.009,6,5,.008)
        b.tube(rim,[[0,.739,.569],[d*.024,.773,.591],[d*.038,.851,.593],[0,.914,.582]],.006,7,5,.004)
      }
      b.egg(rim,0,.926,.581,.016,.018,.011,0,9)
      b.egg(edge,0,.748,.579,.016,.012,.011,0,9)
      const map=(a,y,h)=>[a,y,.557-(y-.965)*.961-a*a+h]
      for(let d of pair)flourish(b,(u,v,h)=>map(d*u*.091,.998+v*.172,h),.007)
    })
    for(let d of pair){
      leafRelief(b,(a,y,h)=>[a,y,.492+(y-.563)*.638-a*a+h],[0,.56],[d*.082,.68],.024,[brass,verdigris,edge],.018*d,9,.011)
    }
    b.egg(rim,0,1.152,.545,.012,.013,.008,0,8)
 })
 for(let [h,r,c,u] of [[.477,.392,edge,.009],[.535,.457,rim,.008],[.698,.579,edge,.006],[.957,.584,rim,.008],[1.027,.506,edge,.009],[1.103,.489,gilt,.014],[1.184,.54,rim,.006]])b.ring(c,0,h,0,r,u,half,0,0,72,6)
}
function ears(b){
 for(let d of pair)b.frame(0,0,0,d*half,()=>{
    const arc=[[0,.886,.52],[0,.969,.708],[0,1.12,.827],[0,1.303,.796],[0,1.373,.698],[0,1.322,.613],[0,1.267,.651],[0,1.282,.697]]
    b.tube(oxide,arc,.072,32,10,.026)
    b.tube(edge,arc.map(([x,y,z])=>[.032,y+.006,z+.012]),.059,32,8,.019)
    b.tube(edge,arc.map(([x,y,z])=>[-.032,y+.006,z+.012]),.059,32,8,.019)
    b.tube(malachite,arc,.077,32,8,.027)
    for(let side of pair){
      const fn=(x,y,h)=>[side*(.088+h),.921+y*.247,.625+x*.211]
      flourish(b,fn,.012)
      b.ring(gilt,side*.081,1.337,.73,.071,.009,0,half,0,21,5)
      b.egg(jade,side*.082,1.337,.73,.029,.06,.058,0,13)
    }
    b.ring(brass,0,.862,.794,.135,.024,0,half,0,36,8)
    b.ring(edge,0,.862,.794,.14,.013,0,half,0,36,7)
    b.ring(rim,0,.992,.79,.054,.013,0,0,0,22,6)
 })
}
function leaf(){
 const f=new Batch()
 // A chased petal with a cast inner wall and a bound rim. The hinge
 // is at the outside. The tip rotates away from the rising elixir.
 function at(u,v,h=0){
    const a=(u-.5)*tau/9*.976
    const r=.509-.45*v
    const Y=.009+.216*(1-(1-v)**2)+.027*sin(PI*v)-.016*(u*2-1)**2
    return [r*sin(a),Y+h,r*cos(a)-.501]
 }
 for(let side of pair)f.add(surface(8,16,(u,v,i,k)=>{
   const light=.697+.34*sin(v*PI)+.134*cos(u*PI*2)
   return [...at(u,v,side===1?0:-.024),u,v,col(side>0?i%2?verdigris:teal:oxide).multiplyScalar(light)]
 },side<0),WHITE)
 for(let side of pair)f.add(surface(1,16,(u,v)=>[...at(side===1?0:1,v,-.024*u),u,v]),brass)
 for(let v of [0,1])f.add(surface(9,1,(u,j)=>[...at(u,v,-.024*j),u,j]),brass)
 for(let u of [.019,.981,.5])f.tube(u===.5?edge:rim,Array.from({length:15},(_,i)=>at(u,i/14,.003)),.0098,16,6,.004)
 for(let d of pair){
   flourish(f,(a,v,h)=>at(.5+d*(.061+a*.36),.278+v*.53,h+.006),.007,edge,rim)
   leafRelief(f,(u,v,h)=>at(u,v,h+.006),[.5+d*.084,.152],[.5+d*.077,.796],.061,[brass,edge,rim],d*.133,14,.013)
 }
 f.egg(jade,...at(.5,.116,.009),.032,.024,.032,0,11)
 f.rod(brass,[-.097,0,0],[.097,0,0],.025,.025,0,11)
 for(let d of pair)f.rod(rim,[d*.086,0,0],[d*.122,0,0],.031,.031,0,11)
 return f.geo()
}
export function alchemy(s,x,y,z,size=1,heading=0,key='furnace'){
 const {w,b,p}=s
 const root=group(p,x,y,z)
 root.rotation.y=heading;root.scale.setScalar(size);root.name='九瓣莲华炉'
 const patina=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:51,specular:0x866641})
 b.frame(x,y,z,heading,()=>{
  b.contact?.(0,.006,0,2.486,2.486,.932)
  b.contact?.(0,.198,0,1.271,1.267,.576)
  turn(b,0,0,0,[[.002,0,oxide],[.008,.678,oxide],[.022,.709,brass],[.052,.711,bronze],[.063,.688,edge],[.097,.671,oxide],[.127,.594,verdigris],[.152,.569,teal],[.174,.576,edge],[.19,.492,oxide],[.19,0,deep]],24)
 },size)
 const fixed=new Batch()
 foot(fixed);chamber(fixed);ears(fixed)
 const body=metal(fixed,root,patina)
 body.name='兽足 · 云耳 · 镂花火窗'
 w.masonry.push(body)
 s.solid(x,y+.213*size,z,.526*size,.984*size,.526*size,true)
 const fire=lit(0xff7b16,{emissive:0xff561b,shininess:9})
 const coals=new Batch()
 turn(coals,0,0,0,[[.626,0,WHITE],[.64,.354,WHITE],[.714,.461,WHITE],[.864,.482,WHITE],[.95,.441,WHITE],[1.026,.365,WHITE],[1.033,0,WHITE]],48)
 const pot=coals.draw(root,fire)
 const leafGeo=leaf(),shells=new T.InstancedMesh(leafGeo,patina,9),temp=new T.Object3D()
 root.add(shells);shells.frustumCulled=false
 const seed=new Batch()
 seed.egg(0xefa33b,0,0,0,.087,.087,.087,GLAZE,25)
 for(let q of pair)seed.ring(wire,0,0,0,.091,.004,.47,q*.642,0,31,6)
 const orb=metal(seed,root,patina)
 const flame=glow(orb,w.maps.glow,0xff932d,0,0,0,.943,.69)
 const heat=glow(root,w.maps.glow,0xff6b19,0,1.223,0,1.49,.47)
 const fog=vapour(s,x,y+1.384*size,z,size*1.11,0xffd48e)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffdfa1),21),phase=rng(316)
 const scatter=Array.from({length:sparks.count},()=>[phase(0,1),phase(-PI,PI),phase(.103,.43)])
 root.add(sparks);sparks.frustumCulled=false
 w.actors.push(({t,pos})=>{
    const dt=w.realm?.elapsed(key)??90,open=smooth(dt,.053,.728)*(1-smooth(dt,1.986,2.661))
    const rise=smooth(dt,.439,1.183),vanish=smooth(dt,1.918,2.367)
    const near=pos.distanceToSquared(p.position)<39**2
    fog.visible=near;root.visible=near
    if(!near)return
    for(let i=0;i<9;i++){
       const a=tau*i/9
       temp.position.set(.501*sin(a),1.216,.501*cos(a))
       temp.rotation.set((1.159+.08*cos(i*4))*open,a,0,'YXZ')
       temp.scale.setScalar(1);temp.updateMatrix();shells.setMatrixAt(i,temp.matrix)
    }
    shells.instanceMatrix.needsUpdate=true
    fire.emissiveIntensity=.212+.093*sin(5*t)+.052*cos(13*t)+1.341*open
    fire.color.set(0xae3516).lerp(col(0xffb026),.15+.123*sin(4.219*t)+.69*open)
    orb.visible=rise>.02&&vanish<.999
    orb.position.y=1.137+.788*rise+.29*vanish+.036*sin(t*5)
    orb.rotation.set(t*1.534,t*2.56,0);orb.scale.setScalar(.78+.24*rise-.891*vanish)
    heat.material.opacity=.06+.48*open
    sparks.visible=open>.008
    if(sparks.visible){
      for(let i=0;i<sparks.count;i++){
         const [o,a,r]=scatter[i],u=(dt*.82+o)%1,phi=a+u*6.791
         const radius=r*(.727+.213*sin(u*PI))
         temp.position.set(radius*sin(phi),1.136+1.171*u,radius*cos(phi))
         temp.scale.setScalar((.006+.011*open)*sin(PI*u));temp.updateMatrix()
         sparks.setMatrixAt(i,temp.matrix)
      }
      sparks.instanceMatrix.needsUpdate=true
    }
 })
 point(s,key,[x,y+1.184*size,z],'启莲炉炼丹','Brew an elixir',r=>r.brew(key),{range:2.81,tolerance:.883})
}

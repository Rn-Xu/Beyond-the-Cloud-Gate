// 月白. A continuous cheek surface supports the eye rims and the red brush
// markings. Silhouette tufts, ear conchae, paws, and the silk knot are separate
// meshes. Local +Z is forward. All dimensions are in metres.
import {T,PI,half,tau,abs,cos,sin,hypot,exp,min,max,sqrt,clamp,smooth,lerp,damp,vec,col,rng,surface,group,mesh,lit,flat,Batch,WHITE} from './base'
import {sweep,shell,side,plume,pa,ramp,X,Y} from './carving'
import {weld,pair,wire,teal,bronze,gilt,turn} from './craft'
const cloud=0xfff6e7,cream=0xffecdc,russet=0x9b4350,rose=0xd9817a,ivory=0xfff8f1,
      coal=0x29172a,flint=0x65516b,shade=0xb9b2c7,ruff=[0xc094a1,0xffdfc9,ivory,0xfacce0]
const gold=[0x6b372e,0xab5b27,0xffcc68,0x90553d],red=[0xaa2427,0xf05041,0xd03023,0x8f232a]
function ear(parent,d,mat){
 const b=new Batch(),o=group(parent,d*.122,.123,-.021)
 const sculpt=(a,t,h=0)=>{
    const r=pa([.072,.104,.094,.069,.038,.001],t)
    const x=.121*t+.013*sin(PI*t)+a*r
    const y=.272*t+.013*(1-a*a)+.019*a
    const z=t*.02-.054*sin(PI*t)+.065*a*a*(1-t*.778)-.042*a+h
    return [x*d,y,z]
 }
 b.add(surface(28,26,(u,t)=>{
    const a=u*2-1,l=sin(t*PI)
    const v=clamp((abs(a)-.519)*3.85+(1-l)*1.757)
    const c=col(0x9e3f50).lerp(col(0xf3aa9e),.684*t+.317*a*a).lerp(col(cream),v)
    c.lerp(col(0xa73437),.819*smooth(t,.756,.994))
    return [...sculpt(a,t),u,t,c]
 },d<0),WHITE)
 b.add(surface(20,18,(u,t)=>{
    const a=u*2-1
    return [...sculpt(a,t,-.124*(1-a*a)*(.79+.23*sin(PI*t))*(1-t)),u,t,
      col(shade).lerp(col(cloud),smooth(t,.0,.594)).lerp(col(russet),smooth(t,.539,1))]
 },d>0),WHITE)
 for(let k of pair){
   sweep(b,[.01,.18,.44,.731,.883,1].map(t=>sculpt(k*.954,t,.004)),[.024,.023,.018,.012,.009,.001],
     [rose,ivory,cream,russet],.83,7,16,X)
 }
 for(let i=-2;i<=2;i++){
   const a=i*.299
   plume(b,[[.065*d,-.021,-.021],sculpt(a*.57,.152,.044),sculpt(a*.82,.326,.035),sculpt(a,.471+.111*sin(i*.897),.019)],.028,ruff,X,.071*i,13,.48,8)
 }
 b.draw(o,mat)
 return o
}
function skull(parent,mat,glass,satin){
 const face=new Batch(),boss=new Batch(),o=group(parent,0,.734,.448)
 const cheeks=[.004,.129,.195,.217,.204,.184,.159,.113,.005]
 const nose=[.02,.117,.171,.194,.211,.201,.176,.124,.006]
 const locus=[.011,.021,.012,-.013,-.019,-.026,-.047,-.048,-.058]
 const arc=(a,v,h=0)=>{
    const k=cos(a),q=sin(a),r=pa(cheeks,v),depth=pa(nose,v)
    const expression=.017*exp(-((v-.51)**2/.008+(abs(a)-.571)**2/.087))
    const mask=.005*sin(4*a)**2*sin(v*PI)-expression
    const center=pa(locus,v),span=r+mask
    const snout=pa([.017,.09,.158,.214,.263,.303,.326,.299,.241,.203,.193,.183],v/.55)
    const b=exp(-a*a/(.129+.031*sin(PI*v/.55)))*(1-smooth(v,.428,.562))
    const length=(snout-center-depth)*b
    return [q*(span+h),-.166+.392*v,center+k*(depth+mask+h)+length]
 }
 face.add(weld(surface(94,64,(u,v)=>{
    const a=tau*(u-.5),t=abs(a)
    const c=col(0xbd8e88).lerp(col(cream),.284+.683*smooth(v,.067,.592)).lerp(col(ivory),.49*cos(a*2)**2)
    const hollow=exp(-((v-.493)**2/.016+(t-.594)**2/.098))
    const blush=exp(-((v-.366)**2/.013+(t-.763)**2/.104))
    c.lerp(col(0xa85550),blush*.509+hollow*.463)
    c.lerp(col(0xc77568),.201*smooth(v,.47,.777)*(1-smooth(v,.717,.914)))
    return [...arc(a,v),u,v,c]
 }),94),WHITE)
 // Nose and jaw follow one continuous nasal ridge from the forehead.
 shell(boss,[[.298,.019,-.025,-.064],[.319,.047,-.019,-.071],[.336,.043,-.024,-.066],[.351,.022,-.044,-.053],[.352,.008,-.046,-.048]],
   (y,v)=>col(0x221326).lerp(col(0x634052),smooth(y,.17,1)*.81),21,14,(x,y,z)=>[x*(1+.31*(y+.039)*41),y,z])
 boss.egg(0xe9b4a3,-.012,-.029,.344,.007,.003,.002,0,8)
 const eyes=[]
 for(let d of pair){
   const eye=new Batch(),lid=new Batch()
   const rim=(t,u,h=.008)=>{
      const v=.484+t*.059+(.166*(u-.476))*powArc(t)
      return arc(d*(.294+t*.651),v,h+.011*powArc(t)*sin(u*PI))
   }
   const powArc=x=>Math.pow(Math.max(0,sin(PI*x)),.738)
   eye.add(surface(36,21,(t,u)=>{
      const x=t-.451,y=(u-.549)*.811,r=hypot(x*1.272,y)
      const c=col(0xffe7d0)
      if(r<.524){
         c.set(0x232032).lerp(col(0x178184),.14+.663*(1-u))
         c.lerp(col(0x85ffe4),.895*smooth(.71-u,.073,.693)*(1-smooth(r,.384,.532)))
         c.lerp(col(coal),smooth(r,.412,.529))
         if(hypot(x*3.01,y)<.342)c.set(0x170d23)
      }
      return [...rim(t,u),t,u,c]
   },d<0),WHITE)
   for(let edge of [0,1]){
      const pts=[0,.14,.326,.537,.723,.899,1].map(t=>rim(t,edge,.009))
      sweep(eye,pts,edge?[.002,.004,.006,.008,.008,.006,.001]:[.001,.002,.003,.002,.002,.001,.001],edge?coal:0x99444a,.725,7,19,Y)
   }
   sweep(eye,[rim(.637,1),rim(.851,1),rim(1,1),arc(d*1.053,.598,.011)], [.006,.008,.006,.001],coal,.751,6,10,Y)
   eye.egg(WHITE,...rim(.399,.758,.011),.012,.011,.009,0,12)
   eye.egg(0xc8fff1,...rim(.612,.307,.011),.005,.003,.005,0,8)
   sweep(lid,[0,.23,.48,.717,1].map(t=>rim(t,.54+.086*sin(t*PI),.009)),[.001,.003,.005,.004,.001],coal,.637,7,13,Y)
   const iris=eye.draw(o,glass),blink=lid.draw(o,mat)
   eyes.push([iris,blink])
   // Vermilion markings lie on the curved forehead, with a gold central scale.
   for(let [pts,width] of [
      [[[.329,.625],[.513,.682],[.72,.709],[.883,.695]],[.001,.007,.007,.001]],
      [[[.753,.38],[.926,.416],[1.075,.513],[1.158,.583]],[.001,.009,.007,.001]],
      [[[.888,.32],[1.025,.349],[1.182,.453]],[.001,.005,.001]],
      [[[.056,.653],[.16,.729],[.134,.803],[.079,.836]],[.001,.01,.005,.001]]
   ])sweep(face,pts.map(([a,v])=>arc(d*a,v,.003)),width,[0x94203b,0xc53126,0xe76943],.279,6,12,Y)
   sweep(face,[[0,.229],[.077,.213],[.21,.208],[.324,.23],[.383,.264]].map(([a,v])=>arc(d*a,v,.002)),
      [.0016,.0015,.002,.0024,.001],0x86363d,.963,6,12,Y)
   for(let q=0;q<3;q++){
      const p=arc(d*(.314+.035*q),.343-q*.023,.003)
      boss.egg(0x8f5f58,...p,.0025,.002,.0025,0,6)
      face.tube(0xd89d74,[p,...side([[.161,-.041-q*.016,.262],[.212,-.024-q*.021,.236],[.25+q*.027,-.022-q*.032,.22]],d)],.00098,11,4,.00017)
   }
   for(let k=0;k<6;k++){
     const a=.991+.165*k,v=.431+.049*sin(k*2)
     plume(face,[arc(d*a,v-.112,-.069),arc(d*a,v,-.006),[d*(.238+.027*sin(k)),.007-(k%3)*.032,.073-.041*k],[d*(.306+.036*cos(k*4)),.009-(k%3)*.047,.04-.049*k]],
       .048,[0xc58f87,cream,0xfff6df,ivory],Y,-.23,13,.66)
   }
 }
 sweep(face,[.296,.257,.228].map(v=>arc(0,v,.0018)),[.001,.0018,.0015],coal,1,6,9)
 const forehead=arc(0,.737,.002)
 boss.egg(0xa83629,...forehead,.019,.033,.019,0,14,-.55)
 boss.egg(0xffc464,forehead[0],forehead[1]+.002,forehead[2]+.012,.011,.024,.014,0,14,-.55)
 const ears=pair.map(d=>ear(o,d,mat))
 face.draw(o,mat);boss.draw(o,satin)
 return {o,eyes,ears}
}
function brush(parent,mat){
 const o=group(parent,0,.516,-.464),b=new Batch()
 const gradient=ramp([0xba7c69,0xeb967b,0xfce7ce,0xfff4df,0xfffbeb,0xf5e3e7,0xeba795,0xb63031])
 const path=[[0,0,0],[0,.029,-.188],[0,.175,-.372],[0,.396,-.512],[0,.62,-.644],[0,.741,-.811],[0,.823,-.934],[0,.939,-1.079]]
 const thick=[.055,.139,.198,.228,.236,.176,.097,.001]
 sweep(b,path,thick,(v,a,k)=>gradient(v+.022*sin(a*7.9+v*4.17),.92+.096*cos(a*14+k*9-v*2)),.84,28,35,X,0,1)
 // Tapered locks trail around the exterior instead of intersecting flat fins.
 for(let i=0;i<18;i++){
   const phi=i*2.3999,k=i%3,v0=.096+k*.157
   let ridge=[]
   for(let j=0;j<4;j++){
     const v=v0+j*.122,r=pa(thick,v)*[.653,.886,1.07,1.09][j]
     const a=phi-.811*v
     ridge.push([r*cos(a),pa(path.map(a=>a[1]),v)+r*.548*sin(a),pa(path.map(a=>a[2]),v)+r*.731*sin(a)])
   }
   plume(b,ridge,.052,[0xffceb3,ivory,cream,k===2?0xea9b76:ivory],X,.329,11,.527,7)
 }
 b.draw(o,mat);return o
}
function leg(parent,fore,d,mat,trim){
 const q=group(parent,d*.132,fore?.547:.563,fore?.284:-.318),a=new Batch(),h=fore?.291:.281
 const limb=group(q,0,-h,fore?-.041:.068),l=new Batch()
 const axis=(y,z)=>[0,y,z]
 if(fore)sweep(a,[axis(.09,0),axis(-.022,0),axis(-.117,-.02),axis(-.237,-.07),axis(-.3,-.039),axis(-.35,-.029)],
  [.029,.086,.085,.065,.056,.009],[0xd8a28e,cloud,cream,0xf6d3b8],1.23,12,14,X)
 else sweep(a,[axis(.084,-.043),axis(-.016,0),axis(-.123,.056),axis(-.22,.091),axis(-.28,.069),axis(-.349,.035)],
  [.069,.108,.122,.091,.076,.013],[0xb8715a,cream,ivory,0xf6cbb6],1.322,14,15,X)
 const L=fore?.256:.282
 sweep(l,[axis(.069,0),axis(0,0),axis(-L*.326,fore?.02:-.054),axis(-L*.58,fore?.031:-.078),axis(-L*.821,fore?.043:-.053),axis(-L*.909,fore?.049:-.041)],
    [.039,.054,.048,.041,.039,.043], [0xe4a17d,0xffdbc1,cloud,0xd6c4cb,0xd98967,0x8a3b33],1.072,12,16,X)
 const tip=fore?.064:-.018
 l.egg(0xb46141,0,-L+.042,tip,.057,.045,.084,0,11)
 for(let i=-1;i<=1;i++)l.egg(0xc36c47,i*.033,-L+.028,tip+.06-.017*abs(i),.021,.025,.041,0,10)
 if(fore)l.ring(wire,0,-L+.103,.033,.046,.009,half-.141,0,0,13,5)
 a.draw(q,mat);l.draw(limb,mat)
 return {q,limb,d,fore}
}

export function spiritFox(parent){
 const root=group(parent),spine=group(root),b=new Batch()
 root.name='月白 · 守铃灵狐'
 const fur=lit(0xe2dce1,{side:T.DoubleSide,vertexColors:true,shininess:13,specular:0x21191a})
 const glass=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:63,specular:0x594048})
 const satin=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:49,specular:0x73523e})
 shell(b,[[-.51,.015,.539,.428],[-.453,.131,.671,.377],[-.308,.192,.758,.318],[-.097,.143,.723,.353],[.174,.161,.723,.285],[.29,.191,.772,.319],[.371,.164,.743,.381],[.447,.074,.641,.526],[.458,.006,.58,.57]],
   (y,v,x)=>col(0xd79e90).lerp(col(cloud),.627+.281*y).lerp(col(0xeea477),.273*smooth(v,.27,.0)),32,39)
 sweep(b,[[0,.475,.298],[0,.631,.327],[0,.756,.398],[0,.833,.451]],[.137,.18,.156,.117],[0xbc8f83,cream,ivory,0xd78364],1.082,24,24,X)
 for(let i=-5;i<=5;i++){
   const a=i*.278
   plume(b,[[.148*sin(a),.718,.387],[.199*sin(a),.619,.321+.184*cos(a)],[.217*sin(a),.526,.252+.227*cos(a)],[.195*sin(a),.338+abs(i)*.028,.201+.26*cos(a)]],
     .059,[0xe8b79f,cloud,cream,0xf6ceb9],X,.101*i,14,.61)
 }
 b.draw(spine,fur)
 const collar=new Batch()
 for(let h of [.628,.662,.69])collar.ring(h===.662?0xbe2633:gilt,0,h,.35,.182,h===.662?.031:.013,half+.279,0,0,32,7)
 collar.egg(0xab1f27,0,.624,.536,.052,.034,.027,0,10)
 for(let d of pair){
    sweep(collar,side([[.004,.633,.53],[.108,.69,.48],[.142,.651,.469],[.083,.61,.506],[.019,.619,.54]],d),[.011,.022,.016,.019,.01],red,.516,6,16,Y)
    plume(collar,side([[.016,.618,.539],[.079,.568,.538],[.106,.536,.507],[.103,.422,.491]],d),.024,red,X,.29,13,.247,6)
 }
 collar.draw(spine,satin)
 const charm=group(spine,0,.607,.545),c=new Batch()
 c.ring(bronze,0,-.013,0,.028,.005,0,0,0,12,5)
 turn(c,0,-.13,0,[[0,.004,bronze],[.011,.038,bronze],[.018,.054,wire],[.023,.053,gilt],[.051,.049,bronze],[.088,.033,wire],[.1,.012,gilt],[.101,0,bronze]],18)
 c.egg(teal,0,-.08,.047,.017,.019,.006,0,10);c.draw(charm,satin)
 const {o,eyes,ears}=skull(spine,fur,glass,satin)
 const legs=[]
 for(let d of pair)for(let f of [true,false])legs.push(leg(root,f,d,fur,satin))
 const tail=brush(spine,fur),tails=[tail,tail.clone(),tail.clone()]
 spine.add(tails[1],tails[2])
 let last=-1,yaw=0,pitch=0
 function pose(t,{look=0,tilt=0,bound=0,extra=0,flight=0,run=0}={}){
    const dt=clamp(t-last,0,.19);last=t
    yaw=damp(yaw,clamp(look,-.85,.85),7,dt)
    pitch=damp(pitch,clamp(tilt,-.58,.563),7,dt)
    const breath=.012*sin(t*2.802)
    spine.position.y=breath+.038*bound
    o.rotation.set(-pitch+.047*cos(t*3.317),yaw,.068*sin(t*2.611)-.12*yaw,'YXZ')
    o.position.y=.734+breath*.473
    for(let i=0;i<2;i++){
       const blink=(t+.01*i)%4.189
       const open=blink>.158&&!(blink>3.716&&blink<3.796)
       const d=i===0?-1:1
       eyes[i][0].visible=open;eyes[i][1].visible=!open
       ears[i].rotation.x=-.176-.37*flight+.351*Math.pow(max(0,cos((t+i*1.88)*4.23)),26)
       ears[i].rotation.y=d*.062
    }
    charm.rotation.x=-.207-.161*cos(3.336*t)-.83*flight
    for(let i=0;i<3;i++){
       const q=tails[i],a=[0,1,-1][i],k=i===0?1:extra
       q.visible=k>.01
       q.scale.setScalar(k*(i===0?1:.904))
       q.rotation.set(.037+.137*sin(2.697*t+i)-.703*flight-.384*abs(a),.23*sin(2.124*t+.557*i)+a*.823+.636,-a*.237,'YXZ')
    }
    for(let {q,limb,d,fore} of legs){
       const phase=run+(fore?0:3.42)+d*.71
       const step=sin(phase)
       q.rotation.x=flight*(.59*step+(fore?-.31:.51))
       limb.rotation.x=flight*((fore?.43:-.51)+.736*cos(phase))
    }
 }
 pose(.3);return {root,pose,tail,tails,ears,head:o,legs}
}

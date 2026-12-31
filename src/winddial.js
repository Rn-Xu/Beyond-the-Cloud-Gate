// The model is a second, very small rig of the player's own windship.
// Neither the collider nor the interactions on the full-size boat are cloned.
import {T,Batch,group,mesh,glow,vec,PI,tau,half,sin,cos,abs,min,max,smooth,tint,WHITE,surface,rng} from './base'
import {wire,gilt,bronze,teal,malachite,umber,cream,pair,turn,jewel,flourish,leafRelief,lotusBoss} from './craft'
import {penumbra} from './penumbra'
import {point} from './interest'

const jade=0x4ddcbe,ruby=0xf04c29,marine=0x07384b,ink=0x071d30,mahogany=0x651e23
const X=.936,C=.879,Z=-.283
function spire(b,x,h=.65){
 const points=[[.004,.138,mahogany],[.022,.147,bronze],[.029,.152,wire],[.042,.152,gilt],[.051,.137,umber],
    [.072,.136,mahogany],[.077,.14,gilt],[.083,.14,wire],[.093,.119,teal],[.116,.088,teal],[.129,.075,marine],[.134,.078,gilt],
    [.147,.079,wire],[.158,.051,bronze],[.187,.041,marine],[.201,.051,gilt],[.212,.049,wire],[.22,.029,marine],
    [h-.102,.02,teal],[h-.093,.037,teal],[h-.08,.051,gilt],[h-.076,.051,wire],[h-.032,.022,bronze],[h,.016,gilt]]
 turn(b,x,0,.049,points,24)
 for(let i=0;i<12;i++){
   let a=i*tau/12
   leafRelief(b,(u,v,z)=>[x+sin(a)*(.121-.049*v+z)+cos(a)*u,.091+.039*v,.049+cos(a)*(.121-.049*v+z)-sin(a)*u],[0,0],[0,1],.022,[jade,teal,wire],0,6,.01)
 }
}
function impeller(w,p,b,d){
 const x=X*d,h=d<0?.789:.859,rate=d<0?1:2,H=rate===2?ruby:jade
 spire(b,x,h)
 b.ring(gilt,x,h,.048,.277,.01,0,0,0,52,7)
 b.ring(bronze,x,h,.022,.262,.013)
 b.ring(wire,x,h,.035,.262,.006)
 b.rod(bronze,[x,h,-.063],[x,h,.127],.031,.032,0,16)
 for(let j=0;j<12;j++){
    let a=j*PI/6
    b.box(j%3?gilt:H,x+.278*sin(a),h+.278*cos(a),.05,j%3?.012:.026,j%3?.026:.035,.025,0,0,0,-a+PI*.25)
 }
 const node=group(p,x,h,.103),f=new Batch()
 const n=d<0?5:8
 for(let j=0;j<n;j++){
    const map=(u,v,z=0)=>{
       const a=j*tau/n+d*(.448-.66*v),s=sin(a),c=cos(a),r=.038+v*.197
       return [r*s+u*c,r*c-u*s,z+u*.32*d-.032*sin(v*PI)]
    }
    // Silk sloops. The upturned lip and the curled back are both closed.
    for(let s of pair)f.add(surface(6,11,(u,v)=>{
       const k=sin(v*PI)**.611,y=(u-.5)*.613*k/n
       const a=map(y,v,.002*s-.017*sin(u*PI)*k)
       const hue=u<.192||u>.843?gilt:v>.81?wire:H
       return [...a,u,v,tint(hue,s<0?.43:.53+.48*u+.21*v)]
    },s<0),WHITE)
    f.tube(wire,[0,.25,.5,.75,1].map(v=>map(0,v,.006-.017*sin(v*PI))),.0043,8,4,.0019)
    f.egg(H,...map(0,.967),.011,.011,.011,0,6)
 }
 f.rod(bronze,[0,0,-.028],[0,0,.019],.069,.073,0,16)
 f.ring(wire,0,0,.02,.069,.006,0,0,0,20,5)
 lotusBoss(f,0,0,.029,.06,0,10)
 f.draw(node,w.pal.arch)
 const light=glow(p,w.maps.glow,H,x,h,.194,.379,.62)
 const token=new Batch()
 for(let j=0;j<4;j++){
    let a=j*half
    token.box(H,x+.3*sin(a),h+.3*cos(a),.134,.029,.029,.016,0,0,0,PI/4)
 }
 const lights=token.draw(p,w.pal.light)
 return {node,rate,h,x,light,lights}
}
function atlas(w,p,b){
 const o=group(p,0,C,Z)
 const R=.671
 b.rod(mahogany,[0,C,Z-.033],[0,C,Z-.003],R,R,0,80)
 b.rod(bronze,[0,C,Z-.003],[0,C,Z+.015],R,.659,0,80)
 b.rod(ink,[0,C,Z+.015],[0,C,Z+.019],.64,.64,0,80)
 b.rod(marine,[0,C,Z+.019],[0,C,Z+.023],.549,.549,0,72)
 for(let [r,t,c] of [[.668,.011,gilt],[.655,.013,bronze],[.638,.006,wire],[.558,.004,wire],[.535,.008,gilt],[.517,.003,jade],[.368,.0027,teal],[.226,.004,teal]]){
    b.ring(c,0,C,Z+.026,r,t,0,0,0,72,6)
 }
 for(let i=0;i<96;i++){
    const a=i*tau/96,L=i%4?.021:.049,r=.63-L*.5
    if(i%8)b.box(i%4?gilt:wire,r*sin(a),C+r*cos(a),Z+.023,i%4?.004:.009,L,.007,0,0,0,-a)
    else{
       jewel(b,.6*sin(a),C+.6*cos(a),Z+.027,.03,i%24?jade:ruby)
       const map=(u,v,h=0)=>[(.5-v*.104)*sin(a)+u*cos(a),C+(.5-v*.104)*cos(a)-u*sin(a),Z+.024+h]
       leafRelief(b,map,[0,0],[0,1],.024,[gilt,bronze,jade],0,9,.008)
    }
 }
 const sky=new Batch(),ran=rng(7677)
 for(let i=0;i<68;i++){
    const a=ran(0,tau),r=ran(.192,.505)
    sky.egg(i%3?0xffdb95:0x9afdf4,r*sin(a),r*cos(a),.036,ran(.002,.006),ran(.003,.008),.003,0,4)
 }
 const coords=[[-.31,.097],[-.302,.192],[-.235,.237],[-.166,.372],[-.038,.348],[.051,.261],[.027,.178],[-.09,.203],[-.166,.372]]
 for(let i=1;i<coords.length;i++){
    const a=coords[i-1],d=coords[i]
    sky.rod(0x8ecaca,[...a,.041],[...d,.041],.0024,.0019,0,4)
    sky.egg(wire,...a,.042,.011,.011,.009,0,7)
 }
 sky.draw(o,w.pal.light)
 // Two bronze arcs, pierced by the bolts of the cradle.
 for(let d of pair){
    b.tube(bronze,[[d*.599,.138,-.071],[d*.491,.279,-.212],[d*.412,.347,Z],[d*.257,.267,Z],[d*.207,.149,-.197]],.027,14,7)
    b.box(mahogany,d*.327,.109,-.144,.067,.196,.114)
    b.box(wire,d*.327,.174,-.144,.098,.021,.145)
    for(let i=0;i<2;i++)flourish(b,(x,y,z)=>[d*(.296+x*.321),.149+y*.243+i*.024,-.202+z+i*.088],.011)
 }
 return o
}
function cradle(b){
 for(let [h,W,D,H,c] of [[.038,1.373,.574,.069,umber],[.076,1.396,.585,.016,gilt],[.101,1.344,.543,.047,mahogany],[.134,1.308,.52,.027,bronze],[.158,1.316,.532,.021,wire],[.188,1.259,.513,.043,teal],[.212,1.271,.524,.008,gilt]]){
    b.box(c,0,h,-.012,W,H,D)
 }
 b.box(gilt,0,.141,.272,.433,.244,.038)
 b.box(ink,0,.141,.295,.412,.22,.012)
 const W=[[-.13,.21],[-.064,.073],[0,.178],[.067,.073],[.137,.211]]
 for(let i=1;i<5;i++){
    b.rod(wire,[...W[i-1],.309],[...W[i],.309],.008,.008,0,10)
 }
 for(let a of W)b.egg(jade,...a,.312,.012,.012,.012,0,7)
 for(let d of pair){
    lotusBoss(b,d*.566,.125,.278,.074)
    flourish(b,(u,v,z)=>[d*(.249+.237*u),.103+.163*v,.261+z],.007)
    for(let n=0;n<3;n++){
       const r=(n+1)*.071
       b.ring(n%2?wire:jade,d*.022,.217,-.005,r,.003,half,0,0,36,5)
    }
 }
}
export function windInstrument(w,p){
 const b=new Batch(),r=w.realm
 cradle(b)
 const sky=atlas(w,p,b)
 const pins=pair.map(d=>impeller(w,p,b,d))
 b.draw(p,w.pal.arch)
 const ao=penumbra(p)
 ao.at(0,.004,0,1.58,.673,.61,true)
 for(let d of pair)ao.at(d*X,.004,.049,.5,.5,.62)
 ao.finish()
 const small=group(p,0,.493,.067),model=group(small)
 const pieces={}
 w.ship.miniatures={center:model,pieces}
 model.rotation.y=half
 model.scale.set(.028,.046,.048)
 for(let name of ['hull','walk','cabin','roof','lamps','trim']){
    const m=w.ship.pieces[name].clone()
    m.visible=true
    pieces[name]=m
    model.add(m)
 }
 for(let s of w.ship.sail.sails)model.add(s.clone())
 const wings=w.ship.wings.bank.map(({frame,d,i})=>{
    const rig=frame.clone()
    model.add(rig)
    return {blade:rig.children[0],d,i}
 })
 const pulse=glow(p,w.maps.glow,0x4cfff0,0,.248,.014,.486,.537)
 const s={w,p,data:{id:1}}
 function tune(d){
    r.air=d;r.obtain('tuned');w.sound.event('stone',d)
    if(!d){r.message('风调归正','Fair wind','扶摇恢复寻常航速。','Return to the usual sailing speed.');return}
    r.message(d===2?'金风 · 逐日':'和风 · 听涛',d===2?'Gold · Swift':'Jade · Gentle',
       d===2?'扶摇已换疾风。掌舵和自航都能提速。':'扶摇已换徐风。放慢航速，留心两舷的风景。',
       d===2?'Quicker under the helm or on a charted course.':'A slower pace for exploring the scenery.')
 }
 const target=point(s,'talisman',[0,.755,.022],'习唤舟诀','Learn the ship call',r=>r.trace('call'),{range:2.514,tolerance:.28,facing:.42})
 for(let {x,h,rate} of pins)point(s,'pinwheel-'+rate,[x,h,.16],rate===2?'金风加速':'和风缓行',rate===2?'Swift sailing':'Gentle sailing',r=>tune(r.air===rate?0:rate),
    {range:2.637,aim:.293,tolerance:.19,weight:.338})
 function accept(){
    if(r.focus()?.key!=='talisman')return false
    r.obtain('windcall');w.sound.event('summon')
    r.message('双燕归舟','Call your ship','御剑时画一个 W，扶摇就会飞来接你。两侧风轮能调航速。','Draw W during sword flight to call the ship. The two fans set your sailing speed.',7.65)
    return true
 }
 function pose(t,charge,air){
    sky.rotation.z=-t*.048
    small.position.y=.491+.028*cos(2.83*t)+charge*.074
    small.rotation.y=.063*sin(t*1.16)
    small.rotation.z=.036*sin(1.66*t)
    for(const {d,i,blade} of wings)blade.rotation.z=d*(-.164+(.161+.253*charge)*sin(2.779*t-i*.76))
    pulse.material.opacity=.368+.18*sin(4*t)+.43*charge
    for(let {node,rate,light,lights} of pins){
       const k=air===rate
       node.rotation.z=(rate===1?.889:-1.82)*t+.513*sin(3*t+rate)*charge
       light.visible=lights.visible=k||charge>.01
       light.material.opacity=.53+.21*cos(7*t)
    }
 }
 return {target,small,accept,pose,play:t=>pose(t,1-smooth(r.elapsed('windcall'),.58,3.63),r.air)}
}

import {T,Batch,group,mesh,vec,PI,tau,half,sin,cos,sqrt,abs,hypot,lerp,clamp,smooth,min,max,rng,mod,WHITE,WOOD,tint,surface,glow} from './base'
import {teal,wire,bronze,gilt,pair,turn,lotusBoss,leafRelief,flourish,jewel} from './craft'
import {sweep,ramp} from './carving'
import {point} from './interest'
import {trainedTree,floret,cultivars} from './returntree'
import {penumbra} from './penumbra'
import {deck,stern} from './boatyard'
const green=0x165059,stone=0x8f8f7e,wood=0x5b1e23,ink=0x142133,pearl=0xf6dcb4
const soil=0x483226,stalk=0x245c4a
const X=1.313,Z=stern-.073,H=deck(stern-.127)+.886
const JARS=[1.142,1.557,1.969]
// Mounted on the *outside* of the stern, on two return brackets. Only the
// wooden shelf is solid. Leaves can be reached without blocking the aft door.
export function sternGardens(c){
 const {hull:b,trim:f}=c
 for(let d of pair){
    const x=X*d
    b.box(wood,x,H-.028,Z,1.351,.053,.489,WOOD)
    f.box(gilt,x,H-.066,Z,1.371,.023,.502)
    for(let m of pair){
       const a=x+.461*m
       f.rod(green,[a,H-.777,Z-.055],[a,H-.061,Z-.06],.046,.061,0,8)
       f.tube(bronze,[[a,H-.576,Z],[a,H-.348,Z+.161],[a,H-.071,Z+.183]],.047,7,6,.068)
       f.box(gilt,a,H-.568,Z-.071,.143,.061,.148)
    }
    f.box(green,x,H-.109,Z-.205,1.24,.086,.046)
    for(let m of pair)flourish(f,(u,v,h)=>[x+m*u*.624,H-.137+.213*v,Z-.226-h],.009)
    lotusBoss(f,x,H-.117,Z-.241,.086,PI)
 }
}
function folded(b){
 // A five-panel midnight screen. Scattered points are mother of pearl
 // studs. The disc in the middle is cut across a hammered sunburst.
 for(let i=-2;i<=2;i++){
    let d=Math.sign(i),a=-i*.093,x=i*.577,z=-.335+(.027*Math.abs(i)*(Math.abs(i)-1)+.023*abs(i))
    b.frame(x,0,z,a,()=>{
       b.box(wood,0,.883,0,.584,1.743,.049,WOOD)
       b.box(0x0a3945,0,.884,.029,.557,1.706,.017)
       b.box(ink,0,.89,.043,.507,1.62,.017)
       for(let k of pair){
          b.box(gilt,k*.269,.885,.047,.009,1.661,.011)
          b.box(0x1c6263,k*.238,.885,.054,.006,1.566,.006)
          b.box(gilt,0,.886+k*.836,.044,.543,.012,.023)
          for(let r of pair){
             const map=(u,v,h)=>[r*(.252-u*.163),.886+k*(.81-v*.172),.057+h]
             flourish(b,map,.005)
             leafRelief(b,map,[.15,0],[.423,.816],.062,[gilt,bronze,wire],.077,6,.008)
          }
       }
       const R=rng(87+i)
       for(let k=0;k<22;k++)b.egg(k%3?wire:teal,R(-.232,.232),R(.17,1.611),.057,.004,.006,.003,0,4)
    })
 }
 b.rod(0x583d2e,[.098,.954,-.288],[.098,.954,-.22],.511,.511,0,68)
 b.rod(0xe6bb76,[.098,.954,-.22],[.098,.954,-.214],.496,.494,0,68)
 b.ring(wire,.098,.954,-.216,.501,.007,0,0,0,62,5)
 for(let d of pair)for(let i=0;i<3;i++){
    const t=.497+i*.288
    const map=(u,v,h)=>[d*(1.288-u*.416),t+v*.291,-.195+h]
    flourish(b,map,.007,i%2?teal:gilt)
 }
}
function graft(w,p,b,i){
 const x=JARS[i],t=cultivars[i],z=.112,y=i===1?.151:.04
 const c=0x264f56
 turn(b,x,.004,z,[[0,.153,wood],[.014,.162,bronze],[.026,.161,gilt],[.035,.131,wood],[y,.109,wood],[y+.009,.137,gilt],[y+.024,.126,bronze],[y+.025,.001,c]],18)
 turn(b,x,y,z,[[.021,.084,c],[.045,.087,wire],[.061,.106,green],[.117,.126,t.base],[.169,.127,t.mid],[.248,.099,green],[.261,.107,gilt],[.271,.099,wire],[.272,.082,c],[.252,.08,soil],[.252,.001,soil]],26)
 for(let j=0;j<8;j++){
    const a=j*tau/8
    const plane=(u,v,h)=>[x+sin(a)*(.129+h-.006*sin(PI*v))+u*cos(a),y+.094+.127*v,z+cos(a)*(.129+h-.006*sin(PI*v))-u*sin(a)]
    leafRelief(b,plane,[0,0],[0,1],.029,[t.mid,t.base,t.rim],.013,6,.01)
 }
 b.ring(gilt,x,y+.084,z,.12,.004,half,0,0,24,5)
 for(let d of [-1,0,1]){
    const top=[x+.084*d,y+.442+.084*(1-d*d),z+d*.022]
    const stem=[[x,y+.252,z],[x+d*.046,y+.35,z+.012],top]
    b.tube(stalk,stem,.006,10,5,.003)
    const leaf=(u,v,h)=>[x+.046*d+v*(d||1)*.074,y+.336+.031*v+u,z+h]
    leafRelief(b,leaf,[0,0],[0,1],.031,[teal,green,wire],-.022,8,.009)
    floret(b,top,d?.076:.104,[.119*d,.021,1],.456*d,i,true)
 }
 const accent=new Batch()
 accent.ring(t.dot,x,y+.047,z,.105,.006,half,0,0,24,5)
 for(let d of pair)accent.box(t.dot,x+d*.148,y+.586,z,.022,.022,.011,0,0,0,PI*.25)
 return {x,y:y+.457,light:glow(p,w.maps.glow,t.dot,x,y+.434,z+.124,.452,.48),on:accent.draw(p,w.pal.light)}
}
function spout(w,p,b){
 const x=-1.538,R=.68,a=0x285465,ivory=0xe2baa5
 turn(b,x,0,.032,[[.004,.178,wood],[.021,.206,bronze],[.044,.204,gilt],[.051,.176,wood],[.101,.143,green],
   [.121,.15,wire],[.138,.126,bronze],[.176,.084,green],[.388,.067,teal],[.416,.127,teal],[.432,.164,gilt],[.46,.164,bronze],
   [.471,.081,green]],26)
 b.ring(gilt,x,.231,.032,.097,.009,half)
 for(let d of pair){
    b.tube(bronze,[[x+d*.171,.065,.054],[x+d*.114,.209,.049],[x+d*.147,.317,.029],[x+d*.117,.426,.047]],.023,17,6,.014)
 }
 turn(b,x,0,.032,[[.456,.101,bronze],[.473,.145,wire],[.503,.177,a],[.546,.212,teal],[.601,.246,0x427984],[.704,.246,0x246d71],
    [.752,.233,a],[.814,.153,a],[.82,.164,gilt],[.842,.161,wire],[.854,.14,a],[.896,.11,bronze],[.919,.138,wire],
    [.929,.166,teal],[.949,.164,gilt],[.986,.088,teal],[.992,.023,gilt],[1.044,.032,wire],[1.069,.013,gilt],[1.076,0,green]],32)
 for(let i=0;i<9;i++){
    const a=i*tau/9
    b.frame(x,.648,.032,a,()=>{
       leafRelief(b,(u,v,h)=>[u,v,.256+h-.031*(v/.128)**2],[0,-.115],[0,.124],.082,[0x49a197,0x195979,gilt],0,11,.013)
       jewel(b,0,.016,.273,.032,0xffc275)
    })
 }
 // Hollow loops and thumb rest of the bronze ewer.
 const L=[[x-.187,.779,.032],[x-.259,.856,.032],[x-.402,.874,.032],[x-.479,.761,.032],[x-.422,.612,.032],[x-.191,.568,.032]]
 sweep(b,L,[.049,.03,.026,.033,.029,.042],[bronze,gilt,wire,gilt],.642,9,28,[0,0,1])
 flourish(b,(u,v,h)=>[x-.298-u*.117,.777+v*.263,h+.041],.012)
 const nose=[[-1.357,.608,.042],[-1.181,.713,.072],[-1.12,.912,.156],[-.982,.961,.194],[-.909,.914,.196]]
 sweep(b,nose,[.116,.081,.062,.048,.035],[teal,a,gilt,wire,bronze],.894,14,24,[0,0,1])
 b.rod(gilt,[-.941,.935,.196],[-.907,.912,.196],.057,.047,0,18)
 b.rod(ink,[-.907,.912,.196],[-.902,.908,.196],.034,.034,0,15)
 for(let d of pair){
    b.egg(gilt,-1.092,.909,.154+d*.048,.032,.03,.026,0,9)
    b.egg(ink,-1.088,.913,.154+d*.07,.016,.017,.011,0,8)
    b.tube(gilt,[[-1.113,.932,.157+d*.022],[-1.171,1.056,.158+d*.053],[-1.235,1.099,.142+d*.043]],.021,11,6,.004)
 }
 lotusBoss(b,x,.284,.138,.071)
 const beads=new Batch()
 beads.egg(0x82ffed,0,0,0,.014,.029,.013,0,7)
 const g=beads.geo()
 const drops=Array.from({length:19},()=>mesh(p,g,w.pal.light))
 const arc=new Batch()
 arc.tube(0x9cfff0,Array.from({length:16},(_,i)=>path(i/15)),.016,20,7,.007)
 const stream=arc.draw(p,w.pal.light)
 function path(k){return [-.901+k*.562,.906-.157*k-.427*k*k,.195-.05*k]}
 return t=>{
   stream.visible=t>.261&&t<1.829
   for(let [i,m] of drops.entries()){
      let h=(t-i*.074-.061)/.519
      m.visible=h>=0&&h<1.26
      if(!m.visible)continue
      const c=max(0,h-1)*3.846
      const [x,y,z]=path(min(1,h))
      m.position.set(x+c*.144*sin(i*3.41),y+sin(PI*c)*.074,z+.079*c*cos(2*i))
      m.rotation.z=.618+.274*(1-h)
      m.scale.setScalar(1.046-c*.843)
   }
 }
}
function sternGraft(w,tree){
 const p=group(w.ship.root,X,H,Z+.036)
 p.rotation.y=PI
 const sap=tree.plant(p)
 sap.scale.setScalar(.763)
 const s={w,p,data:{id:-6}},r=w.realm
 const orb=glow(p,w.maps.glow,0xffc261,0,.534,.027,.484,.54)
 const spark=new Batch()
 for(let i=0;i<8;i++){
    const a=tau*i/8
    spark.egg(gilt,.067*sin(a),.087*cos(a),0,.004,.014,.005,0,6,0,0,-a)
 }
 const halo=spark.draw(p,w.pal.light)
 function receive(){
    r.obtain('nectar')
    w.sound.event('arrive')
    r.message('步步生莲','Lotus steps','在下方只有云海时收剑，便可踏花而行。再召剑继续飞。','Sheathe over open sky to walk on petals. Summon your sword to fly again.',7.5)
 }
 const token=point(s,'nectar',[0,.641,.047],'取花种 · 步步生莲','Gather lotus seeds',receive,{range:2.546,tolerance:.227,when:()=>r.has('graft')&&w.ship.aboard()&&!w.ship.returning})
 w.actors.push(({pos,t})=>{
    const d=pos.distanceToSquared(w.ship.root.position)
    p.visible=r.has('graft')&&d<(w.compact?21:39)**2
    if(!p.visible)return
    const k=r.sprig||0
    tree.pose(1.19,k)
    orb.material.color.set(cultivars[k].dot)
    halo.visible=orb.visible=!r.has('nectar')
    const y=.743+.074*sin(t*2.71)
    halo.position.set(0,y,.197);halo.rotation.z=t
    orb.position.set(0,y,.192)
 })
 return {p,token}
}
export function sprouting(w,p){
 const b=new Batch(),tree=trainedTree(w),r=w.realm
 const root=tree.plant(p)
 const side=sternGraft(w,tree)
 folded(b)
 const jars=JARS.map((u,i)=>graft(w,p,b,i))
 const water=spout(w,p,b)
 b.draw(p,w.pal.arch)
 const ao=penumbra(p)
 for(let x of JARS)ao.at(x,.004,.117,.489,.44,.689)
 ao.at(-1.538,.004,.032,.683,.571,.71)
 ao.at(0,.004,0,1.389,.632,.667)
 ao.finish()
 const s={w,p,data:{id:1}}
 function choose(k){
    r.petal=k;r.obtain('cutting')
    w.sound.event('stone')
    r.message(cultivars[k].zh+' · 折枝',cultivars[k].en+' sprig','对准老树或铜壶，让枝上开花。','Face the ancient tree or the kettle to water your cutting.')
 }
 function bathe(){
    r.sprig=r.petal||0
    r.obtain('graft')
    w.sound.event('summon')
    r.message('一树回春','Return of spring',r.has('nectar')?'云海里的莲步也换了颜色。':'另一株已在扶摇舟尾开花。穿过船舱，去船尾取花种。',r.has('nectar')?'Your lotus steps have a new colour.':'A twin is flowering on your ship. Walk through the cabin to the stern for seeds.',6.98)
 }
 const target=point(s,'graft',[0,.913,.016],'点化灵树','Awaken the tree',bathe,{range:2.936,facing:.456})
 point(s,'ewer',[-1.517,.714,.098],'引泉浇灌','Water the tree',bathe,{range:2.842,aim:.418,weight:.587})
 for(let [i,{x,y}] of jars.entries())point(s,'cutting-'+i,[x,y,.137],'折枝 · '+cultivars[i].zh,cultivars[i].en+' cutting',()=>choose(i),{range:2.868,tolerance:.218,weight:.433,aim:.208})
 function pose(t,k,age,chosen=k){
    tree.pose(age<0?.082:lerp(.082,1.19,smooth(age,.413,3.841)),k)
    for(let [i,obj] of jars.entries()){
       obj.on.visible=obj.light.visible=chosen===i
       obj.light.material.opacity=.314+.149*cos(4.53*t)
    }
    water(age)
 }
 return {root,target,tree,side,pose,play:t=>pose(t,r.sprig||0,r.has('graft')?r.elapsed('graft'):-1,r.petal||0)}
}

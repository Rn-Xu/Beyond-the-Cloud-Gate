import {T,group,vec,glow,Batch,WHITE,WOOD,tint,PI,tau,half,sin,cos,max,min,abs,lerp,smooth} from './base'
import {gilt,bronze,wire,teal,malachite,cream,umber,pair,turn,leafRelief,flourish,lotusBoss,jewel} from './craft'
import {penumbra} from './penumbra'
import {paperSwallow,rigFor} from './swallow'
import {point} from './interest'
import {launchKite} from './kitesky'
const persimmon=0xb53321,aubergine=0x481f3c,ink=0x10273b,lacquer=0x7c3019,cyan=0x6ee4ca
function rack(b){
 for(let d of pair){
    const x=.547*d
    b.box(lacquer,x,.038,-.021,.133,.062,.492,WOOD)
    b.box(wire,x,.062,-.021,.122,.014,.51)
    b.box(umber,x,.087,-.021,.107,.044,.502)
 }
 for(let [w,h,D,c,z,y] of [[1.49,.067,.392,persimmon,0,.127],[1.535,.021,.413,gilt,0,.168],[1.45,.026,.387,teal,0,.192],[1.19,.037,.201,umber,-.091,.216]]){
    b.box(c,0,y,z,w,h,D)
 }
 for(let x of [-.477,0,.477])jewel(b,x,.136,.209,.049,teal)
 for(let d of pair)flourish(b,(x,y,h)=>[d*(.061+.419*x),.117+y*.143,.203+h],.006)
 // The kite is loosely hooked onto the central fork, not the backdrop.
 for(let d of pair){
    const a=d*.293
    b.rod(lacquer,[a,.224,-.15],[.026*d,1.135,-.082],.033,.024,WOOD,10)
    for(let y of [.307,.39,.719,.99]){
       const x=lerp(a,.026*d,(y-.224)/.911),z=lerp(-.15,-.082,(y-.224)/.911)
       b.cyl(gilt,x,y,z,.04,.021,.04,0,11)
       b.cyl(teal,x,y+.018,z,.034,.017,.034,0,11)
    }
 }
 b.rod(gilt,[-.231,1.165,-.063],[.231,1.165,-.063],.032,.027,0,12)
}
function frame(b,d){
 const x=1.813*d
 // Three bamboo rods, cut rolls of red paper and binding silk.
 b.frame(x,0,0,-d*.277,()=>{
    turn(b,0,0,0,[[.005,.189,umber],[.028,.193,gilt],[.036,.177,bronze],[.042,.152,ink],
      [.092,.171,malachite],[.118,.179,gilt],[.137,.179,bronze],[.399,.196,teal],[.417,.202,gilt],
      [.442,.203,wire],[.451,.204,persimmon],[.48,.195,gilt],[.48,.17,wire],[.425,.164,ink],[.131,.139,ink]],24)
    for(let i=0;i<8;i++){
       const a=tau*i/8
       const map=(u,v,h)=>[(.179+.019*v+h)*sin(a)+u*cos(a),.137+.266*v,(.179+.019*v+h)*cos(a)-u*sin(a)]
       leafRelief(b,map,[0,0],[0,1],.046,[gilt,bronze,wire],.023,7,.014)
       leafRelief(b,map,[0,.16],[0,.86],.019,[persimmon,gilt,wire],.02,6,.026)
    }
    for(let i=0;i<3;i++){
       const h=[1.061,1.24,.957][i],x=(i-1)*.109
       b.rod(i%2?0xe4ba78:0xe6a953,[x*.746,.231,-.059],[x*1.717,h,-.093],.016,.013,WOOD,8)
       for(let j=0;j<4;j++){
          const k=.44+j*.178
          b.cyl(0xb78040,lerp(x*.746,x*1.717,k),lerp(.231,h,k),lerp(-.059,-.093,k),.018,.018,.017,0,8)
       }
    }
    for(let i=0;i<2;i++){
       const x=(i-.5)*.121,h=i===0?.857:.728
       turn(b,x,.456,.055,[[0,.056,d>0?persimmon:aubergine],[h-.462,.055,d>0?0xe55732:0x9b445d],[h-.456,.049,wire],[h-.456,.03,cream],[h-.462,.023,umber],[.042,.025,umber]],18)
       for(let y of [.57,.633])b.cyl(gilt,x,y,.055,.059,.015,.059,0,14)
       b.tube(0xffe8ad,[[x-.054,.554,.056],[x,.583,.115],[x+.055,.604,.063]],.0042,9,4)
    }
 })
 const side=-d
 const X=1.392*d
 turn(b,X,0,.131,[[.004,.113,ink],[.031,.119,bronze],[.041,.1,gilt],[.054,.079,umber],[.211,.079,0xc69d71],[.225,.116,wire],[.244,.114,gilt],[.254,.04,ink],[.292,.026,persimmon],[.296,.001,gilt]],19)
 for(let i=0;i<14;i++)b.ring(i%3?cream:wire,X,.06+.011*i,.131,.082,.005,half,0,0,14,4)
 b.tube(cream,[[X+.081*side,.092,.133],[X+.114*side,.038,.132],[X+.245*side,.011,.221],[X+.302*side,.013,.158],[X+.24*side,.018,.117],[X+.164*side,.014,.198],[X+.464*side,.012,.249]],.004,21,5,.003)
}
function halo(b){
 // Slender wooden lune with repeated cut-outs. Leave the tips of the
 // wing spars in the open end of the rack.
 const c=.936,z=-.259
 for(let [r,t,k] of [[.782,.022,umber],[.777,.01,gilt],[.73,.013,teal],[.712,.005,wire]]){
    b.ring(k,0,c,z+(k===gilt?.016:0),r,t,0,0,0,68,7)
 }
 for(let i=0;i<40;i++){
    const a=i*tau/40
    b.box(i%4?wire:persimmon,.747*sin(a),c+.747*cos(a),z,.019,.038,.017,0,0,0,-a)
    if(i%5===0)jewel(b,.776*sin(a),c+.776*cos(a),z+.025,.023,cyan)
 }
 for(let d of pair){
    const k=.635*d
    b.tube(umber,[[d*.571,.147,-.159],[d*.617,.243,z],[d*.509,.35,z]],.029,12,6,.019)
 }
}
export function kiteHouse(w,p){
 const base=paperSwallow(w).root
 const b=new Batch(),r=w.realm,ao=penumbra(p)
 const rig=rigFor(base,p)
 rig.root.position.set(0,1.115,.086)
 rig.root.scale.setScalar(.893)
 rack(b);halo(b)
 const ties=[]
 for(let d of pair){
    frame(b,d)
    ao.at(d*1.813,.004,0,.591,.58,.589)
    ao.at(d*1.392,.004,.131,.369,.371,.523)
    ao.at(d*.547,.004,-.026,.334,.66,.541,true)
    const disk=new Batch(),i=d<0?0:1
    const wing=rig.nodes[i].wing
    const k=group(wing,d*.865,.071,.025)
    disk.ring(wire,0,0,0,.104,.008,0,0,0,22,5)
    disk.box(cyan,0,0,0,.045,.045,.015,0,0,0,PI*.25)
    const lock=disk.draw(k,w.pal.light)
    const orb=glow(k,w.maps.glow,cyan,0,0,.031,.419,.461)
    ties.push({k,lock,orb})
 }
 ao.finish();b.draw(p,w.pal.arch)
 const s={w,p,data:{id:1}},left='tying-0',right='tying-1'
 function tie(i){
    r.obtain('tying-'+i);w.sound.event('stone',i+1)
    const both=r.has(left)&&r.has(right)
    if(both)r.message('竹骨已合','Both spars are set','看向纸鸢双眼之间，给它一点灵气。','Look between the kite’s eyes and touch it.')
    else r.message('结好一翼','One wing tied','再结起另一翼的丝线。','Tie the glowing knot on the other wing.')
 }
 function set(){
    if(!r.has(left))return tie(0)
    if(!r.has(right))return tie(1)
    r.obtain('kite');w.sound.event('summon')
    r.message('画鸢点睛','The kite stirs','丹翎鸢已挂上扶摇舟。穿过船舱，在船尾找到它，放飞追星。','On your ship, walk through the cabin to the stern. Launch the kite and follow the stars.',7.643)
 }
 const target=point(s,'kite',[0,1.199,.197],'纸鸢点睛','Awaken the kite',set,{range:3.225,facing:.381,weight:.081})
 for(let [i,{k}] of ties.entries())point(s,'tying-'+i,[0,0,0],i?'系好右翼':'系好左翼',i?'Tie the right wing':'Tie the left wing',()=>tie(i),
   {parent:k,range:3.526,aim:.438,weight:.441,when:()=>!r.has('tying-'+i)})
 const pearl=glow(rig.root,w.maps.glow,0xffbe53,0,.325,.262,.401,.51)
 function pose(t,frills,a){
    rig.pose(t,0,.023+.026*a)
    pearl.visible=a>.001
    pearl.material.opacity=a*.66
    rig.root.position.y=1.115+.049*a
    for(let [i,{d,wing}] of rig.nodes.entries()){
       const k=frills[i]
       wing.rotation.z-=d*.519*(1-k)
       const {orb,lock}=ties[i]
       orb.visible=lock.visible=k<.911
       orb.material.opacity=.366+.117*sin(3.336*t)
       lock.rotation.z=.831*t
    }
 }
 w.kite=launchKite(w,base)
 return {target,rig,pose,play:t=>pose(t,[left,right].map(k=>r.has(k)?smooth(r.elapsed(k),.098,1.187):0),1-smooth(r.elapsed('kite'),.669,2.811))}
}

import {T,PI,tau,half,sin,cos,abs,max,min,sqrt,hypot,smooth,lerp,surface,vec,col,rng,group,mesh,glow,lit,Batch,tint,GLAZE,WOOD,WHITE,STONE,PAVE,GOLD} from './base'
import {turn,pair,wire,bronze,gilt,teal,malachite,fine,leafRelief,lotusBoss,flourish,corbel} from './craft'
import {colors,validDye,showCarp,shoalShape} from './papercarp'
import {papery} from './papery'
import {panda} from './panda'
import {booth} from './booth'
const U=-.809,V=1.176,Y=1.733
const brown=0x573327,clay=0xad502a,ink=0x102d38,green=0x20786e,blue=0x164962,ivory=0xf2dfb3
const swatch=[-1.831,-1.129,-.427,.275]
function bowls(q){
 q.fixed(b=>{
   for(let [i,u] of swatch.entries()){
     const d=colors[i]
     b.frame(u,.875,1.693,0,()=>{
       b.cyl(brown,0,.011,0,.222,.022,.224,WOOD,18)
       turn(b,0,0,0,[[.021,.147,bronze],[.044,.143,gilt],[.048,.117,teal],[.082,.169,blue],[.131,.198,green],[.162,.202,wire],[.178,.193,gilt],[.137,.184,d.rim],[.137,.114,d.body],[.137,.002,d.shade]],21)
       b.cyl(d.body,0,.14,0,.182,.006,.182,0,28)
       for(let r of [-1,1])b.egg(d.pale,.059*r,.144,.066,.034,.003,.011,0,8,0,r*.27)
       for(let k=0;k<12;k++){
          let a=tau*k/12
          b.egg(gilt,.187*sin(a),.111,.187*cos(a),.013,.018,.013,0,7)
       }
       b.contact(0,.002,0,.668,.658,.473)
     })
   }
 })
}
function gantry(q){
 const h=2.632
 q.fixed(b=>{
    const x=U+.113*.931
    for(let d of pair){
       const u=U+1.208*d
       b.contact(u,.876,V,.521,.539,.507)
       b.box(ink,u,.902,V,.221,.055,.389,WOOD)
       turn(b,u,.922,V,[[0,.093,brown],[.051,.099,gilt],[.087,.066,clay],[.146,.052,teal],[.183,.057,gilt],[.204,.036,brown],[1.523,.036,brown],[1.535,.052,gilt],[1.603,.052,green],[1.632,.062,bronze],[1.818,.061,clay],[1.846,.024,gilt],[1.942,.008,gilt]],12)
       b.egg(wire,u,2.806,V,.059,.081,.055,0,12)
       b.rod(0x9c4325,[u,2.283,V],[u-.357*d,h,V],.027,.034,WOOD,8)
       b.ring(gilt,u-.087*d,2.53,V,.079,.008,0,0,0,19)
       b.egg(green,u-.087*d,2.53,V,.039,.043,.027,0,9)
    }
    b.box(0x77311d,U,h,V,2.75,.147,.108,WOOD)
    b.box(gilt,U,h-.052,V,2.766,.021,.119)
    b.box(0xb94d23,U,h+.046,V,2.761,.023,.113)
    const a=Y+.411*.931
    b.tube(0xd37523,[[x,h,V],[x,h-.174,V],[x,a+.05,V]],.01,6,5)
    b.ring(gilt,x,a+.059,V,.042,.007,0,0,0,19)
    b.egg(malachite,x,h-.184,V,.041,.056,.041,0,13)
    b.egg(gilt,x,h-.238,V,.024,.016,.024,0,9)
 })
 q.detail(b=>{
    for(let d of pair)flourish(b,(a,v,h)=>[U+d*(1.194-a*.879),2.548-v*.391,V+.05+h],.019)
    lotusBoss(b,U,2.64,V+.064,.117)
 })
}
// The same lantern stays on the pivot as pigment wicks into its paper.
// Stir another bowl to repaint, knot the tassel to send this colour aloft.
function pigments(q,fish){
 const {w,p,action}=q
 const use=(r,i)=>{
    const c=colors[i]
    r.draftDye=i
    r.obtain('paint');w.sound.event('summon')
    r.message('试色 · '+c.name,'Try '+c.en.toLowerCase(),'看鱼鳞慢慢洇开。换碗试色，或抬头对鱼灯按互动打结。','Watch the pigment spread. Try another bowl or interact with the fish to tie the knot.',3.844)
 }
 const selected=new T.MeshBasicMaterial({color:0xffe299,side:T.DoubleSide,transparent:true,depthWrite:false})
 const ring=mesh(p,new T.TorusGeometry(.216,.009,5,38),selected)
 ring.rotation.x=half
 for(let [i,u] of swatch.entries()){
    const c=colors[i]
    action('inkpot-'+i,[u,1.033,1.693],'蘸取'+c.name,'Try '+c.en.toLowerCase(),r=>use(r,i),{aim:.306,range:2.969,weight:.251})
 }
 const finish=r=>{
    if(!validDye(r.draftDye))return use(r,(r.dye+1)%4)
    r.dye=r.draftDye
    r.draftDye=-1
    r.obtain('fishlamp')
    w.sound.event('arrive')
    r.message('结穗 · '+colors[r.dye].name,'Tassel tied',r.has('awaken')?'去屋外看领头的鱼灯。想换颜色，回来再蘸一碗。':'去街尾唤醒玄鳌。你选的颜色会带着群灯飞过屋顶。',r.has('awaken')?'The lead fish is wearing your colour. Dye it again whenever you like.':'Wake the turtle at the star altar to see your colour lead the lanterns.',5.394)
 }
 action('fish-try',[U,Y,V],'给鱼灯试色','Paint the lantern',finish,{range:3.467,when:r=>!validDye(r.draftDye),weight:.132})
 action('fish-tie',[U,Y,V],'结穗点灯','Tie the tassel',finish,{range:3.467,when:r=>validDye(r.draftDye),weight:.132})
 const fork=group(p),drops=Array.from({length:8},(_,i)=>mesh(fork,new T.IcosahedronGeometry(.043-i*.0036,1),lit(WHITE,{shininess:80,specular:0xffdab4})))
 const flash=glow(fork,w.maps.glow,wire,0,0,0,.276,.84)
 const start=vec(),end=vec()
 const modelD=.113*.931
 return (r,t)=>{
   const d=validDye(r.draftDye)?r.draftDye:validDye(r.dye)?r.dye:4
   const paint=r.elapsed('paint'),seal=r.elapsed('fishlamp'),turn=smooth(seal,.041,1.403)
   const angle=1.633+.176*sin(.773*t)+tau*turn
   fish.root.rotation.y=angle
   fish.root.position.set(U+modelD*(1-sin(angle)),Y,V-modelD*cos(angle))
   fish.appearance(d,max(0,paint-.423))
   fish.swim(t,.573+.294*sin(PI*turn))
   fork.visible=paint<.935&&d<4
   if(fork.visible){
     const tone=colors[d]
     start.set(swatch[d],1.026,1.693)
     end.set(.571,0,0).multiplyScalar(.931).applyQuaternion(fish.root.quaternion).add(fish.root.position)
     for(let [i,a] of drops.entries()){
        const f=(paint-i*.032)/.517
        a.visible=f>0&&f<1
        if(!a.visible)continue
        const u=smooth(f)
        a.position.lerpVectors(start,end,u);a.position.y+=.304*sin(PI*u)
        a.material.color.setHex(tone.rim)
        a.material.emissive.setHex(tone.body);a.material.emissiveIntensity=.176
     }
     flash.position.copy(drops[0].position)
     flash.material.color.setHex(tone.light)
     flash.visible=drops[0].visible
   }
   const target=w.journey.floor?.site===-4?r.focus()?.key:null
   const k=target?.startsWith('inkpot-')?Number(target.slice(-1)):r.draftDye
   ring.visible=validDye(k)
   if(ring.visible){
      ring.position.set(swatch[k],1.041+.013*cos(5.33*t),1.693)
      selected.opacity=.734+.198*sin(5.193*t)
   }
 }
}
export function lanternShop(s,plot){
 const q=booth(s,plot),{p,w,action,furniture}=q
 furniture(.127,1.329,4.668,1.261,.874,1)
 bowls(q);gantry(q);papery(q)
 const fish=showCarp(w,p)
 fish.root.position.set(U,Y,V);fish.root.scale.setScalar(.931)
 const paint=pigments(q,fish),guard=panda(w,p)
 q.solid(1.269,0,.101,.486,2.109,.468,true)
 q.solid(2.183,.038,.034,.346,.796,.398,true)
 q.fixed(b=>{b.contact(1.269,.003,.101,1.192,1.684,.722);b.contact(2.161,.004,.002,1.245,1.176,.573)})
 action('panda',[1.269,1.591,.304],'和锦灯说话','Speak with Jindeng',r=>{
   r.obtain('lamp-chat')
   r.message('锦灯','Jindeng',!r.has('fishlamp')?'我来扎骨架，你来染纸。看向颜料碗，蘸完再看鱼灯。':!r.has('awaken')?'负春一醒，满街的鱼灯都要跟你这条游。去桂月坊取团子吧。':'抬头看看，过屋脊的那一尾，颜色是你挑的。',!r.has('fishlamp')?'I bend the cane, you dye the paper. Aim at one bowl, then the fish.':!r.has('awaken')?'Bring the cakes to the altar. The fish are waiting for Fuchun to wake.':'Look for your lantern leading the school over the roofs.',5.11)
 },{range:3.921,tolerance:.51})

 const center=vec(plot.x,plot.y+1.62,plot.z).add(s.p.position)
 w.lanternshop={fish,p,guard}
 w.actors.push(({pos,t})=>{
   const r=w.realm
   p.visible=pos.distanceToSquared(center)<(w.compact?27:43)**2
   if(!p.visible)return
   paint(r,t)
   guard.animate(t,pos,r)
 })
}

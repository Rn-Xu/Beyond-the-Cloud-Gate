import {T,PI,half,tau,sin,cos,abs,min,max,smooth,clamp,lerp,vec,group,mesh,lit,flat,tint,canvasMap,glow,WOOD,GOLD,WHITE,Batch} from './base'
import {wire,teal,bronze,gilt,pair,turn,lotusBoss,jewel,leafRelief,flourish} from './craft'
import {sweep,plume,Y,X,side} from './carving'
import {ivory,cyan,navy,green,timber,ash,red,ebony,sun,kingfisher,rope,breadth,deck} from './boatyard'
export const wheelZ=-6.327
const ink=0x1f1731,blue=0x164259,sea=0x125563,bright=0x84f5db,coral=0xeb4832
function quadrant(root){
 const dial=canvasMap(512,512,c=>{
   const base=c.createRadialGradient(256,256,2,256,256,264)
   base.addColorStop(0,'#187e70');base.addColorStop(.4,'#0b5057');base.addColorStop(.89,'#112239');base.addColorStop(1,'#245b55')
   c.fillStyle=base;c.fillRect(0,0,512,512)
   c.translate(256,256)
   for(let [r,color,width] of [[197,'#f7bc56',7],[172,'#4cb8ab',3],[100,'#69c9bd',3],[146,'#d9ad5b',1.7]]){
      c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   const directions='北艮东巽南坤西乾'
   for(let i=0;i<64;i++){
      c.save();c.rotate(i*tau/64)
      if(i%8===0){
         c.textAlign='center';c.textBaseline='middle';c.font='bold 45px KaiTi,STKaiti,serif'
         c.fillStyle=i===0?'#ff875d':'#ffe6ad';c.fillText(directions[i/8],0,-219)
         c.beginPath();c.moveTo(-18,-110);c.lineTo(0,-173);c.lineTo(18,-110)
         c.fillStyle='#3a9084';c.fill()
         c.beginPath();c.moveTo(-18,-110);c.lineTo(0,-172);c.lineTo(0,-113)
         c.fillStyle='#ffce64';c.fill()
      }else{
         c.fillStyle=i%2?'#c97626':'#ffec8b'
         c.fillRect(-2,-189,i%2?2:4,i%2?8:13)
      }
      c.restore()
   }
 })
 const o=mesh(root,new T.CircleGeometry(.371,64),lit(WHITE,{map:dial,emissive:0xffdfa2,emissiveMap:dial,emissiveIntensity:.29}),0,.019,0)
 o.rotation.x=-half
 return o
}
export function steering(c){
 const {root,hull:b,trim:f,fittings:g,lamps:l}=c,z=wheelZ
 const loc=group(root,0,1.086,z),flatwheel=group(loc),ring=group(loc),bowl=new Batch()
 loc.rotation.x=.252
 loc.name='扶摇 · 司风舵'
 // The plinth is structural. It bears the larger inclined hand wheel.
 turn(b,0,0,z,[[0,.423,ink],[.038,.452,bronze],[.067,.448,gilt],[.12,.389,ash],[.15,.414,teal],
   [.177,.419,gilt],[.214,.318,navy],[.347,.294,green],[.614,.201,ink],[.717,.237,gilt],[.778,.367,teal],[.836,.403,blue],[.917,.353,bronze],[.99,.233,ash]],18)
 for(let d of pair){
    for(let h of pair){
       const q=h>0?1:-1
       const path=[[d*.287,.119,z+q*.158],[d*.497,.298,z+q*.238],[d*.444,.586,z+q*.097],
           [d*.337,.639,z+q*.146],[d*.447,.883,z+q*.181]]
       sweep(f,path,[.038,.085,.077,.063,.031],[gilt,teal,kingfisher,teal,wire],.79,9,15,Y,.171*d)
       g.tube(wire,path.map(([x,y,z])=>[x+.045*d,y,z+.037*q]),.017,12,5,.012)
    }
    b.rod(timber,[d*.412,.851,z],[d*.841,.861,z],.091,.053,WOOD,11)
    f.egg(teal,d*.811,.863,z,.093,.088,.119,0,10)
    g.ring(gilt,d*.791,.863,z,.095,.019,0,half,0,13,4)
 }
 for(let i=0;i<8;i++){
    const a=i*tau/8
    g.frame(0,0,z,a,()=>{
       leafRelief(g,(u,v,h)=>[.105*u,.255+.411*v,.343-.151*v+h],[-.163,.016],[.09,.954],.496,[teal,bronze,wire],.129,8,.031)
       g.egg(sun,0,.291,.312,.043,.039,.039,0,8)
    })
 }
 turn(bowl,0,0,0,[[-.184,.218,ebony],[-.133,.311,gilt],[-.083,.424,blue],[-.037,.45,teal],
   [.013,.438,gilt],[.034,.411,wire],[.034,.378,bronze],[.004,.366,navy],[0,.002,ink]],36)
 for(let i=0;i<32;i++){
    const a=tau*i/32
    bowl.frame(0,0,0,a,()=>{
       bowl.box(i%4?bronze:teal,0,.036,.398,i%4?.016:.031,.01,i%4?.027:.042)
    })
 }
 bowl.draw(loc,c.w.pal.arch)
 quadrant(flatwheel)
 const spokes=new Batch()
 spokes.ring(ash,0,-.064,0,.619,.041,half,0,0,55,9)
 spokes.ring(gilt,0,-.061,0,.581,.014,half,0,0,55,6)
 spokes.ring(gilt,0,-.06,0,.664,.016,half,0,0,55,6)
 for(let i=0;i<10;i++){
    const a=tau*i/10
    spokes.frame(0,0,0,a,()=>{
       const ys=-.066
       for(let [low,h,r,s,k] of [[.392,.471,.066,.039,sun],[.463,.614,.042,.032,green],[.571,.677,.076,.061,gilt],
          [.665,.718,.044,.037,bronze],[.703,.838,.044,.069,timber],[.801,.844,.066,.078,teal]]){
          spokes.rod(k,[0,ys,low],[0,ys,h],r,s,k===timber?WOOD:0,9)
       }
       spokes.egg(gilt,0,ys,.852,.067,.065,.063,0,9)
       spokes.egg(i===5?coral:kingfisher,0,ys,.879,.053,.052,.051,0,10)
       spokes.egg(wire,0,.011,.619,.021,.016,.022,0,9)
    })
 }
 spokes.draw(ring,c.w.pal.arch)
 const needle=new Batch()
 // This pointer stays aligned with the ship's bow. The card below it
 // turns against the hull, so it indicates heading even far from port.
 for(let d of pair)leafRelief(needle,(u,v,h)=>[u,.063+h,v],[0,.164],[.061*d,-.321],.047,[gilt,wire,d>0?ivory:coral],.014*d,10,.011)
 needle.rod(teal,[0,.043,.19],[0,.052,-.301],.021,.012,0,9)
 turn(needle,0,.046,0,[[0,.104,navy],[.031,.089,bronze],[.044,.068,gilt]],16)
 needle.egg(kingfisher,0,.096,0,.069,.056,.069,0,15)
 needle.draw(loc,c.w.pal.arch)
 const orb=mesh(loc,new T.OctahedronGeometry(.036),flat(cyan),0,.136,0)
 const pulse=glow(loc,c.w.maps.glow,cyan,0,.167,0,.535,.368)
 const target=vec(0,1.128,z+.294)
 function pose(t,angle,turn,active){
    ring.rotation.y=turn
    flatwheel.rotation.y=angle
    orb.rotation.y=2.093*t
    orb.position.y=.133+(active?.131:.023)+.021*cos(3.86*t)
    pulse.position.y=orb.position.y
    pulse.material.opacity=.284+.074*sin(4.658*t)+(active?.431:0)
 }
 return {loc,ring,target,pose}
}

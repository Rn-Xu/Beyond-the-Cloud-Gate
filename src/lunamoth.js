// 蘧蘧. Four separately hinged wings. The real moth and the needlework
// intentionally use the same two sweep curves and the little gilded tails.
import {T,PI,tau,half,sin,cos,sqrt,pow,abs,max,min,lerp,smooth,clamp,tint,col,vec,group,lit,surface,Batch,GLAZE,WHITE} from './base'
import {bronze,cream,teal,gilt,wire,pair,malachite} from './craft'
import {wing} from './dreamsilk'
const abyss=0x12304a,sea=0x05979c,foam=0x9dffe1,amber=0xffb343,russet=0xd84e34
function plume(b,d,beneath,n){
 const root=beneath?-.06:.192
 function at(u,v,h=0){
   const [a,p]=wing(beneath,v,u)
   // Arch and rotate sections along the main vein. The scalloped distal
   // edge has a small scallop for each vein.
   const scallop=u**5*.024*cos(14*PI*v)
   const x=d*(a+scallop),z=-p+.032*u**3*sin(v*PI)
   return [x,(beneath?-.047:.015)+.078*u-.118*u**2*.36+.056*u*sin(PI*v)
        +.033*sin(PI*u)*cos(14*PI*v)*(.17+.76*v)+h,z]
 }
 const shade=u=>col(beneath?0x8b2032:abyss).lerp(col(beneath?russet:sea),smooth(u,.037,.458)).lerp(col(beneath?amber:foam),smooth(u,.441,.824))
 const g=surface(n,42,(u,v)=>{
     const t=cos(14*PI*v+.35)
     const c=shade(u)
     if(u>.758+.038*t)c.lerp(col(beneath?0xeb6f31:0x0a736c),.657)
     if(u>.886+.029*t)c.lerp(col(beneath?0x571933:abyss),.872)
     if(u>.969)c.copy(col(wire))
     return [...at(u,v),u,v,c.multiplyScalar(.883+.091*t+.105*cos(8*u+v))]
 },d===-1)
 b.add(g,WHITE)
 // Surface lines are generated from that same curved parameterisation.
 for(let e of [1,.867]){
   b.tube(e===1?gilt:cream,Array.from({length:43},(_,k)=>at(e-.009*(e<1?cos(k*PI/3):0),k/42,e<1?.0058:.002)),e===1?.0067:.0035,57,5,.0032)
 }
 for(let i=0;i<8;i++){
   const v=i/7
   b.tube(i===0?gilt:wire,Array.from({length:16},(_,k)=>at(k/15,v,.0047)),.007,17,5,.0018)
   if(i&&i!==7){
     const P=at(.812,v,.0093)
     b.egg(beneath?0xfde4af:0xcefbd8,...P,.016,.007,.012,0,7)
   }
 }
 // Ocelli with transverse layers and an inset opal.
 function ocellus(u,v,r){
   const [X,Y,Z]=at(u,v,.008)
   b.egg(beneath?0xb64827:0x034959,X,Y,Z,r*1.226,r*.229,r*1.385,0,17,0,d*.47)
   b.egg(wire,X,Y+r*.111,Z,r*1.029,r*.194,r*1.154,0,16)
   b.egg(abyss,X,Y+r*.191,Z,r*.912,r*.249,r*.943,GLAZE,17)
   b.egg(beneath?amber:0x54eee8,X+d*r*.09,Y+r*.3,Z-r*.074,r*.573,r*.28,r*.519,GLAZE,17)
   b.egg(cream,X-d*r*.081,Y+r*.583,Z-r*.294,r*.154,r*.082,r*.112,GLAZE,10)
 }
 ocellus(.631,beneath?.539:.418,beneath?.052:.065)
 // Narrow relief along the outer swallowtail; the streamer bends out of plane.
 if(beneath){
    const p=at(1,1),[x,y,z]=p
    b.tube(amber,[p,[x+.036*d,y+.026,z+.114],[x+.131*d,y+.069,z+.193],[x+.174*d,y+.086,z+.141],[x+.151*d,y+.082,z+.099]],.0132,19,6,.0045)
    b.egg(foam,x+.151*d,y+.082,z+.099,.019,.017,.021,GLAZE,9)
 }
 // The small socket at the body is the hinge of each wing.
 b.tube(bronze,[[.023*d,-.011,-root],[.043*d,beneath?-.042:.015,-root],at(.256,.18)],.018,5,6,.008)
}
function thorax(b){
 // Tapered overlapping abdominal plates.
 for(let k=0;k<8;k++){
    const t=k/7,r=.071-.031*t**2,z=.027+k*.052
    b.egg(k%2?malachite:0x235164,0,-.041*t-.022*t*t,z,r,.92*r,.079-.034*t,GLAZE,13,.17)
    b.ring(k%3?0xfed078:gilt,0,-.045*t-.02*t*t,z+.013,r*.997,.006,.15,0,0,18,5)
    b.egg(k%2?amber:foam,0,r*.917-.047*t-.018*t*t,z,.014,.015,.021,GLAZE,8)
 }
 b.egg(0xd67223,0,.008,-.104,.11,.106,.198,0,21)
 b.egg(0x38415a,0,.012,-.236,.087,.087,.086,GLAZE,18)
 b.egg(wire,0,.079,-.246,.042,.022,.041,GLAZE,11)
 for(let k=0;k<6;k++)for(let i=0;i<14;i++){
    const a=i*tau/14+.287*k,z=-.206+k*.04
    const x=.091*sin(a),y=.093*cos(a)
    b.egg((i+k)%2?0xffd57e:0xf08c33,x,y,z,.017,.027,.066,0,7,-.382,a)
 }
 for(let d of pair){
   b.egg(0xd33819,.069*d,.011,-.263,.059,.068,.065,GLAZE,14)
   b.egg(0x171833,.083*d,.017,-.273,.052,.067,.062,GLAZE,16)
   b.egg(0xffbe51,.105*d,.041,-.301,.022,.022,.028,GLAZE,11)
   b.egg(cream,.11*d,.05,-.324,.009,.009,.009,0,7)
   b.tube(wire,[[.038*d,.052,-.31],[.072*d,.119,-.413],[.156*d,.186,-.513],[.218*d,.197,-.543],[.246*d,.186,-.523]],.0086,18,6,.0046)
   b.egg(foam,.246*d,.186,-.523,.017,.016,.024,GLAZE,10,0,d*-.47)
   for(let k=0;k<11;k++){
      const t=k/10
      b.rod(gilt,[d*(.075+.101*t),.119+.082*t-.015*t*t,-.411-.118*t],[d*(.049+.117*t),.131+.089*t,-.446-.124*t],.0038,.001,0,5)
   }
   for(let k=0;k<3;k++){
     const x=.12+d*.005,z=-.242+.118*k
     const L=[d*.058,-.033,z+.066],m=[x*d,-.047,z],n=[d*(.141+.036*k),-.136,z-.028+k*.062],q=[d*(.14+.061*k),-.143,z-.103+k*.106]
     b.rod(gilt,L,m,.017,.014,0,7)
     b.rod(0x523330,m,n,.0126,.008,0,8)
     b.tube(0xd57027,[n,q,[q[0]+.023*d,q[1]-.01,q[2]+.011]],.006,5,6,.003)
   }
 }
}
export function lunamoth(material,compact=false){
 const root=group(),torso=group(root),wings=[]
 const mat=material||lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:37,specular:0x493117})
 const b=new Batch();thorax(b)
 b.draw(torso,mat)
 root.name='蘧蘧 · 合欢蝶'
 for(let d of pair)for(let q of [0,1]){
   const a=new Batch()
   plume(a,d,!!q,compact?10:16)
   const p=group(torso)
   a.draw(p,mat)
   wings.push({d,q,p})
 }
 function pose(t,pulse=1,unfold=.064){
    // The fore pair leads by a fraction of a beat.
    for(let {d,q,p} of wings){
       const theta=t*20.881-q*.428+.301*sin(t*2.11)
       p.rotation.z=d*(unfold+pulse*(.371+.802*sin(theta))+.056*sin(3.711*t))
       p.rotation.y=-d*(q?.045:.011)*pulse*cos(theta)
    }
    torso.rotation.x=-.018+.131*pulse*sin(t*4.812)
    torso.position.y=.031*pulse*cos(t*20.881)
 }
 pose(0)
 return {root,pose,wings}
}

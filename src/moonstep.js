import {T,PI,tau,half,sin,cos,abs,mod,min,max,floor,clamp,smooth,lerp,hypot,rng,surface,vec,col,tint,group,Batch,WHITE,STONE,PAVE,WOOD} from './base'
import {weld,turn,flourish,leafRelief,pair} from './craft'
import {glaze} from './carving'
import {penumbra} from './penumbra'

export const height=20.18,angle=-1.991
export const centre=[-.543,.836],width=3.476
const shadow=0x26313b,rub=0x8c7655,edge=0xd5b883,gold=0xc39459,pearl=0xf5e5c6,
  clay=0x854638,stone=0x818889,ash=0x645f5a,copper=0x78543e,ink=0x263940,jade=0x518889
// Return a point on the walking deck in the frame of the altar.
export function cantilever(v,x,z){
 const s=sin(angle),c=cos(angle)
 return [v.x+x*c+z*s,v.z+z*c-x*s]
}
const path=(r,a)=>[centre[0]+sin(a)*r,centre[1]+cos(a)*r]
function radius(r,a){return r/cos(mod(a+PI/16,tau/16)-PI/16)}
function stepStone(b,profile,n=96){
 const g=surface(n,profile.length-1,(u,v,i,j)=>{
    const [y,r,hue]=profile[j]
    const a=tau*(i%n)/n+PI/16,R=radius(r,a)
    const [x,z]=path(R,a)
    return [x,y,z,x*.296,z*.296,tint(hue,.951+.049*cos(16*a)+.055*cos(5*a+.331))]
 })
 b.add(weld(g,n),WHITE,STONE)
}
// Inlaid radial paving. The tiny rebates above the continuous support
// are decoration. The steps themselves are the actual collision mesh.
function inlay(b,r,h,k,dr=.008,y=.0067,n=96){
 const g=surface(n,4,(u,v,i,j)=>{
    const a=tau*(i%n)/n
    const X=sin(a)*(r+dr*(2*v-1)),Z=cos(a)*(r+dr*(2*v-1))
    return [X,y+.002*sin(PI*v),Z,u,v,tint(k,.613+.372*sin(PI*v)+.064*cos(a*31))]
 })
 b.add(weld(g,n),WHITE)
}
function wedge(b,x,z,a,span,ri,ro,y,c,poly=false,style=PAVE){
 const n=poly?4:7
 const g=surface(n,4,(u,v,i,j)=>{
    const dip=[-.006,-.0029,0,-.003,-.008][j]
    const outset=[.0,.006,.014,.993,1][j]
    const r=lerp(ri,ro,outset),t=a+span*(u-.5)
    const R=poly?radius(r,t):r
    const X=x+R*sin(t),Z=z+R*cos(t)
    const dry=(j===0||j===4)?.456:(j===1?.716:1)
    const shade=clamp(dry*(i===0||i===n?.754:1)+.059*cos(t*17+1.5*R),.236,1.116)
    return [X,y+dip,Z,X*.243,Z*.243,tint(c,shade)]
 })
 b.add(g,WHITE,style)
}
function course(b,small){
 // Transition from a circular register around the dial to sixteen
 // straight exterior faces. Intersect each stone's rays with the actual
 // polygon. The depth of the joints is at most seven millimetres.
 const rand=rng(554),n=small?28:36
 const A=Array.from({length:16},(_,i)=>{
    const a=i*tau/16,p=sin(a),q=cos(a)
    return [p,q,3.353+centre[0]*p+centre[1]*q]
 })
 for(let i=0;i<n;i++){
    const a=(i+.5)*tau/n
    const extent=t=>{
       const p=sin(t),q=cos(t)
       let r=12
       for(const [x,z,width] of A){
          const f=x*p+z*q
          if(f>.1)r=min(r,width/f)
       }
       return max(2.357,r)
    }
    const rows=max(1,Math.round((extent(a)-2.332)/.589))
    for(let j=0;j<rows;j++){
       const C=tint([0x869aa2,0x9da9a4,0x879997,0xb3b8b5,0x8f9991][floor(rand(0,5))],rand(.822,1.113))
       const k=rand(-1.271,1.96),m=rand(-.775,2.11),h=rand(.0066,.0098)
       const g=surface(small?6:9,5,(u,v,s,f)=>{
          const t=a+(u-.5)*(tau/n-.00238)
          const q=[0,.019,.047,.944,.986,1][f]
          const r=lerp(2.354,extent(t),(j+.007+q*.986)/rows)
          const x=r*sin(t),z=r*cos(t)
          const bevel=min(s,Math.round((small?6:9)*(1-u)),f,5-f)
          const tint0=bevel===0?.538:bevel===1?.814:1.
          const y=h-(bevel===0?.0062:bevel===1?.002:0)
          return [x,y,z,.236*x+k,.236*z+m,tint(C,tint0)]
       },true)
       b.add(g,WHITE,PAVE)
    }
 }
}
function terrace(b,slate,brass,small){
 const rng0=rng(1631),N=small?64:96
 course(slate,small)
 // A deep stone corbel projects over the uphill crease of the original
 // rock. Three successive walking surfaces are each 149 mm below the last.
 stepStone(b,[
   [-2.86,.021,shadow],[-2.816,1.048,shadow],[-2.517,1.394,0x475358],
   [-2.373,1.414,0x696860],[-2.175,1.577,0x423c40],[-1.84,1.851,0x837766],
   [-1.497,2.649,0x70645d],[-1.326,3.068,shadow],[-1.25,3.113,0x765648],
   [-1.146,3.63,0x493e40],[-.863,4.26,0x82604b],[-.799,4.564,0x473737],
   [-.747,4.571,0x945e4a],[-.693,4.62,0x665a55],[-.663,4.644,0xa39779],
   [-.627,4.63,shadow],[-.612,4.57,0x787877],[-.538,4.57,shadow],[-.531,4.637,ash],
   [-.488,4.658,0x8e8c83],[-.453,4.639,0xb0a699],[-.447,4.607,0x888686],
   [-.447,4.271,ash],[-.435,4.267,shadow],[-.353,4.26,ash],[-.332,4.298,stone],
   [-.306,4.281,0x999386],[-.298,4.261,stone],[-.298,3.879,ash],
   [-.273,3.881,shadow],[-.21,3.881,ash],[-.181,3.901,stone],[-.158,3.895,0xada18c],
   [-.149,3.874,0x97918c],[-.149,3.47,ash],[-.14,3.462,shadow],[-.052,3.461,0x716352],
   [-.041,3.48,0x99908b],[-.014,3.481,0xa49e93],[0,3.449,0xbcb0a7],
   [0,3.16,0xaca79e],[0,1.857,0x999289],[0,.531,0x8d8884],[0,0,0x968978]
 ],N)
 for(let [k,r] of [3.478,3.892,4.281].entries())for(let i=0;i<32;i++){
    wedge(slate,...centre,tau*(i+.5)/32,PI/16-.0019,r+.008,r+.344,-.149*(k+1)+.006,tint(i%3?0xbcb0a1:0xc6b6a5,rng0(.86,1.03)),true)
 }
 for(let [k,r] of [.599,1.141,1.678,2.086].entries()){
    const n=k<2?12:24
    for(let i=0;i<n;i++){
       const t=tau*(i+k*.5)/n
       wedge(slate,0,0,t,tau/n-.008,r+.007,[1.132,1.67,2.076,2.336][k],.0074,
        tint([0xb9b3a8,0xb8afa2,0x839692,0xaaa297][k],rng0(.83,1.11)))
    }
 }
 for(let i=0;i<32;i++){
    wedge(slate,...centre,tau*(i+.5)/32,PI/16-.0026,3.359,3.443,.0067,tint(0xbdb2a2,rng0(.797,1.068)),true)
 }
 for(let [i,r] of [.929,1.142,1.688,1.743,2.028,2.071,2.347].entries())inlay(brass,r,0,[copper,rub,ink,gold,gold,copper,ink][i],i===2?.027:.009,.0103,small?78:132)
 // The celestial tracks of the four quarters. Long and short chisel
 // marks divide the ring. A shallow relief makes the glyphs tangible.
 for(let i=0;i<96;i++){
    const a=tau*i/96
    const depth=i%4===0?.146:i%2===0?.062:.031
    brass.frame(0,0,0,a,b=>{
       b.box(i%4?rub:gold,0,.011,2.01-depth/2,i%4?.011:.028,.007,depth)
       if(i%12===0){
          b.box(ink,0,.011,2.211,.16,.008,.16,0,0,PI/4)
          b.box(gold,0,.016,2.211,.107,.01,.107,0,0,PI/4)
          b.box(i%24?jade:clay,0,.022,2.211,.067,.005,.067,0,0,PI/4)
       }else if(i%4===0)b.ring(copper,0,.013,2.211,.031,.008,half,0,0,small?10:16,5)
       if(i%4!==0)return
       const d=i%8?1:-1
       const shape=[[0,1.806],[.139,1.828],[.32,1.834],[.436,1.818]]
       for(let j=0;j<4;j++){
          const [x,z]=shape[j],y=.014
          b.egg(j===1?pearl:gold,x,y,z,.016,.007,.016,0,6)
          if(j)b.rod(rub,[shape[j-1][0],y,shape[j-1][1]],[x,y,z],.0031,.0031,0,4)
       }
    })
 }
}

function brackets(b,brass,small){
 // From below each tier lands on the next larger row of carved brackets.
 for(let i=0;i<16;i++){
    const a=tau*(i+.5)/16
    b.frame(centre[0],0,centre[1],a,t=>{
       const wood=i%2?0x784638:0x714136
       const profile=[[-1.794,1.51,2.036],[-1.582,1.822,2.873],[-1.436,2.126,3.294],[-1.296,2.47,3.768],[-1.171,2.732,4.16],[-.999,2.803,4.33],[-.854,3.472,4.608]]
       for(let [k,[y,ri,ro]] of profile.entries()){
          const wide=.234+.127*(k%2)
          t.box(wood,0,y,(ri+ro)*.5,wide,.174,ro-ri,WOOD)
          t.box(0x34312f,0,y-.053,ro-.017,wide+.04,.032,.089,WOOD)
          t.box(0x745544,0,y+.065,ro-.037,wide+.026,.023,.143,WOOD)
          t.box(i%2?gold:jade,0,y,ro+.003,.064,.064,.019,0,0,0,.785)
          if(k%2===0)t.box(0x402d2a,0,y-.069,ro-.303,wide*1.89,.09,.14,WOOD)
       }
    })
    brass.frame(centre[0],0,centre[1],a,t=>{
       t.box(copper,0,-.607,4.68,.192,.127,.077)
       t.box(ink,0,-.604,4.724,.128,.106,.028)
       t.egg(gold,0,-.605,4.741,.038,.037,.023,0,8)
       t.box(gold,0,-.665,4.705,.224,.012,.029)
    })
 }
}
export function moonSteps(w,o){
 const b=new Batch(),tiles=new Batch(),brass=new Batch(),joints=new Batch()
 terrace(b,tiles,brass,w.compact)
 brackets(joints,brass,w.compact)
 const base=b.draw(o,w.pal.arch)
 base.name='承月 · 须弥座与石阶'
 base.userData.walkSite=-2;w.masonry.push(base)
 const support=joints.draw(o,w.pal.arch)
 support.name='承月 · 挑梁'
 w.masonry.push(support)
 tiles.draw(o,w.pal.arch).name='承月 · 拼石'
 const line=brass.draw(o,glaze(w,4));line.name='承月 · 星轨与鎏钉'
 const shade=penumbra(o)
 shade.at(0,.018,0,2.465,2.389,1.064)
 shade.at(.26,.018,.121,2.816,2.479,.561)
 shade.finish()
 return base
}

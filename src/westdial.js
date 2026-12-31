// West tower, in metres. All three hoops and the daystone stay on a
// common centre. Each child turns about the axle carried by its parent.
import {T,PI,tau,sin,cos,max,min,smooth,col,tint,group,mesh,flat,glow,Batch,surface,WHITE} from './base'
import {glaze} from './carving'
import {solarMaterial} from './armillary'
import {smallFire} from './fourfires'
import {turn,weld,pair} from './craft'
const oxide=0x285456,lip=0xf3c67a,bronze=0x9a5729,ink=0x102c35,jade=0x66c7bb,brass=0xd69449
const radii=[.526,.415,.304],foot=.751,shaft=.793
const axial=(X,x)=>X?[x,0,0]:[0,x,0]
export function gimbal(w,i){
 const b=new Batch(),r=radii[i],small=w.compact,face=[oxide,0x933f30,0x235677][i]
 const n=small?48:84,k=small?5:8
 const point=(a,R=r,z=0)=>[R*sin(a),R*cos(a),z]
 // The dark inlay is recessed between a pair of rolled bronze lips.
 const section=[[-.017,-.018,bronze],[-.013,-.023,lip],[.013,-.023,brass],[.018,-.017,bronze],
    [.018,-.012,brass],[.018,.012,oxide],[.018,.017,bronze],[.013,.023,lip],[.011,.023,brass],[.010,.020,face],
    [-.01,.020,face],[-.011,.023,lip],[-.013,.023,brass],[-.017,.018,bronze],[-.017,-.018,bronze]]
 const profile=small?[0,1,2,3,6,7,9,10,12,13,14].map(j=>section[j]):section
 b.add(weld(surface(n,profile.length-1,(u,v,l,j)=>{
     const [x,z,c]=profile[j],a=u*tau
     return [...point(a,r+x,z),u,v,tint(c,.88+.075*sin(3*a+.24*i)+.044*cos(25*a))]
 }),n),WHITE)
 const divisions=i?48:72
 for(let j=0;j<divisions;j++){
    if(small&&j%2)continue
    const a=tau*j/divisions,major=j%(divisions/12)===0
    const hinge=j%(divisions/4)===0
    if(hinge)continue
    if(major){
       b.box(0x734721,...point(a),.041,.041,.047,0,0,0,PI/4-a)
       for(let s of pair){
          b.box(brass,...point(a,r,s*.024),.033,.033,.003,0,0,0,PI/4-a)
          b.egg(i===1?0xf0c583:jade,...point(a,r,s*.026),.011,.011,.006,0,small?6:9)
       }
    }else {
       const z=j%2?.01:.016
       b.box(j%2?brass:lip,...point(a,r+.011-z/2),.0034,z,.043,0,0,0,-a)
    }
 }
 for(let d of pair)for(let axis of [0,1]){
    const X=axis===1
    // The transverse barrel is part of this hoop. The mating shaft goes
    // to the next hoop. Its journal is coaxial throughout the whole turn.
    const inner=X===(i!==1)
    const at=h=>axial(X,d*h)
    const mount=inner?r-.022:r+.021
    b.rod(bronze,at(r-.02),at(r+.02),.031,.031,0,k+3)
    b.rod(oxide,at(mount-.007),at(mount+.007),.034,.034,0,k+5)
    for(let sign of pair)b.rod(lip,at(mount+sign*.005),at(mount+sign*.008),.0345,.0345,0,k+5)
    if(inner){
       const end=i===2?.144:radii[i+1]+.021
       b.rod(brass,at(end),at(mount),.0117,.0117,0,k+4)
       b.rod(ink,at(end+.012),at(mount-.013),.016,.016,0,k+1)
       b.rod(brass,at(mount-.018),at(mount),.018,.024,0,k+3)
       b.rod(lip,at(end),at(end+.017),.023,.0176,0,k+3)
    }else if(!i&&d===1){
       b.rod(brass,at(mount),at(r+.041),.025,.014,0,k+4)
       b.egg(jade,0,r+.043,0,.014,.018,.014,0,k+3)
    }
 }
 return b
}
export function bronzeFoot(w){
 const b=new Batch(),sm=w.compact,n=sm?36:64
 turn(b,0,0,0,[[0,.267,ink],[.006,.288,bronze],[.016,.289,brass],[.021,.283,lip],[.024,.267,bronze],
   [.03,.265,oxide],[.044,.268,oxide],[.048,.277,brass],[.057,.271,brass],[.062,.231,ink],[.072,.221,oxide],
   [.074,.206,brass],[.077,.201,bronze],[.078,.191,lip],[.078,.178,ink],[.089,.157,oxide],
   [.099,.119,oxide],[.105,.113,lip],[.108,.102,bronze],[.119,.091,ink],[.139,.063,oxide],
   [.152,.059,bronze],[.154,.068,lip],[.164,.068,brass],[.168,.053,bronze],[.181,.042,oxide],
   [.187,.048,brass],[.194,.044,lip],[.196,.025,bronze],[.196,.002,ink]],n)
 for(let j=0;j<24;j++){
   const a=tau*j/24
   b.box(j%3?brass:lip,.248*sin(a),.061,.248*cos(a),j%3?.005:.013,.003,j%3?.017:.029,0,0,a)
   if(j%2===0){
      b.egg(j%6?0x3c776d:0x4cb3a1,.267*sin(a),.036,.267*cos(a),.012,.007,.006,0,sm?5:8,0,a)
      b.frame(0,0,0,a,()=>{
         b.tube(brass,[[0,.072,.175],[0,.092,.15],[0,.106,.114],[0,.133,.074],[0,.154,.055]],.0066,sm?5:9,sm?4:6,.003)
      })
   }
 }
 // One rigid spindle meets the bottom bearing of the moving meridian.
 b.rod(bronze,[0,.186,0],[0,shaft-radii[0]-.017,0],.021,.021,0,sm?10:18)
 b.rod(ink,[0,.20,0],[0,.227,0],.033,.029,0,sm?12:20)
 b.rod(lip,[0,.224,0],[0,.23,0],.033,.031,0,sm?12:20)
 return b
}
export function skyGem(w){
 // The same stone changes from sun to moon with the actual sky blend.
 const n=w.compact?32:56,m=w.compact?18:32
 const g=new T.SphereGeometry(.162,n,m),p=g.attributes.position,shade=[]
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const q=.78+.092*sin(52*y+2.3*sin(33*x+19*z))+.045*cos(71*z+17*y)+.075*sin(139*x+2*sin(94*y-12*z))
    const v=min(1,max(0,.26+(q-.55)*1.38+y*.84))
    shade.push(.74+.26*v,.53+.47*v,.39+.61*v)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 return g
}
export function smallDial(s,x,y,z){
 const {p,w}=s,metal=glaze(w,4)
 const root=group(p,x,y+foot,z)
 root.name='西阁 · 子午浑仪'
 const base=bronzeFoot(w).draw(root,metal);base.name='云纹台座 · 承轴'
 w.masonry.push(base)
 // The fixed stand keeps its own geometry. Reserve the outer diameter
 // of the turning crown only where it hangs above the table.
 if(s.solid){
   s.solid(x,y+foot+shaft-.555,z,.554,1.143,.554,true)
   w.blocks.at(-1).berth=.032
 }
 let carrier=group(root,0,shaft,0)
 const layers=[]
 for(let i=0;i<3;i++){
    const rotor=gimbal(w,i).draw(carrier,metal)
    rotor.name=['子午环 · 纵轴','黄道环 · 横轴','赤道环 · 纵轴'][i]
    layers.push(rotor)
    carrier=rotor
 }

 const charge={value:0}
 const pearl=mesh(carrier,skyGem(w),solarMaterial(w,charge))
 pearl.name='日月石 · 横轴'
 const pointLight=glow(root,w.maps.glow,0xffd073,0,shaft,0,.745,.193)
 const sun=col(0xffb75c),moon=col(0x76d8ff)
 const turns=[]
 const move=(t)=>{
    let sweep=0
    for(let start of turns){
       const v=min(1,max(0,(t-start)/3.48))
       sweep+=v*v*v*(10+v*(6*v-15))
    }
    layers[0].rotation.y=.45+.216*t+tau*sweep
    layers[1].rotation.x=-.53+.224*t+PI*sweep
    layers[2].rotation.y=.92-.389*t-tau*sweep
    pearl.rotation.x=.286*t-PI*sweep
    const v=w.dark.value
    charge.value=turns.length?.48*Math.pow(sin(PI*smooth(t-turns.at(-1),0,3.48)),2):0
    smallFire.value=charge.value
    pointLight.material.color.copy(sun).lerp(moon,v)
    pointLight.material.opacity=.153+.037*cos(t*2.03)+.054*v+.27*charge.value
 }
 w.actors.push(({pos,t})=>{
    root.visible=pos.distanceToSquared(p.position)<40**2
    if(root.visible)move(t)
 })
 // Keep the half-turn parity if the player turns the dial repeatedly.
 const wind=t=>{
    turns.push(t)
    while(turns.length>3&&t-turns[1]>3.48)turns.splice(0,2)
 }
 if(__DEBUG__)w.pocketSky={root,layers,base,pearl,wind,move,pointLight}
 return wind
}

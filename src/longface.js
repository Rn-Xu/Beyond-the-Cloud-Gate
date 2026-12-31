import {half,sin,cos,abs,smooth,vec,col,group,glow,Batch} from './base'
import {sweep,side,ramp,ice,ivory,light,ink,jade,sea} from './carving'
import {antler,cheekFins,fieryEye,crownJewel,earFins} from './longtrim'
import {muzzle,upperLip,lowerLip,bridgeTiles,mandible} from './muzzle'
import {cloudLocks,cloudBeard,cloudBrow} from './silkmane'
import {upperFangs,lowerFangs,tongue,palate} from './dentition'
import {amberSurface} from './amberlens'
import {eyelids} from './lids'
import {patina} from './carvedshade'
import jadeD from '../assets/azure.skin'
import jadeC from '../assets/azureLite.skin'
const seafoam=[0x09314d,0x066380,0x17b6bd,0x79dbd2,0xe2ffe9]
const trim=[0x713720,0xbd7622,0xffdf90,0xffefad]
const dirs=[-1,1]
function mask(s,m,l,small){
 muzzle(s,m,small)
 upperLip(s,small)
 palate(s,small)
 for(const d of dirs){
  // The infraorbital fold and gold rim now share the skull loft.
  const begin=s.i.length
  upperFangs(s,d,small)
  if(__DEBUG__)(s.teeth??=[]).push([begin,s.i.length])
 }
 bridgeTiles(s,small)
}
function jawShape(s,m,h,small){
 lowerLip(s,small)
 mandible(s,small,m)
 tongue(s,small)
 for(let d of dirs){
  lowerFangs(s,d,small)
  cloudBeard(h,d,small)
 }
}
function eyes(s,m,l,h,d,small){
 const center=vec(d*1.361,.465,-1.416)
 const outward=vec(.81*d,.181,-.562).normalize(),across=vec(.571*d,0,.82).normalize(),up=vec(-d*.155,.984,.108)
 function xyz(x,y,z){
   return center.clone().addScaledVector(across,x).addScaledVector(up,y+.318*x-.026).addScaledVector(outward,z-.229*x*x).toArray()
 }
 fieryEye(s,m,l,xyz,d,small)
 cloudBrow(h,d,small)
 return {d,xyz}
}
function crown(s,m,l,h,d,small){
 const p=pts=>side(pts,d)
 earFins(s,d,small)
 // Five growing tines and the etched bands are parts of one antler.
 antler(m,d,small)
 // Forehead plates converge around one polished turquoise inset.
 sweep(s,p([[.077,.865,-1.993],[.359,1.104,-1.641],[.665,1.327,-1.042],[.727,1.568,-.711],[.722,1.981,-.389],[.666,2.366,.141]]),[.128,.232,.268,.249,.166,.003],[ink,jade,sea,light,ice],1,9,19)
 sweep(m,p([[.053,.847,-2.096],[.208,1.104,-1.744],[.478,1.313,-1.43],[.488,1.626,-.847],[.344,1.793,-.566],[.128,1.994,-.303]]),[.032,.093,.119,.113,.077,.001],trim,.77,9,21,[d,0,0])
 sweep(m,p([[.089,.997,-1.843],[.316,1.03,-1.739],[.652,1.066,-1.782],[.892,1.186,-1.611],[1.079,1.511,-1.365],[1.376,1.686,-1.015]]),[.029,.09,.061,.157,.07,.002],trim,.67,8,21)
}
function tendrils(b,d,small){
 // One double-rolled gold whisker on each side. Its darker underside and
 // narrow reflected highlight are on the same cross section as the core.
 const main=side([[.521,.021,-3.589],[.996,.029,-3.879],[1.562,-.042,-4.126],[2.592,-.318,-4.191],[3.845,-.748,-3.578],[4.961,-1.278,-2.26],[5.694,-1.69,-.346],[5.528,-1.81,1.716],[4.844,-1.711,3.664],[4.338,-1.174,5.216],[4.306,-.042,6.893],[4.729,.517,8.356]],d)
 const finish=ramp([0x533224,0xd7953e,0xf7b153,0xf9ca70,0xf3b360,0xffda85])
 sweep(b,main,[.087,.104,.079,.053,.044,.039,.034,.031,.026,.021,.014,.0001],
   (v,x,y)=>finish(v,.836+.112*x+.45*smooth(x,.21,.426)*(1-smooth(x,.5,.786))+.21*y*y)
    .lerp(col(0xc48132),.893*Math.exp(-((v-.092)**2)*329)),.913,small?10:16,small?45:87)
 const tones=[[0x63411d,0xb9762e,0xe4a13b,0xffcb67,0xe6b267],[0x7c441a,0xe89938,0xfbd674,0xf3b147,0xf8da83],[0x6a3c25,0xac7430,0xf3bb63,0xffd085,0xcb8d45]]
 const stems=[
  [[.764,-.068,-2.061],[1.204,-.202,-1.916],[1.719,-.271,-1.58],[2.297,-.477,-.84],[2.834,-.774,.006],[3.259,-1.127,1.089],[3.38,-1.267,2.469],[3.262,-1.202,3.733],[3.46,-.941,4.81],[3.814,-.596,5.611]],
  [[.816,.025,-1.984],[1.247,-.128,-1.828],[1.816,-.243,-1.356],[2.373,-.189,-.804],[2.959,-.093,.039],[3.404,.105,1.077],[3.651,.189,2.258],[3.862,.032,3.513],[4.051,.108,4.568],[4.301,.407,5.372]],
  [[.917,.148,-1.884],[1.311,-.037,-1.724],[1.973,-.165,-1.218],[2.464,.018,-.661],[2.923,.346,.036],[3.299,.756,1.056],[3.521,.948,2.089],[3.735,1.21,3.494],[3.956,1.375,4.363],[4.109,1.716,5.279]]]
 for(let i=0;i<3;i++){
   sweep(b,side(stems[i],d),[.022,.044,.037,.034,.029,.023,.015,.009,.0001],tones[i],.806,small?5:8,small?22:43,[d,.355,-.128])
 }
}
function flex(o,f){
 const a=o.geometry.attributes.position,buf=a.array.slice(),weights=new Float32Array(a.count*3)
 for(let i=0;i<a.count;i++)weights.set(f(a.getX(i),a.getY(i),a.getZ(i)),i*3)
 function bend(k,q,target){
  for(let i=0;i<buf.length;i+=3){
    const x=weights[i],y=weights[i+1],z=weights[i+2]
    target[i]=buf[i]+x*k-y*q
    target[i+1]=buf[i+1]+(x*q+y*k)*1.264
    target[i+2]=buf[i+2]+z*k
  }
 }
 if(__DEBUG__)o.captureWind=bend
 return t=>{
   bend(sin(t*1.776),cos(t*1.776),a.array)
   a.needsUpdate=true
 }
}
// The rig and the visibility baker share precisely the same sculpture.
export function carveHead(s,m,l,h,b,js,jm,jh,compact){
 mask(s,m,l,compact)
 const sockets=[]
 for(const d of dirs){
   sockets.push(eyes(s,m,l,h,d,compact))
   crown(s,m,l,h,d,compact)
   cheekFins(s,d,compact)
   cloudLocks(h,d,compact)
   tendrils(b,d,compact)
 }
 crownJewel(s,m,l,compact)
 jawShape(js,jm,jh,compact)
 return sockets
}
export function visage(w,materials){
 const p=group(w.scene),jaw=group(p,0,-.31,-.826),jawPart=group(jaw,0,.31,.826)
 p.name='玉宸 · Jade sovereign';jaw.name='Lower jaw'
 const {scute,metal,satin,hair,shine}=materials
 const s=new Batch(),m=new Batch(),l=new Batch(),h=new Batch(),b=new Batch()
 const js=new Batch(),jm=new Batch(),jh=new Batch()
 const sockets=carveHead(s,m,l,h,b,js,jm,jh,w.compact)
 const parts=[s,m,l,h,b,js,jm,jh]
 patina(w.compact?jadeC:jadeD,parts.map(b=>[b,0]),[.96,.87,0,.934,.529,.871,.865,.846])
 const face=s.draw(p,scute)
 face.name='Facial plates and snout'
 if(__DEBUG__){
    face.userData.fangs=s.teeth
    face.userData.ears=s.ears
    face.userData.limbus=s.limbus
 }
 const horns=m.draw(p,metal)
 horns.name='Carved antlers and gold inlay'
 horns.geometry.racks=m.racks
 const eyes=l.draw(p,amberSurface(w,shine))
 eyes.name='Amber eyes and forehead stone'
 face.geometry.orbitSeam=s.limbus.map(a=>a[0])
 eyes.geometry.orbitSeam=s.limbus.map(a=>a[1]-(a[2])*(w.compact?20:32))
 const blink=eyelids(p,sockets,scute,w.compact)
 const maneMesh=h.draw(p,hair),feelers=b.draw(p,metal)
 maneMesh.name='Cloud mane';feelers.name='Whiskers'
 js.draw(jawPart,scute).name='Jade jaw'
 jm.draw(jawPart,metal).name='Jaw inlay'
 const whisk=jh.draw(jawPart,hair)
 whisk.name='Beard'
 const flow=flex(whisk,(x,y,z)=>{
   const k=.155*smooth(-y,.954,2.811),a=x*.281-z*.541
   return [k*cos(a),.41*k*sin(a),k*.349]
 })
 const eyeGlow=[]
 for(let d of dirs){
   eyeGlow.push(glow(p,w.maps.glow,0xff7711,d*1.699,.545,-1.734,1.514,.221))
 }
 glow(p,w.maps.glow,0x7ffff1,0,1.699,-1.366,1.194,.217)
 const sway=flex(feelers,(x,y,z)=>{
  let r=smooth(abs(x),1.11,4.93)*(.173+.356*smooth(z,-4,8)),q=z*.497+.61*Math.sign(x)
  return [r*cos(q),r*sin(q),r*.46]
 })
 const rustle=flex(maneMesh,(x,y,z)=>{
   const r=.219*smooth(z,.411,6.57),q=x*.189+y*.148-z*.573
   return [r*cos(q),r*sin(q),r*.246]
 })
 return {p,update(t,breath){
   jaw.rotation.x=-.017-.049*(.5+.5*sin(t*1.984))-.103*breath
   sway(t);rustle(t*1.221);flow(t*.873)
   const close=blink(t)
   for(const s of eyeGlow)s.material.opacity=(.089+.093*breath+.057*sin(t*2.1)**2)*(1-.947*close)
 }}
}


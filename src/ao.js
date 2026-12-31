// 负春 · a giant sea turtle carrying a street above the cloud layer.
// Forward is local -Z. Shell and head supports are taken from the visible
// triangles. Moving fins share their sections with the contact query.
import {T,PI,tau,half,sin,cos,abs,min,max,lerp,smooth,sqrt,clamp,hypot,pow,vec,group,col,tint,Batch,mesh,lit,flat,glow,surface,WHITE,STONE} from './base'
import {turn,pair,wire,bronze,gilt,weld,flourish,lotusBoss,leafRelief} from './craft'
import {sweep,plume,side,pa,glaze,X,Y,ramp} from './carving'
import {tailShell} from './aokeel'
import {carapace} from './aocarapace'
import {aoPort,cap,keel} from './aoprofile'
export {aoPort,cap} from './aoprofile'
import {plastron} from './aoplastron'
import {fins} from './aopaddle'
import {aoEnamel} from './aolacquer'
import {damascene} from './handcast'
import {turtleHead} from './aoface'

const marine=0x0b4056,lapis=0x0e6878,moss=0x24857a,edge=0x83ddd0,sand=0xe5bb72,cream=0xffe0a2

export function aoParts(s){
 const {w,p}=s
 const parent=group(p),body=new Batch(),metal=new Batch(),tiles=new Batch(),fine=new Batch(),marks=new Batch()
 parent.name='负春 · 碧海玄鳌'
 const emit=(b,m,n,walk=false)=>{
    if(!b.i.length)return
    const o=b.draw(parent,m);b.release();o.name=n
    if(walk){
       o.userData.walkSite=-4;w.masonry.push(o)
    }
    return o
 }
 const detailed=[],trim=[],extras=[]
 w.aoGlow={value:0}
 const parts={body,metal,tiles,fine,marks,parent,detailed,trim,extras}
 if(__DEBUG__){
    parts.ranges={}
    parts.mark=(key,b,start=0,end=b.faces)=>{parts.ranges[key]=[start,end]}
 }
 turtleShell(s,parts)
 const edge0=metal.faces
 carapace(s,parts,cap)
 if(__DEBUG__)parts.mark('lip',metal,edge0)
 plastron(s,parts,cap)
 if(__DEBUG__)parts.mark('shell',body)
 tailShell(s,parts)
 turtleHead(s,parts)
 fins(s,parts)
 const base=emit(body,aoEnamel(w),'玄鳌 · 躯壳',true)
 const rims=emit(metal,damascene(w,w.aoGlow,.337),'玄鳌 · 鎏金嵌饰',true)
 const scales=emit(tiles,aoEnamel(w,'armor'),'玄鳌 · 甲片')
 const detail=emit(fine,damascene(w,w.aoGlow,.321),'玄鳌 · 金缕')
 const veins=emit(marks,lit(WHITE,{vertexColors:true,side:T.DoubleSide,emissive:0xb67d31,emissiveIntensity:.15}), '玄鳌 · 星脉')
 if(detail)detailed.push(detail)
 if(veins)trim.push(veins)
 const center=vec(aoPort.x,aoPort.y-2,aoPort.z-9)
 w.actors.push(({pos,t})=>{
    const d=pos.distanceToSquared(center)
    parent.visible=d<354**2
    if(!parent.visible)return
    const close=d<(w.compact?49:71)**2
    for(const obj of detailed)obj.visible=close
    for(const obj of trim)obj.visible=d<103**2
    if(scales)scales.visible=d<(w.compact?106:143)**2
    w.aoGlow.value=w.realm.has('awaken')?.896+.097*cos(t*1.473):0
    if(veins)veins.material.emissiveIntensity=.216+w.dark.value*.246+.064*sin(1.38*t)+(w.realm.has('awaken')?1.03:0)
 })
 w.ao={parent,base,rims,scales,detail,veins,brow:parts.brow,stations:parts.stations,collar:parts.collar,extras,eyes:parts.eyes,pose:parts.pose,lid:parts.lid}
 if(__DEBUG__){w.ao.ranges=parts.ranges;w.ao.cap=cap}
}

export function turtleShell(s,{body:b,metal:m,tiles,fine,marks}){
 const {w}=s,N=w.compact?88:128
 const curve=ramp([0x254f58,0x307157,0x265b55,0x12384b])
 b.add(weld(surface(N,26,(u,v)=>{
    const a=u*tau,P=cap(a,v)
    const c=curve(v,.905+.083*cos(3*a)+.051*sin(12*a-v*11))
    return [...P,u,v,c]
 },true),N),WHITE,STONE)
 b.add(weld(surface(N,w.compact?25:38,(u,v)=>{
    const a=u*tau,r=max(0,1-v**1.44)**.726
    const P=cap(a,r)
    const n=.963+.021*sin(a*16)*cos(v*9)+.042*sin(v*27)
    const y=keel(a,v)
    let colr=col(0x112d39).lerp(col(0x294749),smooth(v,.229,.642)).lerp(col(0x4c372a),smooth(v,.5,.827))
    return [P[0],y,P[2],u,v,colr.multiplyScalar(n)]
 },true),N),WHITE)
 // Each inner scute is actually under the paving. Follow the surface
 // to its edge, where the pattern becomes visible between buildings.
 // The engraved relief is shallower than a stone joint.
 const plate=ramp([0x142d39,0x144453,0x217065,0x338479,0x427e68])
 for(const [ring,n] of [[0,6],[1,12],[2,18]]){
    const width=tau/n
    for(let k=0;k<n;k++){
       const angle=(k+.5*(ring%2))*width
       const P=(u,v,h=0)=>{
          const span=2*u-1,corner=1-abs(span)
          const a=angle+span*width*.489
          const lo=[.032,.208,.431][ring]+corner*(ring?.044:.021)
          const hi=[.203,.423,.635][ring]+corner*(ring===2?.009:.042)
          return cap(a,lerp(lo,hi,v),.0037+.0078*sin(PI*v)*sin(PI*u)+h)
       }
       tiles.add(surface(10,6,(u,v)=>{
          const d=max(abs(u*2-1),abs(v*2-1))
          const c=plate(.164+.723*(1-d**3),.786+.116*sin(k*5.72+v*17+cos(u*7.531))+.083*cos(14*v))
          return [...P(u,v),u,v,c]
       },true),WHITE)
       const path=Array.from({length:13},(_,j)=>P(j/12,.967,.004))
       fine.tube(ring===2?sand:0xc18a3d,path,.016,12,4)
       const A=(u,v,h)=>P(.5+.319*u,.184+.649*v,h+.0021)
       leafRelief(tiles,A,[0,.058],[0,.853],.137,[0x147069,0x3eb19c,sand],.039,6,.006)
       for(let d of pair){
          leafRelief(tiles,A,[0,.108],[d*.827,.593],.095,[0x155b60,moss,0x7da685],.113*d,6,.004)
       }
    }
 }
 for(let [r,h,H,k] of [[.653,.014,.041,gilt]]){
    m.tube(k,Array.from({length:N+1},(_,i)=>cap(tau*i/N,r,h)),H,N,7,H)
 }
}

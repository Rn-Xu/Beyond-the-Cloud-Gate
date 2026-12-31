// The lunar calendar above the bridge is visible from the rear and in flight.
// All stones have a closed back and a retaining lip. Dimensions in metres.
import {tau,sin,cos,max,abs,tint,surface,WHITE} from './base'
import {weld,pair,leafRelief} from './craft'
import {brass} from './meridianbase'
const {ebony,deep,copper,clay,leaf,raised,fine,glaze,pale,shadow,river,light,jasper,cream}=brass
const point=(a,r,z=0)=>[sin(a)*r,cos(a)*r,z]
const frame=(a,r)=>{const s=sin(a),c=cos(a);return (x,y,z)=>[(r+y)*s+x*c,(r+y)*c-x*s,z]}

// Revolve the entire seat with the stone, sharing the line where the
// metal curls in. Polished jade has a dark green edge, not a neon halo.
function stone(b,P,x,y,z,rx,ry,depth,low,red=false,crown=false){
 const n=low?14:crown?44:26
 const tint0=red?0x4c1e28:0x0c3c4c,tint1=red?0x9e3224:0x16716c,tint2=red?0xff995c:0x8ad6b7
 const sections=low?
   [[.001,-1.08,ebony],[.913,-.92,copper],[1,-.06,leaf],[.894,.18,raised],[.757,.11,river],[.734,.32,tint1],[.509,.797,tint2],[.001,1,tint2]]:
   [[.001,-1.08,deep],[.426,-1.07,glaze],[.482,-1.094,leaf],[.529,-1.11,copper],[.583,-.994,deep],[.894,-.896,copper],
    [.969,-.76,leaf],[1,-.62,raised],[.977,-.48,copper],[.949,-.37,deep],[.982,-.195,leaf],[1,-.072,raised],
    [.975,.024,fine],[.909,.117,leaf],[.845,.118,copper],[.827,.159,raised],[.783,.157,leaf],[.751,.021,shadow],
    [.742,.08,tint0],[.733,.309,tint1],[.694,.48,tint1],[.624,.647,tint1],[.486,.81,tint2],[.328,.93,tint2],[.162,.987,tint2],[.001,1,tint2]]
 b.add(weld(surface(n,sections.length-1,(u,v,i,j)=>{
    const a=tau*u,[q,h,c]=sections[j],glass=h>.235||c===tint0
    const cut=crown?12:8
    const g=q*(glass||h<-.94?1:1+.024*cos(cut*a))
    const s=sin(a)*g,t=cos(a)*g
    const silk=glass?.854+.092*t+.19*s+.084*sin(8*t+3*s+sin(6*s)*.76)+.036*cos(23*t-17*s):.922+.073*cos(a*cut)
    return [...P(x+rx*s,y+ry*t,z+h*depth),u,v,tint(c,silk)]
 },true),n),WHITE)
 if(!low&&crown)for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12
    b.egg(i%3?raised:cream,...P(x+.883*rx*sin(a),y+.887*ry*cos(a),z+depth*.125),
       .0047,.0047,.0057,0,8)
 }
}

// A tapered fir-cone leaf with a ridge; both halves have depth. The
// sides roll underneath, leaving a solid silhouette at grazing angles.
function feather(b,P,low){
 const profile=[[-.021,.043,.024,deep],[.055,.059,.032,copper],[.132,.083,.044,leaf],[.164,.101,.052,glaze],
   [.211,.113,.055,river],[.262,.138,.059,light],[.346,.143,.066,glaze],[.398,.119,.061,glaze],[.438,.078,.04,copper],
   [.473,.054,.031,leaf],[.515,.037,.021,raised],[.557,.021,.013,leaf],[.609,.003,.002,fine]]
 const n=low?8:24
 b.add(weld(surface(n,profile.length-1,(u,v,i,j)=>{
    const [y,r,h,c]=profile[j],a=tau*u,q=sin(a),f=cos(a)
    const X=r*q,Z=h*f*(1-.5*abs(q))
    const tone=abs(q)>.938?leaf:c
    return [...P(X,y+.352,Z),u,v,tint(tone,.764+.347*max(0,f)+.087*sin(6*a))]
 }),n),WHITE)
 for(let d of pair){
    const edge=profile.map(([y,r,h])=>P(d*r,.352+y,0))
    b.tube(raised,edge,.0088,low?12:36,low?5:8,.0021)
    if(low)continue
    // A continuous rear rib covers the casting gate. Its beads are
    // seated in the back of the leaf, clear of the polished front.
    const seam=profile.slice(1,-1).map(([y,r,h])=>P(d*r*.211,.352+y,-h*.863))
    b.tube(leaf,seam,.004,25,6,.0028)
    const ridge=profile.slice(3,10).map(([y,r,h],k)=>P(d*r*(.217+.447*sin(k*.524)),.352+y,-h*(.83-.284*sin(k*.524))))
    b.tube(raised,ridge,.004,24,7,.0024)
 }
 stone(b,P,0,.611,.089,.105,.144,.069,low,false,true)
}

export function skyRule(b,angle,low){
 const n=low?68:172
 // A continuous recessed brass channel carries the small graduations.
 const rail=[[2.121,-.007,shadow],[2.141,-.026,leaf],[2.168,-.028,deep],[2.312,-.026,glaze],[2.34,-.029,leaf],
    [2.373,-.024,deep],[2.39,-.008,copper],[2.384,.011,copper],[2.34,.013,river],[2.324,.018,leaf],
    [2.305,.017,deep],[2.255,.013,glaze],[2.174,.012,river],[2.153,.019,copper],[2.129,.016,raised],[2.121,-.007,shadow]]
 b.add(surface(n,rail.length-1,(u,v,i,j)=>{
    const [r,z,c]=rail[j]
    return [...point((2*u-1)*angle,r,z),u,v,tint(c,.913+.08*cos(124*u))]
 }),WHITE)
 for(let i=-16;i<=16;i++){
    const a=i*tau/48,P=frame(a,2.142)
    const big=i%4===0
    b.box(big?leaf:raised,...P(0,.149,.002),big?.048:.016,big?.256:i%2?.095:.134,.048,0,0,0,-a)
    if(big){
       // The rib links the inner scale, scroll, top rail and crown.
       b.rod(glaze,P(0,-.217,0),P(0,.364,0),.036,.031,0,low?7:12)
       for(let d of pair)b.rod(leaf,P(.019*d,-.213,.023),P(.018*d,.336,.02),.009,.01,0,low?5:8)
    }
    if(i%6===0&&i%4!==0)stone(b,P,0,.299,.037,.056,.065,.054,low,true)
    if(!big)continue
    for(let side of pair){
       const at=(u,v,z)=>P(side*u,v,.03+z)
       const vine=[[.011,.126],[.124,.159],[.217,.092],[.278,-.028],[.376,-.077],[.456,-.029],[.436,.035],[.385,.021]]
       b.tube(leaf,vine.map(([x,y])=>at(x,y,.004)),.014,low?14:40,low?5:9,.007)
       if(!low){
           b.tube(raised,vine.slice(0,6).map(([x,y])=>at(x+.004,y,.015)),.0048,29,6,.0018)
           b.egg(copper,...at(.385,.021,.004),.0113,.0113,.012,0,9)
           leafRelief(b,at,[.029,-.071],[.373,.092],.042,[glaze,light,pale],.08,17,.014)
           leafRelief(b,at,[.102,.042],[.286,.117],.027,[copper,leaf,raised],.027,12,.016)
       }
       const bud=[[.019,.223],[.069,.299],[.125,.337],[.178,.384],[.186,.459],[.148,.494],[.111,.471],[.114,.431],[.139,.424]]
       b.tube(copper,bud.map(([x,y])=>at(x,y,-.028)),.024,low?14:35,low?5:10,.008)
       if(!low){
          b.tube(raised,bud.map(([x,y])=>at(x,y,-.012)),.008,34,6,.0027)
          leafRelief(b,at,[.031,.247],[.179,.392],.034,[light,glaze,raised],-.012,18,.014)
       }
    }
    stone(b,P,0,-.077,.046,.083,.107,.065,low,i%3!==0)
    if(i%12===0){
       feather(b,P,low)
       stone(b,P,0,.326,.06,.068,.073,.059,low,true)
    }else stone(b,P,0,.354,.045,.061,.083,.062,low)
 }
}

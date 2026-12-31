// Seen from the offering dish one cannot see the brow. Five leaves of
// the nape's cloud collar answer it, from the frontal setting to the shell.
import {PI,abs,max,min,pow,cos,sin,smooth,vec,glow,WHITE,surface} from './base'
import {pair} from './craft'
import {tablet} from './cloudcollar'
import {sweep,ramp,Y,X} from './carving'
import {at} from './aoskull'
const bark=ramp([0x172c35,0x193f40,0x25615b,0x1c5049,0x123f41,0x295a53])
function shape(x,t,h=0){
 const v=.386+t*.41-.058*x*x+.0088*cos(x*13.7)*t*t
 const a=x*(.218+.597*smooth(t,.032,.866))
 const j=.256*pow(max(0,1-x*x),.78)*(.881+.119*cos(23*x+1.106*t))
 const lift=j*smooth(t,0,.341)*(1-smooth(t,.71,1))+.036
 return at(v,a,h+lift)
}
function bed(parts,small){
 const n=small?32:53,m=small?29:49
 parts.body.add(surface(n,m,(u,t)=>{
    const x=2*u-1,k=1-abs(x)
    const h=.071*sin(PI*t)-.158*(1-smooth(min(k,t,1-t),0,.094))
    const c=bark(t,.831+.216*cos(x*12.3)+.051*sin(x*29.741+4*t))
    return [...shape(x,t,h),u,t,c]
 },true),WHITE)
 for(let d of pair){
    const pts=Array.from({length:25},(_,i)=>shape(.984*d,.123+.776*i/24,.014))
    sweep(parts.metal,pts,[.009,.039,.054,.08,.018],[0x443420,0xa27738,0xd8a254,0x623d27],.812,8,25,X)
 }
 for(let j=0;j<3;j++){
    let v=.789+.0447*j
    const pts=Array.from({length:99},(_,i)=>{
       const x=(2*i/98-1)*.968
       return shape(x,v+.077*cos(1.679*x)+.027*cos(15.934*x),.023)
    })
    sweep(j===1?parts.metal:parts.body,pts,[.001,.046,.054,.046,.004],j===1?[0x7c5a37,0xd8ac67,0x845130,0x97622e]:[0x1e4747,0x48846a,0x1b4c48],.92,8,98,Y)
 }
}
export function nape(s,parts,gemBatch,colors){
 const {w}=s,{parent}=parts
 bed(parts,w.compact)
 const sources=[]
 parts.collar=[]
 for(let i=0;i<5;i++){
    const peak=tablet(parts,shape,i,!!w.compact,gemBatch,colors)
    parts.collar.push(vec(...peak))
    if(w.maps.glow){
       const p=vec(...peak);p.y+=.086
       const flare=glow(parent,w.maps.glow,colors[i],p.x,p.y,p.z,1.837,.15)
       sources.push({flare,p:p.add(s.p.position),i})
    }
 }
 if(sources.length)w.actors.push(({pos})=>{
    for(let {flare,p,i} of sources){
       const t=w.sealPhase.value-4.786-i*.12
       flare.visible=t>-.16&&t<2.362
       if(!flare.visible)continue
       const d=pos.distanceToSquared(p)
       const pulse=smooth(t,-.16,.037)*(1-smooth(t,.272,2.158))
       flare.scale.setScalar(1.368+.976*pulse)
       flare.material.opacity=smooth(d,1.746,32.53)*pulse*.712
    }
 })
}

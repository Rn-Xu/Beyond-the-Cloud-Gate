// A star chart fixed in a bi-convex stone. Every pearl has a discrete
// setting and also supplies a world position to the sword transfer.
import {T,PI,tau,sin,cos,min,max,sqrt,smooth,clamp,lerp,vec,col,tint,mesh,group,lit,flat,glow,surface,WHITE,Batch} from './base'
import {pair,weld} from './craft'
import {brass} from './meridianbase'
import {ramp} from './carving'
const {shadow,copper,leaf,fine,pale}=brass
export const dipper=[[-1.763,.68],[-1.138,.787],[-.632,.461],[0,.293],[.187,-.466],[1.113,-.81],[1.492,.056]]
const starChart=dipper.map(([x,y])=>[(x+.112)*.106,y*.115])
const thickness=r=>.052+.114*sqrt(max(.0001,1-(r/.245)**2))
const face=([x,y],d=1,h=.013)=>vec(x,y,d*(thickness(Math.hypot(x,y))+h))
const atoms=starChart.map(p=>face(p))
export function imageOfDipper(){
 const P=starChart.concat([starChart[3]]),out=[]
 const steps=[6,5,6,7,8,7,9]
 for(let [i,n] of steps.entries())for(let j=0;j<n;j++){
    const u=j/n
    out.push([128+703*lerp(P[i][0],P[i+1][0],u),128-703*lerp(P[i][1],P[i+1][1],u)].map(Math.round))
 }
 out.push(out[17].slice())
 return out
}
function stone(low){
 const b=new Batch(),n=low?28:72,rim=ramp([0x45618a,0x2d6990,0x154c73,0x1a405d,0x0e2442,0x09273f,0x17334c])
 for(let d of pair){
    b.add(weld(surface(n,low?10:32,(u,v)=>{
       const x=tau*u,r=.24*v
       return [r*sin(x),r*cos(x),d*thickness(r),u,v,rim(v,.929+.071*cos(23*x)*v)]
    },d<0),n),WHITE)
    for(let k=0;k<2;k++)b.ring(k===0?leaf:shadow,0,0,d*(.068-.014*k),.235,.016,0,0,0,n,low?5:9)
 }
 b.rod(shadow,[0,0,-.054],[0,0,.054],.239,.239,0,n)
 const g=b.geo()
 delete g.partStarts;delete g.parametric
 return g
}
function crystal(w,tone){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:138,specular:0x222948})
 m.name='天河石 · 云絮与星砂'
 m.customProgramCacheKey=()=> 'asterite'
 m.onBeforeCompile=s=>{
    s.uniforms.dust={value:w.maps.lace}
    s.uniforms.night=w.dark;s.uniforms.lightIn=tone;s.uniforms.sidereal=w.time
    s.vertexShader='varying vec3 polar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npolar=position;')
    s.fragmentShader='varying vec3 polar;uniform sampler2D dust;uniform float night,lightIn,sidereal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
       float nf=abs(dot(V,normal));
       float fresnel=pow(1.-clamp(nf,0.,1.),3.35);
       float r=length(polar.xy)*4.25;
       vec2 p=polar.xy;
       vec2 uv=vec2(p.x-.421*p.y,.423*p.x+p.y);
       float grain=texture2D(dust,uv*1.177+R.xy*.026).b;
       vec2 fb=texture2D(dust,uv*6.163+grain*.097).gr;
       float belt=exp(-abs(uv.y-.023+.072*(grain-.5)+.023*(fb.r-.5))*21.32);
       vec2 pin=vec2(uv.x-.062*R.x,uv.y+.045*R.z)*86.34;
       vec2 jitter=fract(vec2(53.91,71.12)*fract(.1075*floor(pin.x)+.3119*floor(pin.y)));
       float gem=smoothstep(.883,.969,jitter.y)*(1.-smoothstep(.016,.173,length(fract(pin)-.5)));
       gem*=1.-smoothstep(.146,.885,length(fwidth(pin)));
       float silk=(.331+.468*grain+.416*fb.g)*belt*.377;
       vec3 inside=mix(vec3(.076,.148,.233),vec3(.011,.031,.058),smoothstep(.26,.987,r));
       inside+=vec3(.115,.582,.743)*silk*(.66+.44*lightIn);
       inside+=vec3(.89,.674,.364)*gem*(.671+.329*sin(sidereal*1.976+grain*26.2));
       vec3 peak=normalize(vec3(-.514,.631,-.488));
       float spark=pow(max(0.,dot(R,peak)),84.);
       float streak=smoothstep(.95,.987,abs(R.y*.914+R.z*.406));
       float ledge=smoothstep(.02,.914,R.y);
       float edge=exp(-abs(r-.868)*36.);
       outgoingLight=outgoingLight*.397+inside*(.389+.328*night+.309*lightIn);
       outgoingLight+=vec3(.272,.631,.737)*(edge*.425+fresnel*.691+.056*ledge);
       outgoingLight+=vec3(1.,.817,.541)*(spark*.781+.176*streak);
       #include <opaque_fragment>
    `)
 }
 return m
}
function skyMarks(){
 const light=new Batch(),b=new Batch()
 for(let d of pair){
    for(let [k,p] of starChart.entries()){
       const r=k===3?.014:.01
       const a=face(p,d)
       b.egg(copper,...face(p,d,.0033).toArray(),r*1.49,r*1.51,r*.884,0,10)
       b.ring(leaf,...face(p,d,.011).toArray(),r*1.171,.0027,0,0,0,14,6)
       light.egg(k===3||k===0?fine:pale,...a.toArray(),r,r,.011,0,13)
       const q=starChart[k===6?3:k+1],arc=[]
       for(let j=0;j<=8;j++){
          const t=j/8
          arc.push(face([lerp(p[0],q[0],t),lerp(p[1],q[1],t)],d,.006).toArray())
       }
       light.tube(0xecc077,arc,.00147,8,5)
    }
 }
 return {halo:light.geo(),setting:b.geo()}
}
export function heavenStone(w,parent,metal,tone){
 const gems=[stone(false),stone(true)]
 const jewel=mesh(parent,gems[0],crystal(w,tone))
 const {halo,setting}=skyMarks()
 const mount=mesh(parent,setting,metal)
 const stars=mesh(parent,halo,flat(WHITE,{vertexColors:true,side:T.DoubleSide}))
 const shimmer=glow(parent,w.maps.glow,0xafe8ff,.009,.026,.122,.681,.401)
 const blink=glow(parent,w.maps.glow,0xffdd74,0,0,0,.146,.69)
 const aim=vec()
 function pulse(t,low,level,age,awake,dist){
    jewel.geometry=gems[low?1:0]
    stars.visible=mount.visible=dist<25*25
    shimmer.visible=blink.visible=dist<42*42
    if(!shimmer.visible)return
    const k=awake?clamp(age*.462)*6:(t*.667)%7,i=Math.floor(k),u=k-i
    aim.lerpVectors(atoms[i],atoms[(i+1)%7],smooth(u))
    blink.position.copy(aim);blink.position.z+=.017
    blink.material.opacity=awake?.892*(1-smooth(age,2.263,2.719)):.71*(i===6?1-smooth(u,.008,.149):smooth(u,.001,.108))
    blink.scale.setScalar(.139+.156*level)
    const c=.912+.142*sin(t*3.493)+level*1.42
    stars.material.color.setRGB(c,c,c*.963)
    shimmer.material.opacity=.081+.026*cos(4.761*t)+level*.261
 }
 return {jewel,stars,mount,pulse,atoms}
}

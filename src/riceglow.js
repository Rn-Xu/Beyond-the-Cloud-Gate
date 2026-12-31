// Small stall lights. Only the market's architectural material variants
// and the two vendors share these emitters. The rest of the world keeps
// its original shader, including stereo, water and reflection passes.
import {T,PI,tau,half,cos,sin,max,min,exp,clamp,col,tint,vec,group,Batch,surface,glow,lit,flat,WHITE} from './base'
import {turn,weld,pair,leafRelief} from './craft'
import {pa,ramp} from './carving'
import {volute} from './aovolute'
import {fairSource,fairRoom} from './fairlight'
import {guiFlower} from './harepin'

const torch=[
 [-2.157,2.61,1.089,.83],
 [1.811,2.782,.627,.895]
]
const dark=0x541d16,iron=0x39201e,pin=0xd79853,bronze=0x945126,gold=0xf7c675,cell=0x206359
function shell(b,l,n){
 // The octagonal shade is stretched by eight bowed ribs. A folded cord
 // goes around the shoulder. Brace points are evaluated on the silk.
 const top=[.104,.178,.266,.271,.247,.205,.129],dye=ramp([0xb74b21,0xee7829,0xffc464,0xffdd95,0xffcd70,0xef903b,0xab3c1c])
 const skin=(a,v,h=0)=>{
    const r=pa(top,v)*(1+.021*cos(8*a)+.009*cos(48*a))+h
    return [sin(a)*r,(v-.5)*.552,cos(a)*r]
 }
 l.add(weld(surface(n,24,(u,v)=>{
    const a=tau*u,t=.881-.22*max(0,cos(8*a))**8+.084*cos(48*a)
    return [...skin(a,v),u,v,dye(v,t)]
 }),n),WHITE)
 const sides=8
 for(let i=0;i<sides;i++){
    const angle=tau*i/sides
    b.tube(dark,Array.from({length:19},(_,j)=>skin(angle,j/18,.001)),.009,21,6)
    const mid=angle+PI/sides
    const place=(x,y,h)=>skin(mid+x*.243,.51+y*.31,h+.0051)
    for(let d of pair){
       const points=[[-.292,.039],[0,.69],[.292,.039],[0,-.69],[-.292,.039]]
       const scallop=points.map(([x,y])=>place(d*x+d*.512,y*.683,.0001))
       b.tube(0xa23e17,scallop,.0038,18,5)
       leafRelief(b,place,[.23*d,-.44],[.078*d,.442],.116,[bronze,0xa94e22,gold],d*.054,10,.003)
    }
    b.egg(gold,...skin(mid,.642,.006),.009,.011,.008,0,6)
 }
 for(let v of [.111,.163,.839,.887]){
    const points=Array.from({length:49},(_,j)=>skin(tau*j/48,v,.0039))
    b.tube(v<.14||v>.87?pin:0x8a2813,points,.0053,56,5)
 }
 for(let d of pair){
    turn(b,0,d*.281,0,[[-.033,.084,iron],[-.029,.146,0x63311e],[-.021,.155,bronze],[-.015,.154,gold],
       [.007,.148,dark],[.014,.16,pin],[.026,.162,bronze],[.03,.12,dark],[.031,.001,iron]],16)
    b.egg(pin,0,d*.326,0,.066,.041,.066,0,11)
    b.egg(cell,0,d*.348,0,.031,.033,.03,0,10)
 }
 b.ring(pin,0,.405,0,.053,.008,0,.944,0,20,6)
 b.ring(bronze,0,-.407,0,.052,.008,0,.081,0,19,6)
 b.egg(0xa92515,0,-.471,0,.041,.064,.039,0,12)
 b.ring(gold,0,-.502,0,.031,.009,half,0,0,19,6)
 for(let i=0;i<8;i++){
    const a=i*tau/8
    const p=[[.025,-.507],[.024,-.546],[.041,-.622],[.05,-.692+.014*sin(a*3)]].map(([r,t])=>[r*sin(a),t,r*cos(a)])
    volute(b,p,[.008,.013,.016,.006],[0x932410,0xb42a15,0xdd4624,0xba2e19],{n:6,m:7,flute:.076,grain:.378})
 }
}
export function warmLanterns(s,plot){
 const {w}=s,root=group(s.p,plot.x,plot.y,plot.z)
 root.rotation.y=plot.yaw
 root.name='桂月坊 · 纱笼'
 const b=new Batch(),l=new Batch()
 const lights=[]
 for(const [x,y,z,r] of torch){
    b.frame(x,y,z,0,()=>l.frame(x,y,z,0,()=>shell(b,l,w.compact?48:96),r),r)
    b.rod(dark,[x,y+.457*r,z],[x,(plot.upper-plot.y)-.073,z],.012,.014,0,8)
    b.rod(pin,[x,y+.461*r,z],[x,y+.526*r,z],.021,.026,0,9)
    turn(b,x,(plot.upper-plot.y)-.126,z,[[0,.029,dark],[.017,.057,bronze],[.028,.096,pin],[.04,.116,iron],[.129,.116,dark]],12)
    const a=glow(root,w.maps.glow,0xffa342,x,y,z,1.44*r,.22)
    lights.push(a)
 }
 const silk=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 l.draw(root,silk).name='桂月坊 · 茜色薄绢'
 b.draw(root,lit(WHITE,{vertexColors:true,shininess:23,side:T.DoubleSide,specular:0x392315})).name='桂月坊 · 八棱骨'
 const C=vec()
 root.getWorldPosition(C)
 w.actors.push(({t,pos})=>{
    root.visible=C.distanceToSquared(pos)<(w.compact?29:41)**2
    if(!root.visible)return
    const dusk=w.dark.value
    silk.color.setRGB(.911+.579*dusk,.752+.506*dusk,.613+.023*dusk)
    for(const [i,o] of lights.entries())o.material.opacity=.141+dusk*(.461+.024*sin(t*2.314+1.783*i)+.016*cos(3.563*t))
 })
}
// Phong variants supply both the true model-view normal and the view
// position after deformation. No extra world lights or offscreen copies.
const pooled=`
 {
    vec3 room=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition-vec3(-91.406,26.231,97.318);
    vec3 at=vec3(-room.z,room.y,room.x);
    float windowMask=(1.-smoothstep(3.84,4.393,abs(at.x)))*(1.-smoothstep(2.59,3.017,abs(at.z)))*smoothstep(-.092,.004,at.y)*(1.-smoothstep(3.841,4.223,at.y));
    if(windowMask>.002){
       vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);
       vec3 face=vec3(-nw.z,nw.y,nw.x);
       vec3 key=vec3(-2.157,2.61,1.089)-at;
       vec3 fill=vec3(1.811,2.782,.627)-at;
       vec3 coals=vec3(3.331,.382,-.236)-at;
       float r1=dot(key,key)+.922,r2=dot(fill,fill)+.983,r3=dot(coals,coals)+.327;
       float k1=(.291+.766*max(0.,dot(face,key)*inversesqrt(r1-.915)))/r1;
       float k2=(.253+.823*max(0.,dot(face,fill)*inversesqrt(r2-.968)))/r2;
       float k3=(.279+.767*max(0.,dot(face,coals)*inversesqrt(r3-.319)))/r3;
       float basket=length((at.xz-vec2(1.146,1.421))*vec2(.951,1.));
       float earth=length(at.xz-vec2(-.496,1.159));
       float contact=1.-smoothstep(.84,.909,at.y);
       float shade=contact*max(1.-smoothstep(.37,.554,basket),1.-smoothstep(.284,.47,earth));
       shade+=.253*smoothstep(1.019,2.073,-at.z)*(1.-smoothstep(.046,.364,abs(at.y-1.563)));
       vec3 bounce=diffuseColor.rgb+.037;
       // In the yards the wood shader multiplies outgoingLight only.
       // Sampled colour has to attenuate the lamplight as well.
       #if defined(RICE_WAX) && !defined(RIDGE_MIST)
       if(abs(code-71.)<.45){
          vec3 ground=clamp(timberWax*vec3(2.173,2.768,2.824),vec3(.179),vec3(1.19));
          bounce=(diffuseColor.rgb+.016)*ground;
       }
       #endif
       float rim=max(0.,face.z);
       float dayShade=.933-.37*shade-.13*(1.-smoothstep(-1.537,.77,at.z));
       vec3 color=outgoingLight*dayShade;
       vec3 lamps=k1*vec3(2.13,1.133,.46)+k2*vec3(1.877,.878,.336);
       lamps*=.123+.882*lampDusk+.019*cos(3.1*lampClock);
       lamps+=k3*vec3(.774,.237,.036)*(.674+.092*cos(7.815*lampClock));
       float burner=1.-smoothstep(.021,.106,abs(basket-.424));
       lamps+=burner*(1.-smoothstep(.031,.186,abs(at.y-.113-.826)))*vec3(.717,.161,.012);
       color+=bounce*lamps*(1.-.44*shade);
       color+=bounce*vec3(.076,.101,.128)*rim*(.864-.331*lampDusk);
       // Contact shadows in the same coordinates as the counter.
       // Positions and the spoon axis come from herbsweet.js.
       if(at.y>.789&&at.y<.883&&at.z>.671&&at.z<2.183){
          vec2 spoon=at.xz-vec2(-.735,1.846);
          vec2 local=vec2(.9772*spoon.x+.2124*spoon.y,-.2124*spoon.x+.9772*spoon.y);
          float cup=length((local+vec2(.186,0.))*vec2(.833,1.));
          float haft=length(local-vec2(clamp(local.x,-.129,.283),.01));
          vec2 dish=at.xz-vec2(.198,1.753);
          vec2 mat=at.xz-vec2(.362,1.133);
          float tray=length(vec2((.877*dish.x-.482*dish.y)*1.172,(.482*dish.x+.877*dish.y)*.894));
          float bases=min(length(at.xz-vec2(-1.327,1.021)),min(length(at.xz-vec2(-1.609,1.374)),length(at.xz-vec2(-1.364,1.765))));
          float food=max(.472*(1.-smoothstep(.044,.119,cup)),.395*(1.-smoothstep(.008,.069,haft)));
          food=max(food,.57*(1.-smoothstep(.066,.177,bases)));
          food=max(food,.519*(1.-smoothstep(.103,.252,tray)));
          food=max(food,.598*(1.-smoothstep(.094,.241,length(mat))));
          float across=abs(at.x+1.471);
          float linen=(1.-smoothstep(.398,.43,across))*smoothstep(.791,.828,at.z);
          food=max(food,linen*.24*(1.-smoothstep(.824,.831,at.y)));
          color*=1.-food*(1.-smoothstep(.837,.879,at.y));
       }
       outgoingLight=mix(outgoingLight,color,windowMask);
    }
 }
 #include <opaque_fragment>
`
export function pastryLight(s){
 const {w,p}=s,bank=new Map()
 function variant(parent){
    if(bank.has(parent))return bank.get(parent)
    const m=parent.clone(),key=parent.customProgramCacheKey()
    const yard=!!w.fairLights&&(parent===w.pal.arch||parent===w.pal.sculpt)
    m.customProgramCacheKey=()=>key+'-tuan-lamp-v3'
    m.onBeforeCompile=(q,renderer)=>{
       parent.onBeforeCompile(q,renderer)
       q.uniforms.lampDusk=w.dark;q.uniforms.lampClock=w.time
       if(yard)q.uniforms.marketFlame={value:w.fairLights.items.map(o=>o.light)}
       const wax=q.fragmentShader.includes('vec3 timberWax=')?'#define RICE_WAX\n':''
       q.fragmentShader=wax+'uniform float lampDusk,lampClock;\n'+(yard?fairSource:'')+q.fragmentShader.replace('#include <opaque_fragment>',(yard?fairRoom:'')+pooled)
    }
    bank.set(parent,m);return m
 }
 p.traverse(o=>{
    if(o.material===w.pal.arch||o.material===w.pal.sculpt)o.material=variant(o.material)
 })
 w.kitchen.p.traverse(o=>{
    if(o.material?.isMeshPhongMaterial)o.material=variant(o.material)
 })
}

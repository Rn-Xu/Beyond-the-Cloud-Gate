// Paper carp. The painted paper goes over a bent cane skeleton. Heads,
// pectoral fans, tassel and forked tail keep separate physical pivots.
import {T,PI,tau,half,sin,cos,abs,hypot,clamp,floor,max,min,sqrt,smooth,lerp,group,glow,lit,mesh,surface,vec,col,tint,Batch,WHITE} from './base'
import {pair,turn,weld,leafRelief,flourish,wire,gilt,bronze,teal,malachite,cream} from './craft'
import {ramp,pa,sweep,X,Y} from './carving'
const umber=0x6f321a,bamboo=0xd79439,foil=0xffd16a,ivory=0xffecbe,lacquer=0x401c19,ink=0x131328
export const colors=[
 {name:'朱砂',en:'Vermilion',shade:0x81151a,body:0xe02b17,rim:0xff7132,light:0xffc06e,pale:0xffe4ad,accent:0x217577},
 {name:'石青',en:'Azurite',shade:0x133567,body:0x046e98,rim:0x14b8b9,light:0x86eda8,pale:0xcdfcd9,accent:0xc92914},
 {name:'藤黄',en:'Gamboge',shade:0xad3d0f,body:0xf58210,rim:0xffbf31,light:0xffde62,pale:0xfff3bf,accent:0x1d7969},
 {name:'葡萄紫',en:'Amethyst',shade:0x572253,body:0x963270,rim:0xe8629d,light:0xffafa4,pale:0xffdfdd,accent:0x143f68},
 {name:'素笺',en:'Unpainted',shade:0x946440,body:0xe4c996,rim:0xe9d4af,light:0xffebcb,pale:0xfff8da,accent:0xbc5730}
]
export const validDye=n=>Number.isInteger(n)&&n>=0&&n<4
const width=[.108,.208,.284,.312,.296,.259,.208,.14,.079,.051]
const height=[.097,.233,.314,.342,.34,.299,.233,.171,.104,.086]
const rise=[-.019,.012,.017,.023,.024,.026,.027,.034,.045,.064]
const joint=-.543
function point(t,a,h=0){
 const r=pa(width,t),y=pa(height,t)
 const cut=(1-.04*sin(t*8*PI)**2)*(.981+.019*cos(a*12))
 return [(r*cut+h)*sin(a),pa(rise,t)+(y*cut+h)*cos(a),.56+t*(joint-.56)]
}
function wireloop(b,t,r,tone,rich){
 const n=rich?39:19
 b.tube(tone,Array.from({length:n+1},(_,j)=>point(t,tau*j/n,.005)),r,n,rich?5:4)
}
function body(b,c,rich){
 const mat=ramp([ivory,c.pale,c.light,c.rim,c.body,c.shade])
 const n=rich?72:24
 b.add(weld(surface(n,rich?56:24,(u,t)=>{
   const a=tau*u,g=cos(a),side=abs(sin(a))
   const v=.46+.278*g-.163*side+.065*cos(13*t)+.081*sin(3*a+t*10)**2
   const tint=mat(v,.909+.075*cos(a*12)+.069*cos(t*16*PI))
   return [...point(t,a),u,t,tint]
 },true),n),WHITE,1)
 for(let i=1;i<8;i++){
    const t=i*.125
    if(!rich&&i%2===0)continue
    wireloop(b,t,i===3?.011:.0048,i===3?foil:bamboo,rich)
 }
 for(let k=-5;k<=6;k++){
    const a=tau*k/12
    if(!rich&&k%3)continue
    const P=Array.from({length:rich?32:13},(_,i)=>point(i/(rich?31:12),a,.004))
    b.tube(k%3===0?foil:c.shade,P,k%3===0?.0043:.0021,rich?28:12,rich?5:3)
 }
 for(const d of pair){
    // Separate arcs of gold leaf on every hand-cut scallop.
    for(let i=0;i<4;i++)for(let k=0;k<(rich?6:4);k++){
       const mid=(i%2===0?.377:.552)+k*(rich?.374:.515)
       const S=(u,v,h)=>{
          let a=d*(mid+(u-.5)*(rich?.355:.506))
          let t=.379+.125*i+.017+.068*v*sin(PI*u)**.68
          return point(t,a,.004+h)
       }
       b.add(surface(rich?9:5,rich?5:2,(u,v)=>{
          const uv=S(u,v,.002+.012*sin(PI*u)*sin(v*PI))
          return [...uv,u,v,mat(.307+.436*(1-v)+.12*cos(mid)+.168*(i/3),.928+.127*sin(PI*u))]
       },d<0),WHITE,2)
       if(rich)b.tube(foil,Array.from({length:11},(_,j)=>S(j/10,1,.003)),.0034,11,4,.0021)
    }
    if(rich){
       const swoop=(u,v,h=0)=>point(.204+u*.128,d*(2.22-.658*v),.009+h)
       flourish(b,swoop,.0071,gilt,foil)
       b.tube(c.shade,Array.from({length:26},(_,j)=>point(.276+.076*sin(PI*j/25),d*(.132+2.444*j/25),.008)),.0083,25,5)
       for(let k=0;k<7;k++)b.egg(ivory,...point(.336+.003*cos(k),d*(.354+k*.17),.021),.008,.008,.008,0,6)
    }
    const yaw=.829*d
    b.frame(.213*d,.075,.379,yaw,()=>{
       const n=rich?24:10
       b.egg(c.shade,0,0,-.035,.172,.174,.092,0,n)
       b.egg(foil,0,0,.002,.155,.153,.073,0,n)
       b.egg(ivory,0,0,.021,.14,.137,.076,0,n)
       b.egg(c.accent,0,0,.042,.116,.116,.074,4,n)
       b.egg(ink,-.011*d,.002,.063,.089,.096,.067,4,n)
       b.egg(0xfffdfa,-.027,.047,.121,.023,.024,.01,0,rich?14:6)
       if(rich){
         b.egg(0xffd483,.033,-.028,.128,.011,.009,.005,0,9)
         b.ring(gilt,0,0,.055,.146,.007,0,0,0,38)
         const arch=[[.137*d,.095,.039],[.079*d,.164,.041],[-.01*d,.187,.018],[-.111*d,.152,-.014],[-.136*d,.095,-.022]]
         b.tube(c.body,arch,.013,22,7,.003)
       }
    })
    if(rich){
       // Shoulder straps appear to curl out of the corner of the mouth.
       const whisker=[[.088*d,-.066,.549],[.186*d,-.117,.571],[.28*d,-.187,.549],[.382*d,-.192,.468],[.422*d,-.116,.433],[.407*d,-.087,.427],[.374*d,-.103,.448]]
       sweep(b,whisker,[.006,.012,.014,.008,.006,.001],[umber,foil,ivory],.737,8,36,Y,d*.72)
       b.egg(c.accent,.077*d,.093,.552,.015,.021,.025,0,9)
       b.egg(foil,.126*d,-.106,.53,.021,.013,.019,0,8)
    }
 }
 // A visible throat behind the flared red-and-gold lip.
 b.egg(0x631d19,0,-.019,.572,.104,.092,.022,0,rich?26:12)
 b.ring(0xee4323,0,-.019,.565,.104,.022,0,0,0,rich?32:14,rich?10:5)
 b.ring(foil,0,-.019,.584,.094,.011,0,0,0,rich?32:14)
 b.egg(0xff9437,0,-.058,.589,.054,.024,.011,0,rich?13:8)
 b.rod(foil,[0,.064,joint-.021],[0,.064,joint+.043],.097,.095,0,rich?12:8)
 b.egg(c.shade,0,.064,joint,.067,.09,.064,0,rich?16:9)
 if(rich){
    // Mounts for the hanging line and the silk knot below the belly.
    b.ring(gilt,0,.412,.112,.041,.009,0,half,0,17)
    turn(b,0,.33,.113,[[0,.053,c.body],[.027,.055,foil],[.058,.031,bronze],[.071,.009,foil]],14)
    b.egg(gilt,0,-.314,.114,.061,.042,.053,0,14)
    b.ring(foil,0,-.363,.114,.037,.008,0,0,0,16,5)
 }
}

// Cut fans. A thin arc of yellow paper covers each scalloped outer seam.
function fan(b,c,rich,P,ribs,tip=false){
 const n=ribs*(rich?6:2),m=rich?14:6
 const pigment=ramp([c.shade,c.body,c.rim,c.light,c.pale])
 b.add(surface(n,m,(u,v)=>{
    const rib=cos(tau*u*ribs)
    const color=pigment(.05+.739*v+.13*sin(u*6+v*4),.864+.134*rib)
    return [...P(u,v),u,v,color]
 }),WHITE,3)
 const line=(u,v)=>P(u,v,.0037)
 for(let k=0;k<=ribs;k++){
    if(!rich&&k>0&&k<ribs)continue
    const r=k===0||k===ribs?.0071:.0034
    const pts=Array.from({length:m+1},(_,j)=>line(k/ribs,j/m))
    b.tube(k===0?foil:bamboo,pts,r,m,rich?5:4,.0027)
 }
 if(rich){
    for(let k of [1,.871]){
       const path=Array.from({length:n+1},(_,j)=>line(j/n,k))
       b.tube(k===1?foil:c.shade,path,k===1?.0049:.0026,n,5,.002)
    }
    if(tip){
       const mark=(u,v,h=0)=>P(.241+u*.386,.371+v*.422,.004+h)
       flourish(b,mark,.0068,ivory,foil)
    }
 }
}
// Positive z faces forward, tail plane extends downward behind the pivot.
function fins(c,rich){
 const trunk=new Batch(),tail=new Batch()
 body(trunk,c,rich)
 fan(trunk,c,rich,(u,v,h=0)=>{
   const t=.431+.414*u-v*(.033-.119*u)
   const a=point(t,0,-.021)
   a[0]+=h+(.014*cos(12*PI*u)+.037*sin(PI*u))*v
   a[1]+=v*(.054+.172*(1-u)+.021*cos(12*PI*u)+.041*sin(PI*u))
   return a
 },6)
 const arms=[]
 for(let d of pair){
    const fin=new Batch()
    fan(fin,c,rich,(u,v,h=0)=>{
       const y=-.231*v+(.056+.423*v)*(u-.5)+.039*v*sin(PI*u)
       const x=(.254-.069*u+.013*cos(u*10*PI))*v+.019*sin(v*PI)+h
       return [d*x,y,-v*(.231+u*.225+.021*cos(PI*u*10))]
    },5)
    fin.egg(foil,0,0,0,.042,.047,.052,0,rich?12:7)
    const at=[d*.277,-.047,.092]
    if(rich)arms.push({fin,at,d})
    else trunk.add(fin.geo(),WHITE,3,new T.Matrix4().makeTranslation(...at))
    fan(tail,c,rich,(u,v,h=0)=>{
       const p=(1-u)*.389+.226+.056*sin(PI*u*1.976)+.024*cos(tau*7*u)
       const a=sin(v*1.319+.25*u)
       const z=-v*(p+(d>0?.069:.023))+.004*u
       const y=d*(.052*(1-u)+v*(.328*(1-u)**1.37+.04+.113*sin(PI*u))+.062*sin(PI*v))
       return [.042*sin(PI*v)*d+.02*cos(PI*u*14)*v+.064*v*a+h,y,z]
    },7,true)
 }
 const charm=new Batch()
 if(rich){
    turn(charm,0,0,0,[[-.157,.035,umber],[-.132,.047,bamboo],[-.117,.027,foil],[-.082,.031,c.accent],[-.068,.016,gilt],[-.026,.021,foil],[.004,.003,bronze]],9)
    for(let k=0;k<14;k++){
       const a=k*tau/14,x=sin(a),z=cos(a)
       charm.tube(k%3===1?0xffb740:0xd72816,[[x*.029,-.147,z*.029],[x*.043,-.221,z*.041],[x*.059+.018,-.37+.026*sin(3*a),z*.065-.007]],.012,7,4,.007)
    }
 }
 const geo=b=>{
    const g=b.geo()
    g.setAttribute('paperLayer',new T.Uint8BufferAttribute(g.attributes.atlas.array,1))
    g.deleteAttribute('atlas')
    g.deleteAttribute('uv')
    b.release()
    return g
 }
 return [geo(trunk),geo(tail),...arms.map(a=>geo(a.fin)),...(rich?[geo(charm)]:[])]
}
function source(w,dye,rich){
  const cache=w.carpPatterns??=[]
  const id=(rich?0:5)+dye
  if(cache[id])return cache[id]
  const shapes=fins(colors[dye],rich)
  if(rich&&dye!==4&&cache[4]){
     // Only the colours change for a new pigment.
     return cache[id]=shapes.map(g=>({attributes:{color:g.attributes.color}}))
  }
  return cache[id]=shapes
}
function paper(w){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,emissive:0xffebc8,emissiveIntensity:.125,specular:0x38281a,shininess:32})
 m.name='游鳞 · 竹篾与染纸'
 m.customProgramCacheKey=()=> 'silk-tissue-4'
 // Transmitted light is strongest in the unbacked paper. The pigments,
 // opaque bamboo, glass and gilt all move together but catch different light.
 m.onBeforeCompile=s=>{
    s.uniforms.paperFibres={value:w.maps.lace??null}
    s.uniforms.paperClock=w.time
    const vary='varying vec4 paperCoord;\n'
    s.vertexShader=vary+'attribute float paperLayer;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaperCoord=vec4(position,paperLayer);')
    s.fragmentShader=vary+'uniform sampler2D paperFibres;uniform float paperClock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 P=paperCoord.xyz;
       float layer=paperCoord.w;
       float film=step(.5,layer)*(1.-step(3.5,layer));
       float glass=step(3.5,layer);
       float scale=1.-smoothstep(.01,.44,abs(layer-2.));
       float fin=step(2.5,layer)*(1.-glass);
       float nearFold=1.-smoothstep(3.11,11.57,length(vViewPosition));
       vec2 coord=vec2(P.z+P.x*.37,P.y-.371*P.z+.23*P.x);
       vec4 pulp=texture2D(paperFibres,coord*vec2(1.127,2.72));
       vec4 silk=texture2D(paperFibres,coord*vec2(4.66,16.152)+.077*pulp.gr);
       float fibre=(pulp.b-.5)*.82+(silk.g-.5)*.72+(silk.r-.5)*.44;
       float dry=clamp(.927+fibre*.674,.44,1.38);
       float hoop=abs(fract((.56-P.z)*7.2529+.5)-.5);
       float rib=(1.-smoothstep(.002,.077,hoop))*(1.-fin);
       float spall=smoothstep(.48,.692,pulp.r*.69+.36*silk.g);
       float foil=(1.-glass)*(1.-film)*smoothstep(.319,.744,diffuseColor.g);
       diffuseColor.rgb*=mix(1.,dry,nearFold*mix(.284,.864,film))*(1.-.226*film*rib);
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.742,.737,.691)+vec3(.033,.021,.018),.44*nearFold*spall*film);
    `).replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       float candle=.974+.024*sin(paperClock*4.47+P.z*5.)+.021*cos(7.63*paperClock-P.z*4.8);
       float frame=mix(.153,.041,glass);
       float lamp=(1.-.464*scale-.311*fin)*(1.-.594*rib)*(1.034+.179*P.y-.216*abs(P.z));
       float trans=mix(frame*mix(.55,1.,foil),lamp,film);
       float sheen=mix(.882,.498,nearFold)*mix(1.,dry,nearFold*.493);
       totalEmissiveRadiance*=pow(max(diffuseColor.rgb,vec3(.0001)),vec3(.903))*trans*candle*sheen;
    `).replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
       float polish=pow(max(0.,dot(R,normalize(vec3(-.17,.914,.616)))),27.);
       float rim=pow(1.-clamp(dot(V,normal),0.,1.),2.7);
       outgoingLight*=mix(.863,.929,film);
       outgoingLight+=vec3(.174,.237,.28)*(.46*rim+.132*max(0.,R.y))*glass;
       outgoingLight+=vec3(.792,.914,1.)*polish*(.576*glass+.057*film);
       outgoingLight+=vec3(.812,.493,.191)*foil*(.074+.11*rim+.69*polish);
       outgoingLight+=vec3(.024,.018,.009)*nearFold*film*rim;
       #include <opaque_fragment>
    `)
 }
 return m
}
export function showCarp(w,p){
 const root=group(p),paperMat=paper(w),base=source(w,4,true)
 for(let k=0;k<4;k++)source(w,k,true)
 const names=['灯身 · 竹骨贴鳞','摆尾 · 双翎','胸鳍 · 左','胸鳍 · 右','流苏 · 如意结']
 const parts=base.map((g,i)=>{
    const unit=mesh(root,g.clone(),paperMat)
    unit.geometry.parametric=g.parametric
    unit.geometry.partStarts=g.partStarts
    unit.name=names[i]
    return unit
 })
 const [body,tail,left,right,tassel]=parts
 tail.position.set(0,.064,joint)
 left.position.set(-.277,-.047,.092)
 right.position.set(.277,-.047,.092)
 tassel.position.set(0,-.384,.114)
 root.name='千灯铺 · 游鳞'
 const halo=glow(root,w.maps.glow,0xffaf35,0,.09,0,1.441,.274)
 let last=-1,paint=-1,from=null
 const appearance=(k,phase=1e4)=>{
    if(!validDye(k))k=4
    const u=smooth(phase,0,1.324)
    if(last===k&&paint===u)return
    if(k!==last){
       from=parts.map(o=>o.geometry.attributes.color.array.slice())
       last=k
    }
    paint=u
    const dest=source(w,k,true)
    for(let i=0;i<parts.length;i++){
      const {color,position}=parts[i].geometry.attributes
      const A=from[i],B=dest[i].attributes.color.array,C=color.array
      if(u>=1)C.set(B)
      else for(let j=0;j<C.length;j+=3){
         const depth=position.array[j+2]+parts[i].position.z
         const a=1-smooth(.618-depth,2.125*u-.314,2.125*u)
         C[j]=lerp(A[j],B[j],a);C[j+1]=lerp(A[j+1],B[j+1],a);C[j+2]=lerp(A[j+2],B[j+2],a)
      }
      color.needsUpdate=true
    }
    halo.material.color.setHex(colors[k].light)
 }
 function swim(t,energy=.63){
    const phase=3.44*t
    const swing=sin(phase)*energy
    tail.rotation.set(.061*cos(phase*.63),.412*swing,.067*cos(phase))
    left.rotation.y=.243*energy*sin(phase+.761)
    right.rotation.y=-left.rotation.y
    left.rotation.z=-.241*energy*cos(phase)
    right.rotation.z=-left.rotation.z
    tassel.rotation.set(.13+.155*swing,.043*sin(t),-.156*energy*cos(phase*.824))
    const light=w.dark.value
    paperMat.emissiveIntensity=.124+1.227*light+.065*cos(phase*.721)
    halo.material.opacity=.018+.125*light
 }
 return {root,tail,parts,appearance,swim}
}
export function shoalShape(w,dye){
 const [body,tail]=source(w,dye,false)
 return {body,tail,joint,material:paper(w)}
}

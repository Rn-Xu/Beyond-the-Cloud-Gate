import {T,PI,tau,half,sin,cos,abs,clamp,smooth,lerp,vec,col,tint,group,mesh,surface,flat,glow,Batch,WHITE} from './base'
import {glaze} from './carving'
import {starClearance} from './pathclock'
import {pair,wire,gilt,teal,malachite,bronze,jewel,leafRelief} from './craft'
const gold=0xeab866,deep=0x4d2b1f,edge=0xffedb8,pool=0x0b525e,aqua=0x8dfafa,patina=0x328585
const H=4.278,Z=-.73
const pt=(a,r,z=0)=>[sin(a)*r,cos(a)*r,z]

// Roll the two bead borders and the narrow hammered edge into the same
// section as the enamel. This removes eight superimposed tori per hoop.
// The measured crown radii and the positions/counts of the divisions
// remain the same on both meshes.
function rim(b,w,r,n,c){
 const sun=0xf2c174,gilt=0xcd8a43,wear=0x884927,brown=0x784325
 const knots=[
   [.046,.079,c],[.054,.079,wear],[.056,.084,gilt],[.061,.092,sun],
   [.067,.093,edge],[.073,.091,sun],[.079,.085,gilt],[.087,.074,wear],
   [.09,.066,brown],[.09,.051,c],[.095,.047,gilt],[.096,.042,sun],
   [.094,.037,gilt],[.089,.033,wear],[.088,.028,c]
 ]
 const bend=w.compact?[0,1,4,7,9,11,14].map(i=>knots[i]):knots
 const mirror=(sign,x,y)=>(sign?bend.slice().reverse():bend).map(([d,z,c])=>[d*x,z*y,c])
 // Starting at the face, turn over the outer edge, across the back,
 // around the inner edge and back to the face (+Z).
 const section=[...mirror(false,1,1),...mirror(true,1,-1),...mirror(false,-1,-1),...mirror(true,-1,1)]
 const M=section.length
 const g=surface(n,M,(u,v,j,k)=>{
    const [d,z,ink]=section[k%M],a=u*tau
    const brush=.857+.132*cos(a*6)+.082*cos(a*12+.3)+.027*cos(a*17+z*36)
    return [...pt(a,r+d,z),u,v,tint(ink,brush)]
 })
 // Both seams are continuous. Keep their normal field continuous as well.
 const q=g.attributes.normal,a=vec(),f=vec()
 function together(i,j){
    a.fromBufferAttribute(q,i).add(f.fromBufferAttribute(q,j)).normalize()
    q.setXYZ(i,a.x,a.y,a.z);q.setXYZ(j,a.x,a.y,a.z)
 }
 for(let i=0;i<=n;i++)together(i,M*(n+1)+i)
 for(let i=0;i<=M;i++)together(i*(n+1),i*(n+1)+n)
 b.add(g,WHITE)
}

function casting(o,i,w){
 const b=new Batch(),l=new Batch(),r=3.636-i*.532
 const colors=[0x704025,0x146369,0x884c2a,0x10576b]
 const n=i===0?120:i===1?96:i===2?84:72
 const sm=w.compact
 rim(b,w,r,n,colors[i])
 for(let d of [-1,1]){
   for(let j=0;j<n;j+=3){
      const a=(j+1.5)*tau/n
      b.rod(edge,pt(a-.023,r+d*.09),pt(a,r+d*.09),.005,.023,0,4)
      b.rod(edge,pt(a+.023,r+d*.09),pt(a,r+d*.09),.005,.023,0,4)
   }
 }
 // Graduations on both sides of a chamfered bronze band. Long indices carry luminous stones.
 for(let j=0;j<n;j++){
   const a=j*tau/n,major=j%6===0,cardinal=j%12===0
   const width=major?.047:.014,hh=major?.132:j%3===0?.077:.042
   b.box(major?edge:gold,...pt(a,r+.049-hh*.32),width,hh,.173,0,0,0,-a)
   if(major&&!cardinal){
     b.rod(gold,pt(a,r-.109),pt(a,r+.121),.029,.039,0,sm?5:7)
     b.box(deep,...pt(a,r-.002),.105,.105,.216,0,0,0,-a+PI/4)
     for(const d of [-1,1]){
       b.box(edge,...pt(a,r-.002,.11*d),.105,.105,.011,0,0,0,-a+PI/4)
       l.egg(i%2?0xffe598:0x81fcf0,...pt(a,r,.118*d),.031,.034,.021,0,sm?5:7)
     }
   }
   if(cardinal){
     b.rod(0xbf7b37,pt(a,r-.191),pt(a,r+.196),.076,.064,0,8)
     for(const d of [-1,1]){
       b.ring(gold,...pt(a,r,d*.121),.113,.025,0,0,0,sm?14:19,sm?5:6)
       b.egg(pool,...pt(a,r,.108*d),.093,.093,.043,0,sm?7:9)
       l.egg(i%2?0xffdea9:0xa9ffff,...pt(a,r,.144*d),.064,.064,.035,0,sm?7:11)
       b.rod(edge,pt(a,r+.076,.129*d),pt(a,r+.191,.043*d),.023,.003,0,5)
     }
   }
 }
 // Each cardinal bearing is closed by two opposing cloud-shaped shoes.
 for(let j=0;j<n;j+=12){
   const a=j*tau/n
   for(const d of pair)for(const k of pair){
      const map=(u,v,h)=>pt(a+d*(.104+.292*u)/r,r+v,d*0+k*(.089+h))
      leafRelief(b,map,[0,.021],[1,-.016],.041,[gilt,bronze,wire],-.024,sm?5:7,.012)
      b.tube(0xb77f39,[map(0,.032,0),map(.279,.056,0),map(.572,.029,0),map(.631,-.013,0)],.009,sm?4:7,4,.003)
   }
   for(const d of pair){
     const toward=a+PI/n*12
     for(const s of pair)b.rod(gold,pt(a,r+s*.056,.137*d),pt(a,r+s*.175,.022*d),.016,.007,0,5)
     const outer=pt(toward,r,d*.098)
     b.rod(bronze,pt(toward,r,d*.063),outer,.071,.081,0,sm?7:10)
     b.ring(wire,...outer,.076,.008,0,0,0,sm?12:16,4)
     b.egg(teal,...pt(toward,r,d*.107),.064,.064,.022,0,sm?6:8)
   }
 }
 const ring=b.draw(o,glaze(w,4)),markers=l.draw(o,w.pal.light)
 ring.name='Engraved ecliptic '+(i+1)
 markers.name='Star markers '+(i+1)
 // Pilots use the dotted hour scales as a landmark on approach.
 ring.userData.horizonRange=markers.userData.horizonRange=172
}
function pearl(w,p,charge){
 const g=new T.SphereGeometry(.806,w.compact?40:64,w.compact?28:42),pos=g.attributes.position
 const colors=[]
 for(let i=0;i<pos.count;i++){
  const v=pos.getY(i),u=pos.getX(i),q=pos.getZ(i)
  colors.push(...col(0xb55714).lerp(col(0xffe8a4),.53+.2*sin(v*17+2*sin(4*u)+q*4)+.227*v).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const o=mesh(p,g,solarMaterial(w,charge),0,H,Z);o.name='Daystar'
 return o
}
export function solarMaterial(w,charge){
 const m=flat(WHITE,{vertexColors:true})
 m.customProgramCacheKey=()=> 'solarStone'
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{sunClock:w.time,clouds:{value:w.maps.lace},awakening:charge,night:w.dark})
   s.vertexShader='varying vec3 sunP;varying vec3 sunN;varying vec3 viewTo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsunP=position;sunN=normalMatrix*normal;viewTo=-(modelViewMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader=`
    varying vec3 sunP;varying vec3 sunN;varying vec3 viewTo;
    uniform float sunClock,awakening,night;
    uniform sampler2D clouds;
    float curlField(vec3 p){
      vec3 k=pow(abs(normalize(p)),vec3(3.));
      k/=max(.001,k.x+k.y+k.z);
      return k.x*texture2D(clouds,p.yz).r+k.y*texture2D(clouds,p.xz).r+k.z*texture2D(clouds,p.xy).r;
    }
   `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=normalize(sunP);
    vec3 n=normalize(sunN),v=normalize(viewTo);
    float t=sunClock*.124;
    float rim=pow(1.-max(0.,dot(n,v)),2.65);
    float k=curlField(p*.41+vec3(t*.054,0.,0.));
    float m=curlField(p*.896+vec3(-.17*t,.16*k,.23*k));
    vec3 warped=p+.231*vec3(k-m,m-.5,k-.5);
    float stream=curlField(warped*2.15+vec3(.041*t,-.099*t,.03*k));
    float q=p.y*9.7+sin(3.8*p.z+3.8*k)*1.25+7.1*k+.69*sin(7.*p.x+t)-.31*t+.57*stream;
    float band=.5+.5*sin(q+.53*m);
    float arc=pow(max(0.,1.-abs(sin(1.48*q+.37*m))),5.);
    float veins=pow(max(0.,1.-abs(sin(q*2.29+k*2.))),9.);
    float frost=smoothstep(.031,1.,night+.276*awakening);
    vec3 amber=mix(vec3(.374,.085,.017),vec3(1.03,.667,.193),clamp(.058+.27*band+.75*k,0.,1.));
    vec3 sea=mix(vec3(.015,.087,.21),vec3(.083,.871,.88),clamp(.16+.267*band+.6*k,0.,1.));
    vec3 base=mix(amber,sea,frost);
    vec3 fire=mix(vec3(1.,.752,.278),vec3(.37,.866,1.),frost);
    float key=.559+.445*max(0.,dot(n,normalize(vec3(-.32,.6,.79))));
    float spec=pow(max(0.,dot(n,normalize(vec3(-.35,.416,.84)))),83.);
    float firefly=pow(max(0.,1.-abs(sin(q*5.36+stream*6.1))),14.);
    float corona=smoothstep(.713,.893,stream+.14*band);
    vec3 shell=mix(vec3(.308,.071,.013),vec3(.012,.092,.237),frost);
    base=mix(shell,base,.46+.47*smoothstep(.09,.87,stream)+.069*band);
    outgoingLight=base*key+fire*(.073*band+.248*arc+.216*veins+.71*rim+.191*awakening+.171*firefly+.41*corona)+vec3(.826,.84,.741)*spec;
    #include <opaque_fragment>`)
 }
 return m
}
function innerLattice(o,w){
 const sm=w.compact
 const b=new Batch(),l=new Batch()
 for(const r of [.94,1.031,1.228])b.ring(r<1.1?gold:edge,0,0,0,r,r===.94?.015:.009,0,0,0,sm?84:108,sm?4:5)
 for(let j=0;j<12;j++){
   let a=tau*j/12
   for(let d of [-1,1]){
     const pts=Array.from({length:10},(_,k)=>{
       const u=k/9
       return pt(a+d*(.22*(1-u)+.035*sin(tau*u)),.946+.27*u,.09*sin(PI*u))
     })
     b.tube(gold,pts,.013,sm?8:11,sm?4:5,.003)
   }
   b.rod(0xda9e49,pt(a,1.038),pt(a,1.343),.044,.002,0,5)
   l.egg(j%2?edge:aqua,...pt(a,1.23,.016),.036,.042,.031,0,sm?6:8)
 }
 for(let j=0;j<3;j++){
   const a=j*tau/3
   for(const d of pair)b.tube(gilt,[pt(a+d*.122,1.181),pt(a+d*.111,1.243),pt(a+d*.082,1.311)],.016,6,5,.009)
   b.ring(gold,...pt(a,1.354),.103,.014,0,0,0,sm?15:20,sm?4:6)
   l.egg(j===1?aqua:edge,...pt(a,1.354),.061,.061,.061,0,sm?7:10)
 }
 b.draw(o,glaze(w,4)).name='Twelve hours'
 l.draw(o,w.pal.light).name='Inner jewels'
}
function constellation(o,w){
 const sm=w.compact
 const b=new Batch(),l=new Batch()
 for(let d of [-1,1])b.ring(gold,0,0,d*.021,1.622,.011,0,0,0,sm?84:106,sm?4:6)
 for(let j=0;j<28;j++){
   let a=tau*j/28,k=j%7===0
   b.egg(k?deep:patina,...pt(a,1.62),k?.112:.039,k?.112:.039,k?.088:.039,0,sm?7:11)
   if(!k)for(let d of pair){
     b.ring(gilt,...pt(a,1.62,.021*d),.036,.007,0,0,0,sm?8:11,4)
     l.egg(j%3?aqua:edge,...pt(a,1.62,.041*d),.02,.019,.011,0,sm?5:7)
   }
   const az=a+PI/28
   for(let d of pair){
      b.rod(gold,pt(az-.083,1.618),pt(az,1.619+.049*d),.007,.014,0,5)
      b.rod(gold,pt(az+.083,1.618),pt(az,1.619+.049*d),.007,.014,0,5)
   }
   if(k){
     for(let d of [-1,1]){
       b.ring(edge,...pt(a,1.622,.077*d),.071,.011,0,0,0,16,4)
       l.egg(aqua,...pt(a,1.622,.087*d),.054,.054,.018,0,sm?6:8)
     }
   }
 }
 b.draw(o,glaze(w,4)).name='Lunar stations'
 l.draw(o,w.pal.light).name='Four directions'
}
export function armillary(w,s,shrine){
 const {p,b,l}=s,gears=[],charge={value:0}
 for(let i=0;i<6;i++){
   const o=group(p,0,H,Z);gears.push(o)
   if(i<4)casting(o,i,w)
   else if(i===4)constellation(o,w)
   else innerLattice(o,w)
 }
 const sun=pearl(w,p,charge)
 const flame=glow(p,w.maps.glow,0xffb645,0,H,Z,4.345,.395)
 const meridian=glow(p,w.maps.glow,0x79fffb,0,.52,Z,4.11,.415)
 // The outer ring clears the dial at all angles.
 for(const [r,h,k] of [[3.991,.277,.029],[3.639,.28,.014],[2.91,.278,.011],[1.347,.274,.024]])b.ring(gold,0,h,Z,r,k,half,0,0,104,5)
 for(let j=0;j<72;j++){
   const a=tau*j/72,inner=j%6===0
   b.box(inner?edge:gold,3.802*sin(a),.281,Z+3.802*cos(a),inner?.029:.013,.023,inner?.299:.136,0,0,a,0)
   if(inner)l.egg(aqua,3.49*sin(a),.293,Z+3.49*cos(a),.042,.013,.041,0,6)
 }
 const dial=shrine(w,3,p,0,H,Z,0x58f3ff,(node,t,dt,pulse)=>{
   let swept=node.turns
   // Integrate a positive, bell-shaped angular velocity. No instantaneous offset.
   for(const at of node.accents){
     const u=clamp((t-at)/4.762)
     swept+=u*u*u*(10-15*u+6*u*u)
   }
   for(let i=0;i<4;i++){
     const a=t*(.117+i*.052)+swept*(.75+i*.312)
     gears[i].rotation.set(.41*i+a*.33,.31-i*.315+sin(a)*1.09,i%2?a:-a,'YXZ')
   }
   gears[4].rotation.set(.71+.298*cos(.284*t),-.25+.55*sin(.242*t),t*.245+swept*1.87,'YXZ')
   gears[5].rotation.set(-.34+.312*sin(.279*t),.249*sin(.103*t),-.218*t-1.211*swept,'YXZ')
   sun.rotation.set(.119*sin(t*.324),t*.188+swept*.794,.234)
   sun.scale.setScalar(1+.016*sin(t*1.71)+pulse*.076)
   charge.value=pulse
   flame.material.color.setRGB(1-.744*w.dark.value,.532+.297*w.dark.value,.154+.81*w.dark.value)
   flame.material.opacity=.334+.29*pulse;meridian.material.opacity=.266+.51*pulse
 })
 dial.circle.visible=false
 s.solid(0,.36,Z,3.888,7.802,3.888,true,1.312)
 w.blocks.at(-1).walkBerth=.109
 starClearance(w,s,w.blocks.at(-1),dial,gears,sun,flame)
 w.relics.push({at:dial.pos,nodes:gears})
 if(__DEBUG__)w.starProps={gears,sun,dial,charge}
}

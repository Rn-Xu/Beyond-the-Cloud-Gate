import {T,PI,tau,half,sin,cos,abs,clamp,smooth,lerp,vec,col,tint,group,mesh,surface,flat,glow,Batch,WHITE} from './base'
import {glaze} from './carving'
const gold=0xeab866,deep=0x4d2b1f,edge=0xffedb8,pool=0x0b525e,aqua=0x8dfafa,patina=0x328585
const H=4.278,Z=-.73
const pt=(a,r,z=0)=>[sin(a)*r,cos(a)*r,z]

function casting(o,i,w){
 const b=new Batch(),l=new Batch(),r=3.636-i*.532
 const colors=[0x70351b,0x10616b,0x82401d,0x085668]
 const n=i===0?120:i===1?96:i===2?84:72
 const section=[[-.088,-.067],[-.09,-.048],[-.089,-.032],[-.089,.032],[-.09,.048],[-.088,.065],
   [-.074,.084],[-.061,.088],[-.055,.079],[.055,.079],[.061,.088],[.074,.084],[.088,.066],[.09,.048],
   [.089,.032],[.089,-.032],[.09,-.048],[.088,-.066],[.074,-.084],[.061,-.088],[.055,-.079],
   [-.055,-.079],[-.061,-.088],[-.074,-.084],[-.088,-.067]]
 b.add(surface(n,section.length-1,(u,v,j,k)=>{
   const [d,z]=section[k],a=u*tau
   const bronze=abs(d)>.055&&abs(z)>.033
   return [...pt(a,r+d,z),u,v,tint(bronze?gold:colors[i],.743+.255*cos(a*6)+.124*cos(a*12))]
 },true),WHITE)
 for(let d of [-1,1]){
   b.ring(edge,0,0,d*.081,r-.063,.011,0,0,0,n,5)
   b.ring(gold,0,0,d*.081,r+.062,.014,0,0,0,n,5)
   // Two incised borders and a sequence of lozenges on the narrow outer and inner rims.
   for(const side of [-1,1])b.ring(gold,0,0,side*.042,r+d*.089,.006,0,0,0,n,4)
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
   if(major){
     b.rod(gold,pt(a,r-.109),pt(a,r+.121),.029,.039,0,7)
     b.box(deep,...pt(a,r-.002),.105,.105,.216,0,0,0,-a+PI/4)
     for(const d of [-1,1]){
       b.box(edge,...pt(a,r-.002,.11*d),.105,.105,.011,0,0,0,-a+PI/4)
       l.egg(i%2?0xffe598:0x81fcf0,...pt(a,r,.118*d),.031,.034,.021,0,7)
     }
   }
   if(cardinal){
     b.rod(0xbf7b37,pt(a,r-.191),pt(a,r+.196),.076,.064,0,8)
     for(const d of [-1,1]){
       b.ring(gold,...pt(a,r,d*.121),.113,.025,0,0,0,19,6)
       b.egg(pool,...pt(a,r,.108*d),.093,.093,.043,0,9)
       l.egg(i%2?0xffdea9:0xa9ffff,...pt(a,r,.144*d),.064,.064,.035,0,11)
       b.rod(edge,pt(a,r+.076,.129*d),pt(a,r+.191,.043*d),.023,.003,0,5)
     }
   }
 }
 b.draw(o,glaze(w,1)).name='Engraved ecliptic '+(i+1)
 l.draw(o,w.pal.light).name='Star markers '+(i+1)
}
function pearl(w,p,charge){
 const g=new T.SphereGeometry(.806,64,42),pos=g.attributes.position
 const colors=[]
 for(let i=0;i<pos.count;i++){
  const v=pos.getY(i),u=pos.getX(i),q=pos.getZ(i)
  colors.push(...col(0xb55714).lerp(col(0xffe8a4),.53+.2*sin(v*17+2*sin(4*u)+q*4)+.227*v).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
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
    float q=p.y*9.7+sin(3.8*p.z+3.8*k)*1.25+7.1*k+.69*sin(7.*p.x+t)-.31*t;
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
    outgoingLight=base*key+fire*(.124*band+.36*arc+.21*veins+.73*rim+.251*awakening)+vec3(.86,.84,.77)*spec;
    #include <opaque_fragment>`)
 }
 const o=mesh(p,g,m,0,H,Z);o.name='Daystar'
 return o
}
function innerLattice(o,w){
 const b=new Batch(),l=new Batch()
 for(const r of [.94,1.031,1.228])b.ring(r<1.1?gold:edge,0,0,0,r,r===.94?.015:.009,0,0,0,108,5)
 for(let j=0;j<12;j++){
   let a=tau*j/12
   for(let d of [-1,1]){
     const pts=Array.from({length:10},(_,k)=>{
       const u=k/9
       return pt(a+d*(.22*(1-u)+.035*sin(tau*u)),.946+.27*u,.09*sin(PI*u))
     })
     b.tube(gold,pts,.013,11,5,.003)
   }
   b.rod(0xda9e49,pt(a,1.038),pt(a,1.343),.044,.002,0,5)
   l.egg(j%2?edge:aqua,...pt(a,1.23,.016),.036,.042,.031,0,8)
 }
 for(let j=0;j<3;j++){
   const a=j*tau/3
   b.ring(gold,...pt(a,1.405),.103,.014,0,0,0,20,6)
   l.egg(j===1?aqua:edge,...pt(a,1.405),.061,.061,.061,0,10)
 }
 b.draw(o,glaze(w,1)).name='Twelve hours'
 l.draw(o,w.pal.light).name='Inner jewels'
}
function constellation(o,w){
 const b=new Batch(),l=new Batch()
 for(let d of [-1,1])b.ring(gold,0,0,d*.021,1.622,.011,0,0,0,106,6)
 for(let j=0;j<28;j++){
   let a=tau*j/28,k=j%7===0
   b.egg(k?deep:patina,...pt(a,1.62),k?.112:.039,k?.112:.039,k?.088:.039,0,9)
   if(k){
     for(let d of [-1,1]){
       b.ring(edge,...pt(a,1.622,.077*d),.071,.011,0,0,0,16,4)
       l.egg(aqua,...pt(a,1.622,.087*d),.054,.054,.018,0,8)
     }
   }
 }
 b.draw(o,glaze(w,1)).name='Lunar stations'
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
 if(__DEBUG__)w.starProps={gears,sun,dial,charge}
}

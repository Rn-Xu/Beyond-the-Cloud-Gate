import {T,PI,tau,half,abs,sin,cos,pow,min,max,lerp,smooth,tint,col,vec,surface,shader,Batch,WHITE} from './base'
import {sweep,plume,shell,glaze,X,Y} from './carving'
import {pair,gilt,wire,bronze,malachite,teal,leafRelief,flourish,jewel,turn} from './craft'

const cool=0x113c50,steel=0x76b1bd,ice=0x91fff6,amber=0xffca71
export const TIP=5.66
export function shape(u){
 return (.314-.172*u)*pow(1-smooth(u,.75,1),.54)+.00021
}
function ridge(u){
 return (.016+.056*(1-u**3))*Math.sqrt(1-smooth(u,.913,1))+.000047
}
// The shallow central fuller is bordered by a pair of polished lands.
// Each change of grind gets a hard normal. Both sides fit inside the liner.
function rise(x){
 x=abs(x)
 if(x>=.963)return .101*(1-x)/.037
 if(x>=.767)return .101+(.963-x)*1.914
 if(x>=.215)return .476+(.767-x)*.717
 if(x>=.161)return .872+(.215-x)*1.571
 if(x>=.112)return .957+(.161-x)*1.052
 if(x>=.083)return .791+(x-.083)*7.49
 return .791
}
const RIGHT=[.083,.112,.161,.215,.767,.963,1]
import {surfaceBrand} from './blademark'
export function bladeMetal(w){
 return shader({uniforms:{night:w.dark,clock:w.time,dawn:w.maps.dawn,signature:null,sunsteel:0,hotBlank:0,starPatina:new T.Vector4(0,-8,0,0),routeTint:col(0xffc76b),fired:col(0x468b94)},vertexShader:`
  varying vec3 n;varying vec3 vd;varying vec2 v;
  void main(){
    v=uv;
    vec4 point=modelMatrix*vec4(position,1.);
    vd=cameraPosition-point.xyz;
    n=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
    gl_Position=projectionMatrix*viewMatrix*point;
  }`,
  fragmentShader:`
    varying vec3 n;varying vec3 vd;varying vec2 v;
    uniform float clock,night,sunsteel,hotBlank;
    uniform vec3 fired,routeTint;
    uniform vec4 starPatina;
    uniform sampler2D dawn,signature;
    float hash(vec2 p){return fract(sin(dot(p,vec2(14.795,58.927)))*92513.61);}
    void main(){
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(vd);
      vec3 R=reflect(-V,N);
      float x=abs(v.x),z=v.y,d=abs(dot(N,V));
      vec3 env=texture2D(dawn,vec2(fract(.406+atan(R.x,-R.z)*.159),clamp(.432+.21*R.y,.02,.86))).rgb;
      float spark=pow(max(0.,dot(R,normalize(vec3(-.55,.31,-.92)))),41.);
      float streak=pow(max(0.,cos(15.*z+v.x*.61+R.x*3.1-.434*clock)),18.);
      float pulse=pow(max(0.,cos(13.*z-clock*2.17)),21.);
      float texturePhase=151.*x+7.4*sin(z*28.+4.*x)+14.2*cos(z*10.-2.2*x);
      float wave=sin(texturePhase)+.426*cos(2.23*texturePhase)+.45*sin(texturePhase*.71-1.22);
      float brushed=hash(floor(v*vec2(1753.,554.)))-.5;
      float polish=1.-smoothstep(.56,3.3,fwidth(texturePhase));
      vec3 c=mix(vec3(.012,.058,.098),vec3(.061,.194,.257),smoothstep(.21,.71,x));
      c*=.97+.274*v.x+.267*R.y;
      c+=env*(.043+.114*(1.-d))+.024*wave*polish+.023*brushed*polish;
      c+=vec3(.071,.154,.197)*streak+vec3(.43,.29,.126)*spark;
      float line=.632+.051*sin(28.1*z+.54*cos(67.*z));
      float fold=.329+.038*cos(49.*z-19.*x);
      vec3 gold=mix(vec3(.349,.119,.024),vec3(.993,.697,.278),.41+.39*sin(49.*z-1.33*x)+.19*spark);
      float gilt=1.-smoothstep(.003,.01+fwidth(x),min(abs(x-line),abs(x-fold)));
      c=mix(c,gold,gilt*.66*(1.-smoothstep(.839,.89,z)));
      if(x<.226)c=gold*.791+vec3(.141,.089,.051);
      if(x<.16)c=mix(vec3(.031,.096,.14),vec3(.049,.444,.466),.34+streak*.36);
      if(x<.094)c=mix(vec3(.013,.296,.386),vec3(.133,.846,.983),.49+.493*pulse);
      if(x<.019)c=vec3(.504,1.177,1.18);
      if(x>.738)c=vec3(.687,.432,.186)+vec3(.247,.138,.046)*spark;
      if(x>.768)c=mix(vec3(.209,.347,.446),env,.461)+vec3(.18,.204,.196)*(1.-d)+.312*streak;
      if(x>.957)c=vec3(.951,1.091,1.18)+.154*streak;
      c*=mix(vec3(1.),vec3(.402,.636,.878),night);
      c+=vec3(.031,.171,.183)*pulse*(1.-smoothstep(.14,.32,x));
      if(starPatina.x>0.){
         float lane=1.-smoothstep(.075,.182,x);
         float stamp=clamp(starPatina.z,0.,7.);
         float passage=smoothstep(.071,.872,z);
         float light=smoothstep(.036,.106,(stamp+.053)/7.-passage);
         float cut=abs(z-.842*clamp((starPatina.y-3.12)*2.49,0.,1.4));
         float rush=exp(-24.*cut)*smoothstep(2.982,3.316,starPatina.y)*(1.-smoothstep(3.643,3.933,starPatina.y));
         float fly=starPatina.w;
         float bead=exp(-29.*abs(fract(z*9.08+.444)-.5))*(1.-smoothstep(.157,.553,x));
         vec3 bronze=routeTint*(.611+.229*pulse+.393*light)+vec3(.042,.056,.146);
         c=mix(c,bronze,starPatina.x*lane*.872);
         c+=starPatina.x*routeTint*((.548+.753*light)*bead+.423*fly*lane+1.267*rush*(1.-.41*x));
      }
      ${surfaceBrand}
      gl_FragColor=vec4(max(c,vec3(.0)),1.);
      #include <colorspace_fragment>
    }`})
}
export function grind(w,o,b,l,rig){
 if(rig)rig.inlay=[new Batch(),new Batch(),new Batch()]
 const faces=new Batch(),xs=[...RIGHT.map(x=>-x).reverse(),0,...RIGHT]
 for(const side of pair){
   for(let j=0;j<xs.length-1;j++){
     const g=surface(1,71,(q,u)=>{
       const x=xs[j+q]
       return [shape(u)*x,side*rise(x)*ridge(u),-TIP*u,x,u]
     },side<0)
     faces.add(g,WHITE)
   }
   const at=(x,u,h=0)=>[shape(u)*x,side*(rise(x)*ridge(u)+h),-TIP*u]
   const count=w.compact?5:8
   for(let j=0;j<count;j++){
     const u=.146+.674*j/count,L=.694/count
     const body=rig&&u+L>.427&&u<.603?rig.inlay[0]:b
     // A mirrored ruyi inlay follows each facet. Keep the silver wire below
     // the spine, even on the tight curve immediately behind the point.
     for(const d of pair){
       const line=(x,v,k=0)=>at(d*x,u+v*L,k)
       const path=[[.263,.015],[.286,.24],[.465,.412],[.606,.566],[.54,.742],[.382,.731],[.346,.614],[.441,.568],[.486,.636]]
       body.tube(j%3?0xd99841:0xffcf7e,path.map(([x,v])=>line(x,v,.0017)),.0047,12,5,.0017)
       leafRelief(body,(x,v,h)=>line(x,v,.0006+h),[.58,.039],[.667,.379],.059,[wire,bronze,wire],.041,5,.0033)
       leafRelief(body,(x,v,h)=>line(x,v,.001+h),[.305,.429],[.276,.899],.042,[0x48c1b3,malachite,steel],-.021,5,.0028)
     }
   }
   if(rig){
      const frame=rig.inlay[2]
      for(let sign of pair)for(let d of pair){
          const P=(x,y,h=.003)=>at(sign*x,.514+d*y,h)
          const hook=[[.731,0],[.697,.024],[.6,.046],[.471,.058],[.187,.074],[.122,.081],[.139,.087],[.188,.087],[.191,.084],[.16,.083]]
          frame.tube(wire,hook.map(([x,y])=>P(x,y)),.0039,21,5,.0013)
          const vine=[[.72,.018],[.692,.043],[.567,.069],[.329,.083],[.27,.092],[.345,.102]]
          frame.tube(gilt,vine.map(([x,y])=>P(x,y)),.0023,11,5,.0011)
          leafRelief(frame,(x,y,h)=>P(x,y/24,h+.001),[.68,1.2],[.43,2.184],.047,[0x5c9797,malachite,gilt],.006,7,.0038)
      }
   }
   for(let j=0;j<9;j++){
     const u=.137+j*.087
     const z=-TIP*u,r=shape(u)*.093,y=side*(rise(0)*ridge(u)+.005)
     // Pyramidal star rivets have a flush rectangular footprint, unlike
     // deep round gems that would strike the sides of a closed scabbard.
     const [body,studs]=rig&&u>.411&&u<.629?rig.inlay:[b,l]
     body.add(surface(4,1,(q,v,k)=>{
       const x=sin(q*tau)*r*(1-.716*v),h=cos(q*tau)*r*2.13*(1-.713*v)
       return [x,y+side*.006*v,z+h,q,v,k%2?0xffe7a1:0xaa6527]
     }),WHITE)
     studs.box(j%3===0?0xe8ffe9:0xffda7c,0,y+side*.007,z,.012,.002,.021,0,0,PI/4)
   }
 }
 const faceMesh=faces.draw(o,bladeMetal(w));faceMesh.name='霁光 · 叠锻刃'
 return faceMesh
}
// Ribbon-wrapped ray-skin grip. Alternating over-and-under crossings leave a
// line of teal lozenges visible under the indigo braid.
export function handle(b,l){
 const R=z=>.106-.013*(z-.385)
 b.rod(0x0b5b63,[0,0,.278],[0,0,1.52],.109,.09,0,22)
 for(const d of pair){
   for(let j=0;j<2;j++){
     const yaw=j*PI
     const ribbon=surface(4,148,(u,v)=>{
       const z=.395+1.029*v,t=v*5.5*PI
       const a=yaw+d*t+.431*(2*u-1)
       const weave=.00389*d*cos(t*2)
       const r=R(z)+.006+.006*sin(PI*u)+weave
       const c=u===0||u===1?0xb49161:j===1?0x2c3848:0x19293a
       return [r*sin(a),r*cos(a),z,u,v,tint(c,1.016+.156*cos(27*PI*v))]
     })
     b.add(ribbon,WHITE)
   }
 }
 for(let j=0;j<10;j++){
   const z=.44+.096*j
   for(const d of pair)b.egg(j%2?0x8c7341:0xd28c39,0,R(z)*d,z,.014,.007,.021,0,6)
 }
 const rings=[[.335,.161,.078,0x855626],[.376,.172,.036,wire],[.397,.158,.018,bronze],[.413,.143,.023,teal],
   [1.395,.115,.021,gilt],[1.418,.128,.041,bronze],[1.461,.124,.043,malachite],[1.504,.14,.036,wire]]
 for(const [z,r,h,c] of rings)b.rod(c,[0,0,z-h*.5],[0,0,z+h*.5],r,r,0,20)
 shell(b,[[1.494,.118,.105,-.105],[1.548,.163,.137,-.137],[1.612,.178,.136,-.136],
    [1.654,.145,.113,-.113],[1.711,.058,.045,-.045]],(y,u)=>tint(u<.3?gilt:u<.71?teal:wire,.846+abs(y)*.234),32,16)
 b.ring(gilt,0,0,1.567,.161,.018,0,0,0,28,6)
 b.ring(wire,0,0,1.768,.084,.023,half,0,0,26,6)
 for(const side of pair){
   for(let j=0;j<5;j++){
      const a=(j-2)*.54
      b.egg(0x205457,.157*sin(a),.128*cos(a)*side,1.612,.025,.013,.042,0,8)
   }
   l.egg(0x63eeda,0,side*.14,1.614,.029,.012,.03,0,9)
 }
}
export function knot(top,silk){
 for(const d of pair){
   const loop=[[0,0,0],[.028,.012,.041],[.038,-.016,.074],[.004,-.026,.13],[-.042,.021,.191],
     [-.116,.017,.186],[-.108,-.016,.124],[-.033,-.028,.127],[.016,.016,.22],[.08,.031,.253],[.064,.006,.316],[0,0,.346]]
   top.tube(d>0?0xcd391c:0x98301e,loop.map(([x,y,z])=>[x*d,y*d,z]),.0135,37,6,.011)
 }
 top.egg(0x195552,0,0,.251,.052,.059,.073,0,12)
 top.ring(gilt,0,0,.251,.064,.011,0,0,0,20,5)
 top.rod(0x962514,[0,0,.321],[0,0,.506],.031,.023,0,8)
 top.egg(gilt,0,0,.385,.05,.052,.049,0,9)
 top.egg(0x138483,0,0,.441,.044,.044,.038,0,11)
 top.rod(0xd69844,[0,0,.468],[0,0,.506],.056,.062,0,12)
 top.rod(0xffdc8b,[0,0,.506],[0,0,.522],.063,.061,0,12)
 for(let j=0;j<21;j++){
   const a=tau*j/21,r=j%2?.076:.114
   const x=sin(a)*r,y=cos(a)*r*.56
   const tint=j%3===0?0xea5931:j%3===1?0xc43121:0x9e2217
   silk.tube(tint,[[.344*x,.335*y,0],[.689*x,y,.171],[x+.013,y-.021,.409],[x*.94+.026,y-.026,.666+cos(j*4.61)*.072]],.017,9,5,.005)
 }
 for(const d of pair)silk.tube(wire,[[0,d*.022,0],[d*.012,d*.054,.176],[d*.036,d*.034,.464],[d*.053,d*.021,.677]],.003,8,4,.001)
}

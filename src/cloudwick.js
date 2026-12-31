// A small lantern works on one hinge. The shade, ribs and both metal rims
// are advanced with one rigid transform. The loose fibres trail the pendant.
import {T,PI,tau,half,sin,cos,abs,max,min,lerp,vec,surface,group,glow,WOOD,STONE,GLAZE,Batch} from './base'
import {fine,pair,leafRelief} from './craft'
import {framework,shade,bambooHull,lathe,pivot} from './lampbones'
import {suspension} from './lightingarm'
import {litSilk} from './wicksilk'
const dark=0x4f3121,copper=0x985528,polish=0xd4a163,celadon=0x477368
export function wickMaterial(w,instances=true){
 const m=w.pal.arch.clone()
 m.name='竹篾 · 旧铜 · 琉璃'
 m.customProgramCacheKey=()=> 'lacquer-wick-'+instances
 m.onBeforeCompile=s=>{
    w.pal.arch.onBeforeCompile(s)
    if(instances)s.vertexShader=s.vertexShader.replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
    s.vertexShader='attribute float fringe;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        if(fringe>0.){
           float wind=uClock*3.116-fringe*.713;
           transformed.x+=fringe*(.024*sin(wind)+.016*sin(wind*.443));
           transformed.z+=fringe*(.018*cos(1.218*wind)+.011);
        }`)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 lampNormal=normalize((vec4(normal,0.)*viewMatrix).xyz);
       vec3 underGlow=vec3(.171,.066,.013)*(.83+.59*dusk);
       outgoingLight+=underGlow*(.21+.411*diffuseColor.r)*(.81-.44*abs(lampNormal.y));
       #include <opaque_fragment>`)
 }
 return m
}
export function paperMaterial(w,instances=true){
 const m=w.pal.light.clone()
 m.name='绢绸 · 手绘'
 m.customProgramCacheKey=()=> 'silk-paper-'+instances
 m.map=litSilk()
 m.onBeforeCompile=s=>{
    w.pal.light.onBeforeCompile(s)
    if(instances){
       s.vertexShader='attribute float drawing;\n'+s.vertexShader.replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
         .replace('#include <uv_vertex>',`#include <uv_vertex>
         vMapUv.y=1.-(.992-.984*vMapUv.y+drawing)*.25;`)
    }
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       {
       float d=fract(vMapUv.y*4.);
       float sun=pow(max(.0,sin(d*3.14159265)),1.71);
       float flicker=airT*3.481+filmPos.y*2.71+.143*filmPos.z;
       float fire=1.+.024*sin(flicker)+.012*sin(flicker*2.326);
       float reach=1.-smoothstep(4.,31.,distance(cameraPosition,filmPos));
       float fiber=texture2D(vaporLace,vMapUv*vec2(7.66,8.34)).r;
       outgoingLight*=.867+.093*dusk+.072*sun+.148*reach*(fiber-.5);
       outgoingLight*=fire;
       outgoingLight+=vec3(.032,.011,.002)*sun*(.67+dusk);
       }
       #include <opaque_fragment>`)
 }
 return m
}
export function pendant(b,top){
 // Silk-wrapped axial cord with the hook transverse to the lantern's ring.
 b.rod(dark,[0,.466,0],[0,top,0],.0097,.0094,75,8)
 b.ring(copper,0,.467,0,.0236,.0053,0,half,0,14,6)
 b.cyl(copper,0,.511,0,.0176,.067,.0176,73,12)
 b.cyl(0x69301d,0,top-.0363,0,.041,.073,.068,73,10)
 fine(b,f=>{
   for(let y of [.484,.497,.538,top-.063])f.cyl(polish,0,y,0,y>.572?.048:.019,.006,undefined,73,12)
   for(let y=.588;y<top-.127;y+=.069){
      f.cyl(y>.734?copper:dark,0,y,0,.0114,.009,.0113,73,8)
   }
 })
}
export function stoneLamp(b,low){
 // A separate stone shaft, lotus seat and socket. Its top meets the
 // underside of the same collar as the smaller bridge lamps.
 const limestone=0xb2a899,brown=0x75645a
 lathe(b,[[low,.343,brown],[low+.035,.356,limestone],[low+.091,.356,limestone],
     [low+.121,.328,0xc2b297],[low+.135,.269,limestone],[low+.178,.241,brown],
     [low+.194,.214,brown],[low+.202,.202,0xa5917d],[low+.214,.189,limestone],
     [low+.249,.17,brown],[low+.266,.159,limestone],[-.667,.123,0x9d998e],
     [-.623,.154,brown],[-.604,.175,limestone],[-.586,.226,brown],[-.531,.314,limestone],
     [-.501,.319,0xd4bb8a],[-.488,.298,limestone],[-.485,.043,brown]],12,STONE)
 lathe(b,[[-.486,.232,dark],[-.467,.236,copper],[-.46,.256,copper],[-.45,.262,polish],
    [-.436,.254,copper],[-.425,.209,0x274439],[-.395,.194,celadon],[-.386,.151,copper],[-.38312,.079,dark],[-.384,.043,dark]],24)
 b.cyl(celadon,0,-.696,0,.149,.102,.149,GLAZE,12)
 b.cyl(copper,0,low+.263,0,.168,.064,.171,73,12)
 fine(b,f=>{
    for(let d of pair)f.cyl(0xc9a26d,0,-.696+d*.047,0,.151,.012,.152,73,12)
    for(let i=0;i<12;i++){
       f.frame(0,0,0,tau*(i+.5)/12,()=>{
          leafRelief(f,(x,y,z)=>[x,y,.167+1.491*(y+.609)+z],
             [0,-.601],[0,-.519],.041,[0x8d785d,0xc1b595,0xd6c9a6],0,6,.013)
          const u=(low+.343-.822)*.5
          f.egg(0xc3a067,0,-.696,.145,.018,.017,.007,73,7)
          f.egg(0x89816a,0,low+.157,.244,.016,.014,.009,0,7)
       })
    }
 })
}
export function lampPost(b,h,size){
 // The tenon stops below the lamp. No pole, hook or fringe inside the flame.
 const t=h-.38315*size
 b.frame(0,t,0,0,()=>{
   lathe(b,[[-.304,.082,dark],[-.303,.142,0x2d433f],[-.241,.157,celadon],[-.219,.193,polish],
     [-.18,.163,0x824a24],[-.156,.127,0x26443e],[-.127,.112,celadon],[-.067,.117,celadon],
     [-.038,.171,copper],[-.026,.184,copper],[-.017,.184,polish],[-.006,.153,0x795034],[0,.053,dark],[-.001,.036,dark]],16,73)
   fine(b,f=>{
      for(let k=0;k<8;k++)f.frame(0,0,0,tau*(k+.5)/8,()=>{
        leafRelief(f,(s,y,t)=>[s,y,.109+t],
          [0,-.13],[0,-.054],.039,[copper,0xa97235,polish],0,6,.0084)
      })
   })
 })
}
export function hangLight(s,x,y,z,size,hanging,high,bridge=false){
 const {p,w,b}=s,base=s.support?.(x,z,y-.21*size)??y-1.433*size
 if(hanging){
    b.frame(x,y,z,0,()=>pendant(b,(high-y)/size),size)
    suspension(b,x,y,z,high)
 }
 else if(!bridge){
    b.frame(x,y,z,0,()=>stoneLamp(b,(base-y)/size),size)
    b.contact?.(x,base+.003,z,.822*size,.85*size,.679)
 }
 const inside=hanging&&z>-4.716&&Math.abs(x)<7.411
 const design=bridge?0:!hanging?1:inside?(x<0?2:3):x<0?0:1
 const a=bridge?.049+.038*sin(z*1.432):.161*sin(71.12*z+11*x)+PI*.25*((Math.round(x+z*17)+32)%8)
 const m=new T.Matrix4().makeRotationY(a).scale(vec(size,size,size)).setPosition(x,y,z)
 if(b.matrix)m.premultiply(b.matrix)
 const f={x,y,z,p,base,high,hanging,bridge,size,design,m,inside,phase:x*.963+z*.666+y*4.113}
 ;(w.wicks??=[]).push(f)
 if(__DEBUG__&&b.audit)(b.audit.lamps??=[]).push({x,z,low:hanging?y-.864*size:!bridge?base:y-.382*size,
   high:hanging?y+.43*size:y+.728*size,r:(hanging?.269:bridge?.325:.359)*size,hanging})
 if(size>.713&&!bridge){
    const o=glow(p,w.maps.glow,0xff9f40,x,y,z,1.675*size,inside?.114:.147)
    f.glow=o
 }
}

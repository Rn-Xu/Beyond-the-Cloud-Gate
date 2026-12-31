import {T,PI,tau,sin,cos,abs,smooth,tint,col,lit,surface,WHITE} from './base'
import {weld} from './craft'

const gold=0xe5a352,edge=0xffda90,brass=0xab6833,shade=0x563322,seal=0x134044

// Model a casting from the outer foot towards the centre. Every relief is a
// single connected sheet. Collapse the innermost meridian into a true fan,
// so the top of a cabochon has neither a pinhole nor a row of bad normals.
function emboss(batch,sides,rows,at,profile){
 const g=surface(sides,rows,(u,v,i,j)=>{
   const a=i===sides?0:tau*u
   const [r,h,tone,theta=a]=profile(a,j)
   return [...at(r*sin(theta),r*cos(theta),h),u,v,tone]
 },true)
 const start=rows*(sides+1),indices=Array.from(g.index.array.slice(0,-sides*6))
 for(let k=0;k<sides;k++)indices.push(start-sides-1+k,start,start-sides+k)
 g.setIndex(indices)
 g.computeVertexNormals()
 const normal=g.attributes.normal
 for(let i=1;i<=sides;i++)normal.setXYZ(start+i,normal.getX(start),normal.getY(start),normal.getZ(start))
 batch.add(weld(g,sides),WHITE)
}
export function boss(b,onBell,a,y,small){
 const ring=[
  [.070,-.004,shade,0],[.069,.007,brass,0],[.065,.013,gold,0],[.059,.017,edge,0],
  [.055,.011,shade,0],[.050,.021,0x9e6a38,.002],[.046,.038,0xe2a957,.008],
  [.038,.047,brass,.006],[.029,.048,0x6b371a,.002],[.026,.055,gold,0],
  [.021,.057,edge,0],[.019,.052,seal,0],[.014,.061,0x1b938b,0],[0,.064,0x8fdfc3,0]]
 const rt=Math.hypot(...onBell(a,y,0).filter((_,i)=>i!==1))
 emboss(b,small?16:24,ring.length-1,(x,t,h)=>onBell(a+x/rt,y-t,h),(p,j)=>{
    const [r,h,c,rise]=ring[j]
    const fold=cos((small?4:6)*p)
    return [r+rise*.38*fold,h+rise*fold,tint(c,1+rise*49*fold)]
 })
}

// Eight large lotus petals shelter a second, shorter, eight-petal whorl.
// The meridians move from the vein through a polished lip into the next
// petal. There are no parallel trim tubes or overlapping tip polygons.
export function lotusSeal(b,onBell,a,small){
 const y=1.513,side=small?12:20,n=8*side,flowerRows=small?10:16
 const foot=[
  [.271,-.005,shade],[.270,.009,0x653822],[.266,.017,gold],[.261,.019,edge],
  [.257,.013,brass],[.254,.009,shade],[.25,.015,0x884b27],[.246,.031,brass],
  [.242,.038,edge],[.234,.038,gold],[.23,.026,0x9d5b29],[.227,.018,shade],[.222,.014,seal]]
 const jewel=[
  [.069,.043,0x663412],[.067,.052,brass],[.063,.066,gold],[.059,.068,edge],
  [.055,.063,0x7e421c],[.052,.074,brass],[.049,.083,gold],[.045,.085,edge],
  [.042,.078,0x442718],[.041,.074,seal],[.039,.084,0x0e6769],[.036,.092,0x128a86],
  [.031,.099,0x2ca59a],[.024,.105,0x45b6a4],[.013,.109,0x6bc7ac],[0,.11,0x85dbbf]]
 const at=(x,t,h)=>onBell(a+x/.801,y-t,h)
 emboss(b,n,foot.length+flowerRows+jewel.length-1,at,(p,j)=>{
  if(j<foot.length){
     let [r,h,c]=foot[j]
     const cut=cos(32*p)
     if(j===6||j===7||j===8)return [r,h+.0024*cut,tint(c,.933+.186*cut)]
     return [r,h,c]
  }
  j-=foot.length
  if(j>=flowerRows){
    const k=j-flowerRows,[r,h,c]=jewel[k],rib=cos(16*p)
    return k<5?[r,h+.003*rib,tint(c,1+.243*rib)]:[r,h,c]
  }
  const v=(j+.5)/flowerRows,r=.222-.153*v
  const f=p*8/tau,sector=Math.round(f),q=abs(2*(f-sector))
  const cut=.169+.57*sin(PI*v**.876)**.697
  // Keep the edges on the same two meridians as they curve. Uniform
  // sampling here leaves a jagged staircase along the bright metal lip.
  const seam=small?2/3:.6
  const inlay=q<=seam,dist=inlay?q/seam:(1-q)/(1-seam)
  const theta=(sector+.5*Math.sign(f-sector)*(inlay?dist*cut:1-dist*(1-cut)))*tau/8
  const u=inlay?v:smooth(v,.224,.998)
  const high=sin(PI*u)**.74,arch=1-dist**1.5
  const fold=1-smooth(dist,.004,.326)
  const lip=smooth(dist,.591,.82)*(1-smooth(dist,.857,1))
  const bloom=high*(.863*arch+.287*fold+.428*lip)
  let h=.014+.02*v*v+(.048+(inlay?.013:0))*bloom
  const light=inlay?sector%2===0?0x36a09c:0x177679:0xc08746
  const hue=col(seal).lerp(col(light),high*(.493+.507*arch))
  hue.lerp(col(inlay?0xfae0a3:0xffc269),high*(.277*fold+.955*lip))
  return [r,h,hue.multiplyScalar(.76+.396*bloom),theta]
 })
}

// An incised S-scroll rises out of the casting, then dives back into it.
// The outer edges sit just inside the wall, even around the tight curl.
export function castScroll(b,onBell,a,y,d,small){
 const dir=y<1.5?1:-1
 const path=new T.CatmullRomCurve3(
    [[.009,.044],[.043,-.005],[.104,-.044],[.167,-.057],[.25,-.045],[.31,-.009],
     [.317,.042],[.282,.082],[.227,.085],[.198,.059],[.208,.027],[.242,.017],[.259,.034]]
    .map(([x,h])=>new T.Vector3(x*.8,h,0)))
 const len=small?25:38
 b.add(surface(6,len,(u,v)=>{
   const t=path.getPointAt(v),axis=path.getTangentAt(v),q=2*u-1
   const lip=Math.abs(q),ridge=1-lip*lip
   const curve=sin(PI*v)**.59
   const shape=.83*curve+.28*smooth(v,.661,.961)
   const width=(.0028+.015*shape)*q
   const depth=-.005+.032*ridge*shape*(1-smooth(v,.953,1))
   const tint=col(0x844921).lerp(col(0xffca70),ridge**.659)
   return [...onBell(a+d*(t.x-width*axis.y)/.8,y+dir*(t.y+width*axis.x),depth),u,v,tint]
 },d*dir<0),WHITE)
}

// The bearing end is capped by a turned, fluted bronze rosette. The pin's
// axis and the two cheeks remain independent of the swinging casting.
export function pinCap(b,side){
 const row=[
   [.15,.20,shade],[.15,.232,0xa96c32],[.144,.243,edge],[.136,.247,gold],
   [.129,.239,shade],[.126,.23,0x096465],[.116,.232,seal],[.107,.243,brass],
   [.094,.256,gold],[.077,.255,0xa86430],[.061,.252,shade],[.055,.266,edge],
   [.044,.27,gold],[.04,.264,0x105556],[.033,.275,0x2c9393],[0,.281,0x72ccba]]
 emboss(b,48,row.length-1,(x,y,h)=>[x*side,y,h*side],(a,k)=>{
    const [r,h,c]=row[k],v=k>5&&k<11?cos(8*a):0
    return [r,h+.008*v,tint(c,1+.53*v)]
 })
}

const castTexture=`
    vec2 a=bellUv*vec2(8.,1.84);
    vec2 s=vec2(.474,.389);
    vec3 streak=textureGrad(ornament,vec2(.011,.586)+fract(a)*s,dFdx(a)*s,dFdy(a)*s).rgb;
    float copper=dot(streak,vec3(.65,.21,.14));
    float etch=smoothstep(.12,.436,copper);
    float band=1.-smoothstep(.046,.089,abs(bellUv.y-2.561));
    diffuseColor.rgb*=.602+.687*sqrt(copper);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.093,.086),.214*etch);
    diffuseColor.rgb*=1.-.22*pow(abs(sin(25.13274*bellUv.x)),21.);
    diffuseColor.rgb+=vec3(.348,.164,.028)*etch*band;
`
export function bellFinish(w,casting,strike){
 const material=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:casting?34:75,specular:casting?0x493521:0x85532e})
 material.customProgramCacheKey=()=>casting?'bronze-casting':'bell-filigree'
 material.onBeforeCompile=s=>{
   s.uniforms.ornament={value:w.maps.lacquer}
   s.uniforms.oxide={value:w.maps.lace}
   s.uniforms.twilight=w.dark
   s.uniforms.strike=strike
   s.vertexShader='varying vec3 castPos; varying vec2 bellUv;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\ncastPos=position;bellUv=uv;')
   s.fragmentShader=`
    varying vec3 castPos;
    varying vec2 bellUv;
    uniform sampler2D ornament,oxide;
    uniform float twilight;
    uniform vec2 strike;
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     ${casting?castTexture:''}
     // Object coordinates keep the polish attached to the swinging wall.
     vec2 place=vec2(castPos.x+castPos.z*.621,castPos.y+castPos.z*.418);
     vec3 freckles=texture2D(oxide,place*1.137).rgb;
     float polish=clamp(.498+(freckles.r-.482)*.933,0.,1.);
     float scroll=castPos.y*1271.+4.3*freckles.b;
     float cut=sin(scroll)*(1.-smoothstep(.46,2.72,fwidth(scroll)));
     float jade=smoothstep(.014,.119,diffuseColor.g-diffuseColor.r);
     float metal=smoothstep(.043,.296,diffuseColor.r-diffuseColor.g);
     float wear=(1.-jade)*(.917+.183*polish+.046*cut)+jade;
     diffuseColor.rgb*=wear;
     `)
    .replace('#include <opaque_fragment>',`
     vec3 eye=normalize(vViewPosition);
     vec3 R=normalize((vec4(reflect(-eye,normal),0.)*viewMatrix).xyz);
     float fresnel=pow(clamp(1.-abs(dot(eye,normal)),0.,1.),2.47);
     float beam=pow(max(0.,dot(R,normalize(vec3(.396,.646,.626)))),35.);
     float gate=pow(max(0.,dot(R,normalize(vec3(-.731,.318,.717)))),11.);
     float sky=smoothstep(-.11,.67,R.y);
     float rail=exp(-20.*abs(R.y-.167));
     float glint=(beam+gate*.38+rail*.225)*(.58+.682*polish)*(.524+.54*metal+.67*jade);
     vec3 gild=mix(vec3(1.,.664,.253),vec3(.216,.938,.813),jade);
     vec3 lamp=mix(vec3(1.,.809,.562),vec3(.672,.909,1.),jade);
     float rel=${casting?'.51':'1.'};
     outgoingLight*=.669+.143*metal+.042*polish;
     outgoingLight+=diffuseColor.rgb*(.157+.235*sky+.112*polish);
     outgoingLight+=gild*rel*(.024+.101*sky+.144*fresnel)*(.114+metal+jade*.496);
     outgoingLight+=mix(lamp,vec3(.574,.76,1.),twilight*.51)*glint*rel*(.41+.231*jade);
     float pulse=exp(-6.13*abs(abs(castPos.y+1.513)-strike.x));
     outgoingLight+=gild*strike.y*pulse*rel*(.136+.283*metal+.722*jade);
     #include <opaque_fragment>`)
 }
 return material
}

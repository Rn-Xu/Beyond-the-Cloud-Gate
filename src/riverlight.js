import {T,cos,sin,min,max,clamp,floor,ceil,lit,WHITE} from './base'
import {pierMap} from './riversill'

// Contact shading is baked onto the actual lake-bed UVs. A sunken tread
// doesn't get the pebble's shadow, nor do the walls below the open shafts.
function footprints(pond,data){
 const n=pond.compact?384:704,pixels=new Uint8Array(n*n),scale=n/(pond.r*2+.8)
 pixels.fill(255)
 function stamp(x,z,rx,rz,a,power){
    x=x*scale+n*.5;z=(z-pond.center)*scale+n*.5
    rx=rx*scale+.651;rz=rz*scale+.651
    const r=ceil(max(rx,rz)*1.88),s=sin(a),c=cos(a)
    for(let j=max(0,floor(z)-r);j<=min(n-1,floor(z)+r);j++){
       const v=j+.5-z
       for(let i=max(0,floor(x)-r);i<=min(n-1,floor(x)+r);i++){
          const u=i+.5-x,A=(c*u-s*v)/rx,B=(s*u+c*v)/rz
          const d=A*A+B*B
          if(d>3.41)continue
          const k=clamp((d-.664)*.518)
          const dark=1-power*(1-k*k*(3-2*k))
          const index=j*n+i
          pixels[index]=Math.round(max(27,pixels[index]*dark))
       }
    }
 }
 for(let [x,z] of pierMap(pond.id))stamp(x,z,.372,.368,0,.726)
 for(let {x,z,a,rx,rz,h} of data.stones){
    stamp(x,z,rx,rz,a,.671)
    stamp(x+.52*h,z+.34*h,rx*1.143,rz*1.134,a,.347)
 }
 for(let {x,z} of data.tussocks)stamp(x,z,.108,.116,.27,.713)
 const tex=new T.DataTexture(pixels,n,n,T.RedFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
const sand=`
   // World coordinates follow the same 3.01 m / UV as the cut bed.
   // The lower surface of the vault shares UVs but is outside this layer.
   vec2 local=filmPos.xz-lakeOrigin.xy;
   vec2 drift=st*3.01-local;
   if(abs(code-88.)<.21){
      vec2 a=filmPos.xz+vec2(.376,-.861)*filmPos.y;
      vec3 grit=texture2D(vaporLace,a*2.967).rgb;
      vec3 diffusion=texture2D(vaporLace,a*.57).rgb;
      vec3 marble=atlasTex(groundMap,vec2(.5),vec2(.5),a*1.705+grit.g*.014).rgb;
      float line=abs(sin(11.14*a.x+5.19*a.y+.92*diffusion.r+.416*grit.b));
      float calcite=(1.-smoothstep(.001,.06+min(.11,fwidth(line)),line))*.14;
      float encrust=smoothstep(.33,.693,diffusion.g+.271*(grit.r-.45));
      float grain=dot(grit,vec3(.413,.44,.147));
      diffuseColor.rgb*=mix(vec3(1.046,1.,.933),vec3(.731,.894,.783),encrust)*
         (.304+.714*grain+.468*diffusion.b+.463*marble.g+calcite);
   }
   if(abs(code-87.)<.21){
      float strike=texture2D(vaporLace,st*vec2(.328,.712)).r;
      vec3 patina=texture2D(vaporLace,st*vec2(1.,1.727)+.016*strike).rgb;
      float flux=.621*strike+.391*patina.g;
      diffuseColor.rgb*=vec3(1.084,1.,.881)*(.391+.991*flux+.483*(patina.b-.5));
      diffuseColor.rgb+=vec3(.156,.12,.073)*smoothstep(.693,.91,flux);
   }
   if(abs(code-2.)<.25&&dot(drift,drift)<.00006&&filmPos.y>lakeOrigin.z-1.531){
       vec2 uv=(local-vec2(0.,lakeChart.y))*lakeChart.x+.5;
       float contact=texture2D(gravelShade,uv).r;
       vec2 a=vec2(.764*local.x+.644*local.y,-.644*local.x+.764*local.y);
       vec3 silt=texture2D(vaporLace,local*.264).rgb;
       vec3 flecks=texture2D(vaporLace,a*.924).rgb;
       float path=a.x+.033*sin(a.y*3.47)+.193*silt.g;
       float grooves=.5+.5*sin(62.*path+2.1*sin(path*14.219)+.73*silt.b);
       float shell=smoothstep(.642,.798,flecks.g*.74+flecks.r*.26);
       float grit=(flecks.b-.488)*.33+(flecks.r-.5)*.413;
       float azur=smoothstep(.322,.716,silt.g+.388*(silt.r-.48));
       vec3 mud=mix(vec3(.071,.119,.096),vec3(.352,.301,.209),azur);
       mud*=.662+.613*pig.r+.124*grooves+grit;
       diffuseColor.rgb=mix(diffuseColor.rgb,mud,.768)*contact+vec3(.093,.073,.046)*shell*contact;
       pig.rgb=mix(vec3(.442+.052*grit+.019*grooves),pig.rgb,.159);
   }
`
export function paintGravel(w,p,pond,data){
 const m=w.pal.arch.clone(),tex=footprints(pond,data)
 m.name='水庭 · 砂纹'
 m.customProgramCacheKey=()=> 'riverbed-granite'
 m.onBeforeCompile=s=>{
    w.pal.arch.onBeforeCompile(s)
    s.uniforms.gravelShade={value:tex}
    s.uniforms.lakeOrigin={value:new T.Vector3(p.position.x,p.position.z,p.position.y)}
    s.uniforms.lakeChart={value:new T.Vector2(1/(2*pond.r+.8),pond.center)}
    s.fragmentShader='uniform sampler2D gravelShade;uniform vec3 lakeOrigin;uniform vec2 lakeChart;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+sand)
 }
 return m
}

const streams=`
 attribute float atlas;
 uniform float riverTime;
 uniform vec4 stream[7];
 varying float stone;
 varying vec3 dry;
 varying vec2 fibre;
 varying float response;
 // Smooth spatial field with a calm root. An approaching nose depresses
 // the tip and sweeps it aside. Both eyes share the same world-clock field.
 vec3 bendBank(vec3 p,vec2 uv0,float hue){
    float h=uv0.y*uv0.y;
    float phase=fract(hue)*6.83;
    float t=riverTime*1.279+dot(p.xz,vec2(.773,-.628));
    vec2 breeze=vec2(.033*sin(t+1.731*uv0.y)+.023*cos(t*1.331+phase),
                     .023*cos(t*.756+1.07*uv0.y)+.019*sin(t*1.712+phase));
    vec2 slip=vec2(0.);
    float lower=0.;
    for(int j=0;j<7;j++){
       vec4 f=stream[j];
       vec2 delta=p.xz-f.xz;
       float sq=dot(delta,delta);
       float d=j==0?.65:.447;
       float k=1.-smoothstep(.006,d*d,sq);
       if(j>0)k*=1.-smoothstep(.32,.839,abs(f.y-p.y));
       k*=f.w;
       slip+=delta*inversesqrt(sq+.009)*k;
       lower=max(lower,k);
    }
    response=lower*h;
    p.xz+=h*(breeze+slip*.143/sqrt(1.+dot(slip,slip)));
    p.y-=h*(.071*lower+.15*length(breeze));
    return p;
 }
`
const fibres=`
 varying vec3 dry;
 varying float stone;
 varying vec2 fibre;
 varying float response;
 uniform sampler2D sedimentNoise;
 uniform float stillNight;
`
const finish=`
   float seed=fract(stone);
   if(stone<2.){
      // Interrupted mineral bands, fractures and sand inclusions wrap
      // around a stone in local metres. No longitudinal texture seam.
      vec2 q=dry.xz+dry.y*vec2(.713,-.629);
      vec3 cloud=texture2D(sedimentNoise,q*1.39).rgb;
      vec3 grain=texture2D(sedimentNoise,(dry.xy+dry.z*vec2(-.58,.812))*3.41).rgb;
      float drift=1.757*fibre.x+1.593*fibre.y+1.271*seed+.307*cloud.g+.038*grain.r;
      float f=max(.0031,fwidth(drift));
      float cut=abs(fract(drift+.5)-.5);
      float line=(1.-smoothstep(.009,.019+f,cut))*(1.-smoothstep(.043,.117,f));
      float lay=smoothstep(.326,.732,grain.g*.478+cloud.r*.482+grain.b*.194);
      float band=sin(5.83*drift+9.134*cloud.g+2.*grain.r);
      float fleck=smoothstep(.762,.92,grain.g*.725+grain.r*.275);
      float wash=.607+.511*lay+.048*band+.563*(grain.b-.521)+.356*(cloud.g-.5);
      diffuseColor.rgb*=max(.351,wash);
      diffuseColor.rgb+=vec3(.191,.168,.139)*fleck;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.569,.499,.374),line*(.003+.591*smoothstep(.512,.733,seed))*(.189+.671*lay));
      diffuseColor.rgb*=vec3(1.07,1.,.894);
   }else{
      float across=abs(fibre.x-.5)*2.;
      float h=fibre.y;
      float wave=8.3*seed+8.5*h;
      float u=across*(16.641+1.482*sin(h*3.061))+sin(h*12.14+seed)*.14;
      float thread=sin(6.283*u)*(1.-smoothstep(.0,.44,fwidth(u)));
      float rib=1.-smoothstep(.013,.058+fwidth(across),across);
      float edge=smoothstep(.922,.991,across);
      vec3 mote=texture2D(sedimentNoise,fibre*vec2(.124,.596)+vec2(seed,1.-seed)).rgb;
      float pin=smoothstep(.625,.835,mote.b*.69+mote.g*.31);
      diffuseColor.rgb*=.951+.527*(mote.g-.5)+.119*thread+.641*rib-.314*edge-.28*pin;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.553,.247,.077),.327*smoothstep(.85,1.,h)*smoothstep(.434,.73,seed));
      totalEmissiveRadiance+=diffuseColor.rgb*(.206+.227*h+.093*response)*(1.-.79*stillNight);
   }
`
export function driftGlass(w,pond){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:23,specular:0x1b201c})
 const ripples=Array.from({length:7},()=>new T.Vector4(0,0,0,0))
 m.name='荇叶 · 潜流'
 m.customProgramCacheKey=()=> 'bent-vallisneria'
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{riverTime:w.time,stream:{value:ripples},sedimentNoise:{value:w.maps.lace},stillNight:w.dark})
    s.vertexShader=streams+s.vertexShader.replace('#include <begin_vertex>',`
      dry=position;stone=atlas;fibre=uv;response=0.;
      vec3 transformed=position;
      if(atlas>1.99)transformed=bendBank(position,uv,atlas);
    `)
    s.fragmentShader=fibres+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
       .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       if(stone>1.99){
          vec3 g=cross(dFdx(vViewPosition),dFdy(vViewPosition));
          if(dot(g,g)>1e-20)normal=normalize(mix(normal,normalize(g),.214));
       }`)
    w.pal.light.onBeforeCompile(s)
    s.fragmentShader=s.fragmentShader.replace('(.25+.75*shafts)*wet','(.084+.693*shafts)*wet')
       .replace('vec3(.591,.956,.954)','vec3(.761,.924,.781)')
 }
 return {material:m,ripples}
}

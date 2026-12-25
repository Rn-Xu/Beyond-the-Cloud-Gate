import {T,flat,lit,glowMap,vec,WHITE} from './base'
import dawn from '../assets/dawn.png'
import earth from '../assets/earth.png'
import lacquer from '../assets/lacquer.png'
import trees from '../assets/trees.png'
import mist from '../assets/mist.png'

export async function loadMaps(renderer){
 const loader=new T.TextureLoader()
 let maps={glow:glowMap()}
 await Promise.all(Object.entries({earth,lacquer,trees,mist,dawn}).map(async ([k,url])=>{
  const tex=await loader.loadAsync(url);tex.colorSpace=T.SRGBColorSpace
  if(k==='earth'||k==='lacquer')tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  maps[k]=tex
 }))
 return maps
}
const mode={value:0}
let dusk={value:0}
const air=`
#ifdef USE_FOG
 vec3 delta=filmPos-cameraPosition;
 float d=length(delta);
 float towards=clamp(dot(normalize(delta),normalize(vec3(-.458,.086,-.891))),0.,1.);
 float h=1.-smoothstep(-41.,12.,filmPos.y);
 float warm=pow(towards,5.);
 float k=pow(towards,28.);
 vec3 c=gl_FragColor.rgb;
 if(filmLinear>.5)c=sRGBTransferOETF(vec4(clamp(c,vec3(0.),vec3(3.)),1.)).rgb;
 c+=vec3(.026,.024,.046)*(1.-c);
 vec3 fog=mix(vec3(.657,.755,.881),vec3(.99,.838,.814),warm*.74);
 fog=mix(fog,vec3(.122,.235,.425),dusk);
 float f=1.-exp(-.00225*d-.0000094*d*d-h*min(.781,d*.0091));
 c=mix(c,fog,clamp(f,0.,.995));
 c=mix(c,vec3(1.28,1.07,.803),(.312*k+.067*warm)*(1.-dusk)*min(1.,.22+d*.01));
 gl_FragColor.rgb=filmLinear>.5?sRGBTransferEOTF(vec4(clamp(c,vec3(0.),vec3(1.68)),1.)).rgb:c;
#endif
`
function finish(s){
 s.vertexShader='varying vec3 filmPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 filmPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
 s.uniforms.filmLinear=mode;s.uniforms.dusk=dusk
 s.fragmentShader='uniform float filmLinear,dusk;varying vec3 filmPos;\n'+s.fragmentShader.replace('#include <fog_fragment>',air)
}
const common=`
attribute float atlas;
varying float code;
varying vec2 st;
uniform float uClock;
`
const rock=`
varying float code;
varying vec2 st;
uniform sampler2D groundMap;
uniform sampler2D templeMap;
vec4 atlasTex(sampler2D s,vec2 off,vec2 size,vec2 repeatUV) {
 vec2 inner=size-0.009;
 vec2 uv=off+0.0045+inner*fract(repeatUV);
 return textureGrad(s,uv,inner*dFdx(repeatUV),inner*dFdy(repeatUV));
}
`
const rockSample=`
vec4 pig=vec4(1.0);
if(code>.5){
 if(code<4.5){
    vec2 xy=vec2((abs(code-2.)<.5||code>3.5)?.5:0.,code<2.5?.5:0.);
    pig=atlasTex(groundMap,xy,vec2(.5),st);
 }else{
    vec2 xy=vec2((abs(code-6.)<.5||code>7.5)?.5:0.,code<6.5?.562:0.);
    pig=atlasTex(templeMap,xy,vec2(.5,code<6.5?.438:.562),st);
 }
 if(abs(code-2.)<.4){
   vec3 lc=atlasTex(groundMap,vec2(0.,0.),vec2(.5),st*1.81).rgb;
   float green=smoothstep(.61,1.48,vColor.g+(lc.g-.099)*2.7+pig.r*.34);
   diffuseColor.rgb*=mix(pig.rgb*vec3(1.52,1.606,1.831),lc*vec3(2.11,.971,1.06),green);
 }else diffuseColor.rgb*=pig.rgb;
}
`
const green=`
uniform sampler2D plantMap;
varying float code;
varying vec2 st;
`
const greenSample=`
vec2 uv=st;
if(code<9.5)uv=vec2(.002,.503)+st*vec2(.495,.496);
else if(code<10.5)uv=vec2(.502,.595)+st*vec2(.497,.28);
else if(code<11.5)uv=vec2(.001,.113)+st*vec2(.488,.32);
else uv=vec2(.505,.054)+st*vec2(.494,.41);
vec4 leaf=texture2D(plantMap,uv);
if(leaf.a<.36) discard;
diffuseColor.rgb*=leaf.rgb;
`
export function palette(maps,time){
 const arch=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:22,specular:0x171311})
 const light=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 const leaf=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 arch.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{groundMap:{value:maps.earth},templeMap:{value:maps.lacquer},uClock:time})
  s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncode=atlas;st=uv;')
  s.fragmentShader=rock+s.fragmentShader.replace('#include <map_fragment>',rockSample)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(code>0.5 && code<6.5){
      vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition);
      vec3 d1=cross(gy,normal),d2=cross(normal,gx);
      float w=dot(gx,d1);
      float y=dot(pig.rgb,vec3(.31,.52,.17))*(abs(code-2.)<.4?.11:.012);
      vec3 detail=sign(w)*(dFdx(y)*d1+dFdy(y)*d2);
      normal=normalize(normal-detail/max(abs(w),.0001));
    }`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(code>6.5&&code<7.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.12,.69,.32)*(1.+dusk*.54)*smoothstep(.15,.63,pig.r);
    if(code>4.5)totalEmissiveRadiance+=diffuseColor.rgb*.09;`)
  finish(s)
 }
 light.onBeforeCompile=finish
 leaf.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{plantMap:{value:maps.trees},uClock:time})
  s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   code=atlas;st=uv;
   float sway=sin(position.z*1.53+uClock*1.74+position.x*.72+position.y*.63)*.046+sin(position.x*.79+uClock*.89)*.066;
   transformed.x+=uv.y*sway*(atlas<9.5?.42:1.);
   transformed.y+=sway*.18*uv.x;`)
  s.fragmentShader=green+s.fragmentShader.replace('#include <map_fragment>',greenSample)
  finish(s)
 }
 return {arch,leaf,light,mode}
}
export function daylight(world){
 const {scene,renderer}=world
 scene.background=new T.Color(0xffdebd)
 scene.fog=new T.FogExp2(0xe6deea,.00375)
 const sun=new T.DirectionalLight(0xffdeb1,3.45)
 const hemi=new T.HemisphereLight(0xe7eeff,0xb0c2e6,1.65)
 const rim=new T.DirectionalLight(0xffe0c5,1.35)
 rim.position.set(-.67,.44,.63)
 sun.position.set(-182,133,-80);sun.target.position.set(0,4,-50)
 const cam=sun.shadow.camera,rad=135
 Object.assign(cam,{left:-rad,right:rad,top:rad,bottom:-rad,near:14,far:529})
 cam.updateProjectionMatrix()
 sun.shadow.mapSize.set(world.compact?2048:4096,world.compact?2048:4096)
 sun.shadow.normalBias=.049;sun.shadow.bias=-.00014;sun.shadow.intensity=.69
 sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 scene.add(sun,rim,sun.target,hemi);world.sun=sun;world.rim=rim;world.hemi=hemi;dusk=world.dark
}


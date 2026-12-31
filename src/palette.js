import {T,flat,lit,glowMap,vec,WHITE} from './base'
import dawn from '../assets/dawn.png'
import earth from '../assets/earth.png'
import lacquer from '../assets/lacquer.png'
import trees from '../assets/trees.png'
import mist from '../assets/mist.png'
import {latticeOcclusion} from './tracery'
import {glazedMetal} from './glazework'
import {gardenFire,flameSource,flameResponse} from './amberpool'
import plume from '../assets/plume35.png'
import guihua from '../assets/guihua35.png'
import hall from '../assets/rooms34.png'
import {wick,studyField,studyResponse} from './readlight'
import {fourFires,smallFire,galleryField,galleryResponse} from './fourfires'
import {bookSlips,bookColour} from './spineink'
import {celadonSlip} from './riverink'
import {indoorResponse,indoorSampler,indoorData} from './roomlight'
import {cloudMap,cloudRay} from './billow'

export const nightGem={value:new T.Vector4(0,0,0,0)}
export async function loadMaps(renderer){
 const loader=new T.TextureLoader()
 let maps={glow:glowMap()}
 await Promise.all(Object.entries({earth,lacquer,trees,mist,dawn,hall,plume,guihua}).map(async ([k,url])=>{
  const tex=await loader.loadAsync(url);tex.colorSpace=T.SRGBColorSpace
  if(k==='hall'){
    tex.colorSpace=T.NoColorSpace
    tex.flipY=false;tex.generateMipmaps=false;tex.magFilter=tex.minFilter=T.LinearFilter
  }
  if(k==='plume'){
    tex.colorSpace=T.NoColorSpace
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  }
  if(k==='guihua')tex.wrapS=T.RepeatWrapping
  if(k==='earth'||k==='lacquer'||k==='guihua')tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  maps[k]=tex
 }))
 return maps
}
const mode={value:0}
let dusk={value:0},airTime={value:0},atmosphereNoise={value:null}
const air=`
#ifdef USE_FOG
 vec3 delta=filmPos-cameraPosition;
 float d=length(delta);
 float towards=clamp(dot(normalize(delta),normalize(vec3(-.458,.086,-.891))),0.,1.);
 float warm=pow(towards,5.7);
 float k=pow(towards,42.);
 vec3 c=gl_FragColor.rgb;
 if(filmLinear>.5)c=sRGBTransferOETF(vec4(clamp(c,vec3(0.),vec3(3.)),1.)).rgb;
 // A low turbulent bank, a clearer middle layer and a pale far haze.
 // The density is sampled at the rock, so it stays put through a head turn.
 float d2=d*d;
 float height=filmPos.y;
 float valleys=1.-smoothstep(-32.,9.,height);
 float fold=.47,eddy=.5;
 if(d>33. && height<29.){
   vec2 uv=filmPos.xz*vec2(.00361,.00487)+vec2(.00064,-.00037)*airT;
   vec3 lace=texture2D(vaporLace,uv+height*vec2(-.00217,.0062)).rgb;
   vec3 l2=texture2D(vaporLace,uv*2.371+lace.gr*.064+vec2(.16,.42)+height*vec2(.00891,.00271)).rgb;
   fold=mix(.47,lace.r*.679+.321*l2.g,smoothstep(33.,58.,d));
   eddy=mix(.5,l2.r*.394+.606*lace.g,smoothstep(33.,71.,d));
 }
 float skimming=height-18.*(fold-.47)-8.6*(eddy-.5);
 float belt=(1.-smoothstep(-31.,8.,skimming))*smoothstep(12.,84.,d);
 float slices=exp(-abs(skimming-2.2)*.118)*(1.-smoothstep(11.,29.,height))*smoothstep(.23,.689,eddy);
 float ray=(.000989*d+.00001093*d2)*mix(1.,.739,dusk);
 float depth=ray+(.168*valleys+.318*slices)*min(1.,d*.011)+.482*belt*belt;
 vec3 farSky=mix(vec3(.604,.702,.854),vec3(.983,.79,.768),.78*warm);
 farSky=mix(farSky,vec3(.108,.199,.391),dusk);
 vec3 bank=mix(vec3(.741,.813,.932),vec3(.994,.851,.797),warm*.81);
 bank+=vec3(.084,.069,.022)*(eddy-.33)*1.9;
 bank=mix(bank,vec3(.148,.267,.487),dusk);
 vec3 fog=mix(farSky,bank,smoothstep(.057,.849,belt+.44*slices+.271*valleys));
 float f=1.-exp(-depth);
 c+=vec3(.017,.018,.039)*(1.-c);
 c=mix(c,fog,clamp(f,0.,.995));
 float amber=(.167*k+.049*warm)*(1.-dusk)*smoothstep(12.,139.,d);
 c=mix(c,vec3(1.12,.917,.709),amber);
 ${indoorResponse}
 if(nightGem.w>.001&&d<8.){
    vec3 path=nightGem.xyz-filmPos;
    float p2=dot(path,path);
    float gain=nightGem.w*(1.-smoothstep(.0,17.,p2))/(1.+.81*p2);
    c+=max(vec3(.0),vec3(1.21,1.082,.968)-c)*gain*vec3(.692,.436,.188);
 }
 // Absorption, suspended light and refracted sun flecks only along paths in water.
 if(d<43.){
    bool deep=abs(filmPos.x+86.)<4.92&&filmPos.z< -61.5&&filmPos.z> -67.14&&filmPos.y<5.78;
    bool spring=length(filmPos.xz-vec2(-86.,-55.31))<8.16||deep;
    bool stars=length(filmPos.xz-vec2(89.,-30.37))<11.026;
    if(spring||stars){
      float surfaceY=spring?6.109:22.052;
      float bath=surfaceY-filmPos.y;
      float dive=smoothstep(-.12,.13,surfaceY-cameraPosition.y);
      float reef=stars?smoothstep(1.35,4.66,bath):0.;
      if(bath>.0&&bath<(stars?9.64:4.7)){
        vec2 uv=filmPos.xz*1.91+vec2(.31,.18)*bath;
        float t=airT*.753;
        vec2 q=uv+.337*sin(uv.yx*2.69+vec2(t,-t));
        float lace=sin(q.x*4.58+t)+sin(q.y*5.46-t)+cos(dot(q,vec2(2.7,4.31))+t);
        float shafts=exp(-abs(lace)*6.2);
        float wet=smoothstep(.0,.36,bath);
        c=mix(c,c*vec3(.591,.956,.954)+vec3(.014,.062,.089),wet*.813);
        c+=vec3(.167,.313,.234)*(.25+.75*shafts)*wet*(1.-dusk*.76)*(1.-reef*.56);
        if(reef>.0){
           float ray=1.-smoothstep(.78,3.36,length(vec2(abs(filmPos.x-89.)-3.46,filmPos.z+24.71+1.99*reef)));
           c=mix(c,c*vec3(1.09,.92,1.16)*(.68+ray*.21)+vec3(.102,.313,.311)*ray*(.235+shafts),reef);
        }
      }
      bool palaceEye=abs(cameraPosition.x+86.)<4.91&&cameraPosition.z< -61.44&&cameraPosition.z> -67.14;
      if(dive>.0&&cameraPosition.y>surfaceY-(stars?9.089:3.67)&&(palaceEye||length(cameraPosition.xz-(spring?vec2(-86.,-55.31):vec2(89.,-30.37)))<(spring?8.19:11.06))){
        float s=d*clamp((surfaceY-cameraPosition.y)/max(.03,filmPos.y-cameraPosition.y),0.,1.);
        vec3 ambient=mix(vec3(.069,.493,.524),vec3(.072,.213,.361),dusk);
        if(deep){
           ambient=mix(vec3(.026,.241,.306),vec3(.033,.113,.224),dusk);
           c*=vec3(1.234,.98,.966);
        }
        float sea=stars?smoothstep(.44,3.88,surfaceY-cameraPosition.y):0.;
        ambient=mix(ambient,mix(vec3(.031,.262,.356),vec3(.031,.117,.275),dusk),sea);
        c=mix(c*mix(vec3(1.),vec3(.814,1.,.987),dive),ambient,dive*(1.-exp(-s*(deep?.119:mix(.177,.113,sea)))));
      }
    }
 }
 #ifdef LAND_FOG
 vec4 bankLight=bankAlong(cameraPosition,normalize(delta),d,airT,dusk);
 if(bankLight.a>.00005){
    vec3 lin=sRGBTransferEOTF(vec4(max(vec3(0.),c),1.)).rgb;
    vec3 composed=lin*(1.-bankLight.a)+bankLight.rgb;
    // In the linear photography pass we can keep this linear. In XR
    // the framebuffer expects the transfer function exactly once.
    if(filmLinear>.5){gl_FragColor.rgb=clamp(composed,vec3(0.),sRGBTransferEOTF(vec4(1.68)).rgb);}
    else gl_FragColor.rgb=sRGBTransferOETF(vec4(composed,1.)).rgb;
 }else
 #endif
 gl_FragColor.rgb=filmLinear>.5?sRGBTransferEOTF(vec4(clamp(c,vec3(0.),vec3(1.68)),1.)).rgb:c;
#endif
`
function finish(s){
 s.vertexShader='varying vec3 filmPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 filmPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
 s.uniforms.nightGem=nightGem;s.uniforms.filmLinear=mode;s.uniforms.dusk=dusk
 s.uniforms.vaporLace=atmosphereNoise;s.uniforms.airT=airTime;s.uniforms.cloudLobes={value:cloudMap()}
 s.uniforms.roomField=indoorData
 s.fragmentShader=indoorSampler+'uniform vec4 nightGem;uniform float filmLinear,dusk,airT;uniform sampler2D vaporLace;varying vec3 filmPos;\n'+s.fragmentShader.replace('#include <fog_fragment>',air)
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
uniform sampler2D sashRelief;
uniform sampler2D underglaze;
uniform sampler2D bookMarks;
#ifdef RIDGE_MIST
// Adjacent atlas cells are different materials. Reflect each rock panel
// onto itself at the seam and keep the anisotropic footprint continuous.
vec3 ridgeTex(vec2 off,vec2 at){
 vec2 s=1.-2.*fract(.5*at),sense=.491*sign(s);
 return textureGrad(groundMap,off+.0045+.491*(1.-abs(s)),sense*dFdx(at),sense*dFdy(at)).rgb;
}
#endif
vec4 atlasTex(sampler2D s,vec2 off,vec2 size,vec2 repeatUV) {
 vec2 inner=size-0.009;
 vec2 uv=off+0.0045+inner*fract(repeatUV);
 return textureGrad(s,uv,inner*dFdx(repeatUV),inner*dFdy(repeatUV));
}
`
const rockSample=`
vec4 pig=vec4(1.0);
#ifndef RIDGE_MIST
${bookColour}
if(code>82.5&&code<83.5){
   vec2 uv=st*vec2(2.021,1.904);
   vec3 loam=atlasTex(groundMap,vec2(.5),vec2(.5),uv*.824).rgb;
   vec3 mat1=atlasTex(groundMap,vec2(0.),vec2(.5),uv).rgb;
   vec3 matB=atlasTex(groundMap,vec2(0.),vec2(.5),mat2(1.671,1.174,-1.174,1.671)*uv).rgb;
   vec3 clay=atlasTex(groundMap,vec2(.5),vec2(.5),uv*.467+vec2(-.451,.43)).rgb;
   float wear=smoothstep(.194,.538,.85*loam.r+.717*clay.g+.471*matB.b);
   vec3 meadow=(mat1*.717+matB*.483)*vec3(.893,1.027,.971)+vec3(.018,.031,.017);
   vec3 umber=(loam*vec3(.497,.408,.246)+vec3(.036,.029,.021))*(.483+.683*matB.g);
   pig.rgb=mix(meadow,umber,.712*wear);
   diffuseColor.rgb*=pig.rgb;
}
if(code>75.5&&code<76.5){
   vec2 slipUV=vec2(st.x+.25,st.y*5.077);
   vec4 inkWash=texture2D(underglaze,slipUV);
   diffuseColor.rgb=mix(diffuseColor.rgb,inkWash.rgb,inkWash.a*.889);
}
#endif
if(code>.5&&code<13.5){
 if(code>12.5){
   // st.y goes around the branch. Integer periods keep the bark
   // continuous across the joint between the first and last columns.
   vec2 along=st*vec2(1.164,1.);
   vec3 bark=atlasTex(groundMap,vec2(.5,.0),vec2(.5),along).rgb;
   vec3 grit=atlasTex(groundMap,vec2(.5,.5),vec2(.5),along.yx*vec2(2.,.87)).rgb;
   float ash=dot(grit,vec3(.32,.49,.19));
   float scar=sin(along.y*75.39822+3.41*grit.g+2.34*sin(along.x*21.81+4.1*grit.b));
   float broad=smoothstep(.068,.389,ash+.061*scar);
   float fissure=.664+.552*broad+.094*scar;
   vec3 heart=vec3(.185,.217,.229)*ash+vec3(.516,.669,.732)*bark;
   pig=vec4((heart+vec3(.065,.074,.113))*fissure,1.);
 }else if(code<4.5){
    vec2 xy=vec2((abs(code-2.)<.5||code>3.5)?.5:0.,code<2.5?.5:0.);
    if(abs(code-2.)>.4)pig=atlasTex(groundMap,xy,vec2(.5),st);
 }else{
    vec2 xy=vec2((abs(code-6.)<.5||code>7.5)?.5:0.,code<6.5?.562:0.);
    pig=atlasTex(templeMap,xy,vec2(.5,code<6.5?.438:.562),st);
 }
 if(abs(code-2.)<.4){
   // Project cliff grain on all three planes, in metres. Texture density
   // stays constant around a pinnacle and cannot collapse across the crown.
   #ifdef RIDGE_MIST
   // Project through the smoothly varying welded normal. The hard face
   // normal used on dressed masonry draws the triangulation across moss.
   vec3 w=abs((vec4(vNormal,0.)*viewMatrix).xyz);
   #else
   vec3 w=abs(cross(dFdx(filmPos),dFdy(filmPos)));
   #endif
   w=w/max(.000000001,max(w.x,max(w.y,w.z)));
   w*=w; w*=w;
   // Avoid anisotropic reads along projections that are almost tangent
   // to the surface. Derivatives are computed before branching. Fade out
   // the least significant weights continuously and conserve energy.
   w*=smoothstep(vec3(.0035),vec3(.011),w);
   w/=max(.0001,dot(w,vec3(1.)));
   #ifdef GARDEN_STONE
   vec3 pos=filmPos*vec3(.599,.472,.621);
   #else
   vec3 pos=filmPos*vec3(.128,.082,.128);
   #endif
   vec2 mapRock=vec2(.5);
   vec2 mapMoss=vec2(.0);
   vec3 dx=.491*dFdx(pos),dy=.491*dFdy(pos);
   #ifdef RIDGE_MIST
   vec3 fold=1.-2.*fract(.5*pos),rockUV=.5045+.491*(1.-abs(fold));
   dx*=sign(fold);dy*=sign(fold);
   #else
   vec3 rockUV=.5045+.491*fract(pos);
   #endif
   pig=vec4(0.);
   if(w.x>0.)pig+=w.x*textureGrad(groundMap,rockUV.zy,dx.zy,dy.zy);
   if(w.y>0.)pig+=w.y*textureGrad(groundMap,rockUV.xz,dx.xz,dy.xz);
   if(w.z>0.)pig+=w.z*textureGrad(groundMap,rockUV.xy,dx.xy,dy.xy);
   vec2 mossUV=filmPos.xz*.209+filmPos.y*vec2(.079,.125);
   #ifdef RIDGE_MIST
   vec3 lc=ridgeTex(mapMoss,mossUV);
   #else
   vec3 lc=atlasTex(groundMap,mapMoss,mapRock,mossUV).rgb;
   #endif
   float green=smoothstep(.678,1.47,vColor.g+(lc.g-.097)*2.46+pig.r*.29);
   #ifdef GARDEN_STONE
     vec3 quartz=filmPos*vec3(2.19,1.692,2.237),sod=filmPos*.802;
     vec3 fineRock=atlasTex(groundMap,mapRock,mapRock,quartz.yz).rgb*w.x+
       atlasTex(groundMap,mapRock,mapRock,quartz.xz).rgb*w.y+
       atlasTex(groundMap,mapRock,mapRock,quartz.xy).rgb*w.z;
     vec3 turf=atlasTex(groundMap,mapMoss,mapRock,sod.yz).rgb*w.x+
       atlasTex(groundMap,mapMoss,mapRock,sod.xz).rgb*w.y+
       atlasTex(groundMap,mapMoss,mapRock,sod.xy).rgb*w.z;
     float scar=dot(fineRock,vec3(.34,.52,.14))-.227;
     float spine=dot(filmPos,vec3(4.134,12.547,3.863))+2.42*pig.r+1.1*scar;
     float vein=1.-smoothstep(.0002,max(.041,fwidth(spine)),abs(cos(spine)));
     float tufa=smoothstep(.164,.784,st.x+.993*(turf.g-.109)+.941*scar-.148*(1.-w.y));
     float stain=sin(2.317*spine+3.73*scar);
     float split=1.-smoothstep(.016,max(.071,fwidth(stain)),abs(stain));
     float granule=smoothstep(-.176,.272,scar);
     vec3 baseStone=diffuseColor.rgb*(vec3(.312,.321,.364)+pig.rgb*vec3(1.141,1.153,1.223)+.367*scar);
     baseStone*=vec3(.947,.953,.927)*(.846+.338*granule)*(1.-.296*split*smoothstep(.391,.797,granule));
     baseStone+=vec3(.077,.067,.047)*vein*st.y*(1.-tufa);
     vec3 velvet=(turf*vec3(1.781,1.554,.912)+vec3(.052,.063,.027))*st.y;
     diffuseColor.rgb=mix(baseStone,velvet,tufa*.922);
     green=tufa;lc=turf;pig.rgb=.521*pig.rgb+.479*fineRock;
   #elif defined(RIDGE_MIST)
     // Taper the mineral streaks along vertical cleavage. Only ledges
     // support a dense bed of lichen. Darker rock shows through the veins.
     vec3 rough=texture2D(vaporLace,filmPos.xz*.026+filmPos.y*vec2(.0038,-.0027)).rgb;
     float vein=sin(dot(filmPos,vec3(.394,.18,.557))+.712*rough.g);
     float strata=smoothstep(.247,.73,rough.r*.621+.22*vein+.163+pig.r*.593);
     float ledge=smoothstep(.045,.59,w.y+.277*lc.r+.137*rough.g);
     green*=.166+.834*ledge;
     green*=smoothstep(.145,.721,rough.g*.67+rough.r*.583);
     vec3 granite=pig.rgb*vec3(1.712,1.726,1.849);
     float tone=1.+.292*(strata-.5)+.179*(rough.b-.49);
     vec3 copper=mix(vec3(.816,.902,1.116),vec3(1.139,1.026,.878),strata);
     vec3 stone=granite*vec3(diffuseColor.r,.498*(diffuseColor.r+diffuseColor.b),diffuseColor.b)*tone*copper;
     vec3 soil=lc*vec3(.729,.764,.598)*(.586+.392*strata);
     // On foot the 8 m strata give way to fine talc, quartz and the
     // broken edge of lichen. Follow the dominant stone projection.
     float hood=dot(filmPos-cameraPosition,filmPos-cameraPosition);
     if(hood<331.24){
       vec2 plane=filmPos.xz+filmPos.y*vec2(.516,-.728);
       vec2 facet=mat2(1.617,-.913,.913,1.617)*plane;
       vec3 fleck=ridgeTex(mapRock,facet*.73).rgb;
       vec3 cell=ridgeTex(mapMoss,facet.yx*1.463+.026*fleck.rg).rgb;
       float amount=1.-smoothstep(6.76,331.24,hood);
       float seams=dot(plane,vec2(12.81,-3.346))+5.317*pig.g+2.051*fleck.g;
       float quartz=1.-smoothstep(.013,max(.11,fwidth(seams)),abs(sin(seams)));
       float grit=dot(fleck,vec3(.24,.53,.23))-.236;
       float wear=clamp(.163+.491*cell.g+.371*lc.g-.419*grit,0.,1.);
       float stain=smoothstep(.119,.653,wear+.371*green-.348*pig.r);
       vec3 bare=stone*(.927+.862*grit)+vec3(.039,.034,.027)*quartz;
       vec3 moss=soil*vec3(.315,.191,.237)+cell*vec3(.592,.501,.461)+vec3(.033,.036,.027);
       moss=mix(moss,moss*vec3(1.136,.813,.681),.672*wear);
       moss+=.115*grit;
       stone=mix(stone,bare,amount);
       soil=mix(soil,moss*(.943+.681*grit),amount);
       green=mix(green,(.136+.829*stain)*green,amount);
       pig.rgb=mix(pig.rgb,.632*pig.rgb+.368*fleck,amount);
       lc=mix(lc,.226*lc+.774*cell,amount);
     }
     diffuseColor.rgb=mix(stone,soil,green);
   #else
     diffuseColor.rgb*=mix(pig.rgb*vec3(1.56,1.648,1.842),lc*vec3(2.09,.968,1.26),green);
   #endif
   pig.rgb=mix(pig.rgb,lc,.62*green);
 }else diffuseColor.rgb*=pig.rgb;
}
`
const green=`
uniform sampler2D plantMap;
varying float leafAspect;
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
float distanceToEyes=length(filmPos-cameraPosition);
float tintWeight=1.;
if(abs(code-11.)<.46){
   // Fade the edge-on part of the bent patch before it becomes a line.
   float cover=smoothstep(.172,.525,abs(leafAspect))*smoothstep(.341,.996,distanceToEyes);
   leaf.a*=cover;
   tintWeight=.834+.251*cover+.069*st.y;
}
if(leaf.a*smoothstep(.22,.76,distanceToEyes)<.36) discard;
diffuseColor.rgb*=leaf.rgb*tintWeight;
`
export function palette(maps,time){
 const arch=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:22,specular:0x171311})
 const light=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 const leaf=flat(WHITE,{side:T.DoubleSide,vertexColors:true})
 arch.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{groundMap:{value:maps.earth},templeMap:{value:maps.lacquer},sashRelief:latticeOcclusion,underglaze:{value:celadonSlip()},bookMarks:{value:bookSlips()},uClock:time})
  s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncode=atlas;st=uv;')
  s.uniforms.gardenFire=gardenFire
  s.uniforms.silkFire=wick
  s.uniforms.fourFires=fourFires
  s.uniforms.smallFire=smallFire
  s.fragmentShader=galleryField+studyField+flameSource+rock+s.fragmentShader.replace('#include <map_fragment>',rockSample)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if((code>0.5 && code<6.5)||(code>12.5&&code<13.5)||(code>82.5&&code<83.5)){
      vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition);
      vec3 d1=cross(gy,normal),d2=cross(normal,gx);
      float w=dot(gx,d1);
      #ifdef GARDEN_STONE
      float y=dot(pig.rgb,vec3(.31,.52,.17))*.023;
      #else
      float y=dot(pig.rgb,vec3(.31,.52,.17))*(abs(code-2.)<.4?.11:code>82.5?.017:code>12.5?.046:.012);
      #endif
      vec3 detail=sign(w)*(dFdx(y)*d1+dFdy(y)*d2);
      normal=normalize(normal-detail/max(abs(w),.0001));
    }`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(code>6.5&&code<7.5){
       // Rice paper behind the great bell is backed with a second screen.
       float paper=1.-smoothstep(9.7,11.72,length(filmPos.xz-vec2(32.,-91.)));
       float estate=1.-smoothstep(11.74,14.16,length(filmPos.xz-vec2(.0,40.)));
       paper=max(paper,estate*.628);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.607,.513,.49),paper);
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(.886,.529,.285)*(1.+dusk*.45)*(1.-.376*paper)*smoothstep(.15,.63,pig.r);
    }
    if(code>4.5&&code<12.5)totalEmissiveRadiance+=diffuseColor.rgb*.09;`)
   .replace('#include <opaque_fragment>',glazedMetal.replace('#include <opaque_fragment>',flameResponse+'\n'+studyResponse+'\n'+galleryResponse+'\n#include <opaque_fragment>'))
  finish(s)
  // The lower tips of the floating islands share the same ray segment as
  // the mountains. bankAlong exits immediately above the upper cloud deck.
  s.fragmentShader='#define LAND_FOG\n'+cloudRay+s.fragmentShader
 }
 // Give the exposed ridges of the distant peaks warm uplight.
 const highland=arch.clone(),rootShade={value:null}
 highland.customProgramCacheKey=()=> 'windward-ridge'
 highland.onBeforeCompile=s=>{
    arch.onBeforeCompile(s)
    s.uniforms.rootShade=rootShade
    s.fragmentShader='#define RIDGE_MIST\nuniform sampler2D rootShade;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(abs(code-2.)<.5){
         vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
         float lit=max(0.,dot(N,normalize(vec3(-.53,.318,-.796))));
         float haze=smoothstep(.04,.931,N.y);
         vec3 glint=vec3(.194,.129,.067)*pow(lit,3.882)*(.527+.41*haze);
         outgoingLight*=.919+.102*lit;
         outgoingLight+=mix(glint,vec3(.028,.047,.117)*lit,dusk);
         // Negative UVs on a primary summit encode its root tile. The
         // large stride keeps the local coordinates affine on every face.
         if(st.x< -16.&&st.y< -16.&&N.y>0.){
            vec2 packedUV=-st-32.,cell=floor(packedUV/32.+.5),at=packedUV-32.*cell;
            if(max(abs(at.x),abs(at.y))<.493){
               float shade=textureLod(rootShade,(cell+at+.5)*.25,clamp(log2(max(1.,distance(filmPos,cameraPosition)*.137)),0.,3.66)).r;
               outgoingLight*=1.-.881*shade*smoothstep(.15,.59,N.y);
            }
         }
         // The wind-scoured saddle. A worn trail connects the end of
         // the bridge and the watch point. Roots shade the granite bed.
         vec3 q=filmPos-vec3(118.,12.,35.);
         if(q.y>-1.68 && dot(q.xz,q.xz)<52.){
            float foot=smoothstep(-1.671,-.413,q.y)*smoothstep(.37,.872,N.y);
            vec3 smudge=texture2D(vaporLace,q.xz*.143).rgb;
            vec3 grain=atlasTex(groundMap,vec2(.5),vec2(.5),q.xz*.684).rgb;
            float track=length(vec2(.246*(q.x+.712),q.z+.776+.143*sin(q.x*2.16)));
            float lane=1.-smoothstep(.403,1.297,track+.353*(smudge.g-.51)+.377*(grain.g-.194));
            vec2 home=q.xz-vec2(.68,1.664);
            float shadow=1.-smoothstep(.244,1.682,length(home));
            float leaf=1.-smoothstep(.602,2.931,length(home+vec2(.232,.721)));
            vec3 ground=outgoingLight*vec3(1.08,.837,.719);
            vec3 sand=vec3(.216,.154,.098)*(.71+1.443*grain.r+.561*smudge.g)*(.723+.27*lit-.453*dusk);
            vec3 worn=mix(ground,sand,lane*.828);
            float shade=(1.-.722*shadow)*(1.-.274*leaf*smoothstep(.197,.644,smudge.r));
            outgoingLight=mix(outgoingLight,worn*shade,foot);
         }
      }
      #include <opaque_fragment>`)
 }
 light.onBeforeCompile=finish
 leaf.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{plantMap:{value:maps.trees},uClock:time})
  s.vertexShader='varying float leafAspect;\n'+common+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   code=atlas;st=uv;
   leafAspect=dot(normalize((modelViewMatrix*vec4(transformed,1.)).xyz),normalize(normalMatrix*normal));
   float sway=sin(position.z*1.53+uClock*1.74+position.x*.72+position.y*.63)*.046+sin(position.x*.79+uClock*.89)*.066;
   if(abs(code-11.)<.46)sway*=.419;
   transformed.x+=uv.y*sway*(atlas<9.5?.42:1.);
   transformed.y+=sway*.18*uv.x;`)
  s.fragmentShader=green+s.fragmentShader.replace('#include <map_fragment>',greenSample)
  finish(s)
 }
 // Needles must disappear into the same cloud as the ledges that hold
 // them, including when the spectator looks up from beneath a terrace.
 const mountainPine=leaf.clone()
 mountainPine.customProgramCacheKey=()=> 'pines-on-ledge'
 mountainPine.onBeforeCompile=s=>{
   leaf.onBeforeCompile(s)
   s.fragmentShader='#define LAND_FOG\n'+cloudRay+s.fragmentShader
 }
 const sculpt=arch.clone(),sculptRange={value:63}
 sculpt.customProgramCacheKey=()=> 'court-carvings'
 sculpt.onBeforeCompile=s=>{
   arch.onBeforeCompile(s)
   s.uniforms.sculptRange=sculptRange
   s.fragmentShader='uniform float sculptRange;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float farWeight=smoothstep(sculptRange*.746,sculptRange,distance(cameraPosition,filmPos));
    if(farWeight>0.){
       float perforate=fract(52.98289*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583715))));
       if(perforate<farWeight)discard;
    }`)
 }
 return {arch,leaf,light,mode,sculpt,sculptRange,highland,mountainPine,rootShade}
}
export function daylight(world){
 const {scene,renderer}=world
 indoorData.value=world.maps.hall
 atmosphereNoise.value=world.maps.lace;airTime=world.time
 scene.background=new T.Color(0xffdebd)
 scene.fog=new T.FogExp2(0xe6deea,.00309)
 const sun=new T.DirectionalLight(0xffdeb1,3.45)
 const hemi=new T.HemisphereLight(0xe7eeff,0xb0c2e6,1.65)
 const rim=new T.DirectionalLight(0xffe0c5,1.35)
 rim.position.set(.421,.337,.793)
 sun.position.set(-156,143,-153);sun.target.position.set(0,4,-50)
 const cam=sun.shadow.camera,rad=135
 Object.assign(cam,{left:-rad,right:rad,top:rad,bottom:-rad,near:14,far:529})
 cam.updateProjectionMatrix()
 sun.shadow.mapSize.set(world.compact?2048:4096,world.compact?2048:4096)
 sun.shadow.normalBias=.049;sun.shadow.bias=-.00014;sun.shadow.intensity=.718
 sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 scene.add(sun,rim,sun.target,hemi);world.sun=sun;world.rim=rim;world.hemi=hemi;dusk=world.dark
}


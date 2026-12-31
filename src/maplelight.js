// Local lighting is attached to just this island's batches. The point
// sources correspond to the physical ceiling lamps and the two tea stoves.
// The three wooden screens and the wall of the tree occlude the glow.
import {dressLantern} from './pearshade'
import {hollow,linden} from './valleystone'
import {groundTone} from './earthtone'
import {basinLight,basinTone} from './patinawash'
import {keeperPage} from './keeperink'
import {landing} from './heartwood'
const home='vec3('+(hollow.x+linden.x).toFixed(3)+','+hollow.y.toFixed(3)+','+(hollow.z+linden.z).toFixed(3)+')'
const light=`
float wickLight(vec3 q,vec3 n,float r) {
 float res=dot(q,q);
 float cosine=max(0.,dot(n,q)*inversesqrt(res+.0001));
 return (.254+.746*cosine)/(r+res);
}
`
const textiles=`
#include <color_fragment>
if (code>14.5 && code<16.5){
   // Irregular warp and weft. Each spatial frequency is filtered before
   // it reaches the size of one pixel in either eye.
   vec2 yarn=st*vec2(684.12,621.83);
   vec2 g=sin(yarn+sin(st.yx*63.14)*.36)*(1.-smoothstep(vec2(.87),vec2(3.14),fwidth(yarn)));
   float thread=.91+.078*(g.x+g.y)+.137*g.x*g.y;
   vec2 cell=(fract(st*4.)-.5)*2.;
   float tile=length(vec2(cell.x+.14*cell.y,cell.y));
   float weave=abs(cell.x)+abs(cell.y);
   float vine=length(vec2(abs(cell.x)-.393,abs(cell.y)-.393));
   float silk=(1.-smoothstep(.018,.046,abs(tile-.76)))+.44*(1.-smoothstep(.041,.082,abs(weave-.961)));
   silk+=.743*(1.-smoothstep(.04,.082,abs(vine-.312)));
   silk*=1.-smoothstep(.006,.028,fwidth(st.x));
   if(code>15.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.829,.43,.127),clamp(silk*.24,0.,.55));
   diffuseColor.rgb*=thread;
}
if (code>16.5&&code<18.5) {
    vec2 inkUV=code>17.5?st:vec2(st.x*.968,1.-.579*(1.-st.y));
    diffuseColor.rgb*=texture2D(journalInk,inkUV).rgb;
}
`
const inside=`
{
 vec3 P=filmPos-`+home+`;
 vec3 Q=vec3(P.x,P.y-`+landing+`,P.z);
 float r2=dot(P.xz,P.xz);
 if(r2<33.&&P.y>-.49&&P.y<11.47){
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    float strength=1.+.037*sin(airT*3.782+P.x*.94)+.028*cos(airT*4.338);
    float fade=smoothstep(-.41,.19,P.y)*(1.-smoothstep(10.319,11.32,P.y))*(1.-smoothstep(14.73,32.61,r2));
    float glow=0.;
    float loft=smoothstep(-.211,.081,Q.y);
    vec3 direct=vec3(0.);
    vec3 pigment=diffuseColor.rgb;
    if(code>16.5&&code<18.5) {
       outgoingLight*=code>17.5?.847:.914;
       pigment*=code>17.5?.562:.793;
    }
    if(Q.y>=-.225){
       float walls=1.-smoothstep(3.21,3.425,max(max(abs(Q.x),abs(Q.z)),.707*(abs(Q.x)+abs(Q.z))));
       float light=wickLight(vec3(0.,2.777,0.)-Q,N,.79)*2.683
                   +wickLight(vec3(-2.151,1.307,-1.071)-Q,N,.346)*.451
                   +wickLight(vec3(2.378,.833,.54)-Q,N,.317)*.374;
       vec3 screen=vec3(abs(Q.x)-1.474,Q.y-2.538,Q.z-3.605);
       glow+=((.146+light)*walls+1.373*wickLight(-screen,vec3(Q.x<0.?-N.x:N.x,N.yz),.693)*smoothstep(2.193,3.456,Q.z))*loft;
       // The sun is in the north-west. A low elliptical blade of light
       // is admitted through the round rear window, not the adjacent wall.
       vec3 dir=normalize(vec3(-.457,.084,-.89));
       float d=(-3.164-Q.z)/dir.z;
       vec2 v=(Q+d*dir).xy-vec2(0.,1.698);
       float focus=1.-smoothstep(.624,.887,length(v));
       float window=1.-smoothstep(.933,1.76,length(v));
       direct+=vec3(1.21,.762,.386)*(.254+max(0.,dot(N,dir))*.93)*(.62*focus+.24*window)*(1.-dusk)*walls*loft;
       direct+=vec3(.204,.246,.271)*(.377+.5*dusk)*walls*loft*(.16+.76*max(0.,N.y));
    }
    if(Q.y<.098){
       float open=1.-smoothstep(1.327,1.86,abs(P.x));
       float walls=1.-smoothstep(8.28,10.182,r2);
       float door=smoothstep(-1.318,2.852,P.z)*open;
       float light=wickLight(vec3(0.,3.136,0.)-P,N,1.016)*3.184
                +wickLight(vec3(2.127,1.871,-.753)-P,N,.274)*1.388
                +wickLight(vec3(-1.461,1.689,.839)-P,N,.426)*.837;
       glow+=(1.-loft)*(light+.131)*max(walls,.63*open*(1.-smoothstep(2.586,3.81,abs(P.z))));
       vec3 side=vec3(abs(P.x)-2.138,P.y-2.89,P.z-3.024);
       glow+=1.54*wickLight(-side,vec3(P.x<0.?-N.x:N.x,N.yz),.67)*smoothstep(2.42,3.05,P.z);
       direct+=vec3(.258,.294,.327)*(.46+.54*max(0.,N.y))*(.47+.53*(1.-dusk))*door*(1.-loft);
       outgoingLight*=1.-.218*walls*(1.-loft)*(1.-door);
    }
    vec3 tungsten=mix(vec3(1.,.502,.206),vec3(1.,.424,.127),dusk);
    vec3 radiance=(.591+.486*dusk)*strength*glow*tungsten;
    // The solid rims face away from the wick. Their soft reflection of the
    // arched opening should read differently from backlit paper and silk.
    if(r2<.083&&P.y>2.259&&P.y<3.987){
       vec3 eyeRay=normalize(cameraPosition-filmPos);
       vec3 V=reflect(-eyeRay,N);
       float doorLine=pow(max(dot(V,normalize(vec3(-.314,-.51,.89))),.0),19.);
       float fill=clamp(.46+.56*N.z-.18*N.y,.0,1.);
       float glaze=1.-step(.48,abs(code-14.));
       outgoingLight*=.697+.164*fill;
       outgoingLight+=vec3(.087,.13,.179)*doorLine*(.3+glaze)*(.98-.68*dusk);
       radiance*=mix(.762,.287,glaze);
       direct*=.741;
    }
    outgoingLight+=fade*(pigment+.042)*(direct+radiance);
 }
}
#include <opaque_fragment>
`
export function treeLight(s){
 dressLantern(s)
 const {w,p}=s
 const index=new Map(),book=keeperPage()
 for(let [name,mat] of [['chamber',w.pal.arch],['fretwork',w.pal.sculpt],['maple',w.heartwood]]){
    const shaded=mat.clone()
    shaded.customProgramCacheKey=()=>'stagwood-'+name
    shaded.onBeforeCompile=q=>{
       mat.onBeforeCompile(q)
       q.fragmentShader=light+q.fragmentShader.replace('#include <opaque_fragment>',mat===w.heartwood?inside:basinTone+inside)
       if(mat!==w.heartwood){
          q.uniforms.journalInk={value:book}
          q.uniforms.fieldMap={value:s.soil.texture}
          q.fragmentShader='uniform sampler2D journalInk,fieldMap;\n'+q.fragmentShader.replace('#include <common>','#include <common>\n'+basinLight)
             .replace('#include <color_fragment>',textiles+groundTone)
       }
    }
    index.set(mat,shaded)
 }
 p.traverse(o=>{if(index.has(o.material))o.material=index.get(o.material)})
}

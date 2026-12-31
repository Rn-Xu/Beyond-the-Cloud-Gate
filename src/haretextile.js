import {T,PI,tau,sin,cos,abs,max,min,lit,WHITE,col} from './base'
import {velvet,fibreMap} from './velvet'
import {damascene} from './handcast'

// Linen and twill are evaluated on the undeformed cloth, so that a sleeve
// keeps its weave while the elbow folds. Suppress the thread at distance.
export function homespun(w,strength=.991){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:15,specular:0x231a19})
 m.name='桂月 · 织绫';m.customProgramCacheKey=()=> 'Hare homespun'
 m.onBeforeCompile=s=>{
    s.uniforms.warp={value:fibreMap()};s.uniforms.slubs={value:w.maps.lace}
    s.uniforms.burr={value:strength}
    const vary='varying vec3 cut; varying vec2 panelHem;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncut=position;panelHem=uv;')
    s.fragmentShader=vary+'uniform sampler2D warp,slubs;uniform float burr;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 p=vec2(cut.x+.731*cut.z,cut.y+.237*cut.z);
       vec3 lightWeft=texture2D(slubs,p*.914).rgb-.5;
       vec4 twill=texture2D(warp,p*3.547).rgba-.5;
       vec2 weft=vec2(p.x+.231*p.y,p.y-.31*p.x)*1321.;
       float roll=(sin(weft.x+.31*cos(weft.y))*.5+.5)*(.5+.5*cos(weft.y));
       float close=1.-smoothstep(.72,4.28,max(fwidth(weft.x),fwidth(weft.y)));
       float thread=burr*(close*(roll-.34)*.128+.24*twill.r+.198*twill.a+.174*lightWeft.r+.095*lightWeft.g);
       diffuseColor.rgb*=.958+thread;
    `).replace('#include <opaque_fragment>',`
       float nap=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.675);
       outgoingLight+=mix(vec3(.051,.036,.019),diffuseColor.rgb*.081,.379)*nap;
       #include <opaque_fragment>
    `)
 }
 return m
}
export function pastryKit(w){
 const solid=(specular,shininess,tint=WHITE)=>lit(tint,{vertexColors:true,side:T.DoubleSide,specular,shininess})
 const hair=(kind,tint)=>{
    const m=velvet(kind,tint);m.name='团雪 · '+kind;return m
 }
 return {fur:hair('face',0xfff6ee),down:hair('feather',0xfff3ec),ear:hair('ear',0xfff6f1),wool:hair('pelt',0xfff4ef),
    nose:solid(0x61332f,59),brow:solid(0x160f12,9),thread:solid(0x251711,12),mouth:solid(0x2b1114,26),
    cloth:homespun(w),metal:damascene(w,{value:0},2.373)}
}

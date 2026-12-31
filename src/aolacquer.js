// A weathered guardian. The keratin, satin horn, old bronze and silk
// fibres use different spatial frequencies and different specular lobes.
import {T,WHITE,lit} from './base'

const speck=`
   vec3 p=coast;
   vec2 loom=vec2(p.x+.76*p.z+.16*p.y,p.y+.49*p.z+.136*p.x);
   vec4 bank=texture2D(wash,loom*.0716+vec2(.384,-.191));
   vec4 grain=texture2D(wash,vec2(p.z-.128*p.y,p.x*.517+p.y)*.1863+.114*bank.rb);
   vec4 crust=texture2D(wash,loom*.721+grain.rb*.116);
   vec4 salt=texture2D(wash,loom*2.07);
   float skin=.289*bank.b+.367*grain.g+.214*crust.r+.13*salt.g;
   float dry=grain.g*.347+crust.g*.38+salt.a*.273;
   float carbonate=smoothstep(.511,.798,dry+.132*skin);
   float seam=smoothstep(.51,.827,grain.g*.47+crust.g*.232+bank.b*.306);
   float wear=pow(smoothstep(.273,.764,abs(crust.g-.451)*2.+.168*grain.a),2.);
   float hue=smoothstep(.031,.136,diffuseColor.g-diffuseColor.r);
   float lightBone=smoothstep(.018,.291,diffuseColor.r-diffuseColor.b);
   vec3 dye=diffuseColor.rgb;
`
const living=`
   float layer=sin(p.z*13.173+bank.r*5.15+grain.g*3.349+p.y*2.431);
   float roll=.5+.5*cos(layer*6.+42.*p.y+9.71*p.x+.31*p.z);
   diffuseColor.rgb*=.644+.681*skin+.068*(salt.a-.5)+.057*roll;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.794,.813,.93)+vec3(.004,.019,.017),.74*seam);
   diffuseColor.rgb+=vec3(.049,.081,.054)*(carbonate*.538+.446*wear)*(.188+.812*hue);
   diffuseColor.rgb+=vec3(.021,.032,.022)*.461*roll*smoothstep(.264,.757,grain.r)*hue;
`
const armor=`
   vec2 st=carapace.xy-.5;
   float edge=max(abs(st.x),abs(st.y))*1.916+length(st)*.227;
   float band=11.314*edge+.37*grain.g+.128*crust.g;
   float rings=cos(6.283*band);
   float split=pow(max(0.,rings),7.)*(1.-smoothstep(.031,.516,fwidth(band)));
   float ore=pow(smoothstep(.291,.83,grain.g*bank.r+.61*crust.g),2.);
   diffuseColor.rgb*=.522+.828*skin+.052*salt.a-.153*split+.03*rings;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.213,.206,.117),ore*.292*hue);
   diffuseColor.rgb+=vec3(.074,.098,.057)*carbonate*hue+vec3(.011,.033,.026)*wear;
   diffuseColor.rgb*=1.-.14*smoothstep(.81,1.043,edge);
`
const scaleCut=`
   vec2 q=2.*(carapace-.5);
   float r=length(q);
   float a=atan(q.y,q.x);
   float hoop=1.-smoothstep(.712,.973,r);
   float ring=44.46*r+.713*sin(4.*a+3.71*r)+2.912*grain.a;
   float keratin=pow(.5+.5*cos(ring),6.)*(1.-smoothstep(.217,2.61,fwidth(ring)));
   float seam2=pow(.5+.5*sin(a*65.+4.816*r+bank.r*2.2),2.)*(1.-smoothstep(.31,3.43,fwidth(a*65.)));
   float beach=smoothstep(.796,.876,r)*(1.-smoothstep(.932,.989,r));
   float heart=exp(-3.12*length(q-vec2(-.227,-.136)));
   diffuseColor.rgb*=.448+.342*hoop+.411*skin+.247*heart-.168*keratin+.128*seam2;
   diffuseColor.rgb+=vec3(.048,.151,.143)*heart*(hue+.241)*.628;
   diffuseColor.rgb+=vec3(.05,.081,.058)*(.331+.439*wear)*carbonate;
   diffuseColor.rgb+=vec3(.119,.103,.042)*beach*wear*.649;
   diffuseColor.rgb*=.657+.34*(1.-smoothstep(.871,.993,r));
`
const ivory=`
   float turn=6.283*carapace.x;
   float run=carapace.y;
   float thread=19.*turn+grain.g*1.364+sin(run*13.2)*.714;
   float fine=cos(thread*2.18+2.16*crust.g);
   float split=1.-smoothstep(.337,2.67,fwidth(thread));
   float warm=.792+.064*sin(turn*7.+8.41*run)+.133*cos(thread)*split+.178*grain.r+.117*bank.g;
   diffuseColor.rgb*=warm+split*.053*fine+.063*(salt.a-.5);
   diffuseColor.rgb+=vec3(.022,.03,.037)*wear;
`
const silk=`
   float turn=6.2831853*carapace.x;
   float tip=carapace.y;
   float bend=1.22*tip+1.83*sin(1.421*tip+turn*3.);
   float comb=11.*turn+bend;
   float strand=turn*36.+bend*2.856+sin(comb)*1.05;
   float spark=turn*117.+bend*6.114+sin(strand)*1.877;
   float ray=.72+.111*cos(comb)+.074*sin(comb*2.+turn)+.146*crust.r+.162*bank.g;
   ray+=.181*cos(strand)*(1.-smoothstep(.347,2.316,fwidth(strand)));
   ray+=.123*cos(spark)*(1.-smoothstep(.263,1.973,fwidth(spark)));
   diffuseColor.rgb*=ray+.117*tip;
   diffuseColor.rgb+=vec3(.039,.047,.032)*wear*tip;
`
const polish=`
   vec3 V=normalize(vViewPosition);
   vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
   vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
   float side=1.-clamp(abs(dot(normal,V)),0.,1.);
   float rim=pow(side,2.772);
   float air=smoothstep(.137,.887,R.y);
   float pool=exp(-abs(13.594*R.y-1.88));
   float shine=pow(max(0.,dot(R,normalize(vec3(.618,.484,-.537)))),33.);
   float rough=.81+.26*grain.g-.186*wear;
   vec3 glint=mix(vec3(.392,.784,.749),vec3(.927,.764,.488),lightBone);
   outgoingLight*=.704+.116*skin;
   outgoingLight+=diffuseColor.rgb*(.142+.093*air+.089*dusk+.044*N.y);
   outgoingLight+=glint*rough*(.013*air+.018*pool+.059*shine+.076*rim)*sheen;
   outgoingLight+=vec3(.067,.206,.284)*rim*(.189+.353*dusk);
   outgoingLight+=litSeal*.067*hue*diffuseColor.rgb;
`
export function aoEnamel(w,kind='skin'){
 const scale=kind==='armor',bleu=kind==='flipper',horn=kind==='tusk',weave=kind==='hair'
 const o=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:horn?71:weave?27:bleu?39:scale?36:42,
  specular:horn?0x47321c:weave?0x271e17:scale?0x1d291e:0x263239})
 o.name='负春 · '+kind
 o.customProgramCacheKey=()=> 'Old Sage '+kind
 o.onBeforeCompile=s=>{
    s.uniforms.wash={value:w.maps.lace}
    s.uniforms.litSeal=w.aoGlow??{value:0}
    s.uniforms.dusk=w.dark
    if(weave)s.uniforms.aoWind=w.time
    const varying='varying vec3 coast;varying vec2 carapace;\n'
    s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoast=position;carapace=uv;')
    if(weave)s.vertexShader='uniform float aoWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float flow=sin(position.z*.741+position.y*.374-aoWind*1.472);
       float breath=sin(aoWind*.886+position.x*.681+position.y*.118+flow*.235);
       float t=uv.y*uv.y;
       transformed+=t*vec3(.123*flow+.146*breath,.171*breath+.047*flow,.054*flow-.087*breath);
    `)
    s.fragmentShader=varying+'uniform sampler2D wash;uniform float litSeal,dusk;\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+speck+(horn?ivory:weave?silk:bleu?scaleCut:scale?armor:living))
      .replace('#include <opaque_fragment>','float sheen='+(horn?'1.226':weave?'.628':scale?'.746':'.818')+';\n'+polish+'\n#include <opaque_fragment>')
 }
 return o
}

// Authoring mirror of the plume motion, used for export and contact sweeps.
export function aoDrift(p,t,v,out){
 const flow=Math.sin(p.z*.741+p.y*.374-t*1.472)
 const breath=Math.sin(t*.886+p.x*.681+p.y*.118+flow*.235)
 const g=v*v
 return out.set(p.x+g*(.123*flow+.146*breath),p.y+g*(.171*breath+.047*flow),p.z+g*(.054*flow-.087*breath))
}

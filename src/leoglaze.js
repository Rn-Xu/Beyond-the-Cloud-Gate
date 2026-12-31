// A pair of kiln-fired guardian animals. Brass, agate, glazed clay, tooth
// and vermilion cord share a draw but do not have the same surface finish.
// The reflection of the near paper lamp moves when its hanger moves.
import {T,lit,vec,WHITE} from './base'
export function guardianGlaze(w,d){
   const glaze=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:27,specular:0x251610})
   const lamp=w.fairLights?.items[d<0?1:3]?.light||vec(d*2.649,2.741,10.112)
   const state=glaze.userData.response=new T.Vector3(0,0,0)
   glaze.name=d<0?'引月 · 窑青釉':'司晨 · 蜜褐釉'
   glaze.customProgramCacheKey=()=>'guard-clay-6'
   glaze.onBeforeCompile=q=>{
      Object.assign(q.uniforms,{lionNight:w.dark,screenFire:{value:lamp},heartbeat:{value:state},sunSide:{value:d}})
      const vary='varying vec3 porcelainPos; varying vec3 chinaUv;\n'
      q.vertexShader='attribute float atlas;\n'+vary+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         porcelainPos=position;chinaUv=vec3(uv,atlas);
      `)
      q.fragmentShader=vary+'uniform vec3 screenFire,heartbeat;uniform float lionNight,sunSide;\n'+q.fragmentShader.replace('#include <opaque_fragment>',kiln)
   }
   return glaze
}
const kiln=`
{
    float code=chinaUv.z;
    vec3 V=normalize(vViewPosition);
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
    vec3 P=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
    vec3 delta=screenFire-P;
    float rr=dot(delta,delta);
    vec3 L=delta*inversesqrt(.0002+rr);
    float lamp=(.042+.958*lionNight)/(.289+rr);
    vec3 silk=vec3(1.,.452,.138);
    float sideLight=max(0.,dot(N,L));
    float item=pow(max(.0001,dot(R,L)),32.);
    float viewCos=clamp(dot(normal,V),0.,1.);
    float edge=pow(1.-viewCos,3.);
    float sky=smoothstep(-.07,.636,R.y);
    float strip=pow(1.-smoothstep(.024,.323,abs(R.y-.179)),2.);
    vec3 cool=mix(vec3(.86,.767,.533),vec3(.322,.527,.758),lionNight);
    vec3 A=diffuseColor.rgb;
    vec3 p=porcelainPos*vec3(1.,.877,.928);
    float grainWidth=length(fwidth(p)),small=1.-smoothstep(.00036,.00423,grainWidth);
    float groove=sin(27.*p.x+14.*p.y+16.*p.z+2.1*sin(p.y*24.+p.z*10.));
    float trace=sin(66.*p.y-32.*p.x+21.*p.z+2.*groove+1.33*cos(33.*p.x+17.*p.z));
    float grit=sin(1338.*p.x+635.*p.y)*sin(p.y*1062.-1441.*p.z)+.63*sin(1651.*p.x+933.*p.z+582.*p.y+6.*groove);
    float micro=small*grit;
    float brass=1.-smoothstep(.1,.4,abs(code-1.));
    float cord=1.-smoothstep(.1,.4,abs(code-2.));
    float ivory=1.-smoothstep(.1,.4,abs(code-3.));
    float glow=1.-smoothstep(.1,.4,abs(code-4.));
    float clay=(1.-brass)*(1.-cord)*(1.-ivory)*(1.-glow);
    float glazed=smoothstep(.007,.108,max(A.r,max(A.g,A.b)));
    float facing=max(0.,dot(R,normalize(vec3(-.478,.85,.243))));
    float traceLine=smoothstep(.892,.986,trace)*(1.-smoothstep(.01,.031,grainWidth));
    vec3 jade=vec3(.042,.139,.162);
    vec3 honey=vec3(.183,.069,.013);
    vec3 hue=mix(jade,honey,sunSide*.5+.5);
    vec3 pigment=A*(.829+.058*groove+.064*traceLine);
    vec3 color=outgoingLight*(.658+.066*N.y+.036*groove)+pigment*(.103+.067*lionNight);
    color+=clay*(hue*(.052+.077*groove+.058*traceLine)*glazed+pigment*.078);
    color*=1.+(clay*.048+brass*.038+ivory*.022)*micro;
    // The centre of a glazed scroll is dark, its outside wears through
    // to warm clay. The warm side comes from the actual frame, not a rim.
    vec3 direct=(A+.015)*silk*lamp*(.093+.974*sideLight);
    color+=direct*(1.-.21*cord);
    float shine=clay*.081+brass*.567+ivory*.041+glow*.227;
    float frost=(.22+.78*glazed)*mix(.85,1.14,traceLine);
    color+=frost*(edge*.064*cool+shine*(.242*strip+.091*sky+.617*pow(facing,21.))*cool);
    color+=shine*silk*lamp*max(0.,item)*min(1.,sideLight*3.9);
    if(brass>.5){
       color+=A*(.158+.237*strip+.166*sky)+vec3(.151,.082,.038)*edge;
       color=mix(color,color*vec3(.52,.8,.78),smoothstep(.832,1.,groove)*.529);
    }else if(cord>.5){
       float strand=cos(chinaUv.x*75.398+chinaUv.y*13.629);
       color*=.912+.082*strand*small+.089*micro;
       color+=A*(.083+.19*edge);
    }else if(glow>.5){
       color+=A*(.279+.548*heartbeat.z)+silk*.044*heartbeat.z;
    }
    if(code>5.5){
       // The bronze hairline follows the turn of the actual ridge. A
       // wider shadow groove catches celadon glaze on the opposite lip.
       float t=chinaUv.y,sgn=code<6.5?1.:-1.;
       float a=6.2831853*chinaUv.x*sgn-(6.496*smoothstep(.461,1.,t)-.79);
       float u=cos(a+.225),shade=cos(a-1.146);
       float curl=smoothstep(.527,.623,t)*(1.-smoothstep(.887,.949,t));
       float filament=smoothstep(.991,.9988,u)*curl*(1.-smoothstep(.001,.006,grainWidth));
       float eyelet=(1.-smoothstep(.004,.013,abs(t-.926)))*.5;
       vec3 foil=vec3(.566,.311,.082)*(.211+.462*(1.-lionNight)+.23*groove+.161*N.y);
       foil+=cool*(.199*strip+.086*sky)+silk*lamp*(.423*sideLight+item);
       float raised=smoothstep(.219,.984,cos(a))*curl;
       color*=1.-.391*smoothstep(.527,.999,shade)*curl;
       color+=raised*cool*(.138*strip+.031*sky+.11*edge);
       color+=vec3(.096,.047,.012)*(.127*micro+.472)*curl*smoothstep(.942,.994,cos(a+.541));
       color=mix(color,foil,clamp(.773*filament+.161*eyelet,0.,1.));
    }
    if(code>4.5&&code<5.5){
       vec2 eye=chinaUv.xy;
       vec2 center=heartbeat.xy+vec2(-.054*sign(p.x),.036);
       vec2 uv=eye-center;
       float r=length(uv),x=atan(uv.y,uv.x+.00001);
       float o=length(eye),aa=min(.072,.006+.456*fwidth(o));
       float fibre=(sin(32.*x+3.*sin(4.*r+3.*x))+.631*sin(77.*x+4.*r)+.321*cos(23.*x));
       float detail=1.-smoothstep(.011,.045,aa);
       vec3 glass=vec3(.004,.011,.019);
       float fire=(1.-smoothstep(.573,.946,r))*.423+.5*exp(-64.*(r-.688)*(r-.688));
       vec3 brown=mix(vec3(.546,.227,.059),vec3(.888,.487,.103),.5-.45*uv.y);
       vec3 ring=brown*fire*(.542+.144*detail*fibre-.314*uv.y);
       ring+=vec3(.313,.136,.031)*smoothstep(.872,.938,r)*(1.-smoothstep(.942,1.,r));
       vec3 iris=mix(glass,ring,smoothstep(.646-aa,.658+aa,r));
       iris=mix(iris,vec3(.011,.006,.008),smoothstep(.881,.986,o));
       // The upper lid shades the stone. A broad reflected pane and two
       // pinpoints follow the orientation of the polished cornea.
       vec2 spot=eye-vec2(-.331,.367)+normal.xy*.077;
       float g=length(spot);
       float spark=1.-smoothstep(.11-aa,.123+aa,g);
       spark+=.851*(1.-smoothstep(.043-aa,.049+aa,length(spot+vec2(.139,.182))));
       float q=length(eye-vec2(.424,-.286)+normal.xy*.038);
       float blue=.87*(1.-smoothstep(.067-aa,.074+aa,q));
       iris*=(.989-.645*smoothstep(.373,.98,eye.y));
       iris+=cool*(.039*sky+.016*strip)+silk*(.236*lamp*item+.018*lamp);
       iris+=vec3(.019,.065,.088)*exp(-7.4*g*g);
       iris+=vec3(.091,.463,.45)*blue+vec3(1.,.89,.753)*spark;
       iris+=vec3(.077,.211,.219)*.24*heartbeat.z*(1.-smoothstep(.05,.26,abs(o-.781)));
       color=iris;
    }
    outgoingLight=max(color,vec3(.0017));
}
#include <opaque_fragment>
`

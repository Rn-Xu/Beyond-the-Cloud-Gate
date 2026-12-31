// Seven cups. The small lantern opens a flower ahead of the rider, then
// folds into the mirror at the instant that it becomes safe to stand on it.
import {T,PI,tau,half,sin,cos,abs,max,min,lerp,pow,smooth,col,surface,Batch,WHITE,lit} from './base'
import {turn,wire,cream,teal,malachite,bronze,gilt,leafRelief,weld} from './craft'
import {ramp} from './carving'
import {chase} from './petalwork'
const brown=0x613623,black=0x192d39,moss=0x308379,brass=0xd2914b,green=0x9bcfba,dew=0xb8ebdb,sugar=0xfdf0c1
const ink=0x082538,deep=0x114a53,light=0xf6d28b
const feather=ramp([0x0c2437,0x103b43,0x1a7065,0x4bb697,0xc9ecc9])
const inner=ramp([0x7b3230,0xd67042,0xf5b269,0xf7d89f,0xfffae6])

// Each petal occupies its own azimuth. Both surfaces meet on one turned
// edge, so a side view has a real lip even without the wire highlight.
export function lanternBlade(layer,u,t,k,unfold=1,side=1){
 const i=8,A=(k+.5*layer)*tau/i
 const x=2*u-1,z=sin(t*PI),U=unfold
 const w=(.032+.886*pow(max(0,z),.769))*(1+.038*sin(3*A))
 const a=A+PI/i*(w*x+.037*sin(t*5+A)*z)
 const r0=layer?.096:.172
 const dr=layer?.307:.59
 const delta=layer?.079:.171
 const r=r0+dr*(.335+.665*U)*t+delta*(1.7-U)*sin(t*PI*.978)
 const flex=(.018+.028*layer)*sin(3*A+.319)*t
 const cup=(layer?-.186:-.257)+(.83-(layer?.231:.283)*U-layer*.018)*t-(layer?.036:.113)*z*U+flex
 const h=cup+.058*x*x*z+.006*sin(x*9.3+.3)*z
 const wall=(.008+.019*z)*(1-x*x)*side*z
 return [sin(a)*(r+wall),h-wall*(.41+.366*U),cos(a)*(r+wall)]
}
function lampShell(level,amount){
 const parts=[],b=new Batch(),N=level===0?18:level===1?10:6,M=[12,6,4][level]
 for(let layer=0;layer<2;layer++)for(let k=0;k<8;k++){
    const start=b.faces
    const P=(u,t,side=1)=>lanternBlade(layer,u,t,k,amount,side)
    const C=layer?inner:feather
    for(let side of level<2?[1,-1]:[1]){
       const g=surface(M,N,(u,t)=>{
          const rib=.894+.072*cos(4*t+u*PI*6)+.038*cos(PI*12*u)
          return [...P(u,t,side),u,t,C(.023+.92*t-.088*abs(2*u-1),rib*(side<0?1.16:1))]
       },side<0)
       b.add(g,WHITE,layer+1)
       if(side>0&&level<2)chase(g,b,false,layer,level)
    }
    if(level<2){
       const Np=N+1
       for(let u of [0,1])b.tube(layer?light:brass,Array.from({length:Np},(_,j)=>P(u,j/N)),.0068,N,level?4:5,.0026,3)
    }
    if(__DEBUG__)parts.push({start,end:b.faces,layer,k})
 }
 const g=b.geo()
 if(__DEBUG__)g.userData.parts=parts
 return g
}
function lampFoot(level){
 const b=new Batch(),n=[40,24,12][level]
 turn(b,0,0,0,[[-.737,.001,brown],[-.681,.036,brass],[-.638,.048,sugar],[-.587,.037,bronze],[-.513,.021,brass],
   [-.496,.055,brass],[-.456,.064,deep],[-.444,.052,teal],[-.424,.053,brown],[-.401,.088,brass],
   [-.372,.103,light],[-.354,.143,brown],[-.314,.171,deep],[-.294,.188,moss],[-.277,.221,brass],
   [-.246,.199,cream],[-.237,.173,bronze],[-.215,.13,teal],[-.19,.077,brass],[-.152,.063,black],
   [-.074,.048,brass],[-.038,.068,light],[-.014,.053,brown],[-.011,.001,brown]],n)
 const mount=b.faces
 b.egg(0xffcb62,0,.144,0,.168,.168,.168,4,n)
 b.ring(light,0,.144,0,.173,.006,half+.42,.114,0,n,level?4:6)
 // A real flame rises from the wick of the next cup.
 const flame=surface(level<2?14:7,level<2?16:8,(u,v)=>{
    const r=.097*(.031+sin(PI*v)**.693)*(1.703-1.543*v)
    const a=tau*u,h=.252+.661*v
    return [r*sin(a),h,r*cos(a),u,v]
 })
 b.add(weld(flame,flame.gridSize[0]),0xffdf8b,12)
 const pearl=b.faces
 if(level<2){
    for(let k=0;k<8;k++)b.frame(0,0,0,k*PI/4,()=>{
       b.egg(0x8d350f,0,-.305,.173,.022,.023,.023,0,7)
       b.egg(dew,0,-.304,.185,.013,.015,.015,3,6)
       const tail=(.595+.072*cos(PI*k))*.5
       b.tube(k%2?0xc0451e:brass,[[0,-.369,.09],[0,-.431,.111],[.007,-.517,.101],[.016,-tail-.368,.088]],.012,6,5,.003)
    })
    b.ring(cream,0,-.598,0,.042,.009,half,0,0,n,4)
    b.ring(teal,0,-.474,0,.062,.008,half,0,0,n,4)
 }
 const g=b.geo()
 if(__DEBUG__)g.userData={mount,pearl}
 return g
}
export function lampModel(level){
 const lamp=lampShell(level,0),open=lampShell(level,1)
 lamp.morphAttributes.position=[open.attributes.position]
 lamp.morphAttributes.normal=[open.attributes.normal]
 lamp.computeBoundingSphere()
 return {lamp,foot:lampFoot(level)}
}

// Control sources are local to a flower. The white pearl is part of
// the casting, so an edge-on view shows the same pearl in both eyes.
export function cupFinish(w,paint){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:39,specular:0x333336})
 const control={value:new T.Vector4()}
 m.customProgramCacheKey=()=> 'lamp-of-seven-v2'
 m.name='七莲 · 点翠与螺钿'
 m.onBeforeCompile=s=>{
    s.uniforms.lampTime=w.time
    s.uniforms.lampSky=w.dark
    s.uniforms.verse=control
    s.uniforms.toneInk=paint
    // Use a covered sample for the copper threads when they taper below a
    // pixel. Otherwise an MSAA edge extrapolates copper beyond the facet.
    for(const phase of ['vertex','fragment']){
       for(const stem of ['color','normal']){
          const name=stem+'_pars_'+phase
          s[phase+'Shader']=s[phase+'Shader'].replace('#include <'+name+'>',T.ShaderChunk[name].replaceAll('varying ','centroid varying '))
       }
    }
    const vars='centroid varying vec3 setting;centroid varying vec3 seed;\n'
    s.vertexShader=vars+'uniform float lampTime;uniform vec4 verse;attribute float atlas;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       setting=vec3(uv,atlas);seed=position;
       if(atlas>11.5){
          float z=uv.y;
          float w=lampTime*4.76+verse.z;
          float a=verse.x;
          float h=.037+.963*a;
          transformed.xz*=.29+.71*a;
          transformed.y=.252+(position.y-.252)*h*(.935+.048*sin(w)+.017*cos(2.7*w+z));
          transformed.x+=a*z*z*(.064*sin(w-3.3*z)+.028*sin(2.5*w-6.6*z));
          transformed.z+=a*z*z*.038*cos(.61*w-5.6*z);
       }`)
    s.fragmentShader=vars+'uniform float lampSky,lampTime;uniform vec4 verse;uniform vec3 toneInk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float ang=abs(dot(normal,normalize(vViewPosition)));
       float rim=pow(max(0.,1.-ang),2.3);
       vec3 v=normalize(vViewPosition);
       vec3 sky=normalize((vec4(reflect(-v,normal),0.)*viewMatrix).xyz);
       float windowLight=pow(max(0.,dot(sky,normalize(vec3(-.667,.273,-.8)))),31.);
       float sheen=smoothstep(-.321,.71,sky.y);
       float light=exp(-7.61*abs(.149-sky.y));
       float m=setting.z;
       vec3 raw=diffuseColor.rgb;
       vec3 neutral=mix(vec3(1.,.834,.61),vec3(.538,.84,1.),lampSky);
       float breath=.92+.08*sin(lampTime*2.574+verse.z*3.4);
       float wake=verse.x;
       float soft=breath*(.276+.724*wake);
       float a=setting.x-.5;
       float vein=cos(a*41.+sin(setting.y*7.)*1.392);
       float fine=1.-smoothstep(.016,.157,fwidth(setting.x));
       float flake=cos(a*138.+setting.y*24.+vein*3.12)*fine;
       float water=sin(seed.x*18.+sin(23.*seed.y+12.*seed.z));
       outgoingLight=outgoingLight*.716+.173*raw;
       if(m>11.5){
          float fire=smoothstep(.076,.91,setting.y);
          float heart=pow(ang,1.5)*(.891-.65*fire);
          vec3 tip=mix(vec3(1.,.386,.069),toneInk,.618);
          outgoingLight=mix(mix(vec3(1.,.739,.249),tip,fire),vec3(1.153,1.083,.794),heart)+vec3(.063,.044,.021);
       }else if(m>.5&&m<2.5){
          float pearl=step(1.5,m);
          float flash=pow(max(0.,1.-abs(a)*1.774),4.);
          float y=setting.y;
          float top=smoothstep(.67,.993,y);
          float side=smoothstep(.327,.5,abs(a));
          float ao=smoothstep(.126,.681,y);
          float micro=sin(a*97.+y*9.23+.71*vein)+.63*cos(a*151.-y*19.24);
          float relief=pow(max(0.,cos((abs(a)*5.-y*.767)*6.28)),8.)*fine;
          float shaft=pow(max(0.,1.-abs(a)*4.),2.)*smoothstep(.022,.457,y);
          float occlude=.51+.441*ao+.058*top-.069*side;
          vec3 opal=mix(vec3(.016,.239,.198),vec3(.818,.273,.061),pearl);
          outgoingLight*=.756+.068*vein*fine+.047*flake+.04*micro*fine+.097*relief;
          outgoingLight+=raw*(.163+.09*sheen+.21*rim+soft*.298+.104*light);
          outgoingLight+=neutral*(windowLight*.256+.146*rim);
          outgoingLight+=opal*(.038+soft*(flash*.144+.173*rim+.246*(1.-y)));
          outgoingLight+=vec3(.031,.054,.061)*fine*(micro*.176+relief)*(.33+.67*y);
          outgoingLight*=occlude;
          outgoingLight+=neutral*(.052*shaft+.081*rim*ao);
          outgoingLight+=mix(vec3(.91,.361,.124),toneInk,.298)*soft*(.091*pearl+.036*side+.159*top*pearl);
          outgoingLight=max(outgoingLight,vec3(.001));
       }else if(m>3.5&&m<4.5){
          float luna=.152+.691*wake+.07*lampSky;
          outgoingLight=raw*(.66+.24*rim)+vec3(1.,.82,.54)*luna*breath+neutral*sheen*.102;
       }else if(m>4.5){
          // The seven turquoise seed sockets fill from the bow onward.
          float counted=step(m-4.38,verse.y);
          vec3 resin=mix(vec3(.012,.094,.118),vec3(.78,.403,.094),counted);
          outgoingLight=outgoingLight*.437+resin*(.387+.58*breath)+neutral*(windowLight*.41+rim*.164);
       }else{
          float gold=smoothstep(.03,.197,raw.r-raw.g);
          outgoingLight+=raw*(.16+.096*sheen+.157*light+.055*rim+.031*water);
          outgoingLight+=mix(vec3(.16,.43,.532),neutral,gold)*(.32*windowLight+.149*rim);
          outgoingLight+=gold*raw*(.19*sheen+.141*light+.113*soft);
          outgoingLight+=step(2.5,m)*raw*soft*.243;
       }
       // The warm light reaches the existing seven stones first, then
       // runs along the raised threads of the enamel to the scalloped lip.
       // Never composite a camera-facing disc over the landing surface.
       if(verse.w>.109 && verse.w<1.206 && m<11.5 && seed.y<.069){
          float age=verse.w;
          float radius=length(seed.xz);
          float arrival=smoothstep(.109,.354,age)*(1.-smoothstep(.884,1.206,age));
          float front=3.397*smoothstep(.192,1.21,age);
          float lightband=(1.-smoothstep(.057,.423,abs(radius-front)))*arrival;
          float face=smoothstep(-.426,.0,seed.y);
          float thread=smoothstep(.024,.159,raw.r-raw.g);
          vec3 amber=mix(vec3(1.,.583,.168),vec3(.969,.872,.537),thread);
          vec3 jade=mix(vec3(.057,.456,.464),toneInk,.183);
          vec3 glaze=mix(jade,amber,.187+.74*thread);
          outgoingLight+=glaze*lightband*(.057+face*(.221+.243*thread+.136*rim));
          outgoingLight+=amber*lightband*step(4.5,m)*.267;
       }
       #include <opaque_fragment>
    `)
 }
 return {material:m,control}
}

// 光过玉璧. Fragments see the local reflection for their own eye. The
// cloud inside the stone moves against the dome as the wrist turns.
// Dye is supplied by the player, fire is driven by the five returns.
import {T,WHITE,flat,lit} from './base'
export function stoneLight(w,bed,tone,level){
 const m=lit(tone,{vertexColors:true,shininess:47,specular:0x423737})
 m.name=bed?'透青 · 观云璧':'岁珠 · 折光'
 m.customProgramCacheKey=()=>bed?'case-jade-35':'case-gems-35'
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{grain35:{value:w.maps.lace},strength35:level,night35:w.dark})
    const link='varying vec3 gp35;varying vec3 gv35;\n'
    s.vertexShader=link+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       gp35=position;
       gv35=-mvPosition.xyz*normalMatrix;
    `)
    s.fragmentShader=link+`uniform sampler2D grain35;
      uniform float strength35,night35;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       vec3 N=normalize(normal);
       vec3 R=normalize((vec4(reflect(-V,N),0.)*viewMatrix).xyz);
       float edge=1.-clamp(dot(V,N),0.,1.);
       float pearl=pow(max(dot(R,normalize(vec3(-.42,.548,.782))),.0),63.);
       float rimlight=pow(max(dot(R,normalize(vec3(.471,-.519,.67))),.0),37.);
       float sky=smoothstep(-.39,.347,R.y);
       float tile=exp2(-19.*abs(R.y+.238*R.x-.31));
       float moon=.86-.244*night35;
       vec3 sheen=vec3(.834,.961,1.)*(.695*pearl+.047*sky+.049*tile)+vec3(1.,.718,.422)*.343*rimlight;
       vec3 localEye=normalize(gv35);
       float fire=strength35;
       `+(bed?`
         vec2 p=gp35.xy;
         vec2 cloud=p+(.029+.51*gp35.z)*localEye.xy;
         vec3 fibre=texture2D(grain35,cloud*.697+.31).rgb-.5;
         vec3 spun=texture2D(grain35,cloud*.224+fibre.rr*.028).rgb-.5;
         float r=length(p),outer=1.-smoothstep(.536,.588,r);
         float a=atan(p.y,p.x+.000001);
         float bands=sin(9.3*cloud.x+5.761*cloud.y+1.921*sin(6.3*cloud.x-3.14*cloud.y+spun.y*3.634)+fibre.g*2.821);
         float stain=.31*bands+.24*spun.x+.17*fibre.b;
         float shine=smoothstep(.862,1.,bands);
         float veins=smoothstep(.948,1.,sin(13.3*cloud.y+2.11*bands+.399*sin(15.5*cloud.x)));
         float pool=exp(-5.3*abs(r-.444));
         float wave=cos(a*10.+sin(5.*a)*.711+r*11.);
         float halo=.469+.119*cos(a*5.-r*7.2)+.094*sin(a*25.-r*14.43);
         float ring=1.-smoothstep(.001,.009,abs(.497+.023*wave-r));
         float gold=1.-smoothstep(.002,.010,abs(.528-r));
         float front=smoothstep(.005,.048,gp35.z);
         vec3 jade=vec3(.008,.081,.104)+vec3(.004,.084,.042)*(stain+halo+pool*.39);
         jade+=vec3(.038,.118,.101)*(.231*veins+.218*shine)*(1.-smoothstep(.4,.534,r));
         vec3 liquor=vec3(.099,.34,.233)*(.41+.233*wave)*pool;
         vec3 etch=vec3(.391,.599,.411)*ring*.362+vec3(.87,.621,.208)*gold*.536;
         vec3 body=jade*(.602+.133*fire)+liquor*(.218+.52*fire)+.18*diffuseColor.rgb;
         body*=.471+.529*outer;
         outgoingLight=mix(outgoingLight,body+etch*(.19+.71*fire)+moon*sheen*.426+vec3(.033,.106,.083)*edge,.847*front);
       `:`
         vec2 q=(gp35.xy/vec2(.077,.106)+.391*localEye.xy);
         float angle=atan(q.y,q.x+.00001);
         float cuts=.5+.5*cos(7.*angle+2.73*length(q));
         float side=smoothstep(.019,.684,abs(q.y-.361*q.x));
         float depth=clamp(gp35.z*13.,.0,1.);
         float caustic=pow(max(dot(R,normalize(vec3(.336,-.674,.651))),.0),4.);
         float lens=(.197+.231*depth+.174*sky+.231*cuts*side);
         float power=(.67+.61*fire);
         outgoingLight=outgoingLight*.133+diffuse*lens*power;
         outgoingLight+=sqrt(diffuse)*(.923*caustic+.151*fire+.114*cuts*side)*power;
         outgoingLight+=sheen*1.72+vec3(.437,.642,.694)*edge*edge*.37;
       `)+`
       #include <opaque_fragment>`)
 }
 return m
}

// Independently lit wire, never a sprite over the user's drawing. Keep
// a shadowed metal core before the nib, and leave the light in its wake.
export function penLight(advance,open){
 const m=flat(WHITE,{vertexColors:true,side:T.DoubleSide})
 m.name='错金 · 书线'
 m.customProgramCacheKey=()=>'heartwire35'
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{progress35:advance,peel35:open})
    const head='varying float along35;varying vec3 twist35;\n'
    s.vertexShader=head+'attribute float line35;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       along35=line35;twist35=normalMatrix*normal;
    `)
    s.fragmentShader=head+'uniform float progress35,peel35;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(twist35);
       float high=pow(clamp(.815*v.z+.344*v.y-.472*v.x,0.,1.),3.);
       float d=progress35-along35;
       float bright=smoothstep(-.039,.013,d);
       float ink=exp2(-abs(d)*25.);
       vec3 alloy=vec3(.293,.122,.019)+vec3(.473,.263,.097)*high;
       outgoingLight=mix(alloy*.72,outgoingLight*(.765+.424*high),bright);
       outgoingLight+=vec3(1.,.854,.564)*(1.856*ink+.184*high)*peel35;
       #include <opaque_fragment>`)
 }
 return m
}

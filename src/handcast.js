import {T,lit,WHITE} from './base'

// The enamel and its metal surround are cut from the same wax form.
// The mould grain and patina stay in object space when a piece rotates.
export function damascene(w,strength={value:0},scale=1){
 const m=lit(WHITE,{side:T.DoubleSide,vertexColors:true,shininess:55,specular:0x503e29})
 m.name='錾花 · 错银与嵌玉'
 m.customProgramCacheKey=()=> 'damascene'
 m.onBeforeCompile=s=>{
    s.uniforms.bronzeGrain={value:w.maps.lace}
    s.uniforms.patinaScale={value:scale}
    s.uniforms.moonshine=strength;s.uniforms.dusk=w.dark
    const vary='varying vec3 mould;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmould=position;')
    s.fragmentShader=vary+`uniform sampler2D bronzeGrain;
    uniform float moonshine,dusk,patinaScale;
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 at=mould*patinaScale;
       vec2 panel=vec2(at.x+.716*at.z,at.y-.475*at.z);
       vec3 smelt=texture2D(bronzeGrain,1.338*panel).rgb-.5;
       vec3 bloom=texture2D(bronzeGrain,panel*.231+smelt.gr*.073).rgb-.5;
       float casting=smelt.g*.762+smelt.r*.389+bloom.b*.414;
       float gilt=smoothstep(.017,.178,diffuseColor.r-diffuseColor.g);
       float ceramic=smoothstep(.019,.147,max(diffuseColor.g,diffuseColor.b)-diffuseColor.r);
       float edge=1.-smoothstep(.003,.039,fwidth(panel.x)+fwidth(panel.y));
       float moss=smoothstep(.077,.298,bloom.g*.739+smelt.b*.34)*gilt;
       float line=cos(panel.y*753.+.361*sin(61.*panel.x)+smelt.r*4.);
       float brush=line*(1.-smoothstep(.362,3.134,fwidth(panel.y*753.)));
       diffuseColor.rgb*=.896+casting*(.473+.197*edge)+.025*brush*gilt;
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.773,.824,.922)+.018,gilt);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.107,.091),.667*moss);
       float cloud=.5+.5*sin(at.x*93.+at.z*55.+at.y*43.+bloom.b*14.967+smelt.b);
       diffuseColor.rgb+=ceramic*vec3(.017,.034,.029)*cloud*cloud*(.68+.694*casting);
    `).replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
       float rim=pow(1.-clamp(abs(dot(normal,V)),0.,1.),2.18);
       float high=smoothstep(-.27,.721,R.y);
       float bank=exp(-abs(14.3*R.y-2.1));
       float lead=pow(max(0.,dot(R,normalize(vec3(-.38,.73,-.79)))),22.4);
       float far=pow(max(0.,dot(R,normalize(vec3(.45,.437,.816)))),11.);
       float polished=clamp(.818+.583*casting-.46*moss,.172,1.);
       vec3 warmth=mix(vec3(1.,.726,.433),vec3(.593,.78,1.),dusk*.798);
       vec3 hue=mix(warmth,vec3(.451,.813,.771),ceramic);
       float beam=(.461*lead+.179*far+.091*bank)*polished*(.341+.68*gilt+.386*ceramic);
       outgoingLight*=.593+.095*gilt-.052*ceramic;
       outgoingLight+=diffuseColor.rgb*(.208+.163*high+.113*polished+.14*dusk);
       outgoingLight+=hue*beam+vec3(.674,.764,.873)*(.043+.064*ceramic)*high*rim;
       outgoingLight+=hue*(.038*high+.059*rim)*gilt;
       outgoingLight+=moonshine*(vec3(.063,.188,.192)*ceramic+diffuseColor.rgb*.217);
       #include <opaque_fragment>
    `)
 }
 return m
}

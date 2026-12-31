import {T,WHITE,lit} from './base'
export function lotusLustre(w){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:46,specular:0x132019})
 m.name='莲房 · 露色'
 m.customProgramCacheKey=()=> 'reservoir flowers v2'
 m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{frost:w.time,dusk:w.dark,jacquard:{value:w.maps.lace}})
    const vary='varying float plantPart;varying vec2 vein;varying vec3 localLeaf;varying vec3 waterMark;\n'
    s.vertexShader='attribute float atlas;'+vary+s.vertexShader.replace('#include <project_vertex>',`
        vein=uv;
        localLeaf=position;
        #ifdef USE_INSTANCING
        waterMark=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
        waterMark=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif
        plantPart=atlas;
        #include <project_vertex>
    `)
    s.fragmentShader=vary+'uniform float frost,dusk;uniform sampler2D jacquard;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec4 dye=texture2D(jacquard,localLeaf.xz*vec2(1.073,1.33)+localLeaf.yy*.448);
       vec4 fleck=texture2D(jacquard,localLeaf.xz*vec2(7.93,9.741)+localLeaf.yy*6.613);
       if(plantPart<1.5){
          float olive=smoothstep(.567,.833,dye.g*.729+fleck.r*.271);
          float age=smoothstep(.543,.926,vein.y);
          float amber=pow(clamp(.572*fleck.a+.428*dye.b,0.,1.),6.);
          float segment=vein.x*75.398+.08*cos(vein.y*8.);
          float branch=smoothstep(.95,1.,cos(segment))*(1.-smoothstep(.07,.51,fwidth(segment)));
          float whorl=abs(fract(vein.x*12.)-.5);
          float thread=vein.y*44.12+whorl*4.73-.422*sin(vein.x*56.36+dye.b*3.);
          float vv=smoothstep(.846,.998,cos(thread))*(1.-smoothstep(.087,1.174,fwidth(thread)));
          diffuseColor.rgb*=.767+.231*dye.b+.238*fleck.r+.131*branch+.063*vv;
          diffuseColor.rgb+=vec3(.061,.061,.013)*olive*age+vec3(.161,.081,.013)*amber;
       }else if(plantPart>5.5&&plantPart<6.5){
          float line=(vein.x-.5)*(119.3+8.2*sin(vein.y*3.14))+.293*cos(11.*vein.y)+dye.b*.32;
          float fibre=.512+.261*sin(line*1.91)+.226*sin(line*3.675+vein.y*6.7);
          float veil=pow(max(0.,cos(line)),9.)*(1.-smoothstep(.37,3.78,fwidth(line)));
          float glow=pow(1.-clamp(abs(vein.x-.5)*1.991,0.,1.),3.);
          float blush=.067*(fibre-.5)+.073*veil+.131*(dye.g-.5)+.057*(fleck.b-.5);
          diffuseColor.rgb*=1.+blush+vec3(.041,.126,.117)*glow;
          diffuseColor.rgb+=vec3(.046,.022,.008)*veil;
          // Ambient occlusion from the neighbouring whorl softens out
          // toward the open end of the petal, including its raised seam.
          float foot=1.-smoothstep(.113,.42,length(localLeaf.xz));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.861,.793,.731),foot);
       }else if(plantPart>6.5&&plantPart<7.5){
          // Rest-space grain sticks to the swelling anther. Fade finer
          // pits below the footprint of a pixel on distant specimens.
          float radius=length(localLeaf.xz);
          float centre=1.-smoothstep(.092,.116,radius);
          vec2 st=localLeaf.xz*vec2(4.734,5.617)+localLeaf.y*vec2(-3.13,3.764);
          vec4 seed=texture2D(jacquard,st);
          float near=1.-smoothstep(.0014,.006,length(fwidth(localLeaf)));
          float dust=(.231*(seed.a-.5)+.108*(fleck.g-.5))*near;
          float speck=smoothstep(.713,.95,.63*seed.b+.37*fleck.b)*near;
          float rimShade=.848+.104*dye.g+.084*seed.r;
          float wax=smoothstep(.312,.411,localLeaf.y);
          vec3 chlorophyll=mix(vec3(1.),vec3(.773,.934,.756),centre*wax);
          diffuseColor.rgb*=chlorophyll*max(.606,rimShade+dust-.192*speck);
          diffuseColor.rgb+=vec3(.023,.018,.004)*smoothstep(.71,.92,seed.r)*near;
       }else if(plantPart>7.5){
          float stem=.478+.292*sin(94.213*vein.x)+.226*sin(164.*vein.x-fleck.b);
          diffuseColor.rgb*=.691+.314*stem+.287*dye.g;
       }
     `)
     .replace('#include <opaque_fragment>',`
       vec3 V=normalize(vViewPosition);
       float rim=pow(1.-abs(dot(normal,V)),2.66);
       vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
       float sky=smoothstep(-.084,.491,R.y);
       float sun=pow(clamp(dot(R,normalize(vec3(-.367,.394,.817))),0.,1.),88.);
       vec3 full=mix(vec3(1.,.98,.943),vec3(.222,.346,.664),dusk);
       if(plantPart<1.5){
          outgoingLight+=vec3(.083,.131,.124)*(.133*sky+rim*.524+sun*.436)*full;
          if(!gl_FrontFacing)outgoingLight=outgoingLight*vec3(.862,.741,.627)+vec3(.026,.004,.009)*full;
       }else if(plantPart>2.5&&plantPart<4.5){
          outgoingLight=outgoingLight*.253+vec3(.392,.535,.614)*(.151+sky*.424+rim*.751)*full;
          outgoingLight+=vec3(.393,.586,.569)*sun*full;
          if(plantPart>3.5)outgoingLight=vec3(.96,.864,.734)*full;
       }else if(plantPart>5.5&&plantPart<6.5){
          float silk=.062+.066*(1.-smoothstep(.424,.923,vein.y))+.083*rim;
          outgoingLight=outgoingLight*.766+diffuseColor.rgb*full*silk;
          outgoingLight+=vec3(.123,.042,.028)*rim*full;
          outgoingLight+=diffuseColor.rgb*vec3(.233,.126,.213)*dusk*(.6+.232*cos(3.19*vein.x+frost));
       }else if(plantPart>7.5){
          float depth=max(0.,6.109-waterMark.y);
          vec3 p=waterMark;
          float light=exp(-5.*abs(sin(13.67*p.x+.333*sin(11.*p.z))+cos(p.z*9.376+.711*frost)+sin(12.94*p.y+.576*frost)));
          vec3 ray=vec3(.078,.249,.148)*(.044+.374*light)*(1.-dusk);
          outgoingLight=mix(outgoingLight,outgoingLight*vec3(.422,.824,.814)+ray,smoothstep(.0,.192,depth));
          outgoingLight=mix(outgoingLight,vec3(.019,.151,.153)*full,1.-exp(-.071*length(vViewPosition)));
       }
       #include <opaque_fragment>
     `)
 }
 return m
}

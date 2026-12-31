// A thin green glaze over cobalt slip. The clay pores and throwing lines
// use the section UVs, so that they travel with the rotating pot.
export const teaFinish=`
#ifndef RIDGE_MIST
 if(code>71.5&&code<76.5){
    vec3 viewDir=normalize(cameraPosition-filmPos);
    vec3 vaseN=normalize((vec4(normal,0.)*viewMatrix).xyz);
    float closeUp=1.-smoothstep(1.7,7.8,length(cameraPosition-filmPos));
    float copper=1.-step(.47,abs(code-73.));
    float waterSkin=1.-step(.47,abs(code-74.));
    float reed=1.-step(.47,abs(code-75.));
    float reedLight=1.-.867*reed;
    vec3 micro=texture2D(vaporLace,vec2(st.x*4.49,st.y*18.861)).rgb;
    float spin=sin(2447.*st.y+6.8*micro.g);
    vec3 noise=(micro-vec3(.487))*vec3(.154,.097,.118);
    float pin=smoothstep(.759,.831,micro.r)*closeUp;
    float lightgrain=(.54*micro.r+.46*micro.g-.487)*closeUp;
    vaseN=normalize(vaseN+noise*closeUp*mix(.66,1.89,copper+.63*reed));
    vec3 R=reflect(-viewDir,vaseN);
    float rim=pow(1.-clamp(dot(vaseN,viewDir),.0,1.),3.4);
    float sun=clamp(dot(R,normalize(vec3(-.611,.542,-.47))),.0,1.);
    float weather=1.-dusk;
    float sky=smoothstep(-.04,.763,R.y);
    float candle=clamp(dot(R,normalize(vec3(.517,.684,.338))),.0,1.);
    float distant=abs(abs(R.x*.847+R.z*.381)-.569);
    float screen=(1.-smoothstep(.024,.11,distant))*(1.-smoothstep(.19,.316,abs(R.y-.311)));
    float line=1.-smoothstep(.018,.076,abs(R.y+.078-.097*R.z));
    vec3 pale=mix(vec3(.052,.062,.116),vec3(.786,.932,1.),sky)*(.43+.57*weather);
    vec3 warmth=vec3(1.,.628,.303);
    vec3 sheen=pale*(.019+.012*waterSkin+.188*rim)+warmth*.023*(1.-sky);
    sheen+=vec3(.836,.922,1.)*(.137*screen+.061*line)*(.36+.64*weather);
    float amplitude=.806+.169*copper+.119*waterSkin;
    vec3 shine=vec3(1.,.906,.71)*weather*(pow(sun,144.3)*.687+.093*pow(sun,24.1));
    shine+=warmth*(pow(candle,211.)*.631+pow(candle,23.7)*.111);
    vec3 metallic=mix(vec3(1.),vec3(.93,.618,.252),copper*.791);
    outgoingLight*=mix(.79,.928,reed)-.048*copper+lightgrain*(.128+.25*copper)-pin*.135+.016*spin*closeUp;
    outgoingLight+=diffuseColor.rgb*vec3(.046,.093,.085)*(.369+.631*sky);
    outgoingLight+=(sheen+shine)*metallic*amplitude*reedLight;
    if(code>75.5){
       outgoingLight*=vec3(.733,.861,.884);
       float under=1.-smoothstep(.015,.098,st.y);
       outgoingLight*=1.-.332*under;
    }
    if(waterSkin>.5){
       float ringed=st.y;
       float glint=1.-smoothstep(.012,.079,abs(R.y-.223+R.x*.372));
       vec3 steep=vec3(.314,.101,.021);
       vec3 surfaceHue=mix(steep,vec3(.734,.361,.081),ringed*.841+.156*sin(st.x*6.2831853+2.642));
       outgoingLight=mix(surfaceHue,outgoingLight,.253)+.072*sky*vec3(.429,.661,.871);
       outgoingLight+=(.127*glint+.137*rim)*vec3(.91,.951,1.);
       outgoingLight*=1.-.497*dusk;
    }
 }
 if(code>76.5&&code<79.5){
    vec3 eyeRay=normalize(cameraPosition-filmPos);
    vec3 enamelN=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 spec=reflect(-eyeRay,enamelN);
    float closeUp=1.-smoothstep(1.18,4.95,length(cameraPosition-filmPos));
    vec3 grain=texture2D(vaporLace,st*vec2(.532,1.343)).rgb;
    if(code<77.5){
       float line=st.x*1071.3+12.9*st.y+grain.r*2.8;
       float wisp=sin(line)*(1.-smoothstep(.96,3.11,fwidth(line)));
       float falloff=pow(1.-abs(dot(enamelN,eyeRay)),2.);
       outgoingLight*=.865+.168*wisp*closeUp+.243*(grain.r-.4);
       outgoingLight+=vec3(.093,.078,.068)*falloff*closeUp;
    }else if(code<78.5){
       float vein=1.-smoothstep(.014,.186,abs(sin(58.13*st.y+st.x*9.01+grain.b*3.128)));
       outgoingLight*=1.+closeUp*(.212*(grain.g-.47)+.163*vein);
       outgoingLight+=vec3(.031,.033,.035)*pow(max(.001,spec.y),8.);
    }else{
       float rim=pow(clamp(1.-abs(dot(enamelN,eyeRay)),0.,1.),2.57);
       float window=(1.-smoothstep(.022,.043,abs(abs(spec.x)-.515)))*smoothstep(.1,.56,spec.y);
       outgoingLight=vec3(.007,.009,.014)+(.047+.124*rim)*vec3(.347,.49,.83)*(.63+.37*spec.y);
       outgoingLight+=vec3(.131,.115,.104)*window*(.97-.53*dusk);
    }
 }
#endif
`

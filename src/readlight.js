// 天阙宫书室. Existing roomField sampler, last 416 rows. We store visibility,
// irradiance of the candle and occlusion in palace coordinates (metres).
// The lamp mesh and specular term share their light position with the bake.
export const wick={value:0}
export const studyField=`
uniform float silkFire;
vec3 upperLayer(float layer,vec2 p){
 vec2 xy=vec2(mod(layer,8.),floor(layer*.125))*vec2(192.,104.)+vec2(0.,1632.);
 return texture2D(roomField,(xy+p)*vec2(1./2048.,1./2048.)).rgb;
}
vec3 upperStudy(vec3 q){
 vec3 p=clamp((q-vec3(-9.,-.176,-4.875))*vec3(10.6666667,8.40336134,10.6666667),vec3(.5),vec3(191.5,31.4999,103.5));
 float h=floor(p.y-.5);
 return mix(upperLayer(h,p.xz),upperLayer(h+1.,p.xz),p.y-.5-h);
}
vec3 studyAxes(vec3 w){
 return vec3(.96509250*w.x+.26190927*w.z,w.y,-.26190927*w.x+.96509250*w.z);
}
`
export const studyResponse=`
#ifndef RIDGE_MIST
 if(filmPos.y>42.134&&filmPos.y<45.862&&abs(filmPos.x-32.)<10.16&&abs(filmPos.z+91.)<10.9){
   vec3 pt=studyAxes(filmPos-vec3(32.,42.27236772,-91.))+vec3(0.,0.,3.742);
   vec2 wall=vec2(8.61,4.481)-abs(pt.xz);
   float envelope=smoothstep(-.006,.257,min(wall.x,wall.y))*smoothstep(-.138,-.012,pt.y)*(1.-smoothstep(3.31,3.58,pt.y));
   if(envelope>.0001){
     vec3 N=studyAxes(normalize((vec4(normal,0.)*viewMatrix).xyz));
     vec3 V=studyAxes(normalize(cameraPosition-filmPos));
     vec3 shadow=upperStudy(pt+N*.045);
     float openness=smoothstep(.28,.926,shadow.b);
     float sky=smoothstep(.049,.71,shadow.r);
     float flame=shadow.g*shadow.g*(1.+.425*silkFire);
     vec3 delta=vec3(-.941,1.149,-.696)-pt;
     float range2=dot(delta,delta);
     vec3 t=delta*inversesqrt(range2+.0001);
     vec3 w=vec3(0.,1.737,-4.322)-pt;
     float windowCos=max(.0,dot(N,normalize(w+vec3(.001))));
     float facing=max(.0,dot(t,N));
     float facing2=max(.0,dot(N,normalize(vec3(-.761,.269,-.591))));
     float scatter=.12+.425*sky+.153*windowCos/(1.+.08*dot(w,w))+.08*facing2;
     float lightScale=mix(.433,1.019,openness);
     float metal=1.-step(.41,abs(code-73.));
     float glaze=1.-step(.41,abs(code-72.));
     vec3 base=outgoingLight;
     // Dim the unoccluded environment on the lacquer and old bronze.
     vec3 ambient=base*mix(vec3(.817,.843,.885),vec3(.73,.775,.889),dusk)*(.84+scatter);
     ambient*=1.-.24*metal-.116*glaze;
     vec3 skylight=mix(vec3(.321,.381,.47),vec3(.038,.097,.181),dusk);
     ambient+=diffuseColor.rgb*skylight*(.052+sky)*(.413+.587*windowCos);
     // A soft contact penumbra, then the orange bounce from the shade.
     vec3 tangerine=vec3(1.,.477,.168);
     float absorb=.338+.662*facing;
     float bounce=flame*(.428+.819*dusk)*absorb;
     vec3 pool=tangerine*bounce*(diffuseColor.rgb+vec3(.055,.037,.021));
     if(abs(code-71.)<.45&&abs(pt.y-.844)<.008&&abs(pt.x)<1.827&&abs(pt.z+.437)<.607){
       vec2 texel=clamp((pt.zx+vec2(1.038,1.823))*vec2(512./1.202,1536./3.646),vec2(.5),vec2(511.5,1535.5));
       vec3 visibility=texture2D(roomField,(texel+vec2(1536.,0.))/2048.).rgb;
       float weight=1.-smoothstep(5.7,16.,length(cameraPosition-filmPos));
       visibility=mix(vec3(.94),visibility,weight);
       vec3 wood=clamp(2.83*timberWax+.077,vec3(.14),vec3(1.296));
       ambient*=(.563+.437*visibility.r)*(.688+.312*visibility.b)*(.787+.228*wood);
       pool*=wood*(.104+.831*visibility.g)*(.382+.618*visibility.r);
     }
     float arch=1.-step(.42,abs(code-1.));
     float shine=metal+.64*glaze+.05*arch;
     if(shine>0.&&range2<15.66){
       vec3 reflected=reflect(-V,N);
       float spec=clamp(dot(reflected,t),0.,1.);
       float gloss=pow(spec,33.+glaze*65.);
       float edge=pow(spec,9.);
       vec3 bright=mix(vec3(1.,.749,.45),vec3(.863,.458,.186),metal);
       pool+=bright*shine*(gloss*.627+.226*edge)*shadow.g*(1.+.36*silkFire);
       vec3 mullion=reflected-normalize(w+vec3(.001));
       float win=1.-smoothstep(.124,.28,length(mullion));
       pool+=skylight*win*shine*.448;
     }
     outgoingLight=mix(base,(ambient+pool)*lightScale,envelope);
   }
 }
#endif
`

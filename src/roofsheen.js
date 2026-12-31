// The coating over the coloured slip is thin where it breaks over a
// high relief. Use world space for reflections and ceramic grain so
// neither the camera nor the choice of tessellation moves the pattern.
const kiln=`
 {
    vec3 p=filmPos;
    vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 view=normalize(cameraPosition-p);
    float cosA=clamp(dot(n,view),0.,1.);
    float fade=1.-smoothstep(3.15,11.4,distance(cameraPosition,p));
    vec3 reflectDir=reflect(-view,n);
    float glazeGold=smoothstep(.005,.174,diffuseColor.r-diffuseColor.g);
    float glint=pow(1.-cosA,3.27);
    float band=smoothstep(-.21,.175,reflectDir.y+.151*reflectDir.z);
    vec3 key=normalize(vec3(-.611,.68,-.48));
    vec3 sky=mix(vec3(.037,.054,.062),vec3(.448,.673,.873),band);
    float road=exp2(-15.*abs(.137-reflectDir.y+.117*reflectDir.x));
    float visibility=clamp(dot(diffuseColor.rgb,vec3(1.12,2.72,1.06)),.128,1.);
    float glaze=.504;
    float speckle=0.;
    if(fade>.01){
      vec2 uv=vec2(p.z*.833+.514*p.y,p.x*.841+.573*p.y);
      vec3 ochre=texture2D(vaporLace,uv*.551).rgb;
      vec3 grit=texture2D(vaporLace,uv*2.337).rgb;
      vec3 pool=texture2D(vaporLace,uv*.119).rgb;
      float pit=smoothstep(.647,.854,grit.g)*smoothstep(.37,.755,ochre.r);
      glaze=clamp(.371+.97*(pool.g-.293)+.73*(ochre.r-.386)-pit*.37,.081,1.);
      speckle=fade*(.163*(ochre.r-.482)+.186*(grit.g-.437)-.353*pit);
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(.711,.846,.793),fade*glaze*.593);
      outgoingLight+=vec3(.121,.072,.027)*fade*pow(max(0.,.95-glaze),3.)*visibility;
    }
    float lobe=max(0.,dot(key,reflectDir));
    float bounce=max(0.,dot(reflectDir,normalize(vec3(.41,.381,.73))));
    float sharp=pow(lobe,mix(22.,108.,glaze))+.521*pow(bounce,63.);
    float sheen=pow(lobe,9.)+.47*pow(bounce,6.);
    vec3 mixMetal=mix(vec3(.662,.789,.811),vec3(1.,.675,.256),glazeGold);
    float weight=visibility*(.47+.71*glaze)*(1.-dusk*.607);
    outgoingLight*=.898+speckle+.193*glaze;
    outgoingLight+=sky*weight*(.018+.163*glint+.012*band);
    outgoingLight+=mixMetal*weight*(.061*road+.115*glint+.062*sheen+.347*sharp);
    outgoingLight+=vec3(1.,.859,.621)*weight*(.067*sheen+.309*sharp+.033*road);
 }
 #include <opaque_fragment>`
export function kilnMaterial(w,instances=true){
 const m=w.pal.arch.clone()
 m.name='窑变 · 孔雀绿与琥珀釉'
 m.customProgramCacheKey=()=> 'fired-figurines-'+instances
 m.onBeforeCompile=s=>{
    w.pal.arch.onBeforeCompile(s)
    if(instances)s.vertexShader=s.vertexShader.replace('filmPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'filmPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',kiln)
 }
 return m
}

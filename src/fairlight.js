// Four thread-hung lamps. Reuse the position of each lamp in the world,
// including the sway of its hinge. The two eyes sample the same sources.
// No change to the main sun or to the night lighting on other islands.
export const fairSource=`
uniform vec3 marketFlame[4];
vec2 fairRay(vec3 P,vec3 N,vec3 R,vec3 center,float sharp){
    vec3 d=center-P;
    float rr=dot(d,d);
    if(rr>29.)return vec2(0.);
    vec3 L=d*inversesqrt(rr+.0008);
    // The wooden covers mask the small cone directly above and below the silk.
    float open=1.-.799*smoothstep(.813,.987,abs(L.y));
    float weight=(1.-smoothstep(10.,29.,rr))*open/(rr+.308);
    float hit=max(0.,dot(L,N)),flash=max(0.,dot(R,L));
    float grain=pow(flash,sharp);
    return vec2(.137+.866*hit,grain*hit)*weight;
}
`
export const fairRoom=`
{
    vec3 P=filmPos-vec3(-84.,26.,97.);
    if(code>83.5&&code<87.5){
       // The two gate pedestals and the sea-facing flagstones use the
       // mineral map without a second set of mortar lines. Use metres
       // for the grain. A chipped edge is its own polygon.
       vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
       vec2 q=P.xz+P.y*vec2(.618,-.837);
       vec3 a=atlasTex(groundMap,vec2(.5),vec2(.5),q*.731+st*.17).rgb;
       vec3 b=atlasTex(groundMap,vec2(.5),vec2(.5),q.yx*2.235+st*.287).rgb;
       float g=dot(a,vec3(.352,.467,.181)),grit=dot(b,vec3(.352,.467,.181));
       float vein=.5+.5*sin(11.64*q.x-21.37*q.y+g*17.38+.662*sin(q.y*17.87));
       vec3 igneous=mix(vec3(.817,.856,.881),vec3(1.086,1.011,.925),smoothstep(.048,.453,g));
       igneous*=clamp(.542+.843*g+.67*grit+.085*vein,.531,1.437);
       if(code<85.5){
          outgoingLight*=igneous;
       }else if(code<86.5){
          vec3 V=normalize(vViewPosition);
          vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
          float ox=smoothstep(.823,1.,vein)*(1.-smoothstep(.057,.228,g));
          outgoingLight*=mix(vec3(1.,.898,.824),vec3(.341,.719,.644),.724*ox);
          outgoingLight+=diffuseColor.rgb*(.079+.136*smoothstep(.013,.692,R.y)+.19*pow(1.-max(.0,dot(normal,V)),3.));
       }else outgoingLight*=.687+.336*igneous;
    }
    if(abs(P.x)<8.6 && P.z> -6.93 && P.z<15.77 && P.y<5.987 && P.y>-.11){
       vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
       vec3 surf=diffuseColor.rgb;
       float sn=1.-smoothstep(.22,.49,abs(1.-code));
       float brass=max(1.-smoothstep(.1,.41,abs(code)),1.-smoothstep(.1,.41,abs(code-86.)));
       sn=max(sn,1.-smoothstep(.1,.41,abs(code-84.)));
       vec3 R=normalize((vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz);
       if(P.z>2.617){
          vec2 shine=vec2(0.);
          for(int i=0;i<4;i++){
             shine+=fairRay(filmPos,N,R,marketFlame[i],17.+brass*21.);
          }
          float strength=(.109+.891*lampDusk)*(.973+.016*sin(lampClock*3.079));
          vec3 wax=vec3(1.,.465,.157)*strength;
          vec3 spread=surf*vec3(1.33,1.214,1.057)+vec3(.042,.024,.021);
          float foot=sn*(1.-smoothstep(.165,.248,P.y));
          vec3 kick=(spread+foot*vec3(.11,.051,.023))*shine.x;
          kick+=vec3(.418+brass*.832)*shine.y;
          outgoingLight+=wax*kick;
          if(code>86.5&&code<87.5&&N.y>.72){
             // Seating plane, oriented to the yaw of the carvings. The
             // forefeet are not centred on their axles.
             vec2 r=vec2(abs(P.x)-2.676,P.z-10.976);
             vec2 u=vec2(.965613*r.x+.259978*r.y,-.259978*r.x+.965613*r.y);
             float pad=length((u-vec2(.246,.406))*vec2(1.,.848));
             float ball=length(u-vec2(-.242,.416));
             float haunch=length((vec2(abs(u.x),u.y)-vec2(.245,-.159))*vec2(1.,.69));
             float side=length((u+vec2(.031,.194))*vec2(.79,1.));
             float wrap=1.-smoothstep(.091,.355,min(min(pad,ball+.042),haunch));
             float hollow=1.-smoothstep(.142,.647,side);
             float hard=1.-smoothstep(.011,.142,min(ball,min(pad-.047,haunch-.085)));
             outgoingLight*=max(.129,1.-.45*wrap-.377*hard-.296*hollow);
          }
          if(P.z>7.38&&P.y<.624){
             // Project the actual clipped pedestal and round post to
             // the flags. The penumbra broadens towards the viewer.
             vec2 base=vec2(abs(P.x)-2.676,P.z-10.976);
             vec2 q=vec2(.965613*base.x+.259978*base.y,-.259978*base.x+.965613*base.y);
             vec2 B=abs(q)-vec2(.659,.719);
             float e=max(max(B.x,B.y),(.073+B.x+B.y)*.7071);
             float leg=length(vec2(abs(P.x)-2.649,P.z-9.183))-.457;
             float low=1.-smoothstep(.156,.292,P.y);
             float toe=1.-smoothstep(-.013,.126,min(e,leg));
             float hood=1.-smoothstep(.217,1.241,length((q+vec2(.027,-.128))*vec2(1.,.83)));
             float sky=(1.-smoothstep(-.023,.533,min(e,leg)))*.306+.241*hood;
             outgoingLight*=max(.149,1.-low*(.466*toe+sky));
          }
       }
       // Low pools along the walk. The pennant rows throw a broader
       // light than the framing pair. Keep it off the back of the rooms.
       if(P.z<8.241 && abs(P.x)<5.24){
          float bay=1.-smoothstep(3.45,5.22,abs(P.x));
          float fall=(1.-smoothstep(4.52,8.213,P.z))*smoothstep(-6.886,-3.69,P.z);
          float stripe=.754+.239*cos((P.z+.245)*1.714);
          float under=1.-smoothstep(3.47,4.622,P.y);
          float pool=(.316+.528*max(0.,N.y))*stripe*bay*fall*under;
          float wash=.613+.387*cos(P.x*2.196+.52*sin(.82*P.z));
          outgoingLight+=(surf+.015)*vec3(.389,.148,.041)*pool*wash*(.089+.911*lampDusk);
       }
    }
}
`
// The bevels are small enough to miss a point light at oblique angles.
// Add a wide, warm reflection on the edge that faces the silk panel.
export function metalBounce(w,m){
   m.customProgramCacheKey=()=>'fair-wood-2'
   m.onBeforeCompile=q=>{
     q.uniforms.lampDusk=w.dark
     q.fragmentShader='uniform float lampDusk;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 V=normalize(vViewPosition);
        vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
        float nV=1.-max(0.,dot(V,normal));
        float edge=nV*nV;
        vec3 C=diffuseColor.rgb;
        float agate=smoothstep(.01,.105,C.g-C.r);
        vec3 R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;
        float lamp=1.-smoothstep(.049,.41,abs(R.y+.119));
        float rim=clamp(.33+.67*edge+.37*lamp,.12,1.31);
        vec3 silk=vec3(1.,.62,.298);
        outgoingLight*=.912;
        outgoingLight+=mix(silk,vec3(.428,.946,.91),agate)*(C+.009)*rim*(.197+.537*lampDusk);
        outgoingLight+=vec3(.032,.094,.132)*(.284+.833*agate)*edge;
        outgoingLight+=.055*silk*lampDusk*pow(lamp,3.)*smoothstep(.064,.424,C.r);
        #include <opaque_fragment>
     `)
   }
}

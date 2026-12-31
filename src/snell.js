// Critical angle of a water/air interface. Sky seen inside the window
// fades to reflection of the submerged scene. Stereo and compact draws
// use the local wave field, never the projection from a different eye.
export const snell=`
   vec3 normal=normalize(vec3(.093*ripple.x+.019*w,.995,.147*ripple.y+.093*(n-.763)));
   float ci=clamp(dot(-v,normal),0.,1.);
   float transmitted=1.-1.77689*(1.-ci*ci);
   float ct=sqrt(max(0.,transmitted));
   float rs=(1.333*ci-ct)/max(.00001,1.333*ci+ct);
   float rp=(1.333*ct-ci)/max(.00001,1.333*ct+ci);
   float edge=max(.028,min(.108,fwidth(transmitted)*1.52));
   float pane=smoothstep(-edge,edge,transmitted);
   float F=mix(1.,.5*(rs*rs+rp*rp),pane);
   float fresnel=.984*F;
   float sun=pow(smoothstep(.14,.97,n*.65+.17*w),4.);
   float distanceInWater=length(cameraPosition-at);
   float depth=min(1.,distanceInWater*.149);
   vec3 fog=mix(vec3(.019,.154,.154),vec3(.022,.092,.157),ink)*tint;
   vec3 turbulent=vec3(.057,.13,.107)*(n-.502+w*.106);
   vec3 sheen=fog*(1.21-.679*depth)+(turbulent+sun*vec3(.062,.107,.077))*tint;
   vec3 ref=texture2D(skyWater,clamp(lookup,.0,1.)).rgb;
   float viewEdge=smoothstep(0.,.086,min(min(lookup.x,lookup.y),min(1.-lookup.x,1.-lookup.y)));
   float k=reflectance*viewEdge;
   vec3 answer=mix(sheen,ref*vec3(.61,.872,.834)+fog*.235,k*.931);
   answer=mix(answer,fog,1.-exp(-distanceInWater*mix(.16,.084,ink)));
   answer+=tint*vec3(.078,.104,.072)*(1.-smoothstep(.0,.062,abs(transmitted)))*(.39+.61*sun);
   vec3 daylight=vec3(.29,.54,.58)*tint;
   float haze=.147+.237*(1.-ci)+.279*depth;
   vec3 under=mix(daylight*haze,answer,fresnel);
   float alpha=mix(haze,1.,fresnel);
   gl_FragColor=vec4(max(vec3(.0),under/alpha),alpha);
`

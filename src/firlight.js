// Quartersawn grain and a worn oil finish. UVs are laid in metres along
// the length of each board. The muted reflection is evaluated in world
// coordinates and stays put when the viewer turns either eye.
export const firLight=`
 #ifndef RIDGE_MIST
 vec3 timberWax=vec3(1.);
 if(code>70.5&&code<71.5){
   vec2 board=st*vec2(.214,.982);
   vec2 woodOrigin=vec2(.5,0.);
   vec3 wide=atlasTex(groundMap,woodOrigin,vec2(.5),board).rgb;
   vec3 curl=texture2D(vaporLace,board*vec2(.219,.157)).rgb;
   float wear=clamp(1.681*curl.g-.159,.0,1.);
   float grain=st.y*534.63+sin(12.14*st.x+78.6*st.y)*1.691+26.17*curl.r;
   float atten=1.-smoothstep(.458,3.438,fwidth(grain));
   vec2 ripple=vec2(.0012,.00781)*(curl.gb-.46);
   vec3 split=atlasTex(groundMap,woodOrigin,vec2(.5),board*vec2(1.923,2.46)+ripple).rgb;
   float polish=dot(wide,vec3(.38,.52,.1));
   float vessel=clamp(1.03+.47*(split.r-.227)+.047*sin(grain)*atten,.608,1.353);
   vec3 wax=wide*vec3(.76,.786,.847)+split*vec3(.243,.302,.344);
   timberWax=wax*vessel*vec3(.861,1.114,1.13);
   outgoingLight*=timberWax;
   vec3 dir=normalize(cameraPosition-filmPos);
   vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);
   nw.xz+=vec2(curl.r-.442,curl.g-.478)*.042;
   nw=normalize(nw);
   vec3 rv=reflect(-dir,nw);
   float edge=pow(1.-clamp(dot(nw,dir),0.,1.),3.99);
   float softness=clamp(.387+1.17*polish+.271*wear,.246,1.);
   float local=1.-smoothstep(14.,46.,length(cameraPosition-filmPos));
   float grainSpec=local*(.342+.65*softness)*vessel;
   vec3 bleed=mix(vec3(.019,.027,.042),vec3(.414,.542,.689),smoothstep(.044,.696,rv.y));
   float sun=max(0.,dot(rv,normalize(vec3(-156.,139.,-103.))));
   float sunbeam=pow(sun,25.)*.076+pow(sun,164.)*.138;
   vec2 q=filmPos.xz-vec2(0.,40.263);
   vec3 light=vec3(.955,.762,.512)*sunbeam*(1.-dusk);
   if(abs(q.x)<7.98&&abs(q.y)<5.272&&filmPos.y<7.8){
      float upper=step(4.,filmPos.y);
      vec2 sides=(vec2(7.511,5.101)-sign(rv.xz)*q)/max(abs(rv.xz),vec2(.001));
      float depth=min(sides.x,sides.y);
      vec2 pt=q+depth*rv.xz;
      float h=depth*rv.y;
      float along=sides.x<sides.y?pt.y*2.842:pt.x*3.13;
      float ribs=.636+.302*cos(2.*along)+.148*cos(4.*along);
      float panel=smoothstep(.028,1.338,h)*(1.-smoothstep(1.74,3.817,h));
      float window=sides.x<sides.y?1.-smoothstep(.021,3.241,abs(pt.y)):1.-smoothstep(.141,1.837,abs(abs(pt.x)-6.016));
      float exposed=panel*max(.13,max(ribs*.472,window));
      bleed=mix(vec3(.118,.044,.025),vec3(.78,.856,1.),exposed);
      light=light*.168;
      vec2 lamp=q+rv.xz*2.712/max(.021,rv.y);
      float A=dot(lamp-vec2(2.015,mix(1.801,-2.027,upper)),lamp-vec2(2.015,mix(1.801,-2.027,upper)));
      vec2 B=vec2(lamp.x+3.43,abs(lamp.y+.263)-mix(2.064,1.764,upper));
      float gleam=exp(-min(A,dot(B,B))*.731);
      light+=vec3(1.,.611,.217)*(.032+.073*dusk)*gleam;
   }
   outgoingLight+=((.027+.226*edge)*bleed*(1.-.611*dusk)+light)*grainSpec;
 }
 #endif
`

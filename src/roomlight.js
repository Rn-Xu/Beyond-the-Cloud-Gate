// Local radiance field of the timber house. Samples are anchored to the
// building. Both eyes, static props and visitors share the same response.
// The three channels are daylight, six-lantern light, and ambient visibility.
export const indoorData={value:null}
export const indoorSampler=`
uniform sampler2D roomField;
vec3 panelProbe(float y,vec2 q){
   vec2 cell=vec2(mod(y,8.),floor(y*.125))*vec2(192.,136.);
   return texture2D(roomField,(cell+q)*vec2(1./2048.,1./2048.)).rgb;
}
vec3 houseProbe(vec3 p){
   vec3 q=clamp((p-vec3(-8.16,.394,34.483))*(1./.085),vec3(.5),vec3(191.5,95.49,135.5));
   float row=floor(q.y-.5);
   vec3 a=panelProbe(row,q.xz);
   vec3 b=panelProbe(row+1.,q.xz);
   return mix(a,b,q.y-.5-row);
}
`
export const indoorResponse=`
 #ifndef RIDGE_MIST
 if(d<47.&&abs(filmPos.x)<8.118&&abs(filmPos.z-40.263)<5.741&&height>.436&&height<8.399){
   vec3 roomI=houseProbe(filmPos);
   vec2 wall=vec2(8.118,5.741)-abs(filmPos.xz-vec2(0.,40.263));
   float veil=smoothstep(.0,.637,min(wall.x,wall.y))*
              smoothstep(.436,.578,height)*(1.-smoothstep(8.11,8.399,height))*(1.-smoothstep(32.,47.,d));
   float day=roomI.r;
   float incandescent=roomI.g;
   float openness=smoothstep(.247,.868,roomI.b);
   vec3 c0=c;
   float tone=dot(c,vec3(.319,.552,.129));
   float high=smoothstep(.554,.972,tone);
   vec3 win=mix(vec3(.804,.824,.91),vec3(.896,.937,1.083),dusk);
   win+=mix(vec3(.41,.52,.62),vec3(.067,.163,.341),dusk)*day;
   vec3 apricot=vec3(1.,.583,.237);
   float flame=incandescent*(.866+.116*sin(2.341*airT+filmPos.x*.45)+.018*sin(7.928*airT+filmPos.z));
   float warmArea=.082+(.109+.077*dusk)*flame;
   vec3 woods=c*win+vec3(.043,.057,.072)*day;
   woods+=(1.-min(c,vec3(.994)))*(apricot*warmArea+vec3(.012,.019,.028));
   woods+=flame*(vec3(.081,.039,.016)+apricot*c*(.331+.51*dusk)+vec3(.089,.039,.004)*dusk);
   float contact=mix(.566,1.031,openness);
   vec3 relief=mix(vec3(.949,.973,1.058),vec3(1.),openness);
   c=mix(c0,woods*contact*relief,veil*(1.-high*.538));
 }
 #endif
`

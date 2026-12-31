// Light from the four cabinet doors, measured in metres from their tables.
// These uniforms are driven by the shutter animation, never by a camera.
// Use the same calculation in both eyes and in the reflected view.
import {T} from './base'
// The lamp lights the surface facing its paper screen, including the
// shutters as they fold. Use the same metre-space source in both eyes.
// Materials here are local to a seasonal cabinet. No extra point lights
// on the whole island and no glow polygons across the window.
export function cabinetLight(w,center,k,tone,materials){
 const bulb={value:0},tint={value:new T.Color(tone)}
 for(let m of materials){
    m.onBeforeCompile=s=>{
       s.uniforms.paperLight=bulb
       s.uniforms.paperSite={value:center}
       s.uniforms.paperColor=tint
       s.uniforms.paperNight=w.dark||{value:0}
       s.vertexShader='varying vec3 cabinetWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
         vec4 idPos=vec4(transformed,1.);
         #ifdef USE_INSTANCING
            idPos=instanceMatrix*idPos;
         #endif
         cabinetWorld=(modelMatrix*idPos).xyz;
         #include <project_vertex>`)
       s.fragmentShader='varying vec3 cabinetWorld; uniform vec3 paperSite,paperColor; uniform float paperLight,paperNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 p=cabinetWorld-paperSite;
          vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
          vec3 eye=normalize(cameraPosition-cabinetWorld);
          // The small white patch of sky behind the miniature illuminates
          // the rim. Light reflected by the lower rail reaches the front.
          vec3 source=vec3(.018,.047,-.119)-p;
          float opening=paperLight/(1.+4.7*dot(source,source));
          vec3 d=normalize(source+vec3(.001));
          float a=dot(n,d);
          float outside=smoothstep(.147,.209,p.z);
          float r=pow(1.-clamp(dot(n,eye),0.,1.),2.7);
          float bright=pow(max(.0,dot(reflect(-eye,n),d)),32.);
          float ambient=clamp(.517+.394*n.y+.09*n.z,.08,1.);
          float g=smoothstep(.013,.291,diffuseColor.r-diffuseColor.b);
          float edge=smoothstep(.41,.495,abs(p.x));
          vec3 front=vec3(.91,.812,.691)*(.11+.41*paperNight);
          vec3 core=mix(vec3(1.,.672,.379),paperColor,.34);
          vec3 heat=core*(.771+paperNight*.557)*(.34+.89*max(.0,a))*(1.-outside*.732);
          vec3 relief=front*(.19+.731*ambient+.14*r)+heat;
          vec3 varnish=mix(vec3(.031,.097,.124),vec3(.531,.247,.076),g);
          float curb=1.-.49*smoothstep(.369,.479,abs(p.x))*(1.-outside);
          float foot=smoothstep(-.667,-.537,p.y);
          float wide=pow(max(0.,dot(n,normalize(vec3(-.73,.29,.508)+eye))),22.);
          float fleck=(.242+.486*g)*(bright+.491*wide)*(.16+opening);
          float env=.32+.68*paperNight;
          outgoingLight=outgoingLight*(.884+.116*foot-.072*edge);
          outgoingLight+=curb*(.677+.323*foot)*(diffuseColor.rgb*relief*opening+
                varnish*(.179+.321*r)*outside*env+core*(.079*r+fleck)*(.219+.781*paperLight));
          #include <opaque_fragment>`)
    }
    m.customProgramCacheKey=()=>'cabinetLight35'
 }
 return h=>bulb.value=h
}
export const fourFires={value:new T.Vector4(0,0,0,0)}
export const smallFire={value:0}
export const galleryField=`
uniform vec4 fourFires;
uniform float smallFire;
float bookShade(vec2 p,vec2 b,float edge){
    vec2 h=abs(p)-b;
    float d=length(max(h,vec2(0.)))+min(max(h.x,h.y),0.);
    return 1.-smoothstep(-edge*.33,edge,d);
}
`
export const galleryResponse=`
#ifndef RIDGE_MIST
 if(abs(abs(filmPos.x-89.)-10.857)<2.08&&filmPos.y>22.05&&filmPos.y<33.24&&abs(filmPos.z+30.29)<2.17){
    // One hemisphere of cool window light, one warm or cool opening.
    float dx=filmPos.x-89.,h=filmPos.y-22.;
    bool left=dx<0.,upper=h>=4.391,high=h>8.206;
    float table=upper?.762:(left?.751:.774);
    float y=h-(high?8.20752:upper?4.39342:.141);
    vec3 q=vec3(dx+(left?10.857:-10.857),y,filmPos.z+30.+(upper?(high?1.33378:1.52089):(left?1.583:1.691)));
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 V=normalize(cameraPosition-filmPos);
    vec3 delta=(upper?vec3(-.076,1.412,.312):left?vec3(0.,1.544,0.):vec3(-.893,2.018,.611))-q;
    float power=upper?(left?(high?fourFires.y:fourFires.x):(high?fourFires.w:fourFires.z)):
                (left?.533+smallFire*.537:.104);
    vec3 c=upper?(left?(high?vec3(.641,1.,.844):vec3(1.,.568,.318)):
                       (high?vec3(.618,.83,1.):vec3(1.,.645,.294))):
                  (left?mix(vec3(1.,.582,.234),vec3(.372,.812,1.),dusk):vec3(1.,.64,.31));
    float nearD=dot(delta,delta);
    vec3 L=delta*inversesqrt(.0001+nearD);
    float view=1.-smoothstep(9.,19.,distance(cameraPosition,filmPos));
    float extent=(1.-smoothstep(1.32,1.961,abs(q.x)))*(1.-smoothstep(1.54,2.57,abs(q.z)))*smoothstep(.018,.39,y)*(1.-smoothstep(2.37,2.78,y));
    float falloff=1./(1.+2.4*nearD);
    float emitter=(.036+power*(.737+.907*dusk))*falloff;
    float lambert=max(0.,dot(L,N));
    float rim=1.-max(0.,dot(V,N));
    float glaze=1.-step(.37,abs(code-72.));
    float bronze=1.-step(.37,abs(code-73.));
    float highlight=pow(max(0.,dot(N,normalize(L+V+vec3(.0001)))),22.+96.*glaze+49.*bronze);
    vec3 wet=(.059+.117*bronze+.173*glaze)*c*highlight*power/(.357+nearD);
    float door=max(0.,dot(N,vec3(.274,.43,.86)));
    vec3 blue=mix(vec3(.137,.144,.152),vec3(.057,.084,.146),dusk);
    vec3 shade=mix(vec3(.831,.873,.927),vec3(.854,.886,.953),dusk);
    vec3 natural=diffuseColor.rgb*(blue*(.178+.699*door)+c*emitter*(.208+.922*lambert));
    vec3 shine=(.132+.871*rim*rim)*emitter*c*(.043+.129*glaze+.047*bronze);
    // Varnish receives the local light through the oiled grain too.
    vec3 wax=abs(code-71.)<.41?clamp(timberWax*vec3(1.862,2.031,2.31),vec3(.024),vec3(.944)):vec3(1.);
    vec3 tint=outgoingLight*shade+natural*wax+wet+shine*(.161+.839*wax);
    float volume=1.;
    if(upper){
       if(abs(code-84.)<.411){
          vec3 lacquer=texture2D(vaporLace,q.xy*vec2(.433,.793)).rgb;
          vec3 flecks=texture2D(vaporLace,q.xy*vec2(2.956,2.227)).rgb;
          float w=smoothstep(.53,.81,flecks.x*.57+flecks.z*.43);
          tint*=.907+.127*lacquer.y+.068*flecks.x;
          tint+=w*(.015+.027*rim+.191*highlight)*vec3(1.,.647,.249)*(.56+power*.44);
       }
       // Bounce from the painted doors is most visible on the shelf and
       // the jambs just ahead of them. Opaque leaves shield the backboard.
       if(q.z<-.202)tint=mix(outgoingLight*.83,tint,.23);
       float seal=bookShade(q.xy-vec2(.642,1.661),vec2(.246,.397),.074);
       if(q.z<-.336)tint*=1.-.437*seal;
       if(q.z<-.312&&y<1.51){
          float rear=bookShade(q.xy-vec2(.725,.849),vec2(.151,.091),.187);
          tint*=1.-.376*rear;
       }
    }
    if(abs(y-table)<.012&&N.y>.47){
       vec2 pot=upper?vec2(.671,.047):vec2(.783,.018);
       vec2 P=q.xz;
       float bottle=left&&!upper?0.:1.;
       float r=upper?.112:.08;
       float roundBase=1.-smoothstep(r*.49,r*1.47,length(P-pot));
       float body=1.-smoothstep(r*.48,r*2.6,length((P-pot-vec2(.047,-.049))*vec2(.87,1.28)));
       float lampShadow=1.-smoothstep(r*.4,r*2.06,length((P-pot-vec2(.119,-.051))*vec2(.756,1.19)));
       volume*=1.-bottle*(.37*roundBase+.32*body+.168*power*lampShadow);
       vec2 folio=upper?vec2(.279,.057):left?vec2(.757,-.049):vec2(.409,.039);
       vec2 ext=upper?vec2(.144,.168):left?vec2(.164,.207):vec2(.154,.165);
       vec2 p=P-folio;
       if(!upper&&left)p=mat2(.9907,-.1366,.1366,.9907)*p;
       float book=bookShade(p,ext,.034);
       float letters=bookShade(p-vec2(.039,-.032),ext,.092);
       volume*=1.-.484*book-.281*letters;
       if(upper){
          float box=bookShade(P-vec2(-.419,-.051),vec2(.461,.218),.105);
          volume*=1.-.48*box;
          float flood=bookShade(P-vec2(-.431,.227),vec2(.296,.045),.217);
          tint+=.091*c*power*flood*(diffuseColor.rgb+.043)*wax;
       }else{
          vec2 roll=P-(left?vec2(-.733,.005):vec2(-.389,.029));
          roll=left?mat2(.041,.999,-.999,.041)*roll:mat2(.987,.158,-.158,.987)*roll;
          float scroll=bookShade(roll,vec2(left?.244:.341,.067),.061);
          volume*=1.-.46*scroll;
          if(left)volume*=.436+.564*smoothstep(.24,.387,length(P));
       }
    }
    if(y>=table&&y<table+.043&&(glaze+bronze>.1||code==75.))volume*=.661+.339*smoothstep(.0,.043,y-table);
    outgoingLight=mix(outgoingLight,tint*max(.161,volume),view*extent);
 }
#endif
`

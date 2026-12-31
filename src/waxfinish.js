// Shared varnish for the new joinery. The paper thread pattern lives
// in panel coordinates, so it follows a sliding screen and both eyes.
export const waxFinish=`
 #ifndef RIDGE_MIST
 if(code>31.5&&code<66.5){
    vec3 vn=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 eyeDir=normalize(cameraPosition-filmPos);
    vec3 rv=reflect(-eyeDir,vn);
    float edgeCos=1.-clamp(dot(eyeDir,vn),0.,1.);
    if(code<64.5){
       float slot=floor(code+.5)-32.;
       vec2 pUv=vec2(mod(slot,8.),floor(slot/8.));
       vec2 castAt=(pUv+clamp(st,vec2(.003),vec2(.997)))/vec2(8.,4.);
       float lapShade=slot>31.5?0.:texture2D(sashRelief,castAt).r;
       vec2 a=min(st,1.-st);
       vec2 h=st-.5;
       vec3 raw=texture2D(vaporLace,st*vec2(2.39,3.37)).rgb;
       vec3 cotton=atlasTex(groundMap,vec2(.5),vec2(.5),st*vec2(2.4,2.27)).rgb;
       vec2 p=st*vec2(160.,215.);
       vec2 w=sin(p*6.283+raw.rg*3.8)*(1.-smoothstep(vec2(.15),vec2(.58),fwidth(p)));
       float s=clamp(.834+.147*raw.r+.091*raw.g+.244*cotton.b+.046*dot(w,vec2(.75)),.678,1.138);
       float frame=.708+.292*smoothstep(.008,.121,min(a.x,a.y));
       float stain=.931-.249*smoothstep(.171,.574,length(h));
       float nightLight=.429+.414*exp(-dot(h,h)*5.4)+.142*(.61-st.y);
       float amber=.54+.44*smoothstep(.212,.866,st.y);
       vec3 sheet=mix(vec3(.917,.721,.492)*stain*amber,vec3(1.243,.626,.284)*nightLight,dusk);
       outgoingLight=(diffuseColor.rgb*sheet*s*frame+min(outgoingLight,vec3(.806))*(.105-.072*dusk))*(1.-.723*lapShade);
    }else{
       vec2 t=st*vec2(1.211,1.869);
       vec3 raw=texture2D(vaporLace,t*.83).rgb;
       vec3 skyLight=mix(vec3(.046,.032,.027),vec3(.328,.443,.602),smoothstep(-.171,.48,rv.y));
       vec3 warmLight=mix(vec3(.958,.824,.655),vec3(.573,.349,.211),dusk);
       float sun=max(0.,dot(rv,normalize(vec3(-.634,.568,-.416))));
       float lantern=max(0.,dot(rv,normalize(vec3(.464,.481,.719))));
       float rim=exp(-abs(rv.y-.239-.182*rv.x)*14.);
       if(code<65.5){
          vec3 board=atlasTex(groundMap,vec2(.5,.0),vec2(.5),t.yx*.723).rgb;
          float wave=dot(st,vec2(151.46,5.191))+raw.r*2.381+sin(st.y*18.+raw.g*2.)*1.752;
          float vein=sin(wave)*(1.-smoothstep(.921,3.362,fwidth(wave)));
          float grain=.564+dot(board,vec3(.573,.534,.392))+.042*vein+.138*(raw.g-.436);
          float patina=smoothstep(.612,1.091,.523*raw.b+.317*board.r+.192*vein);
          vec3 varnish=mix(vec3(1.,1.09,1.125),vec3(1.242,1.147,.976),patina);
          outgoingLight*=varnish*grain;
          outgoingLight+=diffuseColor.rgb*(.053+.082*dusk);
          outgoingLight+=skyLight*(.017+.127*pow(edgeCos,3.7))*(1.-.61*dusk);
          outgoingLight+=warmLight*(.094*pow(sun,66.)+.047*pow(lantern,37.)+.018*rim);
       }else{
          float salt=smoothstep(.396,.836,raw.r*.72+raw.b*.64-.134);
          float occluded=smoothstep(.011,.292,dot(diffuseColor.rgb,vec3(.616,.409,.147)));
          float access=.176+.824*occluded;
          float wide=smoothstep(-.16,.41,rv.y+.21*rv.x);
          float horizon=exp2(-abs(rv.y-.14+.121*rv.z)*18.);
          float card=exp2(-abs(.682*rv.x-.531*rv.z+.207)*12.)*wide;
          float broken=.91+.231*(raw.r-.7)+.104*(raw.b-.5);
          vec3 bronze=mix(vec3(.916,.662,.395),vec3(.298,.495,.457),salt*.483);
          float glow=pow(sun,6.94)+.579*pow(lantern,9.);
          float highlight=pow(sun,119.)+.57*pow(lantern,104.);
          vec3 tarnish=mix(vec3(.72,.395,.242),vec3(.139,.271,.244),salt*.883);
          vec3 wash=mix(tarnish,bronze,.24+.76*occluded);
          outgoingLight*=.371+.161*raw.g+.092*wide;
          outgoingLight+=wash*(.012+.188*glow+.067*rim+.256*pow(edgeCos,3.2)+.202*horizon+.244*card+.124*wide)*access*broken*(1.-.611*dusk);
          outgoingLight+=vec3(.784,.837,.936)*.151*horizon*wide*access;
          outgoingLight+=warmLight*(.012+.98*highlight+.18*pow(lantern,26.))*access*(1.-.506*salt);
       }
    }
 }
 #endif
`

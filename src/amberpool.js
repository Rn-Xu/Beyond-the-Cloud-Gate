// The bridges and the eaves are exposed to moonlight and need a
// directional response on raking wood. The interior uses its own bake.
// Share the physical centre and wobble of each lantern across both eyes.
import {T,cos,sin} from './base'
export const gardenFire={value:Array.from({length:22},()=>new T.Vector4(0,0,0,0))}
export function flames(all){
 const map=[f=>f.bridge,f=>!f.bridge&&!f.hanging,f=>f.hanging&&!f.inside&&f.x<10,f=>f.hanging&&!f.inside&&f.x>=10]
 const offsets=[0,8,12,20]
 for(let k=0;k<4;k++){
    const group=all.filter(map[k])
    for(let i=0;i<group.length;i++){
       const target=gardenFire.value[offsets[k]+i],f=group[i]
       if(!target)continue
       f.fire=target;target.set(f.at.x,f.at.y,f.at.z,f.size*f.size)
    }
 }
}
export function lamplight(f,M,t){
 if(!f.fire)return
 const m=M.elements,pulse=1+.039*sin(3.893*t+f.phase)+.026*cos(5.91*t-.384*f.phase)
 f.fire.set(m[12],m[13],m[14],f.size*f.size*pulse)
}

export const flameSource=`
#ifndef RIDGE_MIST
uniform vec4 gardenFire[22];
// The broad band is a paper cylinder. Top and foot are opaque but can
// still kick a little bounced light back onto the stone plinth and rail.
vec2 wickResponse(vec4 source,vec3 P,vec3 N,vec3 reflected,float polish){
   vec3 delta=source.xyz-P;
   float d2=dot(delta,delta);
   if(d2>20.25)return vec2(0.);
   vec3 L=delta*inversesqrt(max(.0001,d2));
   float screen=1.-.791*smoothstep(.746,.988,abs(L.y));
   float energy=source.w*(1.-smoothstep(6.88,20.25,d2))*screen/(.147+d2);
   float facing=max(dot(L,N),0.);
   float image=max(.0,dot(reflected,L));
   float value=pow(image,14.+polish*37.);
   float broad=pow(image,6.);
   float rim=.107+.893*facing;
   return vec2(rim,(value+.123*broad)*(.178+.822*facing))*energy;
}
#endif
`
export const flameResponse=`
#ifndef RIDGE_MIST
 if(dusk>.032&&filmPos.z>8.&&filmPos.z<46.1&&abs(filmPos.x)<17.4&&filmPos.y>-.48&&filmPos.y<8.836){
    vec3 loc=filmPos;
    vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
    vec3 view=normalize(cameraPosition-loc);
    vec3 reflected=reflect(-view,wn);
    float metal=(abs(code-66.)<.45||abs(code-73.)<.45)?1.:.0;
    float polish=(abs(code-71.)<.45||abs(code-65.)<.45)?.736:abs(code-14.)<.45?.655:metal;
    vec2 signal=vec2(0.);
    if(loc.z<34.71&&abs(loc.x)<6.11&&loc.y<6.83){
       float bridge=(loc.z-12.52)/17.599;
       float tread=.031+.79*sin(3.14159*clamp(bridge,0.,1.));
       float occlusion=smoothstep(-.25,-.019,loc.y-tread);
       if(occlusion>.0){
         for(int i=0;i<8;i++)signal+=wickResponse(gardenFire[i],loc,wn,reflected,polish)*occlusion;
       }
    }
    if(loc.z>25.78&&loc.z<35.326&&abs(loc.x)<8.28&&loc.y<5.811){
       float occlusion=1.-smoothstep(34.96,35.321,loc.z);
       for(int i=8;i<12;i++)signal+=wickResponse(gardenFire[i],loc,wn,reflected,polish)*occlusion;
    }
    if(loc.z>29.75&&loc.z<35.339&&abs(loc.x)<9.641){
       float trim=(1.-smoothstep(35.071,35.34,loc.z))*(1.-smoothstep(8.21,8.46,loc.y));
       for(int i=12;i<20;i++){
          vec4 source=gardenFire[i];
          float upstairs=step(5.,source.y);
          float eave=mix(1.-smoothstep(4.142,4.492,loc.y),smoothstep(4.406,4.675,loc.y),upstairs);
          float balcony=smoothstep(2.813,3.613,abs(loc.x));
          signal+=wickResponse(source,loc,wn,reflected,polish)*trim*mix(eave,1.,balcony);
       }
    }
    if(loc.x>8.227&&loc.y<4.41&&loc.z>33.29){
       signal+=wickResponse(gardenFire[20],loc,wn,reflected,polish);
       signal+=wickResponse(gardenFire[21],loc,wn,reflected,polish);
    }
    if(signal.x>.001){
       float di=smoothstep(.033,.951,dusk);
       vec3 honey=vec3(1.,.468,.161);
       float shade=1.-.691*smoothstep(.276,.891,dot(outgoingLight,vec3(.32,.546,.134)));
       vec3 finish=mix(max(diffuseColor.rgb,vec3(.048)),.91*outgoingLight+.048,.313);
       if(abs(code-71.)<.45)finish*=clamp(timberWax*vec3(1.762,2.154,2.274),vec3(.172),vec3(1.24));
       float exposure=signal.x/(.842+signal.x*.69);
       vec3 reflectedWick=vec3(1.,.613,.322)*(.046+.279*polish)*signal.y/(1.+.421*signal.y);
       vec3 pool=(finish*honey*1.237+vec3(.023,.009,.003))*exposure;
       outgoingLight+=di*shade*(pool+reflectedWick);
    }
 }
#endif
`

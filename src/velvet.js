// Directional fibre grain for short coats, ear velvet, plumes and brush
// tails. The coordinate frame belongs to the resting skin. When the bones
// move, every hair and subtle colour variation stays in its original place.
import {T,lit,WHITE} from './base'
import fibre from '../assets/filament.skin'
let data
export function fibreMap(){
 if(!data){
    data=new T.DataTexture(fibre,256,256,T.RGBAFormat,T.UnsignedByteType)
    data.wrapS=data.wrapT=T.RepeatWrapping
    data.minFilter=T.LinearMipmapLinearFilter;data.magFilter=T.LinearFilter
    data.generateMipmaps=true;data.needsUpdate=true
 }
 return data
}
const lanes={
 pelt:`
    vec3 Q=bindPlace;
    float leg=st.x,neck=smoothstep(.539,.707,Q.y)*smoothstep(.127,.366,Q.z);
    vec2 longhair=vec2((abs(Q.x)*.91-Q.y+.15*Q.z)*4.83,-Q.z*2.64-.111*cos(Q.y*5.76));
    vec2 shortHair=vec2((Q.x+.639*Q.z-.043*sin(8.*Q.y))*7.69,-Q.y*5.63);
    vec2 back=vec2((Q.x-.431*Q.z+.077*sin(5.471*Q.y))*6.32,-Q.y*3.391);
    vec4 sampleA=mix(texture2D(wool,longhair),texture2D(wool,shortHair),leg);
    sampleA=mix(sampleA,texture2D(wool,back),neck);
    float subtle=.638+.27*leg;
 `,
 face:`
    vec3 Q=bindPlace;
    vec2 rc=Q.xy+vec2(0.,.026);
    float ang=atan(rc.y,rc.x);
    float nose=smoothstep(.146,.292,Q.z);
    float mask=1.-smoothstep(.182,.279,length(rc));
    vec2 where=vec2(6.*ang/6.2831853+.091*Q.z,length(rc)*6.7-1.54*Q.z);
    vec2 reverse=vec2((Q.x+.426*Q.z)*4.68,-Q.y*4.781);
    vec4 sampleA=mix(texture2D(wool,reverse),texture2D(wool,where),smoothstep(-.121,.078,Q.z)*mask);
    float subtle=.678-.144*nose;
 `,
 feather:`
    float phi=st.x*6.28318531;
    vec2 lane=vec2(.63*cos(phi)+.069*sin(st.y*3.392+tag)+.21*tag,st.y*.86+.24*tag);
    vec4 sampleA=texture2D(wool,lane);
    float subtle=.941;
 `,
 tail:`
    float a=st.x*6.28318531;
    vec2 lane=vec2(7.*st.x+.064*cos(8.*a+st.y*6.72)+.358*st.y,4.17*st.y+.016*cos(11.*a));
    vec4 sampleA=texture2D(wool,lane);
    float subtle=1.232;
 `,
 ear:`
    vec4 sampleA=texture2D(wool,vec2(st.x*2.+.077*sin(4.2*st.y),1.838*st.y));
    float subtle=.836;
 `
}
export function velvet(kind='pelt',tint=0xebe5e6){
 const mat=lit(tint,{vertexColors:true,side:T.DoubleSide,specular:0x1f171c,shininess:13})
 mat.name='月白 · '+kind
 mat.customProgramCacheKey=()=> 'fox-grain-'+kind
 mat.onBeforeCompile=s=>{
    s.uniforms.wool={value:fibreMap()}
    const vary='varying vec3 vBindCoat; varying vec3 vMill;\n'
    s.vertexShader=vary+'attribute float atlas;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nvBindCoat=position;vMill=vec3(uv,atlas);')
    s.fragmentShader=vary+'uniform sampler2D wool;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 bindPlace=vBindCoat;
       vec2 st=vMill.xy;
       float tag=vMill.z;
       ${lanes[kind]}
       vec3 base=diffuseColor.rgb;
       vec3 V=normalize(vViewPosition);
       float rim=pow(1.-clamp(abs(dot(V,normal)),0.,1.),2.528);
       vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz);
       float sky=smoothstep(-.46,.621,Nw.y);
       vec4 fibre=sampleA-vec4(.499);
       float fleece=(.351*fibre.r+.22*fibre.g+.146*fibre.b+.069*fibre.a)*subtle;
       float wisp=max(0.,fleece+.13);
       vec3 soft=mix(vec3(.594,.551,.766),vec3(1.,.855,.698),sky);
       outgoingLight*=.849+.789*fleece;
       outgoingLight+=base*(.087+.054*sky+.273*fleece);
       outgoingLight+=mix(soft,base,.411)*(.042+.135*wisp)*rim;
       float h=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
       float k=max(0.,h-.793);
       outgoingLight*=((h-k)+k/(1.+1.916*k))/max(h,.00001);
       #include <opaque_fragment>
    `)
 }
 return mat
}

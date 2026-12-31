// A small, tileable network of crazing under the glaze. A second,
// fainter firing occupies a different scale. No flash or time noise.
import {T,sqrt,min,floor,rng,smooth} from './base'
let porcelain
function slip(){
   if(porcelain)return porcelain
   const size=256,N=13,A=new Uint8Array(size*size)
   const seed=rng(16153),dots=Array.from({length:N*N},()=>[seed(.117,.883),seed(.063,.936)])
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=N*i/size,y=N*j/size
      const ax=floor(x),ay=floor(y)
      let a=20,b=20
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
          const u=ax+dx,v=ay+dz
          const d=dots[(u+N)%N+N*((v+N)%N)]
          const r=(x-u-d[0])**2+(y-v-d[1])**2
          if(r<a){b=a;a=r}else if(r<b)b=r
      }
      const gap=sqrt(b)-sqrt(a)
      A[i+j*size]=min(255,24+(1-smooth(gap,.006,.067))*204+(1-smooth(gap,0,.331))*22)
   }
   const tex=porcelain=new T.DataTexture(A,size,size,T.RedFormat)
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.generateMipmaps=true
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.needsUpdate=true
   return tex
}
export function glazePool(s,w){
   s.uniforms.lye={value:slip()}
   s.uniforms.baseNight=w.dark
   s.fragmentShader='uniform sampler2D lye;uniform float baseNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      {
         vec3 V=normalize(vViewPosition);
         vec3 W=normalize((vec4(normal,0.)*viewMatrix).xyz);
         vec3 R=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);
         float c=clamp(dot(normal,V),0.,1.);
         float fresnel=.023+.227*pow(1.-c,3.);
         float grey=smoothstep(.022,.116,diffuseColor.g-diffuseColor.r);
         vec2 q=vec2(atan(fir.x,fir.z+.00001)*1.1140846,(fir.y+.43*length(fir.xz))*3.193);
         vec2 w=texture2D(stoneGrain,q*.684).rg-.5;
         vec2 st=q+.052*w;
         float veining=texture2D(lye,st).r;
         float iron=texture2D(lye,vec2(st.y,-st.x)*2.).r;
         float wear=1.-smoothstep(.0011,.00493,length(fwidth(fir)));
         float crack=clamp((veining+.367*iron-.183)*wear,0.,1.);
         vec3 shadow=vec3(.198,.327,.313);
         float edge=1.-smoothstep(.0,.17,abs(R.y+.091*R.x-.084));
         float pane=1.-smoothstep(.17,.882,length((R-vec3(-.213,.647,-.719))*vec3(1.45,1.16,1.33)));
         vec3 windows=mix(vec3(.386,.559,.669),vec3(.163,.298,.457),baseNight);
         vec3 sun=mix(vec3(.982,.791,.573),vec3(1.,.588,.196),baseNight);
         float lamp=pow(max(0.,dot(R,normalize(vec3(-.181,.771,.59)))),22.);
         float under=1.-smoothstep(.018,.113,fir.y);
         float light=(1.-under*.421)*(.818+.071*grey+.129*w.x);
         outgoingLight=mix(outgoingLight,outgoingLight*shadow,.53*crack);
         outgoingLight+=light*((.583*fresnel+.048*edge+.104*pane)*windows+sun*.206*lamp);
         outgoingLight+=grey*vec3(.017,.049,.029)*smoothstep(.348,.439,fir.y);
      }
      #include <opaque_fragment>
   `)
}

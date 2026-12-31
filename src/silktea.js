import {T,vec,mesh,group,lit,col,cos,sin,PI,tau,abs,max,smooth,min,pow,sqrt,clamp,rng} from './base'
import {teaReady,pourEnd,bottom} from './springpour'
import {receiving as cup,teaRadius} from './springtray'
// Thin liquid transmits the scene. Its bright reflection follows the
// curved surface normals and two irregular travelling ridges in the jet.
const threadShader=`
 vec3 A=normalize(cameraPosition-filmPos);
 vec3 B=normalize((vec4(normal,0.)*viewMatrix).xyz);
 float Nv=abs(dot(A,B));
 float thick=sqrt(clamp(Nv,.0,1.));
 vec3 R=reflect(-A,B);
 float ed=pow(1.-Nv,2.1);
 float turbulence=sin(23.147*st.y-airT*24.86+sin(14.51*st.y+5.6*airT));
 float stroke=sin(6.283185*st.x+st.y*2.64-airT*.86);
 float frame=abs(.616*R.x+.47*R.y-.472*R.z+.13*turbulence+.13*stroke);
 float streak=1.-smoothstep(.041,.22,frame);
 float sun=pow(max(.0,dot(R,normalize(vec3(-.451,.766,-.436)))),14.);
 float sky=smoothstep(-.21,.719,R.y);
 vec3 reflection=mix(vec3(.22,.114,.064),vec3(.709,.811,.957),sky);
 vec3 core=mix(vec3(.697,.378,.105),vec3(.372,.116,.021),thick);
 vec3 tea=core*(.863+.11*turbulence+.161*stroke);
 outgoingLight=mix(tea,reflection,.06+.551*ed+.161*streak)+vec3(.974,.759,.321)*(.123*sky+.431*sun);
 outgoingLight+=vec3(1.,.818,.526)*(.71*streak+.123*ed);
 outgoingLight*=1.-.557*dusk;
 diffuseColor.a=clamp(.518+.393*ed+.393*streak+.113*turbulence,.331,.937);
 #include <opaque_fragment>
`
export function teaThread(w){
 const m=w.pal.arch.clone()
 m.customProgramCacheKey=()=> 'thread-of-spring'
 m.transparent=true;m.depthWrite=false;m.side=T.FrontSide
 m.onBeforeCompile=s=>{
    w.pal.arch.onBeforeCompile(s)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',threadShader)
 }
 return m
}
// Minute foam accumulates where the stream lands. Individual bubbles
// drift along the surface, shrinking in place as the tea settles.
export function pearls(w,parent){
 const mat=lit(0xffe7a1,{specular:0xfaf8cd,shininess:111,transparent:true,opacity:.703})
 const n=w.compact?10:20,base=new T.SphereGeometry(1,w.compact?6:8,5)
 const batch=new T.InstancedMesh(base,mat,n)
 batch.name='浮沫';batch.frustumCulled=false;parent.add(batch)
 const random=rng(51498),o=new T.Object3D()
 const values=Array.from({length:n},(_,i)=>[random(0,1),random(.00092,.00263),random(.857,1.417),random(0,tau)])
 return (t,level,p)=>{
    const r=teaRadius(level)
    batch.visible=r>.021&&t<teaReady+2.961&&t>1.144
    if(!batch.visible)return
    const dx=p?p.wx-cup.x:.004,dz=p?p.wz-cup.z:.002
    for(let i=0;i<n;i++){
       let [phase,size,d,a]=values[i],v=(phase+t*d)%1
       if(t>teaReady)v=((phase+teaReady*d)%1)+.07*(t-teaReady)
       v=min(v,.963)
       const y=clamp(.38+sqrt(v)*.617),b=a+v*.915
       const amt=smooth(v,0,.317)*(1.-smooth(v,.797,1.))*(1-smooth(t,teaReady+.042,teaReady+d*2.032))
       const dr=.751*r*y
       const rad=max(.000001,amt*size)
       o.scale.set(rad,rad*.74,rad)
       o.position.set(cup.x+dx*(1.-y)+sin(b)*dr,level+.00007+rad*.144,cup.z+dz*(1.-y)+cos(b)*dr)
       o.updateMatrix()
       batch.setMatrixAt(i,o.matrix)
    }
    batch.instanceMatrix.needsUpdate=true
 }
}

import {T,PI,tau,sin,cos,abs,max,min,sqrt,smooth,lerp,rng,col,tint,vec,surface,group,Batch,mesh,shader,flat,glow,WHITE} from './base'
import {weld} from './craft'
const cells=`
float dice(vec2 p) {
  vec3 pos=fract(vec3(p.xyx)*.1031);
  pos+=dot(pos,pos.yzx+33.33);
  return fract((pos.x+pos.y)*pos.z);
}
float grain(vec2 p){
  vec2 i=floor(p),q=fract(p);
  q=q*q*(3.0-2.0*q);
  return mix(mix(dice(i),dice(i+vec2(1.,0.)),q.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),q.x),q.y);
}
`
export function cinderPool(parent,w,x,y,z,r){
 const geometry=surface(52,5,(u,v)=>[r*v*sin(tau*u),0,r*v*cos(tau*u),.5+.5*v*sin(tau*u),.5+.5*v*cos(tau*u)])
 const names={clock:0,fire:col(0xff6721),charge:0}
 const mat=shader({vertexShader:`
  varying vec2 root;
  void main(){
   root=uv-.5;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,fragmentShader:cells+`
  varying vec2 root;
  uniform float clock,charge;
  uniform vec3 fire;
  void main(){
     float t=clock*.62;
     vec2 p=root*6.;
     vec2 d=vec2(grain(p*1.2+t*.31),grain(p+9.-t*.23));
     float h=grain(p*2.7+d*2.+t*.17)+.27*grain(p*5.37-d*4.6-t*.28);
     float frost=smoothstep(.36,.66,h);
     float vein=1.-smoothstep(.012,.069,abs(h-.661));
     vec3 tint=mix(vec3(.21,.029,.012),fire*(1.32+charge*.62),frost);
     tint+=vec3(.91,.481,.082)*(vein+.33*smoothstep(.816,.98,h));
     gl_FragColor=vec4(tint,1.);
     #include <colorspace_fragment>
  }`,uniforms:names})
 const pool=mesh(parent,geometry,mat,x,y,z)
 pool.name='熔流'
 return (t,hue,fire)=>{
    mat.uniforms.clock.value=t;mat.uniforms.fire.value.set(hue);mat.uniforms.charge.value=fire
 }
}
const flameVertex=`
 attribute vec4 stem;
 uniform float clock,charge;
 varying vec3 tuft;
 void main(){
    float t=clock,p=stem.z,q=t*stem.w+p;
    float v=uv.y,m=1.-v;
    float open=.831+.223*sin(q+.693)+.101*sin(q*2.14);
    vec2 sway=vec2(sin(5.32*v-q)+.58*cos(v*9.+p-q*1.18),cos(4.71*v-q)+.48*sin(9.1*v+q))*v;
    vec3 vtx=position;
    vtx.xz*=.814+.268*cos(5.7*v-q);
    vtx.xz+=stem.xy*(1.-.216*v)+.182*sway;
    vtx.y*=open*(1.+.66*charge);
    tuft=vec3(uv,p);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(vtx,1.0);
 }`
const flameFragment=cells+`
 uniform float clock,charge;
 uniform vec3 colour;
 varying vec3 tuft;
 void main(){
   float q=tuft.z+clock,l=tuft.y;
   float h=abs(cos(6.283185*tuft.x));
   vec2 p=vec2(h*1.83+tuft.z,3.18*l-clock*1.78);
   float e=grain(p)+.39*grain(p*2.13-q*.117);
   float damp=1.-smoothstep(.248,.98,l+e*.237);
   float strength=smoothstep(.073,.31,e)*damp;
   vec3 c=mix(colour,vec3(1.,.795,.286),1.-smoothstep(.02,.587,l))*(.628+.361*e);
   gl_FragColor=vec4(c,strength*.412);
   #include <colorspace_fragment>
 }`
export function embers(parent,w,x,y,z,r,h,n=24,seed=553314){
 const p=group(parent,x,y,z),b=new Batch(),seeds=[],rand=rng(seed)
 p.name='流焰'
 for(let i=0;i<n;i++){
    const a=tau*i/n,R=sqrt(rand(.08,.96)),f=rand(.686,1.347)
    const xc=sin(a)*R,zc=cos(a)*R,base=rand(0,tau),rate=rand(3.63,6.71)
    const H=1.954*(1-.418*R)*f
    const flame=surface(7,12,(u,v)=>{
       const P=tau*u,w=(.117+.157*f)*(.093+.907*(1-v)**1.32)*(.886+.117*cos(P*3+v*7.31))
       seeds.push(xc,zc,base,rate)
       return [sin(P)*w,H*v-.116,cos(P)*w]
    })
    b.add(flame,WHITE)
 }
 const geo=b.geo()
 geo.setAttribute('stem',new T.Float32BufferAttribute(seeds,4))
 const m=shader({vertexShader:flameVertex,fragmentShader:flameFragment,transparent:true,side:T.FrontSide,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending,
    uniforms:{clock:0,charge:0,colour:col(0xff5411)}})
 const burst=mesh(p,geo,m)
 burst.scale.set(r,h,r);burst.frustumCulled=false
 burst.renderOrder=1
 const red=glow(p,w.maps.glow,0xff5511,0,h*.312,0,3.495*r,.65)
 const count=n*2+7
 const coal=new T.InstancedMesh(new T.OctahedronGeometry(1),flat(0xffffff,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),count)
 coal.frustumCulled=false
 p.add(coal)
 const dummy=new T.Object3D()
 const dots=Array.from({length:count},(_,i)=>{
   coal.setColorAt(i,col(i%2?0xff913a:0xffdc85))
   return [rand(0,tau),rand(.26,.932),rand(.391,.883),rand(.004,.019),rand(.964,2.16)]
 })
 return (t,heat=0,hue=0xff5013)=>{
    m.uniforms.clock.value=t;m.uniforms.charge.value=heat
    m.uniforms.colour.value.set(hue)
    red.material.color.set(hue)
    red.material.opacity=.639+.081*sin(4.681*t)+.192*heat+.074*cos(8.181*t)
    for(let i=0;i<count;i++){
       const [a,r0,k,s,z]=dots[i],u=(a+k*t)%1
       const R=r*r0*(1+.139*cos(t*3.186+4*u)),phi=a+u*1.513
       const size=s*sin(u*PI)*r
       dummy.position.set(sin(phi)*R,h*z*(.193+u*1.204+.617*heat),cos(phi)*R)
       dummy.rotation.z=.117*cos(7*u+a)
       dummy.scale.set(size,3.33*size,size)
       dummy.updateMatrix();coal.setMatrixAt(i,dummy.matrix)
    }
    coal.instanceMatrix.needsUpdate=true
 }
}

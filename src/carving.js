import {T,PI,tau,cos,sin,abs,min,max,floor,clamp,lerp,smooth,col,tint,vec,surface,lit,WHITE} from './base'
// Arc sections for crests, hair, horns and claws. The wide axis can twist along a stroke.
export const gold=0xe6a748,ice=0xfbf4d8,ivory=0xffdc95,bronze=0x9f5724,light=0x99edf0,
 ink=0x0a2235,jade=0x108c94,sea=0x09506a,blue=0x173559,deep=0x102032
export const X=[1,0,0],Y=[0,1,0]
export function pa(a,t){
 let k=clamp(t)*(a.length-1),i=min(floor(k),a.length-2),u=k-i
 let r=a[max(0,i-1)],s=a[i],v=a[i+1],w=a[min(a.length-1,i+2)]
 const d=(v-r)*.5,e=(w-s)*.5
 return s+(v-s)*u*u*(3-2*u)+u*(1-u)*(d*(1-u)-e*u)
}
export function ramp(colors){
 const p=colors.map(k=>k?.isColor?k:col(k)),n=p.length-1
 return (t,g=1)=>{
  const u=clamp(t)*n,i=min(n-1,floor(u))
  return p[i].clone().lerp(p[i+1],u-i).multiplyScalar(g)
 }
}
function welded(g,n,m){
 const norm=g.attributes.normal,p=vec(),q=vec()
 for(let j=0;j<=m;j++){
   let a=j*(n+1),b=a+n
   p.fromBufferAttribute(norm,a).add(q.fromBufferAttribute(norm,b)).normalize()
   norm.setXYZ(a,p.x,p.y,p.z);norm.setXYZ(b,p.x,p.y,p.z)
 }
 return g
}
export function shell(batch,zones,paint,at=40,ac=38,shape){
 const curves=zones[0].map((_,i)=>zones.map(s=>s[i]))
 const g=surface(at,ac,(u,v)=>{
   const a=tau*u,p=cos(a),q=sin(a)
   const z=pa(curves[0],v),rx=max(.002,pa(curves[1],v)),ye=pa(curves[2],v),low=pa(curves[3],v)
   const face=curves[4]?pa(curves[4],v):.92
   let x=Math.sign(p)*abs(p)**face*rx,y=lerp(low,ye,.5+.5*Math.sign(q)*abs(q)**face)
   let r=shape?shape(x,y,z,p,q,v):[x,y,z]
   return [...r,u,v,paint(q,v,p,r)]
 })
 batch.add(welded(g,at,ac),WHITE)
}
export function sweep(batch,pts,radii,colors,ratio=1,side=8,n=0,axis=Y,twist=0,hair=0){
 if(!n)n=(pts.length-1)*4
 const path=new T.CatmullRomCurve3(pts.map(p=>vec(...p)),false,'catmullrom',.49)
 const f=vec(),e=vec(),d=vec(),p=vec(),s=vec(),q=vec(),prev=vec()
 let w,h
 const gradient=Array.isArray(colors)?ramp(colors):typeof colors==='function'?null:col(colors)
 const g=surface(side,n,(u,v,i,j)=>{
   if(!i){
    const t=clamp(v,.00001,.99999)
    path.getPoint(v,p)
    f.subVectors(path.getPoint(min(t+.0009,1),s),path.getPoint(max(t-.0009,0),q)).normalize()
    e.set(...axis);e.addScaledVector(f,-e.dot(f))
    if(e.lengthSq()<.002)e.crossVectors(f,abs(f.x)<.8?vec(1,0,0):vec(0,0,1))
    e.normalize()
    if(j&&e.dot(prev)<0)e.negate()
    prev.copy(e)
    if(twist)e.applyAxisAngle(f,twist*(v-.18))
    d.crossVectors(f,e).normalize()
    w=max(.0014,pa(radii,v));h=w*ratio
   }
   let a=tau*u,x=cos(a),y=sin(a)
   let wt=hair?1+.071*hair*cos(x*8.5+v*1.48)+.023*cos(a*11):1
   const g=hair?.976+.152*sin(x*9.72+v*1.88)+.132*cos(x*17.-v*.19)+.246*abs(x)**5:1
   const k=!gradient?colors(v,x,y,j,i):typeof gradient==='function'?gradient(v,g):gradient
   return [p.x+e.x*w*x+d.x*h*y*wt,p.y+e.y*w*x+d.y*h*y*wt,p.z+e.z*w*x+d.z*h*y*wt,u,v,k]
 })
 batch.add(welded(g,side,n),WHITE)
}
export function plume(b,pts,w,colors,axis=Y,k=0,n=17,h=.32,s=10){
 sweep(b,pts,[.17*w,.77*w,w,.824*w,.422*w,.179*w,.002],colors,h,s,n,axis,k,1)
}
export const side=(pts,d)=>pts.map(p=>[p[0]*d,p[1],p[2]])
export function glaze(w,finish=0){
 const m=lit(WHITE,{vertexColors:true,side:T.DoubleSide,shininess:[37,61,49,23,51,41,57][finish],specular:[0x304055,0xffca76,0x536465,0x464445,0x5f5144,0x796465,0x63898e][finish],fog:true})
 m.customProgramCacheKey=()=> 'celadon'+finish
 m.onBeforeCompile=s=>{
   s.uniforms.night=w.dark
   s.uniforms.time=w.time
   s.vertexShader='varying vec2 surfaceUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceUv=uv;')
   s.fragmentShader='varying vec2 surfaceUv;\n'+s.fragmentShader
   s.fragmentShader='uniform float night;uniform float time;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 v=normalize(vViewPosition);
      float noV=abs(dot(normal,v));
      float rim=pow(1.-noV,2.5);
      vec3 Nworld=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 Rworld=normalize((vec4(reflect(-v,normal),0.)*viewMatrix).xyz);
      float skyLight=smoothstep(-.13,.75,Rworld.y);
      float horizon=exp(-8.0*abs(Rworld.y-.18));
      float sheen=pow(max(0.,dot(Rworld,normalize(vec3(-.46,.24,-.89)))),23.);
      vec3 tintLight=mix(vec3(1.,.742,.402),vec3(.4,.76,1.),night);
      float matte=clamp(1.1-.65*night,.36,1.);
      outgoingLight*=.81;
      outgoingLight+=diffuseColor.rgb*(.216+night*.138+max(Nworld.y,0.)*.058);
      ${finish===4?`
       outgoingLight*=vec3(.745,.716,.781);
       float gilt=smoothstep(.024,.19,diffuseColor.r-diffuseColor.g);
       outgoingLight+=gilt*(diffuseColor.rgb*(.068+.239*skyLight+.267*horizon)+tintLight*(sheen*.397+rim*.174));
       outgoingLight+=(1.-gilt)*vec3(.039,.163,.224)*(.289*skyLight+rim);
       outgoingLight=mix(outgoingLight,vec3(.027,.049,.071),.131*(1.-gilt));
      `:finish===1?`
       outgoingLight+=diffuseColor.rgb*(.134+.32*skyLight+.37*horizon)+tintLight*(sheen*.881+rim*.271);
      `:finish===6?`
       // Fine growth lines run around each individual shield. At glancing
       // angles let the blue underside of the enamel catch the sky light.
       float s=surfaceUv.x*2.-1.;
       float t=surfaceUv.y;
       float whorl=cos(64.*t+13.*s*s+sin(19.*s));
       float sharp=1.-smoothstep(.019,.113,fwidth(t));
       float copper=step(diffuseColor.g,diffuseColor.r);
       outgoingLight*=.951+.087*whorl*sharp;
       outgoingLight+=(1.-copper)*vec3(.023,.228,.263)*(.164+.724*rim+.218*horizon);
       outgoingLight+=tintLight*sheen*(.106+.443*smoothstep(.749,1.,t));
       outgoingLight+=diffuseColor.rgb*(.143+.121*skyLight);
      `:finish===5?`
       float x=surfaceUv.x-.5,y=surfaceUv.y;
       float paper=x*178.+sin(y*6.)*.52+sin(x*16.+y*4.2);
       float threads=cos(paper)+.63*sin(paper*1.791)+.418*sin(paper*.373);
       float weight=1.-smoothstep(.4,2.51,fwidth(paper));
       outgoingLight*=.911+.045*threads*weight;
       outgoingLight+=diffuseColor.rgb*(.096+.182*y)+rim*vec3(.241,.139,.084)+tintLight*sheen*.116;
       outgoingLight+=vec3(.094,.018,.008)*pow(abs(2.*x),5.);
      `:finish===2?`
       outgoingLight+=tintLight*(rim*.295+sheen*.168)+vec3(.139,.291,.32)*horizon*.21;
      `:finish===3?`
       float curl=surfaceUv.x*6.283185;
       float thread=sin(curl)*45.+surfaceUv.y*2.16;
       float flyaways=clamp(1.-.34*fwidth(thread),0.,1.);
       float silk=sin(thread)+.63*sin(thread*1.733)+.42*cos(thread*.523);
       outgoingLight*=.968+flyaways*silk*.118;
       outgoingLight+=diffuseColor.rgb*.068+vec3(.218,.383,.491)*rim*.75+sheen*.095;
      `:`
       float sea=step(diffuseColor.r*1.5,diffuseColor.g);
       outgoingLight+=vec3(.063,.317,.388)*(rim*.72+.123*skyLight)*sea+tintLight*(rim*.22+sheen*.142);
      `}
      #include <opaque_fragment>
    `)
 }
 return m
}


// A bundle of three filaments transported along a fixed path in space.
// The mesh draws only the last part of the path. Each eye sees the same
// spun silk. There is no billboard or screen-space line-width adjustment.
import {T,tau,sin,cos,smooth,col,clamp,vec,mesh,shader} from './base'
import {flightPoint} from './lampflight'
export const tail=.188
export function flyingSilk(parent,lamp,colour,lite){
 const n=lite?170:318,segments=lite?[8,4,4]:[10,6,6]
 const count=segments.reduce((a,b)=>a+b),size=(n+1)*count
 const xyz=new Float32Array(size*3),uv=new Float32Array(size*2)
 const dir=new Float32Array(size*3),wind=new Float32Array(size*3),id=new Uint16Array(n*count*6)
 const p=vec(),ahead=vec(),tangent=vec(),side=vec(1,0,0),up=vec(),normal=vec()
 const step=1/(n*3)
 function build(){
    let index=0
    side.set(1,0,0)
    for(let k=0;k<=n;k++){
       const u=k/n
       flightPoint(lamp,u,p)
       flightPoint(lamp,clamp(u-step),tangent)
       flightPoint(lamp,clamp(u+step),ahead)
       tangent.subVectors(ahead,tangent).normalize()
       side.addScaledVector(tangent,-side.dot(tangent))
       if(side.lengthSq()<.0001)side.set(0,0,1).cross(tangent)
       side.normalize();up.crossVectors(tangent,side)
       let start=k*count
       for(let j=0;j<segments.length;j++){
          const turns=segments[j]
          const phase=lamp.seed+u*(j===1?18.64:-21.347)+j*1.697
          const ramp=j===0?0:(j===1?.046:.074)*(.571+.42*smooth(u,.268,.519))*(1-smooth(u,.754,.981))
          const wc=cos(phase)*ramp,ws=sin(phase)*ramp
          for(let i=0;i<turns;i++){
             const a=start+i,b=start+(i+1)%turns,r=tau*i/turns
             p.toArray(xyz,a*3)
             normal.copy(side).multiplyScalar(cos(r)).addScaledVector(up,sin(r)).toArray(dir,a*3)
             normal.copy(side).multiplyScalar(wc).addScaledVector(up,ws).toArray(wind,a*3)
             uv[2*a]=u;uv[2*a+1]=j
             if(k===n)continue
             id[index++]=a;id[index++]=b;id[index++]=a+count
             id[index++]=b;id[index++]=b+count;id[index++]=a+count
          }
          start+=turns
       }
    }
 }
 build()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('normal',new T.BufferAttribute(dir,3))
 g.setAttribute('coil',new T.BufferAttribute(wind,3))
 g.setIndex(new T.BufferAttribute(id,1))
 const age={value:0}
 const m=shader({
    uniforms:{head:age,tone:col(colour),span:tail},
    transparent:true,side:T.FrontSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float head,span;
      attribute vec3 coil;
      varying vec4 loom;
      void main(){
         float u=uv.x,v=1.-(head-u)/span;
         float thin=step(.5,uv.y);
         float spread=smoothstep(.021,.552,v)*(1.-smoothstep(.792,1.,v));
         float live=smoothstep(.003,.082,u)*(1.-smoothstep(.912,1.,u));
         float roll=.786+.214*sin(100.*u-13.*head+uv.y);
         float wide=mix(.624,1.,smoothstep(.316,.518,u));
         float r=mix(.032,.0054*roll,thin)*wide*live*smoothstep(-.01,.79,v);
         float fade=smoothstep(.538,.976,length((modelViewMatrix*vec4(position,1.)).xyz));
         vec3 local=position+(normal*r+coil*spread)*fade;
         vec4 V=modelViewMatrix*vec4(local,1.);
         gl_Position=projectionMatrix*V;
         float rim=max(.0,dot(normalize(normalMatrix*normal),normalize(-V.xyz)));
         loom=vec4(v,rim,uv.y,live*fade);
      }`,
    fragmentShader:`
      varying vec4 loom;
      uniform vec3 tone;
      void main(){
         float v=loom.x;
         if(v<=.0||v>1.)discard;
         float centre=pow(loom.y,8.);
         float thin=step(.5,loom.z);
         vec3 warm=vec3(1.,.632,.21);
         vec3 dye=mix(tone,warm,step(1.5,loom.z)*.673);
         vec3 shine=mix(dye,vec3(1.,.933,.692),.481*centre+.227*thin);
         float strength=mix(.164+.65*centre,.625,thin);
         float fall=smoothstep(.0,.646,v)*(.514+.468*v);
         gl_FragColor=vec4(shine,strength*fall*loom.w);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
      }`
 })
 const line=mesh(parent,g,m)
 line.name='三股流光 · 鎏银与曳丝'
 line.frustumCulled=false
 return {line,update(t,tip,splay){
     if(tip!==lamp.tip){
        lamp.tip=tip;lamp.splay=splay
        build()
        for(const attr of ['position','normal','coil'])g.attributes[attr].needsUpdate=true
     }
     age.value=t
     const first=Math.max(0,Math.floor((t-tail)*n)),last=Math.min(n,Math.ceil(t*n))
     g.setDrawRange(first*count*6,Math.max(0,last-first)*count*6)
 }}
}

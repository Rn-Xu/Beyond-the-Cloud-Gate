// One centre per simulation sample, measured along the actual handwriting.
// A wide translucent wash and two thinner threads follow the same curve.
// Parallel transport keeps the outer threads from jumping at reversals.
import {T,tau,sin,cos,vec,col,abs,min,max,smooth} from './base'

export function windSilk(w){
 const count=193,stride=6,unit=count*stride
 const field=n=>new T.BufferAttribute(new Float32Array(n*unit),n)
 const geo=new T.BufferGeometry(),position=field(3),tangent=field(3),brush=field(4)
 geo.setAttribute('position',position)
 geo.setAttribute('threadDir',tangent)
 geo.setAttribute('fibre',brush)
 const index=[]
 for(let i=0;i<count-1;i++)for(let j=0;j<3;j++){
    const a=i*stride+j*2,c=a+stride
    index.push(a,c,a+1,c,c+1,a+1)
 }
 geo.setIndex(index)
 const uniforms={night:w.dark,when:w.time,paint:{value:col(0xfd8958)},direction:{value:1},opacity:{value:1},tip:{value:1}}
 const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
    vertexShader:`
      attribute vec3 threadDir;
      attribute vec4 fibre;
      varying vec4 f;
      varying float eye;
      void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         vec3 dir=mat3(modelViewMatrix)*threadDir;
         vec3 across=cross(dir,p.xyz);
         if(dot(across,across)<.00001) across=vec3(1.,0.,0.);
         eye=-p.z;
         float flutter=.95+.13*sin(fibre.y*1.12)+.067*sin(fibre.y*2.745+1.69);
         float span=clamp(eye*.0138,.097,1.11)*flutter;
         if(fibre.w>.5)span*=.203;
         p.xyz+=normalize(across)*fibre.z*span;
         f=fibre;
         gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
       uniform float night,when,direction,opacity,tip;
       uniform vec3 paint;
       varying vec4 f;
       varying float eye;
       float sq(float x){return x*x;}
       void main(){
         float s=abs(f.z);
         float cover=smoothstep(1.23,4.23,eye)*opacity;
         float end= .34+.66*smoothstep(0.,.023,min(f.x,max(.0,tip-f.x)));
         float u=direction*f.y-when*8.415;
         float pulse=fract(u*.083-.39);
         float lead=exp(-sq((pulse-.69)*14.0));
         float wake=smoothstep(.111,.66,pulse)*(1.-smoothstep(.661,.7,pulse));
         float pressure=.84+.113*sin(.85*f.y)+.047*sin(f.y*4.);
         float aa=clamp(.46*fwidth(f.z),.013,.318);
         float oc=1.-smoothstep(.109*pressure-aa,.161*pressure+aa,s);
         vec3 shade=paint*.182+vec3(.017,.056,.077);
         vec3 gold=mix(vec3(.98,.632,.213),vec3(1.,.913,.713),.459+lead*.541);
         vec3 silk=mix(paint,vec3(1.,.717,.432),.267);
         float film=exp(-sq(s*2.318)),frayed=.884+.116*sin(f.z*43.2+f.y*2.114);
         float alpha=(.274+.066*night+.117*wake)*film*frayed;
         float edge=exp(-sq((s-.182)*7.3));
         vec3 hue=mix(silk,shade,.276+.485*(1.-night));
         hue=mix(hue,silk,.43*edge)+lead*.239*film;
         hue=mix(hue,mix(silk,gold,.632+.346*lead)+.209*wake,oc);
         alpha=max(alpha,oc*(.872+.117*lead)+.179*edge);
         if(f.w>.5){
            float veil=.417+.36*sin(f.y*.645+f.w*1.684+f.z*.425);
            float glint=exp(-sq((fract(u*.054+f.w*.257)-.51)*7.));
            float wire=1.-smoothstep(.084,.714,s);
            alpha=(.136+.48*veil+.404*glint)*wire*(1.-smoothstep(15.,41.,eye));
            hue=mix(silk,vec3(.977,.955,.814),.226+.637*glint);
         }
         gl_FragColor=vec4(hue,min(1.,alpha)*cover*end);
         #include <colorspace_fragment>
       }
    `
 })
 const strip=new T.Mesh(geo,shader)
 strip.frustumCulled=false
 const n=vec(),b=vec(),p=vec(),dir=vec()
 const tracks=Array.from({length:3},()=>Array.from({length:count},()=>vec()))
 function set(path){
    let span=0
    for(let i=0;i<count;i++){
       const f=i/(count-1),q=path[i]
       dir.subVectors(path[min(count-1,i+1)],path[max(i-1,0)]).normalize()
       if(!i)n.set(0,1,0)
       else span+=q.distanceTo(path[i-1])
       n.addScaledVector(dir,-dir.dot(n))
       if(n.lengthSq()<.00001)n.set(1,0,0).addScaledVector(dir,-dir.x)
       n.normalize()
       b.crossVectors(dir,n)
       for(let k=0;k<3;k++){
           const a=span*(k===1?.504:-.351)+.624*sin(span*.383)+k*2.421
           const h=k?(.056+.265*smooth(abs(sin(f*6*Math.PI)),.0,1))*(.916+.178*sin(span*.735+k)):0
           p.copy(q).addScaledVector(n,sin(a)*h).addScaledVector(b,cos(a)*h)
           tracks[k][i].copy(p)
           for(let j=0;j<2;j++){
              const x=i*stride+2*k+j
              position.setXYZ(x,p.x,p.y,p.z)
              brush.setXYZW(x,f,span,j*2-1,k)
           }
       }
    }
    for(let k=0;k<3;k++)for(let i=0;i<count;i++){
       dir.subVectors(tracks[k][min(i+1,count-1)],tracks[k][max(i-1,0)]).normalize()
       const x=i*stride+2*k
       for(let j=0;j<2;j++)tangent.setXYZ(x+j,dir.x,dir.y,dir.z)
    }
    position.needsUpdate=tangent.needsUpdate=brush.needsUpdate=true
    geo.computeBoundingSphere()
 }
 function show(amount,tone,active,reverse){
    geo.setDrawRange(0,Math.ceil(amount*(count-1))*18)
    uniforms.tip.value=amount
    uniforms.paint.value.setHex(tone)
    uniforms.opacity.value=active?.972:.548
    uniforms.direction.value=reverse?-1:1
 }
 return {strip,show,set,tracks}
}

// Scan the exact shader in the running scene, independent of rock colour,
// post-processing and cloud cards. One vertical sample spans ~0.04 degrees.
// Look for a brightness discontinuity spanning at least 64 consecutive rays.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.env.REVIEW_BUILD||'work/lab.html'
const out=process.env.SKY_LOG||'work/remaster/horizon.json'
require('./browser.cjs')(async page=>{
 const result=await page.evaluate(()=>{
   const {w,T}=dev,r=w.renderer,sky=w.skyDome.material
   const s=sky.fragmentShader,a=s.indexOf('uniform sampler2D cloudLobes;'),b=s.indexOf('void main()',a)
   if(a<0||b<0)throw Error('No volume found')
   const width=1024,height=384
   const target=new T.WebGLRenderTarget(width,height,{depthBuffer:false,stencilBuffer:false})
   const view=new T.OrthographicCamera(-1,1,1,-1,.1,4),stage=new T.Scene()
   const origin=new T.Vector3(),look=new T.Vector4()
   const m=new T.ShaderMaterial({
     depthWrite:false,depthTest:false,uniforms:{cloudLobes:sky.uniforms.cloudLobes,origin:{value:origin},look:{value:look}},
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:s.slice(a,b)+'\nvarying vec2 st;uniform vec3 origin;uniform vec4 look;void main(){float theta=look.x+(st.x-.5)*1.60;vec3 d=normalize(vec3(sin(theta),(st.y-.5)*.264,-cos(theta)));vec4 v=bankAlong(origin,d,look.y,look.z,look.w);gl_FragColor=vec4(v.rgb,v.a);}'
   })
   const card=new T.Mesh(new T.PlaneGeometry(2,2),m)
   card.frustumCulled=false;stage.add(card)
   const bytes=new Uint8Array(width*height*4),rows=[]
   const places=[[132,-11,-43,-16,19.37],[20,-36,11,-52,24.91],[-70,-74,43,17,15.2],[58,-74,31,44,99.8]]
   for(const [pose,[x,z,dx,dz,time]] of places.entries()){
     for(const h of [-3,1.7,5.95,6,7.85,8.95,9.05,10.21,16.51]){
       for(const dist of [42,711]){
         origin.set(x,h,z);look.set(Math.atan2(dx,-dz),dist,time,0)
         r.setRenderTarget(target);r.render(stage,view);r.readRenderTargetPixels(target,0,0,width,height,bytes)
         let worst=0,mean=0,peak=0,max=0,at=[],signal=0,bend=0
         for(let j=1;j<height;j++)for(let i=0;i<width;i+=64){
           let sum=0,curve=0
           for(let k=0;k<64;k++){
             const p=4*(i+k+j*width),q=p-4*width
             const diff=Math.max(Math.abs(bytes[p+3]-bytes[q+3]),Math.abs(bytes[p+1]-bytes[q+1]))
             if(j>1){
               const t=q-4*width
               curve+=Math.max(Math.abs(bytes[p+3]-2*bytes[q+3]+bytes[t+3]),Math.abs(bytes[p+1]-2*bytes[q+1]+bytes[t+1]))
             }
             sum+=diff;signal+=bytes[p+3];max=Math.max(max,diff)
           }
           bend=Math.max(bend,curve/64)
           if(sum/64>worst){worst=sum/64;at=[i,j]}
           mean+=sum
           if(sum/64>4)peak++
         }
         const size=width*(height-1)
         rows.push({pose,h,dist,worst,max,mean:mean/size,signal:signal/size,at,peak,bend})
       }
     }
   }
   r.setRenderTarget(null)
   target.dispose();card.geometry.dispose();m.dispose()
   return {width,height,step:.264/height*180/Math.PI,rows}
 })
 fs.writeFileSync(out,JSON.stringify(result,null,2))
 const peak=result.rows.reduce((a,b)=>a.worst>b.worst?a:b)
 const line=result.rows.filter(a=>a.pose===0&&a.h===6).map(q=>q.worst)
 const signal=result.rows.reduce((n,q)=>n+q.signal,0)
 console.log('Scans',result.rows.length,'signal',signal.toFixed(1),'cliffShadow 42 / 711 m',line,'max curvature',Math.max(...result.rows.map(q=>q.bend)),'worst',peak,'blocks above 4',result.rows.reduce((a,b)=>a+b.peak,0))
 assert(signal>20)
 if(process.argv.includes('--check')){
   // A bright but smooth distant horizon can change by four levels per
   // row. Test the change of slope as well as the slope itself. A hard
   // edge produces a large second difference on the two bordering rows.
   assert(result.rows.every(q=>q.bend<2),'Discontinuous horizon')
   assert(peak.worst<5,'Excessive contrast in the far layer')
   assert(line[0]<2&&line[1]<4,'Inspect the island crossing')
 }
},{file,width:770,height:444})

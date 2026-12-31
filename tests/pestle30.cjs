const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const row=await p.evaluate(()=>{
    const {w,j,T}=dev
    j.start('explore');w.memory.market()
    const {guard:g}=w.kitchen,tool=g.tool,body=g.head,root=g.root
    const a=tool.children.find(c=>c.isMesh).geometry.attributes.position
    const v=new T.Vector3(),o=new T.Vector3(),m=new T.Matrix4(),P=new T.Vector3(-88.51,27.823,97.873)
    let worst={mortar:99,face:99,jar:99,rice:99},where={},bad=0
    function at(key,value,i,p){
       if(!Number.isFinite(value))bad++
       if(value<worst[key]){worst[key]=value;where[key]=[i,p.toArray().map(x=>+x.toFixed(4))]}
    }
    for(let i=0;i<412;i++){
       const phase=i>334?(i-334)/41:i<121?10:(i-121)%107/101
       const done=i>334?(i-334)/41:0
       g.animate(i/60,P,phase,done)
       tool.updateMatrix();root.updateMatrix();body.updateMatrix()
       m.copy(body.matrix).invert().multiply(tool.matrix)
       for(let k=0;k<a.count;k++){
          v.fromBufferAttribute(a,k).applyMatrix4(tool.matrix).applyMatrix4(root.matrix)
          const d=Math.hypot(v.x+.496,v.z-1.159)
          const gap=v.y-.826
          if(d<.433){
             const wall=(gap-.17)*.261+.262
             at('mortar',Math.max(gap-.439,Math.min(gap-.127,Math.min(.326,wall)-d)),i,v)
          }
          const D=Math.hypot(v.x-.224,v.z-.981)
          if(D<.25)at('jar',Math.max(gap-.48,D-(gap>.314?.148:.227)),i,v)
          if(phase>.37&&phase<.466)at('rice',gap,i,v)
          o.fromBufferAttribute(a,k).applyMatrix4(m)
          at('face',Math.hypot(o.x/.481,o.y/.397,o.z/.47)-1,i,o)
       }
    }
    return {worst,where,bad}
 })
 console.log(JSON.stringify(row))
 assert.equal(row.bad,0)
 assert(row.worst.mortar>=-.003&&row.worst.face>.022&&row.worst.jar>=-.003&&row.worst.rice<.236)
})

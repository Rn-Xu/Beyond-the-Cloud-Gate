const assert=require('node:assert/strict')
require('./browser.cjs')(async p=>{
 const row=await p.evaluate(()=>{
    const {w,j,T}=dev
    j.start('explore');w.memory.market()
    const {guard:g,fish,p:shop}=w.lanternshop,root=g.root,head=g.head
    const brush=root.getObjectByName('血玉笔'),rim=head.getObjectByName('细金镜')
    const a=brush.geometry.attributes.position
    const v=new T.Vector3(),o=new T.Vector3(),m=new T.Matrix4(),M=new T.Matrix4(),P=new T.Vector3()
    let worst={},where={},bad=0
    function at(key,value,i,p){
       if(!Number.isFinite(value))bad++
       if(value<(worst[key]??99)){worst[key]=value;where[key]=[i,p.toArray().map(x=>+x.toFixed(4))]}
    }
    const r=w.realm
    const angles=[-1.52,-.724,0,.324,1.42,2.684]
    for(let i=0;i<812;i++){
       const phase=i%132,k=Math.floor(i/132)%angles.length
       const h=phase<41?1.84:phase<69?1.07:phase<100?3.21:1.2
       const x=phase>=109?8.2:2.71
       const angle=angles[k]+.34*Math.cos(phase*.127)
       const t=i/32;j.t=t
       if(phase===16)r.marks.set('lamp-chat',t)
       if(phase===42)r.marks.set('paint',t)
       if(phase===65)r.marks.set('fishlamp',t)
       root.localToWorld(P.set(x*Math.sin(angle),h,x*Math.cos(angle)))
       g.animate(t,P,r)
       shop.updateWorldMatrix(true,true)
       m.copy(head.matrixWorld).invert().multiply(brush.matrixWorld)
       M.copy(shop.matrixWorld).invert().multiply(brush.matrixWorld)
       for(let k=0;k<a.count;k++){
          v.fromBufferAttribute(a,k).applyMatrix4(M)
          if(v.z>.698&&v.z<1.972&&v.x<2.468)at('counter',v.y-.875,i,v)
          o.fromBufferAttribute(a,k).applyMatrix4(m)
          at('face',Math.hypot(o.x/.552,o.y/.45,o.z/.471)-1,i,o)
          at('nose',Math.hypot(o.x/.187,(o.y+.115)/.125,(o.z-.487)/.124)-1,i,o)
          for(let sign of [-1,1])at('specs',Math.hypot((o.x-sign*.227)/.16,(o.y-.024)/.165,(o.z-.542)/.053)-1,i,o)
       }
       const b=g.arms[1].children[0].children[0]
       m.copy(head.matrixWorld).invert().multiply(b.matrixWorld)
       for(let k=0;k<b.geometry.attributes.position.count;k+=3){
          o.fromBufferAttribute(b.geometry.attributes.position,k).applyMatrix4(m)
          at('wave',Math.hypot(o.x/.552,o.y/.455,o.z/.471)-1,i,o)
       }
       const tail=g.train.children[0].geometry.attributes.position
       for(let k=0;k<tail.count;k+=8){
          v.fromBufferAttribute(tail,k).applyMatrix4(g.train.matrix).applyMatrix4(root.matrix)
          at('tail',v.y,i,v)
          if(v.x<2.456)at('table',.698-v.z,i,v)
       }
    }
    const u=rim.geometry.attributes.position
    for(let i=0;i<u.count;i++){
       v.fromBufferAttribute(u,i)
       if(Math.abs(v.x)<.373&&v.z>.415){
          const x=v.x,y=v.y,X=Math.abs(x),h=Math.sqrt(1-(y/.442)**2)
          const q=Math.max(0,Math.min(1,(y+.18)/.414)),low=1-q*q*(3-2*q)
          const sin=x/(.507*h*(1+.093*low)),t=Math.sqrt(Math.max(0,1-sin*sin))
          const shape=(u,v,x,y)=>Math.exp(-((u/x)**2+(v/y)**2))
          const z=.439*t*h+.041*shape(X-.245,y+.115,.209,.131)+.123*shape(X-.044,y+.112,.154,.11)-.032*shape(X-.211,y-.033,.135,.128)+.039*shape(x,y+.011,.096,.237)
          at('rim',v.z-z,i,v)
       }
    }
    return {worst,where,bad}
 })
 console.log(JSON.stringify(row))
 assert.equal(row.bad,0)
 for(let k of Object.keys(row.worst))assert(row.worst[k]>=-.002,k)
})

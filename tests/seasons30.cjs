const assert=require('node:assert/strict'),fs=require('node:fs')
const capture=process.argv.includes('--capture'),out='work/review/seasons'
if(capture)fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async p=>{
 const rows=await p.evaluate(()=>{
    const {w,j,T}=dev
    j.start('play');j.warp(3)
    const v=new T.Vector3(),m=new T.Matrix4(),inv=new T.Matrix4()
    return w.cabinets.map(({pose,interior,locus,key,leaves,root})=>{
       const gaps={x:Infinity,y:Infinity,back:Infinity,screen:Infinity,staticFront:Infinity},where={}
       let samples=0,bad=0,count=0
       root.traverse(o=>{if(o.isMesh)count+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3})
       for(let frame=0;frame<657;frame++){
          const age=frame<78?0:frame<202?(frame-77)/67:6
          const u=Math.min(1,age/1.52),t=9.292+frame*.191
          pose(t,u,age);interior.updateWorldMatrix(true,true)
          inv.copy(interior.matrixWorld).invert()
          interior.traverse(o=>{
             if(!o.isMesh)return
             const vehicle=o.parent!==interior
             if(!vehicle&&frame)return
             m.multiplyMatrices(inv,o.matrixWorld)
             const a=o.geometry.attributes.position
             let ref=o
             while(ref.parent!==interior)ref=ref.parent
             const name=(ref.name+' '+o.name).trim()
             function gap(id,d){
                if(!Number.isFinite(d))bad++
                if(d<gaps[id]){
                   gaps[id]=d;where[id]=[name,frame,v.toArray().map(x=>Math.round(x))]
                }
             }
             for(let i=0;i<a.count;i++){
                v.fromBufferAttribute(a,i).applyMatrix4(m)
                if(!vehicle){gap('staticFront',157-v.z);continue}
                samples++
                const x=Math.abs(v.x),y=Math.abs(v.y),z=v.z
                gap('x',395-x);gap('y',377-y);gap('back',z+134)
                // Minimum distance to the swept plane of closed screens.
                gap('screen',157-z)
             }
          })
       }
       pose(0,0,0)
       return {key,gaps,where,bad,count,samples,loc:locus.toArray()}
    })
 })
 console.log(JSON.stringify(rows))
 if(capture)for(let k=0;k<4;k++){
    for(const [id,t,offset,z,dist] of [['closed',0,0,.962,.112],['unfold',.824,-.249,1.094,.102],['open',2.445,.0,.806,.059],['turn',3.779,.455,.892,.104]]){
        const data=await p.evaluate(({k,id,t,offset,z,dist})=>{
           const {w,j,T,draw,blocked}=dev,r=w.realm,c=w.cabinets[k]
           j.pos.copy(c.locus);j.pos.z+=z;j.pos.y+=dist;j.pos.x+=offset
           j.yaw=j.goalYaw=Math.atan2(-offset,z)
           j.pitch=j.goalPitch=-Math.atan2(dist,Math.hypot(z,offset))
           if(t&&!r.has(c.key))r.obtain(c.key)
           const prev=r.elapsed.bind(r)
           r.elapsed=x=>x===c.key?t:prev(x)
           j.t=13.861+t;draw()
           return {blocked:blocked(w,...j.pos.toArray(),true),picture:w.renderer.domElement.toDataURL('image/jpeg',.986).split(',')[1]}
        },{k,id,t,offset,z,dist})
        if(data.blocked)console.log(k,id,'tight camera')
        fs.writeFileSync(out+'/'+id+k+'.jpg',Buffer.from(data.picture,'base64'))
    }
 }
 assert.equal(rows.length,4)
 for(let x of rows){
    assert(!x.bad&&x.count>50000)
    assert(Math.min(...Object.values(x.gaps))>0)
 }
},{width:1600,height:900})

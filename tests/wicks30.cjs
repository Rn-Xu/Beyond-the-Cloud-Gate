const T=require('three'),assert=require('node:assert/strict')
const mobile=process.argv.includes('--mobile'),check=process.argv.includes('--check')
require('./browser.cjs')(async p=>{
 const report=await p.evaluate(()=>{
    const {w,j,T,pose,platform}=dev
    j.start('explore')
    const out={total:w.wicks.length,support:[],lod:[],fringe:[],missing:0,chain:[],invisible:[],inconsistent:0}
    const {painted,chassis}=w.lampTiers
    const m=new T.Matrix4(),q=new T.Vector3(),delta=new T.Vector3(0,.741,0)
    for(let [n,f] of w.wicks.entries()){
       let x=f.at.x,z=f.at.z
       if(f.hanging){
          const h=f.p.position.y+f.high,low=h-.149
          const rays=[]
          for(let i=0;i<8;i++){
             const a=i*Math.PI/4,r=f.size*.0785
             const k=w.collision.cast(x+r*Math.cos(a),low,z+r*Math.sin(a),delta,1,0)
             if(k<1)rays.push(Math.round((delta.y*k-.149)*1000))
          }
          const miss=!rays.length||Math.min(...rays)>7
          if(miss)out.missing++
          out.support.push([n,+x.toFixed(3),+z.toFixed(3),+h.toFixed(4),rays.length,...(rays.length?[Math.min(...rays),Math.max(...rays)]:[]),miss?'gap':'ok'])
       }else if(!f.bridge){
          const ground=platform(w,x,z,f.at.y-.216*f.size)
          out.fringe.push([n,+x.toFixed(3),+z.toFixed(3),f.base,ground?.y])
       }
    }
    const points=[]
    for(let i=0;i<4;i++){
       const f=w.wicks.find(x=>x.design===i)
       if(f)points.push(f)
    }
    for(let f of points){
       const {at}=f
       const seen=new Set()
       let shift=0,drift=0
       for(let [k,d] of [.92,1.783,2.592,3.731,5.441,9.381,14,28,36,66].entries()){
          const b=at.clone().add(new T.Vector3(-d*f.size,0,0))
          pose(...b.toArray(),Math.PI*.5,0,11.5+k*.262,0,0)
          if(f.lod<0){out.invisible.push([w.wicks.indexOf(f),d]);continue}
          seen.add(f.lod)
          const A=painted[f.lod],B=chassis[f.lod*2+f.a]
          let silk=false,frame=false
          for(let o of [A,B]){
            for(let i=0;i<o.count;i++){
               o.getMatrixAt(i,m)
               if(q.setFromMatrixPosition(m).distanceTo(at)<.04){
                  if(o===A)silk=true
                  if(o===B)frame=true
               }
            }
          }
          if(!silk||!frame)out.inconsistent++
          shift=Math.max(shift,q.setFromMatrixPosition(f.last).distanceTo(at))
          drift=Math.max(drift,q.set(0,.443,0).applyMatrix4(f.last).distanceTo(new T.Vector3(0,.443,0).applyMatrix4(f.m)))
       }
       out.lod.push([f.design,[...seen],shift,drift])
    }
    return out
 })
 console.log(JSON.stringify(report))
 if(check){
    assert.equal(report.missing,0)
    assert.equal(report.inconsistent,0);assert.equal(report.invisible.length,0)
    assert.equal(report.lod.length,4)
    for(let [design,lods,shift,drift] of report.lod){
       assert.equal(lods.length,mobile?3:4)
       assert.ok(drift<1e-5&&shift<.032)
    }
    assert.ok(report.fringe.every(([n,x,z,b,h])=>Math.abs(b-h)<.008))
 }
},{mobile,width:mobile?964:1216,height:mobile?428:684})

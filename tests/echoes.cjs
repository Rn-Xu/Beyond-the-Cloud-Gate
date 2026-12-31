// The flying formation and brush strokes are instanced separately from the hero blade.
const fs=require('node:fs'),assert=require('node:assert/strict'),browser=require('./browser.cjs')
browser(async p=>{
 const data=await p.evaluate(()=>{
    const {w,j,T}=dev
    const tmp=new T.Matrix4(),p=new T.Vector3(),q=p.clone(),d=p.clone(),s=p.clone()
    const probes=[
     [[0,0,.539],[0,0,-1.575]],[[-.355,0,-.122],[.355,0,-.122]],
     [[-.287,0,-.139],[0,0,.116]],[[.287,0,-.139],[0,0,.116]],
     [[-.072,0,-.028],[0,0,-1.52]],[[.072,0,-.028],[0,0,-1.52]]
    ]
    const stats={}
    const group=name=>stats[name]={frames:0,visible:0,segments:0,hits:0}
    function inspect(batch,result,id){
      result.frames++
      if(!batch.visible)return
      for(let k=0;k<batch.count;k++){
        batch.getMatrixAt(k,tmp)
        s.setFromMatrixScale(tmp)
        if(s.x<.011)continue
        result.visible++
        for(const [A,B] of probes){
          result.segments++
          p.fromArray(A).applyMatrix4(tmp);q.fromArray(B).applyMatrix4(tmp)
          d.subVectors(q,p)
          const f=w.collision.cast(p.x,p.y,p.z,d,1,0)
          if(f<.99999){
            if(!result.hits++)result.first=[id,k,p.addScaledVector(d,f).toArray()]
          }
        }
      }
    }
    const {echoes,draw}=w.wakeProps
    w.lens.picture=()=>({})
    const guide=group('guided')
    j.t=0;j.start('watch')
    for(let k=0;k<1140;k++){
       if(k)j.advance(1/60)
       const {t,yaw,pitch,flight,vr}=j
       if(t<10)continue
       draw({t,yaw,pitch,flight,vr,velocity:j.speed})
       inspect(echoes,guide,k)
    }
    const free=group('gate')
    for(let m=0;m<15;m++){
      j.approach()
      const span=(m%5-2)*3.4,height=(Math.floor(m/5)-1)*4.42
      j.pos.set(32+span*Math.cos(.265),13+height,-91+span*Math.sin(.265))
      j.t=0;j.wake(0,true)
      for(let k=1;k<144;k++){
        const t=k/30
        j.t=t
        draw({t,yaw:.265+Math.sin(.611*m)*t*.217,pitch:Math.cos(.788*m)*t*.148,flight:1,vr:false,velocity:0})
        inspect(echoes,free,[m,k])
      }
    }
    const ink=group('stroke')
    for(let id=0;id<5;id++)for(let m=0;m<12;m++){
      j.warp(id)
      j.t=0;j.yaw=j.goalYaw+=m*Math.PI/6;j.pitch=m%3===0?.16:m%3===1?-.484:.47
      w.eye.position.copy(j.pos);w.eye.rotation.set(j.pitch,-j.yaw,0,'YXZ')
      w.eye.updateMatrixWorld(true)
      for(let k=0;k<=42;k++)w.ink.screen(276+17*k,544-7.3*k,k===0)
      w.ink.end()
      for(let k=1;k<39;k++){
        j.t=k/30
        w.brush.draw({t:j.t})
        inspect(w.brush.steel,ink,[id,m,k])
      }
      w.ink.reset()
    }
    return stats
 })
 console.log(data)
 fs.writeFileSync('work/echoes.json',JSON.stringify(data,null,2))
 if(process.argv.includes('--check'))for(const group of Object.values(data)){
    assert.equal(group.hits,0)
    assert.ok(group.visible>900)
 }
})

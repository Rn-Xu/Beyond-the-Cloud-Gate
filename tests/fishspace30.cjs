const run=require('./browser.cjs'),assert=require('node:assert/strict')
run(async p=>{
 const result=await p.evaluate(sampling=>{
   const {w,j,T,advance,blocked}=dev
   j.start('explore')
   const b=w.ship,a=w.angling,s=b.space,origin=b.root.position
   const here=new T.Vector3(),next=new T.Vector3(),axis=new T.Vector3(),P=new T.Vector3(),N=new T.Vector3()
   const inv=new T.Matrix4(),to=new T.Matrix4()
   const reports=[]
   for(let id=0;id<4;id++){
      if(id<2)origin.set(23.812,.164,39.562)
      else if(id===2)origin.set(-70,78,-54)
      else origin.set(88,78,-29)
      s.sync()
      s.world(here.set(1.774,1.65,.01),j.pos)
      j.yaw=j.goalYaw=Math.PI/2;j.pitch=j.goalPitch=-.188
      w.sky.set(id===1,0)
      advance(.836)
      if(!a.launch()||a.kind!==id)throw Error('not available '+[id,a.kind,...j.pos.toArray()])
      let count=0,n=0,frames=0,held=false,trace={},last=null,step=0,v=0,outside=0,on=false
      const near=(key,d,pos='')=>{
        if(!trace[key]||d<trace[key].d)trace[key]={d:+d.toFixed(5),at:a.phase+' '+a.age.toFixed(2)+' '+pos,frame:frames}
      }
      for(let i=0;i<1250;i++){
         if(a.phase==='idle')break
         if(a.tension>.703)held=false
         if(a.tension<.217)held=true
         j.advance(1/60,{reel:held})
         if(!b.aboard()||blocked(w,...j.pos.toArray(),true))throw Error('deck')
         if(i%2)continue
         a.render({t:j.t,pos:j.pos});frames++
         b.root.updateWorldMatrix(true,true)
         inv.copy(b.root.matrixWorld).invert()
         const node=a.fish.root
         if(!node.visible||a.fish.active!==id)continue
         if(last)step=Math.max(step,last.distanceTo(node.position))
         last=node.position.clone()
         const pivot=a.rod.pivot,tip=a.rod.tip,pearl=a.rod.orb.root
         pivot.getWorldPosition(here).applyMatrix4(inv)
         axis.subVectors(tip,here)
         const len=axis.length()
         axis.normalize()
         const low=tip.y-(node.position.y+1.125)
         const A=a.rod.rod,g=A.geometry
         const shaft=[]
         for(let j=0;j<26;j++){
            const u=j/25,t=new T.Vector3(u*2.942,0,0)
            for(let d=0;d<2;d++){
               const phi=(d+1)*.641*u*u,k=phi*phi,l=u*2.942*A.morphTargetInfluences[d]
               t.x+=l*(-k/10+k*k/216-k*k*k/9360)
               t.y-=l*phi*(1/3-k/42+k*k/1320-k*k*k/75600)
            }
            shaft.push(t.applyQuaternion(pivot.quaternion).add(here))
         }
         n++
         let mind=1,minc=1,minb=1,mine=1,minp=1,wing=1,mp=null,mq=null
         const pieces=a.fish.skins[id].children
         for(let o of pieces){
           const g=o.geometry,m=o.morphTargetInfluences
           to.multiplyMatrices(inv,o.matrixWorld)
           const x=g.attributes.position.array,k=g.morphAttributes.position.map(a=>a.array)
           for(let q=0;q<x.length;q+=3*sampling){
              let u=x[q],v=x[q+1],h=x[q+2]
              for(let j=0;j<m.length;j++){
                 if(!m[j])continue
                 let z=k[j]
                 u+=z[q]*m[j];v+=z[q+1]*m[j];h+=z[q+2]*m[j]
              }
              P.set(u,v,h).applyMatrix4(to)
              count++
              const distance=next.subVectors(P,here).dot(axis)
              if(distance<len+.32&&P.z>.18){
                 const mid=Math.max(0,Math.min(25,Math.round(25*distance/len)))
                 const dst=P.distanceTo(shaft[mid])-(.065-mid*.039/25)
                 if(dst<mind){mind=dst;mp=P.toArray().map(x=>x.toFixed(3))}
              }
              let dd=P.distanceTo(pearl.position)-pearl.scale.x*.104
              if(dd<minp){minp=dd;mq=P.toArray().map(x=>x.toFixed(3))}
              if(P.x<2.279&&P.x>1.958)minc=Math.min(minc,.852-Math.hypot(P.y-1.608,P.z-3.891))
              if(P.z>-.92&&P.z<1.444)mine=Math.min(mine,P.x-3.93)
              if(P.x>3.353&&P.x<4.022&&P.z>1.202)minb=Math.min(minb,P.y-1.097)
              if(P.x<8.626&&P.x>3.87&&P.y<.367&&P.z<-1.544)wing=Math.min(wing,P.z+1.886)
           }
         }
         near('shaft',mind,String(mp));near('window',minc);near('hull',mine);near('rail',minb);near('wing',wing)
         near('pearl',minp,String(mq))
      }
      reports.push({id,count,n,frames,step,trace,phase:a.phase})
   }
   return reports
 },Number(process.argv[2])||9)
 console.log(JSON.stringify(result,null,1))
 for(let k of result){assert.equal(k.phase,'idle');for(let name of ['shaft','window','hull','rail','wing'])assert(k.trace[name].d>0,name)}
})

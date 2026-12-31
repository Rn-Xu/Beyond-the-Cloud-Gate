const run=require('./browser.cjs'),assert=require('node:assert/strict')
run(async p=>{
 const q=await p.evaluate(hard=>{
    const {w,j,platform,blocked}=dev,P=j.pos,d=w.dream
    j.start('explore')
    const r=w.realm,X=32.813,Y=10.774,Z=92.485
    r.marks.set('silkwake',-100);r.marks.set('landscape',-100);r.marks.set('intopaper',-100)
    const fail=[],hits=[],height=[],sec=performance.now()
    let total=0,good=0,frames=0,clips=0,checks=0,bank=0,mx=0,dt=0
    for(let i=0;i<(hard?14:4);i++){
       j.warp(0)
       r.painting=Array.from({length:49},(_,k)=>{
         let u=k/48,top=[1,254*Math.abs(u-.5)*2,84+61*Math.cos(6*Math.PI*u)+18*Math.sin(35*u),255*u,128+128*Math.sin(2*Math.PI*u)][i]??(121+102*Math.sin(u*17+i*47.732)+26*Math.sin(u*51+i*.614))
         return [Math.round(i===4?137+107*Math.cos(2*Math.PI*u):251*u+2),Math.max(0,Math.min(255,Math.round(top)))]
       })
       const start=performance.now();d.rebuild(r)
       dt+=performance.now()-start
       const a=d.field.track,{at,n}=a
       height.push(a.H.toFixed(2))
       const position=([x,h,z])=>[X-x,Y+h,Z-z]
       for(let side of [-1,1]){
         for(let k=0;k<n;k++){
            const [x,y,z]=position(at(side,(k+.5)/n))
            const floor=platform(w,x,z,y+.083)
            const t=position(at(side,k/n))[1]
            if(!floor||floor.site!==-7||Math.abs(floor.y-t)>.048)bank++
            if(blocked(w,x,t+1.65,z,true)&&hits.length<15)hits.push([i,side,k,x,t,z])
            checks++
         }
       }
       for(let side of [-1,1])for(let v of (hard?[-.336,0,.319]:[0])){
         const Hz=[30,60,90][i%3]
         total++
         j.warp(0);j.fly=false
         const [x,y,z]=position(at(side,-.066,0,v))
         P.set(x,y,z)
         j.floor=platform(w,x,z,Y+1.05)
         if(!j.floor){fail.push([i,side,'start']);continue}
         P.y=j.floor.y+j.eyeH
         w.movingParts.forEach(m=>m.update(P,0,true))
         let targets=[position(at(side,0,0,v))]
         for(let k=1;k<=n;k+=2)targets.push(position(at(side,k/n,0,v)))
         targets.push(position([0,a.H,a.back]))
         for(let k=n;k>=0;k-=2)targets.push(position(at(-side,k/n,0,v)))
         targets.push(position(at(-side,-.061,0,v)))
         let stop=false
         for(let [k,[x,y,z]] of targets.entries()){
           let ok=false
           for(let f=0;f<Hz*2;f++){
             const dx=x-P.x,dz=z-P.z,Q=Math.hypot(dx,dz)
             if(Q<.171){ok=true;break}
             j.yaw=j.goalYaw=Math.atan2(dx,-dz)
             const yy=P.y
             j.advance(1/Hz,{f:1,boost:hard&&v!==0})
             mx=Math.max(mx,Math.abs(yy-P.y))
             let hit=blocked(w,P.x,P.y,P.z,true)
             if(hit){clips++;if(hits.length<15)hits.push([i,side,k,P.toArray(),{...hit}])}
             frames++
             if(j.fly)break
           }
           if(!ok){
              stop=true;fail.push([i,side,v,k,P.toArray(),[x,y,z],j.fly]);break
           }
         }
         if(!stop)good++
       }
    }
    return {height,total,good,frames,checks,clips,bank,fail:fail.slice(0,4),hits,mx,dt,elapsed:performance.now()-sec}
 },process.argv.includes('--long'))
 console.log(JSON.stringify(q))
 assert.equal(q.bank,0);assert.equal(q.good,q.total);assert.equal(q.clips,0);assert.equal(q.hits.length,0)
},{mobile:process.argv.includes('--mobile')})

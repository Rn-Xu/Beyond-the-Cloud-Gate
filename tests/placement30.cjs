const run=require('./browser.cjs'),assert=require('node:assert/strict')
run(async p=>{
 const q=await p.evaluate(long=>{
    const {w,j,blocked,platform}=dev,d=w.dream,X=32.813,Y=10.774,Z=92.485
    j.start('explore')
    const e=w.edition,r=w.realm,P=j.pos
    r.marks.set('silkwake',-100);r.marks.set('landscape',-100);r.marks.set('intopaper',-100)
    r.painting=Array.from({length:49},(_,i)=>[Math.round(251*i/48+2),Math.round(118+91*Math.cos(6*Math.PI*i/48))])
    d.rebuild(r)
    const faults=[]
    let n=0,success=0,frames=0,clips=0,failed=false,empty=0,peak=0,heights=0,miss=0,total=0,worst=0,checks=0,badGates=0
    function one(tiles){
       const t=performance.now()
       const layout=e.testPlan(tiles)
       const span=performance.now()-t
       worst=Math.max(worst,span)
       total+=span;checks++
       if(layout.length!==tiles.length){
          empty++
          if(faults.length<8)faults.push(['reject',tiles,layout])
          return false
       }
       return true
    }
    function path(k,points,tag,hz=60,boost=false){
       n++
       j.warp(0)
       const {x,z,C,S}=e.plan[k]
       const [first,...rest]=points.map(([u,v])=>[X-x-u*C-v*S,Z-z+u*S-v*C])
       const [A,B]=first
       j.floor=platform(w,A,B,Y+1.51)
       if(!j.floor||j.floor.site!==-7){
          if(faults.length<8)faults.push(['missing',tag,A,B])
          return false
       }
       P.set(A,j.floor.y+j.eyeH,B)
       w.movingParts.forEach(m=>m.update(P,0,true))
       let bad=null
       for(let [xx,zz] of rest){
          let done=false,prev=100,stalled=0
          for(let f=0;f<hz*6;f++){
             const dx=xx-P.x,dz=zz-P.z,Q=Math.hypot(dx,dz)
             if(Q<.166){done=true;break}
             if(prev-Q<.0005)stalled++;else stalled=0
             if(stalled>22)break
             prev=Q
             j.goalYaw=j.yaw=Math.atan2(dx,-dz)
             const start=P.y
             j.advance(1/hz,{f:1,boost})
             frames++;peak=Math.max(peak,Math.abs(P.y-start))
             if(blocked(w,P.x,P.y,P.z,true)){clips++;bad='clip'}
             if(j.fly||j.floor?.site!==-7){bad='fell';break}
             if(bad)break
          }
          if(!done){bad=bad||'blocked';break}
       }
       if(bad){if(faults.length<8)faults.push([bad,tag,hz,boost,P.toArray(),first,rest.at(-1)]);return false}
       success++
       return true
    }
    // Through both actual doors, including a sprint at a diagonal to the world grid.
    for(let angle=0;angle<24;angle+=long?1:3){
       const h=[0,-1100,322,angle],m=[3,1087,361,angle]
       if(!one([h,m]))continue
       for(let off of long?[-.503,0,.524]:[0])for(let sign of [-1,1]){
          const u=off*sign
          path(0,[[u,3.44*sign],[u,-3.44*sign]],['hut',angle,u,sign],[30,60,90][angle%3],!!off)
          path(1,[[u,1.741*sign],[u,-1.741*sign]],['gate',angle,u,sign],[30,60,90][angle%3],!!off)
       }
       const a=e.plan[0]
       for(let [u,v] of [[0,-1.1],[.44,.347],[-.567,.927],[0,.717]]){
          const xx=X-a.x-u*a.C-v*a.S,zz=Z-a.z+u*a.S-v*a.C
          const y=platform(w,xx,zz,Y+a.y+.73)?.y
          const roof=platform(w,xx,zz,Y+6.761)?.y
          if(Math.abs(y-Y-a.y-.312)>.026||roof<y+2.41||!roof)miss++
          heights++
       }
    }
    for(let i=0;i<11;i++){
       const z=Math.round(234+i*(554-234)/10)
       if(!one([[2,0,z,0]]))continue
       for(let u of long?[-.561,0,.591]:[0])for(let sign of [-1,1]){
          path(0,[[-5.624*sign,u],[5.624*sign,u]],['bridge',z,u,sign],[60,30,90][i%3],!!u)
       }
    }
    for(let i=0;i<(long?8:2);i++){
       if(!one([[1,-1000,357,i]]))continue
       for(let sign of [-1,1])path(0,[[0,sign*3.18],[0,sign*.94]],['orrery',i,sign])
    }
    // A malformed save cannot force two buildings together or insert a huge transform.
    const cleaned=e.testPlan([[0,-1100,322,0],[0,-1100,322,0],[1,-1100,322,0],[2,0,577,25],[7,0,0,-1],{},[-1,0,0,0],null,[108,1,2,3],[1e4,1,2,3],[3,Infinity,0,0]])
    return {n,success,frames,clips,peak,empty,heights,miss,worst,total,checks,cleaned,faults}
 },process.argv.includes('--long'))
 console.log(JSON.stringify(q,null,1))
 assert(q.success===q.n&&!q.clips&&!q.empty&&!q.miss&&q.cleaned.length===1)
},{mobile:process.argv.includes('--mobile')})

const assert=require('node:assert/strict'),run=require('./browser.cjs')
const long=process.argv.includes('--long')
run(async p=>{
 const data=await p.evaluate(long=>{
    const {j,w,platform,blocked}=dev
    let steps=0,clips=0,routes=0
    let bad=[]
    j.start('play')
    function test(fps,sign,shift,reverse){
       j.warp(4)
       j.saved.add(4)
       w.nodes[4].when=-11
       for(let part of w.movingParts||[])part.update(j.pos,0,true)
       const x=shift+6.163,d=sign
       let pts=[[.035,10.3],[.04,4.419],[3.31*d,2.456],[x*d,.487],[x*d,-3.753],[4.78*d,-4.51],[2.775*d,-5.693],
        [.227*d,-6.47],[shift*4,-10.256],[shift*4,-14.57],[.4*d,-17.83],[.439*d,-19.847],[2.241*d,-20.566],
        [2.087*d,-23.757],[2.106*d,-25.776],[2.176*d,-27.161],[2.23*d,-30.323],[1.474*d,-33.57],[.54*d,-36.85],[.53*d,-39.29]]
       if(reverse)pts.reverse()
       const r={fps,sign,shift,reverse}
       const [X,Z]=pts[0],P=j.pos
       const gate=platform(w,27+X,Z-176,8.929)
       P.set(27+X,gate.y+1.65,Z-176)
       j.vel.setScalar(0)
       routes++
       let index=0
       for(let [x,z] of pts){
          let k=0,ticks=0,m=Infinity,fail
          for(;k<fps*5;k++){
             const dx=x+27-P.x,dz=z-176-P.z,D=Math.hypot(dx,dz)
             if(D<.089)break
             ticks=D>m-.00026?ticks+1:0;m=Math.min(m,D)
             if(ticks>fps*.57||j.fly){fail=j.fly?'air':'halt';break}
             j.yaw=j.goalYaw=Math.atan2(dx,-dz)
             j.advance(1/fps,{f:Math.min(1,D*2.19)})
             steps++
             if(blocked(w,P.x,P.y,P.z,true)){clips++;fail='inside';break}
          }
          if(k>=fps*5)fail='timeout'
          if(fail){
             const item=blocked(w,P.x,P.y,P.z,true)
             bad.push({...r,fail,index,target:[x,z],pos:[P.x-27,P.y-8,P.z+176].map(x=>+x.toFixed(3)),kind:item?.kind})
             return
          }
          index++
       }
    }
    for(let fps of long?[24,30,60,90]:[45])for(let a of [-1,1])for(let d of long?[-.161,0,.161]:[0])for(let reverse of [false,true])test(fps,a,d,reverse)
    let rows=[]
    if(bad.length)for(let k=8;k>=-40;k--){
       const z=-176+k*.25
       let r=''
       for(let i=-36;i<=36;i++){
          let x=27+i*.25
          const floor=platform(w,x,z,9.131)
          r+=!floor||floor.y<7.7?' ':blocked(w,x,floor.y+1.65,z,true)?'#':i===0?'|':'.'
       }
       rows.push([k*.25,r])
    }
    return {steps,clips,routes,bad,rows}
 },long)
 let {bad,rows,...main}=data
 console.log(main,'bad',bad.length,JSON.stringify(bad.slice(0,6)))
 if(bad.length)console.log(rows.map(([k,r])=>('      '+k).slice(-6)+' '+r).join('\n'))
 assert.equal(bad.length,0);assert.equal(data.clips,0)
},{width:953,height:537,mobile:process.argv.includes('--mobile')})

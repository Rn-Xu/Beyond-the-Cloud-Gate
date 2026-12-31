const assert=require('node:assert/strict')
const fs=require('node:fs')
require('./browser.cjs')(async p=>{
  const results=await p.evaluate(()=>{
    const {w,j,T,blocked}=dev,c=w.collision
    const problems=[],rays=[],Q=new T.Vector3(),Y=new T.Vector3(0,1,0),P=new T.Vector3()
    let count=0,minimum=999,minDelta=999,freePass=0
    for(let k=0;k<=94;k++){
      let z=(k-47)*.25,expected=10.75+1.423*Math.cos(Math.abs(z)*Math.PI/23.116)
      P.set(0,0,z).applyAxisAngle(Y,-.265).add(new T.Vector3(32,13,-91))
      let row=99,corner=0
      for(let i=0;i<192;i++){
        const a=i*Math.PI/96
        Q.set(Math.sin(a),Math.cos(a),0).applyAxisAngle(Y,-.265).multiplyScalar(16)
        const len=c.cast(P.x,P.y,P.z,Q,1,0)*16
        row=Math.min(row,len)
        if(row===len)corner=i
        minimum=Math.min(minimum,len);minDelta=Math.min(minDelta,len-expected)
        if(len>14||len<expected-.503){
          if(problems.length<12)problems.push({z,angle:i,reach:len,expected,local:[len*Math.sin(a),len*Math.cos(a)]})
          count++
        }
      }
      rays.push({z,corner,row,gap:row-expected})
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16
        Q.set(Math.sin(a),Math.cos(a),0).applyAxisAngle(Y,-.265).multiplyScalar(8.61).add(P)
        if(blocked(w,Q.x,Q.y,Q.z))freePass++
      }
    }
    return {problems,count,minimum,minDelta,freePass,rays}
  })
  fs.writeFileSync('work/aperture.json',JSON.stringify(results,null,2))
  console.log({...results,rays:results.rays.sort((a,b)=>a.gap-b.gap).slice(0,3),problems:results.problems.slice(0,3)})
  assert.equal(results.count,0,'unexpected obstruction or open seam')
  assert.equal(results.freePass,0,'flight corridor blocked')
},{width:960,height:540})

const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async page=>{
 const cases=await page.evaluate(()=>{
   const {w,T}=dev,items=[],seen=new Map()
   let measured=0,orphans=0,ranges=0
   const A=new T.Vector3(),B=A.clone(),C=A.clone()
   function inspect(g,matrix){
      const index=g.index.array,pos=g.attributes.position
      let max=0,ij=[],long=0,total=0
      for(let k=0;k<index.length;k+=3){
         A.fromBufferAttribute(pos,index[k]).applyMatrix4(matrix)
         B.fromBufferAttribute(pos,index[k+1]).applyMatrix4(matrix)
         C.fromBufferAttribute(pos,index[k+2]).applyMatrix4(matrix)
         const d=Math.max(A.distanceToSquared(B),A.distanceToSquared(C),B.distanceToSquared(C))
         if(d>16)total++
         if(d>289)long++
         if(d>max){
            max=d;ij=Array.from(index.slice(k,k+3))
         }
      }
      return {max:Math.sqrt(max),total,long,ij,N:pos.count,index:index.constructor.name}
   }
   for(const {o,far,full,range} of w.ranges){
     // Distances are in metres, even for a millimetre workshop or
     // a scale model. The topology check below is independent of units.
     o.updateWorldMatrix(true,false)
     const a=inspect(full,o.matrixWorld),b=inspect(far,o.matrixWorld)
     // A decimated circular loop can have longer chords. Reject a jump
     // to *another* source part at any length, even on a tiny brass stud.
     const starts=full.originalParts||full.partStarts
     let cuts=0
     if(starts){
        let parts=seen.get(starts)
        if(!parts){
           parts=new Uint32Array(full.attributes.position.count)
           for(let i=0;i<starts.length;i++)parts.fill(i,starts[i],starts[i+1]??parts.length)
           seen.set(starts,parts)
        }
        const index=far.index.array
        for(let i=0;i<index.length;i+=3){
           if(parts[index[i]]!==parts[index[i+1]]||parts[index[i]]!==parts[index[i+2]])cuts++
        }
        measured+=index.length/3;ranges++;orphans+=cuts
     }
     if(cuts||b.max>Math.max(a.max*2.25,a.max+.45)||b.long>a.long)items.push([o.parent.name||o.name,o.name,range,a,b,cuts])
   }
   return {items,measured,ranges,orphans}
 })
 console.log('inspected',cases.measured,cases.ranges,'crossed',cases.orphans,cases.items.length,JSON.stringify(cases.items.slice(0,4)))
 fs.writeFileSync('work/remaster/links'+(process.argv.includes('--compact')?'-compact':'')+'.json',JSON.stringify(cases,null,1))
 if(process.argv.includes('--check')){assert.equal(cases.items.length,0);assert(cases.measured>90000);assert.equal(cases.orphans,0)}
},{width:800,height:540,mobile:process.argv.includes('--compact')})

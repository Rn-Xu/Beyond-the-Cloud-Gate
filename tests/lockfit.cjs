// Inspect the actual indexed and animated mane, not a reference mesh.
// Every curved lock must be a closed, consistently wound two-manifold when
// its UV seam and end caps are identified. Check both sides of the seam
// again after each animation update, including the two endpoints.
const assert=require('node:assert/strict'),fs=require('node:fs')
// Kept callable so the lens check and standalone audit inspect the same seams.
function measure(continuous=false){
  const {w,T}=dev,{head,pose,hide}=w.dragonProps
  hide(true);pose(3.411)
  const summary={closed:0,boundaries:0,unpaired:0,repeated:0,flat:0,invalid:0,frames:0,
    contacts:0,samples:0,largestSeam:0,normalError:0,colorError:0,locks:{},triangles:0}
  const A=new T.Vector3(),B=A.clone(),C=A.clone(),D=A.clone()
  const separation=(a,l,r)=>A.fromBufferAttribute(a,l).distanceTo(B.fromBufferAttribute(a,r))
  const seams=[]
  for(const name of ['Cloud mane','Beard','Whiskers']){
    const whisker=name==='Whiskers'
    const o=head.getObjectByName(name),g=o.geometry,ix=g.index.array,st=g.partStarts
    const {position,uv,normal,color}=g.attributes
    const remap=Uint32Array.from({length:position.count},(_,k)=>k)
    summary.locks[name]=st.length
    let cursor=0
    for(let i=0;i<st.length;i++){
       const start=st[i],end=st[i+1]||position.count
       let sides=1
       while(start+sides<end&&uv.getX(start+sides)<.9999)sides++
       const stride=sides+1,rows=(end-start)/stride-1
       if(sides<4||!Number.isInteger(rows)||rows<9)throw Error('Unexpected lock '+[name,i,sides,rows])
       for(let j=0;j<=rows;j++){
          const left=start+j*stride,right=left+sides
          const cap=!whisker&&(j===0||j===rows)
          for(let k=cap?left+1:right;k<=right;k++){
            remap[k]=left
            seams.push([position,left,k,normal,color])
            summary.normalError=Math.max(summary.normalError,separation(normal,left,k))
            summary.colorError=Math.max(summary.colorError,separation(color,left,k))
          }
       }
       const edges=new Map(),faces=new Set(),vertices=new Set()
       const edge=(a,b)=>{
         const key=Math.min(a,b)*position.count+Math.max(a,b)
         const row=edges.get(key)||[0,0]
         row[0]++;row[1]+=a>b?1:-1
         edges.set(key,row)
       }
       while(cursor<ix.length&&ix[cursor]<end){
         const a=remap[ix[cursor++]],b=remap[ix[cursor++]],c=remap[ix[cursor++]]
         vertices.add(a);vertices.add(b);vertices.add(c)
         A.fromBufferAttribute(position,a)
         B.fromBufferAttribute(position,b).sub(A)
         C.fromBufferAttribute(position,c).sub(A)
         const area=D.crossVectors(B,C).lengthSq()
         if(!Number.isFinite(area))summary.invalid++
         if(area<1e-21)summary.flat++
         edge(a,b);edge(b,c);edge(c,a)
         const key=[a,b,c].sort((x,y)=>x-y).join('-')
         if(faces.has(key))summary.repeated++
         faces.add(key)
         summary.triangles++
       }
       let boundary=0
       for(const [count,orientation] of edges.values()){
         if(count===1)boundary++
         else if(count!==2||orientation!==0)summary.unpaired++
       }
       if(whisker){
          // The whiskers run under the cheeks and taper below a pixel.
          // Only the start and tip rings of their sweep are unpaired.
          if(boundary!==2*sides)summary.boundaries+=boundary
       }else{
          summary.boundaries+=boundary
          if(!boundary&&vertices.size-edges.size+faces.size===2)summary.closed++
       }
    }
  }
  const times=Array.from({length:129},(_,k)=>.436+108.429*k/128)
  if(continuous)for(let i=0;i<61;i++)times.push(8.71+i/60)
  for(const time of times){
    pose(time)
    summary.frames++
    for(const [xyz,a,b,n,c] of seams){
       if(continuous){
          summary.normalError=Math.max(summary.normalError,separation(n,a,b))
          summary.colorError=Math.max(summary.colorError,separation(c,a,b))
       }
       summary.samples++
       const d=separation(xyz,a,b)
       if(d>1e-5)summary.contacts++
       summary.largestSeam=Math.max(summary.largestSeam,d)
    }
  }
  return summary
}
function verify(report){
 assert.equal(report.closed,report.locks['Cloud mane']+report.locks.Beard)
 assert.equal(report.locks.Whiskers,8)
 for(const k of ['boundaries','unpaired','repeated','flat','invalid','contacts'])assert.equal(report[k],0,k)
 assert(report.largestSeam<1e-6&&report.normalError<1e-6&&report.colorError<1e-6)
}
module.exports={measure,verify}
if(require.main===module){
 const mobile=process.argv.includes('--compact')
 require('./browser.cjs')(async p=>{
    const report=await p.evaluate(measure)
    const name='work/remaster/lockfit'+(mobile?'-compact':'')+'.json'
    fs.mkdirSync('work/remaster',{recursive:true})
    fs.writeFileSync(name,JSON.stringify(report,null,2))
    console.log(name,report)
    verify(report)
 },{width:1056,height:594,mobile})
}

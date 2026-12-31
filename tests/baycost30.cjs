// Group the architectural draw streams before cells are packed. This is
// a topology census, not a frame cost or a visibility estimate.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const label=process.argv.find(x=>x.startsWith('--label='))?.slice(8)||'bay'
const install=()=>{
 window.tables=[]
 window.__inspectLods=(name,tag,g,levels)=>{
    if(!g.partStarts||tag!=='stone'&&tag!=='gold')return
    const ids=g.partStarts,idx=g.index.array,A=g.attributes.position.array
    const tags=new Map(g.parametric?.map(r=>[r[0],r])||[]),wood=new Map(g.distantWood?.map(r=>[r[0],r])||[])
    const tally={},bySize={}
    let n=0
    const done=Array.from({length:5},()=>0)
    for(let k=0;k<ids.length;k++){
        const from=ids[k],limit=ids[k+1]??A.length/3,code=g.attributes.atlas.getX(from),size=limit-from
        const seg=tags.get(from),timber=wood.get(from)
        const label=timber?'carving':seg?seg[4]||seg[3]:size===24?'box':'free'
        const shape=[code,label,seg?seg[1]+'x'+seg[2]:size].join('/')
        const q=tally[shape]??=[0,0,0,0,0,0]
        let x=Infinity,y=x,z=x,a=-x,b=-x,c=-x
        for(let i=from*3;i<limit*3;i+=3){
          if(A[i]<x)x=A[i];if(A[i]>a)a=A[i]
          if(A[i+1]<y)y=A[i+1];if(A[i+1]>b)b=A[i+1]
          if(A[i+2]<z)z=A[i+2];if(A[i+2]>c)c=A[i+2]
        }
        const d=Math.max(a-x,b-y,c-z),bucket=d<.139?'tiny':d<.5?'fine':d<1.1?'small':d<3?'prop':d<9?'panel':'large'
        const B=[code,label,bucket].join('/'),s=bySize[B]??=[0,0,0,0,0,0]
        const start=n
        while(n<idx.length&&idx[n]<limit)n+=3
        const total=(n-start)/3
        q[0]++;q[1]+=total;s[0]++;s[1]+=total;done[0]+=total
        for(let t=0;t<levels.length;t++){
           const redirect=levels[t]
           let count=0
           if(redirect)for(let h=start;h<n;h+=3){
              const i=redirect[idx[h]],j=redirect[idx[h+1]],k=redirect[idx[h+2]]
              if(i!==j&&j!==k&&k!==i)count++
           }
           else count=total
           q[t+2]+=count;s[t+2]+=count;done[t+1]+=count
        }
    }
    window.tables.push({name,tag,groups:ids.length,done,tally,bySize})
 }
}
require('./browser.cjs')(async p=>{
 const data=await p.evaluate(()=>window.tables)
 assert(data.length>0)
 fs.writeFileSync('work/reports/'+label+'-cost.json',JSON.stringify(data))
 for(let v of data.filter(q=>q.done[0]>100000))console.log(v.name,v.tag,v.groups,v.done.join('/'))
},{init:install})

'use strict'
// Sample the complete swept wing against the pendant, saddle edge and
// paired barbels. Check the root of each moving filament separately.
const {cross}=require('./meshclearance30.cjs')
const long=process.argv.includes('--long'),check=process.argv.includes('--check')
for(let small of [false,true]){
 const {part,positions,pose}=require('./kunrig.cjs')(small)
 const steps=long?64:5
 const failures={},first={},counts={}
 const names=['垂天双翼','含光须','双垂穗','两仪佩','流霞织锦','须环','须根','驮鞍与铜花','月鳞','云睑','眉漪','眉峰嵌金']
 let pairs=0
 const geos={}
 for(let i=0;i<steps;i++){
    const t=i===0?.306:i<5?4.06+i*.063:.3617+i*.4373
    pose(t)
    for(let k of names)geos[k]=positions(part(k),t)
    const inspect=(a,b)=>{
       const k=a+b
       const r=cross(geos[a],geos[b],1)
       pairs+=r.pairs;counts[k]=(counts[k]||0)+1
       if(r.hits){
          failures[k]=(failures[k]||0)+1
          if(!first[k])first[k]=[+t.toFixed(4),r.where[0],r.hits]
       }
    }
    for(let name of ['含光须','双垂穗','两仪佩','须环','流霞织锦','驮鞍与铜花'])inspect('垂天双翼',name)
    if(i<5||i%7===0){
       inspect('云睑','眉峰嵌金')
       inspect('云睑','眉漪')
       inspect('流霞织锦','月鳞')
       inspect('驮鞍与铜花','月鳞')
    }
 }
 console.log(JSON.stringify({small,steps,pairs,failures,first}))
 if(check&&Object.keys(failures).length)process.exitCode=1
}
